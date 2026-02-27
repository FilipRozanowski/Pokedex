// DIALOG

async function openPokemonDialog(url, name, currentIndex) {
    const allNames = JSON.parse(localStorage.getItem(CACHE_KEY_ALL_NAMES) || '[]');
    const totalCount = allNames.length || 1302;

    const response = await fetch(url);
    const pokemonData = await response.json();

    const dialog = document.createElement('div');
    dialog.className = 'dialog-overlay';
    dialog.innerHTML = buildDialogTemplate(pokemonData, name, currentIndex, totalCount);

    attachDialogEventListeners(dialog, currentIndex);
    document.body.style.overflow = 'hidden';
    document.body.appendChild(dialog);
}



function attachDialogEventListeners(dialog, currentIndex) {
    dialog.querySelector('.dialog-nav-left').addEventListener('click', () => navigateToAdjacentPokemon(currentIndex - 1));
    dialog.querySelector('.dialog-nav-right').addEventListener('click', () => navigateToAdjacentPokemon(currentIndex + 1));
    dialog.addEventListener('click', (e) => {
        if (e.target === dialog) { document.body.style.overflow = ''; dialog.remove(); }
    });
}


async function navigateToAdjacentPokemon(targetIndex) {
    const allNames = JSON.parse(localStorage.getItem(CACHE_KEY_ALL_NAMES) || '[]');
    if (targetIndex < 0 || targetIndex >= allNames.length) return;

    const cachedDetails = getCachedDetails();
    const cachedPokemon = cachedDetails[targetIndex];
    const url = cachedPokemon ? cachedPokemon.url : `https://pokeapi.co/api/v2/pokemon/${targetIndex + 1}`;
    const name = cachedPokemon ? cachedPokemon.name : (allNames[targetIndex]?.name || `#${targetIndex + 1}`);

    document.querySelector('.dialog-overlay')?.remove();
    await openPokemonDialog(url, name, targetIndex);
}