(() => {
  const artistInput = document.getElementById("artist-filter");
  const songInput = document.getElementById("song-filter");

  const genreSelect = document.getElementById("genre-filter");
  const categorySelect = document.getElementById("category-filter");
  const resultsBody = document.getElementById("results-body");
  const resultCount = document.getElementById("result-count");
  const noResults = document.getElementById("no-results");
  const table = document.getElementById("results-table");

  const BATCH_SIZE = 100;
  let filteredData = [];
  let renderedCount = 0;
  let isRendering = false;

  // Populate genre dropdown from data
  function populateGenres() {
    const genres = [...new Set(musicData.map((item) => item.genre))].sort((a, b) =>
      a.localeCompare(b, "pt-BR")
    );
    genres.forEach((genre) => {
      const option = document.createElement("option");
      option.value = genre;
      option.textContent = genre.charAt(0).toUpperCase() + genre.slice(1);
      genreSelect.appendChild(option);
    });
  }

  function normalize(text) {
    return text
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim();
  }

  function filterMusic() {
    const artistQuery = normalize(artistInput.value);
    const songQuery = normalize(songInput.value);
    const genreQuery = genreSelect.value;
    const categoryQuery = categorySelect.value;

    filteredData = musicData.filter((item) => {
      const matchesArtist =
        artistQuery === "" || normalize(item.artist).includes(artistQuery);
      const matchesSong =
        songQuery === "" || normalize(item.song).includes(songQuery);
      const matchesGenre =
        genreQuery === "" || item.genre === genreQuery;
      const matchesCategory =
        categoryQuery === "" || item.category === categoryQuery;
      return matchesArtist && matchesSong && matchesGenre && matchesCategory;
    });

    renderedCount = 0;
    resultsBody.innerHTML = "";
    renderBatch();
  }

  function renderBatch() {
    if (renderedCount >= filteredData.length) return;
    if (isRendering) return;
    isRendering = true;

    if (filteredData.length === 0) {
      table.classList.add("hidden");
      noResults.classList.remove("hidden");
      resultCount.textContent = "0 resultados";
      isRendering = false;
      return;
    }

    table.classList.remove("hidden");
    noResults.classList.add("hidden");
    resultCount.textContent = `${filteredData.length} resultado${filteredData.length !== 1 ? "s" : ""}`;

    const end = Math.min(renderedCount + BATCH_SIZE, filteredData.length);
    const fragment = document.createDocumentFragment();

    for (let i = renderedCount; i < end; i++) {
      const item = filteredData[i];
      const row = document.createElement("tr");
      row.innerHTML = `
        <td data-label="Código"><span class="code-badge">${escapeHtml(item.code)}</span></td>
        <td data-label="Artista">${escapeHtml(item.artist)}</td>
        <td data-label="Música">${escapeHtml(item.song)}</td>
        <td data-label="Gênero"><span class="genre-badge">${escapeHtml(item.genre)}</span></td>
      `;
      fragment.appendChild(row);
    }

    resultsBody.appendChild(fragment);
    renderedCount = end;
    isRendering = false;
  }

  function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }

  // Infinite scroll
  function onScroll() {
    if (renderedCount >= filteredData.length) return;
    const scrollPosition = window.innerHeight + window.scrollY;
    const threshold = document.body.offsetHeight - 300;
    if (scrollPosition >= threshold) {
      renderBatch();
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });

  // Filter event listeners with debounce
  let debounceTimer;
  function onInput() {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(filterMusic, 200);
  }

  artistInput.addEventListener("input", onInput);
  songInput.addEventListener("input", onInput);
  genreSelect.addEventListener("change", filterMusic);
  categorySelect.addEventListener("change", filterMusic);

  // Init
  populateGenres();
  filterMusic();
})();
