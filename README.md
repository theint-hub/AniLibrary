# AniLibrary

A simple anime browser. Search for anime, filter by genre, browse page by page and watch trailers. The data comes from the [AniList](https://anilist.co) GraphQL API.

**Live demo:** https://theint-hub.github.io/AniLibrary/

## Features

- Browse anime loaded live from the AniList GraphQL API
- Filter by genre (genre buttons with a "More / Less" toggle)
- Search by title, with a short delay (debounce) so it doesn't send a request on every key press
- Pagination with Previous / Next buttons (24 results per page)
- Trailer pop-up using the native HTML `<dialog>` element
- Loading, empty and error messages
- Responsive layout: genre sidebar on desktop, scrolling genre row on mobile

## Built with

- HTML
- CSS (Grid, Flexbox, media queries)
- JavaScript (vanilla, no framework)
- [AniList GraphQL API](https://anilist.gitbook.io/anilist-apiv2-docs/)

## Run it locally

1. Clone the repository:
   ```
   git clone https://github.com/theint-hub/AniLibrary.git
   ```
2. Open the folder and double-click `index.html` to open it in your browser.

No install or build step is needed, but you need an internet connection to load the data.

## What I learned

- Sending a `POST` request to a GraphQL API with `fetch` and `async/await`
- Handling errors with `try/catch` and showing clear messages to the user
- Debouncing search input with `setTimeout`
- Cancelling outdated requests with `AbortController`
- Using the native `<dialog>` element for a pop-up
- Building a responsive layout with CSS Grid and media queries

## Credits

Anime data and images are provided by [AniList](https://anilist.co).

## Author

[theint-hub](https://github.com/theint-hub)
