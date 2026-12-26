# Atul Kankal — Portfolio

**Live:** https://atulkankal.com

Personal data analytics portfolio and protected `/admin` dashboard built to showcase projects, skills, experience, education, and contact inquiries.

## Tech Stack

- **React** & **TypeScript** (Vite)
- **Tailwind CSS** (v4)
- **Framer Motion**
- **Supabase** (PostgreSQL, Auth, Row Level Security, Storage, Realtime)

## Run Locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment variables (see below).
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Build for production or run checks:
   ```bash
   npm run build
   npm run lint
   npm run verify:rls
   ```

The public portfolio runs at `http://localhost:5173` and the admin dashboard at `http://localhost:5173/admin`.

## Environment Variables

Copy `.env.example` to `.env` (never commit `.env`) and fill in your Supabase project values from **Project Settings → API**:

```env
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

- `VITE_SUPABASE_URL` — Your Supabase Project URL.
- `VITE_SUPABASE_ANON_KEY` — Your Supabase public `anon` key (never use a `service_role` or secret key in frontend code).

Without `.env`, the app runs using the fallback content in `src/config/profile.ts`.

## Supabase Setup

1. Run `supabase/schema.sql` in the Supabase **SQL Editor** to create tables, Row Level Security policies, Storage buckets, and Realtime settings.
2. Optionally run `supabase/seed_projects.sql` to pre-populate the starter projects.
3. Add your admin user under **Authentication → Users** (disable public sign-ups) and register the user in `public.admin_users`.
