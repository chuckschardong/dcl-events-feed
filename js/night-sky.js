/*
 * Night sky (ROADMAP A34) — one file used by the website (Weather, Events, Activities) and the guest guides.
 *
 *   NightSky.load({ lat, lng, nights: 7, passes: true }) → Promise<{
 *       nights: [{ date, score, label, emoji, text, best: {from, to}, dark: {from, to}, moon: {pct, phase, rise, set} }],
 *       aurora: null | { kp, when, text },
 *       events: [{ id, date, time, title, kind: 'natural'|'man-made', icon, text, link }],   // next 60 days
 *       passes: [{ sat, start, end, maxEl, from, to, bright, path, train }]                  // next 4 nights: ISS, Tiangong, new Starlink trains
 *   }>
 *   NightSky.css()                 → inject the shared styles once (classes start with ns-)
 *   NightSky.tonightHTML(data)     → "Tonight's sky" card
 *   NightSky.nightsHTML(data)      → 7-night strip
 *   NightSky.eventsHTML(list, n, planetarium) → list of sky events; planetarium = path to sky/index.html adds "See it in the sky" links
 *   NightSky.asEvents(data)        → sky events in the site's event format (calendar, .ics downloads)
 *
 * Everything runs in the visitor's browser with free data, no keys, no Netlify Functions:
 *   clouds/humidity — Open-Meteo · aurora — NOAA SWPC Kp forecast · space station orbits — CelesTrak
 *   (cached 12 h) + satellite.js (MIT, loaded only when passes are wanted)
 *   sun and moon — calculated here (formulas after SunCalc by Vladimir Agafonkin, BSD-2, and Meeus)
 * Curated sky events (meteor showers, launches, eclipses…) come from data/sky.json (hub/sky.json).
 * Each source fails quietly; the rest still shows.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.NightSky = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var SITE = 'https://deepcreeklake-tourism.netlify.app';
  var LAKE = { lat: 39.5097, lng: -79.3367 };
  var TZ = 'America/New_York';
  var PI = Math.PI, rad = PI / 180, dayMs = 864e5, J1970 = 2440588, J2000 = 2451545, e = rad * 23.4397;
  var sin = Math.sin, cos = Math.cos, tan = Math.tan, asin = Math.asin, atan = Math.atan2, acos = Math.acos;

  // ── sun & moon (SunCalc-style, accurate to a few minutes — plenty for "when is it dark") ──
  function toDays(d) { return d.valueOf() / dayMs - 0.5 + J1970 - J2000; }
  function ra(l, b) { return atan(sin(l) * cos(e) - tan(b) * sin(e), cos(l)); }
  function dec(l, b) { return asin(sin(b) * cos(e) + cos(b) * sin(e) * sin(l)); }
  function alt(H, phi, d) { return asin(sin(phi) * sin(d) + cos(phi) * cos(d) * cos(H)); }
  function az(H, phi, d) { return atan(sin(H), cos(H) * sin(phi) - tan(d) * cos(phi)); }
  function sidereal(d, lw) { return rad * (280.16 + 360.9856235 * d) - lw; }
  function sunCoords(d) {
    var M = rad * (357.5291 + 0.98560028 * d);
    var L = M + rad * (1.9148 * sin(M) + 0.02 * sin(2 * M) + 0.0003 * sin(3 * M)) + rad * 102.9372 + PI;
    return { dec: dec(L, 0), ra: ra(L, 0), L: L };
  }
  function moonCoords(d) {
    var L = rad * (218.316 + 13.176396 * d), M = rad * (134.963 + 13.064993 * d), F = rad * (93.272 + 13.229350 * d);
    var D = rad * (297.850 + 12.190749 * d), Ms = rad * (357.529 + 0.98560028 * d);   // main periodic terms (Meeus) for better phase times and distance
    var l = L + rad * (6.289 * sin(M) + 1.274 * sin(2 * D - M) + 0.658 * sin(2 * D) + 0.214 * sin(2 * M) - 0.186 * sin(Ms) - 0.114 * sin(2 * F));
    var b = rad * 5.128 * sin(F);
    var dt = 385001 - 20905 * cos(M) - 3699 * cos(2 * D - M) - 2956 * cos(2 * D) - 570 * cos(2 * M);
    return { ra: ra(l, b), dec: dec(l, b), dist: dt };
  }
  function sunAlt(date, lat, lng) {
    var d = toDays(date), c = sunCoords(d), H = sidereal(d, rad * -lng) - c.ra;
    return alt(H, rad * lat, c.dec) / rad;
  }
  function moonPos(date, lat, lng) {
    var d = toDays(date), c = moonCoords(d), H = sidereal(d, rad * -lng) - c.ra;
    var h = alt(H, rad * lat, c.dec);
    h = h + rad * 0.017 / tan(h + rad * 10.26 / (h + rad * 5.10));   // refraction
    return { alt: h / rad, dist: c.dist };
  }
  function moonIllum(date) {
    var d = toDays(date), s = sunCoords(d), m = moonCoords(d), sdist = 149598000;
    var phi = acos(sin(s.dec) * sin(m.dec) + cos(s.dec) * cos(m.dec) * cos(s.ra - m.ra));
    var inc = atan(sdist * sin(phi), m.dist - sdist * cos(phi));
    var angle = atan(cos(s.dec) * sin(s.ra - m.ra), sin(s.dec) * cos(m.dec) - cos(s.dec) * sin(m.dec) * cos(s.ra - m.ra));
    return { fraction: (1 + cos(inc)) / 2, phase: 0.5 + 0.5 * inc * (angle < 0 ? -1 : 1) / PI, dist: m.dist };
  }
  function phaseName(p) {
    var n = ['New moon', 'Waxing crescent', 'First quarter', 'Waxing gibbous', 'Full moon', 'Waning gibbous', 'Last quarter', 'Waning crescent'];
    return n[Math.round(p * 8) % 8];
  }

  // ── Eastern-time helpers ──
  function pad(n) { return String(n).padStart(2, '0'); }
  function etOffsetH(iso) {   // -4 in summer, -5 in winter
    var p = iso.split('-').map(Number), y = p[0];
    var nthSun = function (mon, nth) { var f = new Date(Date.UTC(y, mon, 1)).getUTCDay(); return 1 + ((7 - f) % 7) + (nth - 1) * 7; };
    var k = p[1] * 100 + p[2];
    return k >= 300 + nthSun(2, 2) && k < 1100 + nthSun(10, 1) ? -4 : -5;
  }
  function etDate(iso, hh, mm) { var o = etOffsetH(iso); return new Date(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10), hh - o, mm || 0)); }
  function etISO(d) { return d.toLocaleDateString('en-CA', { timeZone: TZ }); }
  function etTime(d) { return d.toLocaleTimeString('en-US', { timeZone: TZ, hour: 'numeric', minute: '2-digit' }); }
  function addDays(iso, n) { var p = iso.split('-').map(Number), x = new Date(Date.UTC(p[0], p[1] - 1, p[2] + n)); return x.getUTCFullYear() + '-' + pad(x.getUTCMonth() + 1) + '-' + pad(x.getUTCDate()); }
  function hourKey(d) { var o = etOffsetH(etISO(d)); var x = new Date(d.valueOf() + o * 3600e3); return x.toISOString().slice(0, 13) + ':00'; }

  // One night (evening of `iso` to next morning), in 10-minute steps
  function nightOf(iso, lat, lng) {
    var t0 = etDate(iso, 12, 0), steps = [], darkFrom = null, darkTo = null, rise = null, set = null, prevUp = null;
    for (var i = 0; i <= 144; i++) {
      var t = new Date(t0.valueOf() + i * 600e3), s = sunAlt(t, lat, lng), m = moonPos(t, lat, lng), up = m.alt > 0;
      var dark = s < -12;
      if (dark && !darkFrom) darkFrom = t;
      if (dark) darkTo = t;
      if (prevUp !== null && up !== prevUp) { if (up && !rise) rise = t; if (!up && !set) set = t; }
      prevUp = up;
      steps.push({ t: t, sun: s, moonAlt: m.alt, dark: dark });
    }
    var mid = darkFrom && darkTo ? new Date((darkFrom.valueOf() + darkTo.valueOf()) / 2) : etDate(iso, 23, 59);
    var il = moonIllum(mid);
    return { date: iso, steps: steps, dark: { from: darkFrom, to: darkTo }, moon: { pct: Math.round(il.fraction * 100), phase: phaseName(il.phase), rise: rise, set: set, fraction: il.fraction } };
  }

  // Score one night 0–100 from clouds (low clouds count most), moonlight and haze
  function scoreNight(n, wx) {
    var hours = [];
    n.steps.forEach(function (s, i) {
      if (!s.dark || i % 6) return;   // one sample per hour while it's dark
      var w = wx && wx[hourKey(s.t)];
      var cloud = w ? Math.min(100, w.low + 0.6 * w.mid + 0.3 * w.high) : null;
      var moon = s.moonAlt > 0 ? n.moon.fraction * 45 * Math.min(1, s.moonAlt / 10 + 0.3) : 0;
      var haze = w ? (w.rh >= 95 ? 15 : w.rh >= 85 ? 7 : 0) : 0;
      hours.push({ t: s.t, cloud: cloud, score: cloud == null ? null : Math.max(0, Math.min(100, 100 - cloud - moon - haze)), moonUp: s.moonAlt > 0 });
    });
    var known = hours.filter(function (h) { return h.score != null; });
    if (!known.length) return Object.assign(n, { score: null, label: 'No forecast yet', emoji: '🌌', text: 'Cloud forecast not available for this night yet.' });
    var best = 0, at = 0;
    for (var i = 0; i < known.length; i++) {
      var win = known.slice(i, i + 3), avg = win.reduce(function (a, h) { return a + h.score; }, 0) / win.length;
      if (avg > best + 0.5) { best = avg; at = i; }
    }
    var from = at, to = at + 2;
    while (from > 0 && known[from - 1].score >= best - 12) from--;
    while (to < known.length - 1 && known[to + 1].score >= best - 12) to++;
    to = Math.min(to, known.length - 1);
    var win2 = known.slice(from, to + 1), cl = win2.reduce(function (a, h) { return a + h.cloud; }, 0) / win2.length;
    var score = Math.round(best);
    var L = score >= 80 ? ['Excellent', '🌟'] : score >= 60 ? ['Good', '✨'] : score >= 40 ? ['Fair', '🌙'] : score >= 20 ? ['Poor', '☁️'] : ['Cloudy — not tonight', '☁️'];
    var sky = cl < 15 ? 'Clear skies' : cl < 40 ? 'Mostly clear' : cl < 70 ? 'Partly cloudy' : 'Cloudy';
    var moonTxt = n.moon.pct < 8 ? 'no moon to wash out the stars'
      : !win2.some(function (h) { return h.moonUp; }) ? 'the moon is down'
      : n.moon.set && n.moon.set > win2[0].t && n.moon.set < win2[win2.length - 1].t ? 'moon sets ' + etTime(n.moon.set)
      : n.moon.pct < 35 ? 'a thin crescent moon is up' : n.moon.pct < 70 ? 'a half-lit moon is up' : 'a bright ' + n.moon.pct + '% moon is up — fewer faint stars';
    return Object.assign(n, {
      score: score, label: L[0], emoji: L[1], hours: hours,
      best: { from: win2[0].t, to: new Date(win2[win2.length - 1].t.valueOf() + 3600e3) },
      text: score < 20 ? sky + ' — try another night.' : sky + ', ' + moonTxt + '. Best ' + etTime(win2[0].t) + '–' + etTime(new Date(win2[win2.length - 1].t.valueOf() + 3600e3)) + '.'
    });
  }

  // ── moon phases for the sky calendar (refined to the minute) ──
  function phaseAt(t) { return moonIllum(t).phase; }
  function moonPhases(fromDate, days) {
    var out = [], step = 6 * 3600e3, t = fromDate.valueOf(), end = t + days * dayMs, prev = phaseAt(new Date(t));
    for (t += step; t <= end; t += step) {
      var p = phaseAt(new Date(t));
      var full = prev < 0.5 && p >= 0.5, nw = prev > 0.9 && p < 0.1;
      if (full || nw) {
        var a = t - step, b = t, target = full ? 0.5 : 1;
        for (var k = 0; k < 30; k++) { var m = (a + b) / 2, pm = phaseAt(new Date(m)); if (!full && pm < 0.5) pm += 1; if (pm < target) a = m; else b = m; }
        var when = new Date((a + b) / 2);
        out.push({ type: full ? 'full' : 'new', t: when, dist: moonIllum(when).dist });
      }
      prev = p;
    }
    return out;
  }
  var MOON_NAMES = ['Wolf', 'Snow', 'Worm', 'Pink', 'Flower', 'Strawberry', 'Buck', 'Sturgeon', 'Harvest', "Hunter's", 'Beaver', 'Cold'];
  function fullMoonName(t) {
    var m = +etISO(t).slice(5, 7) - 1, d = +etISO(t).slice(8, 10);
    // Harvest Moon = the full moon nearest the September equinox (late Sep or early Oct)
    if ((m === 8 && d >= 8) || (m === 9 && d <= 7)) return 'Harvest';
    if (m === 9) return "Hunter's";
    return MOON_NAMES[m];
  }

  // ── data sources ──
  function getJSON(url) { return fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }
  function cache(key, hours, make) {
    try { var c = JSON.parse(localStorage.getItem(key) || 'null'); if (c && Date.now() - c.at < hours * 3600e3) return Promise.resolve(c.v); } catch (x) {}
    return make().then(function (v) { try { localStorage.setItem(key, JSON.stringify({ at: Date.now(), v: v })); } catch (x) {} return v; });
  }
  function clouds(lat, lng) {
    var url = 'https://api.open-meteo.com/v1/forecast?latitude=' + lat + '&longitude=' + lng
      + '&hourly=cloud_cover_low,cloud_cover_mid,cloud_cover_high,relative_humidity_2m&forecast_days=9&timezone=America%2FNew_York';
    return getJSON(url).then(function (j) {
      var h = j.hourly, map = {};
      h.time.forEach(function (t, i) { map[t] = { low: h.cloud_cover_low[i] || 0, mid: h.cloud_cover_mid[i] || 0, high: h.cloud_cover_high[i] || 0, rh: h.relative_humidity_2m[i] || 0 }; });
      return map;
    });
  }
  function aurora() {
    return getJSON('https://services.swpc.noaa.gov/products/noaa-planetary-k-index-forecast.json').then(function (j) {
      var rows = Array.isArray(j[0]) ? j.slice(1).map(function (r) { return { time_tag: r[0], kp: +r[1], observed: r[2] }; }) : j;
      var now = Date.now(), soon = rows.filter(function (r) { var t = Date.parse(r.time_tag + 'Z'); return r.observed !== 'observed' && t > now - 3 * 3600e3 && t < now + 3 * dayMs; });
      var top = soon.sort(function (a, b) { return b.kp - a.kp; })[0];
      if (!top || top.kp < 6) return null;   // aurora needs a strong storm to reach Maryland
      var t = new Date(top.time_tag + 'Z');
      return { kp: Math.round(top.kp * 10) / 10, when: t,
        text: (top.kp >= 7 ? 'Strong geomagnetic storm forecast — real chance of northern lights' : 'Geomagnetic storm forecast — northern lights possible low on the northern horizon')
          + ' around ' + t.toLocaleString('en-US', { timeZone: TZ, weekday: 'short', hour: 'numeric' }) + ' (Kp ' + (Math.round(top.kp * 10) / 10) + '). Find a dark spot with a clear view north; phone cameras often see more than your eyes.' };
    });
  }
  function skyData() {
    if (typeof window !== 'undefined' && window.HUB_SKY) return Promise.resolve(window.HUB_SKY);
    // free data feed first (ROADMAP A39: updated without a Netlify deploy), then the site's own copy
    return getJSON('https://cdn.jsdelivr.net/gh/chuckschardong/dcl-events-feed@main/sky.json?v=' + Math.floor(Date.now() / 6e5))
      .catch(function () { return getJSON(SITE + '/data/sky.json'); }).catch(function () { return {}; });
  }

  // ── space station passes (ISS, Tiangong) ──
  var SATS = [{ id: 25544, name: 'International Space Station', short: 'ISS', bright: true }, { id: 48274, name: 'Tiangong (China space station)', short: 'Tiangong', bright: false }];
  function loadSatLib() {
    if (typeof window === 'undefined') return Promise.reject(new Error('browser only'));
    if (window.satellite) return Promise.resolve(window.satellite);
    return new Promise(function (ok, no) {
      var s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/satellite.js/5.0.0/satellite.min.js';
      s.onload = function () { window.satellite ? ok(window.satellite) : no(new Error('no satellite.js')); }; s.onerror = no; document.head.appendChild(s);
    });
  }
  function tle(id) {
    return cache('dcl-sky-tle-' + id, 12, function () {
      return fetch('https://celestrak.org/NORAD/elements/gp.php?CATNR=' + id + '&FORMAT=TLE').then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
        .then(function (t) { var l = t.trim().split(/\r?\n/); if (l.length < 3) throw new Error('bad TLE'); return [l[1].trim(), l[2].trim()]; });
    });
  }
  var COMPASS = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  function compass(deg) { return COMPASS[Math.round(((deg % 360) + 360) % 360 / 22.5) % 16]; }
  // ── new Starlink launches ──
  // CelesTrak publishes one orbit file per launch (from SpaceX). A launch looks like a "train" only for its first days,
  // so older ones are left out. Satellites launched since July 2026 have 6-digit numbers, which don't fit the old TLE
  // format, so the file is read as CSV and rebuilt as a TLE with a placeholder number.
  var CT = 'https://celestrak.org/NORAD/elements/supplemental/', TRAIN_DAYS = 3;
  function expo(x) { x = +x || 0; if (!x) return ' 00000+0'; var e = Math.floor(Math.log(Math.abs(x)) / Math.LN10) + 1, m = Math.round(Math.abs(x) / Math.pow(10, e) * 1e5); if (m >= 1e5) { m = 1e4; e++; } return (x < 0 ? '-' : ' ') + ('0000' + m).slice(-5) + (e < 0 ? '-' : '+') + Math.abs(e); }
  function toTLE(r) {
    var ep = new Date(r.EPOCH.slice(0, 23) + 'Z'), y = ep.getUTCFullYear(), doy = (ep - Date.UTC(y, 0, 1)) / dayMs + 1, nd = +r.MEAN_MOTION_DOT || 0;
    function f(x, w, d) { return ('            ' + (+x).toFixed(d)).slice(-w); }
    function z(x, w, d) { return ('000000000000' + (+x).toFixed(d)).slice(-w); }
    return [('1 99999U 26001A   ' + ('0' + y % 100).slice(-2) + z(doy, 12, 8) + ' ' + (nd < 0 ? '-' : ' ') + Math.abs(nd).toFixed(8).slice(1) + ' ' + expo(r.MEAN_MOTION_DDOT) + ' ' + expo(r.BSTAR) + ' 0  9990'),
      '2 99999 ' + f(r.INCLINATION, 8, 4) + ' ' + f(r.RA_OF_ASC_NODE, 8, 4) + ' ' + (+r.ECCENTRICITY).toFixed(7).slice(2) + ' ' + f(r.ARG_OF_PERICENTER, 8, 4) + ' ' + f(r.MEAN_ANOMALY, 8, 4) + ' ' + f(r.MEAN_MOTION, 11, 8) + '    10'];
  }
  function text(url) { return fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); }); }
  function trains() {
    return cache('dcl-sky-trains-1', 6, function () {
      return text(CT).then(function (h) {
        var files = [], m, re = /FILE=(starlink-g\d+-\d+)&(?:amp;)?FORMAT=csv/gi;   // skips backup launch times (…b1, b2)
        while ((m = re.exec(h))) if (files.indexOf(m[1]) < 0) files.push(m[1]);
        return Promise.all(files.slice(0, 5).map(function (f) {
          return text(CT + 'sup-gp.php?FILE=' + f + '&FORMAT=csv').then(function (t) {
            var L = t.trim().split(/\r?\n/).map(function (x) { return x.split(','); }), rows = L.slice(1).map(function (v) { var o = {}; L[0].forEach(function (k, i) { o[k] = v[i]; }); return o; });
            var r = rows.filter(function (x) { return /SINGLE/.test(x.OBJECT_NAME); })[0] || rows[0]; if (!r || !r.EPOCH) return null;
            var name = f.replace('starlink-g', 'G');
            return { group: name, epoch: Date.parse(r.EPOCH.slice(0, 23) + 'Z'), planned: new RegExp('Starlink\\s+' + name + '\\s+Pre-Launch', 'i').test(h.replace(/<[^>]*>/g, ' ')), tle: toTLE(r) };
          }).catch(function () { return null; });
        }));
      }).then(function (a) { return a.filter(Boolean); });
    });
  }

  // Each pass: { sat, short, start, end, maxEl, from, to, minutes, bright, path: [[ms, azimuth, height, sunlit 0/1], …] }
  // plus train: true, group, planned for Starlink. start/end = the part you can see (dark sky, sunlit, above 10°);
  // path = the whole arc from horizon to horizon, for the planetarium.
  function passes(lat, lng, nights) {
    return loadSatLib().then(function (S) {
      var fixed = SATS.map(function (sat) { return tle(sat.id).then(function (l) { return { sat: sat, rec: S.twoline2satrec(l[0], l[1]) }; }).catch(function () { return null; }); });
      var tr = trains().then(function (a) {
        return a.map(function (t) { return { sat: { name: 'Starlink train', short: 'Starlink', bright: false }, rec: S.twoline2satrec(t.tle[0], t.tle[1]), train: t, from: t.epoch + 30 * 6e4, to: t.epoch + TRAIN_DAYS * dayMs }; });
      }).catch(function () { return []; });
      return Promise.all(fixed.concat(tr)).then(function (r) {
        var recs = [].concat.apply([], r).filter(Boolean), gd = { latitude: lat * rad, longitude: lng * rad, height: 0.75 }, out = [];
        var now = Date.now(), last = now + nights * dayMs, step = 20e3, Re = 6371;
        function look(rec, t) {
          var date = new Date(t), pv = S.propagate(rec, date); if (!pv || !pv.position) return null;
          var a = S.ecfToLookAngles(gd, S.eciToEcf(pv.position, S.gstime(date)));
          return { t: t, az: (a.azimuth / rad + 360) % 360, el: a.elevation / rad, p: pv.position };
        }
        function sunlit(l) {
          var sc = sunCoords(toDays(new Date(l.t))), sx = cos(sc.dec) * cos(sc.ra), sy = cos(sc.dec) * sin(sc.ra), sz = sin(sc.dec), p = l.p, dot = p.x * sx + p.y * sy + p.z * sz;
          return dot > 0 || Math.sqrt(Math.pow(p.x - dot * sx, 2) + Math.pow(p.y - dot * sy, 2) + Math.pow(p.z - dot * sz, 2)) > Re;   // not in Earth's shadow
        }
        function arc(rec, mid) {
          var a = [], l, t; function pt(l) { return [l.t, Math.round(l.az * 100) / 100, Math.round(l.el * 100) / 100, sunlit(l) ? 1 : 0]; }
          for (t = mid; (l = look(rec, t)) && l.el > 0 && mid - t < 9e5; t -= 1e4) a.unshift(pt(l));
          for (t = mid + 1e4; (l = look(rec, t)) && l.el > 0 && t - mid < 9e5; t += 1e4) a.push(pt(l));
          return a;
        }
        recs.forEach(function (o) {
          var cur = null;
          function done() {
            if (cur && cur.end - cur.start >= 60e3 && (!o.train || cur.maxEl >= 20)) { cur.path = arc(o.rec, cur.start.valueOf()); out.push(cur); }
            cur = null;
          }
          for (var t = Math.max(now, o.from || 0); t < Math.min(last, o.to || last); t += step) {
            var l = look(o.rec, t); if (!l) continue;
            if (l.el > 10 && sunAlt(new Date(t), lat, lng) < -6 && sunlit(l)) {
              if (!cur) { cur = { sat: o.sat.name, short: o.sat.short, start: new Date(t), maxEl: l.el, from: compass(l.az), to: '', bright: o.sat.bright }; if (o.train) { cur.train = true; cur.group = o.train.group; cur.planned = o.train.planned; } }
              if (l.el > cur.maxEl) cur.maxEl = l.el;
              cur.end = new Date(t); cur.to = compass(l.az);
            } else done();
          }
          done();
        });
        return out.map(function (p) { p.maxEl = Math.round(p.maxEl); p.minutes = Math.max(1, Math.round((p.end - p.start) / 60e3)); return p; })
          .sort(function (a, b) { return a.start - b.start; });
      });
    });
  }

  // ── sky events for the calendar ──
  function buildEvents(sky, from, days) {
    var out = [], fromISO = etISO(from), toISO = addDays(fromISO, days);
    moonPhases(new Date(from.valueOf() - dayMs), days + 2).forEach(function (m) {
      var iso = etISO(m.t); if (iso < fromISO || iso > toISO) return;
      if (m.type === 'full') {
        var sup = m.dist < 363000, name = fullMoonName(m.t) + ' Moon';
        out.push({ id: 'sky-full-' + iso, date: iso, time: null, kind: 'natural', icon: sup ? '🌕✨' : '🌕', title: (sup ? 'Supermoon — ' : 'Full ') + name,
          text: 'Full around ' + etTime(m.t) + '. Best for moonlit walks and lake reflections at moonrise; the bright moon hides faint stars for a few nights.' + (sup ? ' A supermoon looks a little larger and brighter than usual.' : '') });
      } else {
        out.push({ id: 'sky-new-' + iso, date: iso, time: null, kind: 'natural', icon: '🌑', title: 'New moon — darkest skies of the month',
          text: 'No moonlight for the next few nights: the best time to see the Milky Way and faint stars. Check the stargazing score for clouds.' });
      }
    });
    (sky.meteorShowers || []).forEach(function (s) {
      if (s.peak < addDays(fromISO, -1) || s.peak > toISO) return;
      var il = moonIllum(etDate(addDays(s.peak, 1), 2, 0)).fraction;
      var act = activeText(s);
      // the peak night plus the night before and after — rates are good for a few nights around the maximum (IMO)
      var dates = [addDays(s.peak, -1), s.peak, addDays(s.peak, 1)].filter(function (d) { return d >= fromISO && d <= toISO; });
      out.push({ id: 'sky-' + String(s.name).toLowerCase().replace(/[^a-z]+/g, '-') + '-' + s.peak, date: s.peak, dates: dates, time: s.bestHours || 'After midnight', kind: 'natural', icon: '🌠',
        title: s.name + ' meteor shower peak',
        text: (s.text || '') + (s.rate ? ' Up to about ' + s.rate + ' meteors an hour under dark skies at the peak.' : '') + ' Peak night: ' + niceDate(s.peak) + '–' + niceDate(addDays(s.peak, 1)).replace(/^\w+ /, '') + '; the nights just before and after are good too.' + act + ' Moon at the peak: ' + Math.round(il * 100) + '% lit' + (il > 0.6 ? ' — it will wash out fainter meteors.' : il < 0.25 ? ' — great dark-sky conditions.' : '.'),
        link: s.link || null, peak: s.peak, active: s.active || null });
    });
    (sky.events || []).forEach(function (x) {
      if (!x.date || x.date < fromISO || x.date > toISO) return;
      out.push({ id: x.id || 'sky-' + x.date + '-' + String(x.title).toLowerCase().replace(/[^a-z]+/g, '-').slice(0, 30), date: x.date, time: x.time || null,
        kind: x.kind || 'natural', icon: x.icon || (x.kind === 'man-made' ? '🚀' : '🔭'), title: x.title, text: x.text || '', link: x.link || null });
    });
    return out.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
  }

  function niceDate(iso) { return new Date(iso + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); }
  function activeText(s) { return s.active && s.active[0] && s.active[1] ? ' Active ' + niceDate(s.active[0]) + ' – ' + niceDate(s.active[1]) + ' (a few meteors an hour away from the peak).' : ''; }
  // meteor showers going on during a night: [{ name, peak, daysToPeak, rate }]
  function showersOn(sky, iso) {
    return (sky.meteorShowers || []).filter(function (s) {
      var a = s.active && s.active[0] ? s.active[0] : addDays(s.peak, -2), b = s.active && s.active[1] ? s.active[1] : addDays(s.peak, 2);
      return iso >= a && iso <= b;
    }).map(function (s) {
      var d = Math.round((Date.parse(s.peak + 'T12:00:00Z') - Date.parse(iso + 'T12:00:00Z')) / dayMs);
      return { name: s.name, peak: s.peak, daysToPeak: d, rate: s.rate || null };
    });
  }

  // ── main entry ──
  function load(o) {
    o = o || {};
    var lat = o.lat || LAKE.lat, lng = o.lng || LAKE.lng, n = o.nights || 7, today = etISO(new Date());
    var nights = [];
    for (var i = 0; i < n; i++) nights.push(nightOf(addDays(today, i), lat, lng));
    var pC = o.forecast === false ? Promise.resolve(null) : clouds(lat, lng).catch(function () { return null; });
    var pA = o.forecast === false ? Promise.resolve(null) : aurora().catch(function () { return null; });
    var pS = skyData();
    var pP = o.passes === false ? Promise.resolve([]) : passes(lat, lng, o.passNights || 4).catch(function () { return []; });
    return Promise.all([pC, pA, pS, pP]).then(function (r) {
      nights.forEach(function (x) { scoreNight(x, r[0]); delete x.steps; x.showers = showersOn(r[2] || {}, x.date); });
      return { nights: nights, aurora: r[1], events: buildEvents(r[2] || {}, new Date(), o.eventDays || 60), passes: r[3], sky: r[2] || {} };
    });
  }

  // ── shared look ──
  var CSS = '.ns-card{border-radius:14px;padding:16px 18px;background:linear-gradient(135deg,#0b1d33 0%,#18355a 60%,#24507a 100%);color:#eef3fb;position:relative;overflow:hidden}'
    + '.ns-card:before{content:"";position:absolute;inset:0;background-image:radial-gradient(1px 1px at 12% 22%,#fff8,transparent),radial-gradient(1px 1px at 72% 18%,#fff9,transparent),radial-gradient(1.5px 1.5px at 40% 70%,#fff7,transparent),radial-gradient(1px 1px at 88% 60%,#fff8,transparent),radial-gradient(1px 1px at 26% 82%,#fff6,transparent);pointer-events:none}'
    + '.ns-top{display:flex;align-items:center;gap:14px;position:relative}.ns-score{flex:0 0 auto;width:68px;height:68px;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;border:3px solid #e9a84c;background:#0b1d33aa}'
    + '.ns-score b{font-size:24px;line-height:1;color:#fff}.ns-score small{font-size:9px;letter-spacing:.06em;text-transform:uppercase;color:#cfd9ea}'
    + '.ns-top h3{margin:0;color:#fff;font-size:18px}.ns-top p{margin:2px 0 0;color:#d6e0ef;font-size:14px;line-height:1.45}'
    + '.ns-facts{display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:10px;font-size:12.5px;color:#cfd9ea;position:relative}'
    + '.ns-alert{margin-top:10px;background:#2c6b3c;border:1px solid #7ee2a0;border-radius:10px;padding:8px 10px;font-size:13px;position:relative}'
    + '.ns-nights{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;margin-top:12px}.ns-n{text-align:center;border-radius:10px;padding:6px 2px;background:#f2f5fa;font-size:12px;color:#334}'
    + '.ns-n b{display:block;font-size:12px;color:#1a3a5c}.ns-n i{display:block;font-style:normal;font-size:18px;font-weight:800}.ns-n.g{background:#e3f6e9}.ns-n.e{background:#d2f0dc}.ns-n.p{background:#eef0f3;color:#889}'
    + '.ns-list{list-style:none;margin:10px 0 0;padding:0;display:grid;gap:8px}.ns-ev{display:flex;gap:10px;align-items:flex-start;border:1px solid #e2e8f0;border-radius:10px;padding:8px 10px;background:#fff}'
    + '.ns-ev .i{font-size:20px;line-height:1.2;flex:0 0 28px;text-align:center}.ns-ev b{display:block;color:#1a3a5c;font-size:14px}.ns-ev small{display:block;color:#556;font-size:12.5px;line-height:1.45}'
    + '.ns-ev .d{font-size:11px;font-weight:800;color:#2a7f8f;text-transform:uppercase;letter-spacing:.04em}.ns-tag{font-size:10px;font-weight:800;border-radius:999px;padding:1px 7px;margin-left:6px;background:#eef2ff;color:#3b4b9b;vertical-align:middle}.ns-tag.mm{background:#fff1e6;color:#9a4a12}'
    + '@media(max-width:520px){.ns-nights{grid-template-columns:repeat(4,minmax(0,1fr))}}';
  function css() {
    if (typeof document === 'undefined' || document.getElementById('ns-css')) return;
    var s = document.createElement('style'); s.id = 'ns-css'; s.textContent = CSS; document.head.appendChild(s);
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function dayLabel(iso, i) { return i === 0 ? 'Tonight' : new Date(iso + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short' }); }
  // only mention moonrise/moonset when it happens during the evening or night
  function inNight(n, t) { return !!(t && n.dark.from && t >= n.dark.from - 2 * 3600e3 && t <= n.dark.to.valueOf() + 3600e3); }
  function tonightHTML(data, opts) {
    var n = data.nights[0], o = opts || {};
    var pass = (data.passes || []).filter(function (p) { return etISO(p.start) === n.date || (p.start - Date.now() < 30 * 3600e3 && p.start > Date.now()); })[0];
    return '<div class="ns-card"><div class="ns-top"><div class="ns-score"><b>' + (n.score == null ? '–' : n.score) + '</b><small>of 100</small></div>'
      + '<div><h3>' + (o.title || 'Tonight\'s sky') + ': ' + esc(n.label) + ' ' + n.emoji + '</h3><p>' + esc(n.text) + '</p></div></div>'
      + '<div class="ns-facts"><span>🌙 ' + esc(n.moon.phase) + ' · ' + n.moon.pct + '% lit</span>'
      + (inNight(n, n.moon.rise) ? '<span>Moonrise ' + etTime(n.moon.rise) + '</span>' : '') + (inNight(n, n.moon.set) ? '<span>Moonset ' + etTime(n.moon.set) + '</span>' : '')
      + (n.dark.from ? '<span>🌌 Dark ' + etTime(n.dark.from) + ' – ' + etTime(n.dark.to) + '</span>' : '') + '</div>'
      + (n.showers && n.showers.length ? '<div class="ns-alert" style="background:#3b2a63;border-color:#b89cff">🌠 ' + n.showers.map(function (s) {
          return s.name + ' meteor shower ' + (s.daysToPeak === 0 ? '<b>peaks tonight</b>' : Math.abs(s.daysToPeak) === 1 ? (s.daysToPeak > 0 ? 'peaks <b>tomorrow night</b>' : 'peaked last night — still good tonight') : s.daysToPeak > 0 ? 'is active — peak in ' + s.daysToPeak + ' nights (' + niceDate(s.peak) + ')' : 'is winding down (peaked ' + niceDate(s.peak) + ')');
        }).join(' · ') + (n.showers.some(function (s) { return Math.abs(s.daysToPeak) <= 1; }) ? '. Best after the moon sets, away from lights.' : '. Expect a few meteors an hour until the peak.') + '</div>' : '')
      + (pass ? '<div class="ns-alert" style="background:#22406b;border-color:#8fb6ff">🛰 ' + (pass.train ? 'A Starlink train' : esc(pass.short)) + ' flies over ' + (etISO(pass.start) === n.date ? 'tonight' : 'soon') + ' at ' + etTime(pass.start) + ' — look ' + pass.from + ', it crosses to the ' + pass.to + ' (about ' + pass.minutes + ' min, ' + pass.maxEl + '° high' + (pass.bright ? ', very bright' : '') + ').</div>' : '')
      + (data.aurora ? '<div class="ns-alert">🟢 ' + esc(data.aurora.text) + '</div>' : '')
      + '</div>';
  }
  function nightsHTML(data) {
    return '<div class="ns-nights">' + data.nights.map(function (n, i) {
      var c = n.score == null ? 'p' : n.score >= 80 ? 'e' : n.score >= 60 ? 'g' : n.score < 30 ? 'p' : '';
      var sh = (n.showers || []).slice().sort(function (a, b) { return Math.abs(a.daysToPeak) - Math.abs(b.daysToPeak); })[0];
      var mark = sh ? '<span style="display:block;font-size:10.5px;color:#5b3d86;font-weight:700" title="' + esc(sh.name) + ' meteor shower">🌠' + (sh.daysToPeak === 0 ? ' peak' : Math.abs(sh.daysToPeak) === 1 ? ' near peak' : '') + '</span>' : '';
      return '<div class="ns-n ' + c + '" title="' + esc(n.text + (sh ? ' · ' + sh.name + ' meteor shower active' : '')) + '"><b>' + dayLabel(n.date, i) + '</b><i>' + (n.score == null ? '–' : n.score) + '</i>' + (n.score == null ? 'later' : esc(n.label.split(' ')[0])) + mark + '</div>';
    }).join('') + '</div>';
  }
  // planetarium page (sky/index.html) opened on this item: calendar items by id, flyovers by exact time
  function skyLink(x) { var m = /^sky-pass-.*-(\d+)$/.exec(x.id || ''); return m ? '?at=' + m[1] : '?event=' + encodeURIComponent(x.id); }
  function eventsHTML(list, max, planetarium) {
    return '<ul class="ns-list">' + list.slice(0, max || 8).map(function (x) {
      var d = new Date(x.date + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
      return '<li class="ns-ev"><span class="i">' + x.icon + '</span><div><span class="d">' + d + (x.time ? ' · ' + esc(x.time) : '') + '</span><b>' + esc(x.title)
        + '<span class="ns-tag' + (x.kind === 'man-made' ? ' mm' : '') + '">' + (x.kind === 'man-made' ? '🛰 Man-made' : '🌠 Natural') + '</span></b><small>' + esc(x.text)
        + (x.link ? ' <a href="' + esc(x.link) + '" target="_blank" rel="noopener">More ↗</a>' : '') + '</small>'
        + (planetarium ? '<a href="' + esc(planetarium + skyLink(x)) + '" style="display:inline-block;margin-top:4px;font-size:13px;font-weight:700;color:#1f6f78">See it in the sky →</a>' : '') + '</div></li>';
    }).join('') + '</ul>';
  }
  // passes as list items (same look as events)
  function passesAsEvents(data) {
    return (data.passes || []).map(function (p) {
      return { id: 'sky-pass-' + p.short + '-' + p.start.valueOf(), date: etISO(p.start), time: etTime(p.start), kind: 'man-made', icon: '🛰',
        title: p.sat + ' flyover', text: 'Look ' + p.from + ' at ' + etTime(p.start) + '; it glides to the ' + p.to + ' in about ' + p.minutes + ' min, up to ' + p.maxEl + '° high. '
          + (p.train ? 'A line of small lights from a new launch' + (p.planned ? ', if it goes up on schedule' : '') + '. The time can be off by a few minutes, so start looking early.' : 'Looks like a bright, steady star moving fast — no blinking lights.') };
    });
  }
  // sky events in the site's event format, so the Events calendar and .ics downloads can use them
  function asEvents(data) {
    return data.events.map(function (x) {
      return { id: x.id, type: 'dated', name: x.icon.replace(/✨/, '') + ' ' + x.title, description: x.text + (x.link ? ' ' + x.link : ''), category: 'Night Sky',
        location: 'Anywhere with a dark, open view of the sky', town: null, website: x.link || SITE + '/sky/index.html' + skyLink(x),
        dates: (x.dates || [x.date]).map(function (d) { return { date: d, time: x.time || null, notes: x.peak ? (d === x.peak ? 'Peak night' : d < x.peak ? 'Night before the peak' : 'Night after the peak') : null }; }),
        tags: ['night sky', x.kind], seasons: [], status: 'active', local: false, sky: true };
    });
  }

  return { load: load, css: css, tonightHTML: tonightHTML, nightsHTML: nightsHTML, eventsHTML: eventsHTML, asEvents: asEvents, passesAsEvents: passesAsEvents,
    sunAlt: sunAlt, moonPos: moonPos, moonIllum: moonIllum, moonPhases: moonPhases, nightOf: nightOf, scoreNight: scoreNight, buildEvents: buildEvents, etTime: etTime, etISO: etISO, LAKE: LAKE };
});
