import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Award,
  Briefcase,
  CheckCircle2,
  Cloud,
  FileText,
  FolderGit2,
  Github,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Plus,
  RefreshCw,
  Settings,
  Shield,
  Trash2,
  Trophy,
  User,
  X,
} from 'lucide-react';
import { supabase } from '../../services/supabaseClient';
import { adminApi } from '../services/adminApi';

type SectionId =
  | 'overview'
  | 'profile'
  | 'projects'
  | 'certifications'
  | 'hackathons'
  | 'internships'
  | 'achievements'
  | 'resumes'
  | 'github'
  | 'gdrive'
  | 'messages'
  | 'settings';

const SIDEBAR_ITEMS: Array<{ id: SectionId; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'profile', label: 'Profile Management', icon: User },
  { id: 'projects', label: 'Projects Management', icon: FolderGit2 },
  { id: 'certifications', label: 'Certifications', icon: Award },
  { id: 'hackathons', label: 'Hackathons', icon: Trophy },
  { id: 'internships', label: 'Internships', icon: Briefcase },
  { id: 'achievements', label: 'Achievements', icon: CheckCircle2 },
  { id: 'resumes', label: 'Resume Management', icon: FileText },
  { id: 'github', label: 'GitHub Integration', icon: Github },
  { id: 'gdrive', label: 'Google Drive Sync', icon: Cloud },
  { id: 'messages', label: 'Contact Messages', icon: Mail },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function AdminDashboardPage() {
  const navigate = useNavigate();
  const [section, setSection] = useState<SectionId>('overview');
  const [mobileMenu, setMobileMenu] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [ownerEmail, setOwnerEmail] = useState<string>('');
  const [integrationFlags, setIntegrationFlags] = useState({
    supabaseAdmin: false,
    githubTokenConfigured: false,
    googleDriveConfigured: false,
    googleOAuthUrl: null as string | null,
    emailConfigured: false,
  });

  const [stats, setStats] = useState({
    totalProjects: 0,
    totalCertificates: 0,
    totalAchievements: 0,
    totalInternships: 0,
    publishedContent: 0,
    draftContent: 0,
    unreadMessages: 0,
  });
  const [logs, setLogs] = useState<Array<Record<string, unknown>>>([]);
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([]);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Simple quick-create form state
  const [showCreate, setShowCreate] = useState(false);
  const [formTitle, setFormTitle] = useState('');
  const [formOrg, setFormOrg] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formUrl, setFormUrl] = useState('');
  const [formExtra, setFormExtra] = useState('');

  const showToast = (type: 'ok' | 'err', text: string) => {
    setToast({ type, text });
    window.setTimeout(() => setToast(null), 4000);
  };

  // Strict server-side authorization verification on mount
  useEffect(() => {
    let active = true;
    async function verify() {
      try {
        if (!supabase) {
          navigate('/admin/login', { replace: true });
          return;
        }
        const { data } = await supabase.auth.getSession();
        if (!data.session) {
          navigate('/admin/login', { replace: true });
          return;
        }
        const sessionInfo = await adminApi.getSession();
        if (!active) return;
        setOwnerEmail(sessionInfo.user.email);
        setIntegrationFlags(sessionInfo.integrations);

        const ov = await adminApi.getOverview();
        if (!active) return;
        setStats(ov.stats);
        setLogs(ov.recentLogs);
      } catch {
        navigate('/admin/login', { replace: true });
      } finally {
        if (active) setCheckingAuth(false);
      }
    }
    verify();
    return () => {
      active = false;
    };
  }, [navigate]);

  const tableForSection = (s: SectionId): string | null => {
    switch (s) {
      case 'profile':
        return 'profiles';
      case 'projects':
        return 'projects';
      case 'certifications':
        return 'certifications';
      case 'hackathons':
      case 'achievements':
        return 'achievements';
      case 'internships':
        return 'internships';
      case 'resumes':
        return 'resumes';
      case 'messages':
        return 'contact_messages';
      default:
        return null;
    }
  };

  const refreshSectionData = useCallback(async (target: SectionId) => {
    const tbl = tableForSection(target);
    if (!tbl) return;
    setBusy(true);
    try {
      const data = await adminApi.list(tbl);
      setRows(data);
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Could not load records.');
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    if (!checkingAuth) {
      refreshSectionData(section);
    }
  }, [section, checkingAuth, refreshSectionData]);

  const handleLogout = async () => {
    if (supabase) await supabase.auth.signOut();
    navigate('/admin/login', { replace: true });
  };

  const handleToggleStatus = async (row: Record<string, unknown>) => {
    const tbl = tableForSection(section);
    if (!tbl) return;
    const nextStatus = row.status === 'published' ? 'draft' : 'published';
    try {
      await adminApi.update(tbl, String(row.id), { status: nextStatus });
      showToast('ok', `Status updated to ${nextStatus}.`);
      refreshSectionData(section);
      const ov = await adminApi.getOverview();
      setStats(ov.stats);
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const handleDelete = async (id: string) => {
    const tbl = tableForSection(section);
    if (!tbl) return;
    try {
      await adminApi.remove(tbl, id);
      showToast('ok', 'Item deleted.');
      refreshSectionData(section);
      const ov = await adminApi.getOverview();
      setStats(ov.stats);
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    const tbl = tableForSection(section);
    if (!tbl) return;

    let payload: Record<string, unknown> = {};
    if (tbl === 'projects') {
      payload = {
        title: formTitle,
        short_description: formDesc,
        description: formDesc,
        category: 'AI/ML',
        technologies: formExtra
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        github_url: formUrl || null,
        status: 'draft',
      };
    } else if (tbl === 'certifications') {
      payload = {
        title: formTitle,
        issuing_organization: formOrg || 'Organization',
        category: 'Professional Certifications',
        description: formDesc,
        file_url: formUrl || null,
        credential_id: formExtra || null,
        status: 'draft',
      };
    } else if (tbl === 'achievements') {
      payload = {
        title: formTitle,
        event_name: formTitle,
        organization: formOrg || 'Event',
        year: Number(formExtra) || new Date().getFullYear(),
        category: section === 'hackathons' ? 'Hackathons & Competitions' : 'Recognition',
        participation_status: 'Participant',
        description: formDesc,
        document_url: formUrl || null,
        status: 'draft',
      };
    } else if (tbl === 'internships') {
      payload = {
        title: formTitle,
        organization: formOrg,
        role: formExtra || 'Intern',
        participation_status: 'Internship',
        description: formDesc,
        document_url: formUrl || null,
        status: 'draft',
      };
    } else if (tbl === 'resumes') {
      payload = {
        title: formTitle || 'Sury Pratap Singh — Resume',
        file_url: formUrl,
        file_name: formExtra || 'resume.pdf',
        description: formDesc,
        is_active: true,
        status: 'draft',
      };
    }

    try {
      await adminApi.create(tbl, payload);
      showToast('ok', 'Draft created successfully. Review and publish when ready.');
      setShowCreate(false);
      setFormTitle('');
      setFormOrg('');
      setFormDesc('');
      setFormUrl('');
      setFormExtra('');
      refreshSectionData(section);
      const ov = await adminApi.getOverview();
      setStats(ov.stats);
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Creation failed.');
    }
  };

  const handleGitHubSync = async () => {
    setBusy(true);
    try {
      await adminApi.syncGitHub();
      showToast('ok', 'GitHub repositories synchronized successfully.');
      const ov = await adminApi.getOverview();
      setLogs(ov.recentLogs);
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'GitHub sync failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleGDriveSync = async () => {
    setBusy(true);
    try {
      const res = await adminApi.syncGoogleDrive();
      showToast('ok', res.message);
      const ov = await adminApi.getOverview();
      setStats(ov.stats);
      setLogs(ov.recentLogs);
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Google Drive sync failed.');
    } finally {
      setBusy(false);
    }
  };

  if (checkingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#070304] text-zinc-300">
        <div className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.2em]">
          <Shield className="h-5 w-5 animate-pulse text-[#ff2e55]" />
          Verifying owner authorization...
        </div>
      </div>
    );
  }

  const currentTable = tableForSection(section);

  return (
    <div className="flex min-h-screen bg-[#070304] text-white">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-[#e11d48]/20 bg-[#0b0305] transition-transform lg:static lg:translate-x-0 ${
          mobileMenu ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-20 items-center justify-between border-b border-white/10 px-5">
          <div>
            <p className="font-display text-sm font-extrabold tracking-widest text-white">
              SPS // ADMIN
            </p>
            <p className="truncate font-mono text-[10px] text-[#ff2e55]">{ownerEmail}</p>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenu(false)}
            className="text-zinc-400 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <ul className="space-y-1">
            {SIDEBAR_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = section === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setSection(item.id);
                      setMobileMenu(false);
                      setShowCreate(false);
                    }}
                    className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-xs font-medium transition ${
                      active
                        ? 'bg-[#e11d48] text-white shadow-[0_10px_25px_-10px_rgba(225,29,72,0.8)]'
                        : 'text-zinc-400 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {item.label}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="border-t border-white/10 p-3">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-medium text-rose-300 transition hover:bg-[#2a0710] hover:text-white"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex flex-1 flex-col">
        <header className="flex h-20 items-center justify-between border-b border-white/10 bg-[#090305]/80 px-5 backdrop-blur-xl sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenu(true)}
              className="rounded-lg border border-white/10 p-2 text-zinc-200 lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="font-display text-lg font-bold capitalize text-white sm:text-xl">
              {SIDEBAR_ITEMS.find((i) => i.id === section)?.label}
            </h1>
          </div>

          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="rounded-full border border-[#e11d48]/40 bg-[#1f060c] px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-200 transition hover:border-[#ff2e55]"
          >
            View Live Site
          </a>
        </header>

        <main className="flex-1 p-5 sm:p-8">
          {toast && (
            <div
              className={`mb-6 rounded-2xl border px-4 py-3 text-xs ${
                toast.type === 'ok'
                  ? 'border-emerald-500/40 bg-emerald-950/40 text-emerald-200'
                  : 'border-[#ff2e55]/45 bg-[#2a0710]/70 text-rose-200'
              }`}
            >
              {toast.text}
            </div>
          )}

          {/* OVERVIEW */}
          {section === 'overview' && (
            <div className="space-y-8">
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {[
                  { label: 'Total Projects', value: stats.totalProjects },
                  { label: 'Total Certificates', value: stats.totalCertificates },
                  { label: 'Achievements', value: stats.totalAchievements },
                  { label: 'Internships', value: stats.totalInternships },
                  { label: 'Published Items', value: stats.publishedContent },
                  { label: 'Draft Items', value: stats.draftContent },
                  { label: 'Unread Messages', value: stats.unreadMessages },
                  {
                    label: 'Drive Sync',
                    value: integrationFlags.googleDriveConfigured ? 'Ready' : 'Setup Needed',
                  },
                ].map((card) => (
                  <div key={card.label} className="glass-wine rounded-2xl p-5">
                    <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-400">
                      {card.label}
                    </p>
                    <p className="mt-2 font-display text-3xl font-extrabold text-white">
                      {card.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="glass-wine rounded-3xl p-6">
                  <h2 className="font-display text-lg font-bold text-white">
                    Synchronization Actions
                  </h2>
                  <p className="mt-1 text-xs text-zinc-400">
                    Trigger manual syncs. Google Drive files are always saved as unpublished drafts
                    for owner approval.
                  </p>
                  <div className="mt-5 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={handleGitHubSync}
                      disabled={busy}
                      className="inline-flex items-center gap-2 rounded-full bg-[#e11d48] px-5 py-2.5 font-mono text-xs uppercase tracking-[0.14em] text-white"
                    >
                      <RefreshCw className={`h-3.5 w-3.5 ${busy ? 'animate-spin' : ''}`} />
                      Sync GitHub
                    </button>
                    <button
                      type="button"
                      onClick={handleGDriveSync}
                      disabled={busy}
                      className="inline-flex items-center gap-2 rounded-full border border-[#e11d48]/40 bg-[#1f060c] px-5 py-2.5 font-mono text-xs uppercase tracking-[0.14em] text-white"
                    >
                      <Cloud className="h-3.5 w-3.5" />
                      Sync Google Drive
                    </button>
                  </div>
                </div>

                <div className="glass-wine rounded-3xl p-6">
                  <h2 className="font-display text-lg font-bold text-white">Recent Sync Logs</h2>
                  <div className="mt-4 space-y-2.5">
                    {logs.length === 0 ? (
                      <p className="text-xs text-zinc-500">No sync logs recorded yet.</p>
                    ) : (
                      logs.slice(0, 5).map((log) => (
                        <div
                          key={String(log.id)}
                          className="flex items-center justify-between rounded-xl border border-white/10 bg-[#090305] px-4 py-2.5 text-xs"
                        >
                          <span className="text-zinc-200">{String(log.title)}</span>
                          <span className="font-mono text-[10px] uppercase text-[#fb7185]">
                            {String(log.status)}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* GITHUB INTEGRATION */}
          {section === 'github' && (
            <div className="glass-wine rounded-3xl p-7">
              <h2 className="font-display text-xl font-bold text-white">GitHub Integration</h2>
              <p className="mt-2 text-sm text-zinc-400">
                Username: <strong className="text-white">Surypratapsingh872</strong> • Server token:{' '}
                {integrationFlags.githubTokenConfigured ? 'Configured (5,000 req/hr)' : 'Public API'}
              </p>
              <button
                type="button"
                onClick={handleGitHubSync}
                disabled={busy}
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#e11d48] px-6 py-3 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-white"
              >
                <RefreshCw className={`h-4 w-4 ${busy ? 'animate-spin' : ''}`} />
                Synchronize Repositories
              </button>
            </div>
          )}

          {/* GOOGLE DRIVE INTEGRATION */}
          {section === 'gdrive' && (
            <div className="glass-wine rounded-3xl p-7">
              <h2 className="font-display text-xl font-bold text-white">
                Google Drive Certificate Synchronization
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-zinc-400">
                Monitors folder <strong className="text-white">Sury Portfolio Certificates</strong>{' '}
                across categories (Professional Certifications, Hackathons, Internships, Training,
                Achievements). Newly detected PDFs and images are saved strictly as{' '}
                <strong className="text-[#fb7185]">unpublished drafts</strong> until you verify and
                publish them.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleGDriveSync}
                  disabled={busy}
                  className="inline-flex items-center gap-2 rounded-full bg-[#e11d48] px-6 py-3 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-white"
                >
                  <Cloud className="h-4 w-4" />
                  Run Certificate Sync
                </button>
                {integrationFlags.googleOAuthUrl && (
                  <a
                    href={integrationFlags.googleOAuthUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-white/15 px-6 py-3 font-mono text-xs uppercase tracking-[0.16em] text-zinc-200"
                  >
                    Connect Google OAuth
                  </a>
                )}
              </div>
            </div>
          )}

          {/* SETTINGS */}
          {section === 'settings' && (
            <div className="glass-wine rounded-3xl p-7">
              <h2 className="font-display text-xl font-bold text-white">
                Security &amp; Environment Status
              </h2>
              <ul className="mt-5 space-y-3 font-mono text-xs text-zinc-300">
                <li>Supabase Service Role: {integrationFlags.supabaseAdmin ? 'OK' : 'Missing'}</li>
                <li>
                  GitHub Token: {integrationFlags.githubTokenConfigured ? 'Configured' : 'Optional'}
                </li>
                <li>
                  Google Drive OAuth:{' '}
                  {integrationFlags.googleDriveConfigured ? 'Configured' : 'Not configured'}
                </li>
                <li>
                  Resend Email API:{' '}
                  {integrationFlags.emailConfigured ? 'Configured' : 'Not configured'}
                </li>
              </ul>
              <p className="mt-6 text-xs text-zinc-500">
                All secret credentials remain server-side only and are never bundled into the
                browser client. Enable MFA/TOTP inside Supabase Auth for maximum protection.
              </p>
            </div>
          )}

          {/* GENERIC DYNAMIC TABLE CRUD */}
          {currentTable && (
            <div className="space-y-6">
              {currentTable !== 'contact_messages' && (
                <div className="flex items-center justify-between">
                  <p className="text-xs text-zinc-400">
                    Showing {rows.length} record(s) in <code>{currentTable}</code>
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowCreate((v) => !v)}
                    className="inline-flex items-center gap-2 rounded-full bg-[#e11d48] px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-white"
                  >
                    <Plus className="h-4 w-4" />
                    {showCreate ? 'Close Form' : 'Add Draft'}
                  </button>
                </div>
              )}

              {showCreate && (
                <form onSubmit={handleCreate} className="glass-wine grid grid-cols-1 gap-4 rounded-3xl p-6 sm:grid-cols-2">
                  <input
                    required
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    placeholder="Title / Name"
                    className="rounded-xl border border-white/10 bg-[#090305] px-4 py-2.5 text-sm text-white outline-none focus:border-[#ff2e55]"
                  />
                  <input
                    value={formOrg}
                    onChange={(e) => setFormOrg(e.target.value)}
                    placeholder="Organization / Event (optional)"
                    className="rounded-xl border border-white/10 bg-[#090305] px-4 py-2.5 text-sm text-white outline-none focus:border-[#ff2e55]"
                  />
                  <input
                    value={formUrl}
                    onChange={(e) => setFormUrl(e.target.value)}
                    placeholder="File / GitHub / PDF URL"
                    className="rounded-xl border border-white/10 bg-[#090305] px-4 py-2.5 text-sm text-white outline-none focus:border-[#ff2e55]"
                  />
                  <input
                    value={formExtra}
                    onChange={(e) => setFormExtra(e.target.value)}
                    placeholder="Tech list / Credential ID / Year / Filename"
                    className="rounded-xl border border-white/10 bg-[#090305] px-4 py-2.5 text-sm text-white outline-none focus:border-[#ff2e55]"
                  />
                  <textarea
                    rows={3}
                    value={formDesc}
                    onChange={(e) => setFormDesc(e.target.value)}
                    placeholder="Description"
                    className="rounded-xl border border-white/10 bg-[#090305] px-4 py-2.5 text-sm text-white outline-none focus:border-[#ff2e55] sm:col-span-2"
                  />
                  <button
                    type="submit"
                    className="w-fit rounded-full bg-[#e11d48] px-6 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-white sm:col-span-2"
                  >
                    Save as Draft
                  </button>
                </form>
              )}

              <div className="glass-wine overflow-x-auto rounded-3xl">
                <table className="w-full min-w-[600px] text-left text-xs">
                  <thead className="border-b border-white/10 font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-400">
                    <tr>
                      <th className="px-5 py-4">Title / Name</th>
                      <th className="px-5 py-4">Details</th>
                      <th className="px-5 py-4">Status</th>
                      <th className="px-5 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {rows.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="px-5 py-8 text-center text-zinc-500">
                          {busy ? 'Loading...' : 'No records found in this table yet.'}
                        </td>
                      </tr>
                    ) : (
                      rows.map((row) => (
                        <tr key={String(row.id)} className="hover:bg-white/[0.02]">
                          <td className="px-5 py-4 font-semibold text-white">
                            {String(row.title || row.full_name || row.subject || row.name || '—')}
                          </td>
                          <td className="px-5 py-4 text-zinc-400">
                            {String(
                              row.issuing_organization ||
                                row.organization ||
                                row.email ||
                                row.category ||
                                ''
                            )}
                          </td>
                          <td className="px-5 py-4">
                            <span
                              className={`rounded-full px-2.5 py-1 font-mono text-[10px] uppercase ${
                                row.status === 'published'
                                  ? 'bg-emerald-950/60 text-emerald-300'
                                  : 'bg-[#2a0710] text-[#fb7185]'
                              }`}
                            >
                              {String(row.status || 'draft')}
                            </span>
                          </td>
                          <td className="px-5 py-4 text-right">
                            <div className="inline-flex items-center gap-2">
                              {currentTable !== 'contact_messages' && (
                                <button
                                  type="button"
                                  onClick={() => handleToggleStatus(row)}
                                  className="rounded-full border border-white/15 px-3 py-1 font-mono text-[10px] uppercase text-zinc-200 hover:border-[#ff2e55]"
                                >
                                  {row.status === 'published' ? 'Unpublish' : 'Publish'}
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleDelete(String(row.id))}
                                aria-label="Delete item"
                                className="rounded-full border border-white/10 p-1.5 text-rose-300 hover:border-[#ff2e55] hover:bg-[#2a0710]"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
