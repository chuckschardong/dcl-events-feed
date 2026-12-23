/* Opening hours — one parser for the site and the guides (ROADMAP A51, 2026-12-14)
 *
 * Moved here from js/listing-page.js so Dining/Lodging/Services and the guest guides answer
 * "open now / open tonight / open tomorrow morning / closed for the season" the same way.
 *
 *   const h = DCLHours.parse(listing.hours);            // [[ [from, to], … ] × 7]  (0 = Monday, minutes; to may pass 1440)
 *   const now = DCLHours.now();                          // { d, m, iso }  — at the lake (US Eastern)
 *   DCLHours.status(h, now, listing.seasonalDates)       // { open, closes, left } | { open:false, next, seasonal? } | null
 *   DCLHours.tonight(h, now, season)                     // open some time 5–10 PM today (and not already closed for the night)
 *   DCLHours.tomorrowMorning(h, now, season)             // opens before 11 AM tomorrow
 *   DCLHours.inSeason(season, iso)                       // true / false / null (no season set or not understood)
 *
 *   DCLHours.holiday(iso)                               // 'Christmas Day' … or null: days when usual hours can't be trusted
 *   status() adds hol: '<name>' when the answer rests on usual hours on such a day (never for places open 24 hours)
 *
 * Hours text: "Monday: 11:00 AM – 9:00 PM | …" (Google) or "Mon–Thu 11am–9pm, Fri–Sat 11am–10pm".
 * Season text (listing.seasonalDates): "Memorial Day–Labor Day", "May–Oct", "Apr 15–Oct 31", "Late May–early Sep".
 */
