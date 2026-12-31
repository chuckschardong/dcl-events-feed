/* Group voting on My list (ROADMAP A44, Dec 27, 2026). Live and Premier.
 * A guest shares a private link (#vote/<code>); friends tap thumbs-up on what they'd like. Counts only: no names, emails or
 * phone numbers. Storage and limits: tools/supabase/group_vote.sql. guide.js loads this when somebody opens or starts a vote.
 * Names of places and events come from the guide's own data, so a changed link can't rename them.
 */
(function () {
  'use strict';
  var C, V = { data: null, busy: false }, KEY, ME;
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  function me() { if (ME) return ME; ME = get('gs-voter'); if (!/^[0-9a-f]{32}$/.test(ME || '')) { ME = [].map.call(crypto.getRandomValues(new Uint8Array(16)), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); set('gs-voter', ME); } return ME; }
  function init(c) { C = c; KEY = 'gs-vote:' + c.guide; }
  function mine() { try { return JSON.parse(get(KEY)) || null; } catch (e) { return null; } }   // the vote started on this phone: { code, owner }
  function api(fn, a) { a.p_guide = C.guide; return C.api(fn, a); }
  function link(code) { return location.origin + location.pathname + '#vote/' + code; }
  function send(code) {
    var t = 'Help pick what we do at Deep Creek Lake. Tap 👍 on what you\'d like: ', u = link(code); C.track('share_list');
    if (navigator.share) return navigator.share({ title: 'Vote on our Deep Creek list', text: t, url: u }).catch(function () {});
    if (navigator.clipboard) return navigator.clipboard.writeText(t + u).then(function () { C.toast('Link copied. Paste it in your group chat.'); }, function () { prompt('Copy this link for your group:', u); });
    prompt('Copy this link for your group:', u);
  }
  var slim = function (l) { return l.slice(0, 40).map(function (i) { var o = { k: i.k, id: i.id, name: String(i.name || '').slice(0, 120) }; ['iso', 'time', 'listingId'].forEach(function (f) { if (i[f]) o[f] = i[f]; }); return o; }); };
  function start(items) {
    var m = mine(); if (m) return send(m.code); if (V.busy) return; V.busy = true;
    var s = C.stay();
    return api('vote_start', { p_items: slim(items), p_until: s && (s.to || s.from) || null }).then(function (r) { V.busy = false; set(KEY, JSON.stringify({ code: r.code, owner: r.owner, sent: sig(items) })); C.changed(); location.hash = '#vote/' + r.code; C.toast('Ready. Now send the link to your group.'); },
      function () { V.busy = false; C.toast('Couldn\'t start the vote. Check your connection and try again.'); });
  }
  function sig(l) { return l.map(C.key).sort().join('|'); }
  // The list on this phone changed: the shared one follows
  function sync(items) { var m = mine(); if (!m || !items.length || m.sent === sig(items)) return Promise.resolve(); return api('vote_items', { p_code: m.code, p_owner: m.owner, p_items: slim(items) }).then(function (ok) { if (ok) { m.sent = sig(items); set(KEY, JSON.stringify(m)); } else { set(KEY, null); C.changed(); } }).catch(function () {}); }
  function load(code) { return api('vote_get', { p_code: code, p_voter: me() }).then(function (d) { if (d && d.gone && mine() && mine().code === code) set(KEY, null); return d; }); }

  function name(i) { var l = i.k === 'place' ? C.place(i.id) : null, e = i.k === 'event' ? C.event(i.id) : null; return l ? l.name : e ? e.name : i.name; }
  function row(i) {
    var k = C.key(i), n = V.data.votes[k] || 0, on = V.data.mine.indexOf(k) !== -1, top = n > 1 && n === V.max;
    return '<div class="ml-row vt-row"><div class="ml-t"><b>' + C.esc(name(i)) + (top ? ' <span class="vt-top">Top pick</span>' : '') + '</b><small>' + C.sub(i) + '</small></div>'
      + '<button type="button" class="vt-b" data-vt="' + C.esc(k) + '" aria-pressed="' + on + '" aria-label="' + (on ? 'You voted for ' : 'Vote for ') + C.esc(name(i)) + ', ' + n + (n === 1 ? ' vote' : ' votes') + '">👍 <span>' + n + '</span></button>' + (V.own ? '' : C.save(i)) + '</div>';
  }
  function draw() {
    var box = document.getElementById('gsArea'), d = V.data; if (!box || !d) return;
    var h = '<a class="ml-back" href="#' + (V.own ? 'my-list' : 'home') + '" data-gs-link>' + C.gi('chevron-left', 16) + (V.own ? 'My list' : 'Open the guide') + '</a><h1 class="gs-h1">' + (V.own ? 'Your group\'s vote' : 'Help pick what we do') + '</h1>';
    if (d.gone) { box.innerHTML = h + '<div class="gs-card ml-empty"><p>This vote has ended. Votes are deleted after the stay, or when the person who started it stops it.</p></div>'; return; }
    V.max = Math.max.apply(null, [0].concat(Object.keys(d.votes).map(function (k) { return d.votes[k]; })));
    var its = d.items.slice().sort(function (a, b) { return (d.votes[C.key(b)] || 0) - (d.votes[C.key(a)] || 0) || (a.iso || '9999').localeCompare(b.iso || '9999') || name(a).localeCompare(name(b)); });
    if (V.order) its = V.order.map(function (k) { return its.filter(function (i) { return C.key(i) === k; })[0]; }).filter(Boolean).concat(its.filter(function (i) { return V.order.indexOf(C.key(i)) === -1; }));   // rows don't jump while someone is tapping
    else V.order = its.map(C.key);
    h += '<p class="gs-desc">' + (V.own ? '' : 'Tap 👍 on everything you\'d like to do. Tap again to take it back. ') + '<span id="vtN">' + (d.people ? d.people + (d.people === 1 ? ' person has' : ' people have') + ' voted.' : 'No votes yet.') + '</span></p>'
      + (V.own ? '<div class="ml-tools"><button type="button" class="gs-btn" data-vt-send>Send the link to my group</button><button type="button" class="gs-btn alt" data-vt-again>Refresh</button><button type="button" class="gs-btn alt" data-vt-stop>Stop voting</button></div>' : '')
      + '<div class="gs-card ml-list">' + its.map(row).join('') + '</div>'
      + (V.own ? '' : '<div class="ml-tools"><button type="button" class="gs-btn alt" data-vt-again>Refresh votes</button></div>')
      + '<p class="ml-privacy">Votes are counted without names. ' + (V.own ? 'Anyone with the link can vote. What you save or remove in My list changes here too. ' : '') + 'The list and votes are deleted after the stay.</p>';
    var act = document.activeElement && document.activeElement.getAttribute('data-vt'); box.innerHTML = h; if (act) { var b = box.querySelector('[data-vt="' + (act.replace(/["\\]/g, '')) + '"]'); if (b) b.focus(); }
  }
  function open(code) {
    var box = document.getElementById('gsArea'), m = mine(); V = { data: null, busy: false, code: code, own: !!(m && m.code === code) };
    if (box) box.innerHTML = '<p class="gs-desc">Loading the vote…</p>';
    return (V.own ? sync(C.items()) : Promise.resolve()).then(function () { return load(code); }).then(function (d) { if (V.code !== code || location.hash !== '#vote/' + code) return; V.data = d; draw(); }).catch(function () { if (box && location.hash === '#vote/' + code) box.innerHTML = '<div class="gs-card ml-empty"><p>Couldn\'t open the vote. Check your connection, then <a href="#vote/' + code + '" data-gs-link>try again</a>.</p></div>'; });
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-vt],[data-vt-send],[data-vt-again],[data-vt-stop]'); if (!t || !C) return;
    if (t.hasAttribute('data-vt-send')) return void send(V.code);
    if (t.hasAttribute('data-vt-again')) return void open(V.code);
    if (t.hasAttribute('data-vt-stop')) {
      if (!t._sure) { t._sure = true; t.textContent = 'Delete the votes? Tap again'; return; }
      var m = mine(); return void api('vote_stop', { p_code: m.code, p_owner: m.owner }).then(function () { set(KEY, null); C.changed(); location.hash = '#my-list'; C.toast('Voting stopped and votes deleted'); }, function () { C.toast('Couldn\'t stop it. Check your connection and try again.'); });
    }
    var k = t.getAttribute('data-vt'), code = V.code, on = V.data.mine.indexOf(k) === -1, old = JSON.stringify(V.data);
    V.data.mine = on ? V.data.mine.concat(k) : V.data.mine.filter(function (x) { return x !== k; }); V.data.votes[k] = Math.max(0, (V.data.votes[k] || 0) + (on ? 1 : -1)); draw();   // show it right away
    api('vote_cast', { p_code: code, p_voter: me(), p_item: k, p_on: on }).then(function (d) { if (V.code === code) { V.data = d; draw(); } }, function () { if (V.code === code) { V.data = JSON.parse(old); draw(); } C.toast('That vote didn\'t count. Check your connection and try again.'); });
  });
  window.GroupVote = { init: init, start: start, open: open, sync: sync, mine: mine, load: load, redraw: draw };
})();
