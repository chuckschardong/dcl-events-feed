/*
 * Restaurant specials on the site — ROADMAP S6–S8 (docs/SPECIALS-SPEC.md)
 * Data: window.HUB_SPECIALS (free data feed via js/feed.js: DCLFeed.load('specials')).
 *
 *   DCLSpecials.on(date)            → [{ s, items }] specials running on that day (YYYY-MM-DD, lake time; default today)
 *   DCLSpecials.byListing(date)     → { listingId: [{ s, items }] }
 *   DCLSpecials.week(listingId)     → [{ date, dow, label, entries:[{ s, items }] }] for the next 7 days
 *   DCLSpecials.today()             → { date, dow }  (dow = 'mon'…'sun')
 *   DCLSpecials.localsOn()          → the visitor's "Include local community events" choice (same switch as Events)
 *
 * Locals nights (audience "locals") are left out unless that switch is on (decision 2026-12-13).
 * Prices, times and dates are shown only as the restaurant posted them — never filled in.
 */
(function (root) {
  const DOW = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
  const DAY_NAME = { mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday', sun: 'Sunday' };
  function lakeDate(offsetDays) {
    const t = new Date(Date.now() + (offsetDays || 0) * 864e5);
    try {
      const p = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit', weekday: 'short' }).formatToParts(t);
      const g = k => (p.find(x => x.type === k) || {}).value;
      return { date: `${g('year')}-${g('month')}-${g('day')}`, dow: String(g('weekday')).slice(0, 3).toLowerCase() };
    } catch (e) {
      return { date: t.toISOString().slice(0, 10), dow: DOW[(t.getDay() + 6) % 7] };
    }
  }
  const dowOf = date => DOW[(new Date(date + 'T12:00:00Z').getUTCDay() + 6) % 7];
  function localsOn() { try { return localStorage.getItem('dcl-ev-local') !== 'off'; } catch (e) { return true; } }
  function all() { return ((root.HUB_SPECIALS && root.HUB_SPECIALS.dcl_specials) || []).filter(s => s && s.status === 'active' && s.listingId); }
  function runs(s, date) { return s.standing || ((!s.validFrom || s.validFrom <= date) && (!s.validTo || date <= s.validTo)); }
  function itemsOn(s, date) {
    const dow = dowOf(date);
    return (s.items || []).filter(i => i.date ? i.date === date : (i.day === dow || i.day === 'any'));
  }
  // A place that is shut that day has no special that day (Dec 25 2026: a lift-ticket discount on a place closed for Christmas)
  function shut(id, date) {
    const H = root.DCLHours, x = H && H.special ? H.special(id, date) : null;
    return x ? x.status === 'closed' : (((root.HUB_SPECIALS && root.HUB_SPECIALS.closedDays) || {})[id] || []).some(c => c.date === date);
  }
  function on(date, opts) {
    date = date || lakeDate().date;
    const withLocals = opts && opts.locals != null ? opts.locals : localsOn();
    return all().filter(s => runs(s, date) && !shut(s.listingId, date) && (withLocals || s.audience !== 'locals'))
      .map(s => ({ s, items: itemsOn(s, date) })).filter(x => x.items.length);
  }
  function byListing(date, opts) {
    const m = {};
    on(date, opts).forEach(x => { (m[x.s.listingId] = m[x.s.listingId] || []).push(x); });
    return m;
  }
  function week(listingId, opts) {
    const out = [];
    for (let i = 0; i < 7; i++) {
      const d = lakeDate(i);
      const entries = on(d.date, opts).filter(x => x.s.listingId === listingId);
      out.push({ date: d.date, dow: d.dow, label: i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : DAY_NAME[d.dow], entries });
    }
    return out;
  }
  // Everything posted for this listing that is running in the next 7 days (for the source / price list footnotes)
  function current(listingId, opts) {
    const days = [0, 1, 2, 3, 4, 5, 6].map(i => lakeDate(i).date);
    const withLocals = opts && opts.locals != null ? opts.locals : localsOn();
    return all().filter(s => s.listingId === listingId && (withLocals || s.audience !== 'locals') && days.some(d => runs(s, d)));
  }
  const fmtDate = d => { try { return new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }); } catch (e) { return d; } };
  root.DCLSpecials = { on, byListing, week, current, today: () => lakeDate(), localsOn, fmtDate, DAY_NAME };
  if (typeof module !== 'undefined') module.exports = root.DCLSpecials;
})(typeof window !== 'undefined' ? window : globalThis);
