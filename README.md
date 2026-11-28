AnimeVerse 🎌
AnimeVerse is an anime discovery website built with React, TypeScript, and Vite. It brings anime discovery, seasonal browsing, watch-order guides, character information, release tracking, a personal watchlist, and account authentication into one dark, anime-inspired interface.
Features
- Home: Featured anime, trending and latest releases, studio highlights, and curated sections.
- Discover: Search and explore anime using live catalogue data.
- Seasons: Browse seasonal anime.
- Watch Orders: Explore franchise watch-order guides and related titles.
- Characters: Find character information and portraits.
- Release Calendar: Browse upcoming and recently airing episodes.
- Watchlist: Save anime, manage viewing status, mark favourites, and track episode progress. The current watchlist is stored in the browser using localStorage; it is not yet synced between devices or stored per-user in Supabase.
- Blog and Store: Browse the site's anime-related editorial and merchandise sections.
- Authentication: Supabase-powered sign-up, sign-in, sign-out, email verification flow, and password recovery.
- Welcome email automation: After a successful signup, the frontend invokes a Supabase Edge Function. The function verifies the new account and sends a server-side request to an n8n workflow, which sends the branded welcome email through SMTP.
Technology stack
Frontend
- React 19
- TypeScript 7
- Vite 8
- Tailwind CSS 4 with @tailwindcss/vite
- React Router 7
- Framer Motion for animations
- Lucide React for icons
Data and backend services
- AniList GraphQL API for anime catalogue, seasonal, studio, and airing-schedule data
- Tenrai API for supplementary character portrait data
- Supabase for authentication and the Edge Function runtime
- n8n for the welcome-email workflow
- SMTP (configured in n8n) for sending welcome emails
- Vercel for frontend hosting and production deployment
Getting started
Prerequisites
- Node.js 22 or a compatible current LTS release
- npm
- A Supabase project for authentication
1. Clone the repository
git clone YOUR_GITHUB_REPOSITORY_URL
cd AnimeVerse
If the repository uses a different folder name, cd into the folder that contains package.json.
2. Install dependencies
npm install
3. Configure environment variables
Create a .env.local file in the project root (the same folder as package.json) with:
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
Get these values from your Supabase project. The publishable key is intended for browser use with Supabase Row Level Security configured appropriately.

Never put a Supabase service-role key, n8n webhook secret, SMTP password, or other server-side secret in a VITE_ variable or frontend source code. The .env.local file is ignored by Git.
4. Run locally
npm run dev
Vite prints a local development URL (usually http://localhost:5173).
5. Build for production
npm run build
The build command runs Vite and writes the production site to dist/.

To run the separate TypeScript check:
npm run typecheck
To preview a production build locally:
npm run preview
Supabase authentication
The browser app uses the Supabase client configured in src/lib/supabase.ts. The existing login page supports:
- Account creation with username, email, and password
- Email/password sign-in
- Session persistence and auth-state updates
- Password-reset email and password update
In Supabase Dashboard, configure the Authentication URL settings for both local development and the deployed site:
- Add http://localhost:5173/login for local testing.
- Add https://YOUR_VERCEL_DOMAIN/login for production.
- Set the Site URL to the deployed Vercel URL when production is the primary site.
Use your actual Vercel domain in place of YOUR_VERCEL_DOMAIN.
n8n welcome-email automation
The project includes the Supabase Edge Function at:
supabase/functions/animeverse-welcome/index.ts
The signup flow invokes this function after Supabase successfully creates a user. The function verifies the user ID and email with Supabase Auth Admin, then sends the signup data to the n8n production webhook. The expected n8n webhook body is:
{
  "record": {
    "email": "new-user@example.com",
    "username": "Anime Fan",
    "userId": "SUPABASE_USER_ID"
  }
}
In the n8n Send an Email node, the recipient expression is:
{{ $json.body.record.email }}
Deploy the Edge Function
From the project root:
npx supabase login
npx supabase link --project-ref YOUR_PROJECT_REF
npx supabase functions deploy animeverse-welcome --no-verify-jwt
Replace YOUR_PROJECT_REF with the reference ID of the Supabase project used by AnimeVerse.
Configure Edge Function secrets
In Supabase Dashboard → Edge Functions → Secrets, configure:
Secret	Value
N8N_WEBHOOK_URL	The n8n webhook Production URL ending in /webhook/animeverse-welcome
N8N_WEBHOOK_HEADER_NAME	x-animeverse-secret
N8N_WEBHOOK_SECRET	The same secret value configured in the n8n Webhook node's Header Auth credential


The deployed Edge Function uses Supabase's server-side SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY environment values. Keep service-role credentials on the server only.

In n8n, keep the workflow published/active and confirm that the Webhook node uses POST, the animeverse-welcome path, and the matching Header Auth credential. The SMTP credential is configured inside n8n and is not part of this repository.
Deploy to Vercel
1. Push the project to a GitHub repository.
2. Import that repository in Vercel.
3. Set the project root to the folder containing package.json and index.html.
4. Use the Vite preset and these settings:
   Setting	Value
   Install command	npm install
   Build command	npm run build
   Output directory	dist
5. Add these environment variables in Vercel for Production and Preview:
   - VITE_SUPABASE_URL
   - VITE_SUPABASE_PUBLISHABLE_KEY
6. Deploy the project.
7. Add your Vercel domain to Supabase Authentication → URL Configuration.
The repository includes vercel.json for single-page-app route fallback and .nvmrc to select Node.js 22.
Project structure
AnimeVerse/
├── public/                         # Static public assets
├── src/
│   ├── components/                 # Shared UI components
│   ├── context/                    # Authentication context/provider
│   ├── data/                       # Curated/featured anime data
│   ├── hooks/                      # AniList data and auth hooks
│   ├── lib/                        # Supabase client and watchlist helpers
│   ├── pages/                      # Home, Discover, Seasons, etc.
│   ├── App.tsx                     # Routes and application layout
│   └── main.tsx                    # React application entry point
├── supabase/
│   ├── config.toml
│   └── functions/
│       └── animeverse-welcome/      # Secure n8n welcome-email bridge
├── .env.example                    # Safe environment-variable template
├── .gitignore
├── index.html
├── package.json
├── tsconfig.json
├── vercel.json
└── vite.config.ts
Notes and current limitations
- The watchlist is currently browser-local (localStorage), so it does not automatically sync between browsers or devices.
- Welcome-email delivery depends on the Supabase Edge Function being deployed, its three n8n secrets being configured, the n8n workflow being published, and the SMTP credential being valid.
- A successful SMTP response means the sending server accepted the message; the recipient's email provider may still place it in Spam or another folder.
- Anime data is fetched from third-party APIs, so availability and rate limits are controlled by those services.
- The application has no custom domain requirement; Vercel can provide a project subdomain
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.
