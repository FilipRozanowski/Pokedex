# Pokedex

A responsive, client-side Pokedex built with vanilla HTML, CSS, and JavaScript. It pulls live data from the [PokéAPI v2](https://pokeapi.co/) and caches everything in `localStorage` so repeat visits are instant.

---

## Features

- **Browse all 1302 Pokemon** – loaded in batches of 20 via a "Load more" button
- **Live search** – filter by name with a debounced input (min. 3 characters)
- **Detail dialog** – click any card to see the official artwork, types, height, weight, and base stats
- **In-dialog navigation** – left/right arrows to browse the full Pokedex without closing the modal
- **Type theming** – each card and dialog background matches the Pokemon's primary type
- **Persistent caching** – fetched data is stored in `localStorage`; the API is only hit once per session

---

## Project Structure

```
Pokedex/
├── index.html              # Application shell
├── script.js               # Bootstrap & shared state (constants, initPokedex)
├── style.css               # Global layout (header, grid, footer)
├── scripts/
│   ├── loadPokemon.js      # Batch fetching and rendering logic
│   ├── search.js           # Search listener, filtering, and result rendering
│   ├── template.js         # HTML template builder functions
│   └── dialog.js           # Detail dialog open / navigate / close
└── styles/
    ├── loading.css         # Pokeball spinner animation
    ├── pokecard.css        # Card, dialog, and type-badge styling
    └── search.css          # Search input styling
```

---

## Getting Started

No build step or package manager required. Open `index.html` directly in any modern browser, or serve it with any static file server:

```bash
# Python 3
python -m http.server 8080

# Node.js (npx)
npx serve .
```

Then visit `http://localhost:8080`.

---

## How It Works

### Initialization (`script.js` → `initPokedex`)

1. The loading spinner is shown.
2. All 1302 Pokemon names are fetched from PokéAPI and stored in `localStorage` under `pokedex_all_names`.
3. The first batch of 20 Pokemon is loaded and rendered.
4. The spinner is hidden, the "Load more" button appears, and the search listener is attached.

### Pagination (`scripts/loadPokemon.js`)

`loadNextPokemonBatch` is called on every "Load more" click. It:

1. Reads the current detail cache (`pokedex_data` in `localStorage`).
2. Fetches a new batch from the API only if the cache does not already cover the next 20 entries.
3. Persists the merged result back to `localStorage`.
4. Renders the correct slice using `currentOffset`.

### Search (`scripts/search.js`)

- Input events are debounced (300 ms).
- The names cache is filtered client-side — no additional network request just to find matches.
- Detail data for matched Pokemon is either pulled from the cache or fetched in parallel.
- Clearing the search input restores the paginated default view.

### Detail Dialog (`scripts/dialog.js`)

- Clicking a card calls `openPokemonDialog`, which fetches the full PokéAPI detail endpoint.
- The dialog overlay locks body scrolling and shows artwork, types, physical info, and base stats.
- Arrow buttons call `navigateToAdjacentPokemon`, which removes the current dialog and opens a new one for the target index.
- Clicking the backdrop closes the dialog and restores scrolling.

### Templates (`scripts/template.js`)

All HTML is built via plain template-literal functions:

| Function | Output |
|---|---|
| `buildCardTemplate` | Card with number, sprite, and name |
| `buildDialogTemplate` | Full detail dialog with nav, stats, and types |
| `buildStatTemplate` | Single stat row (name + value) |
| `buildTypeTemplate` | Type badge `<span>` with CSS class |
| `buildNoResultsTemplate` | Empty-state message |

---

## Caching

| `localStorage` key | Contents |
|---|---|
| `pokedex_all_names` | Array of `{ name, id, url }` for all 1302 Pokemon |
| `pokedex_data` | Array of normalized card-data objects fetched so far |

To force a fresh fetch, clear `localStorage` in the browser's DevTools.

---

## Browser Support

Any modern browser with support for `fetch`, `async/await`, `localStorage`, and CSS Grid.
