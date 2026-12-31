/* Lake & river report — ROADMAP A52 (2026-12-15)
 *
 * One shared piece for the Weather page and the guest guides (guides load it from the free data feed):
 *   - live lake level and water temperature from the lake's own USGS gauge (03075871, Deep Creek Lake near Thayerville)
 *   - Upper Yough whitewater releases from the Deep Creek dam, from hub/whitewater.json (→ feed), which Chuck updates
 *     once a year from Brookfield's Safe Waters page. Releases always depend on lake levels; the card says so and
 *     links to Safe Waters for the live schedule.
 *
 *   DCLLake.load()                → Promise<{ lake, ww }>   (each part null if it couldn't be loaded)
 *   DCLLake.card(lake, ww, opts)  → compact card HTML (guides, Weather page); opts.cams adds the lake webcams
 *   DCLLake.season(now, lake)     → 'ice' or 'water'. Ice: January–March always; November and December once the gauge has read
 *                                   35°F or colder in the past week (Chuck, Dec 23)
 *   DCLLake.iceHTML()             → ice safety card, Maryland DNR's advice (nobody measures the ice, so no reading is ever shown)
 *   DCLLake.line({ lake, wind, now }) → one plain-text line for the season (guide Hub, website home page)
 *   DCLLake.camsHTML()            → the two lake webcams (still + live player), ROADMAP A59
 *   DCLLake.releasesHTML(ww)      → the season list with "add to calendar" (Weather page)
 *   DCLLake.upcoming(ww, now, n)  → next n releases (one running now counts)
 * Styles are added by this file, so it looks right on the site and in guides.
 */
