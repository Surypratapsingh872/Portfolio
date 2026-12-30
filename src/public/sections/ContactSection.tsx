import { useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, CheckCircle2, Github, Linkedin, Mail, Send } from 'lucide-react';
import { submitContactMessage } from '../../services/portfolioService';
import type { Profile } from '../../types';

export function ContactSection({ profile }: { profile: Profile }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setSubmitting(true);
    try {
      const res = await submitContactMessage({ name, email, subject, message, website });
      setFeedback({ type: 'success', text: res.message });
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to send message right now.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="relative overflow-hidden py-24 sm:py-32">
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 h-[520px] w-[720px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#e11d48]/12 blur-[150px]"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
          {/* Left editorial headline */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7 }}
            className="lg:col-span-5"
          >
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.3em] text-[#ff2e55]">
              07 // Get In Touch
            </p>
            <h2 className="mt-4 font-display text-[clamp(2.2rem,4.5vw,3.6rem)] font-extrabold leading-[1.03] tracking-[-0.025em] text-white">
              HAVE AN IDEA?
              <br />
              <span className="font-serif font-normal italic text-[#fb7185]">
                LET&apos;S BUILD
              </span>{' '}
              SOMETHING INTELLIGENT.
            </h2>

            <p className="mt-5 text-sm leading-relaxed text-zinc-400 sm:text-base">
              Available for AI/ML internships, backend engineering collaborations, hackathons, and
              innovative software projects.
            </p>

            <div className="mt-8 space-y-4">
              <a
                href={`mailto:${profile.email}`}
                className="glass-wine glass-wine-hover flex items-center justify-between rounded-2xl p-4"
              >
                <div className="flex items-center gap-3">
                  <Mail className="h-5 w-5 text-[#ff2e55]" />
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">
                      Direct Email
                    </p>
                    <p className="text-sm font-medium text-white">{profile.email}</p>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-zinc-400" />
              </a>

              <a
                href={profile.linkedin_url}
                target="_blank"
                rel="noreferrer"
                className="glass-wine glass-wine-hover flex items-center justify-between rounded-2xl p-4"
              >
                <div className="flex items-center gap-3">
                  <Linkedin className="h-5 w-5 text-[#ff2e55]" />
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">
                      LinkedIn
                    </p>
                    <p className="text-sm font-medium text-white">Sury Pratap Singh</p>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-zinc-400" />
              </a>

              <a
                href={profile.github_url}
                target="_blank"
                rel="noreferrer"
                className="glass-wine glass-wine-hover flex items-center justify-between rounded-2xl p-4"
              >
                <div className="flex items-center gap-3">
                  <Github className="h-5 w-5 text-[#ff2e55]" />
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500">
                      GitHub
                    </p>
                    <p className="text-sm font-medium text-white">@{profile.github_username}</p>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-zinc-400" />
              </a>
            </div>
          </motion.div>

          {/* Right validated form */}
          <motion.form
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            onSubmit={handleSubmit}
            className="glass-wine rounded-3xl p-6 sm:p-9 lg:col-span-7"
          >
            {/* Hidden honeypot for spam bots */}
            <input
              type="text"
              name="website"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
              className="hidden"
              aria-hidden="true"
            />

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="contact-name"
                  className="mb-2 block font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-300"
                >
                  Your Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  minLength={2}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full rounded-xl border border-white/10 bg-[#090305] px-4 py-3 text-sm text-white placeholder-zinc-600 outline-none transition focus:border-[#ff2e55]"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="mb-2 block font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-300"
                >
                  Email Address
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-white/10 bg-[#090305] px-4 py-3 text-sm text-white placeholder-zinc-600 outline-none transition focus:border-[#ff2e55]"
                />
              </div>
            </div>

            <div className="mt-5">
              <label
                htmlFor="contact-subject"
                className="mb-2 block font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-300"
              >
                Subject
              </label>
              <input
                id="contact-subject"
                type="text"
                required
                minLength={2}
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Internship opportunity / Project collaboration"
                className="w-full rounded-xl border border-white/10 bg-[#090305] px-4 py-3 text-sm text-white placeholder-zinc-600 outline-none transition focus:border-[#ff2e55]"
              />
            </div>

            <div className="mt-5">
              <label
                htmlFor="contact-message"
                className="mb-2 block font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-300"
              >
                Message
              </label>
              <textarea
                id="contact-message"
                rows={5}
                required
                minLength={10}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell me about your idea, role, or project..."
                className="w-full resize-none rounded-xl border border-white/10 bg-[#090305] px-4 py-3 text-sm text-white placeholder-zinc-600 outline-none transition focus:border-[#ff2e55]"
              />
            </div>

            {feedback && (
              <div
                className={`mt-5 flex items-center gap-2 rounded-xl border px-4 py-3 text-xs ${
                  feedback.type === 'success'
                    ? 'border-emerald-500/40 bg-emerald-950/40 text-emerald-200'
                    : 'border-[#ff2e55]/40 bg-[#2a0710]/70 text-rose-200'
                }`}
              >
                {feedback.type === 'success' && <CheckCircle2 className="h-4 w-4 shrink-0" />}
                <span>{feedback.text}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#e11d48] px-7 py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-white shadow-[0_14px_38px_-10px_rgba(225,29,72,0.65)] transition hover:bg-[#ff2e55] disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              {submitting ? 'Sending Securely...' : 'Send Message'}
            </button>
          </motion.form>
        </div>
      </div>
    </section>
  );
}
