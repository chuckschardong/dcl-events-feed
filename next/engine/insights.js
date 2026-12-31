/* Guest Insights for hosts (ROADMAP GA8, 2026-12-22).
 *
 *  What to do this month · Your next 90 days · Trends · What guests liked · Monthly email
 *
 * Loaded only when a host opens Insights in the Host corner (guide.js gsInsights). The same code writes the monthly
 * emails (scripts/host-monthly.mjs), so the screen and the email always agree.
 *   outlook(events, sky, today, EU)  -> { weeks:[{from,to,holiday,draws,music,sky}], later:[…] }   no guest data needed
 *   actions(j, out, ctx)             -> up to 3 things worth doing
 *   email(j, out, ctx)               -> { subject, text }
 *   addOpen(out, data, today)        -> marks each week with the home's open nights (GD58); demoOpen(today) for the sample
 *   render(box, j, ctx)              -> the screen
 * Local reasons come only from our events calendar, the public-holiday calendar and moon and meteor dates. It never
 * says demand will be high. Open nights come from the home's own calendar and are never public.
 */
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else root.GuideInsights = make(); })(this, function () {
  'use strict';
  var MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], DAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function D(iso) { var p = iso.split('-'); return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])); }
  function I(d) { return d.toISOString().slice(0, 10); }
  function add(iso, n) { return I(new Date(D(iso).getTime() + n * 864e5)); }
  function md(iso, short) { var d = D(iso), m = MON[d.getUTCMonth()]; return (short ? m.slice(0, 3) : m) + ' ' + d.getUTCDate(); }
  function wd(iso) { return DAY[D(iso).getUTCDay()]; }
  function range(a, b, short) { return a === b ? md(a, short) : md(a, short) + (a.slice(0, 7) === b.slice(0, 7) ? '–' + D(b).getUTCDate() : ' – ' + md(b, short)); }
  function n0(v) { return v == null ? 0 : +v; }
  function many(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }

  // ── public holidays that fill weekends ──
  function nth(y, m, dow, n) { var f = new Date(Date.UTC(y, m, 1)).getUTCDay(); return I(new Date(Date.UTC(y, m, 1 + (dow - f + 7) % 7 + (n - 1) * 7))); }
  function lastMon(y, m) { var l = new Date(Date.UTC(y, m + 1, 0)); return I(new Date(Date.UTC(y, m + 1, 0 - (l.getUTCDay() + 6) % 7))); }
  function easter(y) { var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, g = Math.floor((8 * b + 13) / 25), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), x = h + l - 7 * m + 114; return I(new Date(Date.UTC(y, Math.floor(x / 31) - 1, x % 31 + 1))); }
  function holidays(y) {
    return [[y + '-01-01', 'New Year\'s'], [nth(y, 0, 1, 3), 'Martin Luther King Jr. Day weekend'], [y + '-02-14', 'Valentine\'s Day'], [nth(y, 1, 1, 3), 'Presidents\' Day weekend'], [easter(y), 'Easter'], [nth(y, 4, 0, 2), 'Mother\'s Day'], [nth(y, 5, 0, 3), 'Father\'s Day'],
      [lastMon(y, 4), 'Memorial Day weekend'], [y + '-06-19', 'Juneteenth'], [y + '-07-04', 'Fourth of July'], [nth(y, 8, 1, 1), 'Labor Day weekend'], [nth(y, 9, 1, 2), 'Columbus Day weekend'],
      [y + '-10-31', 'Halloween'], [y + '-11-11', 'Veterans Day'], [add(nth(y, 10, 4, 4), 1), 'Thanksgiving weekend'], [y + '-12-25', 'Christmas'], [y + '-12-31', 'New Year\'s']];
  }
  // New moons (Meeus, main terms; good to about an hour)
  function newMoons(from, to) {
    var out = [], r = Math.PI / 180, k = Math.floor((D(from).getTime() / 864e5 + 2440587.5 - 2451550.1) / 29.530588861) - 1, end = D(to).getTime() + 864e5;
    for (var i = 0; i < 16; i++, k++) {
      var M = (2.5534 + 29.1053567 * k) * r, P = (201.5643 + 385.81693528 * k) * r, F = (160.7108 + 390.67050284 * k) * r;
      var jd = 2451550.09766 + 29.530588861 * k - 0.4072 * Math.sin(P) + 0.17241 * Math.sin(M) + 0.01608 * Math.sin(2 * P) + 0.01039 * Math.sin(2 * F);
      var t = (jd - 2440587.5) * 864e5 - 5 * 36e5, iso = I(new Date(t));   // Eastern date
      if (t > end) break; if (iso >= from && iso <= to) out.push(iso);
    }
    return out;
  }

  // ── which events are a reason to book ──
  var CAT = { Festival: 4, Holiday: 3, 'Outdoors & Nature': 2, Music: 1, 'Arts & Theater': 1, 'Food & Drink': 1, Market: 1, 'Sports & Fitness': 1, 'Family & Kids': 1 };
  var BIG = /festival|fest\b|fireworks|parade|new year'?s eve|first day (fossil )?hike|carnival|county fair|ball drop|season opens|craft show|winter classic/i;
  var NOT = /zumba|yoga|\btap with|training|meeting|\bclass(es)?\b|\bprogram\b|support group|auction|\bservice\b|trip preview|chamber|\bbook(s|store)?\b|vfrd|bingo|trivia|karaoke|take-a-hike|meditation|brunch|ladies night|library/i;
  var SIGNATURE = [{ name: 'Deep Creek Lake Art, Wine & Spirits Festival', month: 9, re: /art,? wine/i }, { name: 'Autumn Glory Festival', month: 10, re: /^(\d+\w* annual )?autumn glory festival/i }];
  function miles(e) { if (e.lat == null || e.lng == null) return null; var r = Math.PI / 180, a = 39.52, b = -79.32, x = (e.lng - b) * r * Math.cos(a * r), y = (e.lat - a) * r; return Math.sqrt(x * x + y * y) * 3959; }
  function score(e) { var m = miles(e); return (CAT[e.category] || 0) + (BIG.test(e.category === 'Music' ? e.name.replace(/parade/i, '') : e.name) ? 3 : 0) - (NOT.test(e.name) ? 6 : 0) - (m != null && m > 28 ? 2 : 0); }
  function monthOnly(e) { return e.type !== 'dated' && e.schedule && !e.schedule.dayOfWeek && !(e.dates || []).length; }   // "December and January": no exact days
  function outlook(events, sky, today, EU) {
    var L = EU.cleanList(events || []).events.filter(function (e) { return e.status !== 'removed' && e.status !== 'cancelled' && !EU.audienceOf(e).local; });
    var end = add(today, 90), H = holidays(+today.slice(0, 4)).concat(holidays(+today.slice(0, 4) + 1)), moons = newMoons(today, end), showers = sky && sky.meteorShowers || [];
    var weeks = [], from = today;
    while (from < end) {
      if (weeks.length && D(end) - D(from) < 4 * 864e5) break;   // no stub week at the end
      var to = add(from, (4 - D(from).getUTCDay() + 7) % 7); if (to > end) to = end;   // weeks run Friday to Thursday, so a holiday weekend stays together
      var seen = {}, music = 0;
      for (var d = from; d <= to; d = add(d, 1)) EU.occurrencesOn(L, d).forEach(function (o) {
        var e = o.e || o; if (monthOnly(e)) return;
        if (e.category === 'Music' && !NOT.test(e.name)) music++;
        var k = String(e.name).toLowerCase().replace(/\s*[—–(-].*$/, '').slice(0, 24); if (seen[k]) { if (seen[k].last < d) seen[k].last = d; return; }
        seen[k] = { name: String(e.name).replace(/\s*\((\d+-mile|\d+ (AM|PM)|[A-Z][a-z]{2} \d+)\)/g, '').trim(), date: d, last: d, town: e.town && !/deep creek lake/i.test(e.town) ? String(e.town).replace(/,.*$/, '') : '', s: score(e) };
      });
      var all = Object.keys(seen).map(function (x) { return seen[x]; }).filter(function (x) { return x.s > 0; }).sort(function (a, b) { return b.s - a.s || (a.date < b.date ? -1 : 1); });
      var draws = all.filter(function (x) { return x.s > 1; }).slice(0, 4); if (!draws.length) draws = all.slice(0, 2);
      var hs = H.filter(function (h) { return h[0] >= from && h[0] <= to; }).map(function (h) { return h[1]; }).filter(function (h, i, a) { return a.indexOf(h) === i; }).sort(function (a, b) { return /weekend/.test(b) - /weekend/.test(a); });   // the long weekend first
      var nm = moons.filter(function (m) { return m >= from && m <= to; })[0], ms = showers.filter(function (m) { return m.peak >= from && m.peak <= to && n0(m.rate) >= 15; })[0];
      weeks.push({ from: from, to: to, holiday: hs.join(' and '), draws: draws.sort(function (a, b) { return a.date < b.date ? -1 : 1; }), music: music,
        sky: ms ? ms.name + ' meteor shower peaks ' + md(ms.peak) : nm ? 'Darkest skies around ' + md(nm) + ' (new moon)' : '' });
      from = add(to, 1);
    }
    var later = [], got = {};
    for (var q = add(end, 1), i = 0; i < 275; i++, q = add(q, 1)) EU.occurrencesOn(L, q).forEach(function (o) {
      var e = o.e || o, g = got[e.id]; if (g) { if (g.last === add(q, -1)) g.last = q; return; }
      if (monthOnly(e) || e.type === 'recurring' || score(e) < 3) return;
      g = got[e.id] = { name: e.name, date: q, last: q, maybe: (e.dates || []).some(function (d) { return d.date === q && /approx|verify|tentative|not confirmed|updated dates/i.test(d.notes || ''); }) }; later.push(g);
    });
    // The lake's two big annual festivals always show, even before next year's dates are out (Chuck, Dec 22)
    SIGNATURE.forEach(function (f) {
      var soon = function (e) { return f.re.test(e.name) && (e.dates || []).some(function (d) { return d.date >= today; }); }; if (L.some(soon)) return;
      var y = +today.slice(0, 4), m = ('0' + f.month).slice(-2); if (today.slice(5, 7) > m) y++; later.push({ name: f.name, date: y + '-' + m + '-28', month: y + '-' + m });
    });
    later.sort(function (a, b) { return a.date < b.date ? -1 : 1; });
    // Every major holiday in the next 12 months, with the nights guests book (Chuck, Dec 25)
    var yr = add(today, 365), hol = H.concat(holidays(+today.slice(0, 4) + 2)).filter(function (h) { return h[0] > today && h[0] <= yr && !/-01-01$/.test(h[0]); }).sort(function (a, b) { return a[0] < b[0] ? -1 : 1; }).map(function (h) {
      var we = / weekend$/.test(h[1]), tg = /^Thanksgiving/.test(h[1]), ny = /-12-31$/.test(h[0]);
      return { name: ny ? 'New Year\'s Eve and Day' : h[1], from: tg ? add(h[0], -1) : we ? add(h[0], -3) : h[0], to: tg ? add(h[0], 2) : ny ? add(h[0], 1) : h[0] };
    }).sort(function (a, b) { return a.from < b.from ? -1 : a.from > b.from ? 1 : 0; });
    return { today: today, weeks: weeks, later: later.slice(0, 12), holidays: hol };
  }
  // ── open nights (GD58): from the home's own booking calendar, for the signed-in host only ──
  // data = { source, through, min, booked: [[first night, last night]], checked }. Adds w.open (ranges), w.free, w.nights to each week.
  function addOpen(out, data, today) {
    if (!out || !data || !Array.isArray(data.booked) || !data.through) return out;
    if (!data.demo && (!data.checked || (D(today) - new Date(data.checked)) / 864e5 > 7)) { out.openOld = data.checked ? I(new Date(data.checked)) : ''; return out; }   // too old to trust
    var free = function (d) { return d >= today && d <= data.through && !data.booked.some(function (b) { return d >= b[0] && d <= b[1]; }); };
    var runs = function (a, b) { var r = []; for (var d = a; d <= b; d = add(d, 1)) if (free(d)) { var l = r[r.length - 1]; if (l && add(l[1], 1) === d) l[1] = d; else r.push([d, d]); } return r; };
    var over = function (r, a, b) { return r.some(function (x) { return x[0] <= b && x[1] >= a; }); }, len = function (r) { return r.reduce(function (n, x) { return n + (D(x[1]) - D(x[0])) / 864e5 + 1; }, 0); };
    var end = add(today, 89), all = runs(today, end < data.through ? end : data.through);
    out.weeks.forEach(function (w) {
      if (w.from > data.through) return; w.open = runs(w.from, w.to); w.free = len(w.open); w.nights = (D(w.to) - D(w.from < today ? today : w.from)) / 864e5 + 1;
      w.hit = w.draws.filter(function (x) { return over(w.open, x.date, x.last); });
      w.holFree = !!w.holiday && (out.holidays || []).some(function (h) { return h.from <= w.to && h.to >= w.from && len(runs(h.from, h.to)) >= Math.min(2, (D(h.to) - D(h.from)) / 864e5 + 1); });   // one free Monday isn't a holiday weekend
    });
    (out.later || []).forEach(function (e) { var l = e.last || e.date; if (!e.month && l <= data.through) { e.free = len(runs(e.date, l)); e.nights = (D(l) - D(e.date)) / 864e5 + 1; } });
    (out.holidays || []).forEach(function (h) { if (h.to <= data.through) { var f = len(runs(h.from, h.to)); h.free = f; h.nights = (D(h.to) - D(h.from)) / 864e5 + 1; h.state = !f ? 'full' : f === h.nights ? 'open' : 'part'; } });
    var ends = 0; for (var d = today; d <= end; d = add(d, 1)) if (D(d).getUTCDay() === 5 && free(d) && free(add(d, 1))) ends++;
    var big = all.slice().sort(function (a, b) { return (D(b[1]) - D(b[0])) - (D(a[1]) - D(a[0])); })[0];
    out.open = { source: data.source, checked: data.checked, min: data.min, demo: !!data.demo, free: len(all), of: (D(end) - D(today)) / 864e5 + 1, weekends: ends, gap: big || null, runs: all };
    return out;
  }
  // Made-up dates for the sales sample: a few booked weekends and one booked week, always from today
  function demoOpen(today) {
    var fri = add(today, (5 - D(today).getUTCDay() + 7) % 7), w = function (n, a, b) { return [add(fri, 7 * n + a), add(fri, 7 * n + b)]; };
    return { demo: true, source: 'an example calendar', through: add(today, 365), min: 2, booked: [w(0, 0, 2), w(1, 0, 6), w(3, 0, 1), w(4, -1, 2), w(7, 0, 2), w(10, 0, 1)] };
  }
  function nightsText(r) { return r.map(function (x) { return range(x[0], x[1]); }).join(' and '); }
  // The colored tag on a week or a holiday: Open, some nights open, or Not available.
  function tag(free, nights) { return '<span class="gi-b ' + (!free ? 'full' : free === nights ? 'open' : 'part') + '">' + (!free ? 'Not available' : free === nights ? 'Open' : free + ' of ' + nights + ' nights open') + '</span>'; }
  function useful(w) { return w.open ? w.free >= 2 && (w.holFree || w.hit.some(function (d) { return d.s > 2; })) : strong(w); }
  function strong(w) { return !!w.holiday || w.draws.some(function (d) { return d.s > 2; }); }
  function reasons(w, openOnly) {
    return (openOnly && w.hit ? w.hit : w.draws).map(function (d) { return d.name + ' (' + wd(d.date) + ', ' + md(d.date, true) + (d.last !== d.date ? '–' + (d.last.slice(0, 7) === d.date.slice(0, 7) ? D(d.last).getUTCDate() : md(d.last, true)) : '') + (d.town ? ', ' + d.town : '') + ')'; })
      .concat(w.music > 1 ? ['Live music: ' + w.music + ' shows on the calendar'] : [], w.sky ? [w.sky] : []);
  }
  // What a picture can show: name, then day and town. Skiing every weekend goes after the one-time events
  function promoLines(w) {
    return (w.open ? w.hit : w.draws).map(function (d) { return { t: d.name, s: wd(d.date) + ', ' + md(d.date) + (d.last !== d.date ? ' – ' + md(d.last) : '') + (d.town ? ' · ' + d.town : ''), n: /night skiing/i.test(d.name) ? 1 : 0 }; }).sort(function (a, b) { return a.n - b.n; }).slice(0, 8)
      .concat(w.music > 1 ? [{ t: 'Live music around the lake', s: w.music + ' shows on the calendar' }] : [], w.sky ? [{ t: w.sky, s: 'Good stargazing if it\'s clear' }] : []);
  }
  function paste(w, house) {
    var r = reasons(w, true), when = w.open && w.open.length ? nightsText(w.open) : range(w.from, w.to);   // only what guests could really come for
    return (w.holiday && (!w.open || w.holFree) ? w.holiday + ' at Deep Creek Lake' : 'Deep Creek Lake, ' + when) + '\n\n' + (house || 'Our home') + ' still has open nights ' + when + '.'
      + (r.length ? '\n\nHappening while you\'re here:\n' + r.map(function (x) { return '• ' + x; }).join('\n') : '') + '\n\nEvery guest gets our local guide: what\'s on, what\'s open and the forecast for their stay. Check our calendar for the nights that suit you.';
  }

  // ── numbers ──
  function mKey(m) { if (m.m) return m.m; var p = String(m.month).split(' '), i = MON.indexOf(p[0]); return i < 0 ? '' : p[1] + '-' + ('0' + (i + 1)).slice(-2); }
  function months(j) {   // oldest first, with quiet months filled in
    var by = {}, ks = (j.months || []).map(function (m) { var k = mKey(m); if (k) by[k] = m; return k; }).filter(Boolean).sort(); if (!ks.length) return [];
    var out = [], y = +ks[0].slice(0, 4), m = +ks[0].slice(5), end = String(j.updated || ks[ks.length - 1]).slice(0, 7); if (end < ks[ks.length - 1]) end = ks[ks.length - 1];
    for (var g = 0; g < 60; g++) { var k = y + '-' + ('0' + m).slice(-2); if (k > end) break; var x = by[k] || {}; out.push({ k: k, phones: n0(x.phones), opens: x.held ? null : n0(x.opens), saves: x.held ? null : n0(x.saves) }); if (++m > 12) { m = 1; y++; } }
    return out;
  }
  function mName(k, yr) { return MON[+k.slice(5) - 1] + (yr ? ' ' + k.slice(0, 4) : ''); }
  // The sample's numbers are stored by month of the year, so its charts always end this month
  function demoFill(j, today) {
    if (!j || !j.byMonth) return j;
    var o = JSON.parse(JSON.stringify(j)), y = +today.slice(0, 4), m = +today.slice(5, 7), part = +today.slice(8) / 30; o.months = []; o.updated = today; o.all = Object.assign({ phones: 0, opens: 0, saves: 0 }, j.all);
    for (var i = 0; i < 15; i++) { var b = j.byMonth[m - 1], f = i === 0 ? Math.min(1, part) : i > 11 ? 0.7 : 1, x = { m: y + '-' + ('0' + m).slice(-2), phones: Math.round(b[0] * f), opens: Math.round(b[1] * f), saves: Math.round(b[2] * f) }; o.months.push(x); ['phones', 'opens', 'saves'].forEach(function (k) { o.all[k] += x[k]; }); if (--m < 1) { m = 12; y--; } }
    if (o.did) o.did.saved = o.all.saves;
    // last 8 weeks for the dashboard: each month's guests spread over its weeks, a little unevenly
    var wm = monday(today), mix = [0.9, 1.2, 0.8, 1.1, 1.25, 0.85, 1.15, 1]; o.weeks = [];
    for (var q = 7; q >= 0; q--) { var wk = add(wm, -7 * q), b2 = j.byMonth[+wk.slice(5, 7) - 1], g = mix[q] * 7 / 30 * (q ? 1 : ((D(today).getUTCDay() + 6) % 7 + 1) / 7); o.weeks.push({ w: wk, phones: Math.round(b2[0] * g), opens: Math.round(b2[1] * g), saves: Math.round(b2[2] * g) }); }
    return o;
  }
  function norm(s) { return String(s || '').toLowerCase().replace(/&/g, 'and').replace(/['’]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); }
  function same(a, b) { a = norm(a); b = norm(b); return a === b || a.length > 5 && b.indexOf(a) === 0 || b.length > 5 && a.indexOf(b) === 0; }
  function pickNames(items) { return String(items || '').replace(/\[([^\[\]]+)\]\([^\s()]+\)/g, '$1').replace(/\*\*/g, '').split('\n').map(function (l) { var p = l.split(/\s+[—–]\s+|\s+-\s+/); return (p[1] || '').trim(); }).filter(Boolean); }
  function used(p) { return n0(p.saved) + n0(p.called) + n0(p.directions) + n0(p.web); }
  function pickUse(j, picks) { var pl = j.allPlaces || j.places || []; return (picks || []).map(function (n) { var p = pl.filter(function (x) { return same(x.name, n); })[0] || {}; return { name: n, saved: n0(p.saved), called: n0(p.called), directions: n0(p.directions), used: used(p), opened: n0(p.opened) }; }); }
  // Months to compare: the last full month and the one before
  function lastFull(j, today) { var a = months(j).filter(function (m) { return m.k < today.slice(0, 7); }); return { cur: a[a.length - 1], prev: a[a.length - 2], yearAgo: a.length > 12 ? a[a.length - 13] : null }; }

  function actions(j, out, ctx) {
    var A = [], picks = ctx.picks || [], pl = j.places || [];
    if (j.detail) {
      var miss = pl.filter(function (p) { return used(p) > 2 && !picks.some(function (n) { return same(n, p.name); }); })[0];
      var topP = pl.filter(function (p) { return n0(p.saved) + n0(p.directions) > 3; })[0];
      var dead = n0(j.all && j.all.phones) >= 15 ? pickUse(j, picks).filter(function (p) { return !p.used && !p.opened; })[0] : null;
      if (topP) A.push({ t: 'Show ' + topP.name + ' in your listing', why: 'It\'s your guests\' favorite: ' + topP.saved + ' saves and ' + topP.directions + ' taps for directions. Mention it in your listing description, and add your own photo of it if you have one.', tab: 'text', b: 'Get listing text' });
      if (miss && miss !== topP) A.push({ t: 'Add ' + miss.name + ' to your picks', why: 'Guests used it ' + used(miss) + ' times and you don\'t recommend it yet.', tab: 'edit', b: 'Edit my picks' });
      else if (miss) A.push({ t: 'Add ' + miss.name + ' to your picks', why: 'Your guests\' favorite isn\'t on your own list yet.', tab: 'edit', b: 'Edit my picks' });
      if (dead) A.push({ t: 'Swap out ' + dead.name, why: 'It\'s one of your picks, but no guest has opened or saved it yet.', tab: 'edit', b: 'Edit my picks' });
      var sec = (j.sections || []).filter(function (s) { return /hot tub|arrival|check-out|house works|pets|lake/i.test(s.name); })[0];
      if (sec) A.push({ t: 'Answer "' + sec.name + '" before they ask', why: 'It\'s the house section guests open most (' + many(sec.count, 'visit') + '). Add a line about it to your check-in message.', tab: 'text', b: 'Get message text' });
    } else if (n0(j.all && j.all.phones) < 5) A.push({ t: 'Put the guide link in your check-in message', why: 'Few guests have opened the guide so far. The guest link opens it with their dates already set.', tab: 'link', b: 'Make a guest link' });
    var w = out && out.weeks.filter(function (x, i) { return (i > 0 || x.open) && useful(x); })[0], gap = out && out.open && (out.open.runs.filter(function (x) { return (D(x[1]) - D(x[0])) / 864e5 >= 6; })[0] || out.open.gap), gn = gap && (D(gap[1]) - D(gap[0])) / 864e5 + 1;
    var tip = null;
    if (out && out.open) {   // real open nights: never suggest a date that's taken
      if (w) tip = { t: 'Fill ' + nightsText(w.open), why: (w.holFree ? [w.holiday] : []).concat(w.hit.slice(0, 2).map(function (d) { return d.name; })).join(', ') + '. You have ' + many(w.free, 'open night') + ' that week. Copy the text and post it.', week: w.from, b: 'See the text' };
      else if (gap && gn >= 5) {
        var gw = out.weeks.filter(function (x) { return x.open && x.open.length && x.from <= gap[1] && x.to >= gap[0]; }), best = gw.slice().sort(function (a, b) { return b.hit.length - a.hit.length || b.free - a.free; })[0], names = []; gw.forEach(function (x) { x.hit.forEach(function (d) { if (names.indexOf(d.name) < 0) names.push(d.name); }); });
        tip = { t: 'Fill your next long gap, ' + range(gap[0], gap[1]), why: many(gn, 'open night') + ' in a row' + (names.length ? '. On then: ' + names.slice(0, 2).join(', ') : '') + '. A lower midweek rate' + (out.open.min > 2 ? ' or a shorter minimum stay' : '') + ' can help.', week: best && best.from, b: 'See the text' };
      }
    } else tip = w && { t: 'Fill ' + (w.holiday || range(w.from, w.to)), why: range(w.from, w.to) + (w.draws[0] ? ': ' + w.draws.slice(0, 2).map(function (d) { return d.name; }).join(', ') : '') + '. If you have open nights, copy the text and post it.', week: w.from, b: 'See the text' };
    return (tip ? [tip] : []).concat(A).slice(0, 3);
  }

  function email(j, out, ctx) {
    var lf = lastFull(j, ctx.today), c = lf.cur, p = lf.prev, house = ctx.house, T = [], L = [];
    var vs = function (k) { return p && p[k] != null ? ' (' + p[k] + ' in ' + mName(p.k) + ')' : ''; };
    T.push('Hi,', '', c ? 'Here\'s how guests used the ' + house + ' guide in ' + mName(c.k) + '.' : 'Your ' + house + ' guide is ready for guests. Here\'s what\'s coming up at the lake.', '');
    if (c) T.push('• ' + many(c.phones, 'guest phone') + vs('phones'), '• ' + (c.saves == null ? 'Opens and saves are held back: fewer than 5 phones, so no one guest can be picked out' : many(c.opens, 'guide open') + vs('opens') + '\n• ' + c.saves + (c.saves === 1 ? ' place or event saved' : ' places and events saved') + vs('saves')), '');
    var a = actions(j, out, ctx), one = a.filter(function (x) { return !x.week; })[0] || a[0];
    if (one) T.push('WORTH DOING THIS MONTH', one.t + '. ' + one.why, '');
    if (out.open) L.push('• ' + out.open.free + ' of your next ' + out.open.of + ' nights are open' + (out.open.gap ? '. Longest gap: ' + range(out.open.gap[0], out.open.gap[1]) : ''));
    out.weeks.slice(1).filter(useful).slice(0, 4).forEach(function (w) { var dr = w.hit || w.draws; L.push('• ' + (w.open ? nightsText(w.open) : range(w.from, w.to)) + (w.holiday && (!w.open || w.holFree) ? ', ' + w.holiday : '') + (dr.length ? ': ' + dr.slice(0, 2).map(function (d) { return d.name; }).join('; ') : '')); });
    if (L.length) T.push('DATES WORTH FILLING', L.join('\n'), '', (out.open ? 'Your' : 'Got open nights then? Your') + ' Host corner has text ready to paste, under Insights. Open it with your private link.', '');
    T.push('Want something changed in your guide? Just reply.', '', 'Chuck', 'Deep Creek Lake Tourism');
    return { subject: house + ': ' + (c ? 'your guide in ' + mName(c.k) : 'coming up at the lake'), text: T.join('\n') };
  }

  // ── screen ──
  var METRIC = { phones: 'Guest phones', saves: 'Saves', opens: 'Guide opens' };
  // Columns: rows = [{ v: number or null (held back), lab: axis label, tip: hover words, part: still counting }]
  function cols(rows, name, one, wide) {
    var W = wide || 640, H = 200, L = 34, B = 26, T = 18, n = rows.length, max = Math.max.apply(null, rows.map(function (m) { return n0(m.v); }).concat(1));
    var step = [1, 2, 5, 10, 20, 25, 50, 100, 200, 500, 1000, 2000, 5000].filter(function (s) { return max / s <= 4; })[0] || Math.ceil(max / 4), top = Math.ceil(max / step) * step, slot = (W - L) / n, bw = Math.min(24, slot * 0.62), y = function (v) { return T + (H - T - B) * (1 - v / top); };
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(name) + '">';
    for (var v = 0; v <= top; v += step) s += '<line x1="' + L + '" x2="' + W + '" y1="' + y(v) + '" y2="' + y(v) + '" class="gi-grid"/><text x="' + (L - 6) + '" y="' + (y(v) + 4) + '" text-anchor="end">' + v + '</text>';
    var hi = rows.reduce(function (b, m, i) { return n0(m.v) > n0(rows[b].v) ? i : b; }, 0);
    rows.forEach(function (m, i) {
      var x = L + slot * i + (slot - bw) / 2, h = y(0) - y(n0(m.v)), r = Math.min(4, h);
      if (h > 0) s += '<path class="gi-bar' + (m.part ? ' part' : '') + '" d="M' + x + ' ' + y(0) + 'v' + -(h - r) + 'q0 ' + -r + ' ' + r + ' ' + -r + 'h' + (bw - 2 * r) + 'q' + r + ' 0 ' + r + ' ' + r + 'v' + (h - r) + 'z"/>';
      if (m.v && (i === hi || !one && i === n - 1)) s += '<text class="gi-val" x="' + (x + bw / 2) + '" y="' + (y(m.v) - 5) + '" text-anchor="middle">' + m.v + '</text>';
      s += '<text x="' + (x + bw / 2) + '" y="' + (H - 8) + '" text-anchor="middle"' + (n > 8 && (n - 1 - i) % 2 ? ' class="gi-alt"' : '') + '>' + esc(m.lab) + '</text><rect class="gi-hit" tabindex="0" x="' + (L + slot * i) + '" y="0" width="' + slot + '" height="' + H + '" data-tip="' + esc(m.tip) + '" aria-label="' + esc(m.tip) + '"/>';
    });
    return s + '</svg>';
  }
  function held(v) { return v == null ? 'held back, fewer than 5 phones' : v; }
  function chart(ms, key, nowK) { return cols(ms.map(function (m) { var part = m.k === nowK; return { v: m[key], lab: mName(m.k).slice(0, 3), part: part, tip: mName(m.k, 1) + (part ? ' so far' : '') + ': ' + held(m[key]) }; }), METRIC[key] + ' by month. The numbers are in the table below.'); }

  // ── dashboard (GD30, Dec 22): pictures first, from the guide's first week on ──
  function monday(iso) { return add(iso, -((D(iso).getUTCDay() + 6) % 7)); }
  function weeksOf(j, today) {   // the last 8 weeks, quiet ones filled in, so there is a picture from week one
    var by = {}, out = [], w = monday(today); (j.weeks || []).forEach(function (x) { by[x.w] = x; });
    for (var i = 7; i >= 0; i--) { var k = add(w, -7 * i), x = by[k] || {}; out.push({ k: k, phones: n0(x.phones), opens: x.held ? null : n0(x.opens), saves: x.held ? null : n0(x.saves) }); }
    return out;
  }
  function weekChart(ws, key) { return cols(ws.map(function (x, i) { var part = i === ws.length - 1; return { v: x[key], lab: md(x.k, true), part: part, tip: 'Week of ' + md(x.k, true) + (part ? ' so far' : '') + ': ' + held(x[key]) }; }), METRIC[key] + ' by week. The numbers are in the table below.'); }
  var KIND = [['saved', 'Saved'], ['directions', 'Directions'], ['called', 'Called']];
  function legend() { return '<p class="gi-leg">' + KIND.map(function (k, i) { return '<span><i class="gi-k' + (i + 1) + '"></i>' + k[1] + '</span>'; }).join('') + '</p>'; }
  // Sideways bars. Each row: { name, parts: [n, n, n] } or { name, v }
  function bars(rows, none) {
    var tot = function (r) { return r.parts ? r.parts.reduce(function (a, b) { return a + b; }, 0) : r.v; }, max = Math.max.apply(null, rows.map(tot).concat(1));
    return '<div class="gi-bars">' + rows.map(function (r) {
      var t = tot(r), tip = r.name + ': ' + (r.parts ? KIND.map(function (k, i) { return k[1].toLowerCase() + ' ' + r.parts[i]; }).join(', ') : t);
      return '<div class="gi-b" title="' + esc(tip) + '"><span class="gi-bn">' + esc(r.name) + '</span><span class="gi-bt">' + (t ? '<span class="gi-bf" style="width:' + Math.max(2, t / max * 100).toFixed(1) + '%">' + (r.parts || [r.v]).map(function (v, i) { return v ? '<i class="gi-k' + (r.parts ? i + 1 : 0) + '" style="flex:' + v + '"></i>' : ''; }).join('') + '</span>' : '') + '<b' + (t ? '' : ' class="no"') + '>' + (t || none || 0) + '</b></span></div>';
    }).join('') + '</div>';
  }
  var CLOCK = ['12–3 AM', '3–6 AM', '6–9 AM', '9 AM–12', '12–3 PM', '3–6 PM', '6–9 PM', '9 PM–12'];
  function level(w) { return strong(w) ? 2 : reasons(w).length ? 1 : 0; }
  function dash_(j, out, ctx, ms, lf) {
    var ws = weeksOf(j, ctx.today), real = (j.weeks || []).length, h = '', a = j.all || {}, now = ws[7], was = ws[6], picks = pickUse(j, ctx.picks), usedN = picks.filter(function (p) { return p.used || p.opened; }).length;
    var tile = function (n, v, sub) { return '<div class="ins-n"><small>' + n + '</small><b>' + v + '</b><small class="gi-ch">' + sub + '</small></div>'; };
    h += '<section class="gs-card gi-c gi-dash"><h2 class="gs-h2">Your dashboard</h2><div class="ins-row">'
      + tile('Guest phones', n0(a.phones), real ? now.phones + ' this week, ' + was.phones + ' last week' : 'all time')
      + tile('Guide opens', n0(a.opens), 'all time') + tile('Saved for the trip', n0(a.saves), 'places and events')
      + (picks.length && j.detail ? tile('Your picks used', usedN + ' <em>of ' + picks.length + '</em>', '<span class="gi-meter"><i style="width:' + Math.round(usedN / picks.length * 100) + '%"></i></span>') : tile('Came back', n0(a.returning), 'returning guests')) + '</div>';
    if (real) h += '<div class="gi-hd"><h3>Week by week</h3><div class="gi-tabs" role="group" aria-label="Show">' + Object.keys(METRIC).map(function (k, i) { return '<button type="button" data-gi-w="' + k + '" aria-pressed="' + !i + '">' + METRIC[k] + '</button>'; }).join('') + '</div></div><div class="gi-ch-box"><div class="gi-svg" data-gi-weeks>' + weekChart(ws, 'phones') + '</div><div class="gi-tip" hidden></div></div><p class="gs-hp"><small>Each bar is one week, starting Monday. The lighter bar is this week so far.</small></p>';
    else h += '<p class="gs-hp">The week-by-week chart appears after the next update (every Monday).</p>';
    if (j.detail) {
      var top = (j.places || []).slice(0, 6).map(function (p) { return { name: p.name, parts: [n0(p.saved), n0(p.directions), n0(p.called)] }; }).filter(function (r) { return r.parts[0] + r.parts[1] + r.parts[2]; });
      var pr = picks.map(function (p) { return { name: p.name, parts: [p.saved, p.directions, p.called] }; }).sort(function (x, y) { return y.parts[0] + y.parts[1] + y.parts[2] - x.parts[0] - x.parts[1] - x.parts[2]; });
      h += '<div class="gi-pair">' + (top.length ? '<div><h3>Places guests liked most</h3>' + legend() + bars(top) + '</div>' : '') + (pr.length ? '<div><h3>How your picks are doing</h3>' + legend() + bars(pr, 'not used yet') + '</div>' : '') + '</div>';
      var d = j.did, dd = d && [['Saved a place or event', d.saved], ['Got directions', d.directions], ['Opened a website or menu', d.web], ['Watched the daily reel', d.reels], ['Called a place', d.called], ['Opened the planetarium', d.sky], ['Added to their calendar', d.calendar]].map(function (x) { return { name: x[0], v: n0(x[1]) }; }).filter(function (x) { return x.v; }).sort(function (x, y) { return y.v - x.v; });
      var hr = j.hours, ht = hr ? hr.reduce(function (x, y) { return x + y; }, 0) : 0, hb = hr ? hr.indexOf(Math.max.apply(null, hr)) : 0;
      if (dd && dd.length || ht) h += '<div class="gi-pair">' + (dd && dd.length ? '<div><h3>What guests do</h3>' + bars(dd) + '</div>' : '')
        + (ht ? '<div><h3>Busiest from ' + CLOCK[hb].replace('–12', '–midnight').replace('AM–midnight', 'AM to noon') + '</h3><div class="gi-ch-box">' + cols(hr.map(function (v, i) { return { v: v, lab: ['12a', '3a', '6a', '9a', '12p', '3p', '6p', '9p'][i], tip: CLOCK[i] + ': ' + Math.round(v / ht * 100) + '% of activity' }; }), 'Guide activity by time of day', true, 380) + '<div class="gi-tip" hidden></div></div><p class="gs-hp"><small>All taps in your guide, by time of day. A good time to send guests a message.</small></p></div>' : '') + '</div>';
    } else h += '<p class="gs-hp">More charts appear once ' + n0(j.minPhones || 5) + ' guest phones have used the guide (so far ' + n0(a.phones) + '), so no single guest\'s choices can be picked out.</p>';
    if (ctx.full && out) h += '<h3>Your next 90 days at a glance</h3><div class="gi-strip">' + out.weeks.map(function (w) { var l = level(w), t = w.holiday || (w.draws.slice().sort(function (x, y) { return y.s - x.s; })[0] || {}).name || (l ? 'Some events' : 'Nothing big yet'); return '<button type="button" class="l' + l + '" data-gi-week="' + w.from + '" aria-label="' + esc(range(w.from, w.to) + ': ' + ['quiet so far', 'some reasons to visit', 'big reason to visit'][l] + '. ' + t) + '"><b>' + esc(md(w.from, true)) + '</b><span>' + esc(t) + '</span></button>'; }).join('') + '</div><p class="gi-leg gi-lv"><span><i class="l2"></i>Big reason to visit</span><span><i class="l1"></i>Some reasons</span><span><i class="l0"></i>Nothing big posted yet</span></p><p class="gs-hp"><small>Tap a week for text to post. Shows what\'s happening at the lake, not your bookings.</small></p>';
    return h + '</section>';
  }
  function dash(v) { return v == null ? '–' : v; }
  function change(a, b, w) { if (!b || a == null) return ''; var d = a - b; return '<small class="gi-ch">' + (d === 0 ? 'Same as ' : (d > 0 ? '▲ ' : '▼ ') + Math.abs(d) + (d > 0 ? ' more' : ' fewer') + ' than ') + w + '</small>'; }
  function render(box, j, ctx) {
    j = demoFill(j || {}, ctx.today); var out = ctx.out, ms = months(j), nowK = ctx.today.slice(0, 7), lf = lastFull(j, ctx.today), acts = actions(j, out, ctx), h = '', sel = 'phones';
    var act = function (a) { return '<li><b>' + esc(a.t) + '</b><span>' + esc(a.why) + '</span><button type="button" class="gs-btn2" ' + (a.week ? 'data-gi-week="' + a.week + '"' : 'data-hc-tab="' + a.tab + '"') + '>' + esc(a.b) + '</button></li>'; };
    h += (j.demo ? '<p class="ins-demo">Demo guest numbers and open nights, not a real home\'s. Holidays and events below are real.</p>' : '');
    if (ctx.full) h += '<section class="gs-card gi-c gi-prem"><h2 class="gs-h2">What to do this month</h2>' + (acts.length ? '<ol class="gi-act">' + acts.map(act).join('') + '</ol>' : '<p class="gs-hp">Nothing stands out yet. Check back once more guests have used the guide.</p>') + '</section>';
    h = h.replace(/^(<p class="ins-demo">.*?<\/p>)?/, function (m) { return m + dash_(j, out, ctx, ms, lf); });   // pictures first
    // next 90 days
    if (ctx.full) {
    h += '<section class="gs-card gi-c gi-prem" id="giAhead"><h2 class="gs-h2">Your next 90 days</h2>';
    if (!out) h += '<p class="gs-hp">Couldn\'t load the events calendar. Reload the page to try again.</p>';
    else {
      var op = out.open; if (out.openOld != null) h += '<p class="gs-hp gi-old">Your booking calendar hasn\'t answered' + (out.openOld ? ' since ' + md(out.openOld) : '') + ', so open nights aren\'t shown. We\'re told when that happens.</p>';
      if (op) h += '<div class="ins-row"><div class="ins-n"><small>Open nights, next 90 days</small><b>' + op.free + '</b><small class="gi-ch">of ' + op.of + '</small></div><div class="ins-n"><small>Open weekends</small><b>' + op.weekends + '</b><small class="gi-ch">Friday and Saturday both free</small></div><div class="ins-n"><small>Longest gap</small><b class="gi-gap">' + (op.gap ? esc(range(op.gap[0], op.gap[1], true)) : 'None') + '</b>' + (op.gap ? '<small class="gi-ch">' + many((D(op.gap[1]) - D(op.gap[0])) / 864e5 + 1, 'night') + '</small>' : '') + '</div></div>'
        + '<div class="gi-tabs" role="group" aria-label="Which weeks to show"><button type="button" data-gi-o="all" aria-pressed="true">All weeks</button><button type="button" data-gi-o="open" aria-pressed="false">With open nights</button><button type="button" data-gi-o="good" aria-pressed="false">Open with something on</button></div>';
      h += '<p class="gs-hp">' + (op ? 'What\'s on while you have open nights. Tap a week for text you can paste into a post, a message or your listing.' : 'Good reasons to visit, week by week. Got open nights? Tap the week for text you can paste into a post, a message or your listing.') + '</p><div class="gi-wks">'
        + out.weeks.map(function (w) {
          var r = reasons(w), st = useful(w), full = w.open && !w.free, bdg = !w.open ? '' : tag(w.free, w.nights);
          return '<details class="gi-wk' + (st ? ' top' : '') + '" data-wk="' + w.from + '"' + (w.open ? ' data-free="' + w.free + '" data-good="' + (w.free && (w.holFree || w.hit.length) ? 1 : 0) + '"' : '') + '><summary><span class="gi-d">' + esc(range(w.from, w.to, true)) + '</span><span class="gi-w">' + bdg + (w.holiday ? '<b>' + esc(w.holiday) + '</b>' : '') + '<small>' + (r.length ? esc(r.slice(0, 2).join(' · ')) + (r.length > 2 ? ' · +' + (r.length - 2) + ' more' : '') : 'Nothing big posted yet') + '</small></span></summary>'
            + (full ? '<div class="gi-tx"><p class="gs-hp">Nothing to fill here.' + (r.length ? ' Your guests that week might like: ' + esc(r.join(' · ')) + '.' : '') + '</p></div></details>' : '<div class="gi-tx">' + (w.open ? '<p class="gs-hp"><b>Open nights:</b> ' + esc(nightsText(w.open)) + '</p>' : '') + '<label>Text to paste (change anything you like)<textarea rows="' + Math.min(12, r.length + 8) + '">' + esc(paste(w, ctx.house)) + '</textarea></label><button type="button" class="gs-btn" data-gi-copy>Copy</button>' + (ctx.promo ? ' <button type="button" class="gs-btn2" data-gi-pic="' + w.from + '">Make a picture</button><div class="gi-pic"></div>' : '') + '</div></details>');
        }).join('') + '</div>'
        + (out.holidays && out.holidays.length ? '<h3>Holidays in the next 12 months</h3><p class="gs-hp">Open these dates early and check your minimum stay.</p><ul class="ins-l gi-hol">' + out.holidays.map(function (x) { return '<li' + (x.state ? ' class="gi-ht">' + tag(x.free, x.nights) + '<span>' : '><span>') + esc(x.name) + ' <small>' + esc((x.from === x.to ? wd(x.from) + ', ' : '') + range(x.from, x.to) + ', ' + x.to.slice(0, 4)) + '</small></span></li>'; }).join('') + '</ul>' : '')
        + (out.later.length ? '<h3>Further out: open these dates early</h3><ul class="ins-l gi-hol">' + out.later.map(function (e) { return '<li' + (out.open ? ' class="gi-ht">' + (e.nights ? tag(e.free, e.nights) : '<span></span>') : '>') + '<span>' + esc(e.name) + ' <small>' + esc(e.month ? mName(e.month, 1) + ', dates not announced yet' : range(e.date, e.last || e.date) + ', ' + e.date.slice(0, 4) + (e.maybe ? ' (date not confirmed)' : '')) + '</small></span></li>'; }).join('') + '</ul>' : '')
        + (op ? '<p class="gs-hp"><small>Open nights come from ' + esc(op.source) + (op.checked ? ', checked ' + md(I(new Date(new Date(op.checked).getTime() - 5 * 36e5))) : '') + '. "Not available" can mean booked or held for the owner. Only you see this. Check your calendar before you promise a date.</small></p>' : '')
        + '<p class="gs-hp"><small>From our events calendar, updated daily. Later weeks fill in as events are announced. Organizers can change dates, so check before you promise one.</small></p>';
    }
    h += '</section>';
    }
    // trends
    h += '<section class="gs-card gi-c"><h2 class="gs-h2">Month by month</h2>';
    if (!ms.length) h += '<p class="gs-hp">No guest numbers yet. They appear here after guests start using the guide (updated every Monday).</p>';
    else {
      var c = lf.cur, tile = function (k) { return '<div class="ins-n"><small>' + METRIC[k] + ', ' + mName((c || ms[ms.length - 1]).k) + (c ? '' : ' so far') + '</small><b>' + dash((c || ms[ms.length - 1])[k]) + '</b>' + (c && lf.prev ? change(c[k], lf.prev[k], mName(lf.prev.k)) : '') + (c && lf.yearAgo ? change(c[k], lf.yearAgo[k], 'a year ago') : '') + '</div>'; };
      if (c) h += '<div class="ins-row">' + tile('phones') + tile('saves') + tile('opens') + '</div>';
      var show = ms.slice(-12);
      if (show.length > 1) h += '<div class="gi-tabs" role="group" aria-label="Show">' + Object.keys(METRIC).map(function (k) { return '<button type="button" data-gi-m="' + k + '" aria-pressed="' + (k === sel) + '">' + METRIC[k] + '</button>'; }).join('') + '</div><div class="gi-ch-box"><div class="gi-svg" data-gi-months>' + chart(show, sel, nowK) + '</div><div class="gi-tip" hidden></div></div>'
        + (show[show.length - 1].k === nowK ? '<p class="gs-hp"><small>The lighter bar is this month so far.' + (show.some(function (m) { return m.saves == null; }) ? ' Saves and opens are held back in months with fewer than 5 guest phones.' : '') + '</small></p>' : '')
        + '<details class="gi-tbl"><summary>See the numbers</summary><table class="ins-t"><thead><tr><th>Month</th><th>Phones</th><th>Saves</th><th>Opens</th></tr></thead><tbody>' + ms.slice().reverse().map(function (m) { return '<tr><td>' + mName(m.k, 1) + '</td><td>' + m.phones + '</td><td>' + dash(m.saves) + '</td><td>' + dash(m.opens) + '</td></tr>'; }).join('') + '</tbody></table></details>';
      else h += '<p class="gs-hp">This fills in as months go by. Until then, see the week-by-week chart above.</p>';
    }
    h += '</section>';
    // what guests liked
    if (ms.length || j.all) {
      h += '<section class="gs-card gi-c"><h2 class="gs-h2">More detail</h2>';
      if (!j.detail) h += '<p class="gs-hp">Place-by-place numbers appear once at least ' + n0(j.minPhones || 5) + ' guest phones have used the guide (so far ' + n0(j.all && j.all.phones) + '), so no single guest\'s choices can be picked out.</p>';
      else {
        var tb = function (cap, rows, first) { return '<h3>' + cap + '</h3><table class="ins-t"><thead><tr><th>' + first + '</th><th>Saved</th><th>Called</th><th>Directions</th></tr></thead><tbody>' + rows.map(function (p) { return '<tr><td>' + esc(p.name) + (p.idle ? ' <small class="gi-idle">not used yet</small>' : '') + '</td><td>' + n0(p.saved) + '</td><td>' + n0(p.called) + '</td><td>' + n0(p.directions) + '</td></tr>'; }).join('') + '</tbody></table>'; };
        var pu = pickUse(j, ctx.picks).map(function (p) { p.idle = !p.used && !p.opened; return p; }), li = function (cap, l, f) { return (l || []).length ? '<div><h3>' + cap + '</h3><ul class="ins-l">' + l.map(function (x) { return '<li>' + esc(x.name) + ' <small>' + f(x) + '</small></li>'; }).join('') + '</ul></div>' : ''; };
        var tl = ''; if ((j.places || []).length) tl += tb('Places they liked most', j.places.slice(0, 6), 'Place');
        if (pu.length) tl += tb('How your own picks did', pu.sort(function (a, b) { return b.used - a.used; }), 'Your pick');
        var ws = weeksOf(j, ctx.today); if ((j.weeks || []).length) tl += '<h3>Week by week</h3><table class="ins-t"><thead><tr><th>Week of</th><th>Phones</th><th>Saves</th><th>Opens</th></tr></thead><tbody>' + ws.slice().reverse().map(function (w) { return '<tr><td>' + md(w.k) + '</td><td>' + w.phones + '</td><td>' + dash(w.saves) + '</td><td>' + dash(w.opens) + '</td></tr>'; }).join('') + '</tbody></table>';
        if (tl) tl = '<details class="gi-tbl"><summary>See the numbers behind the charts</summary><div>' + tl + '</div></details>';
        h += '<div class="gi-two">' + li('Sections they read', j.sections, function (x) { return many(n0(x.count), 'visit'); }) + li('Events they saved', j.events, function (x) { return n0(x.saved) + ' saved'; }) + li('Trip styles they picked', j.styles, function (x) { return many(n0(x.count), 'time'); }) + '</div>' + tl;
      }
      h += '<p class="gs-hp"><small>No names or contact details are ever collected. A family with several phones counts each phone. "Called" and "Directions" are taps on those buttons in the guide.</small></p></section>';
    }
    if (!ctx.full) h += '<section class="gs-card gi-c"><h2 class="gs-h2">With Premier</h2><p class="gs-hp">You\'d also see what to do each month and your next 90 days, with text to post for open nights, plus a short email on the first of each month. Ask us under Help.</p></section>';
    if (out && ctx.full) { var em = email(j, out, ctx); h += '<section class="gs-card gi-c gi-prem"><h2 class="gs-h2">Your monthly email</h2><p class="gs-hp">We send you a short version on the first of each month, so you don\'t have to remember to look here.</p><details class="gi-tbl"><summary>' + (j.demo ? 'See a sample' : 'See what it says today') + '</summary><p class="gi-sub"><b>Subject:</b> ' + esc(em.subject) + '</p><pre class="gi-mail">' + esc(em.text) + '</pre></details></section>'; }
    box.innerHTML = '<div class="gs-ins gi">' + h + '</div>';
    var root_ = box.firstChild;
    // UX2 (Dec 27): one long page became three short ones
    var PG = [['see', 'Overview'], ['do', 'What to do'], ['old', 'Trends']], pg = function (k) { root_.setAttribute('data-pg', k); root_.querySelectorAll('[data-gi-pg]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-gi-pg') === k)); }); };
    root_.querySelectorAll(':scope > section').forEach(function (x) { x.setAttribute('data-in', x.classList.contains('gi-dash') ? 'see' : x.classList.contains('gi-prem') ? 'do' : 'old'); });
    var nav = document.createElement('div'); nav.className = 'hc-tabs'; nav.setAttribute('role', 'group'); nav.setAttribute('aria-label', 'Insights');
    nav.innerHTML = PG.filter(function (p) { return root_.querySelector('[data-in=' + p[0] + ']'); }).map(function (p) { return '<button type="button" data-gi-pg="' + p[0] + '">' + p[1] + '</button>'; }).join(''); root_.insertBefore(nav, root_.firstChild); pg('see');
    var show_ = function (e) { var r = e.target.closest && e.target.closest('.gi-hit'), tip = r && r.closest('.gi-ch-box').querySelector('.gi-tip'); root_.querySelectorAll('.gi-tip').forEach(function (x) { if (x !== tip) x.hidden = true; }); if (!tip) return; tip.textContent = r.getAttribute('data-tip'); tip.hidden = false; var a = r.getBoundingClientRect(), b = tip.parentNode.getBoundingClientRect(), hw = tip.offsetWidth / 2; tip.style.left = Math.max(hw, Math.min(b.width - hw, a.left - b.left + a.width / 2)) + 'px'; };
    ['mouseover', 'focusin', 'click'].forEach(function (ev) { root_.addEventListener(ev, show_); }); root_.addEventListener('mouseleave', function () { root_.querySelectorAll('.gi-tip').forEach(function (x) { x.hidden = true; }); });
    root_.addEventListener('click', function (e) {
      var t = e.target.closest('button'); if (!t) return;
      if (t.hasAttribute('data-gi-pg')) pg(t.getAttribute('data-gi-pg'));
      else if (t.hasAttribute('data-gi-m')) { sel = t.getAttribute('data-gi-m'); root_.querySelectorAll('[data-gi-m]').forEach(function (b) { b.setAttribute('aria-pressed', b === t); }); root_.querySelector('[data-gi-months]').innerHTML = chart(ms.slice(-12), sel, nowK); }
      else if (t.hasAttribute('data-gi-w')) { root_.querySelectorAll('[data-gi-w]').forEach(function (b) { b.setAttribute('aria-pressed', b === t); }); root_.querySelector('[data-gi-weeks]').innerHTML = weekChart(weeksOf(j, ctx.today), t.getAttribute('data-gi-w')); }
      else if (t.hasAttribute('data-gi-o')) { var o = t.getAttribute('data-gi-o'); root_.querySelectorAll('[data-gi-o]').forEach(function (b) { b.setAttribute('aria-pressed', b === t); }); root_.querySelectorAll('.gi-wk').forEach(function (x) { x.hidden = o === 'open' && x.dataset.free === '0' || o === 'good' && x.dataset.good !== '1'; }); }
      else if (t.hasAttribute('data-gi-week')) { pg('do'); root_.querySelectorAll('.gi-wk').forEach(function (x) { x.hidden = false; }); root_.querySelectorAll('[data-gi-o]').forEach(function (b, i) { b.setAttribute('aria-pressed', !i); }); var d = root_.querySelector('[data-wk="' + t.getAttribute('data-gi-week') + '"]'); if (d) { d.open = true; d.scrollIntoView({ block: 'center' }); d.querySelector('summary').focus({ preventScroll: true }); } }
      else if (t.hasAttribute('data-gi-pic')) {   // GD59: a picture to post for this week
        var pw = out.weeks.filter(function (x) { return x.from === t.getAttribute('data-gi-pic'); })[0], pb = t.parentNode.querySelector('.gi-pic'); if (pb.innerHTML) { pb.innerHTML = ''; t.textContent = 'Make a picture'; return; } t.textContent = 'Hide the picture';
        ctx.promo(pb, { house: ctx.house, from: pw.open && pw.open.length ? pw.open[0][0] : pw.from, when: pw.open && pw.open.length ? nightsText(pw.open) : range(pw.from, pw.to), holiday: pw.holiday && (!pw.open || pw.holFree) ? pw.holiday : '', lines: promoLines(pw), esc: esc });
      }
      else if (t.hasAttribute('data-gi-copy')) { var a = t.parentNode.querySelector('textarea'), ok = function () { t.textContent = 'Copied'; setTimeout(function () { t.textContent = 'Copy'; }, 1800); }; a.select(); if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(a.value).then(ok, function () { document.execCommand('copy'); ok(); }); else { document.execCommand('copy'); ok(); } }
    });
  }
  return { outlook: outlook, addOpen: addOpen, demoOpen: demoOpen, actions: actions, email: email, render: render, months: months, demoFill: demoFill, pickNames: pickNames, paste: paste, range: range, holidays: holidays, newMoons: newMoons, strong: strong, reasons: reasons };
});
