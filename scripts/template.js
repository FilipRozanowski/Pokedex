/**
 * Builds the inner HTML for a Pokemon card.
 *
 * @param {{id: number, name: string, sprite: string}} pokemonData - Normalized card data.
 * @returns {string} HTML string containing the card number, sprite image, and name.
 */
function buildCardTemplate(pokemonData) {
    return `
        <div class="card-info">
            <img class="info_img" src="img/pokeball_info.png">
            <div class="card-number">#${String(pokemonData.id).padStart(3, '0')}</div>
        </div>
        <img src="${pokemonData.sprite}" alt="${pokemonData.name}" />
        <div class="card-info">
            <div class="card-name">${pokemonData.name}</div>
        </div>
    `;
}


/**
 * Builds a single stat row for the detail dialog.
 *
 * @param {{stat: {name: string}, base_stat: number}} stat - Raw stat entry from the PokéAPI response.
 * @returns {string} HTML string for one stat row (name + value).
 */
function buildStatTemplate(stat) {
    return `
        <div class="dialog-stat">
            <span>${stat.stat.name}</span>
            <span>${stat.base_stat}</span>
        </div>
    `;
}


/**
 * Builds the complete inner HTML for the Pokemon detail dialog.
 *
 * Includes the official artwork, name, type badges, physical info (height/weight),
 * base stats, and left/right navigation arrows. Navigation buttons are
 * automatically disabled at the boundaries of the Pokemon list.
 *
 * @param {Object} pokemonData - Raw PokéAPI response for the Pokemon.
 * @param {string} name - Display name of the Pokemon.
 * @param {number} currentIndex - Zero-based index used to check navigation boundaries.
 * @param {number} totalCount - Total number of Pokemon (used to disable the right arrow on the last entry).
 * @returns {string} HTML string for the dialog contents.
 */
function buildDialogTemplate(pokemonData, name, currentIndex, totalCount) {
    const statsHtml = pokemonData.stats.map(buildStatTemplate).join('');
    const typesHtml = pokemonData.types.map(buildTypeTemplate).join('');
    const artworkUrl = pokemonData.sprites.other['official-artwork'].front_default;

    return `
        <div class="dialog-box">
            <button class="dialog-nav dialog-nav-left" ${currentIndex <= 0 ? 'disabled' : ''}>&#8592;</button>
            <img src="${artworkUrl}" alt="${name}" />
            <h2>${name}</h2>
            <div class="dialog-types">${typesHtml}</div>
            <div class="dialog-info">
                <span>Größe: ${pokemonData.height / 10}m</span>
                <span>Gewicht: ${pokemonData.weight / 10}kg</span>
            </div>
            <div class="dialog-stats">${statsHtml}</div>
            <button class="dialog-nav dialog-nav-right" ${currentIndex >= totalCount - 1 ? 'disabled' : ''}>&#8594;</button>
        </div>
    `;
}


/**
 * Builds a type badge element for a single type entry.
 *
 * The `typeEntry.type.name` value is used both as the badge label and as a CSS
 * class, which maps to a type-specific colour defined in `pokecard.css`.
 *
 * @param {{type: {name: string}}} typeEntry - A single entry from `pokemon.types`.
 * @returns {string} HTML string for the type badge `<span>`.
 */
function buildTypeTemplate(typeEntry) {
    return `<span class="type-badge ${typeEntry.type.name}">${typeEntry.type.name}</span>`;
}


/**
 * Builds a full-width "no results" message for the Pokemon grid.
 *
 * @returns {string} HTML string containing the localised empty-state message.
 */
function buildNoResultsTemplate() {
    return `<p style="color:white; text-align:center; grid-column: 1/-1;">Kein Pokémon gefunden.</p>`;
}
