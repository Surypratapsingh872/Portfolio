import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Award, Calendar, ExternalLink, FileText, ShieldCheck, X } from 'lucide-react';
import type { Achievement, Certification, CredentialCategory, Internship } from '../../types';

type FilterTab = 'ALL' | CredentialCategory;

interface UnifiedCard {
  id: string;
  title: string;
  organization: string;
  dateLabel: string;
  category: CredentialCategory;
  statusLabel: string;
  description?: string;
  credentialId?: string;
  verificationUrl?: string;
  fileUrl?: string;
  fileType?: 'image' | 'pdf';
}

const TABS: FilterTab[] = [
  'ALL',
  'Professional Certifications',
  'Hackathons & Competitions',
  'Internships',
  'Training',
  'Recognition',
];

export function AchievementsSection({
  certifications,
  achievements,
  internships,
}: {
  certifications: Certification[];
  achievements: Achievement[];
  internships: Internship[];
}) {
  const [tab, setTab] = useState<FilterTab>('ALL');
  const [preview, setPreview] = useState<UnifiedCard | null>(null);

  const items = useMemo<UnifiedCard[]>(() => {
    const fromCerts: UnifiedCard[] = certifications
      .filter((c) => c.status === 'published')
      .map((c) => ({
      id: c.id,
      title: c.title,
      organization: c.issuing_organization,
      dateLabel: c.issue_date ? c.issue_date.slice(0, 4) : 'Verified',
      category: c.category,
      statusLabel: c.credential_id ? `ID: ${c.credential_id}` : c.category,
      description: c.description,
      credentialId: c.credential_id,
      verificationUrl: c.verification_url,
      fileUrl: c.file_url,
      fileType: c.file_type,
    }));

    const fromAchievements: UnifiedCard[] = achievements
      .filter((a) => a.status === 'published')
      .map((a) => ({
      id: a.id,
      title: a.title,
      organization: a.organization || a.event_name,
      dateLabel: String(a.year),
      category: a.category,
      statusLabel: a.participation_status,
      description: a.description,
      verificationUrl: a.verification_url,
      fileUrl: a.document_url,
    }));

    // Merge internships if not already represented in certifications
    const certTitles = new Set(fromCerts.map((c) => c.title.toLowerCase()));
    const fromInternships: UnifiedCard[] = internships
      .filter(
        (i) =>
          i.status === 'published' &&
          !certTitles.has(i.title.toLowerCase()) &&
          !certTitles.has(`${i.organization.toLowerCase()} ${i.title.toLowerCase()}`)
      )
      .map((i) => ({
        id: i.id,
        title: `${i.organization} — ${i.title}`,
        organization: i.organization,
        dateLabel: i.year_label || '2026',
        category: 'Internships',
        statusLabel: i.participation_status,
        description: i.description,
        fileUrl: i.document_url,
      }));

    return [...fromAchievements, ...fromCerts, ...fromInternships];
  }, [certifications, achievements, internships]);

  const filtered = useMemo(
    () => (tab === 'ALL' ? items : items.filter((i) => i.category === tab)),
    [items, tab]
  );

  return (
    <section id="achievements" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7 }}
          className="mb-10"
        >
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.3em] text-[#ff2e55]">
            03 // Credentials &amp; Activities
          </p>
          <h2 className="mt-3 font-display text-[clamp(2.2rem,5vw,4rem)] font-extrabold leading-[1.02] tracking-[-0.025em] text-white">
            Certifications &amp;{' '}
            <span className="font-serif font-normal italic text-[#fb7185]">Achievements</span>
          </h2>
          <p className="mt-3 max-w-2xl text-sm text-zinc-400">
            Verified hackathons, internships, nominations, and certifications managed dynamically
            through the private owner dashboard.
          </p>
        </motion.div>

        {/* Category tabs */}
        <div className="mb-9 flex flex-wrap gap-2">
          {TABS.map((t) => {
            const active = tab === t;
            const count = t === 'ALL' ? items.length : items.filter((i) => i.category === t).length;
            return (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={`rounded-full border px-4 py-2 font-mono text-[11px] uppercase tracking-[0.14em] transition ${
                  active
                    ? 'border-[#ff2e55] bg-[#e11d48] text-white'
                    : 'border-white/10 bg-white/[0.03] text-zinc-300 hover:border-[#e11d48]/50 hover:text-white'
                }`}
              >
                {t} <span className="ml-1 opacity-70">({count})</span>
              </button>
            );
          })}
        </div>

        {/* Cards grid */}
        {filtered.length === 0 ? (
          <div className="glass-wine rounded-3xl p-10 text-center text-sm text-zinc-400">
            No published items in <strong className="text-white">{tab}</strong> yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item, idx) => (
              <motion.button
                key={item.id}
                type="button"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.55, delay: idx * 0.05 }}
                onClick={() => setPreview(item)}
                className="group glass-wine glass-wine-hover flex flex-col rounded-3xl p-6 text-left"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-[#e11d48]/30 bg-[#1f060c] text-[#ff2e55]">
                    {item.category === 'Internships' ? (
                      <ShieldCheck className="h-5 w-5" />
                    ) : item.fileType === 'pdf' ? (
                      <FileText className="h-5 w-5" />
                    ) : (
                      <Award className="h-5 w-5" />
                    )}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-300">
                    <Calendar className="h-3 w-3 text-[#ff2e55]" />
                    {item.dateLabel}
                  </span>
                </div>

                <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#fb7185]">
                  {item.category}
                </p>
                <h3 className="mt-2 font-display text-xl font-bold leading-snug text-white transition group-hover:text-[#ff2e55]">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs font-medium text-zinc-400">{item.organization}</p>

                <div className="mt-auto pt-5">
                  <span className="inline-flex rounded-full border border-[#e11d48]/28 bg-[#1a050b] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-200">
                    {item.statusLabel}
                  </span>
                </div>
              </motion.button>
            ))}
          </div>
        )}
      </div>

      {/* Certificate / Activity Preview Modal */}
      <AnimatePresence>
        {preview && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPreview(null)}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-[#e11d48]/35 bg-[#0e0407] p-7 shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setPreview(null)}
                aria-label="Close certificate preview"
                className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/70 text-white hover:border-[#ff2e55]"
              >
                <X className="h-4 w-4" />
              </button>

              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#ff2e55]">
                {preview.category}
              </p>
              <h3 className="mt-2 pr-8 font-display text-2xl font-extrabold text-white">
                {preview.title}
              </h3>
              <p className="mt-1 text-sm text-zinc-400">
                {preview.organization} • {preview.dateLabel}
              </p>

              <div className="mt-4 inline-flex rounded-full border border-[#e11d48]/35 bg-[#1f060c] px-3.5 py-1 font-mono text-[11px] text-zinc-200">
                Status: {preview.statusLabel}
              </div>

              {preview.fileUrl && (
                <div className="mt-6 overflow-hidden rounded-2xl border border-white/10 bg-[#070304]">
                  {preview.fileType === 'image' ? (
                    <img
                      src={preview.fileUrl}
                      alt={preview.title}
                      className="max-h-72 w-full object-contain"
                    />
                  ) : (
                    <div className="flex items-center justify-between p-5">
                      <span className="flex items-center gap-2 font-mono text-xs text-zinc-200">
                        <FileText className="h-4 w-4 text-[#ff2e55]" />
                        Attached Certificate Document
                      </span>
                      <a
                        href={preview.fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#e11d48] px-4 py-1.5 font-mono text-[11px] uppercase text-white"
                      >
                        Open
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  )}
                </div>
              )}

              {preview.description && (
                <p className="mt-5 text-sm leading-relaxed text-zinc-300">{preview.description}</p>
              )}

              {preview.credentialId && (
                <p className="mt-4 font-mono text-xs text-zinc-400">
                  Credential ID: <span className="text-white">{preview.credentialId}</span>
                </p>
              )}

              <div className="mt-7 flex flex-wrap gap-3 border-t border-white/10 pt-5">
                {preview.verificationUrl && (
                  <a
                    href={preview.verificationUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-[#e11d48] px-5 py-2.5 font-mono text-xs uppercase tracking-[0.16em] text-white"
                  >
                    Verify Credential
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setPreview(null)}
                  className="rounded-full border border-white/15 px-5 py-2.5 font-mono text-xs uppercase tracking-[0.16em] text-zinc-200"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
