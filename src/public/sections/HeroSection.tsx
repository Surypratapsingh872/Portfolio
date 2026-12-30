import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ArrowDown, ArrowUpRight, Download, Github, Linkedin, Mail } from 'lucide-react';
import { HeroCanvas3D } from '../../components/HeroCanvas3D';
import { DynamicProfileAvatar } from '../../components/DynamicProfileAvatar';
import type { Profile } from '../../types';

export function HeroSection({ profile }: { profile: Profile }) {
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !heroRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.hero-stagger', {
        y: 34,
        opacity: 0,
        duration: 0.9,
        ease: 'power3.out',
        stagger: 0.08,
        clearProps: 'transform',
      });
    }, heroRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="home"
      ref={heroRef}
      className="relative flex min-h-screen items-center overflow-hidden bg-cinema-radial pt-24 pb-16"
    >
      {/* Interactive 3D crimson particle constellation */}
      <HeroCanvas3D />

      {/* Dramatic crimson spotlight & editorial grid */}
      <div className="pointer-events-none absolute inset-0 editorial-grid-bg opacity-55" aria-hidden="true" />
      <div
        className="pointer-events-none absolute right-[-12%] top-[8%] h-[520px] w-[520px] rounded-full bg-[#e11d48]/18 blur-[140px]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute left-[-10%] bottom-[5%] h-[420px] w-[420px] rounded-full bg-[#580f22]/32 blur-[130px]"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-10">
        {/* Left editorial typography column */}
        <div className="lg:col-span-7">
          {profile.availability_active && (
            <div className="hero-stagger mb-6 inline-flex items-center gap-2.5 rounded-full border border-[#e11d48]/35 bg-[#1f060c]/80 px-4 py-1.5 backdrop-blur-md">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#ff2e55] opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#ff2e55]" />
              </span>
              <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-200">
                {profile.availability_text}
              </span>
            </div>
          )}

          <p className="hero-stagger mb-3 font-mono text-xs font-semibold uppercase tracking-[0.34em] text-[#ff2e55]">
            {profile.headline}
          </p>

          <h1 className="hero-stagger font-display text-[clamp(2.8rem,7.2vw,6.2rem)] font-extrabold leading-[0.94] tracking-[-0.03em] text-white">
            SURY
            <br />
            PRATAP{' '}
            <span className="bg-gradient-to-r from-[#ff2e55] via-[#e11d48] to-[#9f1239] bg-clip-text text-transparent crimson-glow-text">
              SINGH
            </span>
          </h1>

          <p className="hero-stagger mt-6 max-w-2xl font-serif text-[clamp(1.35rem,2.4vw,2rem)] italic leading-snug text-zinc-200">
            &ldquo;{profile.tagline}&rdquo;
          </p>

          <p className="hero-stagger mt-4 max-w-xl text-sm leading-relaxed text-zinc-400 sm:text-base">
            B.Tech CSE (AI &amp; Data Science) at AKS University, Satna. Crafting computer vision
            pipelines, multi-agent AI systems, and scalable FastAPI backends.
          </p>

          {/* CTA Buttons */}
          <div className="hero-stagger mt-9 flex flex-wrap items-center gap-4">
            <a
              href="#projects"
              className="group inline-flex items-center gap-2.5 rounded-full bg-[#e11d48] px-7 py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-white shadow-[0_14px_40px_-10px_rgba(225,29,72,0.65)] transition hover:bg-[#ff2e55]"
            >
              EXPLORE MY WORK
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
            <a
              href="/resume"
              className="inline-flex items-center gap-2.5 rounded-full border border-[#e11d48]/40 bg-[#120408]/80 px-7 py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-zinc-100 backdrop-blur-md transition hover:border-[#ff2e55] hover:bg-[#2a0710]"
            >
              <Download className="h-4 w-4 text-[#ff2e55]" />
              DOWNLOAD RESUME
            </a>
          </div>

          {/* Social Links */}
          <div className="hero-stagger mt-9 flex flex-wrap items-center gap-6">
            <a
              href={profile.github_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.14em] text-zinc-300 transition hover:text-[#ff2e55]"
            >
              <Github className="h-4 w-4" />
              GitHub
            </a>
            <a
              href={profile.linkedin_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.14em] text-zinc-300 transition hover:text-[#ff2e55]"
            >
              <Linkedin className="h-4 w-4" />
              LinkedIn
            </a>
            <a
              href={`mailto:${profile.email}`}
              className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.14em] text-zinc-300 transition hover:text-[#ff2e55]"
            >
              <Mail className="h-4 w-4" />
              {profile.email}
            </a>
          </div>
        </div>

        {/* Right circular dynamic GitHub avatar frame */}
        <div className="hero-stagger lg:col-span-5">
          <div className="relative mx-auto max-w-[280px] sm:max-w-[340px] lg:max-w-[390px]">
            {/* Ambient crimson ring */}
            <div
              className="absolute -inset-4 rounded-full bg-gradient-to-br from-[#ff2e55]/40 via-transparent to-[#580f22]/55 blur-2xl"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -inset-3 rounded-full border border-[#e11d48]/25"
              aria-hidden="true"
            />
            <motion.div whileHover={{ scale: 1.02 }} transition={{ duration: 0.35 }}>
              <DynamicProfileAvatar
                username={profile.github_username}
                fullName={profile.full_name}
                fallbackUrl={profile.avatar_url || '/images/sury-portrait.svg'}
                shape="circle"
                priority
              />
            </motion.div>
            <div className="mt-5 text-center">
              <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#ff2e55]">
                Satna, Madhya Pradesh
              </p>
              <p className="mt-1 font-display text-sm font-bold text-zinc-200 sm:text-base">
                AI &amp; Data Science • Class of 2028
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <a
        href="#about"
        aria-label="Scroll to About section"
        className="absolute bottom-7 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 font-mono text-[10px] uppercase tracking-[0.3em] text-zinc-400 transition hover:text-[#ff2e55] md:flex"
      >
        <span>Scroll</span>
        <motion.span
          animate={{ y: [0, 7, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
        >
          <ArrowDown className="h-4 w-4 text-[#ff2e55]" />
        </motion.span>
      </a>

      {/* Editorial ticker strip at bottom */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 overflow-hidden border-t border-[#e11d48]/12 bg-[#0b0305]/70 py-2.5 backdrop-blur-sm md:hidden">
        <div className="flex w-[200%] animate-marquee whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.28em] text-zinc-400">
          <span className="mr-8">AI/ML DEVELOPER • PYTHON • COMPUTER VISION • FASTAPI • RAG •</span>
          <span className="mr-8">AI/ML DEVELOPER • PYTHON • COMPUTER VISION • FASTAPI • RAG •</span>
        </div>
      </div>
    </section>
  );
}
