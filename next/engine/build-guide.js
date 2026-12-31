/* =========================================================
   GUIDE BUILDER — turns the New Guide wizard's answers into a guide file.
   Used by hub-admin (window.GuideBuilder) and by Node tests (require).

   GuideBuilder.build(data)  -> { html, warnings }   the complete guides/<slug>.html
   GuideBuilder.read(html)   -> data | null          the answers saved inside a guide (to reopen and edit)
   GuideBuilder.lines(text)  -> [{ title, text }]    "Title — details" per line
   House PIN (ROADMAP GS7, 2026-12-14) — when data.pin is set:
   GuideBuilder.build(data)  -> { html, warnings, lock } the private parts are placeholders; then
   await GuideBuilder.seal(result, pin) -> html         encrypts them (AES-GCM, key from the PIN by PBKDF2) into the page
   await GuideBuilder.unlock(html, pin) -> data | null  the full answers again, for reopening in the wizard
   Locked: check-in steps, Wi-Fi (card and quick button), parking and trash notes, community contact,
   lake directions and details. The page shows a PIN box in their place;
   engine/lock.js opens them. The saved answers in the page leave those fields out (they are inside the lock).

   The guide file holds only this property's content and settings; shared code, styles and
   sections (This Week, Trip planner, Explore Deep Creek, Help panels) come from engine/.
   Every value is escaped. Door, gate and lock-box codes are refused (warnings), never written.
   ========================================================= */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.GuideBuilder = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var SITE = 'https://deepcreeklake-tourism.netlify.app';
  // Guides don't load Google Analytics (Dec 16): their numbers go to our own guide stats (GA2), not the website's reports.
  var ORDER = ['welcome', 'arrival', 'thisweek', 'rules', 'house', 'outdoors', 'community', 'lake', 'winter', 'pets', 'checkout', 'picks', 'planner', 'local', 'help'];
  var SYSTEM = { thisweek: 1, planner: 1, local: 1 };
  var CODE_RE = /\b(door|lock\s?box|lockbox|gate|keypad|alarm|garage|entry|key)\s*(code|combo|combination)?\s*(is|:|#|-)?\s*\d{3,8}\b(?!\s*(?:feet|ft|yards|yds|miles|steps)\b)/i;
  // GD19: the fields a host can change in the Host corner. Same list as dcl_host.field_ok in tools/supabase/host_corner.sql
  var HOST_FIELDS = ['welcome.title', 'welcome.text', 'quick.checkout', 'quick.quiet', 'quick.trash', 'rules.items', 'rules.important', 'house.details', 'outdoors.lead', 'outdoors.items',
    'community.lead', 'community.rules', 'lake.title', 'lake.lead', 'winter.text', 'pets.rules', 'checkout.items', 'picks.lead', 'picks.items', 'cams.items', 'extras.vote'];   // extras.*: 'on' or 'off' switches
  // …and the private ones: always encrypted with the house PIN before they leave the host's browser
  var HOST_PRIVATE = ['quick.wifi', 'quick.wifiPassword', 'arrival.steps', 'arrival.wifiNotes', 'arrival.parking', 'arrival.trash', 'community.contactName', 'community.contactPhone', 'lake.directions', 'lake.details', 'cams.own', 'maps.items'];

  // ── House PIN (GS7) ──
  var LOCK = null;   // during build(): the private HTML blocks, in page order (null = no PIN)
  var LOCK_WHAT = { arrival: 'Check-in steps and Wi-Fi', wifi: 'Wi-Fi', community: 'Community contact', lake: 'Directions to the lake', help: 'Your hosts\' phone' };
  function lock(html, what) {
    if (!LOCK || !html) return html;
    LOCK.push(html);
    var i = LOCK.length - 1;
    if (what === 'wifi') return '<div class="qc gs-lock" data-lock="' + i + '"><div class="lbl">Wi-Fi</div><div class="val">🔒 Locked</div><button type="button" data-unlock>Enter house PIN</button></div>';
    return '<div class="card gs-lock" data-lock="' + i + '">\n      <h3>🔒 ' + esc(LOCK_WHAT[what] || 'Private details') + '</h3>\n'
      + '      <p>For guests only. Enter the house PIN from your check-in message or the card in the house.</p>\n'
      + '      <form class="gs-pinform" autocomplete="off"><input type="password" inputmode="text" maxlength="12" aria-label="House PIN" placeholder="House PIN"> <button type="submit" class="btn">Unlock</button></form>\n'
      + '      <p class="gs-pinmsg" role="status"></p>\n    </div>';
  }
  // Dec 21: at least 8. The locked block is in the public page, so a 4-digit PIN could be guessed offline in minutes.
  var PIN_RE = /^[A-Za-z0-9]{8,12}$/;
  function newPin() {   // 8 easy-to-read letters and digits (no 0/o, 1/l/i)
    var A = 'abcdefghjkmnpqrstuvwxyz23456789', c = cryptoApi(), o = '';
    while (o.length < 8) { var b = c.getRandomValues(new Uint8Array(1))[0]; if (b < 248) o += A[b % 31]; }
    return o;
  }
  // Same numbers in engine/lock.js — change both together.
  var KDF_ITER = 310000;
  function b64(buf) { var b = new Uint8Array(buf), s = ''; for (var i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s); }
  function unb64(s) { var t = atob(s), b = new Uint8Array(t.length); for (var i = 0; i < t.length; i++) b[i] = t.charCodeAt(i); return b; }
  function cryptoApi() { var c = (typeof crypto !== 'undefined' && crypto.subtle) ? crypto : (typeof require === 'function' ? require('crypto').webcrypto : null); if (!c || !c.subtle) throw new Error('This browser can\'t encrypt (Web Crypto missing).'); return c; }
  function keyFor(pin, salt, iter) {
    var c = cryptoApi();
    return c.subtle.importKey('raw', new TextEncoder().encode(String(pin).trim().toLowerCase()), 'PBKDF2', false, ['deriveKey']).then(function (k) {
      return c.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: salt, iterations: iter }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
    });
  }
  function seal(result, pin) {
    if (!result || !result.lock) return Promise.resolve(result && result.html);
    if (!PIN_RE.test(String(pin || '').trim())) return Promise.reject(new Error('The house PIN must be 8–12 letters or numbers.'));
    var c = cryptoApi(), salt = c.getRandomValues(new Uint8Array(16)), iv = c.getRandomValues(new Uint8Array(12));
    return keyFor(pin, salt, KDF_ITER).then(function (key) {
      return c.subtle.encrypt({ name: 'AES-GCM', iv: iv }, key, new TextEncoder().encode(JSON.stringify(result.lock)));
    }).then(function (ct) {
      var box = JSON.stringify({ v: 1, iter: KDF_ITER, salt: b64(salt), iv: b64(iv), ct: b64(ct) });
      return result.html.replace('__GS_LOCKED__', box);
    });
  }
  // Encrypt / open a small set of values with the house PIN (GD19: private host edits)
  function sealData(obj, pin) {
    var c = cryptoApi(), salt = c.getRandomValues(new Uint8Array(16)), iv = c.getRandomValues(new Uint8Array(12));
    return keyFor(pin, salt, KDF_ITER).then(function (key) { return c.subtle.encrypt({ name: 'AES-GCM', iv: iv }, key, new TextEncoder().encode(JSON.stringify(obj))); })
      .then(function (ct) { return { v: 1, iter: KDF_ITER, salt: b64(salt), iv: b64(iv), ct: b64(ct) }; });
  }
  function openData(box, pin) {
    var c = cryptoApi(); if (!box || !box.ct) return Promise.resolve(null);
    return keyFor(pin, unb64(box.salt), box.iter).then(function (key) { return c.subtle.decrypt({ name: 'AES-GCM', iv: unb64(box.iv) }, key, unb64(box.ct)); })
      .then(function (pt) { return JSON.parse(new TextDecoder().decode(pt)); }).catch(function () { return null; });
  }
  function setPath(d, path, v) { var k = path.split('.'); d[k[0]] = d[k[0]] && typeof d[k[0]] === 'object' ? d[k[0]] : {}; d[k[0]][k[1]] = v; }
  /* GD19: a guide's saved answers + the host's live edits. Only edits newer than the page count (page.hostRev = the last
     host edit already built into it). priv = the opened private edits, when the PIN is known. -> { data, changed: [paths] } */
  function mergeHost(data, live, priv) {
    var d = JSON.parse(JSON.stringify(data || {})), base = +d.hostRev || 0, changed = [], c = live && live.content || {};
    HOST_FIELDS.forEach(function (f) { if (c[f] && c[f].rev > base) { setPath(d, f, String(c[f].v)); changed.push(f); } });
    if (priv && live && live.locked && live.locked.rev > base) HOST_PRIVATE.forEach(function (f) { if (typeof priv[f] === 'string') { setPath(d, f, priv[f]); changed.push(f); } });
    return { data: d, changed: changed };
  }
  // Fresh HTML for some sections and the quick facts (open = private parts readable; otherwise PIN boxes stand in)
  function partial(d, ids, open) {
    LOCK = open ? null : [];
    var out = { sections: {}, quick: quickHtml(d) };
    ids.forEach(function (id) { if (BUILD[id]) out.sections[id] = BUILD[id](d); });
    LOCK = null; return out;
  }
  function openBox(html, pin) {
    var m = String(html || '').match(/<script type="application\/json" id="guide-locked">([\s\S]*?)<\/script>/);
    if (!m) return Promise.resolve(null);
    var box = JSON.parse(m[1]), c = cryptoApi();
    return keyFor(pin, unb64(box.salt), box.iter).then(function (key) {
      return c.subtle.decrypt({ name: 'AES-GCM', iv: unb64(box.iv) }, key, unb64(box.ct));
    }).then(function (pt) { return JSON.parse(new TextDecoder().decode(pt)); }, function () { return null; });
  }
  function unlock(html, pin) {
    var d = read(html); if (!d) return Promise.resolve(null);
    return openBox(html, pin).then(function (box) {
      if (!box) return null;
      var sec = box.source || {};
      Object.keys(sec).forEach(function (k) { d[k] = sec[k] && typeof sec[k] === 'object' && !Array.isArray(sec[k]) ? Object.assign({}, d[k] || {}, sec[k]) : sec[k]; });
      d.pin = String(pin).trim(); delete d.locked;
      return d;
    });
  }

  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  // Host text: escaped, plus **bold** and [[placeholder]] (DM1, Dec 16), and links (GD25, Dec 22):
  //   [words](https://…)      a web page, opens in a new tab. Only https addresses become links.
  //   [words](place:din-oak01)  a business in our directory: opens its card in Explore, inside the guide (guide.js)
  function tx(s) { return esc(s).replace(/\[([^\[\]]+)\]\(place:([a-z]{2,4}-[a-z0-9-]{2,24})\)/g, '<a class="gs-pl" href="#local" data-gs-explore="$2">$1</a>')
    .replace(/\[([^\[\]]+)\]\((https:\/\/[^\s()<>"]+)\)/g, '<a href="$2" target="_blank" rel="noopener nofollow">$1</a>').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\[\[(.+?)\]\]/g, '<span class="ph">$1</span>'); }
  // A title may start with its own emoji ("🥣 Bowls provided"): use it as the icon
  var EMO = /^((?:\p{Extended_Pictographic}|\p{Emoji_Presentation})(?:\uFE0F|\u200D(?:\p{Extended_Pictographic}|\p{Emoji_Presentation}))*\uFE0F?)\s*/u;
  function ownIcon(t) { var m = String(t || '').match(EMO); return m ? { e: m[1], t: String(t).slice(m[0].length) } : null; }
  function clean(s) { return String(s == null ? '' : s).replace(/\r/g, '').trim(); }
  function paras(text) { return clean(text).split(/\n\s*\n/).filter(Boolean).map(function (p) { return '<p>' + tx(p).replace(/\n/g, '<br>') + '</p>'; }).join('\n      '); }
  // "Title — details" (also " - " or ": ") per line
  function lines(text) {
    if (Array.isArray(text)) return text;
    return clean(text).split('\n').map(function (l) { return l.trim().replace(/^[-•*]\s+/, '').replace(/\s+[—–-]$/, ''); }).filter(Boolean).map(function (l) {   // a dash with nothing after it is dropped
      var m = l.match(/^(.+?)\s+—\s+(.+)$/) || l.match(/^(.+?)\s+(?:–|-)\s+(.+)$/) || l.match(/^([^:]{2,60}):\s+(.+)$/);   // an em dash wins ("11 PM – 8 AM — …")
      return m ? { title: m[1].trim(), text: m[2].trim() } : { title: l, text: '' };
    });
  }
  // Blocks separated by a blank line: first line is the heading, the rest are bullet points
  function blocks(text) {
    return clean(text).split(/\n\s*\n/).map(function (b) {
      var ls = b.split('\n').map(function (l) { return l.trim().replace(/^[-•*]\s+/, ''); }).filter(Boolean);
      return ls.length ? { title: ls[0], items: lines(ls.slice(1).join('\n')) } : null;
    }).filter(Boolean);
  }
  var ICONS = [[/quiet|noise|night/i, '🌙'], [/smok|vap/i, '🚭'], [/bear|wildlife/i, '🐻'], [/park|car|vehicle|driv/i, '🚗'], [/trash|garbage|recycl/i, '🗑️'],
    [/pet|dog|cat/i, '🐕'], [/party|event|guest|occupan|max/i, '👥'], [/fire|pit/i, '🔥'], [/hot tub|spa/i, '♨️'], [/grill|bbq/i, '🍖'], [/deck|porch|patio/i, '🌅'],
    [/dock|boat|kayak|canoe|lake/i, '🛶'], [/septic|toilet/i, '🚽'], [/speed|mph/i, '🚸'], [/light|dark/i, '💡'], [/firearm|gun|hunt/i, '🚫'], [/water|leash/i, '🦮'],
    [/wifi|wi-fi|internet/i, '📶'], [/key|lock/i, '🗝️'], [/thermo|heat|cool/i, '🌡️'], [/dish|kitchen/i, '🍽️'], [/linen|towel|bed/i, '🛏️'], [/snow|ice|winter/i, '❄️']];
  function icon(t) { for (var i = 0; i < ICONS.length; i++) if (ICONS[i][0].test(t)) return ICONS[i][1]; return '✔️'; }
  function phoneDigits(p) { var d = String(p || '').replace(/[^0-9]/g, ''); return d.length === 10 || d.length === 11 ? d : ''; }
  function ruleCards(items) {
    return '<div class="rules">\n' + items.map(function (r) {
      var o = ownIcon(r.title), t = o ? o.t : r.title;
      return '      <div class="rule"><div class="ic">' + (o ? o.e : icon(r.title + ' ' + r.text)) + '</div><div><b>' + tx(t) + '</b>' + (r.text ? '<span>' + tx(r.text) + '</span>' : '') + '</div></div>';
    }).join('\n') + '\n    </div>';
  }
  function detailBlocks(bs) {
    return bs.map(function (b) {
      return '    <details>\n      <summary>' + esc(b.title) + '</summary>\n      <div class="body"><ul class="tight">\n'
        + b.items.map(function (i) { return '        <li>' + (i.text ? '<b>' + tx(i.title) + ':</b> ' + tx(i.text) : tx(i.title)) + '</li>'; }).join('\n')
        + '\n      </ul></div>\n    </details>';
    }).join('\n');
  }
  function contact(name, sub, phone, label) {
    var d = phoneDigits(phone); if (!d) return '';
    return '<div class="card"><div class="contact-row"><div><b>' + esc(name) + '</b><small>' + esc(sub) + '</small></div><a class="btn" href="tel:' + d + '">' + esc(label || 'Call') + '</a></div></div>';
  }
  function section(id, label, h2, lead, inner) {
    return '<section id="' + id + '" data-section="' + id + '" data-label="' + esc(label) + '">\n  <div class="wrap">\n    <h2>' + esc(h2) + '</h2>\n'
      + (lead ? '    <p class="lead">' + tx(lead) + '</p>\n' : '') + '    ' + inner.trim() + '\n  </div>\n</section>\n';
  }

  function mgr(d) { var m = d.managedBy; return m && clean(m.name) ? { name: clean(m.name).slice(0, 60), phone: phoneDigits(m.phone) ? clean(m.phone).slice(0, 20) : '' } : null; }   // GD50

  var BUILD = {
    welcome: function (d) {
      var w = d.welcome || {}, tags = String(w.tags || '').split(',').map(function (t) { return t.trim(); }).filter(Boolean);
      return section('welcome', 'Welcome', w.title || ('Welcome to ' + d.name), '',
        '<div class="card">\n      ' + (paras(w.text) || '<p>We\'re so glad you\'re here. Everything you need for your stay is in this guide.</p>')
        + (tags.length ? '\n      <div class="tags">' + tags.map(function (t) { return '<span class="tag">' + esc(t) + '</span>'; }).join('') + '</div>' : '') + '\n    </div>'
        + (clean(w.feedback) ? '\n    <div class="callout gold"><b>We\'d love your feedback.</b> ' + esc(w.feedback) + '</div>' : ''));
    },
    arrival: function (d) {
      var a = d.arrival || {}, steps = lines(a.steps), q = d.quick || {}, extra = [];
      if (clean(a.parking)) extra.push({ title: '🚗 Parking', text: a.parking });
      if (clean(q.trash) || clean(a.trash)) extra.push({ title: '🗑️ Trash day' + (q.trash ? ' — ' + q.trash : ''), text: a.trash || 'Bag and latch trash in the outdoor containers. Never leave bags outside; bears find them quickly.' });
      return section('arrival', 'Arrival', 'Arriving at ' + (d.shortName || 'the house'), 'Everything you need for a smooth check-in.',
        lock((steps.length ? '<div class="card">\n      <h3>🗝️ Check-in steps</h3>\n      <ul class="tight">\n' + steps.map(function (s, i) {
          return '        <li><b>' + (i + 1) + '. ' + tx(s.title) + '</b>' + (s.text ? ' — ' + tx(s.text) : '') + '</li>'; }).join('\n') + '\n      </ul>\n    </div>\n    ' : '')
        + (clean(q.wifi) ? '<div class="card">\n      <h3>📶 Wi-Fi</h3>\n      <p><b>Network:</b> ' + esc(q.wifi) + ' &nbsp;·&nbsp; <b>Password:</b> ' + (clean(q.wifiPassword) ? esc(q.wifiPassword) : 'in your check-in message') + '</p>'
          + (clean(a.wifiNotes) ? '\n      <p style="margin-bottom:0">' + tx(a.wifiNotes) + '</p>' : '') + '\n    </div>\n    ' : '')
        + (extra.length ? ruleCards(extra) + '\n    ' : ''), 'arrival')
        + '<div class="callout gold"><b>Access codes aren\'t in this guide.</b> Lock-box, door and gate codes are always sent separately through your booking platform or a direct text. Check your booking messages if you can\'t find them.</div>');
    },
    rules: function (d) {
      var r = d.rules || {}, qh = clean((d.quick || {}).quiet), items = lines(r.items), note = lines(r.important)[0];
      // the times set at the top answer a quiet-hours rule still waiting for them, so the two never disagree
      if (qh && !/added at setup/i.test(qh)) items = items.map(function (i) { return /quiet hours/i.test(i.title) && /added at setup/i.test(i.text) ? { title: i.title, text: qh } : i; });
      return section('rules', 'House rules', 'House rules', r.lead || 'A few simple things that keep the house great for everyone.',
        (items.length ? ruleCards(items) : '<p>Please treat our home like your own.</p>')
        + (note ? '\n    <div class="callout"><b>' + tx(note.title) + '</b>' + (note.text ? ' ' + tx(note.text) : '') + '</div>' : ''));
    },
    house: function (d) {
      var bs = blocks((d.house || {}).details);
      return section('house', 'The house', 'The house', 'Tap any item for details.', bs.length ? detailBlocks(bs) : '<p>Ask us anything about the house.</p>');
    },
    outdoors: function (d) {
      var items = lines((d.outdoors || {}).items);
      return section('outdoors', 'Outdoors', 'Outdoor amenities', (d.outdoors || {}).lead || 'Some features are seasonal.',
        items.map(function (i) { var o = ownIcon(i.title); return '<div class="card"><h3>' + (o ? o.e + ' ' + tx(o.t) : icon(i.title) + ' ' + tx(i.title)) + '</h3>' + (i.text ? '<p>' + tx(i.text) + '</p>' : '') + '</div>'; }).join('\n    '));
    },
    community: function (d) {
      var c = d.community || {}, items = lines(c.rules);
      return section('community', 'Community', 'Community rules', c.lead || 'Thanks for helping us be good neighbors.',
        (items.length ? ruleCards(items) : '') + '\n    ' + lock(contact(c.contactName || 'Community office', c.contactNote || 'Urgent community matters only', c.contactPhone, 'Call'), 'community'));
    },
    lake: function (d) {
      var l = d.lake || {};
      return section('lake', 'Lake access', l.title || 'Lake access', l.lead || '',
        lock((clean(l.directions) ? '<div class="card">\n      <h3>🧭 Getting there</h3>\n      ' + paras(l.directions) + '\n    </div>\n' : '') + detailBlocks(blocks(l.details)) || (clean((d.maps || {}).items) ? '<span hidden></span>' : ''), 'lake'));   // a guide with only a map (GD61) still needs the PIN box
    },
    winter: function (d) {
      var w = d.winter || {};
      return section('winter', 'Roads & winter', 'Roads & winter travel', '',
        '<div class="card">\n      ' + (paras(w.text) || '<p>Mountain winters can change quickly. Snow-capable tires or four-wheel drive are strongly recommended from November through March, and some hill roads are steep.</p>\n      <p>Never park on the road: plows need it clear and cars left there can be towed.</p>')
        + '\n    </div>');   // live roads and cameras: engine/roads.js (GD37)
    },
    pets: function (d) {
      var p = d.pets || {}, items = lines(p.rules);
      return section('pets', 'Pets', p.title || 'Traveling with your pet', p.lead || '',
        (items.length ? ruleCards(items) + '\n    ' : '')
        + '<details>\n      <summary>Nearby veterinarians</summary>\n      <div class="body" id="hub-vets-body"><p>Local vets are listed in the <a href="' + SITE + '/services.html" target="_blank" rel="noopener">Deep Creek services directory</a>.</p></div>\n    </details>');
    },
    checkout: function (d) {
      var items = lines((d.checkout || {}).items);
      if (!items.length) items = [{ title: 'Trash', text: 'All bags in the outdoor containers, latched.' }, { title: 'Dishes', text: 'Load the dishwasher and start it.' }, { title: 'Lock up', text: 'Lock all doors and windows.' }];
      return section('checkout', 'Check-out', 'Check-out checklist', 'Tap each item as you go.',
        '<div class="card">\n      <div class="progress"><i id="bar"></i></div>\n      <small id="count" style="color:var(--muted)"></small>\n      <div class="checklist">\n'
        + items.map(function (i) { return '        <label><input type="checkbox"><div><b>' + tx(i.title) + '</b>' + (i.text ? '<br>' + tx(i.text) : '') + '</div></label>'; }).join('\n')
        + '\n      </div>\n    </div>');
    },
    picks: function (d) {
      var items = lines((d.picks || {}).items);   // "First morning — Bear Creek Coffee — get the cinnamon roll"
      return section('picks', 'Our picks', 'Our personal picks', (d.picks || {}).lead || 'The places we send our own family and friends.',
        '<div class="picks">\n' + items.map(function (i) {
          var m = i.text.match(/^(.+?)\s+(?:—|–|-)\s+(.+)$/), place = m ? m[1] : i.text, why = m ? m[2] : '', o = ownIcon(i.title), k = o ? o.t : i.title;
          return '      <div class="pick"><div class="e">' + (o ? o.e : icon(i.title + ' ' + place)) + '</div><div><div class="k">' + tx(k) + '</div><b>' + tx(place) + '</b>' + (why ? '<span>' + tx(why) + '</span>' : '') + '</div></div>';
        }).join('\n') + '\n    </div>');
    },
    help: function (d) {
      var h = d.host || {}, ph = phoneDigits(h.phone);
      return section('help', 'Help', 'Help & emergencies', '',
        '<div class="callout"><b>Emergency? Call 911.</b></div>\n    '
        + '<div class="card"><p><b>Questions about the house?</b> ' + (mgr(d) ? 'Contact ' + esc(mgr(d).name) + (phoneDigits(mgr(d).phone) ? ' at <a href="tel:' + phoneDigits(mgr(d).phone) + '">' + esc(mgr(d).phone) + '</a>' : '') + ', who manages this home.' : 'Message your hosts in the app you booked with.') + '</p></div>\n    '
        + '<details>\n      <summary>Hospital &amp; urgent care</summary>\n      <div class="body" id="hub-medical-body"><p><b>Garrett Regional Medical Center</b> (24 hrs), 251 N 4th St, Oakland</p></div>\n    </details>\n    '
        + '<details>\n      <summary>Pharmacies &amp; groceries</summary>\n      <div class="body" id="hub-grocery-body"><p>Pharmacies and grocery stores are in Oakland and McHenry.</p></div>\n    </details>');
    }
  };

  // ~1 km precision: enough for drive times, not enough to point at one house (security review S1).
  function roundLoc(l) { var o = { lat: Math.round(+l.lat * 100) / 100, lng: Math.round(+l.lng * 100) / 100 }; if (l.town) o.town = String(l.town).replace(/[<>"]/g, '').slice(0, 40); return o; }   // town is public (DM1)

  function warnings(d) {
    var w = [], txt = JSON.stringify(d);
    if (CODE_RE.test(txt.replace(/\\n/g, ' '))) w.push('Something that looks like a door, gate or lock-box code was found. Codes must never go in a guide; remove it.');
    if (!d.location || d.location.lat == null) w.push('No map location for the rental: drive times won\'t show.');
    var pin = clean(d.pin);
    if (pin && !PIN_RE.test(pin)) w.push('The house PIN must be 8–12 letters or numbers (no spaces or symbols). Shorter PINs can be guessed.');
    if (clean((d.quick || {}).wifiPassword) && !pin) w.push('The Wi-Fi password will be visible to anyone with the guide\'s link. Set a house PIN to protect it.');
    return w;
  }

  // ── Engine from the free feed (2026-12-15) ──
  // Guides load engine/guide.css, guide.js and lock.js from the public data feed on jsDelivr, so engine updates reach every
  // guide in ~10 minutes with no Netlify deploy (0 credits). If the feed can't be reached, the copy deployed next to the
  // guide (engine/…) is used. ?v= changes every 10 minutes so phones don't keep an old engine for days.
  // migrateEngine(html) rewrites a guide built before this to the same loader.
  var ENGINE_FEED = 'https://cdn.jsdelivr.net/gh/chuckschardong/dcl-events-feed@main/';
  function engineHead(){
    return '<script>var GS_FEED=' + JSON.stringify(ENGINE_FEED) + ',GS_V="?v="+Math.floor(Date.now()/6e5);'
      + 'document.write(\'<link rel="stylesheet" id="gsCss" href="\'+GS_FEED+\'engine/guide.css\'+GS_V+\'">\');'
      + '(function(c){if(c)c.onerror=function(){c.onerror=null;c.href="engine/guide.css";};})(document.getElementById("gsCss"));</script>\n'
      + '<noscript><link rel="stylesheet" href="engine/guide.css"></noscript>\n';
  }
  function engineTail(locked){
    return '<script>(function(){var n=' + JSON.stringify('lock.js')   /* always (GD19): it also loads the host's live edits */ + ',s=document.createElement("script");'
      + 's.src=(window.GS_FEED?GS_FEED+"engine/"+n+GS_V:"engine/"+n);'
      + 's.onerror=function(){var t=document.createElement("script");t.src="engine/"+n;document.body.appendChild(t);};'
      + 'document.body.appendChild(s);})();</script>\n';
  }
  function migrateEngine(html){
    var locked = /<script src="engine\/lock\.js"/.test(html);
    return html.replace(/<link rel="stylesheet" href="engine\/guide\.css">\n?/, engineHead())
      .replace(/<script src="engine\/lock\.js" data-next="engine\/guide\.js"><\/script>\n?|<script src="engine\/guide\.js"><\/script>\n?/, engineTail(locked));
  }

  function quickHtml(d) {
    var q = d.quick || {}, quick = [];
    var wifiQc = '';
    if (clean(q.wifi)) quick.push(wifiQc = '<div class="qc"><div class="lbl">Wi-Fi</div><div class="val">' + esc(q.wifi) + '</div>' + (clean(q.wifiPassword) ? '<button type="button" data-copy="' + esc(q.wifiPassword) + '">Copy password</button>' : '') + '</div>');
    if (wifiQc && LOCK) quick[quick.length - 1] = lock(wifiQc, 'wifi');
    if (clean(q.checkout)) quick.push('<div class="qc"><div class="lbl">Check-out</div><div class="val">' + esc(q.checkout) + '</div></div>');
    if (clean(q.quiet)) quick.push('<div class="qc"><div class="lbl">Quiet hours</div><div class="val">' + esc(q.quiet) + '</div></div>');
    if (clean(q.trash)) quick.push('<div class="qc"><div class="lbl">Trash day</div><div class="val">' + esc(q.trash) + '</div></div>');
    return quick;
  }

  function build(d) {
    d = JSON.parse(JSON.stringify(d || {}));
    var w = warnings(d);
    if (/code/i.test(w.join(' ')) && CODE_RE.test(JSON.stringify(d).replace(/\\n/g, ' '))) return { html: '', warnings: w, blocked: true };
    if (clean(d.pin) && !PIN_RE.test(clean(d.pin))) return { html: '', warnings: w, blocked: true };
    LOCK = clean(d.pin) ? [] : null;
    var secs = (d.sections && d.sections.length ? d.sections : ['welcome', 'arrival', 'rules', 'house', 'checkout', 'local', 'help']).filter(function (s) { return ORDER.indexOf(s) !== -1; });
    if (secs.indexOf('local') === -1) secs.push('local');
    if (secs.indexOf('help') === -1) secs.push('help');
    var quick = quickHtml(d);

    var mainHtml = ORDER.filter(function (id) { return secs.indexOf(id) !== -1 || SYSTEM[id]; }).map(function (id) {
      if (SYSTEM[id]) return '<div data-system="' + id + '"></div>\n';
      return '<!-- ============ ' + id + ' ============ -->\n' + BUILD[id](d);
    }).join('\n');

    var cfg = { theme: d.theme || 'lakeside', plan: d.plan || 'guide', insights: !!d.insights, concierge: !!d.concierge,
      hub: SITE + '/data/listings.json', rental: d.location && d.location.lat != null ? roundLoc(d.location) : null,
      sections: secs, showConfigurator: !!d.sample };
    if (d.sample) cfg.sample = true;
    // A46 (Dec 16): "book again" links for the last-day card; each guest sees only their platform's
    var bk = d.booking || {}, bko = {};
    if (/^https:\/\/([a-z0-9-]+\.)?airbnb\.[a-z.]+\//i.test(bk.airbnb || '')) bko.airbnb = String(bk.airbnb).replace(/[<>"\s]/g, '').slice(0, 300);
    if (/^https:\/\/([a-z0-9-]+\.)?vrbo\.com\//i.test(bk.vrbo || '')) bko.vrbo = String(bk.vrbo).replace(/[<>"\s]/g, '').slice(0, 300);
    if (/^https:\/\//i.test(bk.direct || '')) bko.direct = String(bk.direct).replace(/[<>"\s]/g, '').slice(0, 300);
    if (Object.keys(bko).length) cfg.booking = bko;
    // GD2 (Dec 16): road miles x10 from the rounded house point to each place, measured by hub-admin at build
    if (d.roads && d.roads.mi && cfg.rental) cfg.roads = { at: String(d.roads.at || '').slice(0, 10), mi: d.roads.mi };   // DM1: the sales sample is built by the wizard too (Customize panel on)
    if (cfg.rental && d.location && d.location.town) cfg.rental.town = String(d.location.town).replace(/[<>"]/g, '').slice(0, 40);
    if (d.tripPlans && d.tripPlans.length) cfg.tripPlans = d.tripPlans;
    if (d.eventPicks && d.eventPicks.length) cfg.eventPicks = d.eventPicks;
    if (d.hideEventTypes) cfg.hideEventTypes = d.hideEventTypes;
    // Signature look (one-time add-on; included in Open). One-time guides keep the season they were first built in;
    // Live and Premier guides change with the seasons on their own.
    if (mgr(d)) cfg.managedBy = mgr(d);
    if (d.custom) { cfg.custom = true; if (d.homeLook) cfg.homeLook = d.homeLook; }   // Your Home look (GD40, GD41): homeLook = engine/look-<id>.js
    if (d.signature || d.custom || cfg.plan === 'open') {
      cfg.signature = !!d.signature;
      if (d.sample) delete d.sigSeason;   // the sales sample follows the seasons
      else d.sigSeason = d.sigSeason || ['winter','winter','spring','spring','spring','summer','summer','summer','fall','fall','fall','winter'][new Date().getMonth()];
      if (d.sigSeason) cfg.sigSeason = d.sigSeason;
      var est = clean(d.crestEst) ? String(d.crestEst).replace(/[^0-9A-Za-z .'-]/g, '').slice(0, 12) : '';
      var place = clean(d.crestPlace) ? String(d.crestPlace).replace(/[<>"]/g, '').slice(0, 28) : '';
      if (est || place) cfg.crest = { est: est || undefined, place: place || undefined };
    }
    d.builtAt = new Date().toISOString();
    // Security review S1 (2026-12-02): the saved answers are readable by anyone with the guide's link,
    // so the street address is left out and the map point is rounded (see roundLoc).
    var pub = JSON.parse(JSON.stringify(d)); delete pub.address; if (pub.location) pub.location = roundLoc(pub.location);
    var secret = null;
    delete pub.pin; if (!LOCK && pub.maps) { delete pub.maps; w.push('This guide has no house PIN, so its Getting there maps were left out. A map shows where the house is.'); }   // a route starts at the front door: without a PIN it stays out of the page (GD61)
    if (LOCK) {   // GS7: the private answers go inside the lock, not in the readable copy
      var take = function (sec, keys) { var o = {}; keys.forEach(function (k) { if (pub[sec] && pub[sec][k] != null) { o[k] = pub[sec][k]; delete pub[sec][k]; } }); if (Object.keys(o).length) secret[sec] = o; };
      secret = {};
      take('quick', ['wifi', 'wifiPassword']); take('host', ['phone']); take('arrival', ['steps', 'wifiNotes', 'parking', 'trash']);
      take('community', ['contactName', 'contactPhone']); take('lake', ['directions', 'details']); take('cams', ['own']); take('maps', ['items']);
      if (d.address) secret.address = d.address;   // the street address can live inside the lock (Dec 16)
      if (d.location && d.location.lat != null) secret.location = d.location;   // and the exact map point
      pub.locked = true;
    }
    var source = JSON.stringify(pub, null, 1).replace(/</g, '\\u003c');

    var html = '<!doctype html>\n<html lang="en">\n<head>\n'
      + '<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n'
      + '<title>' + esc(d.name) + ' – Guest Guide</title>\n'
      + '<meta name="robots" content="noindex, nofollow">\n'
      + '<link rel="preconnect" href="https://fonts.googleapis.com">\n'
      + '<link href="https://fonts.googleapis.com/css2?family=Bitter:wght@600;700&family=Fraunces:opsz,wght@9..144,600;9..144,700&family=Inter:wght@400;500;600;700&family=Josefin+Sans:wght@600;700&family=Righteous&family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">\n'
      + engineHead() + '</head>\n'
      + '<body data-theme="' + esc(cfg.theme) + '">\n\n'
      + '<header class="hero">\n  <div class="wrap">\n    <div class="eyebrow">' + esc(d.eyebrow || ('Guest Guide · ' + (d.area ? d.area + ' · ' : '') + 'Deep Creek Lake')) + '</div>\n'
      + '    <h1>' + esc(d.name) + '</h1>\n    <p>' + esc(d.tagline || 'Welcome! Everything you need for your stay is right here: Wi-Fi, house tips, and our favorite local spots.') + '</p>\n  </div>\n</header>\n\n'
      + (quick.length ? '<div class="wrap">\n  <div class="quick">\n    ' + quick.join('\n    ') + '\n  </div>\n</div>\n\n' : '')
      + '<nav class="chips" aria-label="Guide sections"><div class="wrap" id="navchips"></div></nav>\n\n<main>\n\n' + mainHtml + '\n</main>\n\n'
      + '<!-- Built by hub-admin\'s New Guide wizard. To change this guide, reopen it in the wizard (the answers are saved below). -->\n'
      + '<script type="application/json" id="guide-source">' + source + '</script>\n'
      + (LOCK ? '<script type="application/json" id="guide-locked">__GS_LOCKED__</script>\n' : '')
      + '<script>\nvar GUIDE_CONFIG = ' + JSON.stringify(cfg, null, 2) + ';\n</script>\n'
      + engineTail(!!LOCK) + '</body>\n</html>\n';
    var out = { html: html, warnings: w };
    if (LOCK) out.lock = { blocks: LOCK, source: secret };
    LOCK = null;
    return out;
  }

  function read(html) {
    var m = String(html || '').match(/<script type="application\/json" id="guide-source">([\s\S]*?)<\/script>/);
    if (!m) return null;
    try { return JSON.parse(m[1]); } catch (e) { return null; }
  }

  return { build: build, read: read, seal: seal, unlock: unlock, lines: lines, blocks: blocks, esc: esc, ORDER: ORDER, PIN_RE: PIN_RE, migrateEngine: migrateEngine, ENGINE_FEED: ENGINE_FEED,
    HOST_FIELDS: HOST_FIELDS, HOST_PRIVATE: HOST_PRIVATE, hasCode: function (t) { return CODE_RE.test(String(t || '').replace(/\n/g, ' ')); }, newPin: newPin, sealData: sealData, openData: openData, mergeHost: mergeHost, partial: partial };
});
