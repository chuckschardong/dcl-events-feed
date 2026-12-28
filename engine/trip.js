/* Trip Concierge (ROADMAP GD54): the request, the wait and the finished plan, inside the guest guide. guide.js loads this when needed.
 *
 *   TripPlan.open(X, code)    code = '' shows the request form; a pickup code shows that plan. X = what guide.js hands over (tripOpen)
 *
 * A guest's request goes to our own function in Supabase, an AI drafts the plan, and a local approves it before it shows here.
 * No name, email or phone is asked for. The pickup code lives in the link after the #, so it never reaches a web server's log.
 * The plan is deleted the day after check-out (or 30 days after the end of the month, when they gave no dates), here too.
 */
(function (root) {
  'use strict';
  var X = null, box = null, timer = null, form = null;
  var LIKES = [['Outdoors & hiking', '🌲'], ['On the water', '🚤'], ['Skiing & snow', '⛷️'], ['Kids\' activities', '👨‍👩‍👧'], ['Food & drink', '🍽️'], ['Live music & nightlife', '🎵'], ['Shopping & local makers', '🛍️'], ['History & museums', '🏛️'], ['Relaxing & spa', '🧖'], ['Scenic drives', '🚗'], ['Stars & night sky', '✨']];
  function $(s) { return box.querySelector(s); }
  function E(s) { return X.esc(s == null ? '' : String(s)); }
  function key() { return 'gs-trip:' + X.guide; }
  function read() { try { return JSON.parse(localStorage.getItem(key())) || null; } catch (e) { return null; } }
  function write(o) { try { if (o) localStorage.setItem(key(), JSON.stringify(o)); else localStorage.removeItem(key()); } catch (e) {} X.changed(o); }
  function day(iso, long) { return new Date(iso + 'T12:00:00').toLocaleDateString('en-US', long ? { weekday: 'long', month: 'long', day: 'numeric' } : { weekday: 'short', month: 'short', day: 'numeric' }); }
  function link(code) { return location.href.split(/[?#]/)[0] + '#trip/' + code; }
  function newCode() { return Array.prototype.map.call(crypto.getRandomValues(new Uint8Array(16)), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
  function body(h) { clearTimeout(timer); $('.trip-body').innerHTML = h; $('.trip-body').scrollTop = 0; }

  // ── The request ──
  function opts(a, on) { return a.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === on ? ' selected' : '') + '>' + o[1] + '</option>'; }).join(''); }
  function chips(name, a, on) { return '<div class="trip-seg" role="radiogroup">' + a.map(function (o) { return '<label><input type="radio" name="' + name + '" value="' + o[0] + '"' + (o[0] === on ? ' checked' : '') + '><span>' + o[1] + '</span></label>'; }).join('') + '</div>'; }
  function months() { var d = new Date(), a = []; for (var i = 0; i < 13; i++) { var m = new Date(d.getFullYear(), d.getMonth() + i, 1); a.push([m.getFullYear() + '-' + ('0' + (m.getMonth() + 1)).slice(-2), m.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })]); } return a; }
  function nums(a, b) { var o = []; for (var i = a; i <= b; i++) o.push([String(i), String(i)]); return o; }
  function ask() {
    var s = X.stay() || {}, t = X.today(), part = [['morning', 'Morning'], ['afternoon', 'Afternoon'], ['evening', 'Evening']];
    if (!X.free()) return body('<div class="trip-msg"><h3>This month\'s plans are taken</h3><p>Each home gets a set number of custom plans a month. The Trip planner in this guide has ready-made days you can use right away.</p><a class="trip-main" href="#planner" data-gs-link>Open the Trip planner</a></div>');
    body('<form class="trip-form"><p class="trip-lead">Think of us as your travel agent at the lake. Tell us about your group, and we\'ll plan your days, with a plan B for the weather.</p>'
      + '<fieldset><legend>When are you coming?</legend><div class="trip-row trip-dates"><label>Check-in<input type="date" name="from" min="' + t + '" value="' + E(s.from || '') + '"></label><label>Check-out<input type="date" name="to" min="' + t + '" value="' + E(s.to || '') + '"></label></div>'
      + '<label class="trip-tick"><input type="checkbox" name="nodates"> We don\'t have dates yet</label><div class="trip-row trip-month" hidden><label>Month<select name="month">' + opts(months()) + '</select></label><label>Nights<select name="nights">' + opts(nums(1, 7), '2') + '</select></label></div>'
      + '<div class="trip-row"><label>You arrive in the<select name="arrive">' + opts(part, 'afternoon') + '</select></label><label>You leave in the<select name="leave">' + opts(part, 'morning') + '</select></label></div></fieldset>'
      + '<fieldset><legend>Who\'s coming?</legend><div class="trip-row"><label>Adults<select name="adults">' + opts(nums(1, 16), '2') + '</select></label><label>Kids<select name="kidn">' + opts(nums(0, 8), '0') + '</select></label></div><div class="trip-ages"></div><label class="trip-tick"><input type="checkbox" name="dog"> We\'re bringing a dog</label></fieldset>'
      + '<fieldset><legend>What sounds fun?</legend><div class="trip-likes">' + LIKES.map(function (l) { return '<label><input type="checkbox" name="likes" value="' + E(l[0]) + '"><span>' + l[1] + ' ' + E(l[0]) + '</span></label>'; }).join('') + '</div></fieldset>'
      + '<fieldset><legend>How do you like to travel?</legend><p class="trip-q">Pace</p>' + chips('pace', [['easy', 'Easy'], ['steady', 'Steady'], ['full', 'Pack it in']], 'steady') + '<p class="trip-q">Budget</p>' + chips('budget', [['low', 'Keep it low'], ['mid', 'Middle'], ['high', 'Splurge']], 'mid') + '<p class="trip-q">Driving</p>' + chips('far', [['near', 'Stay close'], ['some', 'Up to an hour'], ['any', 'Worth a day trip']], 'some') + '</fieldset>'
      + '<fieldset><legend>Anything special? <small>(all optional)</small></legend><label>One thing you really want to do<textarea name="must" rows="2" maxlength="500"></textarea></label><label>Celebrating something?<input name="occasion" maxlength="120"></label><label>Food needs<input name="food" maxlength="300" placeholder="e.g. gluten-free, vegetarian"></label><label>Anything else<textarea name="notes" rows="2" maxlength="700" placeholder="e.g. can\'t walk far, naps at 1"></textarea></label></fieldset>'
      + '<p class="trip-fine">Every plan is built from scratch for your group, and the real person behind “the Local” goes over it before you see it. Please leave out names, phone numbers and emails.</p><details class="trip-how"><summary>How it works and your privacy</summary><p class="trip-fine">We use AI to search current hours, openings and events and to help draft your days. Then a person here checks the plan. We delete your request and plan the day after check-out. No dates? Then 30 days after the month you picked.</p></details>'
      + '<p class="trip-err" role="alert"></p><button class="trip-main" type="submit">Make my plan</button></form>');
    form = $('.trip-form');
    form.addEventListener('change', function (e) {
      if (e.target.name === 'nodates') { $('.trip-dates').hidden = e.target.checked; $('.trip-month').hidden = !e.target.checked; }
      if (e.target.name === 'from' && e.target.value) { form.to.min = e.target.value; if (form.to.value && form.to.value <= e.target.value) form.to.value = ''; }
      if (e.target.name === 'kidn') { var had = ages(); $('.trip-ages').innerHTML = +e.target.value ? '<p class="trip-q">Their ages</p><div class="trip-row">' + nums(1, +e.target.value).map(function (k, i) { return '<select name="age" aria-label="Age of child ' + k[0] + '">' + opts(nums(0, 17), String(had[i] == null ? 8 : had[i])) + '</select>'; }).join('') + '</div>' : ''; }
    });
    form.addEventListener('submit', send);
  }
  function ages() { return Array.prototype.map.call(form.querySelectorAll('[name="age"]'), function (s) { return +s.value; }); }
  function send(e) {
    e.preventDefault(); var v = function (n) { return form.elements[n].value.trim(); }, no = form.nodates.checked, err = $('.trip-err'), btn = form.querySelector('.trip-main'), code = newCode(); err.textContent = '';
    if (!no && (!v('from') || !v('to') || v('to') <= v('from'))) { err.textContent = 'Add your check-in and check-out dates, or tick "We don\'t have dates yet".'; return; }
    var req = { arrive: v('arrive'), leave: v('leave'), adults: +v('adults'), kids: ages(), dog: form.dog.checked, interests: Array.prototype.map.call(form.querySelectorAll('[name="likes"]:checked'), function (c) { return c.value; }), pace: v('pace'), budget: v('budget'), far: v('far'), must: v('must'), occasion: v('occasion'), food: v('food'), notes: v('notes') };
    if (no) { req.month = v('month'); req.nights = +v('nights'); } else { req.from = v('from'); req.to = v('to'); }
    btn.disabled = true; btn.textContent = 'Sending…';
    X.post({ op: 'new', guide: X.guide, code: code, req: req }).then(function (r) {
      if (!r || !r.ok) throw new Error(r && r.reason || 'x');
      write({ code: code, status: 'making' }); X.track('trip_ask'); show(code);
    }).catch(function (x) { btn.disabled = false; btn.textContent = 'Make my plan'; err.textContent = { month: 'This month\'s plans for this home are taken. The Trip planner in this guide has ready-made days.', dates: 'Those dates are in the past or too far ahead.', off: 'Custom plans aren\'t available right now.', busy: 'We\'re busy today. Please try again tomorrow.' }[x.message] || 'That didn\'t send. Check your connection and try again.'; });
  }

  // ── The wait ──
  function show(code) {
    var had = read(); if (had && had.code === code && had.plan && had.until > X.today()) draw(had.plan, code, had.until); else body('<div class="trip-msg"><p>Opening your plan…</p></div>');
    X.api('trip_get', { p_guide: X.guide, p_code: code }).then(function (r) {
      if (!r) throw new Error('x');
      if (r.status === 'gone') { if (had && had.code === code) write(null); return body('<div class="trip-msg"><h3>This plan is gone</h3><p>Trip plans are deleted the day after check-out, or this link isn\'t complete.</p><button type="button" class="trip-main" data-trip-new>Ask for a new plan</button></div>'); }
      if (r.status === 'ready') { write({ code: code, status: 'ready', until: r.until, plan: r.plan, rev: r.rev, seen: true }); return draw(r.plan, code, r.until); }
      write({ code: code, status: 'making', until: r.until }); if (r.stuck) X.post({ op: 'wake' }).catch(function () {});
      body('<div class="trip-msg trip-in"><span class="trip-ok">' + X.gi('check', 26) + '</span><h3>Your request is in</h3><p class="trip-lead"><b>You\'re all set. You can close this now.</b> There\'s nothing to wait for on this page.</p>'
        + '<ol class="trip-next"><li><b>We plan your days</b> around your group, the weather and what\'s really open.</li><li><b>The real person behind “the Local” goes over it,</b> usually within a day.</li><li><b>Come back to this guide to see it.</b> It will be on the Hub on this ' + (matchMedia('(pointer:coarse)').matches ? 'phone' : 'device') + '. We don\'t have your email or number, so we can\'t send you a message.</li></ol>'
        + '<p class="trip-q">Save this link for your other phones and your group</p>' + share(code) + '<button type="button" class="trip-main" data-trip-close>Done</button><br><button type="button" class="trip-link" data-trip-forget>Delete my request</button></div>');
      timer = setTimeout(function () { if (box.open) show(code); }, 45000);
    }).catch(function () { if (!(had && had.plan)) body('<div class="trip-msg"><h3>Can\'t reach your plan</h3><p>Check your connection and try again.</p><button type="button" class="trip-main" data-trip-again>Try again</button></div>'); });
    box.dataset.code = code;
  }
  function share(code) { return '<div class="trip-share"><input readonly aria-label="Link to your plan" value="' + E(link(code)) + '"><button type="button" data-trip-copy>Copy</button>' + (navigator.share ? '<button type="button" data-trip-send>Share</button>' : '') + '</div>'; }

  // ── The plan ──
  function late(s, date) {   // something changed since the plan was made: the guide has today's data
    if (s.kind !== 'place') return ''; var l = X.place(s.ref); if (!l) return ''; if (l.status === 'closed' || l.status === 'temporarily-closed') return 'Update: this place is closed right now. Call before you go.';
    var H = root.DCLHours, x = date && H && H.special ? H.special(s.ref, date) : null; return x && x.status === 'closed' ? 'Update: it posted that it\'s closed this day. Use the backup plan.' : '';
  }
  function acts(s) {
    var a = '', ph = String(s.phone || '').replace(/\D/g, ''); if (ph.length === 10 || ph.length === 11) a += '<a class="gs-btn" href="tel:' + ph + '">' + X.gi('phone', 16) + 'Call</a>';
    if (s.lat != null && s.lng != null) a += '<a class="gs-btn" href="https://www.google.com/maps/dir/?api=1&amp;destination=' + s.lat + ',' + s.lng + '" target="_blank" rel="noopener">' + X.gi('map-pinned', 16) + 'Directions</a>'; else if (s.kind !== 'house') a += '<a class="gs-btn" href="https://www.google.com/maps/search/?api=1&amp;query=' + encodeURIComponent(s.name + ' ' + (s.sub || '')) + '" target="_blank" rel="noopener">' + X.gi('map-pinned', 16) + 'Find it</a>';
    if (/^https?:\/\//.test(s.url || '')) a += '<a class="gs-btn2" href="' + E(s.url) + '" target="_blank" rel="noopener">Website</a>'; return (a ? '<div class="dir-acts">' + a + '</div>' : '') + (s.phone || s.url ? '<p class="trip-pr">' + E([s.phone, String(s.url || '').replace(/^https?:\/\/(www\.)?/, '').replace(/[?#].*$/, '').replace(/\/$/, '')].filter(Boolean).join(' · ')) + '</p>' : '');
  }
  // General times (Dec 28): "Late morning · about 1½ hours". An event keeps its real start, because it won't wait
  function when(s) {
    var H = root.DCLHours; if (!H || !H.part) return s.start + ' – ' + s.end; var at = s.kind !== 'event' ? '' : s.at == null ? s.start : s.at, p = H.part(at || s.start);
    return p + (at ? ' · starts at ' + at : s.kind === 'house' ? '' : ' · ' + H.about(s.start, s.end));
  }
  function stop(s, n, date) {
    var h = s.kind === 'house', w = late(s, date), meta = [s.sponsored ? 'Sponsored' : '', s.sub, s.hours ? 'open ' + s.hours : ''].filter(Boolean).join(' · ');
    return '<li class="trip-stop' + (h ? ' is-house' : '') + '">' + (s.drive ? '<p class="trip-drive">' + X.gi('car', 14) + 'About ' + s.drive + ' min drive</p>' : '') + '<div class="trip-card"><span class="trip-n">' + (h ? X.gi('house', 15) : n) + '</span><div><p class="trip-time">' + E(when(s)) + '</p><h4>' + E(h ? 'At the house' : s.name) + '</h4>' + (meta && !h ? '<p class="trip-meta">' + E(meta) + '</p>' : '') + (s.text ? '<p>' + E(s.text) + '</p>' : '') + (s.said ? '<p class="trip-meta">Its Facebook page says: ' + E(s.said) + '</p>' : '')
      + (w ? '<p class="trip-hint is-new">' + E(w) + '</p>' : s.hint ? '<p class="trip-hint">' + E(s.hint) + '</p>' : '') + acts(s) + '</div></div></li>';
  }
  // Plan B: what to do when it isn't open, the weather turns or the roads are bad
  function planB(d) {
    var all = (d.backups || []).concat(d.rain ? [{ kind: d.rain.kind, name: d.rain.name, sub: d.rain.sub, hours: d.rain.hours, lat: d.rain.lat, lng: d.rain.lng, phone: d.rain.phone, url: d.rain.url, ref: d.rain.ref, text: d.rain.text, instead: d.rain.instead, when: 'weather' }] : []); if (!all.length) return '';
    var icon = { closed: 'ban', weather: 'cloud-rain', roads: 'car' };
    return '<div class="trip-rain"><h4>' + X.gi('life-buoy', 17) + ' Plan B</h4>' + all.map(function (b) {
      var why = { closed: 'If ' + E(b.instead || 'it') + ' isn\'t open', weather: 'If the weather turns', roads: 'If the roads are bad' }[b.when], w = late(b, d.date);
      return '<div class="trip-alt"><p class="trip-if">' + X.gi(icon[b.when], 15) + why + '</p><p><b>' + E(b.kind === 'house' ? 'Stay in at the house' : b.name) + '</b>' + (b.instead && b.when !== 'closed' ? ' instead of ' + E(b.instead) : '') + '</p>' + (b.kind !== 'house' && (b.sub || b.hours || b.drive) ? '<p class="trip-meta">' + E([b.sub, b.hours ? 'open ' + b.hours : '', b.drive ? 'about ' + b.drive + ' min from the house' : ''].filter(Boolean).join(' · ')) + '</p>' : '') + (b.text ? '<p>' + E(b.text) + '</p>' : '') + (w ? '<p class="trip-hint is-new">' + E(w) + '</p>' : '') + (b.kind === 'house' ? '' : acts(b)) + '</div>';
    }).join('') + '</div>';
  }
  function draw(p, code, until) {
    var when = p.from ? day(p.from) + ' – ' + day(p.to) : p.month ? new Date(p.month + '-15T12:00:00').toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : '';
    body('<article class="trip-plan"><header><p class="trip-when">' + E(when) + '</p><h3>' + E(p.title) + '</h3><p>' + E(p.summary) + '</p></header>' + share(code)
      + '<nav class="trip-days" aria-label="Days">' + p.days.map(function (d) { return '<button type="button" data-trip-day="' + d.n + '">' + (d.date ? E(day(d.date)) : 'Day ' + d.n) + '</button>'; }).join('') + '</nav>'
      + (p.book.length ? '<section class="trip-book"><h4>Do this first</h4><ul>' + p.book.map(function (b) { var ph = String(b.phone || '').replace(/\D/g, ''); return '<li><b>' + E(b.name) + '</b>' + (b.by ? ' <span>' + E(b.by) + '</span>' : '') + '<br>' + E(b.why) + ' ' + (/^https?:/.test(b.url || '') ? '<a href="' + E(b.url) + '" target="_blank" rel="noopener">Website</a> ' : '') + (ph.length >= 10 ? '<a href="tel:' + ph + '">Call</a>' : '') + '</li>'; }).join('') + '</ul><p class="trip-fine">Nothing is booked for you. These are yours to reserve.</p></section>' : '')
      + p.days.map(function (d) { var n = 0; return '<section class="trip-day" id="trip-d' + d.n + '"><h3><small>' + (d.date ? E(day(d.date, true)) : 'Day ' + d.n) + (d.holiday ? ' · ' + E(d.holiday) : '') + '</small>' + E(d.title) + '</h3>' + (d.intro ? '<p>' + E(d.intro) + '</p>' : '') + '<div class="trip-map" data-trip-map="' + d.n + '"></div><ol>' + d.stops.map(function (s) { return stop(s, s.kind === 'house' ? 0 : ++n, d.date); }).join('') + '</ol>'
        + planB(d) + (d.tip ? '<p class="trip-tip"><b>Tip:</b> ' + E(d.tip) + '</p>' : '') + '</section>'; }).join('')
      + (p.pack.length ? '<section class="trip-pack"><h4>Bring along</h4><ul>' + p.pack.map(function (x) { return '<li>' + E(x) + '</li>'; }).join('') + '</ul></section>' : '')
      + '<div class="trip-foot"><button type="button" class="trip-main" data-trip-print>' + X.gi('printer', 17) + ' Print my plan</button><p class="trip-fine">Hours were checked on ' + E(day(p.checked)) + ' and can change, so call before you drive. Drive times are estimates. This plan is deleted on ' + E(day(until)) + '; print it to keep it.</p><button type="button" class="trip-link" data-trip-forget>Delete it now</button></div></article>');
    maps(p);
  }
  function maps(p) {
    var go = function (el) { var d = p.days[+el.dataset.tripMap - 1], n = 0; el.dataset.on = 1; X.map('trip' + d.n, el, d.stops.filter(function (s) { return s.kind !== 'house'; }).map(function (s) { n++; return { lat: s.lat, lng: s.lng, n: n, name: s.name, sub: when(s) }; }).filter(function (s) { return s.lat != null; })); };
    var els = box.querySelectorAll('[data-trip-map]'); Array.prototype.forEach.call(els, function (el) { if (!p.days[+el.dataset.tripMap - 1].stops.some(function (s) { return s.kind !== 'house' && s.lat != null; })) el.remove(); });
    if (!root.IntersectionObserver) return Array.prototype.forEach.call(els, go);
    var io = new IntersectionObserver(function (a) { a.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); go(e.target); } }); }, { root: $('.trip-body'), rootMargin: '300px' }); Array.prototype.forEach.call(box.querySelectorAll('[data-trip-map]'), function (el) { io.observe(el); });
  }

  function click(e) {
    var t = e.target, b, code = box.dataset.code; if (t === box || t.closest('.trip-x')) return box.close(); if (t.closest('a[data-gs-link]')) return box.close();
    if (t.closest('[data-trip-close]')) return box.close();
    if (t.closest('[data-trip-new]')) return ask(); if (t.closest('[data-trip-again]')) return show(code);
    if ((b = t.closest('[data-trip-day]'))) return $('#trip-d' + b.dataset.tripDay).scrollIntoView({ block: 'start', behavior: X.still() ? 'auto' : 'smooth' });
    if ((b = t.closest('[data-trip-copy]'))) { var i = $('.trip-share input'), ok = function () { b.textContent = 'Copied'; }; i.select(); if (navigator.clipboard) navigator.clipboard.writeText(i.value).then(ok, function () {}); else if (document.execCommand('copy')) ok(); return; }
    if (t.closest('[data-trip-send]')) return navigator.share({ title: 'Our trip plan', url: link(code) }).catch(function () {});
    if (t.closest('[data-trip-print]')) return window.print();
    if ((b = t.closest('[data-trip-forget]'))) { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Tap again to delete it for good'; return; } X.api('trip_forget', { p_guide: X.guide, p_code: code }).then(function (r) { if (r == null) throw new Error('x'); write(null); body('<div class="trip-msg"><h3>Deleted</h3><p>Your request and plan are gone.</p></div>'); }).catch(function () { b.textContent = 'That didn\'t work. Try again'; delete b.dataset.sure; }); }
  }
  function open(x, code) {
    X = x;
    if (!box) { box = document.createElement('dialog'); box.className = 'trip'; box.setAttribute('aria-label', 'Trip Concierge'); box.innerHTML = '<div class="trip-hd"><b>' + X.gi('sparkles', 20) + ' Trip Concierge</b><button type="button" class="gs-icbtn trip-x" aria-label="Close">' + X.gi('x', 18) + '</button></div><div class="trip-body"></div>'; document.body.appendChild(box); box.addEventListener('click', click); box.addEventListener('close', function () { clearTimeout(timer); document.body.classList.remove('trip-on'); if (location.hash.indexOf('#trip') === 0) location.hash = '#explore'; }); }
    if (!box.open) box.showModal(); document.body.classList.add('trip-on'); if (code) show(code); else ask();
  }
  root.TripPlan = { open: open };
})(typeof self !== 'undefined' ? self : this);
