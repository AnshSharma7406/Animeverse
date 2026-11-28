# AnimeVerse image and live-data changes

Applied directly to the uploaded project source:

- Hero carousel now reads its six entries from the existing AniList trending hook rather than the hardcoded seeded stock images.
- Hero title, synopsis, studio, genre, score, and artwork are mapped from the same API item, so each slide's information matches its image.
- Current-season anime is connected to the Latest Releases section.
- Hero artwork uses the AniList banner/key visual when available, falling back to the actual anime cover.
- Hero image now uses full-bleed sizing, multi-edge gradients, CSS masking, and a dark text-side overlay to blend into the purple background.
- Removed Picsum image URLs from the local anime data. Image-less local cards now show designed gradient fallbacks rather than unrelated stock photos or broken image icons.
- Added lazy loading and safe image error behavior to anime cards.
- Kept the existing routes, navbar, layout sections, and project architecture.

## Run locally

```bash
npm install
npm run dev
```

## API note

The hero and home feed query AniList GraphQL for trending and current-season metadata/artwork. API requests are cached in-memory by the existing hook for 10 minutes. Check AniList's current API terms, especially before publishing a user-facing watchlist/tracker product. If API access is unavailable, the hero falls back to text with the cinematic gradient rather than displaying stock imagery.
