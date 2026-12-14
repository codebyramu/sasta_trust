/* Sasta Trust Editorial Gallery Frames, Centerpiece Carousel & Interactive Floral Sketch
   Tuned cleanly for a real live Charitable Trust UI — fully customizable via Theme Panel. */
(function () {
  'use strict';

  var STORAGE_KEY = 'sasta-frame-fx-v4';

  var PRESETS = {
    trust_gold: {
      name: 'Creamy Ivory & Temple Gold',
      matColor: '#fcf9f2',
      borderColor: '#d9ceb6',
      filigreeColor: '#c59b49',
      captionBg: 'rgba(250, 246, 238, 0.96)',
    },
    mint_teal: {
      name: 'Cream & Sacred Bronze',
      matColor: '#faf6ee',
      borderColor: '#323e62',
      filigreeColor: '#c59b49',
      captionBg: 'rgba(250, 246, 238, 0.96)',
    },
    espresso_bronze: {
      name: 'Espresso & Creamy Gold',
      matColor: '#fcf9f2',
      borderColor: '#180203',
      filigreeColor: '#c59b49',
      captionBg: 'rgba(255, 253, 249, 0.96)',
    },
    minimal_white: {
      name: 'Bright White & Warm Border',
      matColor: '#ffffff',
      borderColor: '#e4dcc8',
      filigreeColor: '#b58b3c',
      captionBg: 'rgba(255, 255, 255, 0.96)',
    },
  };

  var DEFAULT_CONFIG = {
    preset: 'trust_gold',
    frameStyle: 'gallery_mat', // 'gallery_mat' | 'sacred_arch' | 'teal_trim' | 'none'
    scope: 'all',              // 'all' | 'carousels'
    matColor: PRESETS.trust_gold.matColor,
    borderColor: PRESETS.trust_gold.borderColor,
    filigreeColor: PRESETS.trust_gold.filigreeColor,
    matPadding: 12,            // 4..24 px
    frameRadius: 18,           // 0..32 px
    shadowDepth: 1,            // 0..1.6
    shimmer: false,
    autoplay: true,
    autoplayDelay: 4.5,        // 2..10 s
    sketchEnabled: true,
    sketchColor: '#9c8b70',
    sketchAccent: '#c59b49',
    sketchOpacity: 0.25,       // 0.08..0.65
    sketchSpinOnHover: true,
  };

  function loadConfig() {
    var out = Object.assign({}, DEFAULT_CONFIG);
    try {
      var raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (raw && typeof raw === 'object') {
        Object.keys(DEFAULT_CONFIG).forEach(function (k) {
          if (raw[k] !== undefined && raw[k] !== null) out[k] = raw[k];
        });
      }
    } catch (e) {}
    return out;
  }

  function saveConfig(cfg) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg)); } catch (e) {}
  }

  function mulberry(seed) {
    var a = seed | 0;
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

  function parseColor(c, fb) {
    if (!c) return fb;
    var s = String(c).trim();
    var m = /^#([0-9a-f]{3,8})$/i.exec(s);
    if (m) {
      var h = m[1];
      if (h.length === 3 || h.length === 4) h = h.split('').map(function (ch) { return ch + ch; }).join('');
      var n = parseInt(h.slice(0, 6), 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    if ((m = /^rgba?\(([^)]+)\)$/i.exec(s))) {
      var p = m[1].split(/[\s,/]+/).filter(Boolean).map(parseFloat);
      if (p.length >= 3) return [p[0], p[1], p[2]];
    }
    return fb;
  }
  function css(c, a) {
    if (a === undefined || a >= 1) return 'rgb(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ')';
    return 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + a + ')';
  }

  // ─── Sync CSS Custom Properties Across Page Frames ─────────────────────────
  function applyCssVars(cfg) {
    var root = document.documentElement;
    root.style.setProperty('--sfui-frame-mat', cfg.matColor || '#fcfaf4');
    root.style.setProperty('--sfui-frame-border', cfg.borderColor || '#0ca190');
    root.style.setProperty('--sfui-frame-filigree', cfg.filigreeColor || '#c59b49');
    root.style.setProperty('--sfui-frame-pad', clamp(Number(cfg.matPadding) || 12, 4, 24) + 'px');
    root.style.setProperty('--sfui-frame-radius', clamp(Number(cfg.frameRadius) || 18, 0, 32) + 'px');
    root.style.setProperty('--sfui-frame-shadow-op', String(clamp(Number(cfg.shadowDepth) || 1, 0, 1.6) * 0.16));
  }

  // ─── Framed Gallery Styling on #ANNADHANAMSEVA & Subpages ─────────────────
  var FRAME_CLASSES = ['sfui-frame-gallery_mat', 'sfui-frame-sacred_arch', 'sfui-frame-teal_trim', 'sfui-frame-none'];
  function applyImageFrames(cfg) {
    var cls = 'sfui-frame-' + (cfg.frameStyle || 'gallery_mat');
    document.querySelectorAll('.sfui-anna-card').forEach(function (card) {
      FRAME_CLASSES.forEach(function (c) { card.classList.remove(c); });
      card.classList.add(cls);
      card.classList.toggle('sfui-has-shimmer', !!cfg.shimmer && cfg.frameStyle !== 'none');
    });

    // Subpages: About portrait + Gallery grid + Initiative photos
    document.querySelectorAll('.sasta-sub-wrap img').forEach(function (img) {
      if (/qr\.png/i.test(img.getAttribute('src') || '')) return;
      var wrap = img.closest('.sfui-sub-frame-wrap');
      if (cfg.scope !== 'all' || cfg.frameStyle === 'none') {
        if (wrap) {
          FRAME_CLASSES.forEach(function (c) { wrap.classList.remove(c); });
          wrap.classList.remove('sfui-sub-active', 'sfui-has-shimmer');
        }
        return;
      }
      if (!wrap) {
        wrap = document.createElement('div');
        wrap.className = 'sfui-sub-frame-wrap';
        img.parentNode.insertBefore(wrap, img);
        wrap.appendChild(img);
      }
      FRAME_CLASSES.forEach(function (c) { wrap.classList.remove(c); });
      wrap.classList.add('sfui-sub-active', cls);
      wrap.classList.toggle('sfui-has-shimmer', !!cfg.shimmer);
    });
  }

  // ─── Glassmorphism Photo Lightbox (ONLY for #ANNADHANAMSEVA & Glimpse Sliders) ──
  var PHOTO_META = {
    'camp1.jpg': {
      tag: 'Azhudha River Camp · Kerala',
      desc: 'Hot, freshly cooked satvik Anna Prasadam served freely to Sabarimala walking yatris resting along the banks of the Azhudha River.',
      meta: ['Peak Season Kitchen', 'Free Pilgrim Meals Since 2012', 'Anakkallu, Koruthodu'],
    },
    'camp2.jpg': {
      tag: 'Morning Food & Seva',
      desc: 'Nourishing early-morning hot food, sambar, and warm traditional hospitality prepared by volunteer cooks before dawn for forest trekkers.',
      meta: ['Starts 05:00 AM Daily', 'Mandala & Makaravilakku', 'Satvik Preparation'],
    },
    'camp3.jpg': {
      tag: 'Sacred Annadhanam Kitchen',
      desc: 'Started in 2012 under Late Guru Swamy\'s sankalpam, Sasta Trust now prepares large-scale meals nourishing over 1,25,000 devotees.',
      meta: ['1,25,000+ Meals Served', 'Founded 2012 · Regd. 2024', 'PAN: ABTKS3009C'],
    },
    'pilgrims.jpg': {
      tag: 'Sabarimala Forest Trek Care',
      desc: 'Barefoot Ayyappa devotees traversing the steep Azhudha mountain corridor receive water, hot food, shade, and compassionate on-trail care.',
      meta: ['Traditional Trek Route', 'First-Aid & Hydration', 'All Yatris Welcome'],
    },
    'azhudha.jpg': {
      tag: 'Azhudha River Sanctuary & Water Seva',
      desc: 'Clean drinking water counters along the sacred river path to keep pilgrims hydrated and energized.',
      meta: ['Clean Drinking Water', 'Zero Cost Seva', 'Azhudha Trail Counters'],
    },
    'serving.jpg': {
      tag: 'Volunteer & Disciple Seva',
      desc: 'Dedicated trustees, disciples, and Hyderabad-Kerala volunteers serving walking pilgrims hand-in-hand with humility and joy.',
      meta: ['Community Volunteer Team', 'Hyderabad HQ & Kerala Camp', 'Helpline: +91 93916 72398'],
    },
    'temple.jpg': {
      tag: 'Heritage Shrine & Pooja Care',
      desc: 'Supporting deepam lighting, daily aradhana, evening Ayyappa bhajans, and upkeep of traditional shrines along the pilgrimage route.',
      meta: ['Mandala Pooja Seva', 'Evening Bhajans & Harathi', 'Heritage Preservation'],
    },
    'hero2.jpg': {
      tag: 'Devotee Meal Lines · Annadhanam',
      desc: 'Calm, organized seating accommodating hundreds of tired yatris per batch on banana leaves with freshly cooked prasadam.',
      meta: ['Batch Capacity 250+ Yatris', '100% Hygienic Seva', 'Open To Every Pilgrim'],
    },
    'hero3.jpg': {
      tag: 'Yatri Arrival & Resting Shelter',
      desc: 'Sheltered resting pavilions along Anakkallu protecting pilgrims from forest rains and chilly mountain nights.',
      meta: ['Pilgrim Resting Shelter', 'First-Aid Support', 'Azhudha Valley Camp'],
    },
    'wa1.jpg': {
      tag: 'Pre-Dawn Kitchen Preparation',
      desc: 'Early-hours sorting of fresh vegetables, provisions, and grains carried and sponsored by generous devotees and trust families.',
      meta: ['Volunteer Prep Brigade', 'Fresh Ingredients Daily', 'Sasta Trust Kitchen'],
    },
    'wa2.jpg': {
      tag: 'Azhudha Seva Brigade',
      desc: 'Committed devotees coordinating firewood cooking, clean drinking water supply, and dedicated camp operations during the pilgrimage season.',
      meta: ['Founded by Smt. S Jayalakshmi', 'Led by Guru Swamy\'s Disciples', 'Regd. No. 205/IV/2024'],
    },
    'wa3.jpg': {
      tag: 'Trek Route Care Stations',
      desc: 'Provision distribution and essential care stations assisting elderly and first-time Swami Ayyappa pilgrims across the trek.',
      meta: ['62-Day Annual Camp', 'Nov 15 – Jan 15 Peak Care', 'Direct UPI Supported'],
    },
  };

  function resolvePhotoMeta(src, fallbackTitle, fallbackTag) {
    var key = (src || '').split('/').pop().split('?')[0];
    var found = PHOTO_META[key];
    if (!found) {
      if (/morning-kitchen|community-kitchen|camp2/i.test(key)) found = PHOTO_META['camp2.jpg'];
      else if (/anna-prasadam-hall|annadhanam-hall|camp1/i.test(key)) found = PHOTO_META['camp1.jpg'];
      else if (/pilgrim-food-service|kitchen-care|wa1/i.test(key)) found = PHOTO_META['wa1.jpg'];
      else if (/sacred-river-trail|sabarimala-trail|pilgrims/i.test(key)) found = PHOTO_META['pilgrims.jpg'];
      else if (/azhudha-river-view|azhudha-sanctuary|azhudha/i.test(key)) found = PHOTO_META['azhudha.jpg'];
      else if (/hot-prasadam-serving|serving/i.test(key)) found = PHOTO_META['serving.jpg'];
      else if (/devotee-meal|devotee-fellowship|hero2/i.test(key)) found = PHOTO_META['hero2.jpg'];
      else if (/yatri-arrival|yatri-relief|hero3/i.test(key)) found = PHOTO_META['hero3.jpg'];
      else if (/heritage-temple|temple/i.test(key)) found = PHOTO_META['temple.jpg'];
      else if (/volunteer-cadre/i.test(key)) found = PHOTO_META['wa2.jpg'];
      else if (/camp-preparation/i.test(key)) found = PHOTO_META['wa3.jpg'];
      else found = {};
    }
    var inferredTitle = fallbackTitle;
    if (!inferredTitle && key) {
      inferredTitle = key.replace(/^\d+[-_]?/, '').replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); });
    }
    return {
      title: inferredTitle || 'Azhudha River Pilgrim Seva',
      tag: fallbackTag || found.tag || 'Sasta Trust (HYD) · Azhudha Seva',
      desc: found.desc || 'Dedicated to serving walking Sabarimala devotees with free Anna Prasadam, clean drinking water, and safe resting shelter since 2012.',
      meta: found.meta || ['100% Free Pilgrim Care', 'Regd. No. 205/IV/2024', 'Hyderabad & Kerala'],
    };
  }

  var glassModal = null;
  function ensureGlassModal() {
    if (glassModal) return glassModal;
    var ov = document.createElement('div');
    ov.id = 'sfui-glass-modal';
    ov.className = 'sfui-glass-modal';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.setAttribute('aria-hidden', 'true');
    ov.innerHTML =
      '<div class="sfui-gm-card">' +
      '  <button type="button" class="sfui-gm-close" aria-label="Close photo details">&times;</button>' +
      '  <div class="sfui-gm-media">' +
      '    <img class="sfui-gm-img" alt="" />' +
      '    <button type="button" class="sfui-gm-nav prev" aria-label="Previous image">&#10094;</button>' +
      '    <button type="button" class="sfui-gm-nav next" aria-label="Next image">&#10095;</button>' +
      '  </div>' +
      '  <div class="sfui-gm-info">' +
      '    <span class="sfui-gm-kicker"></span>' +
      '    <h3 class="sfui-gm-title"></h3>' +
      '    <p class="sfui-gm-desc"></p>' +
      '    <div class="sfui-gm-pills"></div>' +
      '    <div class="sfui-gm-actions">' +
      '      <a class="sfui-gm-btn-primary" href="/donate/">Support This Seva</a>' +
      '      <a class="sfui-gm-btn-secondary" href="/gallery/">Full Gallery</a>' +
      '    </div>' +
      '  </div>' +
      '</div>';
    document.body.appendChild(ov);

    var state = { list: [], idx: 0 };
    var imgEl = ov.querySelector('.sfui-gm-img');
    var kickEl = ov.querySelector('.sfui-gm-kicker');
    var titleEl = ov.querySelector('.sfui-gm-title');
    var descEl = ov.querySelector('.sfui-gm-desc');
    var pillsEl = ov.querySelector('.sfui-gm-pills');

    function renderModal() {
      if (!state.list.length) return;
      state.idx = ((state.idx % state.list.length) + state.list.length) % state.list.length;
      var item = state.list[state.idx];
      var info = resolvePhotoMeta(item.src, item.title, item.tag);
      imgEl.src = item.src;
      imgEl.alt = info.title;
      kickEl.textContent = info.tag;
      titleEl.textContent = info.title;
      descEl.textContent = info.desc;
      pillsEl.innerHTML = info.meta.map(function (m) {
        return '<span>' + m + '</span>';
      }).join('');
    }
    function closeModal() {
      ov.classList.remove('is-open');
      ov.setAttribute('aria-hidden', 'true');
      document.documentElement.classList.remove('sfui-gm-lock');
    }
    function openWith(list, idx) {
      if (document.documentElement.hasAttribute('data-editor')) return;
      state.list = list;
      state.idx = idx || 0;
      renderModal();
      ov.classList.add('is-open');
      ov.setAttribute('aria-hidden', 'false');
      document.documentElement.classList.add('sfui-gm-lock');
    }

    ov.querySelector('.sfui-gm-close').addEventListener('click', closeModal);
    ov.querySelector('.sfui-gm-nav.prev').addEventListener('click', function () {
      state.idx--; renderModal();
    });
    ov.querySelector('.sfui-gm-nav.next').addEventListener('click', function () {
      state.idx++; renderModal();
    });
    ov.addEventListener('click', function (e) {
      if (e.target === ov) closeModal();
    });
    window.addEventListener('keydown', function (e) {
      if (!ov.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeModal();
      else if (e.key === 'ArrowLeft') { state.idx--; renderModal(); }
      else if (e.key === 'ArrowRight') { state.idx++; renderModal(); }
    });

    glassModal = { open: openWith, close: closeModal };
    return glassModal;
  }

  function bindAnnaLightbox() {
    var strip = document.querySelector('.sfui-anna-strip');
    if (!strip || strip.dataset.sfuiModalBound) return;
    strip.dataset.sfuiModalBound = '1';
    var uniqueItems = [];
    strip.querySelectorAll('.sfui-anna-card').forEach(function (card) {
      if (card.getAttribute('aria-hidden') === 'true') return;
      var im = card.querySelector('img.sfui-anna-cur') || card.querySelector('img');
      if (!im) return;
      var idx = uniqueItems.length;
      uniqueItems.push({
        src: im.getAttribute('src'),
        title: card.getAttribute('data-caption') || im.getAttribute('alt') || 'Annadhanam Seva',
        tag: '#ANNADHANAMSEVA · AZHUDHA RIVER',
      });
      card.dataset.lbIdx = String(idx);
    });
    strip.__sfuiUniqueItems = uniqueItems;
    strip.querySelectorAll('.sfui-anna-card').forEach(function (card) {
      card.style.cursor = 'pointer';
      card.addEventListener('click', function () {
        var idx = Number(card.dataset.lbIdx);
        var im = card.querySelector('img.sfui-anna-cur') || card.querySelector('img');
        if (!Number.isFinite(idx)) {
          var src = im ? im.getAttribute('src') : '';
          idx = Math.max(0, uniqueItems.findIndex(function (x) { return x.src === src; }));
        }
        if (im && uniqueItems[idx]) uniqueItems[idx].src = im.getAttribute('src') || uniqueItems[idx].src;
        ensureGlassModal().open(uniqueItems, idx);
      });
    });
  }

  // ─── Professional Interactive Gallery Carousel for GLIMPSE OF OUR WORK ─────
  var glimpseCtrl = null;
  function mountGlimpseGallery(cfg) {
    var host = document.querySelector('.elementor-element-e1b237e .sfui-glimpse-viewport');
    if (!host) return;

    if (!host.__sfuiItems) {
      var list = [];
      host.querySelectorAll('.sfui-glimpse-slide').forEach(function (sl) {
        if (sl.getAttribute('aria-hidden') === 'true') return;
        var im = sl.querySelector('img');
        var a = sl.querySelector('a');
        if (!im) return;
        list.push({
          src: im.getAttribute('src'),
          caption: sl.getAttribute('data-caption') || 'Sasta Trust Seva',
          title: sl.getAttribute('data-caption') || 'Sasta Trust Seva',
          tag: 'GLIMPSE OF OUR WORK · SASTA TRUST',
          href: a ? a.getAttribute('href') : '/gallery/',
        });
      });
      host.__sfuiItems = list;
    }

    if (glimpseCtrl) {
      glimpseCtrl.updateCfg(cfg);
      return;
    }

    var items = host.__sfuiItems;
    if (!items || !items.length) return;

    var cur = 0;
    var hoverPaused = false;
    var activeCfg = cfg;
    var holdTimer = 0;
    var morphDoneTimer = 0;
    var mosaicRaf = 0;
    var morphControllers = [];

    if (Array.isArray(host.__sfuiMorphTimers)) {
      host.__sfuiMorphTimers.forEach(function (t) { clearInterval(t); clearTimeout(t); cancelAnimationFrame(t); });
    }
    host.__sfuiMorphTimers = [];

    function clearCycleTimers() {
      clearTimeout(holdTimer);
      clearTimeout(morphDoneTimer);
      cancelAnimationFrame(mosaicRaf);
      holdTimer = 0;
      morphDoneTimer = 0;
      mosaicRaf = 0;
    }

    host.classList.add('sfui-trust-gallery-host');
    host.innerHTML =
      '<div class="sfui-tg-stage" tabindex="0" aria-label="Trust Work Photo Gallery">' +
      '  <div class="sfui-tg-track"></div>' +
      '  <button type="button" class="sfui-fc-arrow prev" aria-label="Previous photo">&#10094;</button>' +
      '  <button type="button" class="sfui-fc-arrow next" aria-label="Next photo">&#10095;</button>' +
      '  <div class="sfui-tg-dots"></div>' +
      '</div>';

    var stage = host.querySelector('.sfui-tg-stage');
    var track = host.querySelector('.sfui-tg-track');
    var dotsEl = host.querySelector('.sfui-tg-dots');
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    items.forEach(function (it, idx) {
      var card = document.createElement('div');
      card.className = 'sfui-tg-card';
      card.dataset.index = String(idx);
      var imgs = (Array.isArray(it.images) && it.images.length) ? it.images : [it.src];
      var hasMorph = imgs.length > 1;
      card.innerHTML =
        '<div class="sfui-tg-frame">' +
        '  <div class="sfui-tg-img-box">' +
        '    <img class="sfui-tg-base" src="' + imgs[0] + '" alt="' + it.caption.replace(/"/g, '&quot;') + '" decoding="async" />' +
        (hasMorph ? '<canvas class="sfui-tg-mosaic-canvas" data-cols="16" data-rows="16" aria-hidden="true"></canvas>' : '') +
        '  </div>' +
        '  <div class="sfui-tg-cap"><span>' + it.caption + '</span></div>' +
        '</div>';
      if (hasMorph) {
        var preImgs = imgs.map(function (src) {
          var pre = new Image();
          pre.src = src;
          return pre;
        });
        var imgBox = card.querySelector('.sfui-tg-img-box');
        var baseImg = card.querySelector('.sfui-tg-base');
        var canvas = card.querySelector('.sfui-tg-mosaic-canvas');
        var ctx = canvas ? canvas.getContext('2d') : null;
        var bufCanvas = document.createElement('canvas');
        var bufCtx = bufCanvas.getContext('2d');
        var fIdx = 0;
        var pendingIdx = 0;
        var activeDraw = null;

        function buildBuffer(imgEl, bw, bh) {
          if (!bufCtx || !imgEl || !imgEl.naturalWidth || !imgEl.naturalHeight || !bw || !bh) return false;
          bufCanvas.width = bw;
          bufCanvas.height = bh;
          var iw = imgEl.naturalWidth;
          var ih = imgEl.naturalHeight;
          var sc = Math.max(bw / iw, bh / ih);
          var dw = iw * sc;
          var dh = ih * sc;
          var dx = (bw - dw) * 0.5;
          var dy = (bh - dh) * 0.5;
          bufCtx.clearRect(0, 0, bw, bh);
          bufCtx.drawImage(imgEl, dx, dy, dw, dh);
          return true;
        }

        morphControllers.push({
          startMorph: function () {
            pendingIdx = (fIdx + 1) % imgs.length;
            imgBox.classList.add('is-morphing');
            activeDraw = null;
            if (!ctx || !canvas || card.style.opacity === '0') return;
            var cw = imgBox.clientWidth || 300;
            var ch = imgBox.clientHeight || 260;
            var dpr = Math.min(2, window.devicePixelRatio || 1);
            var pw = Math.max(1, Math.round(cw * dpr));
            var ph = Math.max(1, Math.round(ch * dpr));
            if (canvas.width !== pw) canvas.width = pw;
            if (canvas.height !== ph) canvas.height = ph;
            var imgEl = preImgs[pendingIdx];
            if (imgEl && imgEl.complete && imgEl.naturalWidth > 0 && buildBuffer(imgEl, pw, ph)) {
              activeDraw = { w: pw, h: ph };
            }
          },
          drawProgress: function (raw) {
            if (!activeDraw || !ctx) return;
            var w = activeDraw.w;
            var h = activeDraw.h;
            var COLS = 16;
            var ROWS = 16;
            var cellW = w / COLS;
            var cellH = h / ROWS;
            ctx.clearRect(0, 0, w, h);
            for (var r = 0; r < ROWS; r++) {
              for (var c = 0; c < COLS; c++) {
                var diag = (r + c) / ((ROWS - 1) + (COLS - 1));
                var startT = diag * 0.56 + (((r + c) % 2) * 0.04);
                var p = Math.max(0, Math.min(1, (raw - startT) / 0.40));
                if (p <= 0) continue;
                var ease = 1 - Math.pow(1 - p, 3);
                var sx = c * cellW;
                var sy = r * cellH;
                if (p >= 0.999) {
                  ctx.globalAlpha = 1;
                  ctx.drawImage(bufCanvas, sx, sy, cellW, cellH, sx, sy, cellW + 0.7, cellH + 0.7);
                } else {
                  var scX = Math.max(0.08, ease);
                  var scY = 0.28 + 0.72 * ease;
                  var dw = cellW * scX;
                  var dh = cellH * scY;
                  var dx = sx + (cellW - dw) * 0.5;
                  var dy = sy + (cellH - dh) * 0.5;
                  ctx.globalAlpha = Math.min(1, p * 1.55);
                  ctx.drawImage(bufCanvas, sx, sy, cellW, cellH, dx, dy, dw, dh);
                  if (dw > 2 && dh > 2) {
                    ctx.strokeStyle = 'rgba(255,255,255,' + ((1 - p) * 0.65).toFixed(2) + ')';
                    ctx.lineWidth = Math.max(1, cellW * 0.06);
                    ctx.strokeRect(dx, dy, dw, dh);
                  }
                }
              }
            }
            ctx.globalAlpha = 1;
          },
          commitMorph: function () {
            if (!imgBox.classList.contains('is-morphing')) return;
            var nextSrc = imgs[pendingIdx];
            baseImg.src = nextSrc;
            it.src = nextSrc;
            fIdx = pendingIdx;
            activeDraw = null;
            if (ctx && canvas) ctx.clearRect(0, 0, canvas.width, canvas.height);
            imgBox.classList.remove('is-morphing');
          },
          resetImmediate: function () {
            if (!imgBox.classList.contains('is-morphing')) return;
            activeDraw = null;
            if (ctx && canvas) ctx.clearRect(0, 0, canvas.width, canvas.height);
            imgBox.classList.remove('is-morphing');
          }
        });
      }
      card.addEventListener('click', function () {
        if (idx === cur) {
          ensureGlassModal().open(items, idx);
        } else {
          goTo(idx);
        }
      });
      card.addEventListener('pointermove', function (e) {
        if (idx !== cur) return;
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / (r.width || 1);
        var py = (e.clientY - r.top) / (r.height || 1);
        card.style.setProperty('--rx', ((0.5 - py) * 7).toFixed(2) + 'deg');
        card.style.setProperty('--ry', ((px - 0.5) * 7).toFixed(2) + 'deg');
      });
      card.addEventListener('pointerleave', function () {
        card.style.removeProperty('--rx');
        card.style.removeProperty('--ry');
      });
      track.appendChild(card);

      var dot = document.createElement('button');
      dot.type = 'button';
      dot.setAttribute('aria-label', 'View photo ' + (idx + 1));
      dot.addEventListener('click', function () { goTo(idx); });
      dotsEl.appendChild(dot);
    });

    function layoutCards() {
      var cards = track.querySelectorAll('.sfui-tg-card');
      var dots = dotsEl.querySelectorAll('button');
      var n = items.length;
      var cls = 'sfui-frame-' + (activeCfg.frameStyle || 'gallery_mat');
      var w = stage.clientWidth || window.innerWidth || 1200;
      var s1 = w <= 640 ? Math.max(150, Math.round(w * 0.54)) : Math.min(375, Math.max(210, w * 0.34));
      var s2 = w <= 640 ? Math.max(280, Math.round(w * 0.96)) : Math.min(685, Math.max(380, w * 0.64));

      cards.forEach(function (card, i) {
        var diff = ((i - cur + n + Math.floor(n / 2)) % n) - Math.floor(n / 2);
        var abs = Math.abs(diff);
        FRAME_CLASSES.forEach(function (c) { card.classList.remove(c); });
        card.classList.add(cls);
        card.classList.toggle('sfui-has-shimmer', !!activeCfg.shimmer && activeCfg.frameStyle !== 'none');
        card.classList.toggle('is-center', diff === 0);
        card.classList.toggle('is-side', abs === 1 || abs === 2);

        if (abs > 2) {
          card.style.opacity = '0';
          card.style.pointerEvents = 'none';
          card.style.transform = 'translateX(' + (diff * 260) + 'px) scale(0.65)';
          card.style.zIndex = '1';
        } else {
          var spacing = abs === 1 ? s1 : (abs === 2 ? s2 : 0);
          var tx = diff === 0 ? 0 : (diff > 0 ? spacing : -spacing);
          var sc = diff === 0 ? 1 : (abs === 1 ? 0.84 : 0.7);
          var op = diff === 0 ? 1 : (abs === 1 ? 0.9 : 0.62);
          card.style.opacity = String(op);
          card.style.pointerEvents = 'auto';
          card.style.zIndex = String(10 - abs);
          card.style.setProperty('--tx', tx + 'px');
          card.style.setProperty('--sc', String(sc));
          card.style.transform = 'translateX(' + tx + 'px) scale(' + sc + ')';
        }
      });

      dots.forEach(function (d, i) { d.classList.toggle('is-active', i === cur); });
    }

    function goTo(idx) {
      clearCycleTimers();
      morphControllers.forEach(function (m) { m.resetImmediate(); });
      cur = ((idx % items.length) + items.length) % items.length;
      layoutCards();
      scheduleAuto();
    }

    function scheduleAuto(delayOverride) {
      clearCycleTimers();
      if (!activeCfg.autoplay || reduceMotion) return;
      var waitMs = typeof delayOverride === 'number' ? delayOverride : 3000;
      holdTimer = setTimeout(function () {
        if (hoverPaused || document.hidden) {
          scheduleAuto(600);
          return;
        }
        if (morphControllers.length) {
          morphControllers.forEach(function (m) { m.startMorph(); });
          var t0 = performance.now();
          var MOSAIC_MS = 1420;
          function tickMosaic(now) {
            var raw = Math.min(1, (now - t0) / MOSAIC_MS);
            morphControllers.forEach(function (m) { m.drawProgress(raw); });
            if (raw < 1) {
              mosaicRaf = requestAnimationFrame(tickMosaic);
              host.__sfuiMorphTimers.push(mosaicRaf);
            }
          }
          mosaicRaf = requestAnimationFrame(tickMosaic);
          host.__sfuiMorphTimers.push(mosaicRaf);
          morphDoneTimer = setTimeout(function () {
            cancelAnimationFrame(mosaicRaf);
            morphControllers.forEach(function (m) { m.commitMorph(); });
            cur = (cur + 1) % items.length;
            layoutCards();
            scheduleAuto(3000);
          }, 1500);
          host.__sfuiMorphTimers.push(morphDoneTimer);
        } else {
          cur = (cur + 1) % items.length;
          layoutCards();
          scheduleAuto(3000);
        }
      }, waitMs);
      host.__sfuiMorphTimers.push(holdTimer);
    }

    stage.querySelector('.sfui-fc-arrow.prev').addEventListener('click', function () { goTo(cur - 1); });
    stage.querySelector('.sfui-fc-arrow.next').addEventListener('click', function () { goTo(cur + 1); });
    stage.addEventListener('mouseenter', function () { hoverPaused = true; });
    stage.addEventListener('mouseleave', function () { hoverPaused = false; });
    stage.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(cur - 1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); goTo(cur + 1); }
    });

    // Drag / Swipe horizontally
    var dragX = null;
    stage.addEventListener('pointerdown', function (e) {
      if (e.target.closest('button')) return;
      dragX = e.clientX;
    });
    stage.addEventListener('pointerup', function (e) {
      if (dragX === null) return;
      var dx = e.clientX - dragX;
      dragX = null;
      if (Math.abs(dx) > 45) goTo(cur + (dx < 0 ? 1 : -1));
    });

    layoutCards();
    scheduleAuto();
    window.addEventListener('resize', layoutCards, { passive: true });

    glimpseCtrl = {
      updateCfg: function (nextCfg) {
        activeCfg = nextCfg;
        layoutCards();
        scheduleAuto();
      },
    };
  }

  // ─── Pure Code Botanical Dahlia Line-Art Sketch (Spins on Cursor Hover!) ──
  function drawDahliaBloom(ctx, cx, cy, R, seed, inkColor, accentColor, rotation) {
    var rnd = mulberry(seed);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rotation || 0);
    var rings = [
      { count: 16, rIn: R * 0.15, rOut: R * 1.00, w: 0.24, spin: 0.1 },
      { count: 15, rIn: R * 0.12, rOut: R * 0.84, w: 0.22, spin: 0.3 },
      { count: 14, rIn: R * 0.10, rOut: R * 0.68, w: 0.21, spin: 0.5 },
      { count: 12, rIn: R * 0.08, rOut: R * 0.52, w: 0.20, spin: 0.7 },
      { count: 10, rIn: R * 0.06, rOut: R * 0.36, w: 0.19, spin: 0.2 },
      { count: 8,  rIn: R * 0.03, rOut: R * 0.22, w: 0.18, spin: 0.6 },
    ];
    rings.forEach(function (ring, ri) {
      for (var i = 0; i < ring.count; i++) {
        var ang = ring.spin + (i / ring.count) * Math.PI * 2 + (rnd() - 0.5) * 0.07;
        var len = (ring.rOut - ring.rIn) * (0.94 + rnd() * 0.12);
        var pw = ring.rOut * ring.w;
        var ca = Math.cos(ang), sa = Math.sin(ang), px = -sa, py = ca;
        var bx = ca * ring.rIn, by = sa * ring.rIn;
        var tipX = bx + ca * len, tipY = by + sa * len;
        var midX = bx + ca * len * 0.52, midY = by + sa * len * 0.52;

        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.quadraticCurveTo(midX + px * pw, midY + py * pw, tipX, tipY);
        ctx.quadraticCurveTo(midX - px * pw, midY - py * pw, bx, by);
        ctx.strokeStyle = css(inkColor, 0.72 - ri * 0.05);
        ctx.lineWidth = Math.max(0.8, 1.45 - ri * 0.1);
        ctx.stroke();

        for (var v = -2; v <= 2; v++) {
          if (v === 0 && ri > 2) continue;
          var frac = v * 0.32;
          ctx.beginPath();
          ctx.moveTo(bx + px * pw * frac * 0.22, by + py * pw * frac * 0.22);
          ctx.quadraticCurveTo(
            midX + px * pw * frac * 0.85,
            midY + py * pw * frac * 0.85,
            bx + ca * len * (0.68 + (2 - Math.abs(v)) * 0.12),
            by + sa * len * (0.68 + (2 - Math.abs(v)) * 0.12)
          );
          ctx.strokeStyle = css(inkColor, v === 0 ? 0.52 : 0.28);
          ctx.lineWidth = v === 0 ? 0.9 : 0.55;
          ctx.stroke();
        }
      }
    });
    for (var s = 0; s < 18; s++) {
      var sa2 = (s / 18) * Math.PI * 2;
      var sr = R * (0.04 + rnd() * 0.09);
      ctx.beginPath();
      ctx.arc(Math.cos(sa2) * sr, Math.sin(sa2) * sr, 1.4, 0, Math.PI * 2);
      ctx.fillStyle = css(accentColor, 0.72);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawDahliaLeaves(ctx, bx, by, ang, len, wid, inkColor) {
    var ca = Math.cos(ang), sa = Math.sin(ang), px = -sa, py = ca;
    var tx = bx + ca * len, ty = by + sa * len;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.bezierCurveTo(bx + ca * len * 0.35 + px * wid, by + sa * len * 0.35 + py * wid, bx + ca * len * 0.72 + px * wid * 0.6, by + sa * len * 0.72 + py * wid * 0.6, tx, ty);
    ctx.bezierCurveTo(bx + ca * len * 0.72 - px * wid * 0.6, by + sa * len * 0.72 - py * wid * 0.6, bx + ca * len * 0.35 - px * wid, by + sa * len * 0.35 - py * wid, bx, by);
    ctx.strokeStyle = css(inkColor, 0.52);
    ctx.lineWidth = 1.25;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(bx, by); ctx.lineTo(tx, ty);
    for (var i = 1; i <= 6; i++) {
      var t = i / 7;
      var mx = bx + ca * len * t, my = by + sa * len * t;
      var vw = wid * Math.sin(t * Math.PI) * 0.78;
      ctx.moveTo(mx, my); ctx.lineTo(mx + ca * len * 0.1 + px * vw, my + sa * len * 0.1 + py * vw);
      ctx.moveTo(mx, my); ctx.lineTo(mx + ca * len * 0.1 - px * vw, my + sa * len * 0.1 - py * vw);
    }
    ctx.strokeStyle = css(inkColor, 0.32);
    ctx.lineWidth = 0.75;
    ctx.stroke();
  }

  var sketchState = {
    hovered: false,
    cursorX: -9999,
    cursorY: -9999,
    spinSpeed: 0,
    angles: [0, 0.4, 0.9, 1.3, 0.2, 0.7],
    raf: 0,
    lastTs: 0,
    cfg: DEFAULT_CONFIG,
  };

  function paintSketchFrame() {
    var cfg = sketchState.cfg;
    var sec = document.querySelector('.elementor-element-fcc4bce');
    if (!sec) return;
    var cvs = document.getElementById('sfui-sketch-canvas');
    if (!cfg.sketchEnabled) {
      if (cvs) cvs.remove();
      return;
    }
    if (!cvs) {
      cvs = document.createElement('canvas');
      cvs.id = 'sfui-sketch-canvas';
      cvs.className = 'sfui-sketch-canvas';
      cvs.setAttribute('aria-hidden', 'true');
      sec.insertBefore(cvs, sec.firstChild);
    }
    var W = sec.clientWidth || window.innerWidth || 1440;
    var H = sec.clientHeight || 820;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var needW = Math.round(W * dpr), needH = Math.round(H * dpr);
    if (cvs.width !== needW || cvs.height !== needH) {
      cvs.width = needW;
      cvs.height = needH;
    }
    var ctx = cvs.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.globalAlpha = clamp(Number(cfg.sketchOpacity) || 0.28, 0.06, 0.75);

    var ink = parseColor(cfg.sketchColor, [9, 130, 116]);
    var acc = parseColor(cfg.sketchAccent, [181, 93, 53]);
    var s = Math.max(0.75, Math.min(1.25, W / 1600));

    // Botanical leaves with gentle subtle sway matching hover speed
    drawDahliaLeaves(ctx, W * 0.08, H * 0.72, -2.5, 220 * s, 54 * s, ink);
    drawDahliaLeaves(ctx, W * 0.18, H * 0.25, -2.2, 200 * s, 48 * s, ink);
    drawDahliaLeaves(ctx, W * 0.90, H * 0.26, -0.5, 210 * s, 50 * s, ink);
    drawDahliaLeaves(ctx, W * 0.86, H * 0.78, 0.6, 230 * s, 56 * s, ink);
    drawDahliaLeaves(ctx, W * 0.48, H * 0.18, -1.55, 165 * s, 42 * s, ink);

    var blooms = [
      [W * 0.07, H * 0.42, 260 * s, 11, 1],
      [W * 0.17, H * 0.86, 220 * s, 23, -1],
      [W * 0.92, H * 0.56, 275 * s, 37, -1],
      [W * 0.81, H * 0.12, 210 * s, 49, 1],
      [W * 0.23, H * 0.08, 175 * s, 61, 1],
      [W * 0.50, H * 0.92, 185 * s, 73, -1],
    ];
    blooms.forEach(function (b, idx) {
      drawDahliaBloom(ctx, b[0], b[1], b[2], b[3], ink, acc, sketchState.angles[idx]);
    });
  }

  function stepSketchSpin(now) {
    sketchState.raf = 0;
    var dt = sketchState.lastTs ? Math.max(0.004, Math.min(0.05, (now - sketchState.lastTs) / 1000)) : 1 / 60;
    sketchState.lastTs = now;

    var wantSpin = !!(sketchState.hovered && sketchState.cfg.sketchSpinOnHover && sketchState.cfg.sketchEnabled);
    var target = wantSpin ? 1 : 0;
    sketchState.spinSpeed += (target - sketchState.spinSpeed) * Math.min(1, dt * 5);

    if (wantSpin || sketchState.spinSpeed > 0.004) {
      var dirs = [1, -1, -1, 1, 1, -1];
      for (var i = 0; i < sketchState.angles.length; i++) {
        // Gentle meditative botanical rotation (~0.26 rad/s) while cursor is on section
        sketchState.angles[i] += dirs[i] * 0.26 * sketchState.spinSpeed * dt;
      }
      paintSketchFrame();
      sketchState.raf = requestAnimationFrame(stepSketchSpin);
    } else {
      sketchState.spinSpeed = 0;
      sketchState.lastTs = 0;
    }
  }

  function wakeSketchSpin() {
    if (!sketchState.raf) {
      sketchState.lastTs = 0;
      sketchState.raf = requestAnimationFrame(stepSketchSpin);
    }
  }

  function bindWeNeedYouSketchHover() {
    var sec = document.querySelector('.elementor-element-fcc4bce');
    if (!sec || sec.dataset.sfuiSketchBound) return;
    sec.dataset.sfuiSketchBound = '1';
    var onEnter = function (e) {
      sketchState.hovered = true;
      if (e && e.clientX != null) {
        sketchState.cursorX = e.clientX;
        sketchState.cursorY = e.clientY;
      }
      wakeSketchSpin();
    };
    var onLeave = function () {
      sketchState.hovered = false;
    };
    sec.addEventListener('pointerenter', onEnter);
    sec.addEventListener('pointermove', onEnter);
    sec.addEventListener('mouseenter', onEnter);
    sec.addEventListener('mousemove', onEnter);
    sec.addEventListener('pointerleave', onLeave);
    sec.addEventListener('mouseleave', onLeave);
    window.addEventListener('pointermove', function (e) {
      var r = sec.getBoundingClientRect();
      var inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      if (inside) {
        sketchState.hovered = true;
        sketchState.cursorX = e.clientX;
        sketchState.cursorY = e.clientY;
        wakeSketchSpin();
      } else if (sketchState.hovered) {
        sketchState.hovered = false;
      }
    }, { passive: true });
  }

  var currentCfg = loadConfig();

  function applyAll(nextCfg) {
    currentCfg = Object.assign({}, DEFAULT_CONFIG, nextCfg || currentCfg);
    saveConfig(currentCfg);
    sketchState.cfg = currentCfg;
    applyCssVars(currentCfg);
    applyImageFrames(currentCfg);
    bindAnnaLightbox();
    mountGlimpseGallery(currentCfg);
    paintSketchFrame();
    bindWeNeedYouSketchHover();
  }

  window.__SASTA_FRAME_API__ = {
    PRESETS: PRESETS,
    DEFAULTS: DEFAULT_CONFIG,
    getConfig: function () { return Object.assign({}, currentCfg); },
    setConfig: function (patch) { applyAll(Object.assign({}, currentCfg, patch)); },
    applyPreset: function (id) {
      var p = PRESETS[id];
      if (!p) return;
      applyAll(Object.assign({}, currentCfg, {
        preset: id,
        matColor: p.matColor,
        borderColor: p.borderColor,
        filigreeColor: p.filigreeColor,
      }));
    },
    reset: function () { applyAll(Object.assign({}, DEFAULT_CONFIG)); },
  };

  window.addEventListener('sasta:frame-config', function (e) {
    if (e && e.detail) applyAll(e.detail);
  });

  function titleFromUrl(url) {
    var fname = (url || '').split('/').pop().split('?')[0];
    return fname.replace(/^\d+[-_]?/, '').replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); }) || 'Azhudha River Seva';
  }

  function natSortPaths(a, b) {
    return a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });
  }

  function normFolderPath(p) {
    var s = String(p || '').trim();
    if (!s) return '';
    try { s = decodeURIComponent(s); } catch (e) {}
    return s;
  }

  function parseDirImages(html, basePrefix) {
    if (!html || /@vite\/client|elementor-|data-sfui-block|wp-content|__sfuiHero/i.test(html)) return [];
    var out = [];
    var seen = {};
    var re = /<a\b[^>]*\bhref\s*=\s*["']([^"']+\.(?:jpe?g|png|webp|gif|avif))["']/gi;
    var m;
    while ((m = re.exec(html)) !== null) {
      var raw = m[1].split('?')[0].split('#')[0];
      if (raw.indexOf('/') !== -1 && raw.indexOf(basePrefix) !== 0 && raw.indexOf('./') !== 0) continue;
      var name = raw.split('/').pop();
      if (!name) continue;
      try { name = decodeURIComponent(name); } catch (e) {}
      var full = basePrefix + name.trim();
      if (!seen[full]) { seen[full] = true; out.push(full); }
    }
    return out.sort(natSortPaths);
  }

  var rootMediaPromise = null;
  function getRootMediaIndex() {
    if (!rootMediaPromise) {
      rootMediaPromise = fetch('/assets/media-manifest.json', { cache: 'no-store' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .catch(function () { return null; });
    }
    return rootMediaPromise;
  }

  function fetchFolderImages(folderName) {
    var prefix = '/public/' + folderName + '/';
    var manifestP = getRootMediaIndex()
      .then(function (d) {
        var entry = d && d.folders && d.folders[folderName];
        return (entry && Array.isArray(entry.files)) ? entry.files.map(normFolderPath).filter(Boolean) : [];
      })
      .catch(function () { return []; });
    var dirP = fetch(prefix, { cache: 'no-store' })
      .then(function (r) { if (!r.ok) return ''; var ct = r.headers.get('content-type') || ''; return ct.indexOf('text/html') !== -1 ? r.text() : ''; })
      .then(function (html) { return html ? parseDirImages(html, prefix) : []; })
      .catch(function () { return []; });
    return Promise.all([manifestP, dirP]).then(function (res) {
      var dirFiles = res[1];
      var manifestFiles = res[0];
      return (dirFiles && dirFiles.length) ? dirFiles : manifestFiles.slice().sort(natSortPaths);
    });
  }

  function ensureLiquidPourFilter(idx) {
    var svgNS = 'http://www.w3.org/2000/svg';
    var defsHost = document.getElementById('sfui-water-morph-defs');
    if (!defsHost) {
      defsHost = document.createElementNS(svgNS, 'svg');
      defsHost.setAttribute('id', 'sfui-water-morph-defs');
      defsHost.setAttribute('aria-hidden', 'true');
      defsHost.setAttribute('width', '0');
      defsHost.setAttribute('height', '0');
      defsHost.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none;';
      defsHost.appendChild(document.createElementNS(svgNS, 'defs'));
      document.body.appendChild(defsHost);
    }
    var defs = defsHost.querySelector('defs');
    var fid = 'sfui-liquid-pour-' + idx;
    var existing = document.getElementById(fid);
    if (existing) {
      return {
        id: fid,
        turb: existing.querySelector('feTurbulence'),
        disp: existing.querySelector('feDisplacementMap')
      };
    }
    var flt = document.createElementNS(svgNS, 'filter');
    flt.setAttribute('id', fid);
    flt.setAttribute('x', '-10%');
    flt.setAttribute('y', '-10%');
    flt.setAttribute('width', '120%');
    flt.setAttribute('height', '120%');
    flt.setAttribute('color-interpolation-filters', 'sRGB');

    // Low-frequency organic turbulence creates smooth, thick viscous lobes (no choppy ripples)
    var turb = document.createElementNS(svgNS, 'feTurbulence');
    turb.setAttribute('type', 'fractalNoise');
    turb.setAttribute('baseFrequency', '0.007 0.011');
    turb.setAttribute('numOctaves', '1');
    turb.setAttribute('seed', String((idx + 1) * 11));
    turb.setAttribute('result', 'viscousNoise');

    var disp = document.createElementNS(svgNS, 'feDisplacementMap');
    disp.setAttribute('in', 'SourceGraphic');
    disp.setAttribute('in2', 'viscousNoise');
    disp.setAttribute('scale', '0');
    disp.setAttribute('xChannelSelector', 'R');
    disp.setAttribute('yChannelSelector', 'G');

    flt.appendChild(turb);
    flt.appendChild(disp);
    defs.appendChild(flt);
    return { id: fid, turb: turb, disp: disp };
  }

  function mountPillarSlideshow(fig, files, staggerIdx) {
    if (!fig || !files || !files.length) return;
    var link = fig.querySelector('.sfui-pillar-stage') || fig.querySelector('a') || fig;
    var baseImg = fig.querySelector('img');
    if (!baseImg) return;

    var curIdx = 0;
    baseImg.src = files[0];
    baseImg.loading = 'eager';
    if (files.length < 2) return;

    // Preload remaining images in folder so transitions never flicker or show blank
    files.forEach(function (src) {
      var pre = new Image();
      pre.src = src;
    });

    if (fig.dataset.sfuiPillarTimer) {
      clearInterval(Number(fig.dataset.sfuiPillarTimer));
    }
    if (fig.dataset.sfuiPillarRaf) {
      cancelAnimationFrame(Number(fig.dataset.sfuiPillarRaf));
    }
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    link.classList.add('sfui-pillar-stage');
    var oldRipple = link.querySelector('.sfui-pillar-ripple');
    if (oldRipple) oldRipple.remove();

    var overlay = link.querySelector('.sfui-pillar-next');
    if (!overlay) {
      overlay = document.createElement('img');
      overlay.className = 'sfui-pillar-next';
      overlay.alt = '';
      overlay.setAttribute('aria-hidden', 'true');
      link.appendChild(overlay);
    }
    overlay.src = files[1 % files.length];

    var pour = ensureLiquidPourFilter(staggerIdx || 0);
    var morphing = false;
    var morphDuration = 2150;

    function resetStage() {
      baseImg.style.filter = '';
      baseImg.style.transform = '';
      overlay.style.opacity = '';
      overlay.style.filter = '';
      overlay.style.transform = '';
      overlay.style.clipPath = '';
      overlay.classList.remove('is-showing');
      pour.disp.setAttribute('scale', '0');
    }

    function runLiquidPour(nextIdx) {
      morphing = true;
      var startTime = 0;

      function frame(ts) {
        if (!startTime) startTime = ts;
        var t = Math.min(1, (ts - startTime) / morphDuration);

        // Thick slow viscous easing: slow heavy creep at start, smooth downward glide to settle
        var ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        var bell = Math.sin(Math.PI * t);

        // Low-frequency slow displacement gives thick pouring edge curvature
        var fx = (0.0065 + 0.0025 * Math.sin(t * Math.PI)).toFixed(4);
        var fy = (0.0095 + 0.003 * Math.cos(t * Math.PI)).toFixed(4);
        var scaleVal = (26 * bell).toFixed(2);
        pour.turb.setAttribute('baseFrequency', fx + ' ' + fy);
        pour.disp.setAttribute('scale', scaleVal);

        // Top-left -> bottom viscous pouring front:
        // Left side leads downward under gravity while spreading smoothly across top toward bottom-right
        var sweep = -18 + 158 * ease;
        var points = ['0% 0%', '100% 0%'];
        var steps = 10;
        for (var s = steps; s >= 0; s--) {
          var xr = s / steps; // 1.0 (right) -> 0.0 (left)
          var xp = (xr * 100).toFixed(1);
          // Slope tilts from bottom-left ahead to top-right trailing + thick smooth pour belly
          var diag = sweep + (1 - xr) * 32 - xr * 24;
          var dripLobe = 7 * Math.sin((1 - xr) * Math.PI * 1.4 + t * 2.2) * bell;
          var yp = Math.max(-10, Math.min(122, diag + dripLobe)).toFixed(1);
          points.push(xp + '% ' + yp + '%');
        }

        // Underlying previous photo stays crisp/calm, subtly yielding downward
        var baseBlur = (0.7 * bell).toFixed(2);
        baseImg.style.filter = 'blur(' + baseBlur + 'px) brightness(' + (1 - 0.07 * ease).toFixed(3) + ')';
        baseImg.style.transform = 'scale(' + (1 + 0.025 * ease).toFixed(4) + ')';

        // Incoming thick liquid pours smoothly down from top-left (-10px -> 0)
        overlay.style.opacity = Math.min(1, t * 4.5).toFixed(3);
        overlay.style.filter = 'url(#' + pour.id + ')';
        overlay.style.clipPath = 'polygon(' + points.join(', ') + ')';
        overlay.style.transform = 'translateY(' + (-10 * (1 - ease)).toFixed(2) + 'px) scale(' + (1.035 - 0.035 * ease).toFixed(4) + ')';

        if (t < 1) {
          fig.dataset.sfuiPillarRaf = String(requestAnimationFrame(frame));
        } else {
          baseImg.src = files[nextIdx];
          curIdx = nextIdx;
          resetStage();
          morphing = false;
        }
      }

      fig.dataset.sfuiPillarRaf = String(requestAnimationFrame(frame));
    }

    function step() {
      if (document.hidden || morphing) return;
      var nextIdx = (curIdx + 1) % files.length;
      var nextSrc = files[nextIdx];
      overlay.src = nextSrc;
      if (typeof overlay.decode === 'function') {
        overlay.decode().then(function () { runLiquidPour(nextIdx); }).catch(function () { runLiquidPour(nextIdx); });
      } else {
        runLiquidPour(nextIdx);
      }
    }

    setTimeout(function () {
      var id = setInterval(step, 4600);
      fig.dataset.sfuiPillarTimer = String(id);
    }, staggerIdx * 550);
  }

  function refreshDynamicFolders() {
    document.querySelectorAll('[data-sfui-folder]').forEach(function (fig, i) {
      var folder = fig.getAttribute('data-sfui-folder');
      if (!folder) return;
      fetchFolderImages(folder).then(function (files) {
        if (files && files.length) mountPillarSlideshow(fig, files, i);
      });
    });

    function cleanFrameTitle(name) {
      return String(name || '')
        .replace(/^\d+[-_]?/, '')
        .replace(/[-_](?:images?|imges|pics|photos)$/i, '')
        .replace(/[-_]+/g, ' ')
        .trim()
        .replace(/\b\w/g, function (c) { return c.toUpperCase(); }) || 'Azhudha River Seva';
    }

    function parseDirSubfolders(html, basePrefix) {
      if (!html || /@vite\/client|elementor-|data-sfui-block|wp-content|__sfuiHero/i.test(html)) return [];
      var out = [];
      var seen = {};
      var re = /<a\b[^>]*\bhref\s*=\s*["']([^"']+\/)["']/gi;
      var m;
      while ((m = re.exec(html)) !== null) {
        var raw = m[1].split('?')[0].split('#')[0];
        if (raw === '../' || raw === './' || raw === '/') continue;
        if (raw.indexOf(basePrefix) === 0) raw = raw.slice(basePrefix.length);
        raw = raw.replace(/^\.\//, '').replace(/\/+$/, '');
        if (!raw || raw.indexOf('/') !== -1) continue;
        try { raw = decodeURIComponent(raw); } catch (e) {}
        if (!seen[raw]) { seen[raw] = true; out.push(raw); }
      }
      return out.sort(natSortPaths);
    }

    function loadFolderFrames(parentFolder) {
      var prefix = '/public/' + parentFolder + '/';
      var manifestP = getRootMediaIndex()
        .then(function (d) { return (d && d.folders && d.folders[parentFolder]) ? d.folders[parentFolder] : null; })
        .catch(function () { return null; });
      var dirP = fetch(prefix, { cache: 'no-store' })
        .then(function (r) { if (!r.ok) return ''; var ct = r.headers.get('content-type') || ''; return ct.indexOf('text/html') !== -1 ? r.text() : ''; })
        .catch(function () { return ''; });
      return Promise.all([manifestP, dirP]).then(function (res) {
        var manifest = res[0];
        var html = res[1];
        var subNames = html ? parseDirSubfolders(html, prefix) : [];
        if (subNames.length) {
          return Promise.all(subNames.map(function (folderName) {
            return fetchFolderImages(parentFolder + '/' + folderName).then(function (files) {
              return files.length ? { folder: folderName, title: cleanFrameTitle(folderName), files: files } : null;
            });
          })).then(function (frames) {
            return frames.filter(Boolean);
          });
        }
        if (manifest && Array.isArray(manifest.frames) && manifest.frames.length) {
          return manifest.frames.map(function (fr) {
            var files = Array.isArray(fr.files) ? fr.files.map(normFolderPath).filter(Boolean) : [];
            return files.length ? { folder: fr.folder || '', title: fr.title || cleanFrameTitle(fr.folder), files: files } : null;
          }).filter(Boolean);
        }
        var fallbackFiles = (manifest && Array.isArray(manifest.files)) ? manifest.files.map(normFolderPath).filter(Boolean).sort(natSortPaths) : [];
        return fallbackFiles.map(function (src) { return { title: titleFromUrl(src), files: [src] }; });
      });
    }

    var strip = document.querySelector('.sfui-anna-strip');
    var track = strip ? strip.querySelector('.sfui-anna-marquee') : null;
    if (track) {
      if (Array.isArray(strip.__sfuiAnnaTimers)) {
        strip.__sfuiAnnaTimers.forEach(function (t) { clearInterval(t); clearTimeout(t); cancelAnimationFrame(t); });
      }
      strip.__sfuiAnnaTimers = [];
      loadFolderFrames('annadhanam_slider').then(function (frames) {
        if (!frames || !frames.length) return;
        var html = '';
        for (var pass = 0; pass < 2; pass++) {
          frames.forEach(function (fr, fi) {
            var cap = fr.title;
            var hiddenAttr = pass === 1 ? ' aria-hidden="true"' : '';
            var nextSrc = fr.files[1 % fr.files.length];
            html +=
              '<div class="sfui-anna-card" data-anna-idx="' + fi + '" data-caption="' + cap.replace(/"/g, '&quot;') + '"' + hiddenAttr + '>' +
              '  <div class="sfui-anna-imgwrap">' +
              '    <img class="sfui-anna-cur" src="' + fr.files[0] + '" alt="' + (pass === 0 ? cap.replace(/"/g, '&quot;') : '') + '" />' +
              (fr.files.length > 1
                ? '    <img class="sfui-anna-next" src="' + nextSrc + '" alt="" aria-hidden="true" />' +
                  '    <span class="sfui-anna-wipe-beam" aria-hidden="true"></span>'
                : '') +
              '  </div>' +
              '</div>';
          });
        }
        track.innerHTML = html;
        delete strip.dataset.sfuiModalBound;
        applyImageFrames(currentCfg);
        bindAnnaLightbox();

        var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (!reduceMotion) {
          var cursors = frames.map(function () { return 0; });
          frames.forEach(function (fr) {
            if (!fr.files || fr.files.length < 2) return;
            fr.files.forEach(function (src) { var pre = new Image(); pre.src = src; });
          });

          var SWEEP_MS = 3200;
          var WAVE_INTERVAL_MS = 6000;
          var waveBusy = false;

          function commitCardWipe(entry) {
            if (!entry || entry.done) return;
            entry.done = true;
            entry.wiping = false;
            entry.curImg.src = entry.nextSrc;
            entry.wrap.classList.remove('is-wiping');
            entry.wrap.style.removeProperty('--wipe');
            entry.wrap.style.removeProperty('--wipe-op');
            cursors[entry.fi] = entry.nextPos;
            if (strip.__sfuiUniqueItems && strip.__sfuiUniqueItems[entry.fi]) {
              strip.__sfuiUniqueItems[entry.fi].src = entry.nextSrc;
            }
            track.querySelectorAll('.sfui-anna-card[data-anna-idx="' + entry.fi + '"]').forEach(function (twin) {
              if (twin === entry.card) return;
              var tWrap = twin.querySelector('.sfui-anna-imgwrap');
              var tCur = twin.querySelector('.sfui-anna-cur');
              if (tCur && tWrap && !tWrap.classList.contains('is-wiping')) {
                tCur.src = entry.nextSrc;
              }
            });
          }

          function triggerLeftToRightWipeWave() {
            if (document.hidden || waveBusy) return;
            var sRect = strip.getBoundingClientRect();
            var vw = window.innerWidth || document.documentElement.clientWidth;
            var visLeft = Math.max(0, sRect.left);
            var visRight = Math.min(vw, sRect.right);
            if (visRight <= visLeft + 20) return;

            var entries = Array.prototype.slice.call(track.querySelectorAll('.sfui-anna-card'))
              .map(function (c) {
                var fi = Number(c.getAttribute('data-anna-idx'));
                var fr = frames[fi];
                var wrap = c.querySelector('.sfui-anna-imgwrap');
                var curImg = c.querySelector('.sfui-anna-cur');
                var nextImg = c.querySelector('.sfui-anna-next');
                if (!wrap || !curImg || !nextImg || !fr || !fr.files || fr.files.length < 2) return null;
                var r = wrap.getBoundingClientRect();
                if (r.right <= visLeft + 6 || r.left >= visRight - 6) return null;
                var nextPos = (cursors[fi] + 1) % fr.files.length;
                return {
                  card: c,
                  fi: fi,
                  wrap: wrap,
                  curImg: curImg,
                  nextImg: nextImg,
                  nextPos: nextPos,
                  nextSrc: fr.files[nextPos],
                  left0: r.left,
                  wiping: false,
                  done: false
                };
              })
              .filter(Boolean)
              .sort(function (a, b) { return a.left0 - b.left0; });

            if (!entries.length) return;
            waveBusy = true;

            var startX = Math.max(visLeft, entries[0].left0);
            var span = Math.max(240, visRight - startX);
            var pxPerMs = span / SWEEP_MS;
            var tPrev = performance.now();
            var scanX = startX;

            function step(now) {
              var dt = Math.min(48, Math.max(0, now - tPrev));
              tPrev = now;
              scanX += dt * pxPerMs;

              if (document.hidden) {
                entries.forEach(function (e) { commitCardWipe(e); });
                waveBusy = false;
                return;
              }

              var anyPendingOrActive = false;
              for (var i = 0; i < entries.length; i++) {
                var e = entries[i];
                if (e.done) continue;
                var r = e.wrap.getBoundingClientRect();
                if (r.width <= 0) { commitCardWipe(e); continue; }

                if (scanX >= r.right) {
                  if (e.wiping || scanX > r.left) commitCardWipe(e);
                  continue;
                }

                anyPendingOrActive = true;
                if (scanX >= r.left) {
                  if (!e.wiping) {
                    e.wiping = true;
                    e.nextImg.src = e.nextSrc;
                    e.wrap.classList.add('is-wiping');
                  }
                  var rawPct = Math.max(0, Math.min(100, ((scanX - r.left) / r.width) * 100));
                  var beamOp = rawPct < 10 ? rawPct / 10 : (rawPct > 90 ? Math.max(0, (100 - rawPct) / 10) : 1);
                  e.wrap.style.setProperty('--wipe', rawPct.toFixed(2) + '%');
                  e.wrap.style.setProperty('--wipe-op', beamOp.toFixed(3));
                  break;
                } else {
                  break;
                }
              }

              if (anyPendingOrActive && scanX < visRight + 520) {
                var rId = requestAnimationFrame(step);
                strip.__sfuiAnnaTimers.push(rId);
              } else {
                entries.forEach(function (e) { if (!e.done && scanX >= e.wrap.getBoundingClientRect().left) commitCardWipe(e); });
                waveBusy = false;
              }
            }

            var firstRaf = requestAnimationFrame(step);
            strip.__sfuiAnnaTimers.push(firstRaf);
          }

          var firstWaveId = setTimeout(triggerLeftToRightWipeWave, 1400);
          var waveIntervalId = setInterval(triggerLeftToRightWipeWave, WAVE_INTERVAL_MS);
          strip.__sfuiAnnaTimers.push(firstWaveId, waveIntervalId);
        }
      });
    }

    var glimpseHost = document.querySelector('.elementor-element-e1b237e .sfui-glimpse-viewport');
    if (glimpseHost) {
      loadFolderFrames('glimpse_gallery').then(function (frames) {
        if (!frames || !frames.length) return;
        glimpseHost.__sfuiItems = frames.map(function (fr) {
          return {
            src: fr.files[0],
            images: fr.files,
            caption: fr.title,
            title: fr.title,
            tag: 'GLIMPSE OF OUR WORK · SASTA TRUST',
            href: '/gallery/',
          };
        });
        if (glimpseCtrl) {
          var prevStage = glimpseHost.querySelector('.sfui-tg-stage');
          if (prevStage && prevStage.parentNode === glimpseHost) glimpseHost.innerHTML = '';
          glimpseCtrl = null;
        }
        mountGlimpseGallery(currentCfg);
      });
    }
  }

  function initStickyPeekHeader() {
    var hdr = document.querySelector('.elementor-element-fbfb579');
    if (!hdr || hdr.dataset.sfuiPeekInit) return;
    hdr.dataset.sfuiPeekInit = '1';
    var spacer = document.createElement('div');
    spacer.id = 'sfui-header-spacer';
    spacer.style.display = 'none';
    spacer.style.width = '100%';
    hdr.parentNode.insertBefore(spacer, hdr);

    function measureHeaderMetrics() {
      var hdrRect = hdr.getBoundingClientRect();
      var fullH = Math.round(hdrRect.height || hdr.offsetHeight || 66);
      hdr.dataset.sfuiFullH = String(fullH);
      document.documentElement.style.setProperty('--sfui-nav-peek-h', fullH + 'px');
    }

    function syncPeek() {
      var desktop = window.innerWidth >= 1025;
      var hero = document.querySelector('[data-sfui-block="hero-banner"]');
      var scrolled = false;
      if (hero) {
        var nextEl = hero.nextElementSibling;
        if (nextEl) {
          scrolled = nextEl.getBoundingClientRect().top <= 100;
        } else {
          scrolled = hero.getBoundingClientRect().bottom <= 90;
        }
      } else {
        scrolled = window.scrollY > 180;
      }
      if (desktop && scrolled) {
        if (!document.body.classList.contains('sfui-has-nav-peek')) {
          measureHeaderMetrics();
          spacer.style.height = (Number(hdr.dataset.sfuiFullH) || hdr.offsetHeight || 66) + 'px';
          spacer.style.display = 'block';
          document.body.classList.add('sfui-has-nav-peek');
        }
      } else {
        document.body.classList.remove('sfui-has-nav-peek');
        spacer.style.display = 'none';
        if (desktop) measureHeaderMetrics();
      }
    }
    window.addEventListener('scroll', syncPeek, { passive: true });
    window.addEventListener('resize', function () {
      if (!document.body.classList.contains('sfui-has-nav-peek')) measureHeaderMetrics();
      syncPeek();
    }, { passive: true });
    window.addEventListener('load', syncPeek);
    syncPeek();
  }

  function initInitiativesModal() {
    var openBtn = document.getElementById('sfui-open-initiatives-btn');
    var modal = document.getElementById('sfui-initiatives-modal');
    if (!openBtn || !modal || modal.dataset.sfuiBound) return;
    modal.dataset.sfuiBound = '1';
    var closeBtn = document.getElementById('sfui-close-initiatives-btn');
    var closeTimer = 0;

    function openModal() {
      clearTimeout(closeTimer);
      modal.hidden = false;
      document.documentElement.classList.add('sfui-gm-lock');
      requestAnimationFrame(function () {
        modal.classList.add('is-open');
      });
      if (closeBtn) closeBtn.focus();
    }

    function closeModal() {
      if (modal.hidden) return;
      modal.classList.remove('is-open');
      document.documentElement.classList.remove('sfui-gm-lock');
      var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      closeTimer = setTimeout(function () {
        modal.hidden = true;
      }, reduced ? 0 : 240);
      openBtn.focus();
    }

    openBtn.addEventListener('click', openModal);
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    modal.querySelectorAll('[data-close-init-modal]').forEach(function (el) {
      el.addEventListener('click', closeModal);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !modal.hidden) closeModal();
    });
  }

  function initHeroEventsPill() {
    var box = document.querySelector('.sfui-hero-events');
    var toggle = box ? box.querySelector('.sfui-hero-events__toggle') : null;
    if (!box || !toggle || box.dataset.sfuiBound) return;
    box.dataset.sfuiBound = '1';

    function setOpen(open) {
      box.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    }

    toggle.addEventListener('click', function () {
      setOpen(!box.classList.contains('is-open'));
    });

    document.addEventListener('click', function (e) {
      if (!box.contains(e.target)) setOpen(false);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setOpen(false);
    });
  }

  function initMobileMenuDrawer() {
    var nav = document.querySelector('.elementor-element-fbfb579 nav.ekit-wid-con');
    if (!nav || nav.dataset.sfuiDrawerInit) return;
    nav.dataset.sfuiDrawerInit = '1';

    var burger = nav.querySelector('.elementskit-menu-hamburger');
    var drawer = nav.querySelector('.elementskit-menu-offcanvas-elements');
    var overlay = nav.querySelector('.elementskit-menu-overlay');
    var closeBtn = nav.querySelector('.elementskit-menu-close');
    var hasNativeEkit = !!document.querySelector('script[src*="autoptimize_b33bd"], script[src*="autoptimize_5213d"], script[src*="autoptimize_1ca2e"]');

    function setDrawerOpen(open) {
      if (!drawer) return;
      drawer.classList.toggle('active', !!open);
      if (overlay) overlay.classList.toggle('active', !!open);
      if (burger) burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.documentElement.classList.toggle('sfui-gm-lock', !!open);
    }

    if (!hasNativeEkit) {
      if (burger) {
        burger.addEventListener('click', function (e) {
          e.preventDefault();
          setDrawerOpen(!drawer.classList.contains('active'));
        });
      }
      if (closeBtn) {
        closeBtn.addEventListener('click', function (e) {
          e.preventDefault();
          setDrawerOpen(false);
        });
      }
      if (overlay) {
        overlay.addEventListener('click', function () {
          setDrawerOpen(false);
        });
      }
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && drawer && drawer.classList.contains('active')) {
        setDrawerOpen(false);
      }
    });

    nav.querySelectorAll('.elementskit-dropdown-has').forEach(function (li) {
      var link = li.querySelector(':scope > a');
      var panel = li.querySelector(':scope > .elementskit-dropdown, :scope > ul');
      if (!link || !panel) return;
      link.addEventListener('click', function (e) {
        if (window.innerWidth > 1024) return;
        var hitArrow = e.target && e.target.closest && e.target.closest('.elementskit-submenu-indicator');
        var href = (link.getAttribute('href') || '').trim();
        var isOpen = panel.classList.contains('elementskit-dropdown-open');
        if (hitArrow || href === '#' || href === '' || !isOpen) {
          e.preventDefault();
          e.stopPropagation();
          var nextOpen = !isOpen;
          nav.querySelectorAll('.elementskit-dropdown.elementskit-dropdown-open').forEach(function (other) {
            if (other !== panel) other.classList.remove('elementskit-dropdown-open');
          });
          panel.classList.toggle('elementskit-dropdown-open', nextOpen);
          link.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
        }
      }, true);
    });
  }

  function boot() {
    applyAll(currentCfg);
    initMobileMenuDrawer();
    initStickyPeekHeader();
    initHeroEventsPill();
    initInitiativesModal();
    refreshDynamicFolders();
    var t = 0;
    window.addEventListener('resize', function () {
      clearTimeout(t);
      t = setTimeout(paintSketchFrame, 160);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

/* Gentle, one-time entrance motion across public pages. Content stays visible
   before animation, and visitors who prefer reduced motion see no effect. */
(function () {
  function initTrustMotion() {
    if (!window.IntersectionObserver || !Element.prototype.animate ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    var selectors = [
      '.visitor-services__head', '.visitor-services__facts',
      '.visitor-services__card', '.visitor-services__unit',
      '.elementor-element-df22e05 .elementor-column',
      '.elementor-element-c7e80b5 .elementor-element-5495055 .elementor-column',
      '.sfui-anna-header', '.sfui-circle-item',
      '.sfui-trustee-box',
      '.sasta-band-head', '.sasta-sub-wrap > *'
    ];
    var targets = document.querySelectorAll(selectors.join(','));
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        entry.target.animate([
          { opacity: 0.82, transform: 'translateY(14px)' },
          { opacity: 1, transform: 'translateY(0)' }
        ], {
          duration: 620,
          delay: Number(entry.target.dataset.trustMotionDelay || 0),
          easing: 'cubic-bezier(.22, 1, .36, 1)'
        });
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });

    targets.forEach(function (target, index) {
      target.dataset.trustMotionDelay = (index % 4) * 65;
      observer.observe(target);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTrustMotion);
  } else {
    initTrustMotion();
  }
})();
