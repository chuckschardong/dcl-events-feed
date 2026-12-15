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
  var KEY = 'gs-pin:' + location.pathname, el = document.getElementById('guide-locked');
  var box = null; try { box = el && JSON.parse(el.textContent); } catch (e) {}
  var C = window.crypto;
  function start() {   // the engine from the free feed when the page set one up, the deployed copy if that fails
    var s = document.createElement('script'), local = next;
    s.src = window.GS_FEED && /^engine\//.test(next) ? window.GS_FEED + next + (window.GS_V || '') : next;
    s.onerror = function () { if (s.src.indexOf(local) === 0) return; var t = document.createElement('script'); t.src = local; document.body.appendChild(t); };
    document.body.appendChild(s);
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
        if (window.gtag) gtag('event', 'guide_pin_fail');
        return;
      }
      set(KEY, String(pin).trim().toLowerCase());
      if (window.gtag) gtag('event', 'guide_pin_ok');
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

  // ── start ──
  var saved = get(KEY);
  if (!box || !saved) { start(); return; }
  open(saved).then(function (data) {
    if (data) {
      apply(data);
      var y = null; try { y = sessionStorage.getItem('gs-unlock-scroll'); sessionStorage.removeItem('gs-unlock-scroll'); } catch (e) {}
      if (y) setTimeout(function () { window.scrollTo(0, +y); }, 400);
    } else set(KEY, null);   // the host changed the PIN: ask again
    start();
  });
})();
