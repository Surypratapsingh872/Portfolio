import { motion } from 'framer-motion';
import { Brain, Code2, Database, Layers, Server, Wrench } from 'lucide-react';
import type { SkillCategory, SkillGroup } from '../../types';

const ICONS: Record<SkillCategory, typeof Code2> = {
  PROGRAMMING: Code2,
  'AI/ML': Brain,
  BACKEND: Server,
  DATABASE: Database,
  FRONTEND: Layers,
  TOOLS: Wrench,
};

export function ToolkitSection({ skills }: { skills: SkillGroup[] }) {
  return (
    <section id="toolkit" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7 }}
          className="mb-14"
        >
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.3em] text-[#ff2e55]">
            04 // Engineering Stack
          </p>
          <h2 className="mt-3 font-display text-[clamp(2.2rem,5vw,4rem)] font-extrabold leading-[1.02] tracking-[-0.025em] text-white">
            Technical{' '}
            <span className="font-serif font-normal italic text-[#fb7185]">Toolkit</span>
          </h2>
          <p className="mt-3 max-w-xl text-sm text-zinc-400">
            Core languages, frameworks, AI/ML libraries, databases, and developer tooling used
            across real projects.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {skills.map((group, idx) => {
            const Icon = ICONS[group.category] || Code2;
            return (
              <motion.div
                key={group.category}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.6, delay: idx * 0.06 }}
                className="glass-wine glass-wine-hover rounded-3xl p-6 sm:p-7"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#e11d48]/35 bg-[#1f060c] text-[#ff2e55]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#fb7185]">
                      {group.category}
                    </p>
                    <h3 className="font-display text-lg font-bold text-white">{group.label}</h3>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap gap-2">
                  {group.items.map((item) => (
                    <span
                      key={item}
                      className="rounded-full border border-white/10 bg-[#0b0305]/80 px-3.5 py-1.5 font-mono text-xs text-zinc-200 transition hover:border-[#ff2e55]/60 hover:bg-[#1f060c] hover:text-white"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
