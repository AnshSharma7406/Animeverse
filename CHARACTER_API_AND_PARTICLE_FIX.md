# AnimeVerse character API and particle fix

## Character portrait enrichment
- Replaced the discontinued/unreliable public Jikan endpoint with Tenrai API v1 (`https://api.tenrai.org/v1`).
- Uses AniList's `idMal` from the existing anime GraphQL query to call `/anime/{malId}/characters` directly; no extra title-search API request.
- AniList character cards render immediately. Tenrai images enrich the portraits in the background and cannot block the gallery.
- External fetch has a 6.5-second abort timeout. If Tenrai is unavailable or a character name/image doesn't match, the existing AniList portrait remains.
- A request-generation guard prevents a late response for an earlier anime from overwriting the current cast.

## Particle canvas color error
- Clamped particle and glow alpha values before converting to hex color strings.
- Clamped calculated fade alpha to 0–1, preventing invalid canvas colors such as `#a855f7-1`.

## Notes
Tenrai's public v1 API is Jikan-schema-compatible and provides anime character endpoints. Public requests require no key. API downtime still falls back to AniList's original artwork.
