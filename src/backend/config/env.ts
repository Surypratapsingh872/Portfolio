import 'dotenv/config';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export const env = {
  port: Number(process.env.PORT || 3001),
  nodeEnv: process.env.NODE_ENV || 'development',
  frontendOrigin: process.env.FRONTEND_ORIGIN || 'http://localhost:5173',

  supabaseUrl: process.env.SUPABASE_URL || '',
  supabaseAnonKey: process.env.SUPABASE_ANON_KEY || '',
  supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || '',

  adminEmail: (process.env.ADMIN_EMAIL || 'surypratapsingh872@gmail.com').toLowerCase(),
  adminAllowedUserId: process.env.ADMIN_ALLOWED_USER_ID || '',

  githubUsername: process.env.GITHUB_USERNAME || 'Surypratapsingh872',
  githubToken: process.env.GITHUB_TOKEN || '',

  googleClientId: process.env.GOOGLE_CLIENT_ID || '',
  googleClientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
  googleRedirectUri:
    process.env.GOOGLE_REDIRECT_URI || 'http://localhost:3001/api/admin/gdrive/callback',
  googleRefreshToken: process.env.GOOGLE_REFRESH_TOKEN || '',
  googleDriveFolderName: process.env.GOOGLE_DRIVE_FOLDER_NAME || 'Sury Portfolio Certificates',

  resendApiKey: process.env.RESEND_API_KEY || '',
  contactToEmail: process.env.CONTACT_TO_EMAIL || 'surypratapsingh872@gmail.com',
  contactFromEmail: process.env.CONTACT_FROM_EMAIL || 'portfolio@surypratapsingh.dev',
};

export const isSupabaseConfigured = Boolean(
  env.supabaseUrl && (env.supabaseServiceRoleKey || env.supabaseAnonKey)
);

export const supabaseAdmin: SupabaseClient | null =
  env.supabaseUrl && env.supabaseServiceRoleKey
    ? createClient(env.supabaseUrl, env.supabaseServiceRoleKey, {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      })
    : null;

export const supabasePublic: SupabaseClient | null =
  env.supabaseUrl && env.supabaseAnonKey
    ? createClient(env.supabaseUrl, env.supabaseAnonKey, {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      })
    : null;
