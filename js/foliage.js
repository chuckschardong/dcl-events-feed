/* Fall color at the lake — ROADMAP A40 (2026-12-27)
 *
 * Data: hub/foliage.json, written on Thursdays and Fridays from mid-September to mid-November by scripts/fetch_foliage.py
 * from Maryland DNR's weekly report, sent out through the free data feed. This file only words it:
 *
 *   DCLFoliage.load().then(f => { el.innerHTML = DCLFoliage.html(f); });   // '' out of season
 *   DCLFoliage.line(f)                                                     // one short line, '' when there's nothing to say
 *
 * The stage is Garrett County's, from the state's own report. With no recent or clear report the card says when color
 * usually comes and links to the report; it never guesses. Used by the Home and Weather pages and the guide engine.
 */
(function (w) {
  var REPORTS = 'https://news.maryland.gov/dnr/tag/fall-foliage-report/';
  var TOURS = 'https://www.garrettheritage.com/fall-foliage-driving-tours';
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var iso = function (d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); };
  var cache = null;
  function load() {
    if (cache) return Promise.resolve(cache);
    if (w.HUB_FOLIAGE) return Promise.resolve(cache = w.HUB_FOLIAGE);
    var u = w.DCLFeed && w.DCLFeed.url ? w.DCLFeed.url('foliage') : (w.GS_FEED || 'https://cdn.jsdelivr.net/gh/chuckschardong/dcl-events-feed@main/') + 'foliage.json?v=' + Math.floor(Date.now() / 6e5);
    return fetch(u).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { return (cache = j); }).catch(function () { return null; });
  }
  function inSeason(now) { var md = iso(now || new Date()).slice(5); return md >= '09-15' && md <= '11-15'; }
  var STAGE = {
    green:    { t: 'Mostly green so far', s: 'The first color is usually on the high ground.', pct: 8 },
    changing: { t: 'Leaves are changing', s: 'Color is building across the county.', pct: 38 },
    near:     { t: 'Near peak color', s: 'A great time for a drive.', pct: 68 },
    peak:     { t: 'Peak color now', s: 'This is the week to see it.', pct: 88 },
    past:     { t: 'Past peak', s: 'Oaks and hickories hold their gold and russet the longest.', pct: 100 },
  };
  // Places from the state foresters' 2026 reports (high ground peaked first) and the Chamber's self-guided tours
  var HIGH = { t: 'Go high first', s: 'Meadow Mountain, Savage River Reservoir and Big Run were the first areas to peak in 2026.' };
  var SHORT = { t: 'Swallow Falls loop', s: 'About 26 miles and 55 minutes from the McHenry visitors center, by barn quilts, Cranesville Swamp and Swallow Falls State Park.', u: TOURS };
  var DRIVE = { green: HIGH, changing: HIGH, near: HIGH, peak: SHORT, past: SHORT };

  // The newest report that's still current (10 days), or null
  function current(f, now) { var r = f && f.report; if (!r || !STAGE[r.stage]) return null; var age = (new Date(iso(now || new Date()) + 'T12:00:00') - new Date(r.date + 'T12:00:00')) / 864e5; return age >= -1 && age <= 10 ? r : null; }
  function day(d) { return new Date(d + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); }
  function html(f, o) {
    o = o || {}; var now = o.now || new Date(); if (!inSeason(now)) return '';
    addStyles();
    var r = o.example ? { stage: 'peak' } : current(f, now), s = r && STAGE[r.stage], dr = s ? DRIVE[r.stage] : HIGH;
    return '<div class="fol-card"><div class="fol-h">🍁 <b>' + (s ? esc(s.t) + ' in Garrett County' : 'Fall color in Garrett County') + '</b>' + (o.example ? ' <small>Example</small>' : '') + '</div>'
      + '<div class="fol-sub">' + (s ? esc(s.s) : 'Color usually starts in late September and peaks around the middle of October.') + '</div>'
      + (s ? '<div class="fol-bar" role="img" aria-label="' + esc(s.t) + '"><i style="left:' + s.pct + '%"></i></div><div class="fol-lab" aria-hidden="true"><span>Green</span><span>Changing</span><span>Peak</span><span>Past</span></div>' : '')
      + '<div class="fol-drive"><b>' + (s ? 'Best drive this week: ' : 'Where to start: ') + esc(dr.t) + '.</b> ' + esc(dr.s) + (dr.u ? ' <a href="' + dr.u + '" target="_blank" rel="noopener">Directions ↗</a>' : '') + '</div>'
      + '<div class="fol-src">' + (r && r.date ? 'State report of ' + day(r.date) + '. ' : '') + 'Source: <a href="' + esc(r && /^https:\/\/news\.maryland\.gov\//.test(r.url || '') ? r.url : REPORTS) + '" target="_blank" rel="noopener">Maryland DNR ↗</a></div></div>';
  }
  function line(f, o) { o = o || {}; if (!inSeason(o.now || new Date())) return ''; var r = o.example ? { stage: 'peak' } : current(f, o.now); return r ? 'Fall color: ' + { green: 'mostly green so far', changing: 'leaves are changing', near: 'near peak', peak: 'at peak now', past: 'past peak' }[r.stage] : ''; }
  var styled = false;
  function addStyles() {
    if (styled) return; styled = true; var st = document.createElement('style');
    st.textContent = '.fol-card{border:1px solid #eccb9c;border-radius:12px;padding:.8rem .95rem;background:#fff8ee;color:#3b2a18;margin-top:.6rem;text-align:left}'
      + '.fol-h{font-size:1.02rem}.fol-h small{font-weight:600;font-size:.75rem;color:#7a5a30}.fol-sub{margin:.15rem 0 .5rem;font-size:.92rem}'
      + '.fol-bar{position:relative;height:10px;border-radius:99px;background:linear-gradient(90deg,#5d8a3a 0%,#c9a72c 38%,#d9641e 78%,#8a4b2a 100%);margin:.55rem 6px .2rem}'
      + '.fol-bar i{position:absolute;top:-4px;width:18px;height:18px;margin-left:-9px;border-radius:50%;background:#fff;border:4px solid #3b2a18}'
      + '.fol-lab{display:flex;justify-content:space-between;font-size:.75rem;color:#6b5233}'
      + '.fol-drive{margin-top:.55rem;font-size:.92rem;line-height:1.45}.fol-src{margin-top:.45rem;font-size:.78rem;color:#6b5233}.fol-card a{color:#8a3d0c;font-weight:600}.fol-card a:focus-visible{outline:3px solid #8a3d0c;outline-offset:2px}';
    document.head.appendChild(st);
  }
  w.DCLFoliage = { load: load, html: html, line: line, current: current, inSeason: inSeason };
})(window);
