# PLAN.md — ClipSet

**Micro-SaaS:** ClipSet  
**Pitch:** Helps short-form creators (TikTok / Reels / Shorts) copy the right hashtag + caption set in one tap without digging through Notes.  
**Stack:** Next.js (App Router) + TypeScript + Tailwind CSS + Supabase (Auth + Database) + Vercel  
**MVP scope:** Single feature — save named "sets" of hashtags + a caption, then one-button "Copy to clipboard" (plus `.txt` export). Free tier = 3 sets; Pro = $9/month unlimited sets + export + favorites.  
**Target build time:** 1–2 weeks, zero upfront infra cost (Supabase free tier, Vercel free tier).

---

## 1. Exact User Journey

```
Landing Page
   │ (hero: "Stop pasting hashtags from Notes" + CTA "Get started — free")
   ▼
Sign Up (Supabase Auth: email/password, optional Google provider)
   │  → creates auth.user + profile row (plan = 'free')
   ▼
Dashboard / My Sets
   │  → list of user's sets (name, hashtags preview, platforms, last used)
   │  → empty state: "Create your first set" CTA
   ▼
Create Set (modal or /dashboard/sets/new)
   │  → inputs: Set name, Caption, Hashtags (comma-separated → array),
   │      Platforms (checkboxes: TikTok, Reels, Shorts, All)
   │  → Save
   ▼
Set Detail / List row
   │  → primary action: big "Copy to clipboard" button
   │  → secondary: Edit, Export .txt, Delete
   ▼
Result/Export
   │  → clipboard toast: "Copied! Paste into TikTok/Reels/Shorts"
   │  → .txt download: set name + caption + hashtags
   ▼
Upgrade (inline gating)
   │  → Free user hits 3-set limit or clicks Export/Favorite →
   │    upgrade modal → Stripe Checkout (or manual link for MVP) → plan = 'pro'
```

**Core "1-button" value moment:** After saving a set, the user clicks **"Copy to clipboard"** and pastes directly into their short-form app. Immediate value in <30 seconds.

---

## 2. Folder Structure & Next.js Routes

```
clipset/
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── next.config.js
├── middleware.ts                      # Supabase Auth session guard
├── .env.local                         # NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY, STRIPE_SECRET_KEY (optional later)
├── supabase/
│   └── schema.sql                     # full schema + RLS (see section 5)
├── app/
│   ├── layout.tsx                     # root layout + SupabaseProvider
│   ├── page.tsx                       # /  → Landing page (marketing)
│   ├── pricing/
│   │   └── page.tsx                   # /pricing → Free vs Pro table
│   ├── login/
│   │   └── page.tsx                   # /login → Supabase Auth sign-in
│   ├── signup/
│   │   └── page.tsx                   # /signup → Supabase Auth sign-up
│   ├── auth/
│   │   └── callback/
│   │       └── route.ts               # /auth/callback → Supabase Auth redirect handler
│   ├── dashboard/
│   │   ├── layout.tsx                 # protected shell (sidebar + user menu)
│   │   ├── page.tsx                   # /dashboard → My Sets list
│   │   ├── sets/
│   │   │   ├── page.tsx               # /dashboard/sets (alias of dashboard)
│   │   │   ├── new/
│   │   │   │   └── page.tsx           # /dashboard/sets/new → Create Set form
│   │   │   └── [setId]/
│   │   │       └── page.tsx           # /dashboard/sets/[setId] → Set detail (copy/export/edit/delete)
│   │   └── settings/
│   │       └── page.tsx               # /dashboard/settings → plan, billing, profile
│   └── api/
│       └── auth/                      # (optional) Supabase Auth helpers if needed
├── components/
│   ├── ui/                            # shadcn-style primitives (button, input, dialog, toast, etc.)
│   ├── auth/
│   │   ├── SignInForm.tsx
│   │   └── SignUpForm.tsx
│   ├── sets/
│   │   ├── SetList.tsx
│   │   ├── SetCard.tsx
│   │   ├── SetForm.tsx                # create + edit
│   │   ├── CopyButton.tsx             # clipboard + toast
│   │   └── ExportButton.tsx           # .txt download
│   ├── upgrade/
│   │   └── UpgradePrompt.tsx          # inline gating modal for free users
│   ├── layout/
│   │   ├── Navbar.tsx
│   │   └── Sidebar.tsx
│   └── landing/
│       ├── Hero.tsx
│       └── HowItWorks.tsx
├── lib/
│   ├── supabase/
│   │   ├── server.ts                  # createClient with service role (server components / route handlers)
│   │   ├── client.ts                  # createClientComponentClient (browser)
│   │   └── middleware.ts              # auth middleware helper
│   ├── utils.ts                       # cn() helper
│   └── stripe.ts                      # (optional later) checkout session helper
├── hooks/
│   ├── useSets.ts                     # SWR-ish or React Query wrapper around Supabase sets
│   └── useClipboard.ts                # copy-to-clipboard + toast
├── types/
│   └── database.ts                    # generated Supabase types
└── public/
    └── (favicon, og-image, etc.)
```

