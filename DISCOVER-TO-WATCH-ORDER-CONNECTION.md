# Discover → Watch Orders connection

Discover's anime details modal now sends both the displayed anime title and its AniList media ID to `/watch-orders`.

Watch Orders reads the query parameters, pre-fills its search field, performs its existing AniList search, then automatically selects the matching result (ID match first, exact title match second, search-ranked first result as fallback) and invokes the existing franchise graph generator.

The query parameters are:
- `search`: anime title to display/search
- `animeId`: AniList media ID to prefer for matching

This removes the duplicate search-and-select step after the user clicks **Find Watch Order** in Discover.
