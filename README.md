# CarLot

A multi-vendor car marketplace: browse/search listings, publish a car for sale
(dealer or individual), and post a "Wanted" request for buyers looking for a
specific vehicle. Backed by Supabase so listings and requests are shared
across everyone who visits the site.

## 1. Create the Supabase project

1. Go to https://supabase.com, sign in, and create a new project.
2. Once it's ready, open **SQL Editor > New query**, paste in the contents of
   `supabase-schema.sql` (included in this folder), and run it. This creates
   the `cars` and `requests` tables, sets row-level security policies that
   allow public read/insert (there's no login system in this app), and seeds
   two sample listings so the site isn't empty.
3. Go to **Project Settings > API**. You'll need two values from there:
   - **Project URL**
   - **anon public** key

## 2. Configure locally (optional, for testing before deploy)

Copy `.env.example` to `.env` and fill in the two values from step 1:

```
cp .env.example .env
```

Then:

```
npm install
npm run dev
```

## 3. Deploy to Vercel

1. Push this folder to a GitHub repo.
2. In Vercel, **Add New Project** and import that repo. Vercel will
   auto-detect Vite — no build settings to change.
3. Before the first deploy (or in **Project Settings > Environment
   Variables** afterward), add:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Deploy. If you add the env vars after an initial deploy, trigger a
   redeploy so the build picks them up.

If Supabase isn't connected yet, the site still runs — you'll see a banner
at the top and listings will only be saved in your own browser instead of
shared with everyone.

## Notes

- This app has no authentication — anyone can publish a listing or request.
  If you want to restrict who can post, Supabase Auth is the natural next
  step, paired with row-level security policies scoped to `auth.uid()`.
- Photos are pasted image URLs, not uploads. Supabase Storage would be the
  next step if you want sellers to upload photos directly from their phone.