**Key route rules:**
- `/`, `/login`, `/signup`, `/pricing`, `/auth/callback` → public (no session required).
- `/dashboard/*` → protected; middleware redirects unauthenticated users to `/login`.
- All data writes happen through Supabase client from the browser (RLS enforces ownership); no custom API routes needed for MVP.

---

## 3. Supabase Database Schema

File: `supabase/schema.sql`

```sql
-- Enable extensions
create extension if not exists "pgcrypto";

-- 1) profiles (extends auth.users)
create table public.profiles (
  id uuid primary key references auth.users not null default gen_random_uuid(),
  username text unique,
  full_name text,
  plan text not null default 'free' check (plan in ('free', 'pro')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2) sets (the core feature)
create table public.sets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  caption text default '',
  hashtags text[] not null default '{}',
  platforms text[] not null default '{all}' check (platforms && array['tiktok','reels','shorts','all']),
  is_favorite boolean not null default false,
  last_used_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_sets_user_id on public.sets(user_id);
create index idx_sets_created_at on public.sets(created_at desc);

-- 3) usage_logs (optional: track copies for "sets copied this month" upsell)
create table public.usage_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  set_id uuid references public.sets(id) on delete set null,
  action text not null check (action in ('copy', 'export')),
  created_at timestamptz not null default now()
);

create index idx_usage_logs_user_created on public.usage_logs(user_id, created_at desc);

-- Helper: update updated_at on sets
create or replace function public.update_sets_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger set_sets_updated_at
before update on public.sets
for each row execute procedure public.update_sets_updated_at();
```

### Row-Level Security (RLS)

```sql
alter table public.profiles enable row level security;
alter table public.sets enable row level security;
alter table public.usage_logs enable row level security;

-- profiles: users read/update their own row only
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);

create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id);

create policy "profiles_insert_own" on public.profiles
  for insert with check (auth.uid() = id);

-- sets: full CRUD only for the owner
create policy "sets_select_own" on public.sets
  for select using (auth.uid() = user_id);

create policy "sets_insert_own" on public.sets
  for insert with check (auth.uid() = user_id);

create policy "sets_update_own" on public.sets
  for update using (auth.uid() = user_id);

create policy "sets_delete_own" on public.sets
  for delete using (auth.uid() = user_id);

-- usage_logs: insert own, select own
create policy "usage_logs_insert_own" on public.usage_logs
  for insert with check (auth.uid() = user_id);

create policy "usage_logs_select_own" on public.usage_logs
  for select using (auth.uid() = user_id);
```

**Auth note:** Supabase Auth handles `auth.users`. `profiles.id` is linked via a database trigger or handled in the sign-up route handler. For MVP, create the profile row client-side after sign-up using the service-role client or an Auth webhook (keep it simple: insert in the sign-up page after `signUp` resolves).

---

## 4. Pricing & Upgrade Logic (MVP)

| Feature | Free | Pro ($9/month) |
|---|---|---|
| Max sets | 3 | Unlimited |
| Copy to clipboard | ✅ | ✅ |
| Export .txt | ❌ (upgrade prompt) | ✅ |
| Favorite sets | ❌ | ✅ |
| "Last used" tracking | ❌ | ✅ |

**MVP implementation:** Store `plan` on `profiles`. In `SetForm.tsx` and `ExportButton.tsx`, check `profile.plan === 'free'` and enforce limits client-side **plus** a server check (edge function or route handler) before allowing export/create beyond the limit. Stripe integration can be deferred to week 2; for MVP, upgrade = manual Stripe checkout link or email, then flip `plan` to `'pro'` in Supabase.

---

## 5. Step-by-Step Build Checklist (Small, Testable Milestones)

