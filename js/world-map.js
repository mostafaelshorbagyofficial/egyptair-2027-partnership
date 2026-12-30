/**
 * Bilingual Interactive World Flight Route Map — EgyptAir 2027 Network
 * Launches flight arcs from Cairo (CAI) to all 12 countries (13 international trips).
 * Powered by Natural Earth 1:110m vector geometry & Natural Earth 1 projection.
 */

class EgyptAirWorldMap {
  constructor(mapContainer, inspectorContainer, coords) {
    this.mapContainer = mapContainer;
    this.inspectorContainer = inspectorContainer;
    this.coords = coords;
    this.activeId = 'qatar';
    this.dict = null;
    this.trips = [];
  }

  static ISO_TO_DEST = {
    '634': 'qatar',
    '792': 'turkey',
    '840': 'usa',
    '512': 'oman',
    '682': 'saudi',
    '724': 'spain',
    '368': 'iraq',
    '826': 'england',
    '400': 'jordan',
    '268': 'georgia',
    '784': 'uae',
    '156': 'china'
  };

  project(lat, lon) {
    const geo = window.WORLD_GEO_DATA;
    const p = geo?.projection || { centerLon: 12, scale: 182, offsetX: 500, offsetY: 278 };
    const A0 = 0.870700, A1 = -0.131979, A2 = -0.013791, A3 = 0.003971, A4 = -0.001529;
    const B0 = 1.007226, B1 = 0.015085, B2 = -0.044475, B3 = 0.028874, B4 = -0.005916;

    let dLon = lon - p.centerLon;
    if (dLon > 180) dLon -= 360;
    if (dLon < -180) dLon += 360;

    const lam = (dLon * Math.PI) / 180;
    const phi = (lat * Math.PI) / 180;
    const phi2 = phi * phi;
    const phi4 = phi2 * phi2;

    const xRaw = lam * (A0 + phi2 * (A1 + phi2 * (A2 + phi4 * phi2 * (A3 + phi2 * A4))));
    const yRaw = phi * (B0 + phi2 * (B1 + phi2 * (B2 + phi2 * (B3 + phi2 * B4))));

    return {
      x: Math.round((p.offsetX + xRaw * p.scale) * 10) / 10,
      y: Math.round((p.offsetY - yRaw * p.scale) * 10) / 10
    };
  }

  setLocale(mapDict, tripsList) {
    this.dict = mapDict;
    this.trips = tripsList;
    this.render();
  }

