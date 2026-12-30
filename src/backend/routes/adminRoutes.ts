import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { requireAdmin, type AuthenticatedAdminRequest } from '../middleware/auth.ts';
import { env, supabaseAdmin } from '../config/env.ts';
import { fetchGitHubSnapshot } from '../services/githubService.ts';
import {
  getGoogleOAuthUrl,
  isGoogleDriveConfigured,
  syncGoogleDriveCertificates,
} from '../services/gdriveService.ts';

const router = Router();

const adminLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Admin API rate limit exceeded. Please wait briefly.' },
});

// Protect EVERY route under /api/admin with strict server-side owner verification
router.use(adminLimiter);
router.use(requireAdmin);

const ALLOWED_TABLES = new Set([
  'profiles',
  'projects',
  'certifications',
  'achievements',
  'internships',
  'education',
  'skills',
  'resumes',
  'contact_messages',
  'integrations',
  'sync_logs',
]);

router.get('/session', (req: AuthenticatedAdminRequest, res) => {
  res.json({
    ok: true,
    user: req.adminUser,
    integrations: {
      supabaseAdmin: Boolean(supabaseAdmin),
      githubTokenConfigured: Boolean(env.githubToken),
      googleDriveConfigured: isGoogleDriveConfigured(),
      googleOAuthUrl: getGoogleOAuthUrl(),
      emailConfigured: Boolean(env.resendApiKey),
    },
  });
});

router.get('/overview', async (_req, res) => {
  if (!supabaseAdmin) {
    res.status(503).json({ error: 'SUPABASE_SERVICE_ROLE_KEY is not configured.' });
    return;
  }

  const [projects, certs, achievements, internships, messages, logs, integrations] =
    await Promise.all([
      supabaseAdmin.from('projects').select('id,status'),
      supabaseAdmin.from('certifications').select('id,status'),
      supabaseAdmin.from('achievements').select('id,status'),
      supabaseAdmin.from('internships').select('id,status'),
      supabaseAdmin.from('contact_messages').select('id,status,is_read'),
      supabaseAdmin
        .from('sync_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10),
      supabaseAdmin.from('integrations').select('*'),
    ]);

  const countStatus = (rows: Array<{ status?: string }> | null | undefined, status: string) =>
    (rows || []).filter((r) => r.status === status).length;

  const allContent = [
    ...(projects.data || []),
    ...(certs.data || []),
    ...(achievements.data || []),
    ...(internships.data || []),
  ];

  res.json({
    stats: {
      totalProjects: projects.data?.length || 0,
      totalCertificates: certs.data?.length || 0,
      totalAchievements: achievements.data?.length || 0,
      totalInternships: internships.data?.length || 0,
      publishedContent: countStatus(allContent, 'published'),
      draftContent: countStatus(allContent, 'draft'),
      unreadMessages: (messages.data || []).filter((m) => !m.is_read).length,
    },
    integrations: integrations.data || [],
    recentLogs: logs.data || [],
  });
});

/**
 * Trigger manual GitHub sync and log result
 */
router.post('/github/sync', async (_req, res) => {
  try {
    const snapshot = await fetchGitHubSnapshot(true);
    if (supabaseAdmin) {
      await supabaseAdmin.from('integrations').upsert(
        {
          title: 'GitHub Repository Sync',
          provider: 'github',
          connected: true,
          last_synced_at: new Date().toISOString(),
          last_status: 'success',
          last_error: null,
          config_public: {
            username: env.githubUsername,
            totalRepos: (snapshot as { stats?: { totalRepos?: number } }).stats?.totalRepos ?? 0,
          },
        },
        { onConflict: 'provider' }
      );
      await supabaseAdmin.from('sync_logs').insert({
        provider: 'github',
        title: 'GitHub Repository Sync',
        description: `Synced ${(snapshot as { repos?: unknown[] }).repos?.length || 0} public repositories for @${env.githubUsername}.`,
        items_processed: (snapshot as { repos?: unknown[] }).repos?.length || 0,
        items_created: 0,
        items_skipped: 0,
        status: 'success',
      });
    }
    res.json({ ok: true, snapshot });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'GitHub sync failed';
    res.status(502).json({ error: message });
  }
});

/**
 * Trigger Google Drive certificate sync (always creates unpublished drafts)
 */
router.post('/gdrive/sync', async (_req, res) => {
  try {
    const result = await syncGoogleDriveCertificates();
    res.status(result.ok ? 200 : 400).json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Google Drive sync failed';
    res.status(500).json({ error: message });
  }
});

/**
 * Generic owner-protected CRUD endpoints for portfolio tables
 */
router.get('/:table', async (req, res) => {
  const { table } = req.params;
  if (!ALLOWED_TABLES.has(table)) {
    res.status(400).json({ error: 'Invalid resource table.' });
    return;
  }
  if (!supabaseAdmin) {
    res.status(503).json({ error: 'SUPABASE_SERVICE_ROLE_KEY is not configured.' });
    return;
  }
  const { data, error } = await supabaseAdmin
    .from(table)
    .select('*')
    .order('created_at', { ascending: false });
  if (error) {
    res.status(500).json({ error: error.message });
    return;
  }
  res.json({ data: data || [] });
});

router.post('/:table', async (req, res) => {
  const { table } = req.params;
  if (!ALLOWED_TABLES.has(table) || table === 'sync_logs') {
    res.status(400).json({ error: 'Invalid or read-only resource table.' });
    return;
  }
  if (!supabaseAdmin) {
    res.status(503).json({ error: 'SUPABASE_SERVICE_ROLE_KEY is not configured.' });
    return;
  }
  const { data, error } = await supabaseAdmin.from(table).insert(req.body).select().single();
  if (error) {
    res.status(400).json({ error: error.message });
    return;
  }
  res.status(201).json({ data });
});

router.patch('/:table/:id', async (req, res) => {
  const { table, id } = req.params;
  if (!ALLOWED_TABLES.has(table)) {
    res.status(400).json({ error: 'Invalid resource table.' });
    return;
  }
  if (!supabaseAdmin) {
    res.status(503).json({ error: 'SUPABASE_SERVICE_ROLE_KEY is not configured.' });
    return;
  }
  const { data, error } = await supabaseAdmin
    .from(table)
    .update(req.body)
    .eq('id', id)
    .select()
    .single();
  if (error) {
    res.status(400).json({ error: error.message });
    return;
  }
  res.json({ data });
});

router.delete('/:table/:id', async (req, res) => {
  const { table, id } = req.params;
  if (!ALLOWED_TABLES.has(table)) {
    res.status(400).json({ error: 'Invalid resource table.' });
    return;
  }
  if (!supabaseAdmin) {
    res.status(503).json({ error: 'SUPABASE_SERVICE_ROLE_KEY is not configured.' });
    return;
  }
  const { error } = await supabaseAdmin.from(table).delete().eq('id', id);
  if (error) {
    res.status(400).json({ error: error.message });
    return;
  }
  res.json({ ok: true });
});

export default router;
