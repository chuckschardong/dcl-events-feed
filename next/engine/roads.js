/* Live alerts, road conditions and webcams (ROADMAP GD37 + GD38, 2026-12-23). guide.js loads this and hands over GSRoads.start(X).
 *
 *  1. Alerts, on every page of every plan: a bar under the header. Serious ones also open once as a pop-up.
 *       National Weather Service (read straight from the guest's phone) + snow emergencies and closed highways (roads.json).
 *  2. "Roads right now" in the Roads & winter travel section: road temperatures, cameras by route, drive-day outlook, help if stuck.
 *  3. Webcams the host links, in the section where they belong.
 *
 * roads.json is written about every 15 minutes by .github/workflows/roads.yml in the PUBLIC repo dcl-events-feed ("live" branch),
 * because the state's feeds can't be read from a web page. Rule: old or missing data is said out loud, never shown as "all clear".
 */
window.GSRoads = (function () {
  'use strict';
  var ROADS = 'https://raw.githubusercontent.com/chuckschardong/dcl-events-feed/live/roads.json';
  var CHART = 'https://chart.maryland.gov/', SNOWPAGE = CHART + 'SnowEmergencyPlan/GetSnowEmergencyPlan';
  var COUNTY = 'https://www.garrettcountymd.gov/emergency-management/news/2026-01/citizen-notifications-alerts';
  var OLD = 90 * 60, MAX = 3 * 3600;   // seconds: after 90 minutes a reading is called old; after 3 hours it isn't used
  var X = null, D = null, tried = false, NWS = [], list = [], seen = null, route = 'near', cam = '';

  // friendly names, by the state's station id
  var ST = { 1150: 'US 219 at the lake', 134: 'Keysers Ridge', 154: 'the West Virginia line', 1117: 'I-68 near Friendsville', 1130: 'I-68 near Bittinger', 1116: 'I-68 near New Germany', 131: 'Savage Mountain', 195: 'I-68 at Frostburg', 110: 'US 50 south of Oakland', 135: 'MD 135 on Backbone Mountain', 1107: 'MD 135 toward Bloomington' };
  // each stop: camera (matched by the state's name for it), our name, road station
  var LAKE = [/^US 219 AT DEEP CREEK/i, 'US 219 at the lake', 1150], KEY = [/Keysers? Ridge Tower/i, 'Keysers Ridge, I-68 at US 219', 134], OLDM = [/^I-68 at Old Morgantown/i, 'I-68 near Friendsville', 1117];
  var ROUTES = {
    near: ['Near the lake', [LAKE, KEY, [/MD 135 at Salt Dome/i, 'MD 135, Backbone Mountain', 135], [/US 50 AT TABLE ROCK/i, 'US 50 south of Oakland', 110]]],
    west: ['From Pittsburgh or Morgantown', [[/^I-68 at WV Line/i, 'I-68 at the West Virginia line', 154], [/Exit 4 MD 42/i, 'I-68 Exit 4, Friendsville', 0], OLDM, KEY, LAKE]],
    east: ['From DC or Baltimore', [[/^I-68 at Exit 33/i, 'I-68 Exit 33, Frostburg', 195], [/^I-68 at Savage Mountain/i, 'I-68, Savage Mountain', 131], [/Exit 24 Lower New Germany/i, 'I-68 Exit 24, New Germany', 1116], [/Grantsville Tower/i, 'I-68 Exit 22, Grantsville', 0], KEY, LAKE]],
    south: ['From the south', [[/US 50 AT TABLE ROCK/i, 'US 50 south of Oakland', 110], [/MD 135 AT MEADOW/i, 'MD 135 toward Bloomington', 1107], [/MD 135 at Salt Dome/i, 'MD 135, Backbone Mountain', 135], LAKE]]
  };
  function $(i) { return document.getElementById(i); }
  function esc(s) { return X.esc(String(s == null ? '' : s)); }
  function now() { return Date.now() / 1000; }
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function put(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function clock(t) { var d = new Date(t * 1000), day = d.toDateString() === new Date().toDateString() ? '' : d.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'America/New_York' }) + ' '; return day + d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/New_York' }).replace(':00', ''); }
  function age() { return D ? now() - D.at : Infinity; }
  function has(k) { return D && age() < MAX && Array.isArray(D[k]); }

  // ── 1. alerts ──
  function tidy(t) { return String(t || '').replace(/\r/g, '').replace(/([^\n])\n(?![\n*•])/g, '$1 ').replace(/\n{3,}/g, '\n\n').trim(); }
  function fromNWS(j) {
    var by = {};
    (j.features || []).forEach(function (f) {
      var p = f.properties || {}, v = ((p.parameters || {}).VTEC || [''])[0].split('.'), end = Date.parse(p.ends || p.expires) / 1000;
      if (p.status !== 'Actual' || p.messageType === 'Cancel' || !p.event || (end && end < now())) return;
      var a = { key: 'nws:' + (v.length > 5 ? v.slice(2, 6).join('.') : p.event + ':' + String(p.ends || p.expires).slice(0, 10)), title: p.event, end: end || 0, from: Date.parse(p.onset) / 1000 || 0,
        big: /Warning$|Emergency/i.test(p.event) && !/^(Flood|Red Flag|Lakeshore|Special)/i.test(p.event), text: tidy(p.description), todo: tidy(p.instruction), by: 'National Weather Service', url: 'https://www.weather.gov/lwx/DeepCreekLake' };
      if (!by[a.key]) by[a.key] = a;
    });
    return Object.keys(by).map(function (k) { return by[k]; });
  }
  function fromRoads() {
    var out = [];
    if (has('snow')) D.snow.filter(function (s) { return !s.lifted; }).forEach(function (s) {
      out.push({ key: 'snow:' + s.since, title: 'Snow emergency in Garrett County', end: 0, from: s.since, big: true, by: 'Maryland DOT', url: SNOWPAGE,
        text: 'A snow emergency plan is in effect' + (s.since ? ' since ' + clock(s.since) : '') + '.' + (s.note ? '\n\n' + s.note : ''), todo: SNOW_TODO });
    });
    if (has('events')) D.events.filter(function (e) { return e.closed; }).forEach(function (e) {
      out.push({ key: 'road:' + e.id, title: 'Road closed: ' + place(e), end: 0, from: e.since, big: false, by: 'Maryland DOT', url: CHART, text: e.text + (e.lanes ? '\n\n' + e.lanes : ''), todo: 'Check the cameras or your map app for another way before you leave.' });
    });
    return out;
  }
  var SNOW_TODO = 'Stay off the roads if you can. If you have to drive, state law asks for snow tires or chains on snow emergency routes. The state highway agency says most all-weather tires count. Don\'t park on those routes: plows need them clear.';
  function place(e) { return String(e.text || '').replace(/^.*?@\s*/, '').replace(/\s*\[.*$/, '').slice(0, 70) || 'nearby highway'; }
  function until(a) { return a.from > now() + 1800 ? 'starts ' + clock(a.from) : a.end ? 'until ' + clock(a.end) : ''; }
  /* Demo scenarios (sample guide only; Chuck, Dec 23): Demo controls > Emergency, or ?alert=storm | severe | advisory on the
     sample's link. Everything made up says "Example". Cameras stay real. */
  var DEMO = {
    storm: { road: { 1150: 27, 134: 22, 154: 26, 1117: 24, 1130: 23, 1116: 23, 131: 21, 195: 28, 110: 30, 135: 24, 1107: 29 }, snowing: true,
      a: [['Winter Storm Warning', true, 'Heavy snow. 8 to 12 inches possible on the ridges, with wind gusts up to 40 mph.', 'Stay off the roads if you can. If you must travel, keep an extra flashlight, food and water in your vehicle.', 20]] },
    severe: { a: [['Tornado Warning', true, 'A severe thunderstorm capable of producing a tornado was seen near McHenry, moving east at 35 mph.', 'Go to the lowest floor now. Stay in an inside room, away from windows.', 0.75], ['Severe Thunderstorm Warning', true, 'Wind gusts up to 60 mph and quarter-size hail.', 'Go indoors, stay away from windows, and get off the lake.', 1]] },
    advisory: { a: [['Wind Advisory', false, 'Wind gusts up to 45 mph. Some branches and power lines could come down.', 'Close umbrellas and bring in or tie down loose things on the deck and dock.', 10]] }
  };
  function example() {
    var t = now(); return (DEMO[X.demo] || DEMO.storm).a.map(function (a, i) {
      return { key: 'demo' + i, demo: true, title: 'Example: ' + a[0], end: t + a[4] * 3600, from: t - 900, big: a[1], by: 'Example only. This is not a real alert', url: 'https://www.weather.gov/lwx/DeepCreekLake', text: a[2], todo: a[3] }; });
  }
  function demoRoads(real) {   // the storm: icy roads, a snow emergency and a closed highway, with today's real cameras
    var d = DEMO[X.demo], t = Math.floor(now()); if (!d || !d.road) return real;
    return { at: t, missing: [], cams: real && real.cams, snow: [{ county: 'Garrett', since: t - 5400, lifted: 0, note: '' }],
      events: [{ id: 'demo', text: 'Crash @ I-68 EAST AT EXIT 14 US 219', closed: true, lanes: 'All lanes closed', since: t - 1500 }, { id: 'demo2', text: 'Disabled vehicle @ US 219 NORTH AT MOSSER RD', closed: false, lanes: '', since: t - 600 }],
      stations: Object.keys(d.road).map(function (id) { return { id: id, name: ST[id], road: d.road[id], air: d.road[id] - 4, precip: 'Snow', at: t - 420 }; }) };
  }
  function forecast() {   // the storm's first two days, for "Your drive days" only
    var W = X.wx(); return W && DEMO[X.demo] && DEMO[X.demo].snowing ? W.map(function (w, i) { return i > 1 ? w : Object.assign({}, w, { code: 75, snow: i ? 3.5 : 7, hi: 26, lo: 17, pop: 95 }); }) : W;
  }
  function seenKeys() { if (!seen) { try { seen = JSON.parse(get('gs-alerts-seen') || '[]'); } catch (e) { seen = []; } if (!Array.isArray(seen)) seen = []; } return seen; }
  function mark(k) { if (seenKeys().indexOf(k) === -1) { seen.push(k); seen = seen.slice(-40); put('gs-alerts-seen', JSON.stringify(seen)); } }
  function alerts() {
    var ex = X.demo && DEMO[X.demo], mine = fromRoads();
    if (ex) mine.forEach(function (a) { a.demo = true; a.title = 'Example: ' + a.title; a.by = 'Example only. This is not a real alert'; });
    list = (ex ? example() : []).concat(ex && !ex.road ? [] : mine, ex ? [] : NWS.filter(function (a) { return !a.end || a.end > now(); })).sort(function (a, b) { return (b.big ? 1 : 0) - (a.big ? 1 : 0); });
    var bar = $('gsAlert');
    if (!list.length) { if (bar) bar.remove(); return; }
    if (!bar) {
      bar = document.createElement('div'); bar.id = 'gsAlert'; bar.setAttribute('role', 'status');
      var m = document.querySelector('main'); m.insertBefore(bar, m.firstChild);
      bar.addEventListener('click', function () { open(list); });
    }
    var a = list[0], h = '<button type="button" class="' + (a.big ? 'big' : '') + '">' + X.gi('triangle-alert', 20) + '<span><b>' + esc(a.title) + '</b> ' + esc(until(a)) + (list.length > 1 ? ' · ' + (list.length - 1) + ' more' : '') + '</span><u>Details</u></button>';
    if (bar._h !== h) { bar.innerHTML = h; bar._h = h; }
    var fresh = list.filter(function (x) { return x.big && (x.demo ? !bar._demo : seenKeys().indexOf(x.key) === -1); });
    // never on top of another pop-up, and not while a host is editing
    if (fresh.length && !document.querySelector('dialog[open]') && !X.busy()) { bar._demo = true; open(fresh); }
  }
  function open(l) {
    if (!window.HTMLDialogElement || document.querySelector('dialog[open]')) return;
    var d = document.createElement('dialog'); d.className = 'gs-dlg al-dlg'; d.setAttribute('aria-label', 'Alerts for Deep Creek Lake');
    d.innerHTML = l.map(function (a) {
      return '<article class="' + (a.big ? 'big' : '') + '"><h3>' + X.gi('triangle-alert', 22) + esc(a.title) + '</h3><p class="al-w">' + esc([until(a), a.by].filter(Boolean).join(' · ')) + '</p>'
        + (a.todo ? '<p><b>What to do:</b> ' + esc(String(a.todo).replace(/\b5 1 1\b/g, '511')) + '</p>' : '') + (a.text ? '<details' + (a.todo ? '' : ' open') + '><summary>Full message</summary><div class="al-t">' + esc(a.text) + '</div></details>' : '')
        + '<p><a href="' + esc(a.url) + '" target="_blank" rel="noopener">Latest from the source ↗</a></p></article>'; }).join('')
      + '<p class="al-n">In danger? Call 911. This guide may not show every alert, so keep emergency alerts turned on in your phone\'s settings.</p><div class="gs-dlgacts"><button type="button" class="gs-btn" data-x autofocus>Got it</button></div>';
    document.body.appendChild(d); l.forEach(function (a) { if (!a.demo) mark(a.key); });
    d.addEventListener('close', function () { d.remove(); }); d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('[data-x]')) d.close(); });
    d.showModal();
  }

  // ── 2. roads ──
  function station(id) { return has('stations') ? D.stations.filter(function (s) { return +s.id === +id && now() - s.at < MAX; })[0] : null; }
  function camera(re) { return has('cams') ? D.cams.filter(function (c) { return re.test(c.name); })[0] : null; }
  function verdict() {   // -> { t: one line, k: ok | care | bad | none, at }
    var st = has('stations') ? D.stations.filter(function (s) { return now() - s.at < MAX; }) : [];
    if (!st.length || age() > OLD) return { k: 'none', t: tried ? 'Live road readings aren\'t coming through right now.' : 'Checking the roads…' };
    var cold = st.slice().sort(function (a, b) { return a.road - b.road; }), c = cold[0], hot = cold[cold.length - 1].road, at = Math.min.apply(null, st.map(function (s) { return s.at; })), nm = function (s) { return ST[s.id] || s.name; };
    var ice = cold.filter(function (s) { return s.road <= 32; }), wet = st.filter(function (s) { return /snow|sleet|freez|ice/i.test(s.precip); })[0];
    var cl = has('events') && D.events.filter(function (e) { return e.closed; })[0], sn = has('snow') && D.snow.some(function (s) { return !s.lifted; });
    var temp = ice.length ? 'The road surface is at or below freezing at ' + (ice.length === st.length && st.length > 1 ? 'all ' + st.length + ' spots we check' : ice.length > 3 ? ice.length + ' of ' + st.length + ' spots' : ice.map(nm).join(', ').replace(/, ([^,]*)$/, ' and $1')) + ' (as cold as ' + c.road + '°F). Any wet spot can be ice.'
      : c.road <= 36 ? 'The road surface is close to freezing at ' + nm(c) + ' (' + c.road + '°F).' : 'Road surfaces are above freezing, ' + c.road + ' to ' + hot + '°F.';
    return { k: cl || sn || ice.length || wet ? 'bad' : c.road <= 36 ? 'care' : 'ok', at: at, t: (sn ? 'A snow emergency is in effect. ' : '') + (cl ? 'Road closed: ' + place(cl) + '. ' : '') + (wet ? wet.precip + ' reported at ' + nm(wet) + '. ' : '') + temp };
  }
  function short() {   // one line for the Hub
    var v = verdict(); if (v.k === 'none') return '';
    if (DEMO[X.demo] && DEMO[X.demo].road) return 'Example: ' + v.t.split('. ')[0];
    return v.k === 'ok' ? 'Roads are above freezing' : v.k === 'care' ? 'Roads are close to freezing' : v.t.split('. ')[0].replace(/\.$/, '').replace(/ \(as cold.*$/, '');
  }
  function drive() {
    var W = forecast(), s = X.stay(), out = []; if (!W || !W.length) return '';
    var row = function (lab, d) { var snow = X.snow(d); return '<li><b>' + lab + ', ' + esc(X.fmt(d.iso)) + '</b><span>' + (snow ? 'Snow' + (d.snow >= 0.1 ? ', about ' + d.snow.toFixed(1) + ' in' : '') : d.code >= 51 && d.pop ? 'Rain, ' + d.pop + '% chance' : 'No snow in the forecast') + ' · ' + d.hi + '° / ' + d.lo + '°' + (d.lo <= 32 ? ' · below freezing overnight' : '') + '</span></li>'; };
    if (s) [['Driving in', s.from], ['Heading home', s.to]].forEach(function (p) { var d = p[1] && W.filter(function (w) { return w.iso === p[1]; })[0]; if (d) out.push(row(p[0], d)); else if (p[1] && p[1] > W[W.length - 1].iso) out.push('<li><b>' + p[0] + ', ' + esc(X.fmt(p[1])) + '</b><span>Too far out. The forecast shows here about 5 days before.</span></li>'); });
    if (!out.length) { var n = W.filter(X.snow)[0]; out.push('<li><b>Next 5 days</b><span>' + (n ? 'Next snow: ' + esc(X.fmt(n.iso)) + '. Try not to drive the hills while it\'s falling.' : 'No snow in the forecast.') + (s ? '' : ' Add your stay dates on the Hub to see your drive days here.') + '</span></li>'); }
    return '<div class="card"><h3>Your drive days</h3><ul class="rd-l">' + out.join('') + '</ul><small>' + (DEMO[X.demo] && DEMO[X.demo].snowing ? 'Example forecast.' : 'Forecast for the house.') + '</small></div>';
  }
  function roadsBox() {
    var sec = $('winter'), wrap = sec && sec.querySelector('.wrap'); if (!wrap) return;
    var b = $('rdBox');
    if (!b) {
      b = document.createElement('div'); b.id = 'rdBox'; b.innerHTML = '<div id="rdNow"></div><div class="card" id="rdCams"></div><div id="rdDrive"></div>';
      var h = wrap.querySelector('h2'); h.parentNode.insertBefore(b, h.nextSibling);
      var e = document.createElement('div'); e.id = 'rdHelp'; wrap.appendChild(e);
      b.addEventListener('click', function (ev) {
        var t = ev.target.closest('[data-rt],[data-rcam]'); if (!t) return;
        if (t.hasAttribute('data-rt')) { route = t.getAttribute('data-rt'); put('gs-road-route', route); cam = ''; cams(true); var f = b.querySelector('[data-rt="' + route + '"]'); if (f) f.focus(); }
        else { cam = cam === t.getAttribute('data-rcam') ? '' : t.getAttribute('data-rcam'); cams(true); var g = b.querySelector('[data-rcam="' + t.getAttribute('data-rcam') + '"]'); if (g) g.focus(); }
      });
    }
    var v = verdict(), ev = has('events') && age() < OLD ? D.events.filter(function (x) { return x.closed || !/^weather service event|\bSEP FOR\b/i.test(x.text); }) : null;   // the snow emergency has its own line
    $('rdNow').innerHTML = '<div class="card rd-now ' + v.k + '"><h3>Roads right now' + (DEMO[X.demo] && DEMO[X.demo].road ? ' <span class="rd-ex">Example</span>' : '') + '</h3><p class="rd-v">' + esc(v.t) + '</p>'
      + (ev ? '<p>' + (ev.length ? '<b>Crashes and road work nearby:</b></p><ul class="rd-l">' + ev.slice(0, 5).map(function (x) { return '<li><span>' + esc(x.text.replace(/\s*\[[^\]]*\]\s*$/, '')) + (x.closed ? ' <b>Road closed</b>' : '') + '</span></li>'; }).join('') + '</ul><p>' : 'No crashes or closures reported on state highways nearby. ') : '<p>')
      + 'Back roads and hills are often worse than the highways.</p><small>' + (v.at ? 'Readings from ' + clock(v.at) + ' · ' : '') + '<a href="' + CHART + '" target="_blank" rel="noopener">Maryland DOT ↗</a></small></div>';
    cams(); $('rdDrive').innerHTML = drive(); help();
  }
  function cams(force) {
    var el = $('rdCams'); if (!el || (cam && !force)) return;   // don't restart a camera that is playing
    var r = ROUTES[route] || ROUTES.near;
    el.innerHTML = '<h3>Road cameras</h3><div class="hm-key" role="group" aria-label="Which way are you coming?">' + Object.keys(ROUTES).map(function (k) { return '<button type="button" class="rd-t" data-rt="' + k + '" aria-pressed="' + (k === route) + '">' + ROUTES[k][0] + '</button>'; }).join('') + '</div>'
      + (route === 'near' ? '' : '<p class="rd-s">In the order you\'ll pass them.</p>') + '<ul class="rd-c">' + r[1].map(function (s) {
        var c = camera(s[0]), t = s[2] && station(s[2]), on = c && c.ok && cam === c.id;
        return '<li><div><b>' + s[1] + '</b><small>' + (t ? 'Road ' + t.road + '°F' + (t.air != null ? ' · Air ' + t.air + '°F' : '') + (t.precip ? ' · ' + esc(t.precip) : '') : has('stations') ? 'No road reading here' : '') + '</small></div>'
          + (c && c.ok ? '<button type="button" class="gs-btn2" data-rcam="' + c.id + '" aria-expanded="' + !!on + '" aria-label="' + (on ? 'Close' : 'Watch') + ' camera: ' + s[1] + '">' + (on ? 'Close' : 'Watch live') + '</button>' : '<small>' + (has('cams') ? 'Camera is off right now' : tried ? 'Not available right now' : '') + '</small>')
          + (on ? '<div class="rd-f"><iframe src="' + CHART + 'Video/GetVideo/' + c.id + '" title="Live camera: ' + s[1] + '" allow="autoplay; fullscreen" allowfullscreen></iframe><small>Slow to start? <a href="' + CHART + 'Video/GetVideo/' + c.id + '" target="_blank" rel="noopener">Open it on the state\'s site ↗</a></small></div>' : '') + '</li>'; }).join('') + '</ul>'
      + '<small>' + (DEMO[X.demo] && DEMO[X.demo].road ? '<b>The cameras are real, so they show today\'s roads, not the example storm.</b> ' : '') + 'Cameras by Maryland DOT. Driving through another state? <a href="https://wv511.org" target="_blank" rel="noopener">West Virginia ↗</a> · <a href="https://www.511pa.com" target="_blank" rel="noopener">Pennsylvania ↗</a></small>';
  }
  function help() {
    var tow = X.listings().filter(function (l) { return l.subcategory === 'Towing & Roadside' && l.phone; }).sort(function (a, b) { return (X.min(a) || 999) - (X.min(b) || 999); }).slice(0, 5);
    var tel = function (n, t) { return '<a href="tel:' + n.replace(/\D/g, '') + '">' + (t || n) + '</a>'; }, op = [].map.call(document.querySelectorAll('#rdHelp details'), function (d) { return d.open; });
    $('rdHelp').innerHTML = '<details><summary>Stuck or snowed in?</summary><div class="body"><p><b>Hurt or in danger? Call ' + tel('911') + '.</b> If you\'re stuck in your car, stay with it, clear snow from the tailpipe and run the engine only a few minutes at a time.</p>'
      + (tow.length ? '<p><b>Local towing, closest first:</b></p><ul class="rd-l">' + tow.map(function (l) { var m = X.min(l); return '<li><b>' + esc(l.name) + '</b><span>' + tel(l.phone) + (m ? ' · ~' + m + ' min away' : '') + '</span></li>'; }).join('') + '</ul><p>Ask about the price and the wait before they come.</p>' : '')
      + '<p><b>Power out?</b> Call Potomac Edison at ' + tel('1-888-544-4877') + '. Stay away from downed lines and call 911. Then message your hosts.</p></div></details>'
      + '<details><summary>What a snow emergency means</summary><div class="body"><p>State police can declare a snow emergency for the county. ' + SNOW_TODO + '</p><p><a href="' + SNOWPAGE + '" target="_blank" rel="noopener">See if one is in effect ↗</a></p></div></details>'
      + '<details><summary>Get alerts on your phone</summary><div class="body"><p>Alerts show at the top of this guide while it\'s open. For texts from the county, <a href="' + COUNTY + '" target="_blank" rel="noopener">sign up with Garrett County ↗</a>. They ask for an address: use the house address from your booking.</p></div></details>';
    [].forEach.call(document.querySelectorAll('#rdHelp details'), function (d, i) { d.open = !!op[i]; if (X.chev) d.querySelector('summary').insertAdjacentHTML('beforeend', X.chev); });
  }

  // ── 3. the host's webcams. One per line: Name - https://link - page ──
  var WHERE = [['winter', /road|driv|winter|hill|snow/i], ['lake', /lake|dock|beach|water/i], ['community', /communit|hoa|associat|pool|club/i], ['outdoors', /outdoor|deck|yard|view|patio/i], ['thisweek', /week|slope|ski|wisp|weather/i], ['local', /explore|town/i]];
  function parse(text) {
    return String(text || '').split('\n').map(function (l) {
      var m = l.trim().match(/^(.*?)\s*[-–—:|]?\s*(https:\/\/[^\s<>"']+)(?:\s*[-–—|]\s*(.+))?$/i); if (!m) return null;
      return { name: (m[1] || '').replace(/[\s\-–—:|]+$/, '') || 'Webcam', url: m[2], where: m[3] || '' };
    }).filter(Boolean).slice(0, 12);
  }
  function kind(u) {   // -> { frame } plays here, { img } picture, or {} just a link
    var y = u.match(/^https:\/\/(?:www\.|m\.)?(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|live\/|embed\/)|youtu\.be\/)([\w-]{11})/); if (y) return { frame: 'https://www.youtube-nocookie.com/embed/' + y[1] + '?autoplay=1&mute=1' };
    var r = u.match(/^https:\/\/(?:www\.)?resortcams\.com\/webcams\/([\w-]+)/); if (r) return { frame: 'https://www.resortcams.com/webcams/' + r[1] + '/iframe/?autoplay=1' };
    if (/^https:\/\/v\.angelcam\.com\/iframe\?/.test(u) || /^https:\/\/chart\.maryland\.gov\/Video\/GetVideo\/[0-9a-f]+$/.test(u)) return { frame: u };
    return /\.(jpe?g|png|webp)(\?|$)/i.test(u) ? { img: u } : {};
  }
  function spot(w) {
    var want = WHERE.filter(function (x) { return x[1].test(w); }).map(function (x) { return x[0]; }).concat(['lake', 'thisweek', 'local']);
    return want.filter(function (id) { return X.avail(id); })[0];
  }
  function hostCams() {
    var c = (window.GS_LIVE && window.GS_LIVE.data || {}).cams || {}, all = parse(c.items).concat(parse(c.own)), sig = JSON.stringify(all) + X.avail('lake') + X.avail('community') + X.avail('winter') + X.avail('outdoors') + X.avail('thisweek');
    if (hostCams.sig === sig) return; hostCams.sig = sig;
    document.querySelectorAll('.wc-box').forEach(function (e) { e.remove(); });
    var by = {}; all.forEach(function (x) { var id = spot(x.where + ' ' + (x.where ? '' : x.name)); if (id) (by[id] = by[id] || []).push(x); });
    Object.keys(by).forEach(function (id) {
      var w = document.querySelector('#' + id + ' .wrap'); if (!w) return;
      var b = document.createElement('div'); b.className = 'card wc-box';
      b.innerHTML = '<h3>' + (by[id].length > 1 ? 'Webcams' : 'Webcam') + '</h3><ul class="rd-c">' + by[id].map(function (x) {
        var k = kind(x.url); return '<li><div><b>' + esc(x.name) + '</b></div>' + (k.frame ? '<button type="button" class="gs-btn2" data-wc="' + esc(k.frame) + '" aria-expanded="false">Watch live</button>' : '<a class="gs-btn2" href="' + esc(x.url) + '" target="_blank" rel="noopener nofollow">Open the webcam ↗</a>')
          + (k.img ? '<div class="rd-f"><img src="' + esc(k.img) + '" alt="Latest picture from ' + esc(x.name) + '" loading="lazy" onerror="this.parentNode.hidden=true"></div>' : '') + '</li>'; }).join('') + '</ul>';
      b.addEventListener('click', function (e) {
        var t = e.target.closest('[data-wc]'); if (!t) return; var li = t.closest('li'), f = li.querySelector('.rd-f'), nm = li.querySelector('b').textContent;
        if (f) { f.remove(); t.textContent = 'Watch live'; t.setAttribute('aria-expanded', 'false'); return; }
        f = document.createElement('div'); f.className = 'rd-f'; f.innerHTML = '<iframe src="' + esc(t.getAttribute('data-wc')) + '" title="Live webcam: ' + esc(nm) + '" allow="autoplay; fullscreen" allowfullscreen></iframe>';
        li.appendChild(f); t.textContent = 'Close'; t.setAttribute('aria-expanded', 'true');
      });
      w.appendChild(b);
    });
  }

  // ── keep it fresh ──
  function draw() { if (!X) return; try { alerts(); } catch (e) {} try { roadsBox(); } catch (e) {} try { hostCams(); } catch (e) {} }
  function json(u) { return fetch(u, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }
  function load() {
    if (document.hidden) return; load.at = Date.now();
    var a = json(ROADS).then(function (j) { if (j && j.at) D = demoRoads(j); }).catch(function () { if (X.demo) D = demoRoads(D); });
    var b = json('https://api.weather.gov/alerts/active?point=' + X.loc.lat + ',' + X.loc.lng).then(function (j) { NWS = fromNWS(j); }).catch(function () {});   // keeps the last good answer
    Promise.all([a, b]).then(function () { tried = true; draw(); X.changed(); });
  }
  function start(x) {
    X = x; route = ROUTES[get('gs-road-route')] ? get('gs-road-route') : 'near';
    if (X.demo) D = demoRoads(null);
    draw(); load(); setInterval(load, 5 * 60000);
    document.addEventListener('visibilitychange', function () { if (!document.hidden && Date.now() - (load.at || 0) > 60000) load(); });
  }
  return { start: start, draw: draw, short: short, titles: function () { return list.map(function (a) { return a.title + (until(a) ? ' ' + until(a) : ''); }); }, say: function () { return X ? verdict().t : ''; }, kind: function () { return verdict().k; }, parse: parse };
})();
