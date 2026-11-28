# Franchise-level Watch Order generation

When a user searches and selects an AniList result (including a season or movie), the generator now traverses connected anime relations instead of using only the selected result's immediate edges.

Behavior:
- Expands prequel, sequel, parent, side-story, summary and alternative relations with a bounded graph walk.
- Prioritizes main-series parent/prequel/sequel links.
- Collects connected TV seasons, movies, OVAs and specials where AniList exposes them.
- Deduplicates by AniList media ID.
- Uses the earliest connected TV/TV-short entry as the franchise heading when available.
- Presents one release-year-sorted franchise guide, and identifies the selected result within it.
- Keeps alternative adaptations, summaries and side stories marked optional.

Data caveat: this is a practical franchise guide assembled from AniList relationships, not a guarantee of complete canon chronology or filler episode accuracy.
