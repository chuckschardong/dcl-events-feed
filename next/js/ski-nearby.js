/* More skiing within a day trip — ROADMAP A66 (2026-12-30). The website's Weather and Home pages, and every guest guide
 * (This week at the lake, Slopes tab; always on, no host setting: Chuck, Dec 30).
 *
 *   DCLSkiNearby.load().then(d => DCLSkiNearby.mount(el, d));   // the closed list under the Wisp card (Weather page)
 *   DCLSkiNearby.line(d)                                         // "5 more ski areas within a day trip, 5 open" for Home
 *   DCLSkiNearby.hours(schedule)                                 // "9 AM to 8 PM", "Closed today" or '' when not posted
 *
 * Data: ski-nearby.json in the free feed. Facts and hours are kept in hub/ski-nearby.json; scripts/fetch_ski_nearby.py adds
 * the reports every 30 minutes in ski season. Resorts are never ranked: visitors choose the order.
 */
(function (w) {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const lake = d => new Date(d).toLocaleDateString('en-CA', { timeZone: 'America/New_York' });
  const nice = day => new Date(day + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  let cache = null, styled = false;

  async function load() {
    if (cache) return cache;
    const u = w.DCLFeed ? w.DCLFeed.url('ski-nearby') : (w.GS_FEED || 'https://cdn.jsdelivr.net/gh/chuckschardong/dcl-events-feed@main/') + 'ski-nearby.json?v=' + Math.floor(Date.now() / 6e5);
    try { const r = await fetch(u); if (r.ok) return (cache = await r.json()); } catch (e) {}
    return null;
  }

  const clock = t => { const [h, m] = t.split(':').map(Number); return (h % 12 || 12) + (m ? ':' + String(m).padStart(2, '0') : '') + (h < 12 ? ' AM' : ' PM'); };
  function hours(schedule, now) {
    const day = lake(now || new Date()), row = (schedule || []).find(s => day >= s.from && day <= s.to); if (!row) return '';
    const t = row.week[new Date(day + 'T12:00:00Z').getUTCDay()]; return t ? t.split('-').map(clock).join(' to ') : 'Closed today';
  }

  // One resort, ready to show. A report more than 3 days old is not shown as current.
  function view(r, now) {
    now = now || new Date();
    const n = r.now, day = n && n.reportedAt ? lake(n.reportedAt) : '', fresh = !!day && (new Date(lake(now)) - new Date(day)) / 864e5 <= 3, open = fresh ? n.status === 'open' : !n && !!r.opened && r.opened <= lake(now);
    const sn = (n && n.snow) || {}, snow = fresh ? [sn.last24 ? sn.last24 + '\u2033 new in 24 hrs' : '', sn.base ? sn.base + '\u2033 base' : ''].filter(Boolean).join(', ') : '';
    const shut = fresh && !open, h = shut ? '' : hours(r.schedule, now);
    return { ...r, open, snow, trailsOpen: fresh && open ? n.runs.open : -1, newSnow: fresh ? sn.last24 || 0 : -1,
      trails: shut ? 'Closed right now' : fresh ? `${n.runs.open} of ${n.runs.total} trails` : open ? 'Open for the season' : 'No recent report',
      lifts: shut ? '' : fresh ? `${n.lifts.open} of ${n.lifts.total} lifts open` : 'See its report for open trails',
      bar: fresh && open && n.runs.total ? Math.round(100 * n.runs.open / n.runs.total) : null,
      hours: h ? (h === 'Closed today' ? h : 'Today ' + h) : shut ? '' : 'See resort for hours', when: fresh ? 'Reported ' + nice(day) : '' };
  }
  // Snow tubing: today's posted hours, or closed. '' when the resort posts none
  function tube(t, now) {
    if (!t) return ''; if (t.status === 'closed') return 'Snow tubing: closed right now';
    const h = hours(t.schedule, now); return !h ? 'Snow tubing: see resort for hours' : h === 'Closed today' ? 'Snow tubing: closed today' : 'Snow tubing today: ' + h;
  }
  // Ticket ages (A74, Jan 1, 2027): who skis free or pays less, from the resort's own ticket page. No prices: those change by date.
  function ages(a) { return a && (a.free || a.less) ? [a.free && 'Ski free: ages ' + a.free, a.less && 'Lower ticket price: ages ' + a.less].filter(Boolean).join('. ') + '.' : ''; }
  const agesHTML = (a, name) => ages(a) ? `${esc(ages(a))} <a href="${esc(a.tickets)}" target="_blank" rel="noopener" aria-label="${esc(name)} ticket prices">Ticket prices ↗</a>` : '';
  const SORT = { near: (a, b) => a.miles - b.miles, open: (a, b) => b.trailsOpen - a.trailsOpen, snow: (a, b) => b.newSnow - a.newSnow || a.miles - b.miles };
  // From a rental home: road miles from McHenry, scaled by how much nearer or farther the home is
  const HUB = { lat: 39.56, lng: -79.356 }, flat = (a, b) => 69 * Math.hypot(a.lat - b.lat, (a.lng - b.lng) * 0.77);
  const milesFrom = (r, from) => from && from.lat && r.lat ? Math.round(r.miles * flat(from, r) / flat(HUB, r)) : r.miles;
  function list(d, by, now, from) { return ((d && d.resorts) || []).map(r => view({ ...r, miles: milesFrom(r, from) }, now)).sort(SORT[by] || SORT.near); }
  function season(now) { const m = +lake(now || new Date()).slice(5, 7); return m >= 11 || m <= 4; }
  function line(d, now) {
    const L = list(d, 'near', now), n = L.filter(r => r.open).length; if (!L.length || !season(now)) return '';
    return `${L.length} more ski areas within a day trip` + (n ? `, ${n} open` : '');
  }

  function rows(L, now) {
    return L.map(r => `<li><div class="sn-a"><h3>${esc(r.name)}</h3><small>${esc(r.place)} · about ${+r.miles} mi</small></div>`
      + `<div class="sn-b"><b>${esc(r.trails)}</b>${r.bar == null ? '' : `<i aria-hidden="true"><s style="width:${r.bar}%"></s></i>`}${r.lifts ? `<small>${esc(r.lifts)}</small>` : ''}</div>`
      + `<div class="sn-c">${r.hours ? `<b>${esc(r.hours)}</b>` : ''}${r.note && /^Today .*[5-9](:\d\d)? PM|^Today .*1[01](:\d\d)? PM/.test(r.hours) ? `<small>${esc(r.note)}</small>` : ''}${r.verify && /^Today/.test(r.hours) ? '<small>Verify hours with resort</small>' : ''}${r.snow ? `<small>${esc(r.snow)}</small>` : ''}</div>`
      + (r.tubing ? `<div class="sn-t"><b>${esc(tube(r.tubing, now))}</b>${/today: /.test(tube(r.tubing, now)) ? `<small>${esc([r.tubing.note, r.tubing.verify ? 'verify with resort' : ''].filter(Boolean).join(', '))}</small>` : ''}</div>` : '')
      + (r.ages ? `<div class="sn-t sn-g">${agesHTML(r.ages, r.name)}</div>` : '')
      + `<div class="sn-d"><a href="${esc(r.report)}" target="_blank" rel="noopener" aria-label="${esc(r.name)} full report">Full report ↗</a><a href="https://www.google.com/maps/dir/?api=1&amp;destination=${encodeURIComponent(r.address)}" target="_blank" rel="noopener" aria-label="Directions to ${esc(r.name)}">Directions ↗</a>${r.when ? `<small>${esc(r.when)}</small>` : ''}</div></li>`).join('');
  }
  // Snow trails (A69, Dec 30): the two state parks' own cross-country and sledding reports. Older than 3 days: not shown as current.
  function trail(t, now) {
    const n = t.now, ok = !!n && (new Date(lake(now || new Date())) - new Date(n.reportedAt)) / 864e5 <= 3; if (!ok) return { ...t, head: 'No recent report', facts: ['Call the park before you go'], when: '' };
    const on = n.groomedOn ? ' ' + nice(n.groomedOn) : '';
    const head = n.groomed ? 'Ski trails groomed' + on : n.snow === 0 ? 'No snow on the trails' : n.groomed === false ? 'Ski trails not groomed' : 'See the park\u2019s report';
    return { ...t, head, good: !!n.groomed, when: 'Reported ' + nice(n.reportedAt), facts: [n.groomed && n.groomedTrails ? n.groomedTrails + ' trails' : '', n.snow ? n.snow + '\u2033 of snow' : '', n.thin ? 'Thin snow in places' : '',
      n.rentals === true ? 'Ski and snowshoe rentals' + (n.rentalHours ? ' ' + n.rentalHours : ' available') : n.rentals === false ? 'No ski rentals right now' : '', n.sledding === true ? 'Sledding open' : n.sledding === false ? 'Sledding closed' : ''].filter(Boolean) };
  }
  function trailsHTML(d, now) {
    const T = ((d && d.trails) || []).map(t => trail(t, now)); if (!T.length || !season(now)) return '';
    return `<section class="snt" id="snowTrails" aria-labelledby="sntH"><h3 id="sntH">Snow trails</h3><p>Cross-country skiing, snowshoeing and sledding at the state parks</p><ul>`
      + T.map(t => `<li><h4>${esc(t.name)}</h4><small>${esc(t.place)}</small><b class="${t.good ? 'on' : ''}">${esc(t.head)}</b><span>${t.facts.map(esc).join(' · ')}</span><div><a href="${esc(t.report)}" target="_blank" rel="noopener" aria-label="${esc(t.name)} report">Park report ↗</a><a href="https://www.google.com/maps/dir/?api=1&amp;destination=${encodeURIComponent(t.address)}" target="_blank" rel="noopener" aria-label="Directions to ${esc(t.name)}">Directions ↗</a><a href="tel:${esc(t.phone)}" aria-label="Call ${esc(t.name)}">${esc(t.phone)}</a>${t.when ? `<small>${esc(t.when)}</small>` : ''}</div></li>`).join('')
      + `</ul><p>Snow changes fast, so check before you drive. Snowshoers and walkers: please stay off the ski tracks.</p></section>`;
  }
  function mount(el, d, now, from) {
    const L = list(d, 'near', now, from), T0 = trailsHTML(d, now); if (!el || !(L.length || T0) || !season(now)) return false;
    if (!L.length) { styles(); el.innerHTML = T0; el.hidden = false; return true; }
    styles(); const n = L.filter(r => r.open).length, T = L.filter(r => r.tubing).length;
    el.innerHTML = T0 + `<details class="sn" id="skiNearby"><summary><span><b>More skiing &amp; tubing within a day trip</b><small>${L.length} ski areas in West Virginia and Pennsylvania${n ? `, ${n} open` : ''}${T ? `. ${T} with snow tubing` : ''}</small></span></summary><div class="sn-in">`
      + `<div class="sn-sort" role="group" aria-label="Sort by"><span>Sort by</span>${[['near', 'Closest'], ['open', 'Most trails open'], ['snow', 'Most new snow']].map(([k, t], i) => `<button type="button" data-s="${k}" aria-pressed="${!i}">${t}</button>`).join('')}${T ? '<button type="button" data-t aria-pressed="false">With tubing</button>' : ''}</div>`
      + `<ul>${rows(L, now)}</ul><p>These are mountain drives, usually an hour or more in good weather.${from ? ' Miles are from this home.' : ''} Check the roads (<a href="https://chart.maryland.gov/" target="_blank" rel="noopener">MD</a>, <a href="https://wv511.org/" target="_blank" rel="noopener">WV</a>, <a href="https://www.511pa.com/" target="_blank" rel="noopener">PA</a>) and the resort's own report before you go. Trail and lift counts come from OnTheSnow; hours come from each resort and can change.</p></div></details>`;
    el.hidden = false;
    el.querySelector('.sn-sort').addEventListener('click', e => {
      const b = e.target.closest('button'), all = q => [...el.querySelectorAll('.sn-sort ' + q)]; if (!b) return;
      if (b.hasAttribute('data-t')) b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); else all('[data-s]').forEach(x => x.setAttribute('aria-pressed', x === b));
      const by = all('[aria-pressed=true][data-s]')[0].dataset.s, only = all('[data-t][aria-pressed=true]').length;
      el.querySelector('.sn ul').innerHTML = rows(list(d, by, now, from).filter(r => !only || r.tubing), now);
    });
    const box = el.querySelector('details'), jump = () => { if (location.hash === '#skiNearby') { box.open = true; box.scrollIntoView(); } }; addEventListener('hashchange', jump); jump();
    box.addEventListener('toggle', () => { if (box.open && w.gtag) gtag('event', 'ski_nearby_open'); });
    return true;
  }
  function styles() {
    if (styled) return; styled = true; const st = document.createElement('style');
    st.textContent = `.sn,.snt{--sn-card:#fff;--sn-line:#d5e2ea;--sn-ink:#1a3a5c;--sn-muted:#4b5c69;--sn-link:#1f6f7e;--sn-on:#12395a;--sn-onink:#fff}
#twSkiNear :is(.sn,.snt){--sn-card:var(--card,#fff);--sn-line:var(--line,#d5e2ea);--sn-ink:var(--ink,#1a3a5c);--sn-muted:var(--muted,#4b5c69);--sn-link:var(--primary,#1f6f7e);--sn-on:var(--btn-bg,#12395a);--sn-onink:var(--btn-ink,#fff)}
.sn{background:var(--sn-card);border:1px solid var(--sn-line);border-radius:12px;color:var(--sn-ink);line-height:1.45;margin-top:.9rem;scroll-margin-top:90px}
.snt{background:var(--sn-card);border:1px solid var(--sn-line);border-radius:12px;color:var(--sn-ink);line-height:1.45;margin-top:.9rem;padding:.9rem 1.1rem;scroll-margin-top:90px}
.snt h3{margin:0;font-size:1.12rem;color:var(--sn-ink)}.snt p{margin:0;font-size:.86rem;color:var(--sn-muted)}.snt ul{list-style:none;margin:.7rem 0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:.9rem 1.6rem}
.snt li{border-top:1px solid var(--sn-line);padding-top:.7rem}.snt h4{margin:0;font-size:1.02rem;color:var(--sn-ink)}.snt small{font-size:.86rem;color:var(--sn-muted)}.snt li>b{display:block;margin-top:.3rem}.snt b.on::before{content:"\\2713\\00a0"}.snt span{display:block;font-size:.92rem}
.snt li div{display:flex;flex-wrap:wrap;align-items:center;gap:0 1.1rem}.snt a{display:inline-flex;align-items:center;min-height:44px;color:var(--sn-link);font-weight:600;font-size:.88rem}.snt a:focus-visible{outline:3px solid #2a7f8f;outline-offset:2px}
.sn small{display:block;font-size:.86rem;color:var(--sn-muted);font-weight:400}
.sn summary{display:flex;align-items:center;justify-content:space-between;gap:1rem;padding:.9rem 1.1rem;cursor:pointer;list-style:none;border-radius:12px}
.sn summary::-webkit-details-marker{display:none}.sn summary b{font-size:1.12rem}
.sn summary::after{content:"Show";flex:none;color:var(--sn-link);font-weight:700;font-size:.92rem}.sn[open] summary::after{content:"Hide"}
.sn-in{padding:0 1.1rem 1rem}.sn-sort{display:flex;flex-wrap:wrap;align-items:center;gap:.5rem;padding-bottom:.8rem}.sn-sort span{font-size:.88rem;color:var(--sn-muted)}
.sn-sort button{min-height:44px;padding:0 1rem;border-radius:999px;border:1px solid var(--sn-muted);background:var(--sn-card);color:var(--sn-ink);font:600 .88rem/1 inherit;font-family:inherit;cursor:pointer}
.sn-sort button[aria-pressed=true]{background:var(--sn-on);border-color:var(--sn-on);color:var(--sn-onink)}
.sn :is(summary,button,a):focus-visible{outline:3px solid #2a7f8f;outline-offset:2px}
.sn ul{list-style:none;margin:0;padding:0}.sn li{display:grid;grid-template-columns:1.35fr 1.1fr 1.25fr auto;gap:.6rem 1.1rem;align-items:center;padding:.75rem 0;border-top:1px solid var(--sn-line)}
.sn h3{margin:0;font-size:1.02rem;color:var(--sn-ink)}.sn li b{font-size:.96rem}.sn-c b{font-size:.9rem;font-weight:600}
.sn i{display:block;height:6px;max-width:150px;border-radius:3px;background:var(--sn-line);margin:.25rem 0}.sn s{display:block;height:6px;border-radius:3px;background:#2e8b3a}
.sn-t{grid-column:1/-1;order:5;font-size:.9rem}.sn-t b{font-size:.92rem!important;font-weight:600}.sn-t small{display:inline}.sn-g a{display:inline-block;padding:.35rem 0}.sn-t small::before{content:" · "}
.sn a{color:var(--sn-link);font-weight:600}.sn-d{min-width:112px}.sn-d a{display:flex;align-items:center;min-height:32px;font-size:.88rem}
.sn-in>p{margin:0;padding-top:.8rem;border-top:1px solid var(--sn-line);font-size:.86rem;color:var(--sn-muted)}
@media(max-width:700px){.sn-t{order:0;margin-top:.2rem}.sn li{display:flex;flex-direction:column;align-items:stretch;gap:0;padding:.7rem 0 .2rem}.sn-b,.sn-c{margin-top:.2rem}.sn-b i{display:none}.sn-b b,.sn-b small,.sn-c b,.sn-c small{display:inline}.sn-b small::before,.sn-c b+small::before,.sn-c small+small::before{content:" · "}.sn-d{display:flex;flex-wrap:wrap;align-items:center;gap:0 1.2rem}.sn-d a{min-height:44px}}`;
    document.head.appendChild(st);
  }
  // Wisp's own posted hours on its card: skiing while the slopes are open, tubing unless the report says it's closed
  function wispHours(card, d, open, tubing, now) {
    if (!card || !d || !d.wisp || card.querySelector('.sn-wisp')) return;
    const h = open ? hours(d.wisp.schedule, now) : '', t = d.wisp.tubing && tubing !== false && hours(d.wisp.tubing.schedule, now) ? tube(d.wisp.tubing, now) : '';
    const say = [h && (h === 'Closed today' ? 'Skiing: closed today' : 'Skiing today: ' + h), t].filter(Boolean); if (!say.length) return;
    const p = document.createElement('div'); p.className = 'slopes-sub sn-wisp'; p.textContent = say.join(' · '); card.querySelector('.slopes-h').after(p);
  }
  function wispAges(card, d, now) {
    if (!card || !d || !d.wisp || !ages(d.wisp.ages) || !season(now) || card.querySelector('.sn-wages')) return;
    const p = document.createElement('div'); p.className = 'slopes-sub sn-wages'; p.innerHTML = agesHTML(d.wisp.ages, 'Wisp Resort'); (card.querySelector('.sn-wisp') || card.querySelector('.slopes-h')).after(p);
  }
  w.DCLSkiNearby = { ages, wispAges, trail, trailsHTML, tube, wispHours, load, list, view, line, hours, season, mount };
})(window);
