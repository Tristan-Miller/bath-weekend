/**
 * Bath Weekend — app logic
 * ----------------------------------------------------------------------------
 * Depends on:
 *   - Leaflet (window.L)
 *   - window.STOPS, window.DAY_COLORS, window.DAY_NAMES, window.ATTENDEES,
 *     window.RUN_ROUTE, window.TRIP_START, window.TRIP_END, window.DAY_DATES
 *
 * Responsibilities:
 *   1. Render the party (attendees) grid
 *   2. Render each day's itinerary into its section
 *   3. Initialise the Leaflet map and drop numbered markers
 *   4. Map-filter chips: filter pins by day + toggle the run-route polyline
 *   5. Click a stop → fly map to marker + open popup
 *   6. Packing checklist with localStorage persistence
 *   7. Sticky-nav scrollspy
 *   8. Live countdown / "Day N in progress" status banner
 *   9. "Now" indicator — auto-highlights the currently-happening stop
 *  10. Deep-link support — #stop-7 opens that marker on load
 */

(function () {
  'use strict';

  const stops      = window.STOPS       || [];
  const dayColors  = window.DAY_COLORS  || {};
  const dayNames   = window.DAY_NAMES   || {};
  const dayDates   = window.DAY_DATES   || {};
  const attendees  = window.ATTENDEES   || [];
  const runRoute   = window.RUN_ROUTE   || [];
  const TRIP_START = window.TRIP_START;
  const TRIP_END   = window.TRIP_END;

  // --------------------------------------------------------------------------
  // 1. Render the party (attendees) grid
  // --------------------------------------------------------------------------

  function renderParty() {
    const grid = document.getElementById('party-grid');
    if (!grid) return;

    attendees.forEach((person) => {
      const el = document.createElement('div');
      el.className = 'person';
      el.dataset.personKey = person.key;

      const initials = person.name
        .split(/\s+/)
        .map((p) => p[0])
        .join('')
        .toUpperCase();

      const arrivesLabel =
        person.arrives === 'fri' ? 'Arrives Fri 14:44'
        : person.arrives === 'sat' ? 'Arrives Sat 09:57'
        : '';

      el.innerHTML = `
        <div class="person-avatar" style="background:${person.color};">${initials}</div>
        <div class="person-meta">
          <div class="person-name">${person.name}${person.role === 'Host' ? ' <em>host</em>' : ''}</div>
          <div class="person-arrives">${arrivesLabel}</div>
        </div>
      `;

      // Hover/tap: highlight stops this person is explicitly part of
      el.addEventListener('mouseenter', () => highlightPersonStops(person.key, true));
      el.addEventListener('mouseleave', () => highlightPersonStops(person.key, false));
      el.addEventListener('click', () => {
        document
          .querySelectorAll('.person')
          .forEach((p) => p.classList.toggle('selected', p === el));
        highlightPersonStops(person.key, true, /*sticky*/ true);
      });

      grid.appendChild(el);
    });
  }

  function highlightPersonStops(key, on, sticky = false) {
    document.querySelectorAll('.stop').forEach((el) => {
      el.classList.remove('person-highlight');
    });
    if (!on) return;
    stops.forEach((s) => {
      if (s.who && s.who.includes(key)) {
        const el = document.querySelector(`.stop[data-stop-id="${s.n}"]`);
        if (el) el.classList.add('person-highlight');
      }
    });
  }

  // --------------------------------------------------------------------------
  // 2. Render itinerary stops into each day section
  // --------------------------------------------------------------------------

  function renderStops(day, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const dayStops = stops.filter((s) => s.day === day);

    dayStops.forEach((stop) => {
      const el = document.createElement('div');
      el.className = 'stop';
      el.dataset.stopId = stop.n;
      el.dataset.stopDay = stop.day;
      el.dataset.stopTime = stop.time;
      el.id = `stop-${stop.n}`;

      const linkHtml = stop.link
        ? `<a href="${stop.link}" target="_blank" rel="noopener" class="stop-link">Directions</a>`
        : '<span></span>';

      // "Who's there" — only show if the stop has a specific subset
      let whoHtml = '';
      if (stop.who && stop.who.length) {
        const chips = stop.who
          .map((k) => {
            const p = attendees.find((a) => a.key === k);
            if (!p) return '';
            const initials = p.name.split(/\s+/).map((x) => x[0]).join('').toUpperCase();
            return `<span class="who-chip" title="${p.name}" style="background:${p.color};">${initials}</span>`;
          })
          .join('');
        whoHtml = `<div class="stop-who">${chips}</div>`;
      }

      el.innerHTML = `
        <div class="stop-time">${stop.time}</div>
        <div class="stop-body">
          <div class="stop-name">${stop.name}${stop.sub ? `<em>${stop.sub}</em>` : ''}</div>
          <div class="stop-note">${stop.note}</div>
          ${whoHtml}
        </div>
        ${linkHtml}
      `;

      el.addEventListener('click', (e) => {
        if (e.target.tagName === 'A') return;
        if (window.flyToStop) window.flyToStop(stop.n);
      });

      container.appendChild(el);
    });
  }

  renderParty();
  renderStops('fri', 'stops-fri');
  renderStops('sat', 'stops-sat');
  renderStops('sun', 'stops-sun');

  // --------------------------------------------------------------------------
  // 3. Initialise the map
  // --------------------------------------------------------------------------

  const markers = {};
  let runPolyline = null;
  let map = null;

  if (typeof L === 'undefined') {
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
    map = L.map('map', {
      zoomControl: true,
      scrollWheelZoom: false,
    }).setView([51.3835, -2.365], 14);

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
      marker.__day = stop.day;

      const popupHtml = `
        <span class="pop-time">${dayNames[stop.day]} · ${stop.time}</span>
        <strong>${stop.name}</strong>
        ${stop.sub ? `<em style="display:block; color:var(--muted); font-size:0.82rem; margin-bottom:0.4rem;">${stop.sub}</em>` : ''}
        <div class="pop-note">${stop.note}</div>
      `;
      marker.bindPopup(popupHtml, { maxWidth: 280, className: 'custom-popup' });

      markers[stop.n] = marker;
    });

    // ------------------------------------------------------------------------
    // 4. Map filters — day chips + run-route toggle
    // ------------------------------------------------------------------------

    const filterBar = document.getElementById('map-filters');
    if (filterBar) {
      filterBar.addEventListener('click', (e) => {
        const btn = e.target.closest('.filter-chip');
        if (!btn) return;

        // Toggle: run route overlay
        if (btn.dataset.toggle === 'route') {
          btn.classList.toggle('active');
          toggleRunRoute(btn.classList.contains('active'));
          return;
        }

        // Day filter chips are mutually exclusive
        filterBar
          .querySelectorAll('.filter-chip:not(.filter-route)')
          .forEach((c) => c.classList.remove('active'));
        btn.classList.add('active');
        applyDayFilter(btn.dataset.day);
      });
    }

    function applyDayFilter(day) {
      Object.values(markers).forEach((m) => {
        const keep = day === 'all' || m.__day === day;
        if (keep) {
          if (!map.hasLayer(m)) m.addTo(map);
        } else {
          if (map.hasLayer(m)) map.removeLayer(m);
        }
      });
      // Fit bounds to the visible set
      const visible = Object.values(markers).filter((m) => map.hasLayer(m));
      if (visible.length > 1) {
        const group = L.featureGroup(visible);
        map.fitBounds(group.getBounds().pad(0.15));
      }
    }

    function toggleRunRoute(on) {
      if (on && !runPolyline && runRoute.length) {
        runPolyline = L.polyline(runRoute, {
          color: dayColors.sun || '#4a6b5d',
          weight: 4,
          opacity: 0.85,
          dashArray: '2 8',
          lineCap: 'round',
          className: 'run-route-line',
        }).addTo(map);
        // Turnaround marker
        const turn = runRoute[runRoute.length - 1];
        runPolyline.__turn = L.circleMarker(turn, {
          radius: 6,
          color: dayColors.sun || '#4a6b5d',
          fillColor: '#fff',
          fillOpacity: 1,
          weight: 2,
        })
          .bindTooltip('Saltford turnaround', { permanent: false, direction: 'top' })
          .addTo(map);
      } else if (!on && runPolyline) {
        map.removeLayer(runPolyline);
        if (runPolyline.__turn) map.removeLayer(runPolyline.__turn);
        runPolyline = null;
      }
      if (on && runPolyline) {
        map.fitBounds(runPolyline.getBounds().pad(0.2));
      }
    }

    // ------------------------------------------------------------------------
    // 5. Click a stop → fly the map there and open its popup
    // ------------------------------------------------------------------------

    window.flyToStop = function (n) {
      const m = markers[n];
      if (!m) return;

      // Re-show the marker if a day filter had hidden it
      if (!map.hasLayer(m)) m.addTo(map);

      document.getElementById('map-section').scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });

      setTimeout(() => {
        map.flyTo(m.getLatLng(), 16, { duration: 0.8 });
        setTimeout(() => m.openPopup(), 700);
      }, 400);

      document.querySelectorAll('.stop').forEach((s) => s.classList.remove('active'));
      document.querySelector(`.stop[data-stop-id="${n}"]`)?.classList.add('active');

      // Update URL hash without scroll-jumping
      if (history.replaceState) history.replaceState(null, '', `#stop-${n}`);
    };

    map.on('click', () => map.scrollWheelZoom.enable());

    // ------------------------------------------------------------------------
    // 10. Deep-link: #stop-N opens that marker on load
    // ------------------------------------------------------------------------
    const hash = location.hash.match(/^#stop-(\d+)$/);
    if (hash) {
      setTimeout(() => window.flyToStop(parseInt(hash[1], 10)), 500);
    }
  }

  // --------------------------------------------------------------------------
  // 6. Packing checklist — persist to localStorage (with in-memory fallback)
  // --------------------------------------------------------------------------

  const packStore = (function () {
    const KEY = 'bath-pack';
    try {
      localStorage.setItem('__test__', '1');
      localStorage.removeItem('__test__');
      return {
        get(k) {
          try { return JSON.parse(localStorage.getItem(KEY) || '{}')[k]; }
          catch { return false; }
        },
        set(k, v) {
          try {
            const obj = JSON.parse(localStorage.getItem(KEY) || '{}');
            obj[k] = v;
            localStorage.setItem(KEY, JSON.stringify(obj));
          } catch {}
        },
      };
    } catch {
      const mem = {};
      return { get: (k) => mem[k], set: (k, v) => { mem[k] = v; } };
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
  // 7. Sticky nav — highlight the section currently in view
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

  // --------------------------------------------------------------------------
  // 8. Status banner — countdown / day-in-progress / trip complete
  // --------------------------------------------------------------------------

  (function statusBanner() {
    const banner = document.getElementById('status-banner');
    if (!banner || !TRIP_START || !TRIP_END) return;
    const textEl = banner.querySelector('.status-text');

    function pluralize(n, word) { return `${n} ${word}${n === 1 ? '' : 's'}`; }

    function render() {
      const now = new Date();
      const msToStart = TRIP_START - now;
      const msFromEnd = now - TRIP_END;

      let text = '';
      let cls = '';

      if (msToStart > 0) {
        // Before the trip
        const totalMin = Math.floor(msToStart / 60000);
        const days = Math.floor(totalMin / (60 * 24));
        const hours = Math.floor((totalMin % (60 * 24)) / 60);
        const mins = totalMin % 60;
        if (days >= 2) {
          text = `T-minus ${pluralize(days, 'day')} to Bath`;
        } else if (days >= 1) {
          text = `T-minus ${pluralize(days, 'day')}, ${pluralize(hours, 'hr')} to Bath`;
        } else if (hours >= 1) {
          text = `T-minus ${pluralize(hours, 'hr')}, ${pluralize(mins, 'min')} to Bath`;
        } else {
          text = `Bath in ${pluralize(Math.max(mins, 0), 'min')} — grab your bag`;
        }
        cls = 'status-pre';
      } else if (msFromEnd < 0) {
        // During the trip
        const today = new Date();
        const ymd = today.toISOString().slice(0, 10);
        let dayLabel = 'In Bath now';
        if (ymd === dayDates.fri) dayLabel = 'Day 1 — Friday in progress';
        else if (ymd === dayDates.sat) dayLabel = 'Day 2 — Saturday in progress';
        else if (ymd === dayDates.sun) dayLabel = 'Day 3 — Sunday in progress';
        text = dayLabel;
        cls = 'status-live';
      } else {
        // After the trip
        text = 'Trip complete · safe travels';
        cls = 'status-post';
      }

      textEl.textContent = text;
      banner.className = 'status-banner ' + cls;
      banner.hidden = false;
    }

    render();
    setInterval(render, 30 * 1000); // refresh every 30s
  })();

  // --------------------------------------------------------------------------
  // 9. "Now" indicator — highlight the currently-happening stop if in trip
  // --------------------------------------------------------------------------

  (function nowIndicator() {
    function findCurrentStop() {
      const now = new Date();
      const today = now.toISOString().slice(0, 10);
      const invDates = Object.entries(dayDates).reduce((a, [k, v]) => ((a[v] = k), a), {});
      const todayKey = invDates[today];
      if (!todayKey) return null;

      const todayStops = stops
        .filter((s) => s.day === todayKey)
        .map((s) => {
          const [h, m] = s.time.split(':').map(Number);
          const t = new Date(now);
          t.setHours(h, m, 0, 0);
          return { stop: s, time: t };
        })
        .sort((a, b) => a.time - b.time);

      // Current = latest stop whose time is <= now
      let current = null;
      for (const item of todayStops) {
        if (item.time <= now) current = item.stop;
      }
      return current;
    }

    function apply() {
      document.querySelectorAll('.stop.now').forEach((el) => el.classList.remove('now'));
      const s = findCurrentStop();
      if (!s) return;
      const el = document.querySelector(`.stop[data-stop-id="${s.n}"]`);
      if (el) el.classList.add('now');
    }

    apply();
    setInterval(apply, 60 * 1000);
  })();
})();
