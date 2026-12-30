import { motion } from 'framer-motion';
import { GraduationCap, MapPin } from 'lucide-react';
import type { EducationItem } from '../../types';

export function JourneySection({ education }: { education: EducationItem[] }) {
  return (
    <section id="journey" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7 }}
          className="mb-14"
        >
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.3em] text-[#ff2e55]">
            06 // Timeline
          </p>
          <h2 className="mt-3 font-display text-[clamp(2.2rem,5vw,4rem)] font-extrabold leading-[1.02] tracking-[-0.025em] text-white">
            Education &amp;{' '}
            <span className="font-serif font-normal italic text-[#fb7185]">Journey</span>
          </h2>
        </motion.div>

        <div className="relative ml-3 border-l border-[#e11d48]/30 pl-8 sm:ml-6 sm:pl-12">
          {education.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, x: -18 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.6, delay: idx * 0.08 }}
              className="relative mb-10 last:mb-0"
            >
              {/* Timeline node */}
              <span
                className="absolute -left-[41px] top-6 flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#ff2e55] bg-[#070304] shadow-[0_0_16px_rgba(255,46,85,0.65)] sm:-left-[57px]"
                aria-hidden="true"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#ff2e55]" />
              </span>

              <div className="glass-wine glass-wine-hover rounded-3xl p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 rounded-full border border-[#e11d48]/35 bg-[#1f060c] px-3.5 py-1 font-mono text-xs font-semibold text-[#ff2e55]">
                    <GraduationCap className="h-3.5 w-3.5" />
                    {item.period}
                  </span>
                  {item.score_label && (
                    <span className="rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1 font-mono text-xs text-zinc-200">
                      {item.score_label}
                    </span>
                  )}
                </div>

                <h3 className="mt-4 font-display text-xl font-bold text-white sm:text-2xl">
                  {item.title}
                </h3>
                <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-zinc-400">
                  <span>{item.institution}</span>
                  {item.location && (
                    <span className="inline-flex items-center gap-1 text-zinc-500">
                      <MapPin className="h-3.5 w-3.5 text-[#e11d48]" />
                      {item.location}
                    </span>
                  )}
                </p>
                {item.description && (
                  <p className="mt-3 max-w-3xl text-sm leading-relaxed text-zinc-300">
                    {item.description}
                  </p>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