  render() {
    if (!this.dict || !this.mapContainer || !this.inspectorContainer) return;
    const d = this.dict;
    const geo = window.WORLD_GEO_DATA;
    const cairo = this.project(this.coords.cairo.lat, this.coords.cairo.lon);

    const labelOffsets = {
      usa:     { dx: 0, dy: -13, anchor: 'middle' },
      england: { dx: -10, dy: -12, anchor: 'end' },
      spain:   { dx: -12, dy: 4, anchor: 'end' },
      turkey:  { dx: -10, dy: -12, anchor: 'end' },
      georgia: { dx: 10, dy: -12, anchor: 'start' },
      jordan:  { dx: -10, dy: 14, anchor: 'end' },
      iraq:    { dx: 10, dy: -4, anchor: 'start' },
      saudi:   { dx: -10, dy: 15, anchor: 'end' },
      qatar:   { dx: 0, dy: -13, anchor: 'middle' },
      uae:     { dx: 12, dy: 4, anchor: 'start' },
      oman:    { dx: 12, dy: 14, anchor: 'start' },
      china:   { dx: 0, dy: -13, anchor: 'middle' }
    };

    const countryPolygons = (geo?.countries || []).map((c) => {
      const mappedId = EgyptAirWorldMap.ISO_TO_DEST[String(c.id)] || null;
      const isEgypt = String(c.id) === '818';
      const isActive = mappedId && mappedId === this.activeId;
      let cls = 'map-land';
      if (isActive) cls = 'map-land map-land--active';
      else if (mappedId) cls = 'map-land map-land--target';
      else if (isEgypt) cls = 'map-land map-land--target';
      const interactiveAttr = mappedId ? `data-country="${mappedId}" style="cursor:pointer;"` : '';
      return `<path class="${cls}" d="${c.d}" ${interactiveAttr}/>`;
    }).join('');

    const arcs = d.countries.map((c) => {
      const coord = this.coords[c.id];
      const pt = this.project(coord.lat, coord.lon);
      const dist = Math.hypot(pt.x - cairo.x, pt.y - cairo.y);
      const lift = Math.min(72, Math.max(22, dist * 0.28));
      const mx = (cairo.x + pt.x) / 2;
      const my = Math.min(cairo.y, pt.y) - lift;
      const activeCls = c.id === this.activeId ? 'map-route-arc map-route-arc--active' : 'map-route-arc';
      return `<path class="${activeCls}" d="M${cairo.x},${cairo.y} Q${mx},${my} ${pt.x},${pt.y}" />`;
    }).join('');

    const pins = d.countries.map((c) => {
      const coord = this.coords[c.id];
      const pt = this.project(coord.lat, coord.lon);
      const isActive = c.id === this.activeId;
      const off = labelOffsets[c.id] || { dx: 0, dy: -12, anchor: 'middle' };
      return `
        <g class="map-pin-group ${isActive ? 'active' : ''}" data-country="${c.id}" tabindex="0" role="button" aria-label="${c.name}">
          <circle cx="${pt.x}" cy="${pt.y}" r="13" fill="transparent" pointer-events="all"></circle>
          <circle class="map-pin-pulse" cx="${pt.x}" cy="${pt.y}" r="${isActive ? 13 : 8.5}"></circle>
          <circle class="map-pin-dot" cx="${pt.x}" cy="${pt.y}" r="${isActive ? 5.2 : 3.8}"></circle>
          <text class="map-pin-label" x="${pt.x + off.dx}" y="${pt.y + off.dy}" text-anchor="${off.anchor}">${c.shortName || c.name}</text>
        </g>
      `;
    }).join('');

    this.mapContainer.innerHTML = `
      <svg class="world-map-svg" width="100%" viewBox="${geo?.viewBox || '0 0 1000 520'}" role="img" aria-label="${d.mapAria}">
        <path class="map-ocean" d="${geo?.outline || ''}"/>
        <path class="map-graticule" d="${geo?.graticule || ''}"/>
        <g class="map-countries">${countryPolygons}</g>
        <g class="map-arcs">${arcs}</g>
        <g class="map-hub">
          <circle cx="${cairo.x}" cy="${cairo.y}" r="10" fill="rgba(228,196,118,0.28)"></circle>
          <circle cx="${cairo.x}" cy="${cairo.y}" r="4.8" fill="#E4C476" stroke="#FFFFFF" stroke-width="1.6"></circle>
          <text class="map-hub-label" x="${cairo.x - 10}" y="${cairo.y + 15}" text-anchor="end">${d.hubLabel}</text>
        </g>
        <g class="map-pins">${pins}</g>
      </svg>
      <div class="map-legend">
        <div class="map-legend-items">
          <span><i class="legend-dot" style="background:#E4C476;"></i>${d.legendHub}</span>
          <span><i class="legend-dot" style="background:#54B4FF;"></i>${d.legendDest}</span>
        </div>
        <span>${d.legendHint}</span>
      </div>
    `;

    const bindSelect = (el) => {
      const select = () => {
        this.activeId = el.dataset.country;
        this.render();
      };
      el.addEventListener('click', select);
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          select();
        }
      });
    };

    this.mapContainer.querySelectorAll('.map-pin-group, .map-land--target, .map-land--active').forEach(bindSelect);

    const activeCountry = d.countries.find((x) => x.id === this.activeId) || d.countries[0];
    const relatedTrips = this.trips.filter((t) => t.countryId === activeCountry.id);
    const photo = window.EGYPTAIR_ASSETS?.countryPhotos?.[activeCountry.id] || '';

    this.inspectorContainer.innerHTML = `
      <div>
        <div class="country-pills">
          ${d.countries.map((item) => `
            <button type="button" class="country-pill ${item.id === this.activeId ? 'active' : ''}" data-country="${item.id}">
              ${item.shortName || item.name}
            </button>
          `).join('')}
        </div>

        ${photo ? `
          <div class="country-preview-photo js-lightbox-trigger" data-src="${photo}" data-caption="${activeCountry.name} — ${activeCountry.region}">
            <img src="${photo}" alt="${activeCountry.name}" loading="lazy">
          </div>
        ` : ''}

        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:8px;">
          <span class="trip-quarter-badge">${activeCountry.region}</span>
          <span style="font-size:0.78rem;color:var(--accent-gold-light);font-weight:700;">${activeCountry.routeCode}</span>
        </div>

        <h3 style="font-size:1.45rem;font-weight:700;margin-bottom:8px;">${activeCountry.name}</h3>
        <p style="font-size:0.88rem;color:var(--ink-secondary);margin-bottom:16px;">${activeCountry.summary}</p>

        <div style="border-top:1px solid var(--border-subtle);padding-top:14px;">
          <div style="font-size:0.78rem;font-weight:700;color:var(--accent-gold-light);margin-bottom:10px;">
            ${d.scheduledTripsLabel}
          </div>
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${relatedTrips.map((tr) => `
              <a href="#trip-card-${tr.id}" class="js-jump-trip" data-trip-id="${tr.id}" style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px;border-radius:10px;background:var(--surface-secondary);border:1px solid var(--border-subtle);">
                <div>
                  <div style="font-size:0.84rem;font-weight:700;color:var(--ink-primary);">${tr.badge} — ${tr.country}</div>
                  <div style="font-size:0.76rem;color:var(--accent-sky-light);">${tr.dates}</div>
                </div>
                <i class="fa-solid fa-arrow-up-right-from-square" style="font-size:0.76rem;color:var(--accent-gold-light);"></i>
              </a>
            `).join('')}
          </div>
        </div>
      </div>

      <div style="font-size:0.78rem;color:var(--ink-muted);border-top:1px solid var(--border-subtle);padding-top:12px;">
        ${d.campaignAngleLabel} <strong style="color:var(--ink-primary);">${activeCountry.angle}</strong>
      </div>
    `;

    this.inspectorContainer.querySelectorAll('.country-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.activeId = btn.dataset.country;
        this.render();
      });
    });

    this.inspectorContainer.querySelectorAll('.js-jump-trip').forEach((link) => {
      link.addEventListener('click', () => {
        window.dispatchEvent(new CustomEvent('egyptair:focus-trip', { detail: { id: Number(link.dataset.tripId) } }));
      });
    });
  }
}

window.EgyptAirWorldMap = EgyptAirWorldMap;
