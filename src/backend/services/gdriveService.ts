import { env, supabaseAdmin } from '../config/env.ts';

const FOLDER_CATEGORIES = [
  'Professional Certifications',
  'Hackathons',
  'Internships',
  'Training',
  'Achievements',
] as const;

function mapFolderToCategory(folderName: string) {
  const lower = folderName.toLowerCase();
  if (lower.includes('hackathon')) return 'Hackathons & Competitions';
  if (lower.includes('internship')) return 'Internships';
  if (lower.includes('training')) return 'Training';
  if (lower.includes('achievement') || lower.includes('recognition')) return 'Recognition';
  return 'Professional Certifications';
}

/**
 * Extracts structured suggestions from file name when OCR isn't yet attached.
 * Never auto-publishes — always saved as 'draft' for owner approval.
 */
function suggestMetadataFromFilename(fileName: string, folderName: string) {
  const clean = fileName.replace(/\.(pdf|png|jpe?g|webp)$/i, '').replace(/[_-]+/g, ' ').trim();
  const yearMatch = clean.match(/\b(20\d{2})\b/);
  return {
    title: clean || 'Untitled Certificate',
    issuing_organization: 'Pending Owner Verification',
    issue_date: yearMatch ? `${yearMatch[1]}-01-01` : null,
    category: mapFolderToCategory(folderName),
  };
}

export function isGoogleDriveConfigured() {
  return Boolean(env.googleClientId && env.googleClientSecret && env.googleRefreshToken);
}

export function getGoogleOAuthUrl() {
  if (!env.googleClientId || !env.googleRedirectUri) {
    return null;
  }
  const params = new URLSearchParams({
    client_id: env.googleClientId,
    redirect_uri: env.googleRedirectUri,
    response_type: 'code',
    scope: 'https://www.googleapis.com/auth/drive.readonly',
    access_type: 'offline',
    prompt: 'consent',
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

async function getAccessToken(): Promise<string> {
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: env.googleClientId,
      client_secret: env.googleClientSecret,
      refresh_token: env.googleRefreshToken,
      grant_type: 'refresh_token',
    }),
  });
  if (!res.ok) {
    throw new Error(`Google OAuth token refresh failed (${res.status})`);
  }
  const data = (await res.json()) as { access_token: string };
  return data.access_token;
}

export async function syncGoogleDriveCertificates() {
  if (!isGoogleDriveConfigured()) {
    return {
      ok: false,
      message:
        'Google Drive OAuth is not configured. Set GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, and GOOGLE_REFRESH_TOKEN on the server.',
      processed: 0,
      created: 0,
      skipped: 0,
      foldersChecked: [...FOLDER_CATEGORIES],
    };
  }

  if (!supabaseAdmin) {
    return {
      ok: false,
      message: 'Supabase service-role client is required to save synced certificate drafts.',
      processed: 0,
      created: 0,
      skipped: 0,
      foldersChecked: [...FOLDER_CATEGORIES],
    };
  }

  const accessToken = await getAccessToken();
  const authHeader = { Authorization: `Bearer ${accessToken}` };

  // Find root folder "Sury Portfolio Certificates"
  const rootQuery = encodeURIComponent(
    `name = '${env.googleDriveFolderName.replace(/'/g, "\\'")}' and mimeType = 'application/vnd.google-apps.folder' and trashed = false`
  );
  const rootRes = await fetch(
    `https://www.googleapis.com/drive/v3/files?q=${rootQuery}&fields=files(id,name)&pageSize=10`,
    { headers: authHeader }
  );
  if (!rootRes.ok) {
    throw new Error(`Google Drive root folder lookup failed (${rootRes.status})`);
  }
  const rootData = (await rootRes.json()) as { files: Array<{ id: string; name: string }> };
  const rootFolder = rootData.files?.[0];
  if (!rootFolder) {
    throw new Error(`Folder "${env.googleDriveFolderName}" not found in Google Drive.`);
  }

  // List category subfolders
  const subQuery = encodeURIComponent(
    `'${rootFolder.id}' in parents and mimeType = 'application/vnd.google-apps.folder' and trashed = false`
  );
  const subRes = await fetch(
    `https://www.googleapis.com/drive/v3/files?q=${subQuery}&fields=files(id,name)&pageSize=50`,
    { headers: authHeader }
  );
  const subData = (await subRes.json()) as { files: Array<{ id: string; name: string }> };
  const folders = subData.files || [];

  let processed = 0;
  let created = 0;
  let skipped = 0;

  for (const folder of folders) {
    const fileQuery = encodeURIComponent(
      `'${folder.id}' in parents and (mimeType = 'application/pdf' or mimeType contains 'image/') and trashed = false`
    );
    const filesRes = await fetch(
      `https://www.googleapis.com/drive/v3/files?q=${fileQuery}&fields=files(id,name,mimeType,webViewLink,createdTime)&pageSize=100`,
      { headers: authHeader }
    );
    if (!filesRes.ok) continue;
    const filesData = (await filesRes.json()) as {
      files: Array<{
        id: string;
        name: string;
        mimeType: string;
        webViewLink?: string;
      }>;
    };

    for (const file of filesData.files || []) {
      processed += 1;

      // Avoid duplicates using unique external_file_id
      const { data: existing } = await supabaseAdmin
        .from('certifications')
        .select('id')
        .eq('external_file_id', file.id)
        .maybeSingle();

      if (existing) {
        skipped += 1;
        continue;
      }

      const suggested = suggestMetadataFromFilename(file.name, folder.name);
      const isPdf = file.mimeType === 'application/pdf';

      const { error: insertError } = await supabaseAdmin.from('certifications').insert({
        title: suggested.title,
        issuing_organization: suggested.issuing_organization,
        issue_date: suggested.issue_date,
        category: suggested.category,
        file_url: file.webViewLink || null,
        file_type: isPdf ? 'pdf' : 'image',
        description: `Imported from Google Drive folder "${folder.name}" as an unpublished draft. Verify metadata before publishing.`,
        source: 'gdrive',
        external_file_id: file.id,
        status: 'draft', // NEVER auto-publish unverified metadata
      });

      if (!insertError) {
        created += 1;
      } else {
        skipped += 1;
      }
    }
  }

  await supabaseAdmin.from('sync_logs').insert({
    provider: 'google_drive',
    title: 'Google Drive Certificate Sync',
    description: `Processed ${processed} file(s), created ${created} draft(s), skipped ${skipped} existing file(s).`,
    items_processed: processed,
    items_created: created,
    items_skipped: skipped,
    status: 'success',
  });

  await supabaseAdmin
    .from('integrations')
    .upsert(
      {
        title: 'Google Drive Certificate Sync',
        provider: 'google_drive',
        connected: true,
        last_synced_at: new Date().toISOString(),
        last_status: 'success',
        last_error: null,
        config_public: { folder_name: env.googleDriveFolderName },
      },
      { onConflict: 'provider' }
    );

  return {
    ok: true,
    message: `Sync complete: ${created} new draft certificate(s) queued for owner approval.`,
    processed,
    created,
    skipped,
    foldersChecked: folders.map((f) => f.name),
  };
}