(function (w) {
  'use strict';
  var me = document.currentScript;
  var ROOT = me && me.src ? me.src.replace(/js\/lake\.js(\?.*)?$/, '') : '';
  if (/cdn\.jsdelivr\.net/.test(ROOT)) ROOT = 'https://deepcreeklake-tourism.netlify.app/';   // loaded from the feed by a guide
  var FEED = 'https://cdn.jsdelivr.net/gh/chuckschardong/dcl-events-feed@main/';
  var GAUGE = '03075871', FULL_POOL = 2462;
  var SAFE_WATERS = 'https://www.safewaters.com/facility/deep-creek/';
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var isoDay = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  var dayName = function (iso) { return new Date(iso + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }); };
  function t12(hm) { var p = String(hm || '').split(':'), h = +p[0], m = +(p[1] || 0); return (h % 12 || 12) + (m ? ':' + pad(m) : '') + ' ' + (h < 12 ? 'AM' : 'PM'); }
  function span(r) { return t12(r.start) + '–' + t12(r.end); }

  // ── data ──
  function getJSON(u) { return fetch(u, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }
  function loadReleases() {
    if (w.HUB_WHITEWATER) return Promise.resolve(w.HUB_WHITEWATER);
    var v = '?v=' + Math.floor(Date.now() / 6e5);
    return getJSON(FEED + 'whitewater.json' + v).catch(function () { return getJSON(ROOT + 'data/whitewater.json'); }).catch(function () { return null; });
  }
  function loadLake() {
    var base = 'https://waterservices.usgs.gov/nwis/iv/?format=json&sites=' + GAUGE + '&siteStatus=all';
    function series(j, code) {
      var ts = (j && j.value && j.value.timeSeries) || [];
      for (var i = 0; i < ts.length; i++) if (ts[i].variable && ts[i].variable.variableCode && ts[i].variable.variableCode[0].value === code) {
        return ((ts[i].values && ts[i].values[0] && ts[i].values[0].value) || []).filter(function (v) { return v.value !== '' && +v.value > -999; });
      }
      return [];
    }
    return Promise.all([getJSON(base + '&parameterCd=00062,00010'), getJSON(base + '&parameterCd=00062,00010&period=P8D').catch(function () { return null; })]).then(function (res) {
      var lv = series(res[0], '00062'), tp = series(res[0], '00010'), wk = series(res[1], '00062'), tw = series(res[1], '00010').map(function (v) { return +v.value; }).filter(function (c) { return c > -2 && c < 40; });
      var out = {};
      if (lv.length) { var l = lv[lv.length - 1]; out.levelFt = +l.value; out.levelTime = l.dateTime; }
      if (tp.length) { var t = tp[tp.length - 1], c = +t.value; if (c > -2 && c < 40) { out.tempF = Math.round(c * 9 / 5 + 32); out.tempTime = t.dateTime; } }
      if (tw.length) out.minF = Math.round(Math.min.apply(null, tw) * 9 / 5 + 32);
      if (wk.length > 1 && out.levelFt != null) out.change7d = out.levelFt - +wk[0].value;
      return out.levelFt != null || out.tempF != null ? out : null;
    }).catch(function () { return null; });
  }
  var cache = null;
  function load() { if (!cache) cache = Promise.all([loadLake(), loadReleases()]).then(function (r) { return { lake: r[0], ww: r[1] }; }); return cache; }

  // ── releases ──
  function upcoming(ww, now, n) {
    now = now || new Date();
    var today = isoDay(now), hm = pad(now.getHours()) + ':' + pad(now.getMinutes());
    var list = ((ww && ww.releases) || []).filter(function (r) { return r.date > today || (r.date === today && (r.end || '23:59') > hm); })
      .sort(function (a, b) { return (a.date + a.start).localeCompare(b.date + b.start); });
    return n ? list.slice(0, n) : list;
  }
  function releaseLine(ww, now) {
    now = now || new Date();
    if (!ww) return '';
    var next = upcoming(ww, now, 1)[0], today = isoDay(now), hm = pad(now.getHours()) + ':' + pad(now.getMinutes());
    if (!next) {
      var lastYear = Math.max.apply(null, (ww.releases || []).map(function (r) { return +r.date.slice(0, 4); }).concat([0]));
      return '<b>Whitewater releases:</b> the season runs April–October' + (lastYear && lastYear <= now.getFullYear() ? '; the ' + (now.getMonth() > 8 ? now.getFullYear() + 1 : now.getFullYear()) + ' schedule is usually posted by spring' : '') + '.';
    }
    if (next.date === today && next.start <= hm) return '<b>🛶 Whitewater release on now</b> until ' + t12(next.end) + ' (Upper Yough).';
    if (next.date === today) return '<b>🛶 Whitewater release today</b>, ' + span(next) + ' (Upper Yough).';
    return '<b>Next whitewater release:</b> ' + dayName(next.date) + ', ' + span(next) + '.';
  }

  // ── HTML ──
  // ── Lake webcams (ROADMAP A59, 2026-12-16) ── ResortCams, courtesy of Railey Realty (docs/WEBCAMS.md).
  // A still picture that refreshes every 5 minutes; tap for the live player.
  var CAMS = [
    { id: 'lake', name: 'Deep Creek Lake', sub: 'Cherry Creek Cove · Glendale Rd bridge · State park', img: 'https://ftp.resortcams.com/deep-creek-lake/image.jpg', live: 'https://www.resortcams.com/webcams/deep-creek-lake/iframe/?autoplay=1', page: 'https://www.resortcams.com/webcams/deep-creek-lake' },
    { id: 'mchenry', name: 'McHenry Cove & Wisp', sub: 'McHenry Cove with Wisp behind', img: 'https://ftp.resortcams.com/deep-creek-lake-wisp-resort/image.jpg', live: 'https://www.resortcams.com/webcams/deep-creek-lake-wisp-resort/iframe/?autoplay=1', page: 'https://www.resortcams.com/webcams/deep-creek-lake-wisp-resort' }
  ];
  var stamp = function () { return Math.floor(Date.now() / 3e5); };
  function camsHTML() {
    addStyles();
    return '<div class="lk-cams">' + CAMS.map(function (c) {
      return '<button type="button" class="lk-cam" data-lk-cam="' + c.id + '" aria-label="Watch the ' + esc(c.name) + ' cam live">'
        + '<img src="' + esc(c.img) + '?t=' + stamp() + '" alt="' + esc(c.name) + ' webcam: ' + esc(c.sub) + '" loading="lazy" width="320" height="180" onerror="this.closest(\'.lk-cam\').hidden=true">'
        + '<span>📹 ' + esc(c.name) + ' · <b>Live</b></span></button>';
    }).join('') + '</div><p class="lk-src">Lake cams by ResortCams, courtesy of Railey Realty. Pictures update every few minutes; tap for live video.</p>';
  }
  function openCam(id, from) {
    var c = CAMS.filter(function (x) { return x.id === id; })[0]; if (!c) return;
    var d = document.createElement('div'); d.className = 'lk-live';
    d.innerHTML = '<div class="lk-live-box" role="dialog" aria-modal="true" aria-label="' + esc(c.name) + ' live cam">'
      + '<div class="lk-live-bar"><span>📹 ' + esc(c.name) + ' — live</span><button type="button" aria-label="Close">✕</button></div>'
      + '<iframe src="' + esc(c.live) + '" title="' + esc(c.name) + ' live webcam" allow="autoplay; fullscreen" allowfullscreen></iframe>'
      + '<div class="lk-live-bar" style="font-size:.75rem;opacity:.8"><span>Camera by ResortCams, courtesy of Railey Realty</span><a href="' + esc(c.page) + '" target="_blank" rel="noopener">ResortCams ↗</a></div></div>';
    var close = function () { d.remove(); document.removeEventListener('keydown', key, true); if (from && from.focus) from.focus(); };
    var key = function (e) { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
    d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('button[aria-label="Close"]')) close(); });
    document.addEventListener('keydown', key, true);
    document.body.appendChild(d); d.querySelector('button').focus();
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.lk-cam[data-lk-cam]');
    if (b) { e.preventDefault(); e.stopPropagation(); openCam(b.getAttribute('data-lk-cam'), b); }
  }, true);
  setInterval(function () { document.querySelectorAll('.lk-cam img').forEach(function (i) { i.src = i.src.replace(/\?t=\d+$/, '') + '?t=' + stamp(); }); }, 3e5);

  // ── Season line and ice safety (GD48, 2026-12-23) ──
  // Sources: Maryland DNR, "Marylanders should practice ice safety awareness" (Jan 23, 2026) and its Deep Creek Lake ice
  // guide. DNR does not measure ice thickness, so never add a reading or say the ice is safe. Phones: DNR's park page.
  var DNR_ICE = 'https://news.maryland.gov/dnr/2026/01/23/marylanders-should-practice-ice-safety-awareness-as-temperatures-drop/';
  // The coldest reading of the week counts, so one mild afternoon doesn't take the warning down. No gauge: it starts January 1.
  var ICE_F = 35;
  function season(now, lake) {
    var m = (now || new Date()).getMonth(), t = lake ? Math.min.apply(null, [lake.tempF, lake.minF].filter(function (x) { return x != null; }).concat([999])) : 999;
    return m < 3 || (m > 9 && t <= ICE_F) ? 'ice' : 'water';
  }
  function iceHTML() {
    addStyles();
    return '<div class="lk-card lk-ice"><div class="lk-h">❄️ Before you step on the ice</div>'
      + '<p><b>No ice is guaranteed safe.</b> Stay off unless you have measured at least 4 inches of clear, solid ice.</p>'
      + '<ul><li>Nobody checks it for you: the state does not measure ice thickness.</li>'
      + '<li>Warm springs and air bubbles make weak spots in Deep Creek Lake, and snow can hide them.</li>'
      + '<li>Never go out alone. Measure in several places.</li>'
      + '<li><b>Someone fell through? Call <a href="tel:911">911</a>.</b> Don\'t go out after them alone.</li></ul>'
      + '<p class="lk-src">Questions: Deep Creek Lake State Park <a href="tel:3013875563">301-387-5563</a> or the Discovery Center <a href="tel:3013877067">301-387-7067</a>. Source: <a href="' + DNR_ICE + '" target="_blank" rel="noopener">Maryland DNR ↗</a></p></div>';
  }
  // wind: { mph, gust } from the forecast the page already loads
  function windWord(v) { return v.mph >= 20 || v.gust >= 25 ? 'rough: skip kayaks and paddleboards' : v.mph >= 10 ? 'choppy on open water' : 'light'; }
  function tempWord(t) { return t < 50 ? 'dangerously cold if you fall in' : t < 60 ? 'too cold to swim comfortably' : t < 70 ? 'brisk' : 'good for swimming'; }
  function line(o) {
    o = o || {};
    if (season(o.now, o.lake) === 'ice') return 'Lake ice is never guaranteed safe. Read this first';
    var p = [];
    if (o.lake && o.lake.tempF != null) p.push('water ' + o.lake.tempF + '°F' + (o.lake.tempF < 50 ? ', dangerously cold' : ''));
    if (o.wind && o.wind.mph != null) p.push('wind ' + o.wind.mph + ' mph, ' + windWord(o.wind));
    return p.length ? 'On the lake: ' + p.join(' · ') : '';
  }

  function card(lake, ww, opts) {
    opts = opts || {};
    addStyles();
    var rows = [];
    if (lake && lake.levelFt != null) {
      var below = FULL_POOL - lake.levelFt, ch = lake.change7d;
      rows.push('<div class="lk-stat"><span>Lake level</span><b>' + lake.levelFt.toFixed(1) + ' ft</b><small>' + (below > 0.05 ? below.toFixed(1) + ' ft below full pool' : 'at full pool')
        + (ch != null && Math.abs(ch) >= 0.1 ? ' · ' + (ch > 0 ? '▲ up ' : '▼ down ') + Math.abs(ch).toFixed(1) + ' ft this week' : '') + '</small></div>');
    }
    if (lake && lake.tempF != null) rows.push('<div class="lk-stat"><span>Water</span><b>' + lake.tempF + '°F</b><small>' + tempWord(lake.tempF) + '</small></div>');
    if (opts.wind && opts.wind.mph != null && season(opts.now, lake) === 'water') rows.push('<div class="lk-stat"><span>Wind</span><b>' + opts.wind.mph + ' mph</b><small>' + (opts.wind.gust > opts.wind.mph ? 'gusts ' + opts.wind.gust + ' · ' : '') + windWord(opts.wind) + '</small></div>');
    var rel = releaseLine(ww, opts.now);
    if (!rows.length && !rel && !opts.cams) return '';
    return '<div class="lk-card">'
      + (opts.title === false ? '' : '<div class="lk-h">🌊 Lake &amp; river' + (opts.example ? ' <small>Example</small>' : '') + '</div>')
      + (rows.length ? '<div class="lk-stats">' + rows.join('') + '</div>' : '')
      + (rel ? '<p class="lk-rel">' + rel + '</p>' : '')
      + (opts.cams ? camsHTML() : '')
      + '<p class="lk-src">Lake: USGS gauge' + (ww ? ' · Releases: Brookfield (dam owner); all releases depend on lake levels and can change. <a href="' + SAFE_WATERS + '" target="_blank" rel="noopener">Live schedule ↗</a>' : '') + '</p>'
      + '</div>';
  }
  function releasesHTML(ww, opts) {
    opts = opts || {};
    addStyles();
    var list = upcoming(ww, opts.now);
    if (!ww) return '';
    var head = '<p class="lk-rel">' + releaseLine(ww, opts.now) + '</p>';
    if (!list.length) return head + '<p class="lk-src">' + esc(ww.note || '') + ' <a href="' + SAFE_WATERS + '" target="_blank" rel="noopener">Brookfield Safe Waters ↗</a></p>';
    var byMonth = {};
    list.forEach(function (r) { var k = r.date.slice(0, 7); (byMonth[k] = byMonth[k] || []).push(r); });
    var html = Object.keys(byMonth).map(function (k) {
      var label = new Date(k + '-15T12:00:00').toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      return '<div class="lk-month"><h4>' + label + '</h4><ul>' + byMonth[k].map(function (r) {
        return '<li><b>' + dayName(r.date) + '</b> ' + span(r) + (r.note ? '<small>' + esc(r.note) + '</small>' : '') + '</li>';
      }).join('') + '</ul></div>';
    }).join('');
    return head + '<div class="lk-months">' + html + '</div>'
      + '<p class="lk-actions"><button type="button" class="lk-ics" data-lk-ics>⬇ Add these ' + list.length + ' releases to my calendar</button></p>'
      + '<p class="lk-src">' + esc(ww.note || '') + ' Source: <a href="' + SAFE_WATERS + '" target="_blank" rel="noopener">Brookfield Safe Waters ↗</a> (checked ' + esc(ww.checked || '') + ').</p>';
  }

  // ── calendar file for the upcoming releases ──
  function ics(ww) {
    var stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    var lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//DCL Tourism//Upper Yough releases//EN', 'CALSCALE:GREGORIAN',
      'BEGIN:VTIMEZONE', 'TZID:America/New_York', 'BEGIN:DAYLIGHT', 'TZOFFSETFROM:-0500', 'TZOFFSETTO:-0400', 'TZNAME:EDT', 'DTSTART:19700308T020000', 'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU', 'END:DAYLIGHT',
      'BEGIN:STANDARD', 'TZOFFSETFROM:-0400', 'TZOFFSETTO:-0500', 'TZNAME:EST', 'DTSTART:19701101T020000', 'RRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU', 'END:STANDARD', 'END:VTIMEZONE'];
    upcoming(ww).forEach(function (r) {
      var d = r.date.replace(/-/g, ''), s = r.start.replace(':', '') + '00', e = r.end.replace(':', '') + '00';
      lines.push('BEGIN:VEVENT', 'UID:yough-' + d + '-' + s + '@deepcreeklake-tourism', 'DTSTAMP:' + stamp,
        'DTSTART;TZID=America/New_York:' + d + 'T' + s, 'DTEND;TZID=America/New_York:' + d + 'T' + e,
        'SUMMARY:Upper Yough whitewater release (Deep Creek dam)',
        'DESCRIPTION:' + ((r.note ? r.note + '. ' : '') + 'Releases depend on lake levels and can change. Check ' + SAFE_WATERS).replace(/[,;]/g, function (c) { return '\\' + c; }),
        'LOCATION:Upper Youghiogheny River\\, Sang Run to Friendsville\\, MD', 'END:VEVENT');
    });
    lines.push('END:VCALENDAR');
    return lines.join('\r\n') + '\r\n';
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-lk-ics]'); if (!b) return;
    load().then(function (s) {
      if (!s.ww) return;
      var a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([ics(s.ww)], { type: 'text/calendar' }));
      a.download = 'upper-yough-releases.ics'; document.body.appendChild(a); a.click(); a.remove();
      if (w.gtag) w.gtag('event', 'yough_releases_ics');
    });
  });

  var styled = false;
  function addStyles() {
    if (styled) return; styled = true;
    var st = document.createElement('style');
    st.textContent = '.lk-card{border:1px solid #cfe3ea;border-radius:12px;padding:.75rem .9rem;background:#f5fafb;color:inherit;margin-top:.6rem}'
      + '.lk-h{font-weight:700;margin-bottom:.4rem}.lk-h small{font-weight:600;font-size:.75rem;opacity:.75}'
      + '.lk-ice{background:#fff8ec;border-color:#ecc98a}.lk-ice p{margin:.2rem 0 .45rem}.lk-ice ul{margin:0 0 .5rem;padding-left:1.15rem}.lk-ice li{margin:.25rem 0;list-style:disc}.lk-ice a{font-weight:700}'
      + '.lk-cams{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.5rem;margin-top:.65rem}'
      + '.lk-cam{position:relative;display:block;padding:0;border:0;border-radius:10px;overflow:hidden;cursor:pointer;background:#cfe0ee;aspect-ratio:16/9;font:inherit}'
      + '.lk-cam img{display:block;width:100%;height:100%;object-fit:cover}'
      + '.lk-cam span{position:absolute;left:0;right:0;bottom:0;padding:.25rem .5rem;background:linear-gradient(transparent,rgba(0,0,0,.65));color:#fff;font-size:.78rem;text-align:left}'
      + '.lk-cam:focus-visible{outline:3px solid #2a7f8f;outline-offset:2px}'
      + '.lk-live{position:fixed;inset:0;z-index:5000;background:rgba(8,20,32,.82);display:flex;align-items:center;justify-content:center;padding:12px}'
      + '.lk-live-box{width:min(960px,100%);background:#0b1620;border-radius:14px;overflow:hidden;color:#fff}'
      + '.lk-live-bar{display:flex;align-items:center;justify-content:space-between;gap:.5rem;padding:.45rem .5rem .45rem .9rem;font-size:.9rem}'
      + '.lk-live-bar a{color:#9fd6e0}'
      + '.lk-live-bar button{min-width:44px;min-height:44px;border:0;background:none;color:#fff;font-size:1.2rem;cursor:pointer}'
      + '.lk-live iframe{display:block;width:100%;aspect-ratio:16/9;border:0;background:#000}'
      + '@media (max-width:420px){.lk-cams{grid-template-columns:1fr}}'
      + '.lk-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:.5rem}'
      + '.lk-stat span{display:block;font-size:.75rem;text-transform:uppercase;letter-spacing:.04em;opacity:.7}'
      + '.lk-stat b{display:block;font-size:1.25rem}'
      + '.lk-stat small{display:block;font-size:.78rem;opacity:.8}'
      + '.lk-rel{margin:.55rem 0 0;font-size:.92rem}'
      + '.lk-src{margin:.4rem 0 0;font-size:.75rem;opacity:.75}'
      + '.lk-src a{color:#1f6f7e}'
      + '.lk-months{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:.5rem 1.2rem;margin-top:.6rem}'
      + '.lk-month h4{margin:.2rem 0 .25rem;font-size:.9rem}'
      + '.lk-month ul{list-style:none;margin:0;padding:0;font-size:.85rem}'
      + '.lk-month li{padding:.15rem 0}'
      + '.lk-month li small{display:block;font-size:.72rem;opacity:.75}'
      + '.lk-actions{margin:.7rem 0 0}'
      + '.lk-ics{min-height:40px;padding:.35rem .9rem;border-radius:999px;border:1px solid #9cc7d0;background:#fff;color:#1f6f7e;font:inherit;font-weight:600;font-size:.85rem;cursor:pointer}'
      + '.lk-ics:focus-visible{outline:3px solid #2a7f8f;outline-offset:2px}';
    document.head.appendChild(st);
  }

  w.DCLLake = { load: load, card: card, camsHTML: camsHTML, openCam: openCam, CAMS: CAMS, releasesHTML: releasesHTML, upcoming: upcoming, releaseLine: releaseLine, ics: ics, FULL_POOL: FULL_POOL, SAFE_WATERS: SAFE_WATERS, season: season, line: line, windWord: windWord, iceHTML: iceHTML };
})(window);
