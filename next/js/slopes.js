/* Wisp slopes report — ROADMAP A41 (2026-12-14)
 *
 * Data: hub/slopes.json, written a few times a day (Nov–Apr) by scripts/fetch_slopes.py and sent out
 * through the free data feed. This file only words it:
 *
 *   DCLSlopes.load().then(s => { el.innerHTML = DCLSlopes.html(s); });   // '' when there's nothing to show
 *   DCLSlopes.line(s)   // one short line of plain text, for tight spots
 *
 * Shown only in ski season (Nov–Apr) or while an opening date is coming up. Used by the Weather page,
 * the Wisp pop-up on Activities and the guide engine (guides/engine/guide.js loads this file from the site).
 *
 * Live cams (2026-12-14): the card also shows Wisp's two webcams (ResortCams, which allows embedding).
 * A still picture first (refreshed every 5 minutes); tapping opens the live view in a pop-up, so phones
 * don't stream video until asked. Styles are added by this file so it looks right on the site and in guides.
 */
(function (w) {
  const me = document.currentScript;
  let ROOT = me && me.src ? me.src.replace(/js\/slopes\.js(\?.*)?$/, '') : '';
  if (/cdn\.jsdelivr\.net/.test(ROOT)) ROOT = 'https://deepcreeklake-tourism.netlify.app/';   // loaded from the feed by a guide
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const DAY = d => new Date(d + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  let cache = null;

  async function load() {
    if (cache) return cache;
    if (w.HUB_SLOPES) return (cache = w.HUB_SLOPES);
    const feed = w.DCLFeed ? w.DCLFeed.url('slopes') : (w.GS_FEED || 'https://cdn.jsdelivr.net/gh/chuckschardong/dcl-events-feed@main/') + 'slopes.json?v=' + Math.floor(Date.now() / 6e5);   // free data feed
    const urls = [feed, ROOT + 'data/slopes.json'];
    for (const u of urls) { try { const r = await fetch(u); if (r.ok) return (cache = await r.json()); } catch (e) {} }
    return null;
  }

  function inSeason(s, now) {
    if (!s) return false;
    const m = now.getMonth();                     // 0 = Jan
    const winter = m >= 10 || m <= 3;             // Nov–Apr
    const today = now.toISOString().slice(0, 10);
    if (s.status === 'open') return true;
    if (s.openingDate && s.openingDate >= today && winter) return true;
    return winter && !(s.closingDate && s.closingDate < today);
  }

  // what it says, in parts
  function parts(s, now) {
    now = now || new Date();
    if (!inSeason(s, now)) return null;
    const today = now.toISOString().slice(0, 10);
    if (s.status !== 'open') {
      if (s.openingDate && s.openingDate > today) return { head: `Wisp opens for the season ${DAY(s.openingDate)}`, sub: 'Projected opening date — it depends on snow and snowmaking weather.', open: false };
      if (s.openingTbd) return { head: 'Wisp hasn\'t opened for the season yet', sub: 'Opening day depends on snow and snowmaking weather; it will show here once Wisp opens.', open: false };
      if (s.closingDate && s.closingDate < today) return null;
      return { head: 'Wisp slopes are closed today', sub: 'Check Wisp\'s report for snow tubing and other activities.', open: false };
    }
    const bits = [`${s.runs.open} of ${s.runs.total} trails`, `${s.lifts.open} of ${s.lifts.total} lifts open`];
    const sn = s.snow || {};
    if (sn.base) bits.push(`${sn.base}″ base`);
    if (sn.last24) bits.push(`${sn.last24}″ new in 24 hrs`); else if (sn.last72) bits.push(`${sn.last72}″ new in 3 days`);
    const extras = [];
    if (s.tubing === true) extras.push('tubing open');
    if ((s.nightDays || []).includes(now.getDay())) extras.push('night skiing tonight');
    if (s.terrainPark === true) extras.push('terrain park open');
    const lv = s.byLevel || {};
    const level = ['green', 'blue', 'black'].filter(k => lv[k]).map(k => `${{ green: '🟢', blue: '🔵', black: '⚫' }[k]} ${lv[k].open}/${lv[k].total}`).join('  ');
    const lake = d => new Date(d).toLocaleDateString('en-CA', { timeZone: 'America/New_York' });
    const lead = s.reportedAt && lake(s.reportedAt) !== lake(now) ? `Wisp (reported ${DAY(lake(s.reportedAt))}): ` : 'Wisp today: ';   // "today" only when the report is
    return { head: lead + bits.join(' · '), sub: [level, extras.length ? extras.join(' · ') : ''].filter(Boolean).join('   '), open: true };
  }

  // Opening day (Dec 27, 2026): for the first 10 days Wisp is open, the site and the guides announce it. '' when there's no news.
  function justOpened(s, now) {
    now = now || new Date();
    if (!s || s.status !== 'open' || !s.openedOn) return null;
    const days = Math.floor((new Date(now.toLocaleDateString('en-CA', { timeZone: 'America/New_York' }) + 'T12:00:00') - new Date(s.openedOn + 'T12:00:00')) / 864e5);
    if (days < 0 || days > 9) return null;
    return { title: days === 0 ? 'Wisp opened for the season today!' : 'Wisp is open for the season!',
      sub: `${s.runs.open} of ${s.runs.total} trails and ${s.lifts.open} of ${s.lifts.total} lifts open` + (s.tubing === true ? ', plus tubing' : '') };
  }
  // The announcement bar at the top of the website's Home page (it looks for #wispNews, else goes above the first section)
  function news(s, now) {
    const n = justOpened(s, now), at = document.getElementById('wispNews'); if (!n || !at) return;
    addStyles();
    at.innerHTML = `<a class="slopes-news" href="weather.html#slopesBox"><span aria-hidden="true">⛷</span><span><b>${esc(n.title)}</b> ${esc(n.sub)}.</span><span class="go">Today's report ›</span></a>`; at.hidden = false;
  }

  function updated(s) {
    if (!s.reportedAt) return '';
    const d = new Date(s.reportedAt);
    return 'Wisp last updated it ' + d.toLocaleString('en-US', { weekday: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'America/New_York' }) + '; we check every 30 minutes';
  }

  function html(s, opts) {
    opts = opts || {};
    const p = parts(s, opts.now);
    if (!p) return '';
    addStyles();
    return `<div class="slopes-card${p.open ? ' open' : ''}"><div class="slopes-h">⛷ <b>${esc(p.head)}</b></div>`
      + (p.sub ? `<div class="slopes-sub">${esc(p.sub)}</div>` : '')
      + `<div class="slopes-src">${esc(updated(s))}${s.reportedAt ? ' · ' : ''}Source: <a href="${esc(s.source)}" target="_blank" rel="noopener">${esc(s.sourceLabel || 'OnTheSnow')}</a> · <a href="${esc(s.details)}" target="_blank" rel="noopener">Wisp's full report &amp; cams ↗</a></div>${jumpsHTML()}${opts.cams !== false ? camsHTML() : ''}</div>`;
  }

  // ── Wisp webcams ──
  const CAMS = [
    { id: 'base', name: 'Base area', img: 'https://ftp.resortcams.com/wisp/image.jpg', live: 'https://www.resortcams.com/webcams/wisp/iframe/?autoplay=1' },
    { id: 'park', name: 'Mountain Park', img: 'https://ftp.resortcams.com/wisp-resort-mountain-park/image.jpg', live: 'https://www.resortcams.com/webcams/wisp-resort-mountain-park/iframe?autoplay=1' },
  ];
  const stamp = () => Math.floor(Date.now() / 3e5);   // new picture every 5 minutes
  // jump buttons into Wisp's own report (trail-by-trail detail lives only there)
  const REPORT = 'https://www.wispresort.com/mountain-report-cams/';
  const JUMPS = [['slopes', '⛷ Trails'], ['lifts', '🚡 Lifts'], ['trails', '🗺 Trail map']];
  function jumpsHTML() {
    return `<div class="slopes-jumps" aria-label="Wisp's full report">` + JUMPS.map(([a, t]) =>
      `<a href="${REPORT}#${a}" target="_blank" rel="noopener">${t} ↗</a>`).join('') + `</div>`;
  }
  function camsHTML() {
    return `<div class="slopes-cams">` + CAMS.map(c => `<button type="button" class="slopes-cam" data-cam="${c.id}" aria-label="Watch the ${esc(c.name)} cam live">`
      + `<img src="${esc(c.img)}?t=${stamp()}" alt="Wisp ${esc(c.name)} webcam" loading="lazy" width="320" height="180" onerror="this.closest('.slopes-cam').hidden=true">`
      + `<span>📹 ${esc(c.name)} · <b>Live</b></span></button>`).join('') + `</div>`;
  }
  let styled = false;
  function addStyles() {
    if (styled) return; styled = true;
    const st = document.createElement('style');
    st.textContent = `.slopes-news{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:.35rem .7rem;padding:.7rem 1rem;background:#12395a;color:#fff;text-decoration:none;font-size:.98rem;text-align:center}
.slopes-news .go{font-weight:700;text-decoration:underline}
.slopes-news:focus-visible{outline:3px solid #ffd27a;outline-offset:-4px}
.slopes-jumps{display:flex;flex-wrap:wrap;gap:.4rem;margin-top:.55rem}
.slopes-jumps a{display:inline-flex;align-items:center;min-height:36px;padding:.25rem .75rem;border-radius:999px;border:1px solid #9cc7d0;background:#fff;color:#1f6f7e;font-size:.82rem;font-weight:600;text-decoration:none}
.slopes-jumps a:hover{background:#e9f5f7}
.slopes-jumps a:focus-visible{outline:3px solid #2a7f8f;outline-offset:2px}
.slopes-cams{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.5rem;margin-top:.6rem}
.slopes-cam{position:relative;display:block;padding:0;border:0;border-radius:10px;overflow:hidden;cursor:pointer;background:#cfe0ee;aspect-ratio:16/9;font:inherit}
.slopes-cam img{display:block;width:100%;height:100%;object-fit:cover}
.slopes-cam span{position:absolute;left:0;right:0;bottom:0;padding:.25rem .5rem;background:linear-gradient(transparent,rgba(0,0,0,.65));color:#fff;font-size:.78rem;text-align:left}
.slopes-cam:focus-visible{outline:3px solid #2a7f8f;outline-offset:2px}
.slopes-live{position:fixed;inset:0;z-index:5000;background:rgba(8,20,32,.82);display:flex;align-items:center;justify-content:center;padding:12px}
.slopes-live-box{width:min(960px,100%);background:#0b1620;border-radius:14px;overflow:hidden;color:#fff}
.slopes-live-bar{display:flex;align-items:center;justify-content:space-between;gap:.5rem;padding:.45rem .5rem .45rem .9rem;font-size:.9rem}
.slopes-live-bar a{color:#9fd6e0}
.slopes-live-bar button{min-width:44px;min-height:44px;border:0;background:none;color:#fff;font-size:1.2rem;cursor:pointer}
.slopes-live iframe{display:block;width:100%;aspect-ratio:16/9;border:0;background:#000}
@media (max-width:420px){.slopes-cams{grid-template-columns:1fr}}`;
    document.head.appendChild(st);
  }
  function openLive(id, from) {
    const c = CAMS.find(x => x.id === id); if (!c) return;
    const d = document.createElement('div');
    d.className = 'slopes-live';
    d.innerHTML = `<div class="slopes-live-box" role="dialog" aria-modal="true" aria-label="Wisp ${esc(c.name)} live cam">`
      + `<div class="slopes-live-bar"><span>📹 Wisp · ${esc(c.name)} — live</span><button type="button" aria-label="Close">✕</button></div>`
      + `<iframe src="${esc(c.live)}" title="Wisp ${esc(c.name)} live webcam" allow="autoplay; fullscreen" allowfullscreen></iframe>`
      + `<div class="slopes-live-bar" style="font-size:.75rem;opacity:.8"><span>Camera by ResortCams</span><a href="https://www.wispresort.com/mountain-report-cams/" target="_blank" rel="noopener">Wisp's report &amp; cams ↗</a></div></div>`;
    const close = () => { d.remove(); document.removeEventListener('keydown', key, true); if (from && from.focus) from.focus(); };
    const key = e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
    d.addEventListener('click', e => { if (e.target === d || e.target.closest('button[aria-label="Close"]')) close(); });
    document.addEventListener('keydown', key, true);
    document.body.appendChild(d);
    d.querySelector('button').focus();
    if (w.gtag) w.gtag('event', 'wisp_cam_open', { cam: id });
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('.slopes-cam[data-cam]');
    if (b) { e.preventDefault(); e.stopPropagation(); openLive(b.getAttribute('data-cam'), b); }
  }, true);
  // refresh the still pictures every 5 minutes while the page is open
  setInterval(() => { document.querySelectorAll('.slopes-cam img').forEach(i => { i.src = i.src.replace(/\?t=\d+$/, '') + '?t=' + stamp(); }); }, 3e5);

  function line(s, now) { const p = parts(s, now); return p ? '⛷ ' + p.head : ''; }

  w.DCLSlopes = { load, html, line, parts, justOpened, news, CAMS, openLive };
})(window);
