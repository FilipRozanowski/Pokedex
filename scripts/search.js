/**
 * Attaches a debounced `input` listener to the search field (`#query`).
 *
 * - Queries shorter than 3 characters are ignored.
 * - An empty query resets the grid to the default (paginated) view.
 * - Otherwise the search is triggered 300 ms after the user stops typing.
 */
function setupSearchListener() {
    const searchInput = document.getElementById('query');
    let debounceTimer;

    searchInput.addEventListener('input', () => {
        clearTimeout(debounceTimer);
        const query = searchInput.value.trim().toLowerCase();

        if (query.length === 0) { resetToDefaultView(); return; }
        if (query.length < 3) return;

        debounceTimer = setTimeout(() => searchPokemonByName(query), 300);
    });
}


/**
 * Clears the search state and restores the paginated default view.
 *
 * Re-renders all currently cached Pokemon cards and resets `currentOffset`
 * so the next "Load more" click fetches the correct batch.
 */
function resetToDefaultView() {
    isSearchActive = false;
    pokemonGrid.innerHTML = '';
    currentOffset = 0;

    const cachedDetails = getCachedDetails();
    cachedDetails.forEach((pokemon, index) => renderCard(pokemon, index));
    currentOffset = cachedDetails.length;
    showLoadMoreButton();
}


/**
 * Filters the full names cache by the given query string, fetches details for
 * matching Pokemon, and renders the results.
 *
 * Shows a "not found" message when no Pokemon names contain the query.
 * Hides the "Load more" button while search results are displayed.
 *
 * @async
 * @param {string} query - Lowercase search string (minimum 3 characters).
 * @returns {Promise<void>}
 */
async function searchPokemonByName(query) {
    isSearchActive = true;
    document.getElementById('loadMore').style.display = 'none';
    pokemonGrid.innerHTML = '';

    const allNames = JSON.parse(localStorage.getItem(CACHE_KEY_ALL_NAMES) || '[]');
    const matchingPokemon = allNames.filter(p => p.name.toLowerCase().includes(query));

    if (matchingPokemon.length === 0) {
        pokemonGrid.innerHTML = buildNoResultsTemplate();
        return;
    }

    toggleSpinner(true);
    const results = await fetchSearchResults(matchingPokemon);
    toggleSpinner(false);

    if (results.length === 0) { pokemonGrid.innerHTML = buildNoResultsTemplate(); return; }
    results.forEach(pokemon => renderCard(pokemon, pokemon.id - 1));
}


/**
 * Resolves detail data for a list of matching Pokemon.
 *
 * For each entry the cache is checked first; only uncached Pokemon trigger a
 * network request. Requests are made in parallel. Entries that fail or return
 * a non-OK response are silently filtered out.
 *
 * @async
 * @param {Array<{name: string, id: number, url: string}>} matchingPokemon
 *   Filtered entries from the names cache.
 * @returns {Promise<Array<{id: number, name: string, sprite: string, type: string, url: string}>>}
 *   Resolved detail objects, with failed entries removed.
 */
async function fetchSearchResults(matchingPokemon) {
    const cachedDetails = getCachedDetails();

    const requests = matchingPokemon.map(async (pokemon) => {
        const cached = cachedDetails.find(d => d.id === pokemon.id);
        if (cached) return cached;

        try {
            const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${pokemon.id}`);
            if (!response.ok) return null;
            return mapToCardData(await response.json());
        } catch {
            return null;
        }
    });

    return (await Promise.all(requests)).filter(Boolean);
}
