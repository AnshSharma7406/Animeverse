# Watch Orders blank-screen fix

Root causes found in the previous update:
1. A mismatched JSX closing tag in the AniList result card prevented the TSX page from compiling.
2. `active` state was declared below an effect whose dependency array read `active`. Dependency arrays evaluate during render, causing a temporal-dead-zone ReferenceError and stopping the Watch Orders component from rendering.

Fixes applied:
- Corrected the search-result JSX nesting.
- Moved the active-franchise state declaration before the effect that depends on it.
- Reset the search loading state when the query is shorter than two characters.
- Preserved the explicit Search button, Enter-to-search, AniList result selection, and generated-guide rendering.

The generated order is based on AniList relations and should be described as a starting guide, not a fully verified canon/filler chronology.
