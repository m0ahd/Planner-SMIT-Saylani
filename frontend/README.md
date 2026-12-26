# Cadence

A private Kanban board per email account, built with Next.js and Supabase.

## Supabase setup

1. In Supabase SQL Editor, run `supabase/schema.sql`.
2. In Authentication > Providers, make sure Email is enabled. Choose whether email confirmation is required under the Email provider settings.
3. In Authentication > URL Configuration, set the site URL to `http://localhost:3000` and add `http://localhost:3000/auth/callback` to the redirect URLs. Add your deployed site and `/auth/callback` when deploying.
4. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in `.env.local`. This local file is git-ignored. Never put a Supabase secret/service-role key in frontend env vars.

Anyone can create an account with email and password. Each account gets its own private board, enforced by row-level security.

## Run

```bash
npm install
npm run dev
```