### Milestone 1 — Project & Auth foundation (Day 1)
- [ ] Scaffold Next.js App Router + TypeScript + Tailwind (`npx create-next-app@latest --ts --tailwind --app`)
- [ ] Install `@supabase/supabase-js`, `@supabase/ssr`
- [ ] Create Supabase project; run `supabase/schema.sql` in the SQL Editor
- [ ] Add `.env.local` with Supabase URL + anon key
- [ ] Write `lib/supabase/client.ts` and `lib/supabase/server.ts`
- [ ] Add `middleware.ts` to protect `/dashboard/*` (redirect to `/login` if no session)
- [ ] **Test:** `npm run dev`; visit `/dashboard` → redirected to `/login`

### Milestone 2 — Landing + Sign-up/Sign-in (Day 1–2)
- [ ] Build `/` landing page (Hero + How It Works + CTA)
- [ ] Build `/login` and `/signup` pages with Supabase Auth (`signInWithPassword`, `signUp`)
- [ ] After sign-up, insert a `profiles` row (plan = 'free')
- [ ] Add `/auth/callback` route handler for OAuth redirect (email provider handles magic links natively; keep email/password for MVP)
- [ ] Navbar with login/logout and user email
- [ ] **Test:** sign up → lands on `/dashboard` → profile row exists in Supabase

### Milestone 3 — Dashboard + Set list (Day 2–3)
- [ ] `/dashboard/page.tsx`: query `sets` ordered by `created_at desc`; render `SetList`
- [ ] `SetCard`: shows name, hashtag preview, platforms, last used
- [ ] Empty state: "Create your first set" → link to `/dashboard/sets/new`
- [ ] RLS test: sign in as a second user; confirm they cannot see the first user's sets
- [ ] **Test:** create a set via raw SQL insert → appears in dashboard for owner only

### Milestone 4 — Create Set form (the core input) (Day 3)
- [ ] `/dashboard/sets/new` page with `SetForm`
- [ ] Fields: Set name (required), Caption (textarea), Hashtags (comma-separated input → stored as `text[]`), Platforms (checkboxes)
- [ ] Validation: name required, at least one hashtag
- [ ] On success: insert into `sets`, redirect to `/dashboard/sets/[id]`
- [ ] **Test:** submit form → new row in `sets` → redirected to detail page

### Milestone 5 — The 1-button value: Copy + Export (Day 4)
- [ ] `CopyButton.tsx`: `navigator.clipboard.writeText(`${caption}\n\n${hashtags.join(' ')}`)` + toast
- [ ] Place prominent Copy button on `SetCard` and set detail page
- [ ] `ExportButton.tsx`: generate `.txt` (name + caption + hashtags) and trigger download
- [ ] Log `usage_logs` row on copy/export
- [ ] Free-tier gating: block export and 4th set creation for `plan === 'free'` → show `UpgradePrompt`
- [ ] **Test:** copy → toast shows; paste into Notes confirms text; export downloads valid `.txt`

### Milestone 6 — Edit, Favorite, Delete + Polish (Day 5)
- [ ] `/dashboard/sets/[setId]` detail page: Edit (pre-filled form), Delete (confirm dialog), Favorite toggle
- [ ] Update `updated_at` trigger already handles timestamps
- [ ] Add loading states and error toasts
- [ ] **Test:** edit changes persist; delete removes row; favorite persists

### Milestone 7 — Upgrade path + Deploy (Day 6–7)
- [ ] `/pricing` page: Free vs Pro comparison
- [ ] `/dashboard/settings`: show current plan, "Upgrade to Pro" button (Stripe Checkout link hardcoded for MVP, or email-based manual upgrade)
- [ ] When `plan` flips to `'pro'`, unlock export/favorite/unlimited sets
- [ ] Push to GitHub → import into Vercel → add env vars → deploy
- [ ] **Test on production:** sign up → create 3 sets → 4th blocked → upgrade flow visible → export works after plan flip

### Milestone 8 — Final QA (Day 7–optional)
- [ ] Mobile Safari clipboard behavior (iOS sometimes blocks programmatic clipboard; fallback: show text in a selectable box + "Copy" hint)
- [ ] Check RLS in Supabase dashboard (Authentication → RLS policy inspector)
- [ ] Lighthouse audit on `/` and `/dashboard`

---

## 6. Definition of Done (MVP Ready to Ship)

1. User can sign up/sign in via Supabase Auth.
2. User can create named sets with caption + hashtags + platforms.
3. User can click **one button** to copy the full caption + hashtags to clipboard.
4. Free users are limited to 3 sets; Pro users ($9/mo) get unlimited sets + `.txt` export + favorites.
5. RLS ensures users only ever see their own data.
6. Deployed on Vercel with custom domain optional; all infra on free tiers.

---

**Next step:** When you're ready, I'll write the actual application code following this plan (Milestone 1 first). Just say the word.