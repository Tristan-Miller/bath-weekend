/**
 * Bath Weekend — app logic
 * ----------------------------------------------------------------------------
 * Depends on:
 *   - Leaflet (window.L)
 *   - window.STOPS, window.DAY_COLORS, window.DAY_NAMES from data/stops.js
 *
 * Responsibilities:
 *   1. Render each day's itinerary into its section
 *   2. Initialise the Leaflet map and drop numbered markers
 *   3. Wire up "click a stop → fly map to marker" interaction
 *   4. Persist packing checklist state to localStorage
 *   5. Highlight active section in sticky nav on scroll
 */

(function () {
  'use strict';

  const stops = window.STOPS || [];
  const dayColors = window.DAY_COLORS || {};
  const dayNames = window.DAY_NAMES || {};

  // --------------------------------------------------------------------------
  // 1. Render itinerary stops into each day section
  // --------------------------------------------------------------------------

  function renderStops(day, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const dayStops = stops.filter((s) => s.day === day);

    dayStops.forEach((stop) => {
      const el = document.createElement('div');
      el.className = 'stop';
      el.dataset.stopId = stop.n;

      const linkHtml = stop.link
        ? `<a href="${stop.link}" target="_blank" rel="noopener" class="stop-link">Directions</a>`
        : '<span></span>';

      el.innerHTML = `
        <div class="stop-time">${stop.time}</div>
        <div class="stop-body">
          <div class="stop-name">${stop.name}${stop.sub ? `<em>${stop.sub}</em>` : ''}</div>
          <div class="stop-note">${stop.note}</div>
        </div>
        ${linkHtml}
      `;

      el.addEventListener('click', (e) => {
        // Don't hijack direct clicks on the Directions link
        if (e.target.tagName === 'A') return;
        if (window.flyToStop) window.flyToStop(stop.n);
      });

      container.appendChild(el);
    });
  }

  renderStops('fri', 'stops-fri');
  renderStops('sat', 'stops-sat');
  renderStops('sun', 'stops-sun');

  // --------------------------------------------------------------------------
  // 2. Initialise the map
  // --------------------------------------------------------------------------

  const markers = {};

  if (typeof L === 'undefined') {
    // Graceful fallback if the Leaflet CDN fails to load
    const mapEl = document.getElementById('map');
    if (mapEl) {
      Object.assign(mapEl.style, {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
        padding: '2rem',
        textAlign: 'center',
      });
      mapEl.innerHTML = `
        <p style="font-family: Fraunces, serif; font-size: 1.1rem; color: var(--muted); max-width: 400px;">
          Map library couldn't load — check your connection. The itinerary below works without it.
        </p>
      `;
    }
    window.flyToStop = function () {};
  } else {
    const map = L.map('map', {
      zoomControl: true,
      scrollWheelZoom: false,
    }).setView([51.3835, -2.365], 14);

    // CartoDB Positron — cream/light base that matches the editorial theme
    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
      maxZoom: 19,
      subdomains: 'abcd',
    }).addTo(map);

    // Numbered markers, coloured by day
    stops.forEach((stop) => {
      const color = dayColors[stop.day] || '#333';

      const icon = L.divIcon({
        className: 'custom-marker-wrapper',
        html: `<div class="custom-marker" style="background:${color}; width:28px; height:28px;">${stop.n}</div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      });

      const marker = L.marker([stop.lat, stop.lng], { icon }).addTo(map);

      const popupHtml = `
        <span class="pop-time">${dayNames[stop.day]} · ${stop.time}</span>
        <strong>${stop.name}</strong>
        ${stop.sub ? `<em style="display:block; color:var(--muted); font-size:0.82rem; margin-bottom:0.4rem;">${stop.sub}</em>` : ''}
        <div class="pop-note">${stop.note}</div>
      `;
      marker.bindPopup(popupHtml, { maxWidth: 280, className: 'custom-popup' });

      markers[stop.n] = marker;
    });

    // Click a stop in the itinerary → fly the map there and open its popup
    window.flyToStop = function (n) {
      const m = markers[n];
      if (!m) return;

      document.getElementById('map-section').scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });

      setTimeout(() => {
        map.flyTo(m.getLatLng(), 16, { duration: 0.8 });
        setTimeout(() => m.openPopup(), 700);
      }, 400);

      // Active row highlight
      document.querySelectorAll('.stop').forEach((s) => s.classList.remove('active'));
      document.querySelector(`.stop[data-stop-id="${n}"]`)?.classList.add('active');
    };

    // Only enable scroll-zoom after the user clicks the map
    map.on('click', () => map.scrollWheelZoom.enable());
  }

  // --------------------------------------------------------------------------
  // 3. Packing checklist — persist to localStorage (with in-memory fallback)
  // --------------------------------------------------------------------------

  const packStore = (function () {
    const KEY = 'bath-pack';

    try {
      localStorage.setItem('__test__', '1');
      localStorage.removeItem('__test__');

      return {
        get(k) {
          try {
            return JSON.parse(localStorage.getItem(KEY) || '{}')[k];
          } catch (e) {
            return false;
          }
        },
        set(k, v) {
          try {
            const obj = JSON.parse(localStorage.getItem(KEY) || '{}');
            obj[k] = v;
            localStorage.setItem(KEY, JSON.stringify(obj));
          } catch (e) {
            // Storage quota exceeded or similar — fail silently
          }
        },
      };
    } catch (e) {
      // localStorage blocked (private browsing, etc.) — fall back to memory
      const mem = {};
      return {
        get: (k) => mem[k],
        set: (k, v) => {
          mem[k] = v;
        },
      };
    }
  })();

  document.querySelectorAll('.pack-list li').forEach((li, i) => {
    const group = li.parentElement.dataset.group;
    const key = `${group}-${i}`;

    if (packStore.get(key)) li.classList.add('checked');

    li.addEventListener('click', () => {
      li.classList.toggle('checked');
      packStore.set(key, li.classList.contains('checked'));
    });
  });

  // --------------------------------------------------------------------------
  // 4. Sticky nav — highlight the section currently in view
  // --------------------------------------------------------------------------

  const navLinks = document.querySelectorAll('.nav-inner a');
  const sections = Array.from(navLinks)
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = '#' + entry.target.id;
          navLinks.forEach((a) => {
            const match = a.getAttribute('href') === id;
            a.style.color = match ? 'var(--accent)' : '';
            a.style.borderBottomColor = match ? 'var(--accent)' : '';
          });
        }
      });
    },
    { rootMargin: '-40% 0px -50% 0px' }
  );

  sections.forEach((s) => io.observe(s));
})();
