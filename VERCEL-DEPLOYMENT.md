# AnimeVerse — Vercel deployment

## Build settings
- Framework preset: Vite
- Root directory: repository root (the folder containing `package.json`)
- Build command: `npm run build` (`vite build`)
- Output directory: `dist`
- Install command: `npm install`
- Node.js: 22 (`.nvmrc`)

## Vercel environment variables
Add these for Production, Preview, and Development as appropriate:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

Use the Supabase publishable key only in frontend variables. Never expose a service-role key or any server-side secret as a `VITE_` variable.

## Supabase / n8n welcome-email function
The signup page invokes the Supabase Edge Function `animeverse-welcome`.
Deploy it separately from the project root with the Supabase CLI:

```bash
npx supabase login
npx supabase link --project-ref YOUR_PROJECT_REF
npx supabase functions deploy animeverse-welcome --no-verify-jwt
```

Set the following in Supabase Dashboard → Edge Functions → Secrets:
- `N8N_WEBHOOK_URL`
- `N8N_WEBHOOK_HEADER_NAME` (normally `x-animeverse-secret`)
- `N8N_WEBHOOK_SECRET`

The function uses Supabase's server-provided `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`. Never place the n8n secret or Supabase service-role key in the browser bundle.

## Local development
```bash
npm install
npm run dev
```

To run the TypeScript check independently:
```bash
npm run typecheck
```

The production build intentionally runs Vite's bundler separately from TypeScript diagnostics. Keep the separate type-check available and fix any diagnostics before future releases.
