import { ArrowUpRight, Github, Linkedin, Mail } from 'lucide-react';
import type { Profile } from '../types';

export function Footer({ profile }: { profile: Profile }) {
  const year = new Date().getFullYear();

  return (
    <footer className="relative border-t border-[#e11d48]/18 bg-[#050203] py-12">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 sm:px-8 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="font-display text-lg font-extrabold tracking-wide text-white">
            {profile.full_name}
          </p>
          <p className="mt-1 font-mono text-xs uppercase tracking-[0.2em] text-zinc-400">
            AI/ML Developer • Satna, Madhya Pradesh, India
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <a
            href={profile.github_url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 font-mono text-xs text-zinc-200 transition hover:border-[#e11d48]/60 hover:text-white"
          >
            <Github className="h-3.5 w-3.5" />
            GitHub
            <ArrowUpRight className="h-3 w-3 opacity-60" />
          </a>
          <a
            href={profile.linkedin_url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 font-mono text-xs text-zinc-200 transition hover:border-[#e11d48]/60 hover:text-white"
          >
            <Linkedin className="h-3.5 w-3.5" />
            LinkedIn
            <ArrowUpRight className="h-3 w-3 opacity-60" />
          </a>
          <a
            href={`mailto:${profile.email}`}
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 font-mono text-xs text-zinc-200 transition hover:border-[#e11d48]/60 hover:text-white"
          >
            <Mail className="h-3.5 w-3.5" />
            Email
          </a>
        </div>

        <p className="font-mono text-[11px] tracking-[0.14em] text-zinc-500">
          © {year} {profile.full_name}
        </p>
      </div>
    </footer>
  );
}
