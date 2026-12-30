export type ContentStatus = 'draft' | 'published' | 'archived';

export type RepoCategory =
  | 'ALL'
  | 'AI/ML'
  | 'PYTHON'
  | 'BACKEND'
  | 'WEB DEVELOPMENT'
  | 'OTHER';

export type CredentialCategory =
  | 'Professional Certifications'
  | 'Hackathons & Competitions'
  | 'Internships'
  | 'Training'
  | 'Recognition';

export type SkillCategory =
  | 'PROGRAMMING'
  | 'AI/ML'
  | 'BACKEND'
  | 'DATABASE'
  | 'FRONTEND'
  | 'TOOLS';

export interface Profile {
  id: string;
  full_name: string;
  headline: string;
  tagline: string;
  bio: string;
  roles: string[];
  avatar_url: string;
  location: string;
  availability_text: string;
  availability_active: boolean;
  email: string;
  github_username: string;
  github_url: string;
  linkedin_url: string;
  technical_interests: string[];
  status: ContentStatus;
  created_at?: string;
  updated_at?: string;
}

export interface Project {
  id: string;
  slug?: string;
  title: string;
  short_description: string;
  description: string;
  category: Exclude<RepoCategory, 'ALL'>;
  technologies: string[];
  thumbnail_url?: string;
  github_url?: string;
  live_demo_url?: string;
  featured: boolean;
  display_order: number;
  highlights?: string[];
  status: ContentStatus;
  created_at?: string;
  updated_at?: string;
}

export interface Certification {
  id: string;
  title: string;
  issuing_organization: string;
  issue_date?: string;
  category: CredentialCategory;
  credential_id?: string;
  verification_url?: string;
  file_url?: string;
  file_type?: 'image' | 'pdf';
  description?: string;
  source?: 'manual' | 'gdrive';
  external_file_id?: string;
  status: ContentStatus;
  created_at?: string;
  updated_at?: string;
}

export interface Achievement {
  id: string;
  title: string;
  event_name: string;
  organization?: string;
  year: number;
  category: CredentialCategory;
  participation_status: string;
  description?: string;
  document_url?: string;
  verification_url?: string;
  status: ContentStatus;
  created_at?: string;
  updated_at?: string;
}

export interface Internship {
  id: string;
  title: string;
  organization: string;
  role: string;
  domain?: string;
  participation_status: string;
  start_date?: string;
  end_date?: string;
  year_label?: string;
  description?: string;
  document_url?: string;
  status: ContentStatus;
  created_at?: string;
  updated_at?: string;
}

export interface EducationItem {
  id: string;
  title: string;
  institution: string;
  location?: string;
  period: string;
  score_label?: string;
  description?: string;
  category: string;
  display_order: number;
  status: ContentStatus;
}

export interface SkillGroup {
  category: SkillCategory;
  label: string;
  items: string[];
}

export interface ResumeRecord {
  id: string;
  title: string;
  description?: string;
  file_url: string;
  file_name: string;
  file_size_bytes?: number;
  version_label?: string;
  is_active: boolean;
  status: ContentStatus;
  created_at?: string;
  updated_at?: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  is_read: boolean;
  status: 'unread' | 'read' | 'replied' | 'archived';
  created_at: string;
}

export interface IntegrationStatus {
  id: string;
  title: string;
  provider: 'github' | 'google_drive' | 'linkedin' | 'email';
  description?: string;
  connected: boolean;
  last_synced_at?: string | null;
  last_status: 'idle' | 'running' | 'success' | 'error';
  last_error?: string | null;
  config_public?: Record<string, unknown>;
}

export interface SyncLog {
  id: string;
  provider: string;
  title: string;
  description?: string;
  items_processed: number;
  items_created: number;
  items_skipped: number;
  status: 'running' | 'success' | 'partial' | 'error';
  created_at: string;
}

export interface GitHubProfile {
  login: string;
  name: string | null;
  avatar_url: string;
  bio: string | null;
  public_repos: number;
  followers: number;
  following: number;
  html_url: string;
  location: string | null;
  created_at: string;
  updated_at: string;
}

export interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  topics: string[];
  updated_at: string;
  pushed_at: string;
  fork: boolean;
  archived: boolean;
  category: Exclude<RepoCategory, 'ALL'>;
}

export interface GitHubSnapshot {
  profile: GitHubProfile;
  repos: GitHubRepo[];
  stats: {
    totalRepos: number;
    totalStars: number;
    totalForks: number;
    followers: number;
    following: number;
    languages: { name: string; count: number; percentage: number }[];
  };
  fetchedAt: string;
  source: 'backend-api' | 'github-direct' | 'cache';
  rateLimitRemaining?: number | null;
}

export interface PublicPortfolioPayload {
  profile: Profile;
  projects: Project[];
  certifications: Certification[];
  achievements: Achievement[];
  internships: Internship[];
  education: EducationItem[];
  skills: SkillGroup[];
  resume: ResumeRecord | null;
  source: 'supabase' | 'seed';
}
