import { SEED_PORTFOLIO_PAYLOAD, SEED_SKILLS } from '../data/seedData';
import type { PublicPortfolioPayload, ResumeRecord, SkillCategory, SkillGroup } from '../types';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

const SKILL_LABELS: Record<SkillCategory, string> = {
  PROGRAMMING: 'Programming',
  'AI/ML': 'AI / ML & Vision',
  BACKEND: 'Backend',
  DATABASE: 'Database',
  FRONTEND: 'Frontend',
  TOOLS: 'Tools & Platforms',
};

function groupSkills(rows: Array<{ category: SkillCategory; title: string }>): SkillGroup[] {
  if (!rows.length) return SEED_SKILLS;
  const map = new Map<SkillCategory, string[]>();
  for (const r of rows) {
    if (!map.has(r.category)) map.set(r.category, []);
    map.get(r.category)!.push(r.title);
  }
  return Array.from(map.entries()).map(([category, items]) => ({
    category,
    label: SKILL_LABELS[category] || category,
    items,
  }));
}

export async function fetchPublicPortfolio(): Promise<PublicPortfolioPayload> {
  try {
    const res = await fetch(`${API_BASE}/portfolio/public`, {
      headers: { Accept: 'application/json' },
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.source === 'supabase' && data.profile) {
        return {
          profile: data.profile,
          projects: data.projects?.length ? data.projects : SEED_PORTFOLIO_PAYLOAD.projects,
          certifications: data.certifications?.length
            ? data.certifications
            : SEED_PORTFOLIO_PAYLOAD.certifications,
          achievements: data.achievements?.length
            ? data.achievements
            : SEED_PORTFOLIO_PAYLOAD.achievements,
          internships: data.internships?.length
            ? data.internships
            : SEED_PORTFOLIO_PAYLOAD.internships,
          education: data.education?.length ? data.education : SEED_PORTFOLIO_PAYLOAD.education,
          skills: groupSkills(data.skills || []),
          resume: data.resume || null,
          source: 'supabase',
        };
      }
    }
  } catch {
    // Gracefully fall back to verified seed data when backend/Supabase isn't connected yet
  }
  return SEED_PORTFOLIO_PAYLOAD;
}

export async function fetchLatestResume(): Promise<ResumeRecord | null> {
  try {
    const res = await fetch(`${API_BASE}/resume/latest`);
    if (res.ok) {
      const data = await res.json();
      return data?.resume || null;
    }
  } catch {
    // Ignore when backend offline
  }
  return null;
}

export async function submitContactMessage(payload: {
  name: string;
  email: string;
  subject: string;
  message: string;
  website?: string;
}): Promise<{ ok: boolean; message: string }> {
  const res = await fetch(`${API_BASE}/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || 'Could not send message. Please try emailing directly.');
  }
  return {
    ok: true,
    message: data?.message || 'Message received successfully.',
  };
}
