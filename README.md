# Bath Weekend

A single-page editorial field guide for a weekend in Bath (17–19 April 2026). Interactive Leaflet map, day-by-day itinerary, prep notes, and a persistent packing checklist.

## Running it

No build step. Any of these will work:

```bash
# Python 3
python3 -m http.server 8000

# Node (if you have `npx`)
npx serve .

# Or just open index.html directly in a browser
open index.html
```

Then visit `http://localhost:8000`.

A local server is preferred over `file://` because some browsers get fussy about relative script/CSS paths and CORS for tile requests.

## Structure

```
bath-weekend/
├── index.html          Content only — every section hand-written, no templating
├── css/
│   └── styles.css      All styles. Design tokens defined as CSS vars at the top.
├── js/
│   └── app.js          Map init, stop rendering, packing checklist, nav scrollspy
└── data/
    └── stops.js        The itinerary — edit this to change stops, times, notes
```

## Editing

### Change a stop, add a stop, reorder

Edit `data/stops.js`. Each stop is a plain object:

```js
{
  day: 'sat',              // 'fri' | 'sat' | 'sun'
  n: 10,                   // marker number — should be unique
  time: '13:00',           // 24h HH:MM
  name: 'Solina Pasta',
  sub: 'Lunch, walk-ins only',  // short secondary line
  note: 'Arrive ~13:00 before it fills…',  // longer description
  lat: 51.3823323,
  lng: -2.3577141,
  link: 'https://...',     // or null
}
```

Render order within each day follows array order. `n` is what appears on the map marker — keep it unique.

### Change the design language

All tokens live at the top of `css/styles.css`:

```css
:root {
  --stone: #e8e1d4;
  --cream: #f5f0e6;
  --ink: #1a1612;
  --accent: #8b3a2e;
  /* … */
}
```

Swap the accent colour, change the fonts in `index.html` (`<link>` to Google Fonts) and in the `body { font-family }` rule, and the whole zine re-themes.

### Add a new section

1. Add a `<section class="spread" id="your-id">` in `index.html`
2. Add a matching `<a href="#your-id">` in the nav
3. The scrollspy picks it up automatically

### Change the map basemap

In `js/app.js`, swap the `L.tileLayer(…)` URL. Current base is CartoDB Positron (light, cream-friendly). Alternatives that work without an API key:

- `https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png` — classic OSM
- `https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png` — dark
- `https://tile.openstreetmap.fr/hot/{z}/{x}/{y}.png` — humanitarian/warmer

## External dependencies

All loaded from CDNs, no package manager:

- **Leaflet 1.9.4** — map library (JS + CSS)
- **Google Fonts** — Fraunces + JetBrains Mono
- **CartoDB Positron tiles** — map basemap

The Leaflet init is guarded — if the CDN fails, the map area shows a polite message and the rest of the page still works.

## State & persistence

The packing checklist saves to `localStorage` under the key `bath-pack`. Clear it from devtools → Application → Local Storage to reset. In private browsing (where localStorage is blocked), it falls back to in-memory state — ticks persist for the session only.

## Design notes

- **Aesthetic:** editorial travel zine. Fraunces (variable serif) paired with JetBrains Mono for meta/labels.
- **Palette:** Bath stone cream with a terracotta accent (`--accent: #8b3a2e`). Day colours distinguish Fri/Sat/Sun on the map.
- **Texture:** subtle SVG grain overlay (`body::before`) at 3.5% opacity.
- **Layout:** asymmetric grid with sticky day headers on desktop, collapses to a single column below 900px.
- **Motion:** staggered page-load reveal on the masthead; hover states on stops and nav. No scroll-triggered scripting beyond the IntersectionObserver scrollspy.
