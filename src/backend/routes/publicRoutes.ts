import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import crypto from 'crypto';
import { z } from 'zod';
import { env, supabaseAdmin, supabasePublic } from '../config/env.ts';
import { fetchGitHubSnapshot } from '../services/githubService.ts';

const router = Router();

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many messages sent from this IP. Please try again later.' },
});

const contactSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(180),
  subject: z.string().trim().min(2).max(200),
  message: z.string().trim().min(10).max(4000),
  website: z.string().optional(), // honeypot field
});

router.get('/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'sury-portfolio-api',
    timestamp: new Date().toISOString(),
    supabaseConfigured: Boolean(supabaseAdmin || supabasePublic),
  });
});

/**
 * Public GitHub snapshot (cached + paginated)
 */
router.get('/github', async (req, res) => {
  try {
    const force = req.query.refresh === '1';
    const snapshot = await fetchGitHubSnapshot(force);
    res.json(snapshot);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to fetch GitHub data';
    res.status(502).json({ error: message });
  }
});

/**
 * Public portfolio read endpoint — strictly returns published content only.
 */
router.get('/portfolio/public', async (_req, res) => {
  const client = supabasePublic || supabaseAdmin;
  if (!client) {
    res.json({ source: 'unconfigured', message: 'Use local verified seed data.' });
    return;
  }

  try {
    const [
      profileRes,
      projectsRes,
      certificationsRes,
      achievementsRes,
      internshipsRes,
      educationRes,
      skillsRes,
      resumeRes,
    ] = await Promise.all([
      client.from('profiles').select('*').eq('status', 'published').limit(1).maybeSingle(),
      client
        .from('projects')
        .select('*')
        .eq('status', 'published')
        .order('featured', { ascending: false })
        .order('display_order', { ascending: true }),
      client
        .from('certifications')
        .select(
          'id,title,issuing_organization,issue_date,category,credential_id,verification_url,file_url,file_type,description,source,status,created_at,updated_at'
        )
        .eq('status', 'published')
        .order('issue_date', { ascending: false }),
      client
        .from('achievements')
        .select('*')
        .eq('status', 'published')
        .order('year', { ascending: false }),
      client
        .from('internships')
        .select('*')
        .eq('status', 'published')
        .order('start_date', { ascending: false }),
      client
        .from('education')
        .select('*')
        .eq('status', 'published')
        .order('display_order', { ascending: true }),
      client
        .from('skills')
        .select('*')
        .eq('status', 'published')
        .order('display_order', { ascending: true }),
      client
        .from('resumes')
        .select('id,title,description,file_url,file_name,file_size_bytes,version_label,is_active,status,created_at,updated_at')
        .eq('status', 'published')
        .eq('is_active', true)
        .order('updated_at', { ascending: false })
        .limit(1)
        .maybeSingle(),
    ]);

    res.json({
      source: 'supabase',
      profile: profileRes.data || null,
      projects: projectsRes.data || [],
      certifications: certificationsRes.data || [],
      achievements: achievementsRes.data || [],
      internships: internshipsRes.data || [],
      education: educationRes.data || [],
      skills: skillsRes.data || [],
      resume: resumeRes.data || null,
    });
  } catch {
    res.status(500).json({ error: 'Failed to load published portfolio content.' });
  }
});

/**
 * Latest approved public resume
 */
router.get('/resume/latest', async (_req, res) => {
  const client = supabasePublic || supabaseAdmin;
  if (!client) {
    res.json({ resume: null, source: 'unconfigured' });
    return;
  }

  const { data, error } = await client
    .from('resumes')
    .select('id,title,description,file_url,file_name,file_size_bytes,version_label,is_active,status,updated_at')
    .eq('status', 'published')
    .eq('is_active', true)
    .order('updated_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    res.status(500).json({ error: 'Unable to fetch active resume.' });
    return;
  }
  res.json({ resume: data || null, source: 'supabase' });
});

/**
 * Validated, rate-limited public contact form endpoint
 */
router.post('/contact', contactLimiter, async (req, res) => {
  const parsed = contactSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'Please check your input fields.',
      details: parsed.error.flatten().fieldErrors,
    });
    return;
  }

  // Honeypot spam trap
  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    res.status(200).json({ ok: true, message: 'Message received.' });
    return;
  }

  const { name, email, subject, message } = parsed.data;
  const ipHash = crypto
    .createHash('sha256')
    .update(String(req.ip || 'unknown'))
    .digest('hex')
    .slice(0, 16);

  let savedToDb = false;
  if (supabaseAdmin) {
    const { error } = await supabaseAdmin.from('contact_messages').insert({
      name,
      email,
      subject,
      message,
      ip_hash: ipHash,
      is_read: false,
      status: 'unread',
    });
    savedToDb = !error;
  }

  // Optional Resend email delivery
  let emailed = false;
  if (env.resendApiKey) {
    try {
      const emailRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${env.resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: env.contactFromEmail,
          to: [env.contactToEmail],
          reply_to: email,
          subject: `[Portfolio Contact] ${subject}`,
          text: `From: ${name} <${email}>\n\n${message}`,
        }),
      });
      emailed = emailRes.ok;
    } catch {
      emailed = false;
    }
  }

  res.status(201).json({
    ok: true,
    savedToDb,
    emailed,
    message:
      savedToDb || emailed
        ? 'Thank you! Your message has been sent securely to Sury Pratap Singh.'
        : 'Message validated. To deliver emails automatically, configure Supabase and/or RESEND_API_KEY in server environment variables.',
  });
});

export default router;
