import type { GitHubProfile, GitHubRepo, GitHubSnapshot, RepoCategory } from '../types';

const CACHE_KEY = 'sps_github_snapshot_v1';
const CACHE_TTL_MS = 10 * 60 * 1000;

export function categorizeRepoClient(repo: {
  name: string;
  description: string | null;
  language: string | null;
  topics?: string[];
}): Exclude<RepoCategory, 'ALL'> {
  const text = `${repo.name} ${repo.description || ''} ${(repo.topics || []).join(' ')}`.toLowerCase();
  const lang = (repo.language || '').toLowerCase();

  if (
    /(\bai\b|\bml\b|machine[- ]?learning|deep[- ]?learning|tensorflow|pytorch|yolov|opencv|rag|llm|transformer|vision|neural|nlp|data[- ]?science|model|scikit|agrivision|chronogenesis|medvision|safesphere)/.test(
      text
    )
  ) {
    return 'AI/ML';
  }
  if (
    /(fastapi|flask|express|django|backend|api|postgres|mysql|redis|supabase|mongo|server|rest|auth)/.test(
      text
    )
  ) {
    return 'BACKEND';
  }
  if (lang === 'python' || text.includes('python') || lang === 'jupyter notebook') {
    return 'PYTHON';
  }
  if (
    ['typescript', 'javascript', 'html', 'css', 'vue', 'svelte'].includes(lang) ||
    /(react|vite|next|tailwind|portfolio|web|frontend|ui)/.test(text)
  ) {
    return 'WEB DEVELOPMENT';
  }
  return 'OTHER';
}

function readCache(): GitHubSnapshot | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { snapshot: GitHubSnapshot; expiresAt: number };
    if (Date.now() < parsed.expiresAt) {
      return { ...parsed.snapshot, source: 'cache' };
    }
  } catch {
    // Ignore cache read failures
  }
  return null;
}

function writeCache(snapshot: GitHubSnapshot) {
  try {
    localStorage.setItem(
      CACHE_KEY,
      JSON.stringify({ snapshot, expiresAt: Date.now() + CACHE_TTL_MS })
    );
  } catch {
    // Ignore quota errors
  }
}

export async function getGitHubSnapshot(
  username = import.meta.env.VITE_GITHUB_USERNAME || 'Surypratapsingh872',
  forceRefresh = false
): Promise<GitHubSnapshot> {
  if (!forceRefresh) {
    const cached = readCache();
    if (cached) return cached;
  }

  const apiBase = import.meta.env.VITE_API_BASE_URL || '/api';

  // 1. Try secure backend proxy first (uses server-side token & caching)
  try {
    const res = await fetch(`${apiBase}/github${forceRefresh ? '?refresh=1' : ''}`, {
      headers: { Accept: 'application/json' },
    });
    if (res.ok) {
      const data = (await res.json()) as GitHubSnapshot;
      if (data && data.profile && Array.isArray(data.repos)) {
        writeCache(data);
        return data;
      }
    }
  } catch {
    // Fallback to public unauthenticated GitHub REST API
  }

  // 2. Fallback: public GitHub REST API directly (no token exposed)
  const profileRes = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
    headers: { Accept: 'application/vnd.github+json' },
  });

  const rateLimitRemaining = profileRes.headers.get('x-ratelimit-remaining');

  if (!profileRes.ok) {
    const stale = readCache();
    if (stale) return stale;
    throw new Error(
      profileRes.status === 403
        ? 'GitHub API rate limit reached. Please try again in a few minutes.'
        : `Unable to load GitHub profile (${profileRes.status}).`
    );
  }

  const profile = (await profileRes.json()) as GitHubProfile;
  const allRepos: GitHubRepo[] = [];
  let page = 1;

  while (page <= 10) {
    const res = await fetch(
      `https://api.github.com/users/${encodeURIComponent(
        username
      )}/repos?per_page=100&page=${page}&sort=updated&direction=desc&type=public`,
      { headers: { Accept: 'application/vnd.github+json' } }
    );
    if (!res.ok) break;
    const batch = (await res.json()) as Array<Omit<GitHubRepo, 'category'>>;
    if (!Array.isArray(batch) || batch.length === 0) break;

    for (const r of batch) {
      allRepos.push({
        ...r,
        topics: r.topics || [],
        category: categorizeRepoClient(r),
      });
    }
    if (batch.length < 100) break;
    page += 1;
  }

  let totalStars = 0;
  let totalForks = 0;
  const langMap = new Map<string, number>();

  for (const r of allRepos) {
    totalStars += r.stargazers_count || 0;
    totalForks += r.forks_count || 0;
    if (r.language) {
      langMap.set(r.language, (langMap.get(r.language) || 0) + 1);
    }
  }

  const langTotal = Array.from(langMap.values()).reduce((a, b) => a + b, 0) || 1;
  const languages = Array.from(langMap.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([name, count]) => ({
      name,
      count,
      percentage: Math.round((count / langTotal) * 100),
    }));

  const snapshot: GitHubSnapshot = {
    profile,
    repos: allRepos,
    stats: {
      totalRepos: profile.public_repos ?? allRepos.length,
      totalStars,
      totalForks,
      followers: profile.followers ?? 0,
      following: profile.following ?? 0,
      languages,
    },
    fetchedAt: new Date().toISOString(),
    source: 'github-direct',
    rateLimitRemaining: rateLimitRemaining ? Number(rateLimitRemaining) : null,
  };

  writeCache(snapshot);
  return snapshot;
}
