// SEARCH 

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


function resetToDefaultView() {
    isSearchActive = false;
    pokemonGrid.innerHTML = '';
    currentOffset = 0;

    const cachedDetails = getCachedDetails();
    cachedDetails.forEach((pokemon, index) => renderCard(pokemon, index));
    currentOffset = cachedDetails.length;
    showLoadMoreButton();
}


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