(function (root) {
  'use strict';
  const DAYN = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const AB = { mon: 0, tue: 1, wed: 2, thu: 3, fri: 4, sat: 5, sun: 6 };
  const MON = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };

  function tmin(t) {
    t = String(t).trim().toLowerCase().replace(/[   ]/g, ' ');
    if (t === 'noon') return 720; if (t === 'midnight') return 1440;
    const m = t.match(/^(\d{1,2})(?::(\d\d))?\s*(am|pm)?/); if (!m) return null;
    let h = +m[1]; const mi = +(m[2] || 0), ap = m[3];
    if (ap === 'pm' && h !== 12) h += 12; if (ap === 'am' && h === 12) h = 0;
    return h * 60 + mi;
  }
  function range(s) {
    s = String(s).replace(/[   ]/g, ' ');
    const p = s.split(/\s*[–-]\s*/); if (p.length < 2) return null;
    let a = p[0], b = p.slice(1).join('-');
    if (!/am|pm|noon/i.test(a) && /(am|pm)/i.test(b)) a += b.match(/(am|pm)/i)[1];
    const x = tmin(a); let y = tmin(b); if (x == null || y == null) return null;
    if (y <= x) y += 1440;
    return [x, y];
  }
  function parse(h) {
    if (!h) return null;
    const out = [[], [], [], [], [], [], []];
    // "Always open" / "Open 24 hours" and "Daily 8am–9pm" / "Every day …" (E7, 2026-12-16)
    if (/^\s*(always open|open 24 hours(,? (daily|7 days))?)\s*$/i.test(h)) return out.map(() => [[0, 1440]]);
    const daily = String(h).match(/^\s*(?:daily|every ?day|7 days(?: a week)?)\s*:?\s*(.+)$/i);
    if (daily) { const x = range(daily[1]); return x ? out.map(() => [x]) : null; }
    if (h.includes('|') || /^[A-Z][a-z]+day:/.test(h)) {
      h.split('|').forEach(seg => {
        const i = seg.indexOf(':'); if (i < 0) return;
        const d = DAYN.indexOf(seg.slice(0, i).trim()); if (d < 0) return;
        const v = seg.slice(i + 1).trim();
        if (/closed/i.test(v)) return;
        if (/open 24/i.test(v)) { out[d] = [[0, 1440]]; return; }
        v.split(',').forEach(r => { const x = range(r); if (x) out[d].push(x); });
      });
    } else {
      h.split(',').forEach(seg => {
        const m = seg.trim().match(/^(closed\s+)?([A-Za-z]{3})[a-z]*\.?(?:\s*[–-]\s*([A-Za-z]{3})[a-z]*\.?)?\s*(.*)$/i);
        if (!m || m[1]) return;
        const a = AB[m[2].toLowerCase()], b = AB[(m[3] || m[2]).toLowerCase()];
        const x = range(m[4]); if (a == null || b == null || !x) return;
        for (let i = a; ; i = (i + 1) % 7) { out[i].push(x); if (i === b) break; }
      });
    }
    return out.some(d => d.length) ? out : null;
  }

  // Day (0 = Monday), minute and date at the lake (US Eastern)
  function now(at) {
    const t = at || new Date();
    try {
      const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(t);
      const g = k => (parts.find(p => p.type === k) || {}).value;
      return { d: AB[String(g('weekday')).slice(0, 3).toLowerCase()], m: (+g('hour') % 24) * 60 + +g('minute'), iso: `${g('year')}-${g('month')}-${g('day')}` };
    } catch (e) {
      const p2 = n => String(n).padStart(2, '0');
      return { d: (t.getDay() + 6) % 7, m: t.getHours() * 60 + t.getMinutes(), iso: `${t.getFullYear()}-${p2(t.getMonth() + 1)}-${p2(t.getDate())}` };
    }
  }
  const fmt = m => { m = ((m % 1440) + 1440) % 1440; if (m === 0) return 'midnight'; if (m === 720) return 'noon'; const h = Math.floor(m / 60), mi = m % 60; return ((h % 12) || 12) + (mi ? ':' + String(mi).padStart(2, '0') : '') + (h < 12 ? ' AM' : ' PM'); };
  const addDays = (iso, n) => { if (!iso) return ''; const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

  // ── Seasons ──
  function nthWeekday(y, month, weekday, n) {          // n = 1 first … -1 last; weekday 0 = Sunday
    if (n > 0) { const d = new Date(Date.UTC(y, month - 1, 1)); while (d.getUTCDay() !== weekday) d.setUTCDate(d.getUTCDate() + 1); d.setUTCDate(d.getUTCDate() + 7 * (n - 1)); return d; }
    const d = new Date(Date.UTC(y, month, 0)); while (d.getUTCDay() !== weekday) d.setUTCDate(d.getUTCDate() - 1); return d;
  }
  function edge(txt, y, isEnd) {                         // one end of a season → 'YYYY-MM-DD'
    const t = String(txt).toLowerCase().trim();
    const iso = d => d.toISOString().slice(0, 10);
    if (/memorial/.test(t)) return iso(nthWeekday(y, 5, 1, -1));
    if (/labor/.test(t)) return iso(nthWeekday(y, 9, 1, 1));
    if (/columbus|indigenous/.test(t)) return iso(nthWeekday(y, 10, 1, 2));
    if (/independence|july 4|4th of july/.test(t)) return `${y}-07-04`;
    const m = t.match(/(early|mid|late)?\s*([a-z]{3})[a-z]*\.?\s*(\d{1,2})?/);
    if (!m || !MON[m[2]]) return null;
    const mo = MON[m[2]], last = new Date(Date.UTC(y, mo, 0)).getUTCDate();
    let day = m[3] ? +m[3] : m[1] === 'mid' ? 15 : m[1] === 'late' ? (isEnd ? last : 20) : m[1] === 'early' ? (isEnd ? 10 : 1) : (isEnd ? last : 1);
    return `${y}-${String(mo).padStart(2, '0')}-${String(Math.min(day, last)).padStart(2, '0')}`;
  }
  // null = no season / not understood (treat as open all year)
  function inSeason(season, iso) {
    if (!season || typeof season !== 'string') return null;
    if (/year[- ]round|all year/i.test(season)) return true;
    const p = season.split(/\s*(?:–|—|-|to|through|thru)\s*/i); if (p.length < 2) return null;
    const y = +iso.slice(0, 4);
    for (const yy of [y - 1, y]) {               // a season that wraps the new year (Nov–Mar) starts the year before
      const a = edge(p[0], yy, false); let b = edge(p[1], yy, true); if (!a || !b) return null;
      if (b < a) b = edge(p[1], yy + 1, true);
      if (iso >= a && iso <= b) return true;
    }
    return false;
  }
  function reopens(season, iso) {                 // next opening date as 'Mon D', or ''
    const p = String(season || '').split(/\s*(?:–|—|-|to|through|thru)\s*/i); if (p.length < 2) return '';
    const y = +iso.slice(0, 4);
    for (const yy of [y, y + 1]) { const a = edge(p[0], yy, false); if (a && a > iso) return new Date(a + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }); }
    return '';
  }

  // Days when many places close or cut their hours: Thanksgiving, Christmas Eve and Day, New Year's Eve and Day, Easter (Dec 23, 2026)
  function holiday(iso) {
    if (!iso || iso.length !== 10) return null;
    const y = +iso.slice(0, 4), md = iso.slice(5);
    const fixed = { '12-24': 'Christmas Eve', '12-25': 'Christmas Day', '12-31': 'New Year\u2019s Eve', '01-01': 'New Year\u2019s Day' }[md];
    if (fixed) return fixed;
    if (md.slice(0, 2) === '11' && +md.slice(3) >= 22 && +md.slice(3) <= 28 && new Date(iso + 'T12:00:00Z').getUTCDay() === 4) return 'Thanksgiving';
    if (md.slice(0, 2) === '03' || md.slice(0, 2) === '04') {   // Easter Sunday (Gregorian computus)
      const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, g = Math.floor((8 * b + 13) / 25), t = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - t - k) % 7, q = Math.floor((a + 11 * t + 22 * l) / 451);
      const mo = Math.floor((t + l - 7 * q + 114) / 31), da = (t + l - 7 * q + 114) % 31 + 1;
      if (+md.slice(0, 2) === mo && +md.slice(3) === da) return 'Easter Sunday';
    }
    return null;
  }
  const allDay = x => x && x[0] === 0 && x[1] === 1440;

  function status(h, n, season) {
    n = n || now();
    if (season && inSeason(season, n.iso) === false) { const r = reopens(season, n.iso); return { open: false, seasonal: true, next: r ? 'for the season · back ' + r : 'for the season' }; }
    if (!h) return null;
    const { d, m } = n;
    const prev = h[(d + 6) % 7].find(x => x[1] > 1440 && m < x[1] - 1440);
    if (prev) return { open: true, closes: prev[1] - 1440, left: prev[1] - 1440 - m, hol: holiday(addDays(n.iso, -1)) };
    const cur = h[d].find(x => m >= x[0] && m < x[1]);
    if (cur) return { open: true, closes: cur[1], left: cur[1] - m, hol: allDay(cur) ? null : holiday(n.iso) };
    const later = h[d].find(x => x[0] > m);
    if (later) return { open: false, next: 'today ' + fmt(later[0]), hol: holiday(n.iso) };
    for (let i = 1; i <= 7; i++) { const dd = (d + i) % 7; if (h[dd].length) return { open: false, next: (i === 1 ? 'tomorrow ' : DAYN[dd].slice(0, 3) + ' ') + fmt(h[dd][0][0]), hol: holiday(addDays(n.iso, i)) }; }
    return { open: false, next: null };
  }
  // open some time between 5 PM and 10 PM today, and not already closed for the night
  function tonight(h, n, season) {
    n = n || now();
    if (!h || (season && inSeason(season, n.iso) === false)) return false;
    const from = Math.max(n.m, 17 * 60);
    if (from >= 22 * 60) return !!(status(h, n) || {}).open;
    return h[n.d].some(x => x[1] > from + 30 && x[0] < 22 * 60);
  }
  // opens before 11 AM tomorrow
  function tomorrowMorning(h, n, season) {
    n = n || now();
    const t = addDays(n.iso, 1);
    if (!h || (season && inSeason(season, t) === false)) return false;
    return h[(n.d + 1) % 7].some(x => x[0] < 11 * 60 && x[1] > 7 * 60);
  }
  function todayText(h, n) {                           // "11 AM – 9 PM" / "Closed today"
    n = n || now(); if (!h) return '';
    const r = h[n.d]; return r.length ? r.map(x => fmt(x[0]) + ' – ' + fmt(x[1])).join(', ') : 'Closed today';
  }
  function statusText(h, n, season) {                  // one short phrase for a card
    const s = status(h, n, season); if (!s) return '';
    if (s.hol) return s.hol + ': call first · usually ' + (s.open ? 'open until ' + fmt(s.closes) : 'opens ' + s.next);
    if (s.open) return s.left <= 60 ? 'Closes soon · ' + fmt(s.closes) : 'Open now · until ' + fmt(s.closes);
    return 'Closed' + (s.next ? (s.seasonal ? ' ' : ' · opens ') + s.next : '');
  }

  root.DCLHours = { holiday, parse, now, fmt, status, tonight, tomorrowMorning, inSeason, reopens, todayText, statusText, DAYN };
})(typeof window !== 'undefined' ? window : globalThis);
