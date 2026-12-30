import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Download, ExternalLink, FileText, Linkedin } from 'lucide-react';
import { fetchLatestResume } from '../services/portfolioService';
import { SEED_PROFILE } from '../data/seedData';
import type { ResumeRecord } from '../types';

export function ResumePage() {
  const [resume, setResume] = useState<ResumeRecord | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLatestResume()
      .then((res) => setResume(res))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-cinema-radial text-white">
      <div className="noise-overlay" aria-hidden="true" />

      <header className="border-b border-[#e11d48]/20 bg-[#070304]/80 backdrop-blur-xl">
        <div className="mx-auto flex h-20 max-w-6xl items-center justify-between px-5 sm:px-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-zinc-300 transition hover:text-[#ff2e55]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Portfolio
          </Link>

          {resume && (
            <div className="flex items-center gap-3">
              <a
                href={resume.file_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-200 transition hover:border-[#ff2e55]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Open Tab
              </a>
              <a
                href={resume.file_url}
                download={resume.file_name}
                className="inline-flex items-center gap-2 rounded-full bg-[#e11d48] px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-[#ff2e55]"
              >
                <Download className="h-3.5 w-3.5" />
                Download PDF
              </a>
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 py-14 sm:px-8">
        <div className="mb-8">
          <p className="font-mono text-xs uppercase tracking-[0.28em] text-[#ff2e55]">
            Curriculum Vitae
          </p>
          <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight text-white">
            {SEED_PROFILE.full_name}
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            B.Tech CSE (AI &amp; Data Science) • AKS University, Satna • Class of 2028
          </p>
        </div>

        {loading && <div className="glass-wine h-[520px] animate-pulse rounded-3xl" />}

        {!loading && resume && (
          <div className="glass-wine overflow-hidden rounded-3xl">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-6 py-4">
              <div className="flex items-center gap-3">
                <FileText className="h-5 w-5 text-[#ff2e55]" />
                <div>
                  <p className="text-sm font-semibold text-white">{resume.title}</p>
                  <p className="font-mono text-[11px] text-zinc-400">
                    {resume.file_name}
                    {resume.version_label ? ` • ${resume.version_label}` : ''}
                  </p>
                </div>
              </div>
              <span className="rounded-full border border-emerald-500/30 bg-emerald-950/50 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-emerald-300">
                Latest Approved Resume
              </span>
            </div>
            <iframe
              src={resume.file_url}
              title={`${SEED_PROFILE.full_name} Resume`}
              className="h-[72vh] w-full bg-[#120408]"
            />
          </div>
        )}

        {!loading && !resume && (
          <div className="space-y-6">
            {/* Exact verified resume summary from owner's original 1-page resume */}
            <article className="glass-wine rounded-3xl p-7 sm:p-10">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-6">
                <div>
                  <h2 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
                    SURY PRATAP SINGH
                  </h2>
                  <p className="mt-1.5 font-mono text-xs text-zinc-300">
                    Satna, Madhya Pradesh, India • +91 9201241708 • {SEED_PROFILE.email}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-4 font-mono text-xs text-[#fb7185]">
                    <a href={SEED_PROFILE.linkedin_url} target="_blank" rel="noreferrer" className="hover:underline">
                      linkedin.com/in/sury-pratap-singh-139aa9326
                    </a>
                    <a href={SEED_PROFILE.github_url} target="_blank" rel="noreferrer" className="hover:underline">
                      github.com/Surypratapsingh872
                    </a>
                  </div>
                </div>
                <span className="rounded-full border border-[#e11d48]/35 bg-[#1f060c] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#fb7185]">
                  Original Resume Content
                </span>
              </div>

              <div className="mt-6 space-y-6 text-sm leading-relaxed text-zinc-300">
                <section>
                  <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#ff2e55]">
                    Professional Summary
                  </h3>
                  <p className="mt-2">
                    B.Tech CSE (AI &amp; Data Science) student with hands-on project experience in
                    Python, SQL and data analytics. Builds Machine Learning, Deep Learning and
                    Generative AI applications, with FastAPI backends and relational databases.
                    Seeking data, AI/ML and Python backend internships.
                  </p>
                </section>

                <section>
                  <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#ff2e55]">
                    Education
                  </h3>
                  <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2">
                    <p className="font-semibold text-white">
                      AKS University, Satna — B.Tech, Computer Science &amp; Engineering (AI &amp; Data Science)
                    </p>
                    <p className="font-mono text-xs text-zinc-400">2024–2028 (Expected) • CGPA: 8.00/10</p>
                  </div>
                </section>

                <section>
                  <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#ff2e55]">
                    Technical Skills
                  </h3>
                  <ul className="mt-2 space-y-1.5">
                    <li><strong className="text-white">Programming:</strong> Python, SQL, JavaScript, HTML5, CSS3</li>
                    <li><strong className="text-white">Data Analytics:</strong> Pandas, NumPy, Matplotlib, Seaborn, Data Preprocessing, Data Visualization, Statistical Analysis</li>
                    <li><strong className="text-white">AI/ML:</strong> Machine Learning, Deep Learning, NLP, Computer Vision, Model Evaluation, TensorFlow, Keras, Scikit-learn, OpenCV, YOLOv8, MobileNetV2</li>
                    <li><strong className="text-white">Generative AI:</strong> LLMs, RAG, Transformers, AI Agents, Multi-Agent Systems</li>
                    <li><strong className="text-white">Backend &amp; Database:</strong> FastAPI, Flask, SQLAlchemy, Pydantic, JWT, Redis, MySQL, PostgreSQL, MongoDB, SQLite</li>
                    <li><strong className="text-white">Tools:</strong> Git, GitHub, VS Code, Postman, Jupyter Notebook, Google Colab</li>
                  </ul>
                </section>

                <section>
                  <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#ff2e55]">
                    Projects
                  </h3>
                  <div className="mt-3 space-y-4">
                    <div>
                      <p className="font-semibold text-white">AgriVision-AI — Smart Agriculture Platform</p>
                      <ul className="mt-1 list-disc space-y-1 pl-5 text-zinc-300">
                        <li>Built AI-based crop, disease and weed detection using YOLOv8, TensorFlow/Keras and OpenCV.</li>
                        <li>Developed crop, fertilizer, irrigation, weather and market modules with notifications and analytics using FastAPI, SQLAlchemy and MySQL.</li>
                      </ul>
                    </div>
                    <div>
                      <p className="font-semibold text-white">ChronoGenesis-AI — Multi-Agent Causal Simulation Platform</p>
                      <ul className="mt-1 list-disc space-y-1 pl-5 text-zinc-300">
                        <li>Built a multi-agent platform for causal scenario modeling and future simulation with Research, Simulation, Critic and Risk Agents.</li>
                        <li>Developed a FastAPI backend with JWT authentication, PostgreSQL, scenario management and analytics.</li>
                      </ul>
                    </div>
                    <div>
                      <p className="font-semibold text-white">SafeSphere AI — Public Safety Platform</p>
                      <ul className="mt-1 list-disc space-y-1 pl-5 text-zinc-300">
                        <li>Designed AI-based crime risk prediction, danger-zone detection and smart risk scoring.</li>
                        <li>Built a FastAPI backend with Redis, automated alerts and an emergency SOS system.</li>
                      </ul>
                    </div>
                  </div>
                </section>

                <section>
                  <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#ff2e55]">
                    Certifications &amp; Hackathons
                  </h3>
                  <ul className="mt-2 space-y-1.5">
                    <li><strong className="text-white">Certification:</strong> Critical Thinking in the AI Era — HP (DataForge 2026)</li>
                    <li><strong className="text-white">Hackathons:</strong> Participated in multiple national-level and institutional hackathons, including SIH 2026, DataForge and Codevital.</li>
                  </ul>
                </section>

                <section>
                  <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#ff2e55]">
                    Additional Information
                  </h3>
                  <ul className="mt-2 space-y-1.5">
                    <li><strong className="text-white">Relevant Coursework:</strong> Data &amp; Visual Analytics, DBMS, Machine Learning, Deep Learning, NLP, Data Structures &amp; Algorithms, OOP</li>
                    <li><strong className="text-white">Languages:</strong> English, Hindi</li>
                    <li><strong className="text-white">Internship Availability:</strong> Remote / On-site</li>
                  </ul>
                </section>
              </div>
            </article>

            {/* Upload notice for original downloadable PDF binary */}
            <div className="glass-wine flex flex-col items-start justify-between gap-4 rounded-2xl p-5 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3">
                <FileText className="mt-0.5 h-5 w-5 shrink-0 text-[#ff2e55]" />
                <p className="text-xs leading-relaxed text-zinc-400">
                  To enable direct PDF file download on this page, upload the original{' '}
                  <code className="text-zinc-200">.pdf</code> file inside the private Admin
                  Dashboard under <strong className="text-white">Resume Management</strong>.
                </p>
              </div>
              <a
                href={SEED_PROFILE.linkedin_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#e11d48] px-5 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-[#ff2e55]"
              >
                <Linkedin className="h-3.5 w-3.5" />
                LinkedIn
              </a>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
