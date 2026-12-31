/* House PIN — ROADMAP GS7 (2026-12-14)
 *
 * Guides built with a house PIN carry their private parts (check-in steps, Wi-Fi, parking/trash notes,
 * community contact, lake directions, the hosts' "Text us" button) encrypted in
 * <script id="guide-locked">, with PIN boxes in their place. This file runs before engine/guide.js:
 *
 *  - a phone that already unlocked this guide (PIN remembered in this browser) opens the parts first,
 *    then starts the guide as usual;
 *  - otherwise the guide starts with the PIN boxes; the right PIN opens everything and reloads.
 *
 * Key: PBKDF2-SHA-256 from the PIN (trimmed, lower case), AES-GCM 256. Same numbers as build-guide.js.
 * This keeps the details away from anyone the link is forwarded to; it is not a bank vault, which is why
 * door and lock-box codes are still never allowed in a guide.
 */
(function () {
  'use strict';
  var me = document.currentScript, next = me && me.getAttribute('data-next') || 'engine/guide.js';
  // ── Test first, then release (GD62, Dec 31) ──
  // Host guides run the version Chuck released. Our sample runs the newest one, and so does any guide opened with ?preview
  // (this tab only). The newest program sits beside the released one in the feed, under next/. If it can't load, the released
  // one runs. Data is the same for both.
  var NEXT = '';
  if (window.GS_FEED) try {
    if (/[?&]preview\b/.test(location.search)) sessionStorage.setItem('gs-preview', '1');
    var pv = sessionStorage.getItem('gs-preview') === '1', src = document.getElementById('guide-source');
    if (pv || src && JSON.parse(src.textContent).sample === true) NEXT = 'next/';
    if (NEXT && !window.GS_NEXT_TRIED) {
      window.GS_NEXT_TRIED = true; var hop = document.createElement('script'); hop.src = window.GS_FEED + NEXT + 'engine/lock.js' + (window.GS_V || ''); if (me && me.getAttribute('data-next')) hop.setAttribute('data-next', next);
      hop.onerror = function () { var s = document.createElement('script'); window.GS_NEXT_OFF = true; s.src = me.src; if (me.getAttribute('data-next')) s.setAttribute('data-next', next); document.body.appendChild(s); };
      document.body.appendChild(hop); return;
    }
    if (window.GS_NEXT_OFF) NEXT = '';
    if (NEXT && pv) { var tag = document.createElement('div'); tag.textContent = 'Preview: not released to hosts yet'; tag.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);top:6px;white-space:nowrap;z-index:9999;background:#5b2a86;color:#fff;font:600 12px system-ui,sans-serif;padding:5px 10px;border-radius:99px;pointer-events:none'; document.body.appendChild(tag); }
  } catch (e) { NEXT = ''; }
  window.GS_NEXT = NEXT;
  var KEY = 'gs-pin:' + location.pathname, el = document.getElementById('guide-locked');
  var box = null; try { box = el && JSON.parse(el.textContent); } catch (e) {}
  var C = window.crypto;
  function start() {   // the newest published engine, then the feed's main copy, then the copy deployed with the page
    var engine = /^engine\//.test(next), tries = [];
    if (engine && window.GS_FEED) { if (NEXT) tries.push(window.GS_FEED + NEXT + next + (window.GS_V || '')); tries.push(window.GS_FEED + next + (window.GS_V || '')); if (window.GS_FEED !== FEED) tries.push(FEED + next + V0); }
    tries.push(next);
    (function load() {
      var u = tries.shift(), s = document.createElement('script'); s.src = u;
      s.onerror = function () { if (tries.length) load(); };
      document.body.appendChild(s);
    })();
  }
  // ── The newest published version (GD24, Dec 22) ──
  // jsDelivr can take up to half an hour to move "@main" forward, and hands out old and new files side by side meanwhile.
  // A copy named by its commit never changes, so it is right the first time. version.json (written by the publish job,
  // refreshed within 5 minutes) says which commit is newest; the engine, styles and data then all come from that one.
  // Waits up to 1 s, then uses the last version this phone saw, then plain @main as before.
  var FEED = window.GS_FEED || '', V0 = window.GS_V || '', VER_KEY = 'gs-feed-ver';
  function newest() {
    var m = /^https:\/\/cdn\.jsdelivr\.net\/gh\/([\w-]+\/[\w-]+)@main\/$/.exec(FEED); if (!m || !window.fetch) return Promise.resolve();
    var ok = function (v) { return /^[0-9a-f]{40}$/.test(v || '') ? v : null; };
    return new Promise(function (done) {
      var t = setTimeout(function () { done(ok(get(VER_KEY))); }, 1000);
      fetch('https://raw.githubusercontent.com/' + m[1] + '/main/version.json').then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function (j) { var v = ok(j && j.sha); if (v) set(VER_KEY, v); clearTimeout(t); done(v || ok(get(VER_KEY))); })
        .catch(function () { clearTimeout(t); done(ok(get(VER_KEY))); });
    }).then(function (v) {
      if (!v) return;
      window.GS_FEED = FEED.replace('@main/', '@' + v + '/'); window.GS_V = '';
      var old = document.getElementById('gsCss'); if (!old) return;
      return new Promise(function (done) {   // the matching styles, swapped in once loaded so nothing flashes
        var l = document.createElement('link'), t = setTimeout(done, 1500); l.rel = 'stylesheet'; l.href = window.GS_FEED + NEXT + 'engine/guide.css';
        l.onload = function () { old.remove(); l.id = 'gsCss'; clearTimeout(t); done(); }; l.onerror = function () { l.remove(); clearTimeout(t); done(); };
        old.parentNode.insertBefore(l, old.nextSibling);
      });
    });
  }
  function unb64(s) { var t = atob(s), b = new Uint8Array(t.length); for (var i = 0; i < t.length; i++) b[i] = t.charCodeAt(i); return b; }
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  function open(pin) {
    if (!box || !C || !C.subtle) return Promise.resolve(null);
    pin = String(pin || '').trim().toLowerCase();
    return C.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveKey']).then(function (k) {
      return C.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: unb64(box.salt), iterations: box.iter }, k, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    }).then(function (key) {
      return C.subtle.decrypt({ name: 'AES-GCM', iv: unb64(box.iv) }, key, unb64(box.ct));
    }).then(function (pt) { return JSON.parse(new TextDecoder().decode(pt)); }, function () { return null; });
  }
  function apply(data) {
    document.querySelectorAll('[data-lock]').forEach(function (n) {
      var h = data.blocks[+n.getAttribute('data-lock')];
      if (h != null) { var t = document.createElement('template'); t.innerHTML = h; n.replaceWith(t.content); }
    });
    document.documentElement.setAttribute('data-unlocked', '');
  }

  // ── PIN entry (cards in the page, plus a small panel for the Wi-Fi button) ──
  var fails = 0, waitUntil = 0;
  function tryPin(pin, msg, btn) {
    if (Date.now() < waitUntil) { msg.textContent = 'Too many tries. Wait a moment and try again.'; return; }
    if (!String(pin || '').trim()) { msg.textContent = 'Type the house PIN first.'; return; }
    if (btn) btn.disabled = true; msg.textContent = 'Checking…';
    open(pin).then(function (data) {
      if (btn) btn.disabled = false;
      if (!data) {
        fails++; if (fails >= 5) { waitUntil = Date.now() + 30000; fails = 0; }
        msg.textContent = 'That PIN didn\'t work. It\'s in your check-in message or on the card in the house.';
        return;
      }
      set(KEY, String(pin).trim().toLowerCase());
      msg.textContent = 'Unlocked!';
      try { sessionStorage.setItem('gs-unlock-scroll', String(window.scrollY)); } catch (e) {}
      location.reload();
    });
  }
  function panel() {
    var d = document.createElement('div');
    d.className = 'gs-pinpanel';
    d.innerHTML = '<div class="gs-pinbox" role="dialog" aria-modal="true" aria-label="House PIN"><b>🔒 Enter the house PIN</b>'
      + '<p>It\'s in your check-in message or on the card in the house.</p>'
      + '<form class="gs-pinform" autocomplete="off"><input type="password" maxlength="12" aria-label="House PIN" placeholder="House PIN"> <button type="submit" class="btn">Unlock</button></form>'
      + '<p class="gs-pinmsg" role="status"></p><button type="button" class="gs-pinclose" aria-label="Close">✕</button></div>';
    document.body.appendChild(d);
    d.querySelector('input').focus();
    d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('.gs-pinclose')) d.remove(); });
  }
  document.addEventListener('submit', function (e) {
    var f = e.target.closest && e.target.closest('.gs-pinform'); if (!f) return;
    e.preventDefault();
    tryPin(f.querySelector('input').value, f.parentNode.querySelector('.gs-pinmsg') || f.nextElementSibling, f.querySelector('button'));
  });
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-unlock]')) { e.preventDefault(); panel(); } });

  // ── Links that carry a key after the # (never sent to any server) ──
  //  #k=<house PIN>     a guest link from the Host corner: opens the private parts without typing
  //  #host=<host key>   the host's own sign-in link (GD19)
  (function () {
    var h = location.hash || '', m = h.match(/[#&]k=([A-Za-z0-9]{4,12})(?=&|$)/), o = h.match(/[#&]host=([a-f0-9]{40,64})(?=&|$)/);
    if (m) set(KEY, m[1].toLowerCase());
    if (o) { window.GS_HOST_KEY = o[1]; set('gs-host:' + location.pathname, o[1]); }
    if (m || o) try { history.replaceState(null, '', location.pathname + location.search + (o ? '#for-hosts' : '')); } catch (e) {}
  })();

  // ── The host's live edits (GD19) ──
  // guide_live returns only what the host changed since the guide was built; private parts are encrypted with the house PIN.
  // Wait up to 1.5 s for it, else use this phone's last copy, else show the guide as built. Never blocks the guide.
  var GUIDE = (location.pathname.split('/').pop() || '').replace(/\.html?$/i, ''), LIVE_KEY = 'gs-live:' + location.pathname;
  var API = { url: 'https://prqwjhvltzlsohkvjqqy.supabase.co/rest/v1/rpc/', key: 'sb_publishable__XnNSrmJS9CoktvRXAhZOQ_V3JbdI5u' };
  window.GS_HOST_API = API;
  function page() { try { return JSON.parse(document.getElementById('guide-source').textContent); } catch (e) { return null; } }
  function cached() { try { return JSON.parse(get(LIVE_KEY) || 'null'); } catch (e) { return null; } }
  function getLive() {
    var d = page(), demo = null;
    if (d && d.sample) try { demo = JSON.parse(sessionStorage.getItem('gs-demo-live') || 'null'); } catch (e) {}   // sample: edits tried out in this tab only
    if (demo) return Promise.resolve(demo);
    if (!window.fetch) return Promise.resolve(cached());
    return new Promise(function (done) {
      var t = setTimeout(function () { done(cached()); }, 1500);
      fetch(API.url + 'guide_live', { method: 'POST', headers: { apikey: API.key, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_guide: GUIDE }) })
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function (j) { set(LIVE_KEY, j ? JSON.stringify(j) : null); clearTimeout(t); done(j); })
        .catch(function () { clearTimeout(t); done(cached()); });
    });
  }
  function loadBuilder() {
    if (window.GuideBuilder) return Promise.resolve();
    return new Promise(function (ok, no) {
      var s = document.createElement('script'); s.src = (window.GS_FEED ? window.GS_FEED + NEXT : '') + 'engine/build-guide.js' + (window.GS_V || '');
      s.onload = ok; s.onerror = function () { var t = document.createElement('script'); t.src = 'engine/build-guide.js'; t.onload = ok; t.onerror = no; document.head.appendChild(t); };
      document.head.appendChild(s);
    });
  }
  function applyLive(live, secret, pin) {   // secret = the opened page lock, or null
    var d = page(); if (!d) return Promise.resolve();
    if (secret && secret.source) Object.keys(secret.source).forEach(function (k) { var v = secret.source[k]; d[k] = v && typeof v === 'object' && !Array.isArray(v) ? Object.assign({}, d[k] || {}, v) : v; });
    window.GS_LIVE = { rev: live && live.rev || 0, live: live, data: d, open: !!secret, pin: secret ? pin : '', priv: null };
    if (!live || !(live.rev > (+d.hostRev || 0))) return Promise.resolve();
    return loadBuilder().then(function () {
      var B = window.GuideBuilder, fresh = live.locked && live.locked.rev > (+d.hostRev || 0);
      return (secret && fresh ? B.openData(live.locked.box, pin) : Promise.resolve(null)).then(function (priv) {
        var m = B.mergeHost(d, live, priv), ids = {}; window.GS_LIVE.data = m.data; window.GS_LIVE.priv = priv;
        if (!m.changed.length) return;
        m.changed.forEach(function (f) { var a = f.split('.')[0]; if (a === 'quick') { ids.arrival = 1; if (f === 'quick.quiet') ids.rules = 1; } else ids[a] = 1; });
        if (!secret) delete ids.arrival;   // all of it is private: its PIN box stays
        var out = B.partial(m.data, Object.keys(ids), !!secret);
        Object.keys(out.sections).forEach(function (id) {
          var old = document.querySelector('main > section#' + id); if (!old) return;
          var t = document.createElement('template'); t.innerHTML = out.sections[id].trim(); var nw = t.content.firstElementChild;
          if (!secret) { nw.querySelectorAll('[data-lock]').forEach(function (n) { n.remove(); }); var bx = old.querySelector('[data-lock]'); if (bx) nw.querySelector('.wrap').appendChild(bx); }
          old.replaceWith(nw);
        });
        var q = document.querySelector('.quick');
        if (q && m.changed.some(function (f) { return f.indexOf('quick.') === 0; })) {
          var lk = !secret && q.querySelector('[data-lock]');
          q.innerHTML = out.quick.join('\n'); if (lk) { q.querySelectorAll('[data-lock]').forEach(function (n) { n.remove(); }); q.insertBefore(lk, q.firstChild); }
        }
      });
    }).catch(function () {});
  }

  // ── start ──
  var saved = get(KEY), liveP = Promise.all([getLive(), newest()]).then(function (r) { return r[0]; });
  function go(secret) { liveP.then(function (lv) { return applyLive(lv, secret, saved); }).then(start, start); }
  if (!box || !saved) { go(null); return; }
  open(saved).then(function (data) {
    if (data) {
      apply(data);
      var y = null; try { y = sessionStorage.getItem('gs-unlock-scroll'); sessionStorage.removeItem('gs-unlock-scroll'); } catch (e) {}
      if (y) setTimeout(function () { window.scrollTo(0, +y); }, 400);
    } else set(KEY, null);   // the host changed the PIN: ask again
    go(data);
  });
})();
