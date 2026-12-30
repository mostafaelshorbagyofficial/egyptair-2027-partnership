/**
 * Bilingual State Controller, Section Hydrator, Filterable 13-Trip Gallery & Lightbox
 * EgyptAir × 2027 Travel Series — ProMedia
 */

(function () {
  let currentLang = 'ar';
  let activeFilter = 'all';
  let navController = null;
  let worldMap = null;
  let showreelPlayer = null;
  let k3abPlayer = null;

  const setText = (id, text) => {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  };

  function getDict() {
    return currentLang === 'en' ? window.I18N_EN : window.I18N_AR;
  }

  function bindLightbox() {
    const modal = document.getElementById('lightboxModal');
    const imgEl = document.getElementById('lightboxImg');
    const capEl = document.getElementById('lightboxCaption');
    const closeBtn = document.getElementById('lightboxClose');
    if (!modal || !imgEl) return;

    const close = () => modal.classList.remove('open');

    document.addEventListener('click', (e) => {
      const trigger = e.target.closest('.js-lightbox-trigger');
      if (!trigger) return;
      const src = trigger.dataset.src || trigger.querySelector('img')?.getAttribute('src');
      const cap = trigger.dataset.caption || trigger.querySelector('img')?.getAttribute('alt') || '';
      if (!src) return;
      imgEl.src = src;
      imgEl.alt = cap;
      if (capEl) capEl.textContent = cap;
      modal.classList.add('open');
    });

    closeBtn?.addEventListener('click', close);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) close();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') close();
    });
  }

  function renderTrips(dict) {
    const grid = document.getElementById('s04TripsGrid');
    const tabsWrap = document.getElementById('s04FilterTabs');
    if (!grid || !tabsWrap) return;

    tabsWrap.innerHTML = dict.sec04.filters.map((f) => `
      <button type="button" class="filter-tab-btn ${f.id === activeFilter ? 'active' : ''}" data-filter="${f.id}">
        ${f.label}
      </button>
    `).join('');

    tabsWrap.querySelectorAll('.filter-tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeFilter = btn.dataset.filter;
        renderTrips(getDict());
      });
    });

    const list = activeFilter === 'all'
      ? dict.sec04.trips
      : dict.sec04.trips.filter((t) => t.quarter === activeFilter);

    grid.innerHTML = list.map((tr) => {
      const photo = window.EGYPTAIR_ASSETS.tripPhotos[tr.id] || '';
      return `
        <article class="trip-card" id="trip-card-${tr.id}">
          <div class="trip-card-media js-lightbox-trigger" data-src="${photo}" data-caption="${tr.badge} — ${tr.country} (${tr.dates})">
            <img src="${photo}" alt="${tr.country}" loading="lazy">
            <div class="trip-card-badges">
              <span class="trip-num-badge">${tr.badge}</span>
              <span class="trip-quarter-badge">${tr.quarterLabel}</span>
            </div>
          </div>
          <div class="trip-card-body">
            <div class="trip-date-row">
              <i class="fa-regular fa-calendar"></i>
              <span>${tr.dates}</span>
            </div>
            <h3 class="trip-card-title">${tr.country}</h3>
            <p class="trip-card-concept">${tr.concept}</p>
            <div class="trip-card-footer">
              <span>${dict.sec04.footerLabel}</span>
              <span class="trip-route-code">${tr.routeCode}</span>
            </div>
          </div>
        </article>
      `;
    }).join('');
  }

  function hydrate() {
    const d = getDict();
    document.documentElement.lang = currentLang;
    document.documentElement.dir = currentLang === 'ar' ? 'rtl' : 'ltr';
    document.title = d.meta.title;

    setText('navBrandMarkText', d.meta.brandMark);

    // Language switcher buttons
    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.lang === currentLang);
    });

    // Section 01
    setText('s01Eyebrow', d.sec01.eyebrow);
    setText('s01PresentedBy', d.sec01.presentedBy);
    setText('s01PresentedProgram', d.sec01.presentedProgram);
    setText('s01PresentedFor', d.sec01.presentedFor);
    setText('s01Title', d.sec01.title);
    setText('s01Subtitle', d.sec01.subtitle);
    setText('s01BannerTag', d.sec01.bannerTag);
    setText('s01BannerCaption', d.sec01.bannerCaption);
    setText('s01CtaStart', d.sec01.ctaStart);
    setText('s01CtaSchedule', d.sec01.ctaSchedule);

    const kpiWrap = document.getElementById('s01Kpis');
    if (kpiWrap) {
      kpiWrap.innerHTML = d.sec01.kpis.map((k) => `
        <div class="hero-kpi-card">
          <span class="hero-kpi-num">${k.num}</span>
          <span class="hero-kpi-label">${k.label}</span>
        </div>
      `).join('');
    }

    if (!showreelPlayer) {
      const mount = document.getElementById('showreelPlayerMount');
      if (mount) {
        showreelPlayer = new window.CinemaVideoPlayer(
          mount,
          window.EGYPTAIR_ASSETS.showreel,
          d.player,
          d.sec01.showreelTitle,
          d.sec01.showreelBadge
        );
      }
    } else {
      showreelPlayer.setLocale(d.player, d.sec01.showreelTitle, d.sec01.showreelBadge);
    }

    if (!k3abPlayer) {
      const kMount = document.getElementById('k3abPlayerMount');
      if (kMount) {
        k3abPlayer = new window.CinemaVideoPlayer(
          kMount,
          window.EGYPTAIR_ASSETS.k3abPromo,
          d.player,
          d.secK3ab.playerTitle,
          d.secK3ab.playerBadge
        );
      }
    } else {
      k3abPlayer.setLocale(d.player, d.secK3ab.playerTitle, d.secK3ab.playerBadge);
    }

    // K3AB DAYR Section
    setText('sK3abKicker', d.secK3ab.kicker);
    setText('sK3abTitle', d.secK3ab.title);
    setText('sK3abTag', d.secK3ab.tag);
    setText('sK3abExtLink', d.secK3ab.extLink);
    setText('sK3abDesc', d.secK3ab.desc);
    setText('sK3abZozatTitle', d.secK3ab.zozatTitle);
    setText('sK3abZozatRole', d.secK3ab.zozatRole);
    setText('sK3abZozatBio', d.secK3ab.zozatBio);
    setText('sK3abMazenLabel', d.secK3ab.mazenLabel);
    setText('sK3abMoazLabel', d.secK3ab.moazLabel);
    setText('sK3abElhaganTitle', d.secK3ab.elhaganTitle);
    setText('sK3abElhaganRole', d.secK3ab.elhaganRole);
    setText('sK3abElhaganBio', d.secK3ab.elhaganBio);
    setText('sK3abElhaganLabel', d.secK3ab.elhaganLabel);
    setText('sK3abZozatIg', d.secK3ab.igLabel);
    setText('sK3abZozatFb', d.secK3ab.fbLabel);
    setText('sK3abElhaganIg', d.secK3ab.igLabel);
    setText('sK3abElhaganFb', d.secK3ab.fbLabel);
    setText('sK3abReelsTitle', d.secK3ab.reelsTitle);

    const k3abStatsEl = document.getElementById('sK3abStats');
    if (k3abStatsEl) {
      k3abStatsEl.innerHTML = d.secK3ab.stats.map((st) => `
        <div class="k3ab-stat-box">
          <strong>${st.value}</strong>
          <span>${st.label}</span>
        </div>
      `).join('');
    }

    const k3abReelsEl = document.getElementById('sK3abReels');
    if (k3abReelsEl) {
      k3abReelsEl.innerHTML = window.EGYPTAIR_ASSETS.k3abReels.map((r, i) => {
        const meta = d.secK3ab.reels[i] || { season: '', title: '' };
        return `
          <a href="${r.url}" target="_blank" rel="noopener noreferrer" class="reel-card">
            <img src="${r.img}" alt="${meta.title}" loading="lazy">
            <div class="reel-card-overlay">
              <span class="reel-badge"><i class="fa-brands fa-instagram" style="margin-inline-end:4px;"></i>${d.secK3ab.reelBadge}</span>
              <div class="reel-meta">
                <strong>${meta.title}</strong>
                <span>${meta.season}</span>
              </div>
            </div>
          </a>
        `;
      }).join('');
    }

    // Section 02
    setText('s02Kicker', d.sec02.kicker);
    setText('s02Title', d.sec02.title);
    setText('s02Lead1', d.sec02.lead1);
    setText('s02Lead2', d.sec02.lead2);

    const s02Pillars = document.getElementById('s02Pillars');
    if (s02Pillars) {
      s02Pillars.innerHTML = d.sec02.pillars.map((p) => `
        <div class="exec-card">
          <div class="exec-card-icon"><i class="${p.icon}"></i></div>
          <h3>${p.title}</h3>
          <p>${p.desc}</p>
        </div>
      `).join('');
    }

    const s02Photos = document.getElementById('s02PhotoStrip');
    if (s02Photos) {
      s02Photos.innerHTML = d.sec02.photos.map((ph) => `
        <figure class="editorial-photo-card js-lightbox-trigger" data-src="${ph.src}" data-caption="${ph.caption}">
          <img src="${ph.src}" alt="${ph.caption}" loading="lazy">
          <figcaption class="editorial-photo-caption">${ph.caption}</figcaption>
        </figure>
      `).join('');
    }

    // Section 03 (World Map)
    setText('s03Kicker', d.sec03.kicker);
    setText('s03Title', d.sec03.title);
    setText('s03Lead', d.sec03.lead);
    if (worldMap) {
      worldMap.setLocale(d.sec03, d.sec04.trips);
    }

    // Section 04 (13 Trips Schedule)
    setText('s04Kicker', d.sec04.kicker);
    setText('s04Title', d.sec04.title);
    setText('s04Lead', d.sec04.lead);
    renderTrips(d);

    // Section 05 (Deliverables)
    setText('s05Kicker', d.sec05.kicker);
    setText('s05Title', d.sec05.title);
    setText('s05Lead', d.sec05.lead);
    setText('s05FlowTitle', d.sec05.flowTitle);

    const s05Grid = document.getElementById('s05Deliverables');
    if (s05Grid) {
      s05Grid.innerHTML = d.sec05.deliverables.map((item) => `
        <div class="exec-card">
          <div class="exec-card-icon exec-card-icon--sky"><i class="${item.icon}"></i></div>
          <h3>${item.title}</h3>
          <p>${item.desc}</p>
        </div>
      `).join('');
    }

    const s05Flow = document.getElementById('s05CampaignFlow');
    if (s05Flow) {
      s05Flow.innerHTML = d.sec05.flowSteps.map((st) => `
        <div class="flow-step">
          <span class="flow-step-num">${st.num}</span>
          <h4>${st.title}</h4>
          <p>${st.desc}</p>
        </div>
      `).join('');
    }

    // Section 06 (Creative Vision)
    setText('s06Kicker', d.sec06.kicker);
    setText('s06Title', d.sec06.title);
    setText('s06Lead1', d.sec06.lead1);
    setText('s06Lead2', d.sec06.lead2);
    setText('s06PortfolioLabel', d.sec06.portfolioLabel);

    const s06Points = document.getElementById('s06Points');
    if (s06Points) {
      s06Points.innerHTML = d.sec06.points.map((pt) => `
        <div class="exec-card">
          <div class="exec-card-icon"><i class="${pt.icon}"></i></div>
          <h3>${pt.title}</h3>
          <p>${pt.desc}</p>
        </div>
      `).join('');
    }

    const s06Mosaic = document.getElementById('s06PortfolioMosaic');
    if (s06Mosaic) {
      s06Mosaic.innerHTML = window.EGYPTAIR_ASSETS.portfolio.map((src, i) => `
        <div class="portfolio-mosaic-item js-lightbox-trigger" data-src="${src}" data-caption="${d.sec06.portfolioLabel} #${i + 1}">
          <img src="${src}" alt="${d.sec06.portfolioLabel}" loading="lazy">
        </div>
      `).join('');
    }

    // Section 07 (Sponsorship)
    setText('s07Kicker', d.sec07.kicker);
    setText('s07Title', d.sec07.title);
    setText('s07Lead', d.sec07.lead);
    setText('s07VisualTitle', d.sec07.visualTitle);
    setText('s07VisualSub', d.sec07.visualSub);
    setText('s07Note', d.sec07.note);

    const s07Tiers = document.getElementById('s07Tiers');
    if (s07Tiers) {
      s07Tiers.innerHTML = d.sec07.tiers.map((t) => `
        <div class="ticket-tier-card">
          <div class="ticket-count-badge ${t.badgeClass}">${t.count}</div>
          <div>
            <h3 style="font-size:1.12rem;margin-bottom:6px;">${t.title}</h3>
            <p style="font-size:0.88rem;color:var(--ink-secondary);">${t.desc}</p>
          </div>
        </div>
      `).join('');
    }

    // Section 08 (Marketing Value)
    setText('s08Kicker', d.sec08.kicker);
    setText('s08Title', d.sec08.title);
    setText('s08Lead', d.sec08.lead);
    setText('s08TimelineTitle', d.sec08.timelineTitle);

    const s08Values = document.getElementById('s08Values');
    if (s08Values) {
      s08Values.innerHTML = d.sec08.values.map((v) => `
        <div class="exec-card">
          <div class="exec-card-icon"><i class="${v.icon}"></i></div>
          <h3>${v.title}</h3>
          <p>${v.desc}</p>
        </div>
      `).join('');
    }

    const s08Months = document.getElementById('s08Months');
    if (s08Months) {
      s08Months.innerHTML = d.sec08.months.map((m) => `
        <div class="month-cell ${m.active ? 'active' : ''}">
          <strong>${m.name}</strong>
          <span>${m.tag}</span>
        </div>
      `).join('');
    }

    // Section 09 (ProMedia Production)
    setText('s09Kicker', d.sec09.kicker);
    setText('s09Title', d.sec09.title);
    setText('s09Lead', d.sec09.lead);

    const s09Cards = document.getElementById('s09PhotoStrip');
    if (s09Cards) {
      s09Cards.innerHTML = d.sec09.cards.map((c) => `
        <figure class="editorial-photo-card js-lightbox-trigger" data-src="${c.src}" data-caption="${c.caption}">
          <img src="${c.src}" alt="${c.caption}" loading="lazy">
          <figcaption class="editorial-photo-caption">${c.caption}</figcaption>
        </figure>
      `).join('');
    }

    // Section 10 (Closing)
    setText('s10Kicker', d.sec10.kicker);
    setText('s10Title', d.sec10.title);
    setText('s10Tagline', d.sec10.tagline);
    setText('s10ClosingText', d.sec10.closingText);
    setText('s10BackTop', d.sec10.backTop);
    setText('s10FooterNote', d.sec10.footerNote);

    const s10Stats = document.getElementById('s10Stats');
    if (s10Stats) {
      s10Stats.innerHTML = d.sec10.stats.map((s) => `
        <div class="closing-stat-pill">
          <strong>${s.num}</strong>
          <span>${s.label}</span>
        </div>
      `).join('');
    }

    // Navigation
    navController?.setLocale(d.nav);
  }

  document.addEventListener('DOMContentLoaded', () => {
    navController = new window.PresentationNavigation();

    const mapCanvas = document.getElementById('worldMapCanvas');
    const mapInspector = document.getElementById('worldMapInspector');
    if (mapCanvas && mapInspector && window.EgyptAirWorldMap) {
      worldMap = new window.EgyptAirWorldMap(mapCanvas, mapInspector, window.EGYPTAIR_ASSETS.coords);
    }

    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextLang = btn.dataset.lang;
        if (nextLang && nextLang !== currentLang) {
          currentLang = nextLang;
          hydrate();
        }
      });
    });

    window.addEventListener('egyptair:focus-trip', (e) => {
      const tripId = e.detail?.id;
      if (!tripId) return;
      if (activeFilter !== 'all') {
        activeFilter = 'all';
        renderTrips(getDict());
      }
      setTimeout(() => {
        const card = document.getElementById(`trip-card-${tripId}`);
        if (card) {
          card.scrollIntoView({ behavior: 'smooth', block: 'center' });
          card.classList.add('highlight-pulse');
          setTimeout(() => card.classList.remove('highlight-pulse'), 2400);
        }
      }, 80);
    });

    bindLightbox();
    hydrate();
  });
})();
