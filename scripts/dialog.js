/**
 * Fetches full Pokemon data from the given URL and opens a detail dialog overlay.
 *
 * The dialog is appended to `document.body` and body scrolling is locked while
 * it is open. Navigation arrows allow the user to browse to the previous or
 * next Pokemon in the full 1302-entry list.
 *
 * @async
 * @param {string} url - PokéAPI detail URL for the Pokemon (e.g. `https://pokeapi.co/api/v2/pokemon/25`).
 * @param {string} name - Display name shown as the dialog heading.
 * @param {number} currentIndex - Zero-based position in the full Pokemon list, used for boundary checks.
 * @returns {Promise<void>}
 */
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


/**
 * Wires up the three interaction points of the detail dialog:
 * - Left arrow → navigate to the previous Pokemon.
 * - Right arrow → navigate to the next Pokemon.
 * - Click on the backdrop (overlay itself, not the inner box) → close the dialog.
 *
 * @param {HTMLElement} dialog - The `.dialog-overlay` element.
 * @param {number} currentIndex - Zero-based index of the currently displayed Pokemon.
 */
function attachDialogEventListeners(dialog, currentIndex) {
    dialog.querySelector('.dialog-nav-left').addEventListener('click', () => navigateToAdjacentPokemon(currentIndex - 1));
    dialog.querySelector('.dialog-nav-right').addEventListener('click', () => navigateToAdjacentPokemon(currentIndex + 1));
    dialog.addEventListener('click', (e) => {
        if (e.target === dialog) { document.body.style.overflow = ''; dialog.remove(); }
    });
}


/**
 * Closes the current dialog and opens a new one for the Pokemon at `targetIndex`.
 *
 * Resolves the target Pokemon's URL and display name from the detail cache when
 * available, falling back to the names cache or a numeric placeholder. Silently
 * returns when `targetIndex` is out of bounds.
 *
 * @async
 * @param {number} targetIndex - Zero-based index of the Pokemon to navigate to.
 * @returns {Promise<void>}
 */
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
