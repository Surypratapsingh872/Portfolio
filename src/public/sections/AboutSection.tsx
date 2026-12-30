import { motion } from 'framer-motion';
import { Github, GraduationCap, Linkedin, Mail, MapPin, Phone, Sparkles } from 'lucide-react';
import { DynamicProfileAvatar } from '../../components/DynamicProfileAvatar';
import type { Profile } from '../../types';

export function AboutSection({ profile }: { profile: Profile }) {
  return (
    <section id="about" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7 }}
          className="mb-14"
        >
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.3em] text-[#ff2e55]">
            01 // About Me
          </p>
          <h2 className="mt-3 font-display text-[clamp(2.2rem,5vw,4rem)] font-extrabold leading-[1.02] tracking-[-0.025em] text-white">
            Engineering{' '}
            <span className="font-serif font-normal italic text-[#fb7185]">Intelligent</span>{' '}
            Software
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          {/* Portrait card */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.75 }}
            className="lg:col-span-4"
          >
            <div className="glass-wine overflow-hidden rounded-3xl p-3">
              <DynamicProfileAvatar
                username={profile.github_username}
                fullName={profile.full_name}
                fallbackUrl={profile.avatar_url || '/images/sury-portrait.svg'}
                shape="rounded"
                className="w-full"
              />
              <div className="mt-4 flex items-center justify-between px-2 pb-1">
                <div>
                  <p className="font-display text-base font-bold text-white">{profile.full_name}</p>
                  <p className="mt-0.5 flex items-center gap-1.5 font-mono text-[11px] text-zinc-400">
                    <MapPin className="h-3.5 w-3.5 text-[#ff2e55]" />
                    {profile.location}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={profile.github_url}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="GitHub profile"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-zinc-200 transition hover:border-[#e11d48] hover:text-[#ff2e55]"
                  >
                    <Github className="h-4 w-4" />
                  </a>
                  <a
                    href={profile.linkedin_url}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="LinkedIn profile"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-zinc-200 transition hover:border-[#e11d48] hover:text-[#ff2e55]"
                  >
                    <Linkedin className="h-4 w-4" />
                  </a>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Bio + details */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.75 }}
            className="space-y-6 lg:col-span-8"
          >
            <div className="glass-wine rounded-3xl p-7 sm:p-10">
              <p className="text-base leading-relaxed text-zinc-200 sm:text-lg">{profile.bio}</p>

              <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-[#e11d48]/18 bg-[#0b0305]/70 p-5">
                  <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-[#ff2e55]">
                    <GraduationCap className="h-4 w-4" />
                    Education
                  </div>
                  <p className="mt-2 font-display text-base font-bold text-white">
                    B.Tech CSE (AI &amp; Data Science)
                  </p>
                  <p className="mt-1 text-sm text-zinc-400">
                    AKS University, Satna, Madhya Pradesh
                  </p>
                  <p className="mt-2 font-mono text-xs text-zinc-300">
                    Graduation: 2028 (Expected) • CGPA: 8.00/10
                  </p>
                </div>

                <div className="rounded-2xl border border-[#e11d48]/18 bg-[#0b0305]/70 p-5">
                  <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-[#ff2e55]">
                    <Sparkles className="h-4 w-4" />
                    Professional Identity
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {profile.roles.map((role) => (
                      <span
                        key={role}
                        className="rounded-full border border-[#e11d48]/28 bg-[#1f060c]/80 px-3 py-1 font-mono text-[11px] text-zinc-200"
                      >
                        {role}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="glass-wine rounded-3xl p-7">
              <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#ff2e55]">
                Technical Interests &amp; Focus Areas
              </p>
              <div className="mt-4 flex flex-wrap gap-2.5">
                {profile.technical_interests.map((interest) => (
                  <span
                    key={interest}
                    className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-xs text-zinc-200 transition hover:border-[#e11d48]/50 hover:text-white"
                  >
                    {interest}
                  </span>
                ))}
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-5 border-t border-white/10 pt-5">
                <a
                  href={`mailto:${profile.email}`}
                  className="inline-flex items-center gap-2 font-mono text-xs text-zinc-300 transition hover:text-[#ff2e55]"
                >
                  <Mail className="h-4 w-4 text-[#ff2e55]" />
                  {profile.email}
                </a>
                <a
                  href="tel:+919201241708"
                  className="inline-flex items-center gap-2 font-mono text-xs text-zinc-300 transition hover:text-[#ff2e55]"
                >
                  <Phone className="h-4 w-4 text-[#ff2e55]" />
                  +91 9201241708
                </a>
                <span className="font-mono text-xs text-zinc-500">
                  Class XII: 77% • Class X: 83%
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
