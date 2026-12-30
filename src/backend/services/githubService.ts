import { env } from '../config/env.ts';

type RepoCategory = 'AI/ML' | 'PYTHON' | 'BACKEND' | 'WEB DEVELOPMENT' | 'OTHER';

interface CachedSnapshot {
  data: Record<string, unknown>;
  expiresAt: number;
}

const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes
let cache: CachedSnapshot | null = null;

function categorizeRepo(repo: {
  name: string;
  description: string | null;
  language: string | null;
  topics?: string[];
}): RepoCategory {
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

function githubHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'SuryPratapSingh-Portfolio-Backend',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  if (env.githubToken) {
    headers.Authorization = `Bearer ${env.githubToken}`;
  }
  return headers;
}

export async function fetchGitHubSnapshot(forceRefresh = false) {
  if (!forceRefresh && cache && Date.now() < cache.expiresAt) {
    return { ...cache.data, source: 'cache' };
  }

  const username = encodeURIComponent(env.githubUsername);
  const profileRes = await fetch(`https://api.github.com/users/${username}`, {
    headers: githubHeaders(),
  });

  const rateLimitRemaining = profileRes.headers.get('x-ratelimit-remaining');

  if (!profileRes.ok) {
    if (cache) {
      return {
        ...cache.data,
        source: 'cache',
        rateLimitRemaining: rateLimitRemaining ? Number(rateLimitRemaining) : null,
      };
    }
    throw new Error(`GitHub profile API responded with status ${profileRes.status}`);
  }

  const profile = (await profileRes.json()) as {
    login: string;
    name: string | null;
    avatar_url: string;
    bio: string | null;
    public_repos: number;
    followers: number;
    following: number;
    html_url: string;
    location: string | null;
    created_at: string;
    updated_at: string;
  };

  // Fetch ALL public repositories with pagination
  const allRepos: Array<Record<string, unknown>> = [];
  let page = 1;
  const perPage = 100;
  while (page <= 10) {
    const repoRes = await fetch(
      `https://api.github.com/users/${username}/repos?per_page=${perPage}&page=${page}&sort=updated&direction=desc&type=public`,
      { headers: githubHeaders() }
    );
    if (!repoRes.ok) {
      break;
    }
    const batch = (await repoRes.json()) as Array<{
      id: number;
      name: string;
      full_name: string;
      description: string | null;
      html_url: string;
      homepage: string | null;
      language: string | null;
      stargazers_count: number;
      forks_count: number;
      topics?: string[];
      updated_at: string;
      pushed_at: string;
      fork: boolean;
      archived: boolean;
    }>;
    if (!Array.isArray(batch) || batch.length === 0) break;

    for (const r of batch) {
      allRepos.push({
        id: r.id,
        name: r.name,
        full_name: r.full_name,
        description: r.description,
        html_url: r.html_url,
        homepage: r.homepage,
        language: r.language,
        stargazers_count: r.stargazers_count,
        forks_count: r.forks_count,
        topics: r.topics || [],
        updated_at: r.updated_at,
        pushed_at: r.pushed_at,
        fork: r.fork,
        archived: r.archived,
        category: categorizeRepo(r),
      });
    }

    if (batch.length < perPage) break;
    page += 1;
  }

  let totalStars = 0;
  let totalForks = 0;
  const langCounts = new Map<string, number>();

  for (const r of allRepos) {
    totalStars += Number(r.stargazers_count || 0);
    totalForks += Number(r.forks_count || 0);
    const lang = r.language as string | null;
    if (lang) {
      langCounts.set(lang, (langCounts.get(lang) || 0) + 1);
    }
  }

  const totalLangRepos = Array.from(langCounts.values()).reduce((a, b) => a + b, 0) || 1;
  const languages = Array.from(langCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([name, count]) => ({
      name,
      count,
      percentage: Math.round((count / totalLangRepos) * 100),
    }));

  const snapshot = {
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
    source: 'backend-api',
    rateLimitRemaining: rateLimitRemaining ? Number(rateLimitRemaining) : null,
  };

  cache = {
    data: snapshot,
    expiresAt: Date.now() + CACHE_TTL_MS,
  };

  return snapshot;
}
