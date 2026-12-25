/*
 * Event clean-up helpers — one copy used everywhere (ROADMAP A25):
 *   hub-admin (import, approve, save), tools/dedupe-events.mjs, tests/check-data.mjs, events.html
 *
 *   EventUtils.normTime('8pm')            → '8:00 PM'
 *   EventUtils.normTime('2:00pm - 6pm')   → '2:00 PM – 6:00 PM'
 *   EventUtils.normEvent(evt)             → same event with tidy name/times/dates (returns a copy)
 *   EventUtils.findDuplicates(list)       → [[evtA, evtB, ...], ...]  groups that are the same event
 *   EventUtils.mergeEvents([a, b, ...])   → one event: most complete details, every date kept
 *   EventUtils.occurrencesOn(list, '2026-12-05') / dayBuckets(...)   → what's on that day (A28)
 *   EventUtils.toICS(list) / downloadICS(list) / calendarLinks(e, date, time)   → calendar files and links (A29)
 *   EventUtils.audienceOf(evt)            → visitor-friendly, or a local-only group (school sports, government…) (A30)
 *
 * Works in the browser (window.EventUtils) and in Node (require).
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.EventUtils = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const clean = s => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
  const T = (h, m, ap) => `${h}:${m} ${ap}`;

  // ── Times: "8pm" / "8 PM" / "8:00pm" → "8:00 PM"; ranges use " – " ──
  function normTime(raw) {
    if (raw == null) return raw;
    let s = clean(raw);
    if (!s) return null;
    s = s.replace(/\s*\b(E[SD]T|ET|Eastern( Time)?)\b\.?/gi, '');            // time zone is always local
    s = s.replace(/\bnoon\b/gi, '12:00 PM').replace(/\bmidnight\b/gi, '12:00 AM');
    // every time that has am/pm
    s = s.replace(/\b(\d{1,2})(?::([0-5]\d))?\s*([ap])\.?\s*m\b\.?/gi, (all, h, m, ap) => {
      h = +h; if (h < 1 || h > 12) return all;
      return T(h, m || '00', ap.toUpperCase() + 'M');
    });
    // "6 – 9:00 PM" / "6:30-9:00 PM": start without am/pm takes the end's (or the opposite if it would run backwards)
    s = s.replace(/\b(\d{1,2})(?::([0-5]\d))?\s*(?:-|–|—|to)\s*(\d{1,2}):(\d{2}) ([AP]M)/g, (all, h, m, eh, em, ap) => {
      h = +h; if (h < 1 || h > 12) return all;
      let sap = ap; if (h > +eh && h !== 12 && +eh !== 12) sap = ap === 'PM' ? 'AM' : 'PM';
      return `${T(h, m || '00', sap)} – ${eh}:${em} ${ap}`;
    });
    // one style of range dash
    s = s.replace(/(\d{1,2}:\d{2} [AP]M)\s*(?:-|–|—|to)\s*(\d{1,2}:\d{2} [AP]M)/g, (all, a, b) => a === b ? a : `${a} – ${b}`);
    return clean(s) || null;
  }

  // Minutes after midnight of the start time, for sorting (null when there is no clock time)
  function startMinutes(time) {
    const m = /(\d{1,2}):(\d{2}) ([AP]M)/.exec(normTime(time) || '');
    if (!m) return null;
    let h = +m[1] % 12; if (m[3] === 'PM') h += 12;
    return h * 60 + +m[2];
  }

  // ── Names: compare "Honi-Honi Bar" and "Honi Honi Bar" as the same ──
  const STOP = new Set(['the', 'a', 'an', 'at', 'of', 'and', 'in', 'on', 'with', 'for', 'to']);
  function nameKey(name) {
    return clean(name).toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '')
      .replace(/&/g, ' and ').replace(/['’`]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  }
  const words = name => nameKey(name).split(' ').filter(w => w && !STOP.has(w));
  const placeKey = e => nameKey(e.town || '') ;

  // ── Categories (ROADMAP A36): one fixed list everywhere; scrapers and Muse invent their own words ──
  const CATEGORIES = ['Festival', 'Market', 'Music', 'Food & Drink', 'Outdoors & Nature', 'Sports & Fitness', 'Arts & Theater', 'Family & Kids', 'Holiday', 'Community', 'Other'];
  // a known variant → standard name (lower-case keys)
  const CAT_ALIASES = {
    'christmas holiday': 'Holiday', 'christmas': 'Holiday', 'holidays': 'Holiday', 'holiday event': 'Holiday', 'seasonal': 'Holiday', 'black friday': 'Market',
    'dining': 'Food & Drink', 'dining specials': 'Food & Drink', 'entertainment': 'Music', 'food': 'Food & Drink', 'drink': 'Food & Drink', 'food and drink': 'Food & Drink', 'restaurant': 'Food & Drink', 'brewery': 'Food & Drink', 'wine': 'Food & Drink',
    'live music': 'Music', 'concert': 'Music', 'concerts': 'Music', 'nightlife': 'Music',
    'festivals': 'Festival', 'fair': 'Festival', 'markets': 'Market', 'shopping': 'Market', 'craft show': 'Market', 'farmers market': 'Market',
    'outdoors': 'Outdoors & Nature', 'nature': 'Outdoors & Nature', 'outdoor recreation': 'Outdoors & Nature', 'hunting': 'Outdoors & Nature',
    'sports': 'Sports & Fitness', 'fitness': 'Sports & Fitness', 'local high school event': 'Sports & Fitness', 'winter sports': 'Sports & Fitness', 'skiing': 'Sports & Fitness',
    'arts': 'Arts & Theater', 'art': 'Arts & Theater', 'theater': 'Arts & Theater', 'theatre': 'Arts & Theater', 'arts & culture': 'Arts & Theater', 'education': 'Community',
    'family': 'Family & Kids', 'kids': 'Family & Kids', 'family-friendly': 'Family & Kids', 'children': 'Family & Kids',
    'community event': 'Community', 'civic': 'Community', 'library': 'Community', 'meeting': 'Community'
  };
  // mixed or vague labels ("Festivals & Holiday", "Entertainment", "Outdoors & Sports") — decided from the event's own words
  const CAT_GUESS = [
    ['Holiday', /\b(christmas|santa|holiday|tree lighting|gingerbread|ornament|nutcracker|new year'?s|thanksgiving|easter|halloween|trick or treat|hanukkah|polar express|grinch|light show|lights|toys for tots|yuletide|winterfest)\b/i],
    ['Market', /\b(market|bazaar|craft (show|fair)|vendor|yard sale|flea|small business saturday|open house sale|sale)\b/i],
    ['Festival', /\b(festival|fest\b|fair\b|carnival|parade|celebration)\b/i],
    ['Music', /\b(live music|band|concert|dj|karaoke|open mic|acoustic|singer|songwriter|tribute|trio|duo|jam)\b/i],
    ['Food & Drink', /\b(dinner|brunch|buffet|menu|tasting|wine|beer|brewery|cocktail|taco|wing|special(s)?|happy hour|appetizer)\b/i],
    ['Sports & Fitness', /\b(basketball|football|soccer|volleyball|wrestling|baseball|softball|race|5k|10k|run\b|ski|skiing|tubing|snowboard|yoga|fitness|tournament|bocce|golf|fat bike|scrimmage)\b/i],
    ['Outdoors & Nature', /\b(hike|hiking|trail|nature|bird|state park|kayak|paddle|fishing|hunting|season\b|wildlife|stargaz|moon)\b/i],
    ['Arts & Theater', /\b(theater|theatre|musical|play\b|art\b|arts|gallery|paint|pottery|craft|class|workshop|poetry|author|book)\b/i],
    ['Family & Kids', /\b(kids|children|family|story ?time|toddler|teen)\b/i]
  ];
  function normCategory(cat, e) {
    const c = clean(cat);
    const exact = CATEGORIES.find(x => x.toLowerCase() === c.toLowerCase());
    if (exact) return exact;
    const alias = CAT_ALIASES[c.toLowerCase()];
    if (alias && alias !== 'Holiday') return alias;
    // vague or mixed label: decide from the event's name first, then its description
    for (const text of [unescText(e && e.name), unescText(e && e.description)]) for (const [name, re] of CAT_GUESS) if (text && re.test(text)) return name;
    return alias || (c ? 'Other' : 'Community');
  }
  function unescText(s) { return String(s || '').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"'); }

  function normEvent(evt) {
    const e = JSON.parse(JSON.stringify(evt || {}));
    for (const k of ['name', 'location', 'address', 'town', 'phone', 'website', 'category', 'sourceLabel']) if (typeof e[k] === 'string') e[k] = clean(e[k]);
    if (typeof e.description === 'string') e.description = e.description.trim();
    if ('category' in e || e.name) e.category = normCategory(e.category, e);
    if (e.schedule && typeof e.schedule === 'object' && e.schedule.time) e.schedule.time = normTime(e.schedule.time);
    if (Array.isArray(e.dates)) {
      const seen = new Map();
      for (const d of e.dates) {
        if (!d || !d.date) continue;
        const x = { ...d, date: clean(d.date), time: normTime(d.time) || null };
        if (typeof x.notes === 'string') x.notes = clean(x.notes) || null;
        const prev = seen.get(x.date);
        // same day twice: keep the more detailed time (a range beats a single time)
        if (!prev) seen.set(x.date, x);
        else if (String(x.time || '').length > String(prev.time || '').length) seen.set(x.date, { ...prev, ...x, notes: prev.notes || x.notes });
      }
      e.dates = [...seen.values()].sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : 0);
    }
    if (Array.isArray(e.tags)) e.tags = [...new Set(e.tags.map(clean).filter(Boolean))];
    return e;
  }

  // ── Duplicates ──
  // Same event when:
  //  • they share a date and the names match once punctuation/case are ignored ("Honi-Honi" = "Honi Honi"), or
  //  • they share a date and one name contains every word of the other ("New Year's Eve at Wisp" / "New Year's Eve Party at Wisp"), or
  //  • the names match exactly but the dates differ (merged into one event with several dates), unless the towns differ
  function isDuplicate(a, b) {
    if (a === b || a.type !== b.type) return false;
    if (a.status === 'removed' || b.status === 'removed') return false;
    const ka = nameKey(a.name).replace(/ /g, ''), kb = nameKey(b.name).replace(/ /g, '');
    if (!ka || !kb) return false;
    const da = new Set((a.dates || []).map(d => d.date));
    const sameDay = a.type === 'dated' && (b.dates || []).some(d => da.has(d.date));
    if (ka === kb) {
      if (sameDay) return true;
      const ta = placeKey(a), tb = placeKey(b);
      return !(ta && tb && ta !== tb);            // same name, other dates → one event with several dates, unless in different towns
    }
    if (!sameDay) return false;
    const wa = words(a.name), wb = words(b.name);
    const [small, big] = wa.length <= wb.length ? [wa, new Set(wb)] : [wb, new Set(wa)];
    return small.length >= 2 && small.every(w => big.has(w));
  }

  function findDuplicates(list) {
    const items = (list || []).filter(Boolean), parent = items.map((_, i) => i);
    const find = i => parent[i] === i ? i : (parent[i] = find(parent[i]));
    for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++)
      if (isDuplicate(items[i], items[j])) parent[find(j)] = find(i);
    const groups = {};
    items.forEach((e, i) => (groups[find(i)] = groups[find(i)] || []).push(e));
    return Object.values(groups).filter(g => g.length > 1);
  }

  const filled = e => Object.entries(e).filter(([k, v]) => v != null && v !== '' && !(Array.isArray(v) && !v.length)).length
    + (e.description ? Math.min(5, String(e.description).length / 80) : 0);

  // Keeps the most complete record (and the oldest id), fills its gaps from the others, keeps every date
  function mergeEvents(group) {
    const g = group.map(normEvent);
    const base = g.slice().sort((a, b) => filled(b) - filled(a))[0];
    const out = JSON.parse(JSON.stringify(base));
    out.id = g.map(e => e.id).filter(Boolean).sort()[0] || out.id;
    for (const e of g) {
      for (const [k, v] of Object.entries(e)) {
        if (v == null || v === '' || (Array.isArray(v) && !v.length)) continue;
        if (out[k] == null || out[k] === '' || (Array.isArray(out[k]) && !out[k].length)) out[k] = JSON.parse(JSON.stringify(v));
      }
      if (e.description && String(e.description).length > String(out.description || '').length) out.description = e.description;
      if (e.name && e.name.length > String(out.name || '').length && words(e.name).length <= words(out.name).length + 2) out.name = e.name;
    }
    out.dates = g.flatMap(e => e.dates || []);
    out.tags = [...new Set(g.flatMap(e => e.tags || []))];
    out.seasons = [...new Set(g.flatMap(e => e.seasons || []))];
    const notes = [...new Set(g.map(e => e.notes).filter(Boolean))];
    if (notes.length) out.notes = notes.join(' | ');
    return normEvent(out);
  }

  // Tidy and de-duplicate a whole list; returns { events, merged: [{ kept, removed: [ids] }] }
  function cleanList(list) {
    const norm = (list || []).map(normEvent);
    const merged = [], drop = new Set(), replace = new Map();
    for (const grp of findDuplicates(norm)) {
      const m = mergeEvents(grp);
      replace.set(m.id, m);
      grp.forEach(e => { if (e.id !== m.id) drop.add(e.id); });
      merged.push({ kept: m.id, name: m.name, removed: grp.map(e => e.id).filter(id => id !== m.id) });
    }
    const events = norm.filter(e => !drop.has(e.id)).map(e => replace.get(e.id) || e);
    return { events, merged };
  }

  // ── Fuzzy "possible duplicates" (ROADMAP A35) — wider net than isDuplicate, for a human (or AI) to review ──
  // "Global Fat Bike Day 2026" vs "Global Fat Bike Day group ride" on the same day at the same park.
  // Words that say nothing about WHICH event it is are ignored, and so are words of the venue name.
  const FILLER = new Set(['the', 'a', 'an', 'at', 'of', 'and', 'in', 'on', 'with', 'for', 'to', 'by', 'from', 'w', 's', 'th', 'annual', 'day', 'night',
    'event', 'events', 'live', 'group', 'ride', 'party', 'presents', 'present', 'celebration', 'featuring', 'feat', 'special', 'deep', 'creek', 'lake',
    'dcl', 'garrett', 'county', 'md', 'maryland', 'join', 'us', 'free', 'new', 'grand', 'opening', 'kickoff', 'weekend', 'saturday', 'sunday', 'friday']);
  function sigWords(e) {
    const venue = new Set(nameKey([e.location, e.town].filter(Boolean).join(' ')).split(' '));
    return [...new Set(nameKey(e.name).split(' ').filter(w => w && !FILLER.has(w) && !/^\d+$/.test(w) && !venue.has(w)))];
  }
  const venueKey = e => nameKey(e.location || e.address || '').split(' ').filter(w => !FILLER.has(w)).slice(0, 2).join(' ');
  // Numbers in the name tell variants apart: "First Day Hike (1-mile)" vs "(3-mile)", "5K" vs "10K", "Session 1" vs "Session 2" (2026-12-13)
  const nameNums = e => (nameKey(e.name).match(/\d+/g) || []).filter(n => !/^(19|20)\d\d$/.test(n)).sort().join(',');
  const numVariants = (a, b) => { const x = nameNums(a), y = nameNums(b); return !!x && !!y && x !== y; };
  // returns [{ a, b, score 0–100, level: 'likely'|'possible', reasons: [] }], best first
  function possibleDuplicates(list, opts) {
    const o = opts || {}, ignore = o.ignore || new Set(), out = [];
    const items = (list || []).filter(e => e && e.status !== 'removed' && e.type === 'dated' && (e.dates || []).length);
    for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
      const a = items[i], b = items[j];
      if (ignore.has(a.id + '|' + b.id) || ignore.has(b.id + '|' + a.id)) continue;
      if (numVariants(a, b)) continue;   // 1-mile vs 3-mile: separate events
      const da = new Map((a.dates || []).map(d => [d.date, d])), shared = (b.dates || []).filter(d => da.has(d.date));
      if (!shared.length) continue;
      const wa = sigWords(a), wb = sigWords(b), inter = wa.filter(w => wb.includes(w)).length;
      const small = Math.min(wa.length, wb.length) || 1, union = new Set(wa.concat(wb)).size || 1;
      const cover = inter / small, jac = inter / union;
      const vA = venueKey(a), vB = venueKey(b), sameVenue = !!vA && vA === vB, otherVenue = !!vA && !!vB && vA !== vB;
      const tA = startMinutes(da.get(shared[0].date).time), tB = startMinutes(shared[0].time);
      const sameTime = tA != null && tB != null && Math.abs(tA - tB) <= 60, farTime = tA != null && tB != null && Math.abs(tA - tB) > 180;
      const otherTime = tA != null && tB != null && !sameTime && !farTime;   // 1–3 hours apart: often a second session, so never 'likely'
      let score = Math.round(cover * 55 + jac * 25 + (sameVenue ? 15 : 0) + (sameTime ? 10 : 0) - (farTime ? 25 : 0) - (otherVenue ? 30 : 0));
      if (otherTime) score = Math.min(score, 60);
      if (inter === 0) score = sameVenue && sameTime ? 35 : 0;   // same place and time, nothing else in common
      if (score < 45) continue;
      const reasons = ['same date (' + shared[0].date + ')'];
      if (inter) reasons.push('shared words: ' + wa.filter(w => wb.includes(w)).join(', '));
      if (sameVenue) reasons.push('same venue'); else if (otherVenue) reasons.push('different venues');
      if (sameTime) reasons.push('similar start time'); else if (farTime) reasons.push('start times 3+ hours apart'); else if (otherTime) reasons.push('different start times — could be two sessions');
      out.push({ a, b, score: Math.min(100, score), level: score >= 70 ? 'likely' : 'possible', reasons });
    }
    // one-time copies of a weekly event ("Take-a-Hike Tuesday" every Tuesday + a Muse post for this Tuesday)
    const weekly = (list || []).filter(e => e && e.status !== 'removed' && isWeekly(e));
    for (const d of items) for (const w of weekly) {
      if (ignore.has(d.id + '|' + w.id) || ignore.has(w.id + '|' + d.id)) continue;
      const hit = coveredBy(d, w); if (!hit) continue;
      out.push({ a: w, b: d, score: hit.score, level: hit.score >= 70 ? 'likely' : 'possible',
        reasons: ['one-time listing on ' + hit.date + ', a day the weekly event already runs', 'shared words: ' + hit.words.join(', '), 'keep the weekly event (A); delete the one-time copy (B) unless it adds something'] });
    }
    return out.sort((x, y) => y.score - x.score);
  }
  // Is a one-time event just one occurrence of a weekly event? (same name words, on a day the weekly one runs)
  function coveredBy(d, w) {
    if (!d || !w || d.type !== 'dated' || !isWeekly(w) || numVariants(d, w)) return null;
    const wd = weekdays(w.schedule), days = (d.dates || []).map(x => x && x.date).filter(Boolean);
    const day = days.find(iso => wd.includes(isoWeekday(iso)) && inMonths(w, isoMonth(iso)));
    if (!day) return null;
    // a different start time from the weekly event's = a different session, not a copy (2026-12-13)
    const td = startMinutes(((d.dates || []).find(x => x && x.date === day) || {}).time), tw = startMinutes((w.schedule || {}).time);
    if (td != null && tw != null && Math.abs(td - tw) > 30) return null;
    const a = sigWords(d), b = sigWords(w), inter = a.filter(x => b.includes(x));
    const sameName = nameKey(d.name).replace(/ /g, '') === nameKey(w.name).replace(/ /g, '');
    const cover = inter.length / (Math.min(a.length, b.length) || 1);
    if (!sameName && (inter.length < 2 || cover < 0.75)) return null;
    return { date: day, words: inter.length ? inter : sigWords(d), score: sameName ? 95 : Math.round(60 + cover * 30) };
  }
  // pending/imported event already listed as a weekly event?
  function coveredByAny(d, list) { return (list || []).some(w => w && w.status !== 'removed' && !!coveredBy(d, w)); }

  // ════════════════════════════════════════════════════════════
  // WHAT'S ON A GIVEN DAY (ROADMAP A28) — shared by Activities and Events
  // ════════════════════════════════════════════════════════════
  const DAY_NAMES = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const pad = n => String(n).padStart(2, '0');
  const isoParts = iso => iso.split('-').map(Number);
  const isoWeekday = iso => { const [y, m, d] = isoParts(iso); return new Date(Date.UTC(y, m - 1, d)).getUTCDay(); };
  const isoMonth = iso => isoParts(iso)[1] - 1;
  function addDays(iso, n) { const [y, m, d] = isoParts(iso); const x = new Date(Date.UTC(y, m - 1, d + n)); return x.getUTCFullYear() + '-' + pad(x.getUTCMonth() + 1) + '-' + pad(x.getUTCDate()); }
  function localISO(date) { const d = date || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }

  // "Friday & Saturday" → [5, 6];  "Weekends" → [0, 6];  "Daily" → all
  function weekdays(schedule) {
    const t = String((schedule && schedule.dayOfWeek) || '').toLowerCase();
    if (/daily|every ?day/.test(t)) return [0, 1, 2, 3, 4, 5, 6];
    const out = DAY_NAMES.map((d, i) => (t.includes(d) || new RegExp('\\b' + d.slice(0, 3) + '\\b').test(t)) ? i : -1).filter(i => i >= 0);
    if (/weekend/.test(t)) out.push(0, 6);
    return [...new Set(out)].sort();
  }
  const schedMonths = e => ((e.schedule && e.schedule.months) || []).map(m => MONTH_NAMES.indexOf(m)).filter(i => i >= 0);
  const isWeekly = e => !!e && e.type === 'recurring' && weekdays(e.schedule).length > 0 && ((e.schedule && e.schedule.frequency) || 'weekly') !== 'annual';
  const isSeasonal = e => !!e && e.type === 'recurring' && !isWeekly(e);
  const isActive = e => !!e && !['cancelled', 'removed', 'completed'].includes(e.status);
  const inMonths = (e, m) => { const ms = schedMonths(e); return !ms.length || ms.includes(m); };

  // "6:00 PM – 9:00 PM" → { start: 1080, end: 1260 };  "Until 3:00 PM" → { start: null, end: 900 };  "Afternoon" → nulls
  function timeRange(time) {
    const t = normTime(time) || '';
    const ts = [...t.matchAll(/(\d{1,2}):(\d{2}) ([AP]M)/g)].map(m => ((+m[1] % 12) + (m[3] === 'PM' ? 12 : 0)) * 60 + +m[2]);
    if (!ts.length) return { start: null, end: null };
    if (/^\s*(until|till|to)\b/i.test(t)) return { start: null, end: ts[0] };
    return { start: ts[0], end: ts.length > 1 ? ts[1] : null };
  }

  // Everything on one day: [{ e, date, time, start, end, kind: 'dated' | 'weekly' | 'season', notes }]
  function occurrencesOn(events, iso) {
    const out = [];
    for (const e of events || []) {
      if (!isActive(e)) continue;
      if (e.type === 'dated') { for (const d of e.dates || []) if (d && d.date === iso) out.push({ e, date: iso, time: d.time || null, notes: d.notes || null, kind: 'dated', ...timeRange(d.time) }); }
      else if (isWeekly(e)) { if (weekdays(e.schedule).includes(isoWeekday(iso)) && inMonths(e, isoMonth(iso))) out.push({ e, date: iso, time: e.schedule.time || null, kind: 'weekly', ...timeRange(e.schedule.time) }); }
      else if (e.type === 'recurring' && schedMonths(e).includes(isoMonth(iso))) out.push({ e, date: iso, time: (e.schedule && e.schedule.time) || null, kind: 'season', start: null, end: null });
    }
    return out.sort((a, b) => (a.start == null ? 9999 : a.start) - (b.start == null ? 9999 : b.start) || a.e.name.localeCompare(b.e.name));
  }

  // Split a day into "now" / "later" / "earlier" / "all day" for a given minute of the day
  function dayBuckets(occ, minuteNow) {
    const B = { now: [], later: [], earlier: [], allDay: [] };
    for (const o of occ) {
      if (o.start == null && o.end == null) { B.allDay.push(o); continue; }
      const st = o.start == null ? 0 : o.start;
      let en = o.end == null ? st + 120 : o.end;            // no end time: assume about 2 hours
      if (en <= st) en += 24 * 60;                           // runs past midnight
      if (minuteNow < st) B.later.push(o);
      else if (minuteNow < en) B.now.push(o);
      else B.earlier.push(o);
    }
    return B;
  }

  // Next date (YYYY-MM-DD) an event happens on or after `from` (null for seasonal events)
  function nextDateOf(e, from) {
    if (e.type === 'dated') { const ds = (e.dates || []).map(d => d && d.date).filter(Boolean).sort(); return ds.find(d => d >= from) || null; }
    if (!isWeekly(e)) return null;
    const wd = weekdays(e.schedule);
    for (let i = 0, d = from; i < 400; i++, d = addDays(d, 1)) if (wd.includes(isoWeekday(d)) && inMonths(e, isoMonth(d))) return d;
    return null;
  }

  // ════════════════════════════════════════════════════════════
  // CALENDAR FILES (ROADMAP A29) — .ics for Apple / Google / Outlook
  // ════════════════════════════════════════════════════════════
  const SITE = 'https://deepcreeklake-tourism.netlify.app';
  const TZ = 'America/New_York';
  const VTIMEZONE = ['BEGIN:VTIMEZONE', 'TZID:America/New_York',
    'BEGIN:DAYLIGHT', 'TZOFFSETFROM:-0500', 'TZOFFSETTO:-0400', 'TZNAME:EDT', 'DTSTART:19700308T020000', 'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU', 'END:DAYLIGHT',
    'BEGIN:STANDARD', 'TZOFFSETFROM:-0400', 'TZOFFSETTO:-0500', 'TZNAME:EST', 'DTSTART:19701101T020000', 'RRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU', 'END:STANDARD',
    'END:VTIMEZONE'];
  const ICS_DAYS = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];

  // The public data files are made HTML-safe in the browser (js/safe-data.js); calendar text must be plain
  const unesc = s => String(s == null ? '' : s).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
  const icsText = s => unesc(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
  function fold(line) {                                      // lines longer than 75 bytes continue on the next line
    const out = []; let cur = '', bytes = 0;
    for (const ch of line) {
      const b = ch.codePointAt(0) < 0x80 ? 1 : ch.codePointAt(0) < 0x800 ? 2 : ch.codePointAt(0) < 0x10000 ? 3 : 4;
      if (bytes + b > (out.length ? 74 : 75)) { out.push(cur); cur = ''; bytes = 0; }
      cur += ch; bytes += b;
    }
    out.push(cur);
    return out.join('\r\n ');
  }
  const compact = iso => iso.replace(/-/g, '');
  const hhmm = min => pad(Math.floor(min / 60) % 24) + pad(min % 60) + '00';

  // Start/end for one date: { allDay, start: 'YYYYMMDD[THHMMSS]', end }
  function span(iso, time) {
    const r = timeRange(time);
    if (r.start == null) return { allDay: true, start: compact(iso), end: compact(addDays(iso, 1)) };
    let end = r.end == null ? r.start + 120 : r.end, endDay = iso;
    if (end <= r.start) endDay = addDays(iso, 1);
    if (end >= 24 * 60) { end -= 24 * 60; endDay = addDays(iso, 1); }
    return { allDay: false, start: compact(iso) + 'T' + hhmm(r.start), end: compact(endDay) + 'T' + hhmm(end) };
  }
  function where(e) {
    const loc = clean(e.location), adr = clean(e.address), town = clean(e.town);
    let s = adr && loc ? (adr.toLowerCase().includes(loc.toLowerCase()) ? adr : loc + ', ' + adr) : (adr || loc);
    if (town && !s.toLowerCase().includes(town.toLowerCase())) s = s ? s + ', ' + town : town;
    return unesc(s);
  }
  const link = e => e.url || SITE + '/events.html#' + e.id;   // e.url: specials calendar points at the venue instead
  const canCalendar = e => isActive(e) && (e.type === 'dated' ? (e.dates || []).some(d => d && d.date) : isWeekly(e));

  function vevent(e, iso, time, notes, opts, rrule) {
    const sp = span(iso, time);
    const desc = [unesc(e.description), notes ? unesc(notes) : '', (time ? 'Time: ' + unesc(time) + '\n' : '') + 'Details: ' + link(e)].filter(Boolean).join('\n\n');
    const L = ['BEGIN:VEVENT', 'UID:' + e.id + (rrule ? '' : '-' + compact(iso)) + '@deepcreeklake-tourism', 'DTSTAMP:' + opts.stamp,
      sp.allDay ? 'DTSTART;VALUE=DATE:' + sp.start : 'DTSTART;TZID=' + TZ + ':' + sp.start,
      sp.allDay ? 'DTEND;VALUE=DATE:' + sp.end : 'DTEND;TZID=' + TZ + ':' + sp.end];
    if (rrule) L.push('RRULE:' + rrule);
    L.push('SUMMARY:' + icsText(e.name));
    if (where(e)) L.push('LOCATION:' + icsText(where(e)));
    L.push('DESCRIPTION:' + icsText(desc), 'URL:' + link(e));
    if (e.category) L.push('CATEGORIES:' + icsText(e.category));
    L.push('END:VEVENT');
    return L;
  }

  // events → text of one .ics file.
  //   opts.from   only dates on/after this day (default: today) — weekly events start at their next date
  //   opts.until  weekly events repeat until this day (default: one year after `from`; '' = no end)
  //   opts.stamp  creation time (default: now) — pass a fixed value for files that must not change between builds
  function toICS(events, opts) {
    const o = Object.assign({ from: localISO(), name: 'Deep Creek Lake Events' }, opts || {});
    if (o.until === undefined) o.until = addDays(o.from, 365);
    if (!o.stamp) o.stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
    const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Deep Creek Lake Tourism//Events//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
      'X-WR-CALNAME:' + icsText(o.name), 'X-WR-TIMEZONE:' + TZ, 'X-PUBLISHED-TTL:PT12H', 'REFRESH-INTERVAL;VALUE=DURATION:PT12H', ...VTIMEZONE];
    let n = 0;
    for (const e of [].concat(events || [])) {
      if (!canCalendar(e)) continue;
      if (e.type === 'dated') {
        for (const d of e.dates || []) if (d && d.date && d.date >= o.from) { L.push(...vevent(e, d.date, d.time, d.notes, o)); n++; }
      } else {
        const first = nextDateOf(e, o.from); if (!first) continue;
        let rule = 'FREQ=WEEKLY;BYDAY=' + weekdays(e.schedule).map(i => ICS_DAYS[i]).join(',');
        const ms = schedMonths(e); if (ms.length && ms.length < 12) rule += ';BYMONTH=' + ms.map(m => m + 1).sort((a, b) => a - b).join(',');
        if (o.until) rule += ';UNTIL=' + compact(o.until) + 'T235959Z';
        L.push(...vevent(e, first, e.schedule.time, null, o, rule)); n++;
      }
    }
    L.push('END:VCALENDAR');
    return { text: L.map(fold).join('\r\n') + '\r\n', count: n };
  }

  // Eastern-time UTC offset for a day ('-04:00' in summer, '-05:00' in winter)
  function etOffset(iso) {
    const [y, m, d] = isoParts(iso);
    const nthSunday = (mon, nth) => { const first = new Date(Date.UTC(y, mon, 1)).getUTCDay(); return 1 + ((7 - first) % 7) + (nth - 1) * 7; };
    const key = m * 100 + d, dstStart = 300 + nthSunday(2, 2), dstEnd = 1100 + nthSunday(10, 1);
    return key >= dstStart && key < dstEnd ? '-04:00' : '-05:00';
  }
  // One-click links for one date of an event
  function calendarLinks(e, iso, time) {
    const sp = span(iso, time), w = where(e), text = unesc(e.name);
    const details = [unesc(e.description).slice(0, 600), 'Details: ' + link(e)].filter(Boolean).join('\n\n');
    const g = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(text) + '&dates=' + sp.start + '/' + sp.end
      + (sp.allDay ? '' : '&ctz=' + encodeURIComponent(TZ)) + '&details=' + encodeURIComponent(details) + (w ? '&location=' + encodeURIComponent(w) : '');
    const iso2 = s => s.slice(0, 4) + '-' + s.slice(4, 6) + '-' + s.slice(6, 8) + (s.length > 8 ? 'T' + s.slice(9, 11) + ':' + s.slice(11, 13) + ':00' + etOffset(s.slice(0, 4) + '-' + s.slice(4, 6) + '-' + s.slice(6, 8)) : '');
    const outlook = 'https://outlook.live.com/calendar/0/deeplink/compose?path=%2Fcalendar%2Faction%2Fcompose&rru=addevent&subject=' + encodeURIComponent(text)
      + '&startdt=' + encodeURIComponent(iso2(sp.start)) + '&enddt=' + encodeURIComponent(iso2(sp.end)) + (sp.allDay ? '&allday=true' : '')
      + '&body=' + encodeURIComponent(details) + (w ? '&location=' + encodeURIComponent(w) : '');
    return { google: g, outlook };
  }

  // Browser only: save a .ics file (opens in the phone's calendar app on iPhone/Android)
  function downloadICS(events, filename, opts) {
    const r = toICS(events, opts);
    if (!r.count) return 0;
    const blob = new Blob([r.text], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = String(filename || 'deep-creek-events').replace(/[^\w-]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) + '.ics';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    return r.count;
  }
  // ════════════════════════════════════════════════════════════
  // WHO IS IT FOR? (ROADMAP A30) — sorts scraped events so local-only ones are easy to skip
  // ════════════════════════════════════════════════════════════
  // Each group has `name` (checked against the event name + category first) and optional `text`
  // (stricter, checked against description/location only if no name matched). First match wins.
  // "visitor" = worth showing tourists; every other group is local-leaning.
  const AUDIENCES = [
    { id: 'notice',   label: 'Closures & notices',      icon: '📢', local: true,
      name: /\b(closed|closure|closing early|cancel+ed|postponed|deadline|applications?|road work|detour|boil water|outage|burn ban|(leaf|brush|trash|bulk) (pick-?up|collection)|(firearms|archery|muzzleloader|hunting|crow|goose|duck|turkey|bear|deer|squirrel|dove) season|waterfowl days)\b/i },
    { id: 'sports',   label: 'School sports',           icon: '🏀', local: true,
      name: /\b(jv|junior varsity|varsity|scrimmage|unified (bocce|flag football|sports)|bocce|(northern|southern) high\b.*\b(basketball|soccer|volleyball|softball|baseball|wrestling|football|track|cross country|swim|golf|tournament|meet|final four|state)|(boys|girls)'? (basketball|soccer|volleyball|softball|baseball|wrestling|track|cross country|swim)|(home|away) vs\.?)\b/i,
      cat: /^local high school event$/i },
    { id: 'school',   label: 'School & youth',          icon: '🏫', local: true,
      name: /\b(high school presents|elementary|middle school|gcps|pta\b|pto\b|school board|board of education|school edition|musical,? kids|jr\.? (musical|edition)|bobcats|4-h|scouts?|youth league)\b/i },
    { id: 'gov',      label: 'Government & civic',      icon: '🏛', local: true,
      name: /\b(meeting|commission(ers)?|council|board of (trustees|directors|appeals|zoning|license)|public hearing|hearing|legislative|legislature|senator|delegate|zoning|ordinance|election|polling|voter|coalition|insurance administration|disaster (center|recovery)|town hall meeting|coffee with|sheriff|state'?s attorney|workgroup|public information)\b/i },
    { id: 'services', label: 'Social services & health', icon: '🤝', local: true,
      name: /\b(quit now|quit smoking|stop smoking|smoking cessation|tobacco cessation|freedom from smoking|food bank|food pantry|mobile market|food boxes|free (healthy )?food|soup kitchen|social services|assistance program|energy assistance|health department|gchd|health fair|blood drive|flu (shot|clinic)|insurance clinic|vaccin\w*|screening|support group|recovery|narcan|overdose|drug[- ]free|mental health|grief|caregiver|senior center|meals on wheels|tax (help|assistance)|legal aid|job fair|career fair|hiring event|(coat|toy|food|book|school supply) drive)\b/i,
      text: /\b(food bank|blood drive|flu clinic|support group|department of social services)\b/i },
    { id: 'business', label: 'Real estate & business',  icon: '🏠', local: true,
      name: /\b(open house\s*(\/\/|:)\s*\w+|open house\b[^a-z]*\d+\s+\w+|real estate|realty|business after hours|chamber (of commerce )?(mixer|meeting|breakfast|luncheon)|networking|ribbon cutting|business (expo|meeting)|webinar|scholarship)\b/i,
      text: /\b(listing agent|sales agent|mls\b)\b/i },
    { id: 'faith',    label: 'Church & faith',          icon: '⛪', local: true,
      name: /\b(worship|church service|sunday service|mass\b|bible study|prayer (meeting|service|breakfast)|vespers|revival|sermon|youth group|vacation bible)\b/i },
    { id: 'library',  label: 'Library & clubs',         icon: '📚', local: true,
      name: /\b(book club|cookbook club|banter|readin'? stuff|reading buddies|knitting|needlework|writers'? (group|workshop)|genealogy|computer (class|help)|tech help|lego club|homeschool|tutoring|esl\b|gaming club|chess club|crafternoon|library board|story ?time|jigsaw|puzzle (competition|swap)|passport program|supply swap|movement class)\b/i,
      text: /\b(ruth enlow|relib\.net|branch library|enlow library)\b/i },
  ];
  const VISITOR = { id: 'visitor', label: 'Visitor-friendly', icon: '✓', local: false };
  const AUD_BY_ID = Object.fromEntries(AUDIENCES.concat(VISITOR).map(a => [a.id, a]));
  // extraRules: [{ match: 'text or /regex/', group: 'sports' | ... | 'visitor' }] — your own corrections, checked first
  function audienceOf(e, extraRules) {
    if (!e) return VISITOR;
    if (e._audience && AUD_BY_ID[e._audience]) return AUD_BY_ID[e._audience];          // set by hand in hub-admin
    const text = unesc([e.name, e.description, e.category, e.location, (e.tags || []).join(' ')].filter(Boolean).join(' • '));
    for (const r of extraRules || []) {
      if (!r || !r.match || !AUD_BY_ID[r.group]) continue;
      const m = /^\/(.+)\/([a-z]*)$/.exec(r.match);
      let hit = false;
      try { hit = m ? new RegExp(m[1], m[2].includes('i') ? m[2] : m[2] + 'i').test(text) : text.toLowerCase().includes(String(r.match).toLowerCase()); } catch (x) { hit = false; }
      if (hit) return AUD_BY_ID[r.group];
    }
    const nameText = unesc([e.name, e.category].filter(Boolean).join(' • '));
    for (const a of AUDIENCES) if (a.name.test(nameText) || (a.cat && a.cat.test(String(e.category || '')))) return a;
    // Only the venue/description hints "local" (e.g. it's at a library): a holiday open house, festival, market,
    // concert or show there is still something visitors would enjoy, so the category wins (2026-12-07)
    if (/^(Holiday|Festival|Market|Music|Arts & Theater|Food & Drink)$/.test(String(e.category || ''))) return VISITOR;
    const rest = unesc([e.description, e.location, e.address].filter(Boolean).join(' • '));
    for (const a of AUDIENCES) if (a.text && a.text.test(rest)) return a;
    return VISITOR;
  }
  const AUDIENCE_GROUPS = [VISITOR].concat(AUDIENCES).map(a => ({ id: a.id, label: a.label, icon: a.icon, local: a.local }));

  // Is a posted "special" really only a closing or opening-hours notice? (Chuck, Dec 25 2026: "Christmas Day CLOSED" was
  // shown as "Special today".) Take out every word about days, times and being open or closed: if nothing is left, it is
  // hours, not a special. "Open 4 PM — Baby Back Ribs" and "Wing Night — open 5–9 PM" keep words, so they stay specials.
  //   'closed' = shut that day · 'hours' = opening hours, early closing, reopening, or one counter closed · null = a special
  const HRS_WORDS = new RegExp('\\b(?:' + [
    "we(?:'re| are| will be)?|is|are|be|will|the|a|an|our|for|on|at|and|or|of|in|to|from|until|till?|through|thru|by|after|before|then|with|this|all|only|just|as|shown|no|food|now|again|back|due",
    'closed|closes?|closing|closure|open(?:s|ed|ing)?|re-?open(?:s|ed|ing)?|hours?|resumes?|regular|normal|usual|holidays?|special hours|adjusted|modified|limited|seasonal|season|staffed|doors?|early|late|break|schedule|correction|flagged|updated?|bar service|menu|pharmacy|lobby|office|kitchen|dining room',
    "christmas|xmas|thanksgiving|easter|new year(?:'?s)?|memorial|labor|independence|presidents?'?|veterans|mother's|father's|eve|days?|week(?:end|s)?|today|tonight|tomorrow|morning|afternoon|evening|night|noon|midnight",
    'mon(?:day)?|tues?(?:day)?|wed(?:nesday)?|thu(?:rs?)?(?:day)?|fri(?:day)?|sat(?:urday)?|sun(?:day)?',
    'jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?',
    '\\d+(?:st|nd|rd|th)?|[ap]m'].join('|') + ')\\b', 'gi');
  function hoursNotice(title) {
    const t = String(title || '').replace(/[\u2018\u2019]/g, "'").replace(/\b([ap])\.\s?m\.?/gi, '$1m').replace(/(\d)\s?([ap]m)\b/gi, '$1 $2').trim();
    if (!/\b(clos(?:ed|es?|ing|ure)|(?:re-?)?open(?:s|ing)?|hours)\b/i.test(t)) return null;
    if (/[a-z0-9]/i.test(t.replace(HRS_WORDS, ' '))) return null;
    const shut = /\bclos(?:ed|ure)\b(?!.*(\bat\b|\bafter\b|\bearly\b|\d ?[ap]m\b))/i.test(t);
    return shut && !/\b(pharmacy|lobby|office|kitchen|dining room|bar service)\b/i.test(t) && !/\bopen\b.*\bclos/i.test(t) ? 'closed' : 'hours';
  }

  const FEED_URL = 'https://cdn.jsdelivr.net/gh/chuckschardong/dcl-events-feed@main/events.ics';

  return { normTime, startMinutes, nameKey, normEvent, isDuplicate, findDuplicates, mergeEvents, cleanList,
    weekdays, isWeekly, isSeasonal, timeRange, occurrencesOn, dayBuckets, nextDateOf, addDays, localISO,
    toICS, calendarLinks, canCalendar, downloadICS, unesc, FEED_URL, audienceOf, AUDIENCE_GROUPS, possibleDuplicates, coveredByAny, normCategory, CATEGORIES, hoursNotice };
});
