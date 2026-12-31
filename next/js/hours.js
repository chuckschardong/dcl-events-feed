/* Opening hours — one parser for the site and the guides (ROADMAP A51, 2026-12-14)
 *
 * Moved here from js/listing-page.js so Dining/Lodging/Services and the guest guides answer
 * "open now / open tonight / open tomorrow morning / closed for the season" the same way.
 *
 *   const h = DCLHours.parse(listing.hours, iso);       // iso only matters for "8am–sunset"
 *                                                        // [[ [from, to], … ] × 7]  (0 = Monday, minutes; to may pass 1440)
 *   const now = DCLHours.now();                          // { d, m, iso }  — at the lake (US Eastern)
 *   DCLHours.status(h, now, listing.seasonalDates)       // { open, closes, left } | { open:false, next, seasonal? } | null
 *                                                        // open also covers the last 5 minutes before opening: { open, soon: true, opens }
 *   DCLHours.tonight(h, now, season)                     // open some time 5–10 PM today (and not already closed for the night)
 *   DCLHours.tomorrowMorning(h, now, season)             // opens before 11 AM tomorrow
 *   DCLHours.inSeason(season, iso)                       // true / false / null (no season set or not understood)
 *
 *   DCLHours.part('10:30 AM')                          // 'Late morning': the general time a trip plan shows (also takes minutes or '10:30')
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

  // "8am–sunset" (state parks): sunset at the lake on that date, to 5 minutes. Without a date, today's
  function sun(rise, iso) {
    const d = new Date((iso || now().iso) + 'T17:00:00Z'), g = 2 * Math.PI / 365 * ((d - Date.UTC(d.getUTCFullYear(), 0, 1)) / 864e5), rad = Math.PI / 180;
    const eq = 229.18 * (.000075 + .001868 * Math.cos(g) - .032077 * Math.sin(g) - .014615 * Math.cos(2 * g) - .040849 * Math.sin(2 * g)), dec = .006918 - .399912 * Math.cos(g) + .070257 * Math.sin(g) - .006758 * Math.cos(2 * g) + .000907 * Math.sin(2 * g);
    const ha = Math.acos(Math.cos(90.833 * rad) / (Math.cos(39.5 * rad) * Math.cos(dec)) - Math.tan(39.5 * rad) * Math.tan(dec)) / rad, off = now(d).m - 1020;   // 17:00 UTC read on a lake clock gives the offset
    return Math.round((720 + 4 * (79.33 + (rise ? -ha : ha)) - eq + off) / 5) * 5;
  }
  let sunIso = null;
  function tmin(t) {
    if (/^\s*(sunset|dusk)\b/i.test(t)) return sun(false, sunIso); if (/^\s*(sunrise|dawn)\b/i.test(t)) return sun(true, sunIso);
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
    if (y % 1440 === 1439) y += 1;                        // "11:59 PM" means midnight
    return [x, y];
  }
  function parse(h, iso) { sunIso = iso || null; try { return parseWeek(h); } finally { sunIso = null; } }
  function parseWeek(h) {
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
  const SOON = 5;   // "open right now" starts 5 minutes before the doors open (Chuck, Dec 25, 2026)
  const allDay = x => x && x[0] === 0 && x[1] === 1440;

  function status(h, n, season, conf) {   // conf(iso): true when that day's hours were posted by the place
    const hday = iso => conf && conf(iso) ? null : holiday(iso);
    n = n || now();
    if (season && inSeason(season, n.iso) === false) { const r = reopens(season, n.iso); return { open: false, seasonal: true, next: r ? 'for the season · back ' + r : 'for the season' }; }
    if (!h) return null;
    const { d, m } = n;
    const prev = h[(d + 6) % 7].find(x => x[1] > 1440 && m < x[1] - 1440);
    if (prev) return { open: true, closes: prev[1] - 1440, left: prev[1] - 1440 - m, hol: hday(addDays(n.iso, -1)) };
    const cur = h[d].find(x => m >= x[0] && m < x[1]);
    if (cur) return { open: true, closes: cur[1], left: cur[1] - m, hol: allDay(cur) ? null : hday(n.iso) };
    const later = h[d].find(x => x[0] > m);
    if (later && later[0] - m <= SOON) return { open: true, soon: true, opens: later[0], closes: later[1], left: later[1] - m, hol: hday(n.iso) };
    if (later) return { open: false, next: 'today ' + fmt(later[0]), hol: hday(n.iso) };
    for (let i = 1; i <= 7; i++) { const dd = (d + i) % 7; if (h[dd].length) return { open: false, next: (i === 1 ? 'tomorrow ' : DAYN[dd].slice(0, 3) + ' ') + fmt(h[dd][0][0]), hol: hday(addDays(n.iso, i)) }; }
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
    return textFor(status(h, n, season));
  }
  function textFor(s) {
    if (!s) return '';
    if (s.txt) return s.txt;
    if (s.closedToday) return 'Closed today' + (s.why ? ' · ' + s.why : '') + (s.next && !s.hol ? ' · opens ' + s.next : '');
    if (s.hol) return s.hol + ': call first · usually ' + (s.open ? 'open until ' + fmt(s.closes) : 'opens ' + s.next);
    if (s.soon) return 'Opens at ' + fmt(s.opens) + (s.day ? ' (' + s.day + ' hours)' : '');
    if (s.open) return s.left <= 60 ? 'Closes soon · ' + fmt(s.closes) : 'Open now · until ' + fmt(s.closes) + (s.day ? ' (' + s.day + ' hours)' : '');
    return 'Closed' + (s.next ? (s.seasonal ? ' ' : ' · opens ') + s.next : '');
  }

  // ── Posted holiday and special hours (ROADMAP GD44) ──
  // From the holiday-hours feed (window.HUB_HOLIDAY, one row per place per date) and "CLOSED" days in the specials feed.
  const mins = t => { const x = /^(\d{1,2}):(\d\d) ([AP])M$/.exec(t || ''); return x ? (+x[1] % 12 + (x[3] === 'P' ? 12 : 0)) * 60 + +x[2] : null; };
  const hrows = () => (root.HUB_HOLIDAY && root.HUB_HOLIDAY.dcl_holiday_hours) || [];
  function special(id, iso) {
    if (!id) return null;
    const r = hrows().find(x => x.listingId === id && x.date === iso); if (r) return r;
    const c = ((root.HUB_SPECIALS && root.HUB_SPECIALS.closedDays) || {})[id], y = c && c.find(x => x.date === iso);
    return y ? { status: 'closed', date: iso, why: y.why || '' } : null;
  }
  // Hours typed in words, made readable: "Open 15:00 (closing time not stated)" → "from 3 PM, closing time not posted"
  function words(t) {
    const c = x => { const m = /^(\d\d?):(\d\d)$/.exec(x); return fmt(+m[1] * 60 + +m[2]); };
    t = String(t).trim().replace(/\s*\([^)]*\b(venue|graphic|flyer|lists?)\b[^)]*\)/ig, m => /not stated|legible/i.test(m) ? '; closing not stated' : '').replace(/\s*([-–]|\btil+\b|\buntil\b|\bto\b)\s*\?+/i, '; closing not stated')
      .replace(/^open (\d\d?):(\d\d)\s*[-–]\s*(\d\d?)((?::\d\d)?)\s*([ap])m/i, (m, a, am, b, bm, x) => { const late = /p/i.test(x), same = +a % 12 < +b % 12; return (+a) + ':' + am + ' ' + ((same ? late : !late) ? 'PM' : 'AM') + ' - ' + b + bm + ' ' + x.toUpperCase() + 'M'; })   // "3:00-10:00 PM" is 3 PM, never 3 AM; "11:00-2:00 PM" is 11 AM (Dec 29)
      .replace(/[;,]\s*(venue|post|page|flyer) (says|states|lists)[^;]*/i, '').replace(/\s*\((closing time )?not stated[^)]*\)/i, '; closing not stated').replace(/\s*\(clos[^)]*not stated[^)]*\)/i, '; closing not stated').replace(/;?\s*close shown as [^;]*/i, '; closing not stated')
      .replace(/;\s*serving hours not stated/i, '').replace(/[;,]\s*clos\w*( time)? not (re)?stated/i, ', closing time not posted').replace(/[;,]\s*hours not stated/i, ', hours not posted')
      .replace(/^open (\d\d?:\d\d)\s*[-–]\s*(\d\d?:\d\d)(?!\s*[ap]m)/i, (m, a, b) => c(a) + ' – ' + c(b)).replace(/^open (\d\d?:\d\d)(?!\s*[ap]m)\b/i, (m, a) => 'from ' + c(a)).replace(/^open (at|from) /i, 'from ').replace(/^open (?=\d[^;,]*, closing time not posted)/i, 'from ')
      .replace(/\b12 ?noon\b/i, 'noon').replace(/:00(?= ?[AP]M)/g, '').replace(/(\d ?[AP]M|noon|midnight)\s*-\s*(?=\d)/g, '$1 – ');
    return t;
  }
  function label(r) {                                   // "7 AM – 2 PM", "until 4 PM", "closed", "pickup only, until noon"
    if (r.status === 'closed') return 'closed';
    const a = mins(r.open), b = mins(r.close);
    const t = (r.hoursText ? words(r.hoursText) : '') || (a === 0 && (b === 0 || b === 1439) ? 'open 24 hours' : a != null && b != null ? fmt(a) + ' – ' + fmt(b) : b != null ? 'until ' + fmt(b) : a != null ? 'from ' + fmt(a) : 'open, hours not posted');
    return (r.status === 'pickup' ? 'pickup only, ' : '') + t;
  }
  // Notes come from the person who read the post. Only the parts a guest can use are shown, never how we know
  const INNER = /\b(posts?|posted|graphic|flyer|corrections?|supersed\w*|listing_?id|listings|rows?|verified|hours_?text|statement|invented|guess|confirmed|restated|company|store page|not stated|does not specify|not listed|location|otherwise|listed hours|(re)?checked|guessed|venue|wording|unchanged)\b/i;
  const noteOf = r => String((r && r.note) || '').split(/;\s+|\.\s+(?=[A-Z])/).map(x => x.trim().replace(/\.$/, '')).filter(x => x && !INNER.test(x) && !/^(extended )?(regular|holiday) hours\b/i.test(x)).map(x => x.charAt(0).toUpperCase() + x.slice(1)).join('. ');
  const dayName = r => r.why || holiday(r.date) || '';
  function week(id, h, n) {                             // the usual week with the posted days put in
    n = n || now(); if (!id) return h;
    let w = null;
    for (const i of [0, 1, 2, 3, 4, 5, -1]) {
      const r = special(id, addDays(n.iso, i)); if (!r) continue;
      w = w || (h ? h.slice() : [[], [], [], [], [], [], []]);
      const a = mins(r.open); let b = mins(r.close); if (a != null && b != null && b <= a) b += 1440;
      w[(n.d + i + 7) % 7] = r.status === 'open' && a != null && b != null ? [[a, b]] : [];
    }
    return w || h;
  }
  function statusOf(id, h, n, season) {
    n = n || now();
    const t = special(id, n.iso);
    if (!t && !h) return null;
    if (t && t.status !== 'closed' && !(t.status === 'open' && mins(t.open) != null && mins(t.close) != null)) {
      const b = mins(t.close);
      if (b == null || n.m < b) return { open: null, txt: (dayName(t) || 'Today') + ': ' + label(t) };
    }
    const s = status(week(id, h, n), n, t ? null : season, iso => !!special(id, iso));
    if (!s) return s;
    if (t && t.status === 'closed' && !s.open) { s.closedToday = true; s.why = dayName(t); }
    else if (t && s.open) s.day = dayName(t);
    return s;
  }
  const statusTextOf = (id, h, n, season) => textFor(statusOf(id, h, n, season));
  function upcoming(id, n, days) {                      // posted days from today on: [{ date, name, text, note }]
    n = n || now(); const out = [];
    for (let i = 0; i <= (days == null ? 7 : days); i++) { const iso = addDays(n.iso, i), r = special(id, iso); if (r) out.push({ date: iso, name: dayName(r) || new Date(iso + 'T12:00:00Z').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' }), text: label(r), note: noteOf(r) }); }
    return out;
  }
  // Holidays in the next days that places have posted hours for: [{ iso, name }]
  function holidaysAhead(n, days) {
    n = n || now(); const out = [];
    for (let i = 0; i <= (days == null ? 7 : days); i++) { const iso = addDays(n.iso, i), name = holiday(iso); if (name && hrows().some(r => r.date === iso)) out.push({ iso, name }); }
    return out;
  }
  // Chains go after the local places, so a long list of fast food never buries them
  const CHAIN = /mcdonald|burger king|wendy.?s\b|taco bell|arby|\bkfc\b|subway|sheetz|dairy queen|pizza hut|domino.?s|little caesar|papa john|denny.?s|perkins|bob evans|ledo pizza|starbucks|dunkin|walmart|\baldi\b|food lion|shop .?n.? save|save a lot|\bcvs\b|walgreens|rite aid|dollar (general|tree)|family dollar|lowe.?s\b|tractor supply|royal farms|7-eleven|\bpilot (travel|flying)|\bihop\b|cinnabon|stop .?n.? save/i;
  const isChain = v => CHAIN.test(String(v || ''));
  // The FAQ answer, written from the same rows, so the FAQ and the cards can never disagree
  function holidayFaq(n) {
    const hs = holidaysAhead(n, 7); if (!hs.length) return null;
    const names = hs.map(x => x.name), long = iso => new Date(iso + 'T12:00:00Z').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });
    const place = r => r.venue.replace(/ — /g, ', ') + (r.town ? ' (' + r.town + ')' : '');
    const line = r => '- ' + place(r) + (r.listingId ? ' @' + r.listingId : '') + ' — ' + label(r) + (noteOf(r) ? '. ' + noteOf(r) : '') + (r.phone ? ' · ' + r.phone : '');
    const answer = hs.map(x => {
      const rows = hrows().filter(r => r.date === x.iso), by = (s, c) => rows.filter(r => r.status === s && isChain(r.venue) === !!c), t = x.name + ', ' + long(x.iso);
      return [by('open').length ? '## ' + t + ': open\n' + by('open').map(line).join('\n') : '', by('open', 1).length ? '## Also open: chains\n' + by('open', 1).map(line).join('\n') : '', by('pickup').concat(by('pickup', 1)).length ? '## ' + t + ': pickup only\n' + by('pickup').concat(by('pickup', 1)).map(line).join('\n') : '',
        by('closed').length ? '## ' + t + ': closed\n- These places posted that they are closed: ' + by('closed').map(place).join(', ') + '.' : '', by('closed', 1).length ? (by('closed').length ? '' : '## ' + t + ': closed\n') + '- Chains closed: ' + by('closed', 1).map(place).join(', ') + '.' : ''].filter(Boolean).join('\n');
    }).join('\n') + '\n- Only places that posted their hours are listed. Hours can still change, so call before you drive.';
    const verified = hrows().map(r => r.verified || '').sort().pop() || '';
    return { id: 'holiday-hours', cat: 'Dining', q: 'What\u2019s open on ' + (names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] : names[0]) + '?', tags: ['seasonal'], reviewed: verified.slice(0, 7), featured: .5, answer };
  }

  // General times of day for trip plans (Dec 28): guests see "Late morning", never "10:30 AM". [name, from, up to] in minutes
  const PARTS = [['Early morning', 300, 540], ['Mid-morning', 540, 630], ['Late morning', 630, 690], ['Midday', 690, 780], ['Early afternoon', 780, 870], ['Mid-afternoon', 870, 960], ['Late afternoon', 960, 1020], ['Early evening', 1020, 1110], ['Evening', 1110, 1230], ['Late evening', 1230, 1740]];
  function part(t) { const m = typeof t === 'number' ? t : t ? tmin(t) : null; if (m == null) return ''; const x = m < 300 ? m + 1440 : m; return (PARTS.find(p => x >= p[1] && x < p[2]) || ['Late evening'])[0]; }
  // 'about 1½ hours' between two times, to the nearest half hour
  function about(a, b) { const x = tmin(a || ''), y = tmin(b || ''); if (x == null || y == null) return ''; const h = Math.max(1, Math.round((y - x + (y < x ? 1440 : 0)) / 30)) / 2; return h === .5 ? 'about 30 minutes' : h === 1 ? 'about an hour' : 'about ' + Math.floor(h) + (h % 1 ? '½' : '') + ' hours'; }

  root.DCLHours = { PARTS, part, about, special, statusOf, statusTextOf, week, upcoming, holidaysAhead, holidayFaq, isChain, dayLabel: label, holiday, parse, now, fmt, status, tonight, tomorrowMorning, inSeason, reopens, todayText, statusText, DAYN };
})(typeof window !== 'undefined' ? window : globalThis);
