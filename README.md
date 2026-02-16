# Smart Bookmark 📚

A real-time bookmark manager built with **Next.js 16 (App Router)**, **Supabase**, and **Tailwind CSS 4**.

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![Supabase](https://img.shields.io/badge/Supabase-Auth%20%7C%20DB%20%7C%20Realtime-3ECF8E?logo=supabase)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38B2AC?logo=tailwindcss)
![Deployed on Vercel](https://img.shields.io/badge/Deployed-Vercel-black?logo=vercel)

## ✨ Features

- **Premium UI** — "Linear-style" dark mode with glassmorphism, smooth animations, and refined typography.
- **Google OAuth** — Sign in with your Google account (no email/password).
- **Add & Delete Bookmarks** — Save any URL with a title.
- **Private Bookmarks** — Each user can only see their own bookmarks (enforced via Supabase RLS).
- **Real-time Sync** — Open two tabs; add a bookmark in one, it instantly appears in the other.
- **Responsive Grid** — Works beautifully on desktop and mobile.

## 🛠 Tech Stack

| Layer      | Technology                           |
| ---------- | ------------------------------------ |
| Framework  | Next.js 16 (App Router)              |
| Auth       | Supabase Auth (Google OAuth)         |
| Database   | Supabase PostgreSQL                  |
| Real-time  | Supabase Realtime (Postgres Changes) |
| Styling    | Tailwind CSS 4                       |
| Deployment | Vercel                               |

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- A [Supabase](https://supabase.com) project
- Google OAuth credentials (from [Google Cloud Console](https://console.cloud.google.com/apis/credentials))

### 1. Clone & Install

```bash
git clone <your-repo-url>
cd smart_bookmark
npm install
```

### 2. Set up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run the contents of [`supabase/schema.sql`](./supabase/schema.sql) to create the bookmarks table with RLS policies
3. Go to **Authentication → Providers → Google** and enable it with your Google OAuth Client ID & Secret
4. In your Google Cloud Console OAuth settings, add these redirect URIs:
   - `https://<your-supabase-ref>.supabase.co/auth/v1/callback` (for Supabase)
   - `http://localhost:3000/auth/callback` (for local dev)
   - `https://<your-vercel-domain>/auth/callback` (for production)

### 3. Configure Environment Variables

Create a `.env.local` file:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 4. Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — you'll be redirected to the login page.

## 📁 Project Structure

```
src/
├── app/
│   ├── auth/callback/route.ts   # OAuth callback handler
│   ├── login/page.tsx           # Google sign-in page (Redesigned)
│   ├── page.tsx                 # Home (server component, auth-protected)
│   ├── layout.tsx               # Root layout with fonts & meta
│   └── globals.css              # Global styles & variables (Redesigned)
├── components/
│   ├── BookmarkManager.tsx      # Main CRUD + real-time component (Redesigned)
│   └── Header.tsx               # User info + sign out (Redesigned)
├── lib/supabase/
│   ├── client.ts                # Browser-side Supabase client
│   └── server.ts                # Server-side Supabase client
└── middleware.ts                # Auth session refresh + route protection
```

## 🧩 Problems I Ran Into & How I Solved Them

### 1. Real-time events duplicating bookmarks

**Problem:** When adding a bookmark, the local state update AND the real-time subscription both tried to insert the new bookmark into the list, causing duplicates.

**Solution:** Added a de-duplication check in both the local insert callback and the real-time handler — before adding a bookmark, I check if it already exists in the array by its `id`.

### 2. Middleware deprecation warning on Next.js 16

**Problem:** Next.js 16 shows a warning: `The "middleware" file convention is deprecated. Please use "proxy" instead.`

**Solution:** The middleware still works correctly for auth session refresh. The warning is informational and does not affect functionality. In a future version, migration to the `proxy` convention would be needed.

### 3. OAuth redirect URL mismatch

**Problem:** After Google sign-in, the redirect could fail if the callback URL wasn't registered in both Google Cloud Console and Supabase.

**Solution:** Ensured the auth callback route (`/auth/callback`) properly handles the code exchange, and documented the exact redirect URIs that need to be configured in Google Cloud Console (localhost for dev, Vercel domain for prod).

### 4. Row Level Security blocking queries

**Problem:** Initially, queries to the `bookmarks` table returned empty results because RLS was enabled but no policies were defined.

**Solution:** Created explicit RLS policies for SELECT, INSERT, and DELETE operations, all scoped to `auth.uid() = user_id`, ensuring each user can only access their own data.

### 5. Real-time subscription filtering

**Problem:** Server-side filtering on Supabase channels (`user_id=eq.X`) was inconsistent with DELETE events unless `REPLICA IDENTITY FULL` was set.

**Solution:** Switched to a wildcard event listener (`event: '*'`) and filtered events client-side based on `user_id`. Also ensured `REPLICA IDENTITY FULL` is set in the schema for reliability.

## 🌐 Deployment (Vercel)

1. Push this repo to GitHub
2. Go to [vercel.com](https://vercel.com) → Import Project → select your repo
3. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy!
5. After deploying, add your Vercel domain to:
   - **Google Cloud Console** → OAuth → Authorized redirect URIs: `https://<your-vercel-domain>/auth/callback`
   - **Supabase Dashboard** → Authentication → URL Configuration → Redirect URLs: `https://<your-vercel-domain>/auth/callback`

## 📝 License

MIT
