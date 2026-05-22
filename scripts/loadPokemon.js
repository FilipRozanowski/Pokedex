/**
 * Loads the next batch of Pokemon from PokéAPI (or from the local cache when
 * possible) and renders them into the grid.
 *
 * Guarded by the `isFetching` flag so that rapid button clicks or scroll
 * events cannot trigger overlapping requests.
 *
 * @async
 * @returns {Promise<void>}
 */
async function loadNextPokemonBatch() {
    if (isFetching) return;
    isFetching = true;

    try {
        const cachedDetails = getCachedDetails();
        const updatedDetails = await ensureDetailsCached(cachedDetails);
        renderPokemonBatch(updatedDetails);
        currentOffset += RENDER_AMOUNT;
    } catch (error) {
        console.error('Fehler beim Laden der Pokémon:', error);
        pokemonGrid.innerHTML = '<p>Pokémon konnten nicht geladen werden.</p>';
    } finally {
        isFetching = false;
    }
}


/**
 * Reads and parses the cached Pokemon detail array from localStorage.
 *
 * @returns {Array<{id: number, name: string, sprite: string, type: string, url: string}>}
 *   The cached array, or an empty array when no cache entry exists.
 */
function getCachedDetails() {
    return JSON.parse(localStorage.getItem(CACHE_KEY_DETAILS) || '[]');
}


/**
 * Ensures the cache contains at least `currentOffset + RENDER_AMOUNT` entries.
 * If the cache is already large enough the function returns it unchanged;
 * otherwise it fetches the missing batch from PokéAPI, merges it, persists the
 * result, and returns the updated array.
 *
 * @async
 * @param {Array<{id: number, name: string, sprite: string, type: string, url: string}>} cachedDetails
 *   The current contents of the detail cache.
 * @returns {Promise<Array<{id: number, name: string, sprite: string, type: string, url: string}>>}
 *   The (potentially extended) detail array.
 */
async function ensureDetailsCached(cachedDetails) {
    if (cachedDetails.length >= currentOffset + RENDER_AMOUNT) return cachedDetails;

    const response = await fetch(`https://pokeapi.co/api/v2/pokemon?limit=${RENDER_AMOUNT}&offset=${cachedDetails.length}`);
    const data = await response.json();
    const freshDetails = await fetchDetailsBatch(data.results);
    const mergedDetails = [...cachedDetails, ...freshDetails];

    localStorage.setItem(CACHE_KEY_DETAILS, JSON.stringify(mergedDetails));
    return mergedDetails;
}


/**
 * Fetches full detail data for a list of Pokemon in parallel and maps each
 * response to a normalized card-data object.
 *
 * @async
 * @param {Array<{name: string, url: string}>} pokemonList - Minimal list entries from the PokéAPI list endpoint.
 * @returns {Promise<Array<{id: number, name: string, sprite: string, type: string, url: string}>>}
 *   Normalized card-data objects, one per entry in `pokemonList`.
 */
async function fetchDetailsBatch(pokemonList) {
    const requests = pokemonList.map(pokemon => fetch(pokemon.url).then(r => r.json()));
    const rawDetails = await Promise.all(requests);
    return rawDetails.map(mapToCardData);
}


/**
 * Transforms a raw PokéAPI Pokemon response into the minimal shape needed
 * to render a card.
 *
 * @param {Object} details - Raw response object from `/api/v2/pokemon/{id}`.
 * @returns {{id: number, name: string, sprite: string, type: string, url: string}}
 *   Normalized card data.
 */
function mapToCardData(details) {
    return {
        id: details.id,
        name: details.name,
        sprite: details.sprites.front_default,
        type: details.types[0].type.name,
        url: `https://pokeapi.co/api/v2/pokemon/${details.id}`,
    };
}


/**
 * Renders the current page slice from the full detail array.
 * Reads `currentOffset` and `RENDER_AMOUNT` to determine the slice bounds,
 * then calls `renderCard` for each entry.
 *
 * @param {Array<{id: number, name: string, sprite: string, type: string, url: string}>} allDetails
 *   The complete cached detail array.
 */
function renderPokemonBatch(allDetails) {
    allDetails
        .slice(currentOffset, currentOffset + RENDER_AMOUNT)
        .forEach((pokemon, index) => renderCard(pokemon, currentOffset + index));
}
