/* Open-week picture (ROADMAP GD59, Dec 27, 2026). Premier, Host corner > Insights > Your next 90 days.
 * Draws a post for a week with open nights: the home's own art for that season, the open nights and what's on.
 * Everything happens on the host's device: the picture is never uploaded anywhere by us. It's a drawing, not a photo.
 */
(function () {
  'use strict';
  var SIZE = { square: [1080, 1080, 'Post (square)'], tall: [1080, 1350, 'Post (tall)'], story: [1080, 1920, 'Story'] };
  function svgImage(parts, defs, w, h) {   // the scene's layers as one picture
    var kids = parts.map(function (p) { return p.replace(/^<svg [^>]*>/, '').replace(/<\/svg>$/, ''); }).join('');
    var s = '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="' + w + '" height="' + h + '" viewBox="0 0 800 260" preserveAspectRatio="xMidYMid slice">' + defs + kids + '</svg>';
    var doc = new DOMParser().parseFromString(s, 'text/html').querySelector('svg'); s = new XMLSerializer().serializeToString(doc);   // the page's loose markup, made strict
    return new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = no; i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s); });
  }
  function wrap(c, t, w, max) {
    t = String(t).replace(/(January|February|March|April|May|June|July|August|September|October|November|December) (\d)/g, '$1\u00a0$2');
    var out = [], line = '', cut = false; String(t).split(/ +/).forEach(function (x) { var n = line ? line + ' ' + x : x; if (c.measureText(n).width <= w || !line) line = n; else { out.push(line); line = x; } }); out.push(line);
    if (max && out.length > max) { out = out.slice(0, max); cut = true; }
    if (cut) { var l = out[max - 1]; while (l && c.measureText(l + '…').width > w) l = l.replace(/\s*\S+$/, ''); out[max - 1] = l.replace(/[\s,–—-]+$/, '') + '…'; }
    return out;
  }
  function draw(cv, o) {
    var S = SIZE[o.shape] || SIZE.square, W = S[0], H = S[1], P = 72, v = o.colors, artH = Math.round(H * (o.shape === 'story' ? .46 : o.shape === 'square' ? .37 : .44));
    return Promise.all([svgImage(o.art, o.defs, W, artH), document.fonts && document.fonts.load ? Promise.all(['700 80px ' + v.head, '700 40px ' + v.body, '500 34px ' + v.body].map(function (f) { return document.fonts.load(f).catch(function () {}); })) : 0]).then(function (r) {
      cv.width = W; cv.height = H; var c = cv.getContext('2d'); c.fillStyle = v.card; c.fillRect(0, 0, W, H); c.drawImage(r[0], 0, 0, W, artH); c.fillStyle = v.gold; c.fillRect(0, artH, W, 8);
      var y = artH + 78, foot = H - (o.shape === 'story' ? 250 : 62), tw = W - 2 * P, big = o.shape === 'story' ? 92 : 76, ls;   // a story keeps clear of the app's own buttons at the bottom
      c.textBaseline = 'alphabetic'; c.fillStyle = v.accent; c.font = '700 32px ' + v.body; if ('letterSpacing' in c) c.letterSpacing = '4px'; c.fillText(o.holiday ? 'OPEN FOR ' + o.holiday.toUpperCase() : 'STILL OPEN', P, y); if ('letterSpacing' in c) c.letterSpacing = '0px';
      var full = big; for (big += 4; big > 62;) { big -= 4; c.font = '700 ' + big + 'px ' + v.head; ls = wrap(c, o.when, tw); if (ls.length === 1) break; }   // one line if it fits at a good size, else two
      if (ls.length > 1) for (big = full + 4; big > 44;) { big -= 4; c.font = '700 ' + big + 'px ' + v.head; ls = wrap(c, o.when, tw); if (ls.length < 3) break; }
      c.fillStyle = v.primary; y += big + 10; ls.forEach(function (l) { c.fillText(l, P, y); y += big * 1.14; });
      y += o.shape === 'square' ? -14 : 6;
      o.lines.forEach(function (l) {
        c.font = '700 35px ' + v.body; var a = wrap(c, l.t, tw - 40, o.shape === 'square' ? 1 : 2), need = a.length * 42 + 40; if (y + need > foot - 62) return;
        c.fillStyle = v.gold; c.beginPath(); c.arc(P + 9, y + 24, 9, 0, 7); c.fill(); c.fillStyle = v.ink; a.forEach(function (x) { y += 42; c.fillText(x, P + 40, y - 6); });
        c.fillStyle = v.muted; c.font = '500 29px ' + v.body; y += 34; c.fillText(wrap(c, l.s, tw - 40, 1)[0], P + 40, y - 4); y += 14;
      });
      c.fillStyle = v.primary; c.font = '700 38px ' + v.head; var nm = wrap(c, o.house, tw * .56, 1)[0]; c.fillText(nm, P, foot); c.font = '500 29px ' + v.body; c.fillStyle = v.muted; c.textAlign = 'right'; c.fillText('Deep Creek Lake, Maryland', W - P, foot); c.textAlign = 'left';
    });
  }
  // el: where the maker goes. o: { house, when, from, holiday, lines:[{t,s}], art(iso, evening), defs, colors, esc }
  function open(el, o) {
    var pick = function (l, opts) { return '<label>' + l + '<select data-pr="' + opts[0] + '">' + opts[1].map(function (x) { return '<option value="' + x[0] + '">' + x[1] + '</option>'; }).join('') + '</select></label>'; };
    el.innerHTML = '<div class="pr-opts">' + pick('Shape', ['shape', Object.keys(SIZE).map(function (k) { return [k, SIZE[k][2]]; })]) + pick('Picture', ['eve', [['', 'Daytime'], ['1', 'Evening']]]) + '</div>'
      + (o.lines.length ? '<fieldset class="pr-ev"><legend>Show on the picture (up to 3)</legend>' + o.lines.map(function (l, i) { return '<label><input type="checkbox" data-pr-i="' + i + '"' + (i < 3 ? ' checked' : '') + '> ' + o.esc(l.t) + ' <small>' + o.esc(l.s) + '</small></label>'; }).join('') + '</fieldset>' : '')
      + '<canvas class="pr-cv" role="img" aria-label="Picture for a post: ' + o.esc(o.house + ', open ' + o.when) + '"></canvas><div class="pr-act"><button type="button" class="gs-btn" data-pr-dl>Download picture</button> <button type="button" class="gs-btn2" data-pr-share hidden>Share</button></div><p class="gs-hp"><small>Post it with the text above. Check your calendar first: an old post can promise nights that are gone.</small></p>';
    var cv = el.querySelector('canvas'), q = function (n) { return el.querySelector('[data-pr="' + n + '"]').value; }, name = (o.house + ' open ' + o.from + '.png').replace(/[^\w. -]+/g, '').replace(/\s+/g, '-').toLowerCase(), job = 0;
    function go() {
      var bx = [].slice.call(el.querySelectorAll('[data-pr-i]')), on = bx.filter(function (b) { return b.checked; }), id = ++job, t = document.createElement('canvas'); bx.forEach(function (b) { b.disabled = !b.checked && on.length >= 3; });
      return draw(t, { shape: q('shape'), house: o.house, when: o.when, holiday: o.holiday, lines: on.map(function (b) { return o.lines[+b.getAttribute('data-pr-i')]; }), art: o.art(o.from, !!q('eve')), defs: o.defs, colors: o.colors })
        .then(function () { if (id !== job) return; cv.width = t.width; cv.height = t.height; cv.getContext('2d').drawImage(t, 0, 0); cv.setAttribute('data-ready', id); }, function () { cv.replaceWith(Object.assign(document.createElement('p'), { textContent: 'The picture couldn\'t be drawn in this browser. Try Chrome, Edge or Safari.' })); });
    }
    var file = function (b) { return new File([b], name, { type: 'image/png' }); };
    try { el.querySelector('[data-pr-share]').hidden = !(navigator.canShare && navigator.canShare({ files: [file(new Blob(['x']))] })); } catch (e) {}
    el.addEventListener('change', go);
    el.addEventListener('click', function (e) {
      if (e.target.closest('[data-pr-dl]')) cv.toBlob(function (b) { var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000); }, 'image/png');
      if (e.target.closest('[data-pr-share]')) cv.toBlob(function (b) { navigator.share({ files: [file(b)] }).catch(function () {}); }, 'image/png');
    });
    return go();
  }
  window.GuidePromo = { open: open, draw: draw };
})();
