/* Sasta Trust Supabase Live Client, Receipt Canvas Generator, Events, Gallery & Admin Portals */
(function () {
  'use strict';

  var SUPABASE_URL = 'https://egpiwfnmugbajiqmoesj.supabase.co';
  var SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVncGl3Zm5tdWdiYWppcW1vZXNqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQyNTQ3OTIsImV4cCI6MjA4OTgzMDc5Mn0.LzUmsOiY44ulNH58dkdh4JIsZHgk7MvuEmxuziU5uA8';

  var clientPromise = null;
  function getClient() {
    if (clientPromise) return clientPromise;
    clientPromise = new Promise(function (resolve, reject) {
      function boot() {
        try {
          resolve(window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY));
        } catch (err) {
          reject(err);
        }
      }
      if (window.supabase && window.supabase.createClient) {
        boot();
        return;
      }
      var s = document.createElement('script');
      s.src = '/vendor/supabase.js';
      s.async = true;
      s.onload = boot;
      s.onerror = function () { reject(new Error('Could not load Supabase client SDK.')); };
      document.head.appendChild(s);
    });
    return clientPromise;
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function localDate() {
    var d = new Date();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + day;
  }

  function displayDate(iso) {
    if (!iso) return '';
    var d = new Date(iso + 'T00:00:00');
    if (isNaN(d.getTime())) return iso;
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  function youtubeId(raw) {
    if (!raw) return null;
    try {
      var u = new URL(raw);
      if (u.hostname === 'youtu.be') return u.pathname.slice(1);
      if (/youtube\.com$/i.test(u.hostname)) return u.searchParams.get('v');
    } catch (e) {}
    return null;
  }

  // Indian Number to Words + Official Receipt PNG Generator (mirrors src/receipt-file.js)
  var units = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
  var tens = 'zero ten twenty thirty forty fifty sixty seventy eighty ninety'.split(' ');
  function words(n) {
    n = Math.floor(Number(n) || 0);
    if (n < 20) return units[n];
    if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? ' ' + units[n % 10] : '');
    var scales = [[10000000, 'crore'], [100000, 'lakh'], [1000, 'thousand'], [100, 'hundred']];
    for (var i = 0; i < scales.length; i++) {
      var v = scales[i][0], name = scales[i][1];
      if (n >= v) return words(Math.floor(n / v)) + ' ' + name + (n % v ? ' ' + words(n % v) : '');
    }
    return '';
  }

  function generateReceiptPng(record, method) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = function () {
        var canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || 1050;
        canvas.height = img.naturalHeight || 720;
        var ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        ctx.fillStyle = '#1b2431';
        ctx.font = '24px Georgia';
        var paise = Math.round(Number(record.amount || 0) * 100);
        var amountText = words(Math.floor(paise / 100)) + ' rupees' +
          (paise % 100 ? ' and ' + words(paise % 100) + ' paise' : '') + ' only';
        var dt = displayDate(record.date);
        var via = method || record.via || 'UPI';
        var fields = [
          [record.id, 55, 220, 180],
          [dt, 790, 220, 215],
          [record.donor_name, 260, 300, 680],
          [amountText, 190, 375, 700],
          [record.purpose, 120, 445, 780],
          [via, 200, 512, 245],
          [dt, 470, 512, 270],
          ['₹' + record.amount, 85, 605, 260],
        ];
        fields.forEach(function (f) { ctx.fillText(String(f[0] || ''), f[1], f[2], f[3]); });
        resolve(canvas.toDataURL('image/png'));
      };
      img.onerror = function () { reject(new Error('Receipt template image could not be loaded.')); };
      img.src = '/public/images/receipts/modalrecipt.png';
    });
  }

  function downloadDataUrl(source, id) {
    var link = document.createElement('a');
    link.href = source;
    link.download = 'Sasta-Trust-Receipt-' + id + '.png';
    link.click();
  }

  // ─── 1. Live Events Page (/events/index.html) ────────────────────────────
  function initEventsPage(root) {
    root.innerHTML =
      '<div class="sfui-sb-wrap">' +
      '  <div class="sfui-sb-toolbar">' +
      '    <input class="sfui-sb-input sfui-sb-search" type="search" id="sfui-ev-q" placeholder="Search events, seva activities, or dates..." />' +
      '    <select class="sfui-sb-select" id="sfui-ev-period">' +
      '      <option value="upcoming">Upcoming events</option>' +
      '      <option value="past">Past events</option>' +
      '      <option value="all" selected>All events</option>' +
      '    </select>' +
      '    <a class="sfui-sb-btn sfui-sb-btn-dark" href="/admin/index.html">Admin: Publish Event</a>' +
      '  </div>' +
      '  <div id="sfui-ev-list" class="sfui-sb-status">Connecting to Sasta Trust Supabase database...</div>' +
      '</div>';

    var qEl = root.querySelector('#sfui-ev-q');
    var periodEl = root.querySelector('#sfui-ev-period');
    var listEl = root.querySelector('#sfui-ev-list');
    var cachedRows = [];
    var mediaByOccasion = {};

    var FALLBACK_EVENTS = [
      { id: 'f1', name: 'Mandala Pooja Mahotsavam Seva Camp', date: '2026-11-15', category: 'Azhudha River Camp', description: 'Daily Anna Prasadam, boiled mountain drinking water, resting shelter & first-aid at Anakkallu, Koruthodu (Nov 15 – Dec 26).' },
      { id: 'f2', name: 'Makaravilakku Festival Continuous Seva', date: '2026-12-30', category: '24/7 Peak Seva', description: '24/7 uninterrupted hot meals and herbal water stations serving Sabarimala walking yatris (Dec 30 – Jan 15).' },
      { id: 'f3', name: 'Monthly Camp Upkeep & Seva Coordination', date: '2026-12-06', category: 'Hyderabad & Kerala', description: 'Grain & provision preparation in Hyderabad, volunteer briefing, and heritage shrine deepam upkeep (1st Sunday monthly).' },
    ];

    function render() {
      var q = (qEl.value || '').trim().toLowerCase();
      var period = periodEl.value;
      var today = localDate();
      var source = cachedRows.length ? cachedRows : FALLBACK_EVENTS;
      var rows = source.filter(function (row) {
        var hay = [row.name, row.category, row.date, row.description].join(' ').toLowerCase();
        var matchQ = !q || hay.indexOf(q) !== -1;
        var matchP = period === 'all' || (period === 'upcoming' ? row.date >= today : row.date < today);
        return matchQ && matchP;
      });

      if (!rows.length) {
        listEl.className = 'sfui-sb-status';
        listEl.innerHTML = 'No events are listed for this period. <a href="/admin/index.html" style="color:#7c4d24;font-weight:700;">Publish an event in Admin</a> or switch to <strong>All events</strong>.';
        return;
      }

      listEl.className = '';
      listEl.innerHTML = rows.map(function (row) {
        var pics = mediaByOccasion[row.id] || [];
        var thumbs = pics.length
          ? '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px;">' + pics.map(function (m) {
              var vid = m.youtube_link ? youtubeId(m.youtube_link) : null;
              if (vid) return '<a href="' + esc(m.youtube_link) + '" target="_blank" class="sfui-sb-btn" style="padding:7px 14px;font-size:12.5px;">Watch Seva Video</a>';
              if (m.url) return '<a href="' + esc(m.url) + '" target="_blank"><img src="' + esc(m.url) + '" alt="' + esc(row.name) + '" style="width:120px;height:86px;object-fit:cover;border-radius:10px;border:1.5px solid #c59b49;" /></a>';
              return '';
            }).join('') + '</div>'
          : '';
        return '<article class="sfui-sb-card" style="margin-bottom:16px;border-left:5px solid #c59b49;">' +
          '  <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:6px;">' +
          '    <span style="background:#261b14;color:#faf6ee;font-size:12px;font-weight:800;padding:5px 12px;border-radius:999px;">' + esc(displayDate(row.date)) + '</span>' +
          (row.category ? '<span style="font-size:12px;font-weight:700;color:#7c4d24;">' + esc(row.category) + '</span>' : '') +
          '  </div>' +
          '  <h3 style="margin:6px 0 8px;color:#180203;font-family:Georgia,serif;">' + esc(row.name) + '</h3>' +
          '  <p style="margin:0;color:#3f4b4d;line-height:1.6;">' + esc(row.description) + '</p>' +
          thumbs +
          '</article>';
      }).join('');
    }

    qEl.addEventListener('input', render);
    periodEl.addEventListener('change', render);
    render();

    getClient()
      .then(function (sb) {
        return Promise.race([
          Promise.all([
            sb.from('occasions').select('*').order('date', { ascending: false }),
            sb.from('media').select('*'),
          ]),
          new Promise(function (_, rej) { setTimeout(function () { rej(new Error('timeout')); }, 3000); }),
        ]);
      })
      .then(function (res) {
        if (res[0].error) throw res[0].error;
        cachedRows = res[0].data || [];
        mediaByOccasion = {};
        (res[1].data || []).forEach(function (m) {
          if (!mediaByOccasion[m.occasion_id]) mediaByOccasion[m.occasion_id] = [];
          mediaByOccasion[m.occasion_id].push(m);
        });
        render();
      })
      .catch(function (err) {
        console.warn('[Sasta Supabase Events fallback]', err.message || err);
        cachedRows = [];
        render();
      });
  }

  // ─── 2. Live Camp Gallery Page (/about-us/gallery/ & /gallery/) ──────────
  function initGalleryPage(root) {
    root.innerHTML =
      '<div class="sfui-sb-wrap">' +
      '  <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:22px;">' +
      '    <div><h2 style="margin:0 0 4px;font-family:Georgia,serif;color:#180203;">Camp photographs published from trust occasions &amp; archives</h2>' +
      '    <p id="sfui-gal-status" style="margin:0;color:#4b5563;font-size:14px;">Checking live Supabase media uploads &amp; local camp archive...</p></div>' +
      '    <div style="display:flex;gap:10px;flex-wrap:wrap;">' +
      '      <a class="sfui-sb-btn" href="/events/index.html">View Event Calendar &rarr;</a>' +
      '      <a class="sfui-sb-btn sfui-sb-btn-dark" href="/admin/index.html">Admin Upload Photos</a>' +
      '    </div>' +
      '  </div>' +
      '  <div id="sfui-gal-grid" class="sfui-sb-grid"></div>' +
      '</div>';

    var statusEl = root.querySelector('#sfui-gal-status');
    var gridEl = root.querySelector('#sfui-gal-grid');

    function renderItems(items, sourceNote) {
      statusEl.textContent = sourceNote;
      gridEl.innerHTML = items.map(function (it) {
        return '<div class="sfui-sb-card" style="padding:12px;">' +
          '  <a href="' + esc(it.url) + '" target="_blank" style="display:block;overflow:hidden;border-radius:10px;">' +
          '    <img src="' + esc(it.url) + '" alt="' + esc(it.title) + '" style="width:100%;height:230px;object-fit:cover;display:block;" loading="lazy" />' +
          '  </a>' +
          '  <div style="padding:10px 4px 2px;">' +
          '    <strong style="display:block;color:#180203;font-size:15px;">' + esc(it.title) + '</strong>' +
          (it.sub ? '<span style="font-size:12.5px;color:#7c4d24;font-weight:600;">' + esc(it.sub) + '</span>' : '') +
          '  </div>' +
          '</div>';
      }).join('');
    }

    function loadArchiveFallback(note) {
      fetch('/api/folder-images?dir=glimpse', { cache: 'no-store' })
        .then(function (r) { return r.ok ? r.json() : Promise.reject(); })
        .catch(function () { return fetch('/public/images/glimpse/manifest.json').then(function (r) { return r.json(); }); })
        .then(function (d) {
          var files = (d && d.files) || [
            '/public/images/pages/gallery-01.jpg',
            '/public/images/pages/gallery-02.jpg',
            '/public/images/pages/gallery-03.jpg',
            '/public/images/pages/gallery-04.jpg',
            '/public/images/pages/gallery-05.jpg',
            '/public/images/pages/gallery-06.jpg',
          ];
          renderItems(files.map(function (u) {
            var name = u.split('/').pop().replace(/^\d+[-_]?/, '').replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ');
            return { url: u, title: name.replace(/\b\w/g, function (c) { return c.toUpperCase(); }), sub: 'Azhudha River Camp Archive' };
          }), note);
        });
    }

    loadArchiveFallback('Showing Azhudha River camp gallery archive (refreshing live database uploads...).');

    getClient()
      .then(function (sb) {
        return Promise.race([
          sb.from('media').select('id,type,url,youtube_link,occasions(name,date)').order('id', { ascending: false }),
          new Promise(function (_, rej) { setTimeout(function () { rej(new Error('timeout')); }, 3000); }),
        ]);
      })
      .then(function (res) {
        if (res.error) throw res.error;
        var rows = (res.data || []).filter(function (m) { return !!m.url; });
        if (rows.length) {
          renderItems(rows.map(function (m) {
            var occ = m.occasions || {};
            return { url: m.url, title: occ.name || 'Camp Seva Photograph', sub: occ.date ? displayDate(occ.date) : 'Live Supabase Upload' };
          }), 'Showing ' + rows.length + ' published camp photographs from Trust database.');
        } else {
          loadArchiveFallback('No new database event uploads yet — showing curated Azhudha River camp gallery archive.');
        }
      })
      .catch(function () {
        loadArchiveFallback('Showing Azhudha River camp gallery archive (Supabase live feed activates automatically once project is active).');
      });
  }

  // ─── 3. Donation Receipts Page (/receipts/index.html) ────────────────────
  function initReceiptsPage(root) {
    root.innerHTML =
      '<div class="sfui-sb-wrap">' +
      '  <div id="sfui-rec-auth" class="sfui-sb-card" style="margin-bottom:24px;">Loading Trust Receipt Portal...</div>' +
      '  <div id="sfui-rec-body"></div>' +
      '</div>';

    var authBox = root.querySelector('#sfui-rec-auth');
    var bodyBox = root.querySelector('#sfui-rec-body');

    function renderSignedOut(msg) {
      authBox.innerHTML =
        '<h2 style="margin:0 0 8px;font-family:Georgia,serif;color:#180203;">Access Your Official Donation Receipts</h2>' +
        '<p style="color:#4b5563;line-height:1.65;margin:0 0 18px;">Sign in with the Google email associated with your contribution to look up and download your official PNG Sasta Trust receipt. For manual receipt assistance, share your name, payment date, PAN, and transaction reference with <strong>sastatrust@gmail.com</strong>.</p>' +
        (msg ? '<p class="sfui-sb-status" style="margin-bottom:16px;">' + esc(msg) + '</p>' : '') +
        '<div style="display:flex;gap:12px;flex-wrap:wrap;">' +
        '  <button type="button" class="sfui-sb-btn" id="sfui-rec-signin">Sign in with Google</button>' +
        '  <a class="sfui-sb-btn sfui-sb-btn-dark" href="/admin/index.html">Staff / Trustee Sign-In</a>' +
        '</div>';
      bodyBox.innerHTML = '';
      var btn = authBox.querySelector('#sfui-rec-signin');
      btn.addEventListener('click', function () {
        btn.disabled = true;
        btn.textContent = 'Redirecting to Google...';
        getClient().then(function (sb) {
          return sb.auth.signInWithOAuth({
            provider: 'google',
            options: { redirectTo: window.location.origin + '/receipts/index.html' },
          });
        }).catch(function (err) {
          btn.disabled = false;
          btn.textContent = 'Sign in with Google';
          renderSignedOut('Sign-in unavailable: ' + (err.message || 'Check Supabase URL / Google OAuth config.'));
        });
      });
    }

    function renderReceiptsList(sb, user) {
      var isOwner = !!(user.app_metadata && user.app_metadata.role === 'owner');
      authBox.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">' +
        '  <div>' +
        '    <h2 style="margin:0 0 4px;font-family:Georgia,serif;color:#180203;">' + (isOwner ? 'All Issued Contribution Receipts' : 'My Donation Receipts') + '</h2>' +
        '    <p style="margin:0;color:#4b5563;font-size:14px;">Signed in as <strong>' + esc(user.email) + '</strong>' + (isOwner ? ' · <strong>Trust Owner / Admin</strong>' : '') + '</p>' +
        '  </div>' +
        '  <div style="display:flex;gap:10px;flex-wrap:wrap;">' +
        (isOwner ? '    <a class="sfui-sb-btn" href="/admin/index.html">Issue New Receipt</a>' : '') +
        '    <button type="button" class="sfui-sb-btn sfui-sb-btn-dark" id="sfui-rec-signout">Sign Out</button>' +
        '  </div>' +
        '</div>';
      authBox.querySelector('#sfui-rec-signout').addEventListener('click', function () {
        sb.auth.signOut().then(function () { renderSignedOut(); });
      });

      bodyBox.innerHTML = '<div class="sfui-sb-status">Fetching matching receipt records...</div>';
      var q = sb.from('receipts').select('*').order('date', { ascending: false }).order('id', { ascending: false });
      if (!isOwner) q = q.ilike('contact', String(user.email || '').trim());
      q.then(function (res) {
        if (res.error) throw res.error;
        var rows = res.data || [];
        if (!rows.length) {
          bodyBox.innerHTML = '<div class="sfui-sb-status">No receipts found for <strong>' + esc(user.email) + '</strong>. Share your transaction reference with <a href="mailto:sastatrust@gmail.com">sastatrust@gmail.com</a> if a contribution receipt is pending.</div>';
          return;
        }
        bodyBox.innerHTML =
          '<div style="overflow-x:auto;"><table class="sfui-sb-table">' +
          '<thead><tr><th>Receipt #</th><th>Donor Name</th><th>Purpose</th><th>Amount</th><th>Via</th><th>Date</th><th>Action</th></tr></thead>' +
          '<tbody>' + rows.map(function (r) {
            return '<tr>' +
              '<td><strong>#' + esc(r.id) + '</strong></td>' +
              '<td>' + esc(r.donor_name) + '</td>' +
              '<td>' + esc(r.purpose || 'Annadhanam & Seva') + '</td>' +
              '<td><strong>₹' + esc(r.amount) + '</strong></td>' +
              '<td>' + esc(r.via || 'UPI') + '</td>' +
              '<td>' + esc(displayDate(r.date)) + '</td>' +
              '<td><button type="button" class="sfui-sb-btn" style="padding:7px 14px;font-size:12.5px;" data-rec-dl="' + esc(r.id) + '">Download PNG</button></td>' +
              '</tr>';
          }).join('') + '</tbody></table></div>';
        bodyBox.querySelectorAll('[data-rec-dl]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            var id = btn.getAttribute('data-rec-dl');
            var row = rows.find(function (x) { return String(x.id) === String(id); });
            if (!row) return;
            btn.textContent = 'Preparing...';
            generateReceiptPng(row, row.via).then(function (png) {
              downloadDataUrl(png, row.id);
              btn.textContent = 'Download PNG';
            }).catch(function (err) {
              btn.textContent = 'Error';
              alert(err.message);
            });
          });
        });
      }).catch(function (err) {
        bodyBox.innerHTML = '<div class="sfui-sb-status">Could not load receipts: ' + esc(err.message) + '</div>';
      });
    }

    getClient()
      .then(function (sb) {
        sb.auth.getSession().then(function (res) {
          var session = res.data && res.data.session;
          if (session && session.user) renderReceiptsList(sb, session.user);
          else renderSignedOut();
        });
        sb.auth.onAuthStateChange(function (_, session) {
          if (session && session.user) renderReceiptsList(sb, session.user);
        });
      })
      .catch(function (err) {
        renderSignedOut(err.message);
      });
  }

  // ─── 4. Trust Admin & Upload Portal (/admin/index.html) ──────────────────
  function initAdminPage(root) {
    root.innerHTML =
      '<div class="sfui-sb-wrap">' +
      '  <div id="sfui-adm-auth" class="sfui-sb-card" style="margin-bottom:24px;">Connecting to Trust Admin Auth...</div>' +
      '  <div id="sfui-adm-panel"></div>' +
      '</div>';

    var authBox = root.querySelector('#sfui-adm-auth');
    var panelBox = root.querySelector('#sfui-adm-panel');

    function renderSignIn(msg) {
      authBox.innerHTML =
        '<h2 style="margin:0 0 8px;font-family:Georgia,serif;color:#180203;">Trust Administration &amp; Content Upload</h2>' +
        '<p style="color:#4b5563;line-height:1.65;margin:0 0 18px;">Sign in with your authorized Trust Administrator Google account (configured with <code>role: "owner"</code> in Supabase Authentication) to publish occasions, upload camp photographs to Supabase Storage (<strong>media</strong> bucket), and issue official donation receipts.</p>' +
        (msg ? '<div class="sfui-sb-status" style="margin-bottom:16px;">' + esc(msg) + '</div>' : '') +
        '<button type="button" class="sfui-sb-btn" id="sfui-adm-signin">Sign in with Google (Trust Admin)</button>';
      panelBox.innerHTML = '';
      authBox.querySelector('#sfui-adm-signin').addEventListener('click', function () {
        getClient().then(function (sb) {
          return sb.auth.signInWithOAuth({
            provider: 'google',
            options: { redirectTo: window.location.origin + '/admin/index.html' },
          });
        }).catch(function (err) { renderSignIn(err.message); });
      });
    }

    function renderDashboard(sb, user) {
      var isOwner = !!(user.app_metadata && user.app_metadata.role === 'owner');
      authBox.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">' +
        '  <div>' +
        '    <h2 style="margin:0 0 4px;font-family:Georgia,serif;color:#180203;">Trust Administration Dashboard</h2>' +
        '    <p style="margin:0;color:#4b5563;font-size:14px;">Signed in as <strong>' + esc(user.email) + '</strong> · User ID: <code>' + esc(user.id) + '</code></p>' +
        '  </div>' +
        '  <div style="display:flex;gap:10px;flex-wrap:wrap;">' +
        '    <a class="sfui-sb-btn" href="/about-us/gallery/index.html">Open Public Gallery</a>' +
        '    <button type="button" class="sfui-sb-btn sfui-sb-btn-dark" id="sfui-adm-signout">Sign Out</button>' +
        '  </div>' +
        '</div>';
      authBox.querySelector('#sfui-adm-signout').addEventListener('click', function () {
        sb.auth.signOut().then(function () { renderSignIn(); });
      });

      if (!isOwner) {
        panelBox.innerHTML =
          '<div class="sfui-sb-status" style="border-left-color:#ea6100;">' +
          '  <strong>Role Check: Standard Account (Not yet marked as Trust Owner)</strong><br/>' +
          '  To grant <strong>' + esc(user.email) + '</strong> full admin upload permissions, open your Supabase SQL Editor and run:<br/>' +
          '  <pre style="background:#0f172a;color:#e2e8f0;padding:12px;border-radius:8px;overflow:auto;margin:10px 0 0;">update auth.users\nset raw_app_meta_data = coalesce(raw_app_meta_data, \'{}\'::jsonb) || \'{"role":"owner"}\'::jsonb\nwhere id = \'' + esc(user.id) + '\'::uuid;</pre>' +
          '  Then sign out and sign back in. Alternatively, <a href="/receipts/index.html" style="color:#7c4d24;font-weight:700;">open My Receipts</a>.' +
          '</div>';
        return;
      }

      panelBox.innerHTML =
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:24px;">' +
        '  <form class="sfui-sb-card" id="sfui-adm-event-form">' +
        '    <h3 style="margin:0 0 14px;font-family:Georgia,serif;color:#180203;">1. Publish Event &amp; Upload Camp Photos</h3>' +
        '    <label style="display:block;margin-bottom:10px;font-size:13px;font-weight:700;">Event / Occasion Name<br/><input class="sfui-sb-input" style="width:100%;margin-top:4px;" name="name" required placeholder="e.g. Mandala Pooja Azhudha Seva" /></label>' +
        '    <label style="display:block;margin-bottom:10px;font-size:13px;font-weight:700;">Date<br/><input class="sfui-sb-input" style="width:100%;margin-top:4px;" type="date" name="date" required value="' + localDate() + '" /></label>' +
        '    <label style="display:block;margin-bottom:10px;font-size:13px;font-weight:700;">Category / Location<br/><input class="sfui-sb-input" style="width:100%;margin-top:4px;" name="category" placeholder="Azhudha River Camp / Hyderabad" /></label>' +
        '    <label style="display:block;margin-bottom:10px;font-size:13px;font-weight:700;">Description<br/><textarea class="sfui-sb-textarea" style="width:100%;margin-top:4px;" name="description" rows="3" required placeholder="Details of seva activities..."></textarea></label>' +
        '    <label style="display:block;margin-bottom:10px;font-size:13px;font-weight:700;">Upload Photos to Camp Gallery (Multi-select)<br/><input style="margin-top:6px;" type="file" name="photos" accept="image/*" multiple /></label>' +
        '    <label style="display:block;margin-bottom:14px;font-size:13px;font-weight:700;">Optional YouTube Video URL<br/><input class="sfui-sb-input" style="width:100%;margin-top:4px;" name="youtube" placeholder="https://www.youtube.com/watch?v=..." /></label>' +
        '    <button type="submit" class="sfui-sb-btn" style="width:100%;">Publish Event &amp; Photos</button>' +
        '    <p id="sfui-adm-ev-msg" style="margin:12px 0 0;font-size:13.5px;color:#7c4d24;font-weight:600;"></p>' +
        '  </form>' +
        '  <form class="sfui-sb-card" id="sfui-adm-rec-form">' +
        '    <h3 style="margin:0 0 14px;font-family:Georgia,serif;color:#180203;">2. Issue Official Donation Receipt</h3>' +
        '    <label style="display:block;margin-bottom:10px;font-size:13px;font-weight:700;">Donor Name<br/><input class="sfui-sb-input" style="width:100%;margin-top:4px;" name="donor_name" required placeholder="Full legal name" /></label>' +
        '    <label style="display:block;margin-bottom:10px;font-size:13px;font-weight:700;">Donor Email (matches Google Receipt Sign-In)<br/><input class="sfui-sb-input" style="width:100%;margin-top:4px;" type="email" name="contact" required placeholder="donor@example.com" /></label>' +
        '    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">' +
        '      <label style="display:block;margin-bottom:10px;font-size:13px;font-weight:700;">Amount (INR)<br/><input class="sfui-sb-input" style="width:100%;margin-top:4px;" type="number" min="1" step="0.01" name="amount" required /></label>' +
        '      <label style="display:block;margin-bottom:10px;font-size:13px;font-weight:700;">Payment Via<br/><select class="sfui-sb-select" style="width:100%;margin-top:4px;" name="via"><option>UPI</option><option>Bank Transfer</option><option>Cash</option></select></label>' +
        '    </div>' +
        '    <label style="display:block;margin-bottom:10px;font-size:13px;font-weight:700;">Purpose / Seva<br/><input class="sfui-sb-input" style="width:100%;margin-top:4px;" name="purpose" value="Annadhanam & Pilgrim Welfare" required /></label>' +
        '    <label style="display:block;margin-bottom:14px;font-size:13px;font-weight:700;">Date<br/><input class="sfui-sb-input" style="width:100%;margin-top:4px;" type="date" name="date" value="' + localDate() + '" required /></label>' +
        '    <button type="submit" class="sfui-sb-btn sfui-sb-btn-dark" style="width:100%;">Issue &amp; Prepare PNG Receipt</button>' +
        '    <p id="sfui-adm-rec-msg" style="margin:12px 0 0;font-size:13.5px;color:#7c4d24;font-weight:600;"></p>' +
        '  </form>' +
        '</div>';

      panelBox.querySelector('#sfui-adm-event-form').addEventListener('submit', function (e) {
        e.preventDefault();
        var f = e.currentTarget;
        var fd = new FormData(f);
        var msgEl = panelBox.querySelector('#sfui-adm-ev-msg');
        msgEl.textContent = 'Publishing to Supabase...';
        sb.from('occasions').insert({
          name: fd.get('name'),
          date: fd.get('date'),
          category: fd.get('category') || 'Sasta Trust Seva',
          description: fd.get('description'),
        }).select('id').single().then(function (res) {
          if (res.error) throw res.error;
          var occId = res.data.id;
          var files = [].slice.call(f.querySelector('input[name="photos"]').files || []);
          var yt = String(fd.get('youtube') || '').trim();
          var bucket = sb.storage.from('media');
          var tasks = files.map(function (file) {
            var p = 'uploads/' + Date.now() + '-' + file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
            return bucket.upload(p, file).then(function (up) {
              if (up.error) throw up.error;
              return { occasion_id: occId, type: 'file', url: bucket.getPublicUrl(p).data.publicUrl };
            });
          });
          return Promise.all(tasks).then(function (rows) {
            if (yt) rows.push({ occasion_id: occId, type: 'video_link', youtube_link: yt });
            if (rows.length) return sb.from('media').insert(rows);
          });
        }).then(function () {
          msgEl.textContent = 'Published successfully! Visible immediately on Events & Camp Gallery pages.';
          f.reset();
        }).catch(function (err) {
          msgEl.textContent = 'Error: ' + (err.message || 'Upload failed.');
        });
      });

      panelBox.querySelector('#sfui-adm-rec-form').addEventListener('submit', function (e) {
        e.preventDefault();
        var f = e.currentTarget;
        var fd = new FormData(f);
        var msgEl = panelBox.querySelector('#sfui-adm-rec-msg');
        msgEl.textContent = 'Issuing receipt...';
        var via = fd.get('via') || 'UPI';
        sb.from('receipts').insert({
          donor_name: fd.get('donor_name'),
          contact: String(fd.get('contact') || '').trim().toLowerCase(),
          amount: Number(fd.get('amount')),
          via: via,
          purpose: fd.get('purpose'),
          date: fd.get('date'),
        }).select('*').single().then(function (res) {
          if (res.error) throw res.error;
          return generateReceiptPng(res.data, via).then(function (png) {
            downloadDataUrl(png, res.data.id);
            msgEl.textContent = 'Receipt #' + res.data.id + ' issued and PNG downloaded!';
          });
        }).catch(function (err) {
          msgEl.textContent = 'Error: ' + (err.message || 'Could not issue receipt.');
        });
      });
    }

    getClient()
      .then(function (sb) {
        sb.auth.getSession().then(function (res) {
          var s = res.data && res.data.session;
          if (s && s.user) renderDashboard(sb, s.user);
          else renderSignIn();
        });
        sb.auth.onAuthStateChange(function (_, s) {
          if (s && s.user) renderDashboard(sb, s.user);
        });
      })
      .catch(function (err) {
        renderSignIn(err.message);
      });
  }

  document.addEventListener('DOMContentLoaded', function () {
    var root = document.querySelector('[data-sasta-page]');
    if (!root) return;
    var kind = root.getAttribute('data-sasta-page');
    if (kind === 'events') initEventsPage(root);
    else if (kind === 'gallery') initGalleryPage(root);
    else if (kind === 'receipts') initReceiptsPage(root);
    else if (kind === 'admin') initAdminPage(root);
  });
})();
