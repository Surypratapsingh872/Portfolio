import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, ExternalLink, Github, X } from 'lucide-react';
import type { Project } from '../../types';

export function ProjectsSection({ projects }: { projects: Project[] }) {
  const [selected, setSelected] = useState<Project | null>(null);

  return (
    <section id="projects" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7 }}
          className="mb-14 flex flex-col gap-4 md:flex-row md:items-end md:justify-between"
        >
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.3em] text-[#ff2e55]">
              02 // Selected Works
            </p>
            <h2 className="mt-3 font-display text-[clamp(2.2rem,5vw,4rem)] font-extrabold leading-[1.02] tracking-[-0.025em] text-white">
              Featured{' '}
              <span className="font-serif font-normal italic text-[#fb7185]">Projects</span>
            </h2>
          </div>
          <p className="max-w-md text-sm text-zinc-400">
            Production-focused AI/ML platforms, computer vision pipelines, and scalable backend
            architectures.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          {projects.map((project, idx) => (
            <motion.article
              key={project.id}
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.65, delay: idx * 0.08 }}
              className="group glass-wine glass-wine-hover flex flex-col overflow-hidden rounded-3xl"
            >
              {/* Thumbnail */}
              <div className="relative aspect-[16/9] overflow-hidden border-b border-[#e11d48]/18 bg-[#0b0306]">
                <img
                  src={project.thumbnail_url || '/images/project-agrivision.svg'}
                  alt={project.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute left-4 top-4 rounded-full border border-[#e11d48]/40 bg-[#070304]/80 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#ff2e55] backdrop-blur-md">
                  0{idx + 1} • {project.category}
                </div>
              </div>

              {/* Content */}
              <div className="flex flex-1 flex-col p-6 sm:p-8">
                <h3 className="font-display text-2xl font-extrabold tracking-tight text-white transition-colors group-hover:text-[#ff2e55]">
                  {project.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-zinc-300">
                  {project.short_description}
                </p>

                <div className="mt-5 flex flex-wrap gap-2">
                  {project.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[11px] text-zinc-200"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="mt-auto flex flex-wrap items-center gap-3 pt-7">
                  <button
                    type="button"
                    onClick={() => setSelected(project)}
                    className="inline-flex items-center gap-2 rounded-full bg-[#e11d48] px-5 py-2.5 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-[#ff2e55]"
                  >
                    View Details
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>

                  {project.github_url && (
                    <a
                      href={project.github_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-zinc-200 transition hover:border-[#e11d48]/60 hover:text-white"
                    >
                      <Github className="h-3.5 w-3.5" />
                      GitHub
                    </a>
                  )}

                  {project.live_demo_url && (
                    <a
                      href={project.live_demo_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border border-[#e11d48]/35 px-4 py-2.5 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#fb7185] transition hover:border-[#ff2e55] hover:text-white"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Live Demo
                    </a>
                  )}
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>

      {/* Project Details Modal */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
            onClick={() => setSelected(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="project-modal-title"
              className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#e11d48]/35 bg-[#0e0407] shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close project details"
                className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/70 text-white transition hover:border-[#ff2e55] hover:bg-[#e11d48]"
              >
                <X className="h-5 w-5" />
              </button>

              <img
                src={selected.thumbnail_url || '/images/project-agrivision.svg'}
                alt={selected.title}
                className="aspect-[16/9] w-full object-cover"
              />

              <div className="p-6 sm:p-8">
                <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#ff2e55]">
                  {selected.category}
                </p>
                <h3
                  id="project-modal-title"
                  className="mt-2 font-display text-3xl font-extrabold text-white"
                >
                  {selected.title}
                </h3>
                <p className="mt-4 text-sm leading-relaxed text-zinc-300 sm:text-base">
                  {selected.description}
                </p>

                {selected.highlights && selected.highlights.length > 0 && (
                  <div className="mt-6">
                    <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-400">
                      Architecture Highlights
                    </p>
                    <ul className="mt-3 space-y-2">
                      {selected.highlights.map((h) => (
                        <li key={h} className="flex items-start gap-2.5 text-sm text-zinc-200">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#ff2e55]" />
                          {h}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="mt-6 flex flex-wrap gap-2">
                  {selected.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-[#e11d48]/30 bg-[#1f060c] px-3 py-1 font-mono text-[11px] text-zinc-200"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="mt-8 flex flex-wrap gap-3 border-t border-white/10 pt-5">
                  {selected.github_url && (
                    <a
                      href={selected.github_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-full bg-[#e11d48] px-6 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-[#ff2e55]"
                    >
                      <Github className="h-4 w-4" />
                      Open GitHub
                    </a>
                  )}
                  {selected.live_demo_url && (
                    <a
                      href={selected.live_demo_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-white transition hover:border-[#ff2e55]"
                    >
                      <ExternalLink className="h-4 w-4" />
                      Live Demo
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
