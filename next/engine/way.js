/* Turn-by-turn steps and minutes from a route the host drew (ROADMAP GD66, Chuck, Jan 1, 2027).
 *
 * Used only by the map editor in the Host corner. Everything happens in the host's browser: the road names come from
 * engine/road-names.js, one file for the whole county, so nothing about the house or the route is sent anywhere.
 *   GuideWay.draft(points, { name }) → { t: steps there, b: steps back, w: minutes on foot, d: minutes by car (0 = not known), path: true if the end is on foot }
 * It is a draft for the host to check. Without road names it still gives the turns and distances.
 */
(function () {
  'use strict';
  var NEAR = 28, STEP = 8, OFF = 20, SWITCH = 130, roads = null;
  function hyp(a, b) { return Math.sqrt(a * a + b * b); }
  function open() {   // the packed file, opened once: [{ n, k, p: [[lat, lng], …], box }]
    if (roads || !window.GuideRoads) return roads || [];
    return roads = window.GuideRoads.map(function (r) {
      var y = 0, x = 0, p = [], a = [90, 180, -90, -180];
      for (var i = 0; i < r[2].length; i += 2) { y += r[2][i]; x += r[2][i + 1]; var q = [y / 1e5, x / 1e5]; p.push(q); a = [Math.min(a[0], q[0]), Math.min(a[1], q[1]), Math.max(a[2], q[0]), Math.max(a[3], q[1])]; }
      return { n: r[0], k: r[1], p: p, box: a };
    });
  }
  function onto(q, p) {   // nearest point of a line: { d: meters, h: its direction there }
    var best = { d: 1e9, h: 0 };
    for (var i = 1; i < p.length; i++) {
      var a = p[i - 1], dx = p[i][0] - a[0], dy = p[i][1] - a[1], l = dx * dx + dy * dy; if (!l) continue;
      var t = Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / l)), d = hyp(q[0] - a[0] - t * dx, q[1] - a[1] - t * dy); if (d < best.d) best = { d: d, h: Math.atan2(dx, dy) };
    }
    return best;
  }
  function turn(a, b) { var d = (b - a) * 180 / Math.PI; while (d > 180) d -= 360; while (d < -180) d += 360; return d; }   // + = right
  function dist(m) { var f = m * 3.28084; return f < 150 ? '' : f < 950 ? Math.round(f / 100) * 100 + ' feet' : (m / 1609.34).toFixed(1).replace(/\.0$/, '') + ' mile' + ((m / 1609.34).toFixed(1) === '1.0' ? '' : 's'); }
  function walk(m) { return Math.max(1, Math.round(m / 1609.34 * 20)); }          // 3 miles an hour
  function drive(m) { return Math.max(1, Math.round(m / 1609.34 * 3 + .5)); }     // 20 miles an hour on community roads, and a little to get going

  // Which road each part of the route is on
  function match(pts) {
    var o = pts[0], k = Math.cos(o[0] * Math.PI / 180) * 111320, M = function (q) { return [(q[1] - o[1]) * k, (q[0] - o[0]) * 110950]; }, P = pts.map(M), S = [], i, j;
    for (i = 1; i < P.length; i++) { var a = P[i - 1], b = P[i], l = hyp(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / STEP)), h = Math.atan2(b[0] - a[0], b[1] - a[1]); if (l < .5) continue;
      for (j = S.length ? 1 : 0; j <= n; j++) S.push({ q: [a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n], h: h }); }
    if (S.length < 2) return null;
    S[0].at = 0; for (i = 1; i < S.length; i++) S[i].at = S[i - 1].at + hyp(S[i].q[0] - S[i - 1].q[0], S[i].q[1] - S[i - 1].q[1]);
    var la = pts.map(function (q) { return q[0]; }), lo = pts.map(function (q) { return q[1]; }), m = .002, B = [Math.min.apply(0, la) - m, Math.min.apply(0, lo) - m, Math.max.apply(0, la) + m, Math.max.apply(0, lo) + m], G = {}, R = [];
    open().forEach(function (r, id) {
      if (r.box[0] > B[2] || r.box[2] < B[0] || r.box[1] > B[3] || r.box[3] < B[1]) return;
      var key = r.n || '#' + id; if (!G[key]) R.push(G[key] = { n: r.n, k: r.k, l: [] }); G[key].l.push(r.p.map(M));
    });
    var near = function (g, q) { return g.l.reduce(function (z, p) { var x = onto(q, p); return x.d < z.d ? x : z; }, { d: 1e9, h: 0 }); };
    // The cheapest way to explain the whole route: close to a road and along it, with few changes. The last choice is "not on a road"
    var cost = [], from = [];
    S.forEach(function (s, si) {
      s.d = R.map(function (g) { return near(g, s.q); });
      var c = s.d.map(function (z) { return z.d > NEAR * 2 ? 1e4 : Math.min(z.d, 60) + 25 * Math.abs(Math.sin(s.h - z.h)); }).concat(OFF), prev = cost[si - 1];
      if (!prev) { cost.push(c); from.push(c.map(function () { return -1; })); return; }
      var lo = prev.indexOf(Math.min.apply(0, prev)), f = []; cost.push(c.map(function (v, r) { var stay = prev[r], go = prev[lo] + SWITCH; f.push(stay <= go ? r : lo); return v + Math.min(stay, go); })); from.push(f);
    });
    var r = cost[S.length - 1].indexOf(Math.min.apply(0, cost[S.length - 1])), seg = [];
    for (i = S.length - 1; i >= 0; i--) { if (!seg.length || seg[0].r !== r) seg.unshift({ r: r, a: i, b: i }); else seg[0].a = i; r = from[i][r]; }
    seg.forEach(function (x) { x.g = R[x.r] || null; x.len = S[x.b].at - S[x.a].at; });
    return { S: S, seg: seg, R: R, len: S[S.length - 1].at };
  }
  function head(S, a, b) { return Math.atan2(S[b].q[0] - S[a].q[0], S[b].q[1] - S[a].q[1]); }
  function by(S, i, m, lo, hi) { var j = i, e = S[i].at + m; while (m > 0 ? j < hi && S[j].at < e : j > lo && S[j].at > e) j += m > 0 ? 1 : -1; return j; }
  function bend(S, i, lo, hi) { var a1 = by(S, i, -12, lo, hi), a0 = by(S, a1, -35, lo, hi), b0 = by(S, i, 12, lo, hi), b1 = by(S, b0, 35, lo, hi); return a0 === a1 || b0 === b1 ? 0 : turn(head(S, a0, a1), head(S, b0, b1)); }
  // The sharpest turn within 25 m: a host's dots and the road file never line up exactly
  function corner(S, i, lo, hi) { var b = 0; for (var j = by(S, i, -25, lo, hi), e = by(S, i, 25, lo, hi); j <= e; j++) { var d = bend(S, j, lo, hi); if (Math.abs(d) > Math.abs(b)) b = d; } return b; }
  function side(S, q, i, lo, hi) { var h = head(S, by(S, i, -20, lo, hi), by(S, i, 20, lo, hi)), x = q[0] - S[i].q[0], y = q[1] - S[i].q[1]; return x * Math.cos(h) - y * Math.sin(h); }   // + = on the right
  function word(d) { var s = d > 0 ? 'right' : 'left', a = Math.abs(d); return a < 25 ? '' : a < 50 ? 'Bear ' + s : a > 150 ? 'Turn sharply ' + s : 'Turn ' + s; }
  // Side roads that meet this road along the route: [{ n, i }]
  function meets(M, x) {
    var S = M.S, out = []; if (!x.g) return out;
    var all = [];   // a short unnamed piece that leads straight into a named road counts as that road
    M.R.forEach(function (g) {
      if (g.n) return all.push(g); var p = g.l[0], far = [p[0], p[p.length - 1]].filter(function (q) { return !x.g.l.some(function (w) { return onto(q, w).d < 8; }); }); if (far.length !== 1) return;
      var to = M.R.filter(function (r) { return r.n && r !== x.g && r.l.some(function (w) { return [w[0], w[w.length - 1]].some(function (q) { return hyp(q[0] - far[0][0], q[1] - far[0][1]) < 3; }); }); }); if (to.length === 1 && !M.seg.some(function (s) { return s.g === to[0]; })) all.push({ n: to[0].n, l: g.l });
    });
    all.forEach(function (g) {
      if (g === x.g || out.some(function (o) { return o.n === g.n; }) || M.seg.some(function (s) { return s.g === g; })) return; var hit = null;
      g.l.forEach(function (p) { [p[0], p[p.length - 1]].concat(p).forEach(function (q) { if (!x.g.l.some(function (w) { return onto(q, w).d < 8; })) return; var b = -1, d = 40; for (var i = x.a; i <= x.b; i++) { var z = hyp(S[i].q[0] - q[0], S[i].q[1] - q[1]); if (z < d) { d = z; b = i; } } if (b >= 0 && (!hit || d < hit.d)) hit = { d: d, i: b, l: p }; }); });
      if (!hit || hit.i === x.a || S[hit.i].at - S[x.a].at < 15) return;
      var far = hit.l.map(function (q) { return side(S, q, hit.i, x.a, x.b); }).sort(function (a, b) { return Math.abs(b) - Math.abs(a); })[0]; out.push({ n: g.n, i: hit.i, s: far > 0 ? 'right' : 'left' });
    });
    return out.sort(function (a, b) { return a.i - b.i; });
  }
  function label(g) { return !g ? 'the path' : g.n || (g.k === 't' ? 'the trail' : g.k === 'p' ? 'the private road' : 'the road'); }

  function say(M, o) {   // o: { home: leaving the house, name }
    var S = M.S, seg = M.seg.filter(function (x, i) { return x.g || x.len > 45 || M.seg.length === 1; }), out = [], end = S[S.length - 1].q, i;
    seg = seg.filter(function (x, i) { return i === 0 || i === seg.length - 1 || x.len > 20 || x.g && x.g.n; });
    for (i = seg.length - 1; i > 0; i--) if (seg[i].r === seg[i - 1].r || !seg[i].g && !seg[i - 1].g) { seg[i - 1].b = seg[i].b; seg[i - 1].len += seg[i].len; seg.splice(i, 1); }
    var nm = o.home ? o.name || 'Your destination' : 'The house', last = S.length - 1;
    seg.forEach(function (x, n) {
      var go = dist(S[x.b].at - S[x.a].at), on = label(x.g), lead = '', prev = seg[n - 1], w;
      if (!n) {
        if (!x.g) lead = (o.home ? 'From the house, follow ' : 'Follow ') + on + (o.home ? '' : ' back');
        else { var off = near0(x.g, S[0].q), s = off > 8 ? sideOfRoad(x, S) : 0; w = s ? 'Turn ' + (s > 0 ? 'right' : 'left') : ''; lead = w ? w + (o.home ? ' out of the driveway' : '') + ' onto ' + on : (o.home ? 'From the house, head ' : 'Head ') + compass(head(S, x.a, by(S, x.a, 60, x.a, x.b))) + ' on ' + on; }
      } else {
        w = word(corner(S, x.a, prev.a, x.b)); lead = (w || 'Continue') + ' onto ' + on;
        if (!x.g || !x.g.n) { var m = meets(M, prev).filter(function (z) { return S[x.a].at - S[z.i].at < 400 && S[x.a].at - S[z.i].at > 25; }).pop(); if (m) { var aft = dist(S[x.a].at - S[m.i].at); lead = (aft ? 'About ' + aft + ' after ' : 'Just after ') + m.n + ', ' + lead.charAt(0).toLowerCase() + lead.slice(1); } }
      }
      out.push(lead + (go ? (/(follow|head) /i.test(lead) ? ' for about ' : ' and go about ') + go : '') + '.');
      meets(M, x).forEach(function (z) { var d = corner(S, z.i, x.a, x.b), k = word(d); if (k && Math.abs(d) < 150) out.push('At ' + z.n + ', ' + k.toLowerCase() + ' to stay on ' + on + '.'); });
    });
    var z = seg[seg.length - 1], gap = z.g ? near0(z.g, end) : 0, sd = z.g && gap > 8 ? endSide(z, S) : 0;
    out.push((z.g && !sd ? 'You\'ve arrived at ' + (o.home ? o.name || 'your destination' : 'the house') : nm) + (sd ? ' is on your ' + (sd > 0 ? 'right' : 'left') : z.g ? '' : ' is at the end of the path') + '.');
    return out.join('\n');
    function near0(g, q) { return g.l.reduce(function (d, p) { return Math.min(d, onto(q, p).d); }, 1e9); }
    // Which side of the road the house is on, seen in the direction of travel. That is also the way to turn out of its driveway
    function sideOfRoad(x, S) { var i = by(S, 0, 45, 0, x.b), j = by(S, i, 30, 0, x.b), h = i === j ? head(S, x.a, x.b) : head(S, i, j), a = S[0].q, b = S[i].q; return (a[0] - b[0]) * Math.cos(h) - (a[1] - b[1]) * Math.sin(h); }
    function endSide(x, S) { var i = by(S, last, -45, x.a, last), j = by(S, i, -30, x.a, last), h = i === j ? head(S, x.a, x.b) : head(S, j, i), b = S[i].q; return (end[0] - b[0]) * Math.cos(h) - (end[1] - b[1]) * Math.sin(h); }
  }
  function compass(h) { return ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'][Math.round(((h * 180 / Math.PI) + 360) % 360 / 45) % 8]; }
  function plain(M, o) {   // no road names here: the turns the host drew
    var S = M.S, out = [], from = 0, i, best = null; 
    for (i = 1; i < S.length - 1; i++) { var d = bend(S, i, 0, S.length - 1); if (Math.abs(d) >= 45) { if (!best || Math.abs(d) > Math.abs(best.d)) best = { i: i, d: d }; } if (best && (Math.abs(d) < 45 || i === S.length - 2)) { var g = dist(S[best.i].at - S[from].at); out.push((g ? 'After about ' + g + ', ' + word(best.d).toLowerCase() : word(best.d)) + '.'); from = best.i; best = null; } }
    var z = dist(S[S.length - 1].at - S[from].at); out.push((z ? (out.length ? 'Go about ' : (o.home ? 'From the house, go' : 'Go') + ' straight for about ') + z + '. ' : '') + (o.home ? o.name || 'Your destination' : 'The house') + ' is at the end.');
    return out.join('\n');
  }
  function draft(pts, o) {
    o = o || {}; var A = pts && pts.length > 1 && match(pts); if (!A || A.len < 5) return null; var Z = match(pts.slice().reverse()), known = A.seg.some(function (x) { return x.g && x.len > 30; }), f = known ? say : plain;
    var z = A.seg[A.seg.length - 1], foot = known && !z.g && z.len > 45 ? z.len : 0, car = known ? A.len - foot : 0;
    return { t: f(A, { home: true, name: o.name }), b: f(Z, { home: false, name: o.name }), w: walk(A.len), d: car > 400 ? drive(car) : 0, path: foot > 0 };
  }
  window.GuideWay = { draft: draft, match: match };
})();
