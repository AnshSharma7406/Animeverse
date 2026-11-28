# AnimeVerse resource-loading fix

## What changed
- Removed the Store's repeated Jikan REST calls (`api.jikan.moe/v4/anime/{id}`), which were timing out in the reported browser console.
- Store artwork now requests all required series covers in one AniList GraphQL request, using AniList as the app's existing anime-data provider.
- Added a 10-second request timeout and graceful fallback behavior.
- The Store renders its own embedded AnimeVerse poster artwork immediately when the API is unavailable.
- Added image-error fallbacks for the Store hero artwork, product cards, and cart thumbnails so a broken remote image cannot leave an empty image area.
- Preserved the existing Store design, cart, wishlist, filters, search, and marketplace links.

## Validation
A production build could not be completed in this environment because the project's Vite and Node type packages were not installed and `npm ci` did not finish before the environment timeout. Run `npm ci` and `npm run build` locally to validate with your installed dependencies.
