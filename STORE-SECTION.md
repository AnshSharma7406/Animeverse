# AnimeVerse Store section

The `/store` route includes a responsive anime-themed storefront preview:
- Search, category filters, and sorting
- Anime artwork/poster cards (no generic stock-photo assets)
- Anime key visuals are retrieved from Jikan's public MyAnimeList metadata API, once per unique anime, with serialized requests and localStorage caching
- A branded poster-style fallback is embedded if the artwork API or image is unavailable
- Wishlist, add-to-bag, quantity controls, remove/clear, preview total, and seller-search links
- Responsive layouts, animated cards, toast feedback, and a slide-in bag drawer

**Artwork note:** Images are series posters/key visuals, not photographs of the physical merchandise. API images are external and subject to source availability/rate limits; the Store degrades to its designed poster fallback rather than showing stock photos.

**Store note:** Product names, ratings, and INR prices are demo content. No payment checkout or live inventory is connected. Marketplace links open searches; users must confirm authenticity, seller, price, shipping, and returns.

Run from project root:
```bash
npm install
npm run dev
```
