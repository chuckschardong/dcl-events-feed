/* Guest Insights for hosts (ROADMAP GA8, 2026-12-22).
 *
 *  What to do this month · Your next 90 days · Trends · What guests liked · Monthly email
 *
 * Loaded only when a host opens Insights in the Host corner (guide.js gsInsights). The same code writes the monthly
 * emails (scripts/host-monthly.mjs), so the screen and the email always agree.
 *   outlook(events, sky, today, EU)  -> { weeks:[{from,to,holiday,draws,music,sky}], later:[…] }   no guest data needed
 *   actions(j, out, ctx)             -> up to 3 things worth doing
 *   email(j, out, ctx)               -> { subject, text }
 *   render(box, j, ctx)              -> the screen
 * Local reasons come only from our events calendar, the public-holiday calendar and moon and meteor dates. It never
 * says demand will be high: we don't have booking data.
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
    return [[y + '-01-01', 'New Year\'s'], [nth(y, 0, 1, 3), 'Martin Luther King Jr. Day weekend'], [y + '-02-14', 'Valentine\'s Day'], [nth(y, 1, 1, 3), 'Presidents\' Day weekend'], [easter(y), 'Easter'],
      [lastMon(y, 4), 'Memorial Day weekend'], [y + '-06-19', 'Juneteenth'], [y + '-07-04', 'Fourth of July'], [nth(y, 8, 1, 1), 'Labor Day weekend'], [nth(y, 9, 1, 2), 'Columbus Day weekend'],
      [y + '-10-31', 'Halloween'], [add(nth(y, 10, 4, 4), 1), 'Thanksgiving weekend'], [y + '-12-25', 'Christmas'], [y + '-12-31', 'New Year\'s']];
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
  function score(e) { var m = miles(e); return (CAT[e.category] || 0) + (BIG.test(e.name) ? 3 : 0) - (NOT.test(e.name) ? 6 : 0) - (m != null && m > 28 ? 2 : 0); }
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
      var hs = H.filter(function (h) { return h[0] >= from && h[0] <= to; }).map(function (h) { return h[1]; }).filter(function (h, i, a) { return a.indexOf(h) === i; });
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
    return { today: today, weeks: weeks, later: later.slice(0, 12) };
  }
  function strong(w) { return !!w.holiday || w.draws.some(function (d) { return d.s > 2; }); }
  function reasons(w) {
    return w.draws.map(function (d) { return d.name + ' (' + wd(d.date) + ', ' + md(d.date, true) + (d.last !== d.date ? '–' + (d.last.slice(0, 7) === d.date.slice(0, 7) ? D(d.last).getUTCDate() : md(d.last, true)) : '') + (d.town ? ', ' + d.town : '') + ')'; })
      .concat(w.music > 1 ? ['Live music: ' + w.music + ' shows on the calendar'] : [], w.sky ? [w.sky] : []);
  }
  function paste(w, house) {
    var r = reasons(w);
    return (w.holiday ? w.holiday + ' at Deep Creek Lake' : 'Deep Creek Lake, ' + range(w.from, w.to)) + '\n\n' + (house || 'Our home') + ' still has open nights ' + range(w.from, w.to) + '.'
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
    var w = out && out.weeks.filter(function (x, i) { return i > 0 && strong(x); })[0];
    var tip = w && { t: 'Fill ' + (w.holiday || range(w.from, w.to)), why: range(w.from, w.to) + (w.draws[0] ? ': ' + w.draws.slice(0, 2).map(function (d) { return d.name; }).join(', ') : '') + '. If you have open nights, copy the text and post it.', week: w.from, b: 'See the text' };
    return (tip ? [tip] : []).concat(A).slice(0, 3);
  }

  function email(j, out, ctx) {
    var lf = lastFull(j, ctx.today), c = lf.cur, p = lf.prev, house = ctx.house, T = [], L = [];
    var vs = function (k) { return p && p[k] != null ? ' (' + p[k] + ' in ' + mName(p.k) + ')' : ''; };
    T.push('Hi,', '', c ? 'Here\'s how guests used the ' + house + ' guide in ' + mName(c.k) + '.' : 'Your ' + house + ' guide is ready for guests. Here\'s what\'s coming up at the lake.', '');
    if (c) T.push('• ' + many(c.phones, 'guest phone') + vs('phones'), '• ' + (c.saves == null ? 'Opens and saves are held back: fewer than 5 phones, so no one guest can be picked out' : many(c.opens, 'guide open') + vs('opens') + '\n• ' + c.saves + (c.saves === 1 ? ' place or event saved' : ' places and events saved') + vs('saves')), '');
    var a = actions(j, out, ctx), one = a.filter(function (x) { return !x.week; })[0] || a[0];
    if (one) T.push('WORTH DOING THIS MONTH', one.t + '. ' + one.why, '');
    out.weeks.slice(1).filter(strong).slice(0, 4).forEach(function (w) { L.push('• ' + range(w.from, w.to) + (w.holiday ? ', ' + w.holiday : '') + (w.draws.length ? ': ' + w.draws.slice(0, 2).map(function (d) { return d.name; }).join('; ') : '')); });
    if (L.length) T.push('DATES WORTH FILLING', L.join('\n'), '', 'Got open nights then? Your Host corner has text ready to paste, under Insights. Open it with your private link.', '');
    T.push('Want something changed in your guide? Just reply.', '', 'Chuck', 'Deep Creek Lake Tourism');
    return { subject: house + ': ' + (c ? 'your guide in ' + mName(c.k) : 'coming up at the lake'), text: T.join('\n') };
  }

  // ── screen ──
  var METRIC = { phones: 'Guest phones', saves: 'Saves', opens: 'Guide opens' };
  function chart(ms, key, nowK) {
    var W = 640, H = 200, L = 34, B = 26, T = 18, n = ms.length, max = Math.max.apply(null, ms.map(function (m) { return m[key]; }).concat(1));
    var step = [1, 2, 5, 10, 20, 25, 50, 100, 200, 500, 1000, 2000, 5000].filter(function (s) { return max / s <= 4; })[0] || Math.ceil(max / 4), top = Math.ceil(max / step) * step, slot = (W - L) / n, bw = Math.min(24, slot * 0.62), y = function (v) { return T + (H - T - B) * (1 - v / top); };
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + METRIC[key] + ' by month. The numbers are in the table below.">';
    for (var v = 0; v <= top; v += step) s += '<line x1="' + L + '" x2="' + W + '" y1="' + y(v) + '" y2="' + y(v) + '" class="gi-grid"/><text x="' + (L - 6) + '" y="' + (y(v) + 4) + '" text-anchor="end">' + v + '</text>';
    var hi = ms.reduce(function (b, m, i) { return m[key] > ms[b][key] ? i : b; }, 0);
    ms.forEach(function (m, i) {
      var x = L + slot * i + (slot - bw) / 2, h = y(0) - y(m[key]), r = Math.min(4, h), part = m.k === nowK, tx = m[key] == null ? 'held back, fewer than 5 phones' : m[key];
      if (h > 0) s += '<path class="gi-bar' + (part ? ' part' : '') + '" d="M' + x + ' ' + y(0) + 'v' + -(h - r) + 'q0 ' + -r + ' ' + r + ' ' + -r + 'h' + (bw - 2 * r) + 'q' + r + ' 0 ' + r + ' ' + r + 'v' + (h - r) + 'z"/>';
      if (m[key] != null && (i === hi || i === n - 1)) s += '<text class="gi-val" x="' + (x + bw / 2) + '" y="' + (y(m[key]) - 5) + '" text-anchor="middle">' + m[key] + '</text>';
      s += '<text x="' + (x + bw / 2) + '" y="' + (H - 8) + '" text-anchor="middle">' + mName(m.k).slice(0, 3) + '</text><rect class="gi-hit" tabindex="0" x="' + (L + slot * i) + '" y="0" width="' + slot + '" height="' + H + '" data-tip="' + mName(m.k, 1) + (part ? ' so far' : '') + ': ' + tx + '" aria-label="' + mName(m.k, 1) + ': ' + tx + '"/>';
    });
    return s + '</svg>';
  }
  function dash(v) { return v == null ? '–' : v; }
  function change(a, b, w) { if (!b || a == null) return ''; var d = a - b; return '<small class="gi-ch">' + (d === 0 ? 'Same as ' : (d > 0 ? '▲ ' : '▼ ') + Math.abs(d) + (d > 0 ? ' more' : ' fewer') + ' than ') + w + '</small>'; }
  function render(box, j, ctx) {
    j = demoFill(j || {}, ctx.today); var out = ctx.out, ms = months(j), nowK = ctx.today.slice(0, 7), lf = lastFull(j, ctx.today), acts = actions(j, out, ctx), h = '', sel = 'phones';
    var act = function (a) { return '<li><b>' + esc(a.t) + '</b><span>' + esc(a.why) + '</span><button type="button" class="gs-btn2" ' + (a.week ? 'data-gi-week="' + a.week + '"' : 'data-hc-tab="' + a.tab + '"') + '>' + esc(a.b) + '</button></li>'; };
    h += (j.demo ? '<p class="ins-demo">Demo guest numbers, not real guests. Dates and events below are real.</p>' : '');
    if (ctx.full) h += '<section class="gs-card gi-c gi-prem"><h2 class="gs-h2">What to do this month</h2>' + (acts.length ? '<ol class="gi-act">' + acts.map(act).join('') + '</ol>' : '<p class="gs-hp">Nothing stands out yet. Check back once more guests have used the guide.</p>') + '</section>';
    // next 90 days
    if (ctx.full) {
    h += '<section class="gs-card gi-c gi-prem" id="giAhead"><h2 class="gs-h2">Your next 90 days</h2>';
    if (!out) h += '<p class="gs-hp">Couldn\'t load the events calendar. Reload the page to try again.</p>';
    else {
      h += '<p class="gs-hp">Good reasons to visit, week by week. Got open nights? Tap the week for text you can paste into a post, a message or your listing.</p><div class="gi-wks">'
        + out.weeks.map(function (w) {
          var r = reasons(w), st = strong(w);
          return '<details class="gi-wk' + (st ? ' top' : '') + '" data-wk="' + w.from + '"><summary><span class="gi-d">' + esc(range(w.from, w.to, true)) + '</span><span class="gi-w">' + (w.holiday ? '<b>' + esc(w.holiday) + '</b>' : '') + '<small>' + (r.length ? esc(r.slice(0, 2).join(' · ')) + (r.length > 2 ? ' · +' + (r.length - 2) + ' more' : '') : 'Nothing big posted yet') + '</small></span></summary>'
            + '<div class="gi-tx"><label>Text to paste (change anything you like)<textarea rows="' + Math.min(12, r.length + 8) + '">' + esc(paste(w, ctx.house)) + '</textarea></label><button type="button" class="gs-btn" data-gi-copy>Copy</button></div></details>';
        }).join('') + '</div>'
        + (out.later.length ? '<h3>Further out: open these dates early</h3><ul class="ins-l">' + out.later.map(function (e) { return '<li>' + esc(e.name) + ' <small>' + esc(e.month ? mName(e.month, 1) + ', dates not announced yet' : range(e.date, e.last || e.date) + ', ' + e.date.slice(0, 4) + (e.maybe ? ' (date not confirmed)' : '')) + '</small></li>'; }).join('') + '</ul>' : '')
        + '<p class="gs-hp"><small>From our events calendar, updated daily. Later weeks fill in as events are announced. Organizers can change dates, so check before you promise one.</small></p>';
    }
    h += '</section>';
    }
    // trends
    h += '<section class="gs-card gi-c"><h2 class="gs-h2">Trends</h2>';
    if (!ms.length) h += '<p class="gs-hp">No guest numbers yet. They appear here after guests start using the guide (updated every Monday).</p>';
    else {
      var c = lf.cur, tile = function (k) { return '<div class="ins-n"><small>' + METRIC[k] + ', ' + mName((c || ms[ms.length - 1]).k) + (c ? '' : ' so far') + '</small><b>' + dash((c || ms[ms.length - 1])[k]) + '</b>' + (c && lf.prev ? change(c[k], lf.prev[k], mName(lf.prev.k)) : '') + (c && lf.yearAgo ? change(c[k], lf.yearAgo[k], 'a year ago') : '') + '</div>'; };
      h += '<div class="ins-row">' + tile('phones') + tile('saves') + tile('opens') + '</div>';
      var show = ms.slice(-12);
      if (show.length > 1) h += '<div class="gi-tabs" role="group" aria-label="Show">' + Object.keys(METRIC).map(function (k) { return '<button type="button" data-gi-m="' + k + '" aria-pressed="' + (k === sel) + '">' + METRIC[k] + '</button>'; }).join('') + '</div><div class="gi-ch-box"><div class="gi-svg">' + chart(show, sel, nowK) + '</div><div class="gi-tip" hidden></div></div>'
        + (show[show.length - 1].k === nowK ? '<p class="gs-hp"><small>The lighter bar is this month so far.' + (show.some(function (m) { return m.saves == null; }) ? ' Saves and opens are held back in months with fewer than 5 guest phones.' : '') + '</small></p>' : '')
        + '<details class="gi-tbl"><summary>See the numbers</summary><table class="ins-t"><thead><tr><th>Month</th><th>Phones</th><th>Saves</th><th>Opens</th></tr></thead><tbody>' + ms.slice().reverse().map(function (m) { return '<tr><td>' + mName(m.k, 1) + '</td><td>' + m.phones + '</td><td>' + dash(m.saves) + '</td><td>' + dash(m.opens) + '</td></tr>'; }).join('') + '</tbody></table></details>';
      else h += '<p class="gs-hp">The month-by-month chart starts with your second month.</p>';
    }
    h += '</section>';
    // what guests liked
    if (ms.length || j.all) {
      h += '<section class="gs-card gi-c"><h2 class="gs-h2">What guests liked</h2>';
      if (!j.detail) h += '<p class="gs-hp">Place-by-place numbers appear once at least ' + n0(j.minPhones || 5) + ' guest phones have used the guide (so far ' + n0(j.all && j.all.phones) + '), so no single guest\'s choices can be picked out.</p>';
      else {
        var tb = function (cap, rows, first) { return '<h3>' + cap + '</h3><table class="ins-t"><thead><tr><th>' + first + '</th><th>Saved</th><th>Called</th><th>Directions</th></tr></thead><tbody>' + rows.map(function (p) { return '<tr><td>' + esc(p.name) + (p.idle ? ' <small class="gi-idle">not used yet</small>' : '') + '</td><td>' + n0(p.saved) + '</td><td>' + n0(p.called) + '</td><td>' + n0(p.directions) + '</td></tr>'; }).join('') + '</tbody></table>'; };
        var pu = pickUse(j, ctx.picks).map(function (p) { p.idle = !p.used && !p.opened; return p; }), li = function (cap, l, f) { return (l || []).length ? '<div><h3>' + cap + '</h3><ul class="ins-l">' + l.map(function (x) { return '<li>' + esc(x.name) + ' <small>' + f(x) + '</small></li>'; }).join('') + '</ul></div>' : ''; };
        if ((j.places || []).length) h += tb('Places they liked most', j.places.slice(0, 6), 'Place');
        if (pu.length) h += tb('How your own picks did', pu.sort(function (a, b) { return b.used - a.used; }), 'Your pick');
        h += '<div class="gi-two">' + li('Sections they read', j.sections, function (x) { return many(n0(x.count), 'visit'); }) + li('Events they saved', j.events, function (x) { return n0(x.saved) + ' saved'; }) + li('Trip styles they picked', j.styles, function (x) { return many(n0(x.count), 'time'); }) + '</div>';
      }
      h += '<p class="gs-hp"><small>No names or contact details are ever collected. A family with several phones counts each phone. "Called" and "Directions" are taps on those buttons in the guide.</small></p></section>';
    }
    if (!ctx.full) h += '<section class="gs-card gi-c"><h2 class="gs-h2">With Premier</h2><p class="gs-hp">You\'d also see what to do each month and your next 90 days, with text to post for open nights, plus a short email on the first of each month. Ask us under Support.</p></section>';
    if (out && ctx.full) { var em = email(j, out, ctx); h += '<section class="gs-card gi-c gi-prem"><h2 class="gs-h2">Your monthly email</h2><p class="gs-hp">We send you a short version on the first of each month, so you don\'t have to remember to look here.</p><details class="gi-tbl"><summary>' + (j.demo ? 'See a sample' : 'See what it says today') + '</summary><p class="gi-sub"><b>Subject:</b> ' + esc(em.subject) + '</p><pre class="gi-mail">' + esc(em.text) + '</pre></details></section>'; }
    box.innerHTML = '<div class="gs-ins gi">' + h + '</div>';
    var root_ = box.firstChild, tip = root_.querySelector('.gi-tip');
    var show_ = function (e) { var r = e.target.closest && e.target.closest('.gi-hit'); if (!tip) return; if (!r) { tip.hidden = true; return; } tip.textContent = r.getAttribute('data-tip'); tip.hidden = false; var a = r.getBoundingClientRect(), b = tip.parentNode.getBoundingClientRect(); tip.style.left = Math.max(60, Math.min(b.width - 60, a.left - b.left + a.width / 2)) + 'px'; };
    ['mouseover', 'focusin', 'click'].forEach(function (ev) { root_.addEventListener(ev, show_); }); root_.addEventListener('mouseleave', function () { if (tip) tip.hidden = true; });
    root_.addEventListener('click', function (e) {
      var t = e.target.closest('button'); if (!t) return;
      if (t.hasAttribute('data-gi-m')) { sel = t.getAttribute('data-gi-m'); root_.querySelectorAll('[data-gi-m]').forEach(function (b) { b.setAttribute('aria-pressed', b === t); }); root_.querySelector('.gi-svg').innerHTML = chart(ms.slice(-12), sel, nowK); }
      else if (t.hasAttribute('data-gi-week')) { var d = root_.querySelector('[data-wk="' + t.getAttribute('data-gi-week') + '"]'); if (d) { d.open = true; d.scrollIntoView({ block: 'center' }); d.querySelector('summary').focus({ preventScroll: true }); } }
      else if (t.hasAttribute('data-gi-copy')) { var a = t.parentNode.querySelector('textarea'), ok = function () { t.textContent = 'Copied'; setTimeout(function () { t.textContent = 'Copy'; }, 1800); }; a.select(); if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(a.value).then(ok, function () { document.execCommand('copy'); ok(); }); else { document.execCommand('copy'); ok(); } }
    });
  }
  return { outlook: outlook, actions: actions, email: email, render: render, months: months, demoFill: demoFill, pickNames: pickNames, paste: paste, range: range, holidays: holidays, newMoons: newMoons, strong: strong, reasons: reasons };
});
