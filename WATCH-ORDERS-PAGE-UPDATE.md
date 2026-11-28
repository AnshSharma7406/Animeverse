# AnimeVerse Watch Orders

Replaced the Watch Orders placeholder with an interactive franchise guide.

Features:
- Searchable franchise selector (Demon Slayer, Attack on Titan, Naruto, Fate)
- Ordered season/movie/OVA/special timeline with canon/mixed/optional labels
- Notes for alternate adaptations and recommended placement
- Watched checklist with progress bar saved in browser localStorage
- Optional entries and notes toggles
- Responsive dark violet UI
- Poster art fetched live from AniList using stable anime IDs
- Retry-safe decorative image fallback if AniList image query fails

The guide is editorial and explicitly notes where routes are alternate or estimates; add more franchise guides through the `franchises` data array.
