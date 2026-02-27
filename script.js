const pokemonGrid = document.getElementById('pokedex-grid');
const CACHE_KEY_DETAILS = 'pokedex_data';
const CACHE_KEY_ALL_NAMES = 'pokedex_all_names';
const RENDER_AMOUNT = 20;

let currentOffset = 0;
let isFetching = false;
let isSearchActive = false;


// INIT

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


function delay(milliseconds) {
    return new Promise(resolve => setTimeout(resolve, milliseconds));
}


// SPINNER 

function toggleSpinner(isVisible) {
    document.getElementById('loadMore').style.display = 'none';
    document.getElementById('loading').style.display = isVisible ? 'block' : 'none';
}


function showLoadMoreButton() {
    document.getElementById('loadMore').style.display = 'flex';
}


// NAMES CACHE 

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





// RENDER CARD 

function renderCard(pokemonData, globalIndex) {
    const card = document.createElement('div');
    card.className = `card ${pokemonData.type}`;
    card.innerHTML = buildCardTemplate(pokemonData);
    card.addEventListener('click', () => openPokemonDialog(pokemonData.url, pokemonData.name, globalIndex));
    pokemonGrid.appendChild(card);
}



initPokedex();