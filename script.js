const grid = document.getElementById('pokedex-grid');
const CACHE_KEY = 'pokedex_data';
const CACHE_KEY_ALL = 'pokedex_all_names';

let currentOffset = 0;
const renderAmount = 20;
let isLoading = false;

function loadSpinner(show) {
    document.getElementById('loadMore').style.display = 'none';
    document.getElementById('loading').style.display = show ? 'block' : 'none';
}

async function mainLoading() {
    loadSpinner(true);
    await delay(1000);
    await loadAllNames();
    await loadPokemon();
    loadSpinner(false);
    document.getElementById('loadMore').style.display = 'flex';
}

function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function loadAllNames() {
    const cached = localStorage.getItem(CACHE_KEY_ALL);

    if (cached) {
        console.log('Alle Namen aus Cache geladen');
        return JSON.parse(cached);
    }

    console.log('Alle Namen von API geladen');
    const response = await fetch('https://pokeapi.co/api/v2/pokemon?limit=1302');
    const data = await response.json();

    // Nur Name + ID speichern – sehr klein
    const allNames = data.results.map((pokemon, index) => ({
        name: pokemon.name,
        id: index + 1,
        url: pokemon.url
    }));

    localStorage.setItem(CACHE_KEY_ALL, JSON.stringify(allNames));
    return allNames;
}

async function loadPokemon() {
    try {
        if (isLoading) {
            console.log('Pokemon werden bereits geladen.');
            return;
        }
        isLoading = true;
        let allDetails = JSON.parse(localStorage.getItem(CACHE_KEY) || '[]');

        if (allDetails.length < currentOffset + renderAmount) {
            console.log('Neue Daten von API nachladen');

            const response = await fetch(`https://pokeapi.co/api/v2/pokemon?limit=${renderAmount}&offset=${allDetails.length}`);
            const data = await response.json();

            const requests = data.results.map(pokemon => {
                return fetch(pokemon.url).then(r => r.json());
            });

            const rawDetails = await Promise.all(requests);

            const newDetails = rawDetails.map(details => ({
                id: details.id,
                name: details.name,
                sprite: details.sprites.front_default,
                type: details.types[0].type.name,
                url: `https://pokeapi.co/api/v2/pokemon/${details.id}`
            }));

            allDetails = [...allDetails, ...newDetails];
            localStorage.setItem(CACHE_KEY, JSON.stringify(allDetails));
        } else {
            console.log('Daten aus Cache geladen');
        }

        allDetails.slice(currentOffset, currentOffset + renderAmount).forEach((details, index) => {
            const card = document.createElement('div');
            card.className = 'card';
            card.classList.add(details.type);
            card.innerHTML = `
                <div class="card-info">
                    <img class="info_img" src="/img/pokeball_info.png">
                    <div class="card-number">#${String(currentOffset + index + 1).padStart(3, '0')}</div>
                </div>
                <img src="${details.sprite}" alt="${details.name}" />
                <div class="card-info">
                    <div class="card-name">${details.name}</div>
                </div>
            `;

            card.addEventListener('click', () => openDialog(details.url, details.name));
            grid.appendChild(card);
        });

        currentOffset += renderAmount; // ← nur hier erhöhen

    } catch (error) {
        console.error('Fehler beim Laden:', error);
        grid.innerHTML = '<p>Pokémon konnten nicht geladen werden.</p>';
    } finally {
        isLoading = false;
    }
}







async function openDialog(url, name) {
    const response = await fetch(url);
    const data = await response.json();

    const stats = data.stats.map(s => `
        <div class="dialog-stat">
            <span>${s.stat.name}</span>
            <span>${s.base_stat}</span>
        </div>
    `).join('');

    const types = data.types.map(t => `
        <span class="type-badge ${t.type.name}">${t.type.name}</span>
    `).join('');

    const dialog = document.createElement('div');
    dialog.className = 'dialog-overlay';
    dialog.innerHTML = `
        <div class="dialog-box">
            <button class="dialog-close" onclick="this.closest('.dialog-overlay').remove()">✕</button>
            <img src="${data.sprites.other['official-artwork'].front_default}" alt="${name}" />
            <h2>${name}</h2>
            <div class="dialog-types">${types}</div>
            <div class="dialog-info">
                <span>Größe: ${data.height / 10}m</span>
                <span>Gewicht: ${data.weight / 10}kg</span>
            </div>
            <div class="dialog-stats">${stats}</div>
        </div>
    `;

    dialog.addEventListener('click', (e) => {
        if (e.target === dialog) dialog.remove();
    });

    document.body.appendChild(dialog);
}



mainLoading();






