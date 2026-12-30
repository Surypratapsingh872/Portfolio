import { useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  ExternalLink,
  GitFork,
  Github,
  RefreshCw,
  Star,
  Users,
} from 'lucide-react';
import { getGitHubSnapshot } from '../../services/githubClient';
import type { GitHubSnapshot, RepoCategory } from '../../types';

const CATEGORIES: RepoCategory[] = [
  'ALL',
  'AI/ML',
  'PYTHON',
  'BACKEND',
  'WEB DEVELOPMENT',
  'OTHER',
];

export function GitHubSection({ username }: { username: string }) {
  const [snapshot, setSnapshot] = useState<GitHubSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<RepoCategory>('ALL');

  const load = useCallback(
    async (force = false) => {
      if (force) setRefreshing(true);
      else setLoading(true);
      setError(null);
      try {
        const data = await getGitHubSnapshot(username, force);
        setSnapshot(data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Unable to synchronize with GitHub right now.'
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [username]
  );

  useEffect(() => {
    load(false);
  }, [load]);

  const filteredRepos = useMemo(() => {
    if (!snapshot) return [];
    if (filter === 'ALL') return snapshot.repos;
    return snapshot.repos.filter((r) => r.category === filter);
  }, [snapshot, filter]);

  return (
    <section id="github" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7 }}
          className="mb-12 flex flex-col gap-5 md:flex-row md:items-end md:justify-between"
        >
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.3em] text-[#ff2e55]">
              05 // Open Source &amp; Repositories
            </p>
            <h2 className="mt-3 font-display text-[clamp(2.2rem,5vw,4rem)] font-extrabold leading-[1.02] tracking-[-0.025em] text-white">
              GitHub{' '}
              <span className="font-serif font-normal italic text-[#fb7185]">Activity</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => load(true)}
              disabled={refreshing || loading}
              className="inline-flex items-center gap-2 rounded-full border border-[#e11d48]/40 bg-[#1f060c]/80 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-200 transition hover:border-[#ff2e55] hover:text-white disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              Sync Now
            </button>
            <a
              href={`https://github.com/${username}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-white/5 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.16em] text-white transition hover:bg-[#e11d48]"
            >
              <Github className="h-3.5 w-3.5" />@{username}
            </a>
          </div>
        </motion.div>

        {/* Loading skeleton */}
        {loading && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="glass-wine h-28 animate-pulse rounded-2xl" />
              ))}
            </div>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="glass-wine h-48 animate-pulse rounded-2xl" />
              ))}
            </div>
          </div>
        )}

        {/* Error state */}
        {!loading && error && (
          <div className="glass-wine flex flex-col items-center justify-center rounded-3xl p-10 text-center">
            <AlertCircle className="h-10 w-10 text-[#ff2e55]" />
            <p className="mt-4 font-display text-xl font-bold text-white">
              GitHub Synchronization Notice
            </p>
            <p className="mt-2 max-w-md text-sm text-zinc-400">{error}</p>
            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => load(true)}
                className="rounded-full bg-[#e11d48] px-5 py-2.5 font-mono text-xs uppercase tracking-[0.16em] text-white"
              >
                Retry Sync
              </button>
              <a
                href={`https://github.com/${username}`}
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-white/15 px-5 py-2.5 font-mono text-xs uppercase tracking-[0.16em] text-zinc-200"
              >
                Visit GitHub
              </a>
            </div>
          </div>
        )}

        {/* Loaded GitHub live data */}
        {!loading && !error && snapshot && (
          <>
            {/* Profile & authentic metrics */}
            <div className="glass-wine mb-8 grid grid-cols-1 gap-6 rounded-3xl p-6 lg:grid-cols-12 lg:items-center">
              <div className="flex items-center gap-4 lg:col-span-5">
                <img
                  src={snapshot.profile.avatar_url}
                  alt={snapshot.profile.login}
                  className="h-16 w-16 rounded-2xl border border-[#e11d48]/40 object-cover"
                />
                <div className="min-w-0">
                  <p className="truncate font-display text-xl font-bold text-white">
                    {snapshot.profile.name || snapshot.profile.login}
                  </p>
                  <p className="font-mono text-xs text-[#ff2e55]">@{snapshot.profile.login}</p>
                  {snapshot.profile.bio && (
                    <p className="mt-1 line-clamp-2 text-xs text-zinc-400">
                      {snapshot.profile.bio}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:col-span-7">
                {[
                  { label: 'Public Repos', value: snapshot.stats.totalRepos, icon: Github },
                  { label: 'Total Stars', value: snapshot.stats.totalStars, icon: Star },
                  { label: 'Followers', value: snapshot.stats.followers, icon: Users },
                  { label: 'Following', value: snapshot.stats.following, icon: GitFork },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-white/10 bg-[#0b0305]/70 p-4"
                  >
                    <stat.icon className="h-4 w-4 text-[#ff2e55]" />
                    <p className="mt-2 font-display text-2xl font-extrabold text-white">
                      {stat.value}
                    </p>
                    <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-400">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Authentic language distribution bar */}
            {snapshot.stats.languages.length > 0 && (
              <div className="glass-wine mb-8 rounded-2xl p-5">
                <div className="mb-3 flex items-center justify-between">
                  <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-300">
                    Repository Languages (Live from GitHub)
                  </p>
                  <p className="font-mono text-[10px] text-zinc-500">
                    Source: {snapshot.source} • Synced{' '}
                    {new Date(snapshot.fetchedAt).toLocaleTimeString()}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  {snapshot.stats.languages.map((lang) => (
                    <div
                      key={lang.name}
                      className="inline-flex items-center gap-2 rounded-full border border-[#e11d48]/25 bg-[#1a050b] px-3.5 py-1.5 font-mono text-xs text-zinc-200"
                    >
                      <span className="h-2 w-2 rounded-full bg-[#ff2e55]" />
                      {lang.name}
                      <span className="text-zinc-500">
                        {lang.count} ({lang.percentage}%)
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Category Filters */}
            <div className="mb-7 flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => {
                const count =
                  cat === 'ALL'
                    ? snapshot.repos.length
                    : snapshot.repos.filter((r) => r.category === cat).length;
                const active = filter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setFilter(cat)}
                    className={`rounded-full border px-4 py-2 font-mono text-[11px] uppercase tracking-[0.16em] transition ${
                      active
                        ? 'border-[#ff2e55] bg-[#e11d48] text-white'
                        : 'border-white/10 bg-white/[0.03] text-zinc-300 hover:border-[#e11d48]/50 hover:text-white'
                    }`}
                  >
                    {cat} <span className="ml-1 opacity-70">({count})</span>
                  </button>
                );
              })}
            </div>

            {/* Repos grid */}
            {filteredRepos.length === 0 ? (
              <div className="glass-wine rounded-2xl p-10 text-center text-sm text-zinc-400">
                No public repositories matched the <strong className="text-white">{filter}</strong>{' '}
                category yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {filteredRepos.map((repo) => (
                  <a
                    key={repo.id}
                    href={repo.html_url}
                    target="_blank"
                    rel="noreferrer"
                    className="group glass-wine glass-wine-hover flex flex-col rounded-2xl p-5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="rounded-full border border-[#e11d48]/30 bg-[#1f060c] px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#fb7185]">
                        {repo.category}
                      </span>
                      <ExternalLink className="h-4 w-4 text-zinc-500 transition group-hover:text-[#ff2e55]" />
                    </div>

                    <h3 className="mt-3 truncate font-display text-lg font-bold text-white transition group-hover:text-[#ff2e55]">
                      {repo.name}
                    </h3>
                    <p className="mt-2 line-clamp-2 flex-1 text-xs leading-relaxed text-zinc-400">
                      {repo.description || 'Public GitHub repository by Sury Pratap Singh.'}
                    </p>

                    {repo.topics && repo.topics.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {repo.topics.slice(0, 3).map((topic) => (
                          <span
                            key={topic}
                            className="rounded-md bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] text-zinc-300"
                          >
                            #{topic}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3 font-mono text-[11px] text-zinc-400">
                      <span className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-[#e11d48]" />
                        {repo.language || 'Code'}
                      </span>
                      <div className="flex items-center gap-3">
                        <span className="inline-flex items-center gap-1">
                          <Star className="h-3.5 w-3.5" />
                          {repo.stargazers_count}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <GitFork className="h-3.5 w-3.5" />
                          {repo.forks_count}
                        </span>
                      </div>
                    </div>
                  </a>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
