function buildCardTemplate(pokemonData) {
    return `
        <div class="card-info">
            <img class="info_img" src="/img/pokeball_info.png">
            <div class="card-number">#${String(pokemonData.id).padStart(3, '0')}</div>
        </div>
        <img src="${pokemonData.sprite}" alt="${pokemonData.name}" />
        <div class="card-info">
            <div class="card-name">${pokemonData.name}</div>
        </div>
    `;
}


function buildStatTemplate(stat) {
    return `
        <div class="dialog-stat">
            <span>${stat.stat.name}</span>
            <span>${stat.base_stat}</span>
        </div>
    `;
}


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


function buildTypeTemplate(typeEntry) {
    return `<span class="type-badge ${typeEntry.type.name}">${typeEntry.type.name}</span>`;
}


function buildNoResultsTemplate() {
    return `<p style="color:white; text-align:center; grid-column: 1/-1;">Kein Pokémon gefunden.</p>`;
}