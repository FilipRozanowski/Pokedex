const grid = document.getElementById('pokedex-grid');
const CACHE_KEY = 'pokedex_data';

function loadSpinner(show) {
    document.getElementById('loading').style.display = show ? 'block' : 'none';
}

async function mainLoading() {
    loadSpinner(true);
    await delay(1000); // wait 1 sek
    await loadPokemon();
    loadSpinner(false);
}


//debug
function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}



async function loadPokemon() {
    try {
        const cached = localStorage.getItem(CACHE_KEY);

        let allDetails;

        if (cached) {
            console.log('Daten aus Cache geladen');
            allDetails = JSON.parse(cached);
        } else {
            console.log('Daten von API geladen');

            const response = await fetch('https://pokeapi.co/api/v2/pokemon?limit=60');
            const data = await response.json();

            const requests = data.results.map(pokemon => {
                return fetch(pokemon.url).then(r => r.json());
            });

            const rawDetails = await Promise.all(requests);


            allDetails = rawDetails.map(details => ({
                id: details.id,
                name: details.name,
                sprite: details.sprites.front_default,
                type: details.types[0].type.name
            }));

            localStorage.setItem(CACHE_KEY, JSON.stringify(allDetails));
        }

        allDetails.slice(0, 20).forEach((details, index) => {
            const card = document.createElement('div');
            card.className = 'card';
            card.classList.add(details.type);
            card.innerHTML = `
                <div class="card-info">
                    <img class="info_img" src="/img/pokeball_info.png">
                    <div class="card-number">#${String(index + 1).padStart(3, '0')}</div>
                </div>
                <img src="${details.sprite}" alt="${details.name}" />
                <div class="card-info">
                    <div class="card-name">${details.name}</div>
                </div>
                `;
            grid.appendChild(card);
            console.log(details.type);
        });

    } catch (error) {
        console.error('Fehler beim Laden:', error);
        grid.innerHTML = '<p>Pokémon konnten nicht geladen werden.</p>';
    }
}

mainLoading();






