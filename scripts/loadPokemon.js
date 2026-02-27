// LOAD POKEMON 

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


function getCachedDetails() {
    return JSON.parse(localStorage.getItem(CACHE_KEY_DETAILS) || '[]');
}


async function ensureDetailsCached(cachedDetails) {
    if (cachedDetails.length >= currentOffset + RENDER_AMOUNT) return cachedDetails;

    const response = await fetch(`https://pokeapi.co/api/v2/pokemon?limit=${RENDER_AMOUNT}&offset=${cachedDetails.length}`);
    const data = await response.json();
    const freshDetails = await fetchDetailsBatch(data.results);
    const mergedDetails = [...cachedDetails, ...freshDetails];

    localStorage.setItem(CACHE_KEY_DETAILS, JSON.stringify(mergedDetails));
    return mergedDetails;
}


async function fetchDetailsBatch(pokemonList) {
    const requests = pokemonList.map(pokemon => fetch(pokemon.url).then(r => r.json()));
    const rawDetails = await Promise.all(requests);
    return rawDetails.map(mapToCardData);
}


function mapToCardData(details) {
    return {
        id: details.id,
        name: details.name,
        sprite: details.sprites.front_default,
        type: details.types[0].type.name,
        url: `https://pokeapi.co/api/v2/pokemon/${details.id}`,
    };
}


function renderPokemonBatch(allDetails) {
    allDetails
        .slice(currentOffset, currentOffset + RENDER_AMOUNT)
        .forEach((pokemon, index) => renderCard(pokemon, currentOffset + index));
}