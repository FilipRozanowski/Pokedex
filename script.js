const grid = document.getElementById('pokedex-grid');
const CACHE_KEY = 'pokedex_data';
const CACHE_KEY_ALL = 'pokedex_all_names';

let currentOffset = 0;
const renderAmount = 20;
let isLoading = false;
let isSearching = false;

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
    setupSearch();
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
            renderCard(details, currentOffset + index);
        });

        currentOffset += renderAmount;

    } catch (error) {
        console.error('Fehler beim Laden:', error);
        grid.innerHTML = '<p>Pokémon konnten nicht geladen werden.</p>';
    } finally {
        isLoading = false;
    }
}


// ─── SUCHE ────────────────────────────────────────────────────────────────────

function setupSearch() {
    const input = document.getElementById('query');
    let debounceTimer;

    input.addEventListener('input', () => {
        clearTimeout(debounceTimer);
        const query = input.value.trim().toLowerCase();

        if (query.length === 0) {
            clearSearch();
            return;
        }

        if (query.length < 3) return;

        // Kurz warten bevor gesucht wird (verhindert zu viele Aufrufe beim Tippen)
        debounceTimer = setTimeout(() => searchPokemon(query), 300);
    });
}

function clearSearch() {
    isSearching = false;
    grid.innerHTML = '';
    currentOffset = 0;

    const allDetails = JSON.parse(localStorage.getItem(CACHE_KEY) || '[]');
    allDetails.forEach((details, index) => {
        renderCard(details, index);
    });
    currentOffset = allDetails.length;

    document.getElementById('loadMore').style.display = 'flex';
}

async function searchPokemon(query) {
    isSearching = true;
    document.getElementById('loadMore').style.display = 'none';
    grid.innerHTML = '';

    const allNames = JSON.parse(localStorage.getItem(CACHE_KEY_ALL) || '[]');
    const matches = allNames.filter(p => p.name.toLowerCase().includes(query));

    if (matches.length === 0) {
        grid.innerHTML = '<p style="color:white; text-align:center; grid-column: 1/-1;">Kein Pokémon gefunden.</p>';
        return;
    }

    loadSpinner(true);

    const allDetails = JSON.parse(localStorage.getItem(CACHE_KEY) || '[]');

    const requests = matches.map(async (pokemon) => {
        const cached = allDetails.find(d => d.id === pokemon.id);
        if (cached) return cached;

        try {
            const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${pokemon.id}`);
            if (!response.ok) return null; // ← 404 abfangen BEVOR .json()
            const data = await response.json();
            return {
                id: data.id,
                name: data.name,
                sprite: data.sprites.front_default,
                type: data.types[0].type.name,
                url: `https://pokeapi.co/api/v2/pokemon/${data.id}`
            };
        } catch (e) {
            return null;
        }
    });

    const results = (await Promise.all(requests)).filter(Boolean); // ← nulls rausfiltern

    loadSpinner(false);

    if (results.length === 0) {
        grid.innerHTML = '<p style="color:white; text-align:center; grid-column: 1/-1;">Kein Pokémon gefunden.</p>';
        return;
    }

    results.forEach((details) => {
        renderCard(details, details.id - 1);
    });
}

function renderCard(details, globalIndex) {
    const card = document.createElement('div');
    card.className = 'card';
    card.classList.add(details.type);
    card.innerHTML = `
        <div class="card-info">
            <img class="info_img" src="/img/pokeball_info.png">
            <div class="card-number">#${String(details.id).padStart(3, '0')}</div>
        </div>
        <img src="${details.sprite}" alt="${details.name}" />
        <div class="card-info">
            <div class="card-name">${details.name}</div>
        </div>
    `;
    card.addEventListener('click', () => openDialog(details.url, details.name, globalIndex));
    grid.appendChild(card);
}


// ─── DIALOG ───────────────────────────────────────────────────────────────────

async function navigateDialog(index) {
    const allNames = JSON.parse(localStorage.getItem(CACHE_KEY_ALL) || '[]');

    if (index < 0 || index >= allNames.length) return;

    const allDetails = JSON.parse(localStorage.getItem(CACHE_KEY) || '[]');

    let url, name;

    if (allDetails[index]) {
        url = allDetails[index].url;
        name = allDetails[index].name;
    } else {
        const id = index + 1;
        url = `https://pokeapi.co/api/v2/pokemon/${id}`;
        name = allNames[index]?.name || `#${id}`;
    }

    document.querySelector('.dialog-overlay')?.remove();
    await openDialog(url, name, index);
}

async function openDialog(url, name, currentIndex) {
    const allNames = JSON.parse(localStorage.getItem(CACHE_KEY_ALL) || '[]');
    const totalCount = allNames.length || 1302;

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
            <button class="dialog-nav dialog-nav-left" ${currentIndex <= 0 ? 'disabled' : ''}>&#8592;</button>
            <img src="${data.sprites.other['official-artwork'].front_default}" alt="${name}" />
            <h2>${name}</h2>
            <div class="dialog-types">${types}</div>
            <div class="dialog-info">
                <span>Größe: ${data.height / 10}m</span>
                <span>Gewicht: ${data.weight / 10}kg</span>
            </div>
            <div class="dialog-stats">${stats}</div>
            <button class="dialog-nav dialog-nav-right" ${currentIndex >= totalCount - 1 ? 'disabled' : ''}>&#8594;</button>
        </div>
    `;

    dialog.querySelector('.dialog-nav-left').addEventListener('click', () => {
        navigateDialog(currentIndex - 1);
    });

    dialog.querySelector('.dialog-nav-right').addEventListener('click', () => {
        navigateDialog(currentIndex + 1);
    });

    dialog.addEventListener('click', (e) => {
        if (e.target === dialog) {
            document.body.style.overflow = '';
            dialog.remove();
        }
    });

    document.body.style.overflow = 'hidden';
    document.body.appendChild(dialog);
}


mainLoading();