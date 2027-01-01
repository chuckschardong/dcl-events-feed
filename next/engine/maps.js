/* Getting there: a host's own maps (ROADMAP GD61, Chuck, Dec 31, 2026).
 *
 * The host taps out the way from the house to the lake access (or overflow parking, a trailhead, the trash shed…) and types
 * the steps there and back. It works on private roads and footpaths that map apps don't know. Live: 1 map, Premier: 5.
 *
 * A route starts at the front door, so it is private: it lives in the data locked with the house PIN (maps.items, never in the
 * readable page, see build-guide.js) and is drawn only once the guide is unlocked.
 *   maps.items = JSON text: [{ n: name, at: section id, p: [[lat, lng], …], w: minutes on foot, d: minutes by car, t: steps there, b: steps back,
 *                 a: which of w, d, t and b we filled in from the route (engine/way.js). Anything the host types is theirs and stays }]
 * "Show where I am" uses the phone's own location. It is never saved or sent.
 */
(function () {
  'use strict';
  var MAX_PTS = 80, AT = [['lake', 'Lake page'], ['arrival', 'Arriving'], ['community', 'Community'], ['outdoors', 'Outdoors'], ['house', 'The house']];
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function str(s, n) { return String(s == null ? '' : s).replace(/\r/g, '').trim().slice(0, n); }
  function mins(v) { v = Math.round(+v); return v > 0 && v < 600 ? v : 0; }
  function parse(v) {
    var a; try { a = typeof v === 'string' ? JSON.parse(v || '[]') : v; } catch (e) { a = []; }
    return (Array.isArray(a) ? a : []).filter(function (m) { return m && typeof m === 'object'; }).map(function (m) {
      var o = { n: str(m.n, 40), at: AT.some(function (x) { return x[0] === m.at; }) ? m.at : 'lake', w: mins(m.w), d: mins(m.d), t: str(m.t, 1500), b: str(m.b, 1500),
        p: (Array.isArray(m.p) ? m.p : []).filter(function (q) { return Array.isArray(q) && Math.abs(q[0]) <= 90 && Math.abs(q[1]) <= 180 && isFinite(q[0]) && isFinite(q[1]); }).slice(0, MAX_PTS).map(function (q) { return [+(+q[0]).toFixed(5), +(+q[1]).toFixed(5)]; }) };
      if (typeof m.a === 'string') o.a = m.a.replace(/[^wdtb]/g, ''); return o;
    });
  }
  function steps(t) { return str(t, 1500).split('\n').map(function (l) { return l.replace(/^\s*(?:[-•*]|\d{1,2}[.)])\s+/, '').trim(); }).filter(Boolean); }
  function ready(m) { return m.p.length > 1 || steps(m.t).length > 0; }
  function miles(p) {
    var s = 0, r = Math.PI / 180;
    for (var i = 1; i < p.length; i++) { var a = p[i - 1], b = p[i], x = (b[1] - a[1]) * r * Math.cos((a[0] + b[0]) / 2 * r), y = (b[0] - a[0]) * r; s += Math.sqrt(x * x + y * y) * 3958.8; }
    return s;
  }
  function far(p) { var m = miles(p); return p.length < 2 ? '' : m < 0.1 ? Math.max(50, Math.round(m * 5280 / 50) * 50) + ' feet' : (m < 10 ? m.toFixed(1) : Math.round(m)) + ' miles'; }
  // The route by itself: shows at once, prints, and stays when there is no signal for the map picture
  function sketch(m) {
    if (m.p.length < 2) return '';
    var k = Math.cos(m.p[0][0] * Math.PI / 180), xs = m.p.map(function (q) { return q[1] * k; }), ys = m.p.map(function (q) { return -q[0]; });
    var x0 = Math.min.apply(0, xs), y0 = Math.min.apply(0, ys), w = Math.max.apply(0, xs) - x0, h = Math.max.apply(0, ys) - y0, s = Math.min(250 / (w || 1e-9), 150 / (h || 1e-9));
    var P = m.p.map(function (q, i) { return [(170 + (xs[i] - x0 - w / 2) * s).toFixed(1), (115 + (ys[i] - y0 - h / 2) * s).toFixed(1)]; }), a = P[0], z = P[P.length - 1];
    var tag = function (q, t, c, up) { var y = +q[1] + (up ? -22 : 24); return '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="8" fill="' + c + '" stroke="#fff" stroke-width="2"/><text x="' + Math.max(42, Math.min(298, +q[0])) + '" y="' + (y + 4) + '" text-anchor="middle" font-size="13" font-weight="700" fill="#1a3a5c">' + esc(t) + '</text>'; };
    var up = +a[1] <= +z[1];
    return '<svg class="gm-sk" viewBox="0 0 340 230" role="img" aria-label="' + esc('The way from the house to ' + (m.n || 'the destination')) + '"><rect width="340" height="230" fill="#eaf1ec"/><polyline points="' + P.map(function (q) { return q.join(); }).join(' ') + '" fill="none" stroke="#0f6e56" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'
      + tag(a, 'House', '#1a3a5c', up) + tag(z, (m.n || 'Destination').slice(0, 24), '#b5472a', !up) + '</svg>';
  }
  function pin(L, q, cls, text) { return L.marker(q, { icon: L.divIcon({ className: 'gm-pin ' + cls, html: '<span>' + esc(text) + '</span>', iconSize: [0, 0] }), keyboard: false, interactive: false }); }
  // OpenStreetMap knows the private community roads that Esri's street map leaves out (Chuck, Dec 31). If it can't load, Esri steps in.
  function tiles(L, sat) {
    var E = 'https://server.arcgisonline.com/ArcGIS/rest/services/', street = E + 'World_Street_Map/MapServer/tile/{z}/{y}/{x}', by = 'Tiles &copy; Esri';
    if (sat) return L.tileLayer(E + 'World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxZoom: 19, maxNativeZoom: 18, attribution: by });
    var osm = '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>', g = L.layerGroup(), bad = 0;
    var t = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: osm, referrerPolicy: 'strict-origin-when-cross-origin' });
    t.on('tileerror', function () { if (++bad === 3 && navigator.onLine !== false) { g.clearLayers(); g.addLayer(L.tileLayer(street, { maxZoom: 19, maxNativeZoom: 18, attribution: by })); } });
    return g.addLayer(t);
  }

  // ── What guests see ──
  function list(t) { var s = steps(t); return s.length ? '<ol class="gm-steps">' + s.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>' : ''; }
  function card(m, i, o) {
    var z = m.p[m.p.length - 1], bits = [far(m.p), m.w ? 'about ' + m.w + ' min walk' : '', m.d ? m.d + ' min drive' : ''].filter(Boolean), both = steps(m.t).length && steps(m.b).length;
    return '<div class="gm" data-gm="' + i + '">' + (o.note ? '<p class="gm-ex">' + esc(o.note) + '</p>' : '') + (m.n && !o.bare ? '<h4>' + esc(m.n) + '</h4>' : '')
      + (m.p.length > 1 ? '<div class="gm-map">' + sketch(m) + '</div>' : '') + (bits.length ? '<p class="gm-far">' + esc(bits.join(' · ')) + '</p>' : '')
      + (both ? '<div class="tw-tabs gm-way" role="group" aria-label="Directions"><button type="button" data-gm-way="t" aria-pressed="true">Getting there</button><button type="button" data-gm-way="b" aria-pressed="false">Back to the house</button></div>' : '')
      + '<div data-gm-list="t">' + (both ? '<p class="gm-pr">Getting there</p>' : '') + list(m.t) + '</div>' + (steps(m.b).length ? '<div data-gm-list="b"' + (both ? ' class="gm-off"' : '') + '><p class="gm-pr' + (both ? '' : ' on') + '">Back to the house</p>' + list(m.b) + '</div>' : '')
      + (z && m.p.length > 1 ? '<div class="gm-acts"><button type="button" class="gs-btn2" data-gm-me aria-pressed="false">Show where I am</button><button type="button" class="gs-btn2" data-gm-photo aria-pressed="false">Satellite view</button><a class="gs-btn2" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&amp;query=' + z[0] + ',' + z[1] + '">Open the spot in Maps</a></div><p class="gm-msg" role="status"></p>' : '') + '</div>';
  }
  var live = [];   // maps on the page: { el, map, me, watch }
  function stopMe(x) { if (x.watch != null) { navigator.geolocation.clearWatch(x.watch); x.watch = null; } if (x.me) { x.me.remove(); x.me = null; } var b = x.el.querySelector('[data-gm-me]'); if (b) { b.setAttribute('aria-pressed', 'false'); b.textContent = 'Show where I am'; } }
  function draw(x, o, done) {   // the real map, over the sketch, once it is on screen
    if (x.map) return done && done(); var box = x.el.querySelector('.gm-map'); if (!box) return;
    o.leaflet(function (ok) {
      if (!ok || x.map || !document.body.contains(box)) { if (!ok && done) x.el.querySelector('.gm-msg').textContent = 'The map needs a signal. The steps and the route still work without one.'; return; }
      var L = window.L, el = document.createElement('div'); el.className = 'gm-lf'; box.innerHTML = ''; box.appendChild(el);
      x.map = L.map(el, { scrollWheelZoom: false, dragging: !L.Browser.mobile, zoomControl: false }); L.control.zoom({ position: 'bottomleft' }).addTo(x.map); x.base = tiles(L).addTo(x.map);
      x.map.on('click', function () { x.map.dragging.enable(); });   // on a phone, one finger scrolls the page until the guest taps the map
      var a = x.m.p[0], z = x.m.p[x.m.p.length - 1], west = z[1] < a[1], south = z[0] < a[0];   // labels lean inward, so long names stay on the map
      L.polyline(x.m.p, { color: '#fff', weight: 9, opacity: .9 }).addTo(x.map); L.polyline(x.m.p, { color: '#0f6e56', weight: 5 }).addTo(x.map);
      pin(L, a, 'home ' + (west ? 'rt' : 'lf') + (south ? '' : ' dn'), 'House').addTo(x.map); pin(L, z, 'to ' + (west ? 'lf' : 'rt') + (south ? ' dn' : ''), x.m.n || 'Here').addTo(x.map);
      var fit = function () { x.map.invalidateSize({ pan: false }); if (el.clientWidth) x.map.fitBounds(L.latLngBounds(x.m.p), { padding: [38, 38], maxZoom: 17 }); }; fit(); setTimeout(fit, 60);
      if (done) done();
    });
  }
  function show(o) {   // o: { items, max, sec(id), icon(name), leaflet(cb), note, title }
    live.forEach(function (x) { stopMe(x); if (x.map) x.map.remove(); }); live = [];
    document.querySelectorAll('.gm-slot').forEach(function (e) { e.remove(); }); document.querySelectorAll('.gm').forEach(function (e) { e.remove(); });
    var ms = parse(o.items).filter(ready).slice(0, o.max), used = {};
    ms.forEach(function (m, i) {
      var id = [m.at, 'lake', 'community', 'arrival', 'house'].filter(function (s) { return o.sec(s); })[0]; if (!id) return;
      var w = o.sec(id).querySelector('.wrap') || o.sec(id), box = used[id];
      if (!box) {
        box = [].filter.call(w.querySelectorAll('.card'), function (c) { var h = c.querySelector('h3'); return h && /getting there/i.test(h.textContent); })[0];   // the host's typed directions, if any
        if (!box) {
          box = document.createElement('div'); box.className = 'card gm-slot'; box.innerHTML = '<h3><span class="gs-hi">' + o.icon('compass') + '</span>Getting there</h3>';
          var after = w.querySelector('.lead') || w.querySelector('h2'); w.insertBefore(box, after ? after.nextSibling : w.firstChild);
        }
        used[id] = box;
      }
      var t = document.createElement('template'); t.innerHTML = card(m, i, { note: o.note, bare: ms.length === 1 && id === 'lake' }); var el = t.content.firstChild, h = box.querySelector('h3'), last = box.querySelectorAll('.gm');
      box.insertBefore(el, (last.length ? last[last.length - 1] : h).nextSibling);
      var x = { el: el, m: m, map: null, me: null, watch: null }; live.push(x);
      if (window.IntersectionObserver) { var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; }) && navigator.onLine !== false) { io.disconnect(); draw(x, o); } }); io.observe(el); }
      el.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return;
        if (b.hasAttribute('data-gm-way')) { var k = b.getAttribute('data-gm-way'); el.querySelectorAll('[data-gm-way]').forEach(function (q) { q.setAttribute('aria-pressed', String(q === b)); }); el.querySelectorAll('[data-gm-list]').forEach(function (q) { q.classList.toggle('gm-off', q.getAttribute('data-gm-list') !== k); }); return; }
        if (b.hasAttribute('data-gm-photo')) return draw(x, o, function () { x.sat = !x.sat; b.setAttribute('aria-pressed', String(x.sat)); b.textContent = x.sat ? 'Map view' : 'Satellite view'; x.base.remove(); x.base = tiles(window.L, x.sat).addTo(x.map); });
        if (!b.hasAttribute('data-gm-me')) return;
        var msg = el.querySelector('.gm-msg'); msg.textContent = '';
        if (x.watch != null) return stopMe(x);
        if (!navigator.geolocation) { msg.textContent = 'This browser can\'t share your location.'; return; }
        draw(x, o, function () {
          b.setAttribute('aria-pressed', 'true'); b.textContent = 'Hide where I am'; msg.textContent = 'Finding you…'; var first = true;
          x.watch = navigator.geolocation.watchPosition(function (p) {
            var q = [p.coords.latitude, p.coords.longitude]; msg.textContent = 'The blue dot is you. Your location stays on this phone.';
            if (!x.me) x.me = window.L.circleMarker(q, { radius: 8, color: '#fff', weight: 3, fillColor: '#1f6fd6', fillOpacity: 1 }).addTo(x.map); else x.me.setLatLng(q);
            if (first) { first = false; var bd = window.L.latLngBounds(x.m.p); if (miles([q, x.m.p[0]]) < 5) x.map.fitBounds(bd.extend(q), { padding: [38, 38], maxZoom: 17 }); else msg.textContent = 'You\'re more than 5 miles away, so you\'re not on this map yet.'; }
          }, function () { stopMe(x); msg.textContent = 'We couldn\'t get your location. Check that your browser is allowed to use it.'; }, { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 });
        });
      });
    });
    var c = o.sec('community'), l = used.lake && o.sec('lake');   // a way there from Community
    if (c && l) { var a = document.createElement('p'); a.className = 'gm-slot gm-link'; a.innerHTML = '<a href="#lake/getting-there" data-gs-link>Getting to ' + esc(o.title || 'the lake') + ' ›</a>'; (c.querySelector('.wrap') || c).appendChild(a); }
    return ms.length;
  }
  window.addEventListener('hashchange', function () { live.forEach(stopMe); });

  // ── The Host corner's editor ── o: { value, max, premier, center: [lat, lng], leaflet(cb), change(text), hasCode(text), sections: [ids] }
  function editor(el, o) {
    var A = parse(o.value), cur = 0, map = null, layer = null, base = null, sat = false;
    if (!A.length) A = [{ n: '', at: 'lake', p: [], w: 0, d: 0, t: '', b: '' }];
    var at = AT.filter(function (x) { return o.sections.indexOf(x[0]) !== -1; });
    // Chuck, Jan 1: the minutes and the steps fill themselves in from the route. A box the host typed in is never changed.
    var EMPTY = { w: 0, d: 0, t: '', b: '' }, wait = null;
    function mine(m) { return typeof m.a === 'string' ? m.a : 'wdtb'.split('').filter(function (k) { return !m[k]; }).join(''); }
    function fill(all) {
      clearTimeout(wait); var m = A[cur]; if (!o.way || !all && !mine(m)) return hint();
      if (m.p.length < 2) { if (typeof m.a === 'string') { mine(m).split('').forEach(function (k) { m[k] = EMPTY[k]; }); put(m); out(); } return hint(); }
      wait = setTimeout(function () { o.way(function (ok) {
        if (!ok || A[cur] !== m || !el.isConnected) return; var g = window.GuideWay.draft(m.p, { name: m.n }); if (!g) return; if (all) m.a = 'wdtb'; else m.a = mine(m);
        m.a.split('').forEach(function (k) { m[k] = o.hasCode(g[k]) ? EMPTY[k] : typeof g[k] === 'string' ? str(g[k], 1500) : g[k]; }); m._path = g.path; put(m); out(); hint();
      }); }, all ? 0 : 350);
    }
    function put(m) { 'wdtb'.split('').forEach(function (k) { var x = el.querySelector('[data-gm-f="' + k + '"]'); if (x && x !== document.activeElement) x.value = m[k] || ''; }); }
    function hint() {
      var h = el.querySelector('.gm-auto'), m = A[cur], a = mine(m); if (!h) return; h.hidden = !o.way || m.p.length < 2;
      h.querySelector('p').textContent = a ? (a.length === 4 ? 'We filled in the minutes and steps from your route.' : 'We filled in what you haven\'t typed yourself.') + ' Please check them: maps can be wrong about private roads and paths.' + (m._path ? ' The end looks like a footpath, so the drive stops there. If guests can park nearby, add where.' : '') + ' Add a landmark if it helps.' : 'These are your own words. If you moved the route, check that they still fit.';
      h.querySelector('button').hidden = a.length === 4;
    }
    function out() { var k = A.filter(function (m) { return m.p.length || m.t || m.b || m.n; }); o.change(k.length ? JSON.stringify(k, function (x, v) { return x.charAt(0) === '_' ? undefined : v; }) : ''); }
    function say(t) { var m = el.querySelector('.gm-tip'); if (m) m.textContent = t; }
    function tip() { var n = A[cur].p.length; say(!n ? 'Tap the map at the house to start.' : n === 1 ? 'House set. Now tap along the road or path, turn by turn.' : 'The last tap is always the destination. ' + far(A[cur].p) + ' so far. Drag a dot to move it.'); }
    function points() {
      if (!map) return; var L = window.L, P = A[cur].p; layer.clearLayers();
      var line = L.polyline(P, { color: '#0f6e56', weight: 5 }).addTo(layer);
      P.forEach(function (q, i) {
        var c = i === 0 ? 'home' : i === P.length - 1 ? 'to' : 'mid', mk = L.marker(q, { draggable: true, keyboard: false, icon: L.divIcon({ className: 'gm-dot ' + c, iconSize: c === 'mid' ? [16, 16] : [24, 24] }), zIndexOffset: c === 'mid' ? 0 : 500 }).addTo(layer);
        mk.on('drag', function () { var g = mk.getLatLng(); P[i] = [+g.lat.toFixed(5), +g.lng.toFixed(5)]; line.setLatLngs(P); }); mk.on('dragend', function () { out(); tip(); fill(); });
      });
    }
    function add(lat, lng) { if (A[cur].p.length >= MAX_PTS) return say('That\'s the most dots one map can hold.'); A[cur].p.push([+lat.toFixed(5), +lng.toFixed(5)]); points(); out(); tip(); fill(); }
    function frame() { if (!map) return; map.invalidateSize({ pan: false }); var P = A[cur].p; if (P.length > 1) map.fitBounds(window.L.latLngBounds(P), { padding: [40, 40], maxZoom: 17 }); else map.setView(P[0] || o.center, P.length ? 17 : 14); }
    function paint() {
      var m = A[cur], lab = function (t, h, x) { return '<label class="hc-l">' + t + (h ? '<small>' + h + '</small>' : '') + x + '</label>'; };
      if (map) { map.remove(); map = null; }
      el.innerHTML = (A.length > 1 || o.max > 1 ? '<div class="gm-tabs">' + A.map(function (x, i) { return '<button type="button" class="gs-btn2" data-gm-go="' + i + '" aria-pressed="' + (i === cur) + '">' + esc(x.n || 'Map ' + (i + 1)) + '</button>'; }).join('') + (A.length < o.max ? '<button type="button" class="gs-btn2" data-gm-new>+ Add a map</button>' : '') + '</div>' : '')
        + lab('Name of this place', 'Like: Our lake access, Overflow parking', '<input type="text" data-gm-f="n" maxlength="40" value="' + esc(m.n) + '">')
        + lab('Show it on', '', '<select data-gm-f="at">' + at.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === m.at ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select>')
        + '<p class="gm-tip" role="status"></p><div class="gm-ed"></div>'
        + '<div class="gm-acts"><button type="button" class="gs-btn2" data-gm-undo>Undo last tap</button><button type="button" class="gs-btn2" data-gm-clear>Start the route over</button><button type="button" class="gs-btn2" data-gm-sat aria-pressed="' + sat + '">Satellite view</button><button type="button" class="gs-btn2" data-gm-here>Add where I\'m standing</button></div>'
        + (o.way ? '<div class="gm-auto" hidden><p class="gs-hp" role="status"></p><button type="button" class="gs-btn2" data-gm-fill>Fill in from the map again</button></div>' : '') + '<div class="gm-two">' + lab('Minutes on foot', '', '<input type="number" min="0" max="599" inputmode="numeric" data-gm-f="w" value="' + (m.w || '') + '">') + lab('Minutes by car', '', '<input type="number" min="0" max="599" inputmode="numeric" data-gm-f="d" value="' + (m.d || '') + '">') + '</div>'
        + lab('Steps to get there', 'One step per line. Never gate or door codes.', '<textarea rows="8" maxlength="1500" data-gm-f="t">' + esc(m.t) + '</textarea>')
        + lab('Steps back to the house', 'One step per line. Turns are reversed, and signs look different from this side.', '<textarea rows="8" maxlength="1500" data-gm-f="b">' + esc(m.b) + '</textarea>')
        + '<p class="gs-hp">Only map places your guests are allowed to use. Some associations limit lake access to owners or registered guests.</p>'
        + '<div class="gm-acts"><button type="button" class="gs-btn2" data-gm-look>Preview</button><button type="button" class="gs-btn2" data-gm-del>Remove this map</button></div><div class="gm-prev"></div>';
      tip(); hint(); if (m.p.length > 1 && mine(m).split('').some(function (k) { return !m[k] && k !== 'd'; })) fill();   // a map drawn before this existed gets its steps now
      o.leaflet(function (ok) {
        var box = el.querySelector('.gm-ed'); if (!box) return; if (!ok) { box.innerHTML = '<p class="gsm-off">The map couldn\'t load. Check your connection and open this again. You can still type the steps.</p>'; return; }
        if (map) return; var L = window.L; map = L.map(box, { scrollWheelZoom: false }); base = tiles(L, sat).addTo(map); layer = L.layerGroup().addTo(map);
        map.on('click', function (e) { add(e.latlng.lat, e.latlng.lng); }); frame(); points(); setTimeout(frame, 60);
      });
    }
    el.addEventListener('input', function (e) {
      var k = e.target.getAttribute && e.target.getAttribute('data-gm-f'); if (!k) return; e.stopPropagation();
      A[cur][k] = k === 'w' || k === 'd' ? mins(e.target.value) : e.target.value; if (k in EMPTY) { A[cur].a = mine(A[cur]).replace(k, ''); hint(); } if (k === 'n') fill(); out();
      if ((k === 't' || k === 'b' || k === 'n') && o.hasCode(e.target.value)) say('This looks like it has a gate or door code. Please take it out.');
      if (k === 'n') { var b = el.querySelector('[data-gm-go="' + cur + '"]'); if (b) b.textContent = e.target.value || 'Map ' + (cur + 1); }
    });
    el.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || !el.contains(b)) return; var h = function (a) { return b.hasAttribute('data-gm-' + a); };
      if (h('go')) { cur = +b.getAttribute('data-gm-go'); return paint(); }
      if (h('new')) { A.push({ n: '', at: at[0] ? at[0][0] : 'lake', p: A[0].p.slice(0, 1), w: 0, d: 0, t: '', b: '' }); cur = A.length - 1; return paint(); }   // the next map starts at the same house
      if (h('undo')) { A[cur].p.pop(); points(); out(); fill(); return tip(); }
      if (h('clear')) { A[cur].p = []; points(); out(); fill(); return tip(); }
      if (h('fill')) return fill(true);
      if (h('sat')) { sat = !sat; b.setAttribute('aria-pressed', String(sat)); if (map) { base.remove(); base = tiles(window.L, sat).addTo(map); } return; }
      if (h('here')) { if (!navigator.geolocation) return say('This browser can\'t share your location.'); say('Finding you…'); navigator.geolocation.getCurrentPosition(function (p) { add(p.coords.latitude, p.coords.longitude); if (map) map.setView([p.coords.latitude, p.coords.longitude], 17); }, function () { say('We couldn\'t get your location. Tap the map instead.'); }, { enableHighAccuracy: true, timeout: 20000 }); return; }
      if (h('look')) { var m = parse([A[cur]])[0], v = el.querySelector('.gm-prev'); v.innerHTML = '<div class="hc-pvh"><b>Preview</b> <small>Not saved yet</small></div>' + (ready(m) ? card(m, 0, {}) : '<p class="gs-hp">Add a route or some steps first.</p>'); v.querySelectorAll('.gm-acts').forEach(function (x) { x.remove(); }); v.querySelectorAll('.gm-off').forEach(function (x) { x.classList.remove('gm-off'); }); v.querySelectorAll('.gm-way').forEach(function (x) { x.remove(); }); v.querySelectorAll('.gm-pr').forEach(function (x) { x.classList.add('on'); }); return; }
      if (h('del')) { if (b.getAttribute('data-sure') !== '1') { b.setAttribute('data-sure', '1'); b.textContent = 'Tap again to remove it'; return; } A.splice(cur, 1); if (!A.length) A = [{ n: '', at: 'lake', p: [], w: 0, d: 0, t: '', b: '' }]; cur = 0; out(); paint(); }
    });
    paint();
    return { frame: frame };
  }
  // The sample's example: a public road and path in Deep Creek Lake State Park, nobody's house
  var EXAMPLE = [{ n: 'Community lake access', at: 'lake', w: 15, d: 3,
    p: [[39.51291, -79.30172], [39.51349, -79.30348], [39.51321, -79.30361], [39.51311, -79.30386], [39.51321, -79.30429], [39.51366, -79.30515], [39.51387, -79.30545], [39.51374, -79.3059], [39.51417, -79.30712], [39.51361, -79.30755], [39.51286, -79.30815], [39.51279, -79.30854]],
    t: 'Turn left out of the driveway onto the main road.\nTake the first left, toward the water.\nFollow the road along the shore.\nTurn left onto the path. Leave the car in the small lot if you drove.\nThe dock is at the end of the path.',
    b: 'From the dock, walk back up the path to the road.\nTurn right and follow the road along the shore.\nTurn right at the main road.\nThe house is on your right, just past the bend.' }];
  window.GuideMaps = { show: show, editor: editor, parse: parse, steps: steps, miles: miles, sketch: sketch, EXAMPLE: JSON.stringify(EXAMPLE) };
})();
