# Deployment Guide — Sury Pratap Singh Portfolio

## 1. Supabase Database & Auth Setup
1. Create a new Supabase project.
2. Open the **SQL Editor** and run:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/policies/001_rls_policies.sql`
3. In **Authentication → Providers → Email**:
   - **Disable public signups** ("Enable email signups" = OFF).
   - Manually create the single owner user: `surypratapsingh872@gmail.com`.
   - Copy the generated `User UID` and set it as `ADMIN_ALLOWED_USER_ID` on your server.
   - Optionally enable **MFA / TOTP** for 2FA on owner login.
4. In **Storage**, create four buckets: `avatars`, `project-thumbnails`, `certificates`, `resumes`, and uncomment the storage policies at the bottom of `supabase/policies/001_rls_policies.sql`.

## 2. Environment Variables
Copy `.env.example` to `.env` locally (never commit `.env`):
- **Frontend (`VITE_*`) — safe for browser:**
  - `VITE_SUPABASE_URL`
  - `VITE_SUPABASE_ANON_KEY`
  - `VITE_GITHUB_USERNAME=Surypratapsingh872`
  - `VITE_API_BASE_URL=/api`
- **Backend Server-Only (NEVER prefix with `VITE_`):**
  - `SUPABASE_URL`
  - `SUPABASE_ANON_KEY`
  - `SUPABASE_SERVICE_ROLE_KEY`
  - `ADMIN_EMAIL=surypratapsingh872@gmail.com`
  - `ADMIN_ALLOWED_USER_ID=<owner-user-uuid>`
  - `GITHUB_TOKEN` (optional, increases GitHub API limit to 5,000 req/hr)
  - `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`, `GOOGLE_REFRESH_TOKEN`
  - `RESEND_API_KEY` (optional, for email notifications from Contact form)

## 3. Running Locally
```bash
npm install
# Terminal 1: Express API server (port 3001)
npm run server
# Terminal 2: Vite frontend (port 5173, proxies /api to 3001)
npm run dev
```

## 4. Deploying Frontend to Vercel
1. Push the repository to GitHub.
2. Import into Vercel.
3. Framework preset: **Vite** | Build command: `npm run build` | Output: `dist`.
4. Add the `VITE_*` variables in **Project Settings → Environment Variables**.
5. Deploy your Express API (`src/backend/server.ts`) to a Node host (Render/Railway/Fly.io) or convert routes to serverless functions, and point `VITE_API_BASE_URL` to its HTTPS URL.
6. Set `FRONTEND_ORIGIN` on the backend to your live Vercel domain.
