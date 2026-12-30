# Sury Pratap Singh — AI/ML Developer Portfolio & Private Admin Dashboard

Cinematic dark-theme portfolio inspired by high-contrast obsidian, deep burgundy, and bright crimson editorial design.

## Features
- **Public Portfolio (`/`)**:
  - Interactive 3D crimson particle constellation (`Three.js` / `React Three Fiber`)
  - Smooth scrolling (`Lenis`) + editorial animations (`GSAP` + `Framer Motion`)
  - Featured Projects showcase (**AgriVision AI**, **ChronoGenesis AI**, **SafeSphere AI**, **MedVision AI**)
  - **Live GitHub Integration** (`@Surypratapsingh872`) with pagination, caching, rate-limit handling, and auto-categorization (`ALL`, `AI/ML`, `PYTHON`, `BACKEND`, `WEB DEVELOPMENT`, `OTHER`)
  - Certifications, Hackathons, Internships & Recognition with interactive preview modal
  - Technical Toolkit (no fabricated skill percentages), Education & Journey timeline, and validated Contact Form
- **Resume Route (`/resume`)**: Displays the latest approved resume PDF (preview, open, download).
- **Private Owner Admin Dashboard (`/admin` & `/admin/login`)**:
  - Supabase Auth with optional MFA/2FA, zero public signup, zero hardcoded passwords
  - Server-side JWT + owner email/UID authorization middleware (`401`/`403` on unauthorized requests)
  - Dynamic CRUD & publish/unpublish workflow for portfolio content
  - Manual GitHub sync & Google Drive certificate sync (always saves new items as unpublished drafts)

See [DEPLOYMENT.md](./DEPLOYMENT.md) for Supabase, Google Drive OAuth, and Vercel setup instructions.
