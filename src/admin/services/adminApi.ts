import { supabase } from '../../services/supabaseClient';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

async function getAccessToken(): Promise<string> {
  if (!supabase) {
    throw new Error('Supabase Auth is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.');
  }
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) {
    throw new Error('Session expired. Please sign in again.');
  }
  return token;
}

async function adminFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = await getAccessToken();
  const res = await fetch(`${API_BASE}/admin${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(options.headers || {}),
    },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(body?.error || `Request failed (${res.status})`);
  }
  return body as T;
}

export const adminApi = {
  getSession: () =>
    adminFetch<{
      ok: boolean;
      user: { id: string; email: string };
      integrations: {
        supabaseAdmin: boolean;
        githubTokenConfigured: boolean;
        googleDriveConfigured: boolean;
        googleOAuthUrl: string | null;
        emailConfigured: boolean;
      };
    }>('/session'),

  getOverview: () =>
    adminFetch<{
      stats: {
        totalProjects: number;
        totalCertificates: number;
        totalAchievements: number;
        totalInternships: number;
        publishedContent: number;
        draftContent: number;
        unreadMessages: number;
      };
      integrations: Array<Record<string, unknown>>;
      recentLogs: Array<Record<string, unknown>>;
    }>('/overview'),

  list: <T = Record<string, unknown>>(table: string) =>
    adminFetch<{ data: T[] }>(`/${table}`).then((r) => r.data),

  create: <T = Record<string, unknown>>(table: string, payload: Record<string, unknown>) =>
    adminFetch<{ data: T }>(`/${table}`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }).then((r) => r.data),

  update: <T = Record<string, unknown>>(
    table: string,
    id: string,
    payload: Record<string, unknown>
  ) =>
    adminFetch<{ data: T }>(`/${table}/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }).then((r) => r.data),

  remove: (table: string, id: string) =>
    adminFetch<{ ok: boolean }>(`/${table}/${id}`, {
      method: 'DELETE',
    }),

  syncGitHub: () =>
    adminFetch<{ ok: boolean; snapshot: Record<string, unknown> }>('/github/sync', {
      method: 'POST',
    }),

  syncGoogleDrive: () =>
    adminFetch<{
      ok: boolean;
      message: string;
      processed: number;
      created: number;
      skipped: number;
    }>('/gdrive/sync', {
      method: 'POST',
    }),
};
