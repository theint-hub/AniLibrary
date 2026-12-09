const results = document.getElementById("results");
const moreGenres = document.getElementById("more-genres");
const moreBtn = document.getElementById("more-btn");
const genreList = document.querySelector(".genre-list");
const resultsTitle = document.getElementById("results-title");
const searchInput = document.getElementById("search-input");
const statusLine = document.getElementById("status");
const previous = document.getElementById("previous-btn");
const next = document.getElementById("next-btn");
const page = document.getElementById("page");
const dialog = document.getElementById("trailer");
const frame = document.getElementById("trailer-frame");
const closeBtn = document.getElementById("trailer-close");

const API_URL = "https://graphql.anilist.co";
const PER_PAGE = 24;
const SEARCH_DELAY = 450;

let selectedGenre = "";
let currentPage = 1;
let hasNextPage = true;
let isLoading = false;
let searchText = "";
let timerId = null;
let controller = null;

const query = `
  query ($page: Int, $perPage: Int, $search: String, $genre: String) {
     Page(page: $page, perPage: $perPage) {
        pageInfo { hasNextPage }
        media(type: ANIME, search: $search, genre: $genre, sort: POPULARITY_DESC, isAdult: false) {
         id
         title { romaji english }
         coverImage { large }
         format
         episodes
         averageScore
         genres
         trailer {
            id
            site
         }
       }
     }
   }
`;

searchInput.addEventListener("input", () => {
  clearTimeout(timerId);
  timerId = setTimeout(() => {
    searchText = searchInput.value.trim();
    updateTitle();
    fetchAnime(1, true);
  }, SEARCH_DELAY);
});

function getGenre(btn) {
  return btn.dataset.genre ?? btn.textContent.trim();
}

function updateGenreButtons() {
  document.querySelectorAll(".genre-btn").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(getGenre(btn) === selectedGenre));
  });
}

function updateTitle() {
  if (searchText) {
    resultsTitle.textContent = `Results for "${searchText}"${selectedGenre ? ` in ${selectedGenre}` : ""}`;
  } else {
    resultsTitle.textContent = selectedGenre
      ? `${selectedGenre} anime`
      : "Popular anime";
  }
}

genreList.addEventListener("click", (e) => {
  const btn = e.target.closest(".genre-btn");
  if (!btn) return;

  const genre = getGenre(btn);
  selectedGenre = genre === selectedGenre ? "" : genre;
  updateGenreButtons();
  updateTitle();
  fetchAnime(1, true);
});

moreBtn.addEventListener("click", () => {
  const isOpen = moreBtn.getAttribute("aria-expanded") === "true";
  moreGenres.hidden = isOpen;
  moreBtn.setAttribute("aria-expanded", String(!isOpen));
  moreBtn.textContent = isOpen ? "More +" : "Less -";
});

function openTrailer(id, title) {
  frame.src = `https://www.youtube.com/embed/${id}`;
  frame.title = `${title} trailer`;
  dialog.showModal();
}

dialog.addEventListener("close", () => frame.removeAttribute("src"));
closeBtn.addEventListener("click", () => dialog.close());

function updateButtons() {
  previous.disabled = isLoading || currentPage === 1;
  next.disabled = isLoading || !hasNextPage;
}

function createCard(anime) {
  const card = document.createElement("article");

  card.classList.add("card");

  card.innerHTML = `
        <div class="poster">
            <img alt="" loading="lazy">
            <span class="badge"></span>
        </div>
        <div class="info">
        <h3 class="title"></h3>
        <p class="format"></p>
        <p class="episodes"></p>
        <p class="genres"></p>
        <button type="button" class="preview-btn">Preview<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640" class="play-icon" aria-hidden="true" focusable="false">
        <path d="M187.2 100.9C174.8 94.1 159.8 94.4 147.6 101.6C135.4 108.8 128 121.9 128 136L128 504C128 518.1 135.5 531.2 147.6 538.4C159.7 545.6 174.8 545.9 187.2 539.1L523.2 355.1C536 348.1 544 334.6 544 320C544 305.4 536 291.9 523.2 284.9L187.2 100.9z"/></svg>
        </button>
        </div>
    `;

  const titleText = anime.title.romaji || anime.title.english || "Untitled";
  const genres = anime.genres ?? [];

  card.querySelector("img").src = anime.coverImage.large ?? "";
  card.querySelector(".badge").textContent = anime.averageScore
    ? (anime.averageScore / 10).toFixed(1)
    : "N/A";
  card.querySelector(".title").textContent = titleText;
  card.querySelector(".format").textContent = `Type: ${anime.format ?? "?"}`;
  card.querySelector(".episodes").textContent =
    `Episodes: ${anime.episodes ?? "?"} eps`;
  card.querySelector(".genres").textContent =
    `Genres: ${genres.length ? genres.slice(0, 3).join(", ") : "?"}`;

  const previewBtn = card.querySelector(".preview-btn");
  const animeTrailer = anime.trailer;
  if (animeTrailer && animeTrailer.site === "youtube" && animeTrailer.id) {
    previewBtn.addEventListener("click", () =>
      openTrailer(animeTrailer.id, titleText),
    );
  } else {
    previewBtn.disabled = true;
  }
  return card;
}

async function fetchAnime(requestedPage = 1, force = false) {
  if (isLoading && !force) return;
  if (controller) controller.abort();
  controller = new AbortController();
  const myController = controller;

  isLoading = true;
  updateButtons();
  statusLine.innerHTML = `
    <svg class="loading-effect" aria-hidden="true" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path d="M12,1A11,11,0,1,0,23,12,11,11,0,0,0,12,1Zm0,19a8,8,0,1,1,8-8A8,8,0,0,1,12,20Z" opacity=".25"/><path d="M12,4a8,8,0,0,1,7.89,6.7A1.53,1.53,0,0,0,21.38,12h0a1.5,1.5,0,0,0,1.48-1.75,11,11,0,0,0-21.72,0A1.5,1.5,0,0,0,2.62,12h0a1.53,1.53,0,0,0,1.49-1.3A8,8,0,0,1,12,4Z">
    <animateTransform attributeName="transform" type="rotate" dur="0.75s" values="0 12 12;360 12 12" repeatCount="indefinite"/>
    </path></svg>
    <span class="visually-hidden">Loading...</span>
    `;
  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query,
        variables: {
          page: requestedPage,
          perPage: PER_PAGE,
          search: searchText || undefined,
          genre: selectedGenre || undefined,
        },
      }),
      signal: myController.signal,
    });

    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    const result = await response.json();
    const { media, pageInfo } = result.data.Page;

    results.innerHTML = "";
    media.forEach((anime) => {
      results.appendChild(createCard(anime));
    });

    statusLine.textContent = media.length
      ? ""
      : `No anime found${selectedGenre ? ` in ${selectedGenre}` : ""}${searchText ? ` for "${searchText}"` : ""}`;

    currentPage = requestedPage;
    hasNextPage = pageInfo.hasNextPage;
    page.textContent = `Page ${currentPage}`;
    window.scrollTo({ top: 0, behavior: "smooth" });
  } catch (error) {
    if (error.name === "AbortError") return;
    statusLine.textContent = "Something went wrong. Please try again.";
    console.error("Failed to fetch data", error.message);
  } finally {
    if (controller === myController) {
      isLoading = false;
      updateButtons();
    }
  }
}

next.addEventListener("click", () => fetchAnime(currentPage + 1));
previous.addEventListener("click", () => fetchAnime(currentPage - 1));

fetchAnime();
