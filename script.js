/** @type {HTMLElement} Reference to the Pokemon grid container */
const pokemonGrid = document.getElementById('pokedex-grid');

/** @type {string} localStorage key for cached Pokemon detail data */
const CACHE_KEY_DETAILS = 'pokedex_data';

/** @type {string} localStorage key for the full list of Pokemon names */
const CACHE_KEY_ALL_NAMES = 'pokedex_all_names';

/** @type {number} Number of Pokemon loaded per batch */
const RENDER_AMOUNT = 20;

/** @type {number} Current position in the full Pokemon list */
let currentOffset = 0;

/** @type {boolean} Guard flag to prevent overlapping fetch requests */
let isFetching = false;

/** @type {boolean} Whether the user has an active search query */
let isSearchActive = false;


/**
 * Bootstraps the Pokedex application on page load.
 * Shows the loading spinner, seeds the name cache, loads the first batch,
 * then wires up the "Load more" button and the search input.
 *
 * @async
 * @returns {Promise<void>}
 */
async function initPokedex() {
    toggleSpinner(true);
    await delay(1000);
    await fetchAndCacheAllNames();
    await loadNextPokemonBatch();
    toggleSpinner(false);
    showLoadMoreButton();
    setupSearchListener();
    document.getElementById('loadMore').addEventListener('click', loadNextPokemonBatch);
}


/**
 * Returns a Promise that resolves after the given number of milliseconds.
 *
 * @param {number} milliseconds - Duration to wait.
 * @returns {Promise<void>}
 */
function delay(milliseconds) {
    return new Promise(resolve => setTimeout(resolve, milliseconds));
}


/**
 * Toggles visibility of the loading spinner and hides the "Load more" button
 * whenever the spinner is shown.
 *
 * @param {boolean} isVisible - Pass `true` to show the spinner, `false` to hide it.
 */
function toggleSpinner(isVisible) {
    document.getElementById('loadMore').style.display = 'none';
    document.getElementById('loading').style.display = isVisible ? 'block' : 'none';
}


/**
 * Makes the "Load more" button visible.
 */
function showLoadMoreButton() {
    document.getElementById('loadMore').style.display = 'flex';
}


/**
 * Fetches all 1302 Pokemon names from PokéAPI and persists them to localStorage.
 * Returns the cached list immediately if it already exists, skipping the network request.
 *
 * @async
 * @returns {Promise<Array<{name: string, id: number, url: string}>>} Ordered list of all Pokemon.
 */
async function fetchAndCacheAllNames() {
    const cachedNames = localStorage.getItem(CACHE_KEY_ALL_NAMES);
    if (cachedNames) return JSON.parse(cachedNames);

    const response = await fetch('https://pokeapi.co/api/v2/pokemon?limit=1302');
    const data = await response.json();
    const allNames = data.results.map((pokemon, index) => ({
        name: pokemon.name,
        id: index + 1,
        url: pokemon.url,
    }));

    localStorage.setItem(CACHE_KEY_ALL_NAMES, JSON.stringify(allNames));
    return allNames;
}


/**
 * Creates a Pokemon card element, sets its type class, injects the card HTML,
 * attaches a click handler that opens the detail dialog, and appends it to the grid.
 *
 * @param {{id: number, name: string, sprite: string, type: string, url: string}} pokemonData - Normalized card data.
 * @param {number} globalIndex - Zero-based index in the full 1302-Pokemon list, used for dialog navigation.
 */
function renderCard(pokemonData, globalIndex) {
    const card = document.createElement('div');
    card.className = `card ${pokemonData.type}`;
    card.innerHTML = buildCardTemplate(pokemonData);
    card.addEventListener('click', () => openPokemonDialog(pokemonData.url, pokemonData.name, globalIndex));
    pokemonGrid.appendChild(card);
}


initPokedex();
