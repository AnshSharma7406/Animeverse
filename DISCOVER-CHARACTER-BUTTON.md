# Discover anime details: Characters button

Added a second button beside **Find Watch Order** in the anime detail modal. The button closes the modal and navigates to `/characters`, passing the selected anime title and AniList media ID as query parameters (`anime`, `animeId`). The existing watch-order button and behavior are unchanged.

Note: the current Characters page is a placeholder page. This button routes there correctly; displaying filtered character profiles for the selected anime requires implementing that page's data/search feature separately.
