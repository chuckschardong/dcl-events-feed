/* Host corner (ROADMAP GD19, 2026-12-21): the host's private screen at #for-hosts.
 *
 *  Needs attention · Edit my guide · Guest link · Listing text · Insights · Support
 *
 * Hosts sign in with a private link we make in hub-admin (…guide.html#host=KEY). lock.js takes the key out of the
 * address bar and remembers it in that browser. Every read and write goes through the checked database functions in
 * tools/supabase/host_corner.sql. Edits go live right away, and every one is logged for DCL to review.
 * Wi-Fi, check-in steps and other private details are encrypted here with the house PIN before they are sent.
 * The sales sample runs the same screen as a demo: changes stay in that browser tab and nothing is sent.
 */
window.HostCorner = (function () {
  'use strict';
  var F = [   // path, section it belongs to, label, rows (0 = one line), hint
    ['welcome.title', 'welcome', 'Welcome heading', 0],
    ['welcome.text', 'welcome', 'Welcome message', 6, 'Blank line = new paragraph.'],
    ['quick.checkout', '', 'Check-out time', 0], ['quick.quiet', '', 'Quiet hours', 0], ['quick.trash', '', 'Trash day', 0],
    ['picks.lead', 'picks', 'Your picks: intro', 2], ['picks.items', 'picks', 'Your picks', 7, 'One per line: Label - Place - why you like it'],
    ['rules.items', 'rules', 'House rules', 7, 'One per line: Title - details'], ['rules.important', 'rules', 'Important warning', 2],
    ['house.details', 'house', 'How the house works', 10, 'Topics separated by a blank line. First line of each is its heading, then Item - details.'],
    ['outdoors.lead', 'outdoors', 'Hot tub and outdoors: intro', 2], ['outdoors.items', 'outdoors', 'Hot tub and outdoors', 6, 'One per line: Title - details'],
    ['community.lead', 'community', 'Community: intro', 2], ['community.rules', 'community', 'Community rules', 5, 'One per line: Title - details'],
    ['lake.lead', 'lake', 'Lake access: intro', 2], ['winter.text', 'winter', 'Winter notes', 5], ['pets.rules', 'pets', 'Pet rules', 5, 'One per line: Title - details'],
    ['checkout.items', 'checkout', 'Check-out list', 6, 'One per line: Title - details']
  ];
  var P = [
    ['quick.wifi', '', 'Wi-Fi network', 0], ['quick.wifiPassword', '', 'Wi-Fi password', 0], ['arrival.steps', 'arrival', 'Check-in steps', 6, 'One per line: Title - details. Never door or lock-box codes.'],
    ['arrival.wifiNotes', 'arrival', 'Wi-Fi notes', 2], ['arrival.parking', 'arrival', 'Parking', 3], ['arrival.trash', 'arrival', 'Trash details', 3],
    ['community.contactName', 'community', 'Community contact', 0], ['community.contactPhone', 'community', 'Community phone', 0],
    ['lake.directions', 'lake', 'Lake directions', 4], ['lake.details', 'lake', 'Lake details', 6]
  ];
  var KIND = { problem: 'Something is wrong', idea: 'Idea', change: 'Change request', plan: 'Guest trip plan', attention: 'From DCL' };
  var ERR = {
    signin: 'This private link no longer works. Ask us for a new one.', conflict: 'Your guide was changed somewhere else since you opened this screen. Reload the page, then make your change again.',
    readonly: 'Editing is off for this guide. Send us a change request under Support.', code: 'This looks like it has a door, gate or lock-box code. Codes never go in the guide: send them in your Airbnb or Vrbo messages.',
    toomany: 'That\'s a lot of changes in one day. Please try again tomorrow, or message us under Support.', toolong: 'That text is too long, or something is blank. Please check it and try again.'
  };
  // Typing that isn't saved yet. Kept in this page's memory while the host looks around the guide (never stored: it can hold Wi-Fi details)
  var draft = {}, opened = false;
  var X = null, S = null, tab = 'todo', box = null;   // X = what guide.js hands over, S = the host's data
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function when(iso) { var d = new Date(iso); return isNaN(d) ? '' : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ', ' + d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }); }
  function at(d, p) { var k = p.split('.'), v = d && d[k[0]] && d[k[0]][k[1]]; return typeof v === 'string' ? v : ''; }
  function label(f) { if (f === 'private') return 'Private details (locked)'; var m = F.concat(P).filter(function (x) { return x[0] === f; })[0]; return m ? m[2] : f; }

  function call(fn, args) {
    var A = window.GS_HOST_API; if (!A) return Promise.reject(new Error('offline'));
    args.p_guide = X.guide; args.p_key = X.key;
    return fetch(A.url + fn, { method: 'POST', headers: { apikey: A.key, 'Content-Type': 'application/json' }, body: JSON.stringify(args) }).then(function (r) {
      return r.json().catch(function () { return null; }).then(function (j) { if (!r.ok) throw new Error(j && j.message || 'offline'); return j; });
    });
  }
  function why(e) { return ERR[e && e.message] || 'Couldn\'t reach the server. Your text is still here: check your connection and try again.'; }

  // ── the sample's stand-in for the server: same answers, kept in this tab only ──
  function demoLoad() {
    var live = null, st = null;
    try { live = JSON.parse(sessionStorage.getItem('gs-demo-live') || 'null'); st = JSON.parse(sessionStorage.getItem('gs-demo-host') || 'null'); } catch (e) {}
    var now = Date.now(), ago = function (h) { return new Date(now - h * 36e5).toISOString(); };
    st = st || { edits: [], tickets: [
      { id: 2, kind: 'attention', subject: 'Phone number in your welcome message', status: 'host', at: ago(20), updated: ago(20), messages: [{ who: 'dcl', body: 'Your new welcome message includes a phone number. Airbnb asks hosts to keep contact inside the app. Could you take it out? The rest reads great.', at: ago(20) }] },
      { id: 1, kind: 'idea', subject: 'Show where to rent kayaks', status: 'done', at: ago(200), updated: ago(150), messages: [{ who: 'host', body: 'Guests keep asking about kayaks.', at: ago(200) }, { who: 'dcl', body: 'Good idea. Kayak rentals now show under Explore, closest first.', at: ago(150) }] }] };
    return { demo: true, canEdit: X.premier(), rev: live && live.rev || 0, edits: st.edits, tickets: st.tickets };
  }
  function demoKeep() { try { sessionStorage.setItem('gs-demo-host', JSON.stringify({ edits: S.edits, tickets: S.tickets })); } catch (e) {} }
  function demo(fn, a) {
    var now = new Date().toISOString(), t;
    if (fn === 'host_save') {
      var live = window.GS_LIVE && window.GS_LIVE.live || { rev: 0, content: {} }, c = Object.assign({}, live.content), r = live.rev + 1;
      Object.keys(a.p_changes).forEach(function (f) { c[f] = { v: a.p_changes[f], rev: r }; S.edits.unshift({ at: now, field: f, by: 'host', status: 'new' }); });
      live = { rev: r, content: c, locked: a.p_locked ? { box: a.p_locked, rev: r } : live.locked };
      if (a.p_locked) S.edits.unshift({ at: now, field: 'private', by: 'host', status: 'new' });
      if (window.GS_LIVE) window.GS_LIVE.live = live;
      try { sessionStorage.setItem('gs-demo-live', JSON.stringify(live)); } catch (e) {}
      demoKeep(); return Promise.resolve({ rev: r, flags: [] });
    }
    if (fn === 'host_ticket') { t = { id: 100 + S.tickets.length, kind: a.p_kind, subject: a.p_subject, status: 'dcl', at: now, updated: now, messages: [{ who: 'host', body: a.p_body, at: now }] }; return Promise.resolve(t); }
    t = S.tickets.filter(function (x) { return x.id === a.p_ticket; })[0]; t = Object.assign({}, t, { status: a.p_done ? 'done' : 'dcl', updated: now, messages: t.messages.concat(a.p_body ? [{ who: 'host', body: a.p_body, at: now }] : []) });
    return Promise.resolve(t);
  }
  function send(fn, a) { return S.demo ? demo(fn, a) : call(fn, a); }

  // ── screens ──
  function todo() { return S.tickets.filter(function (t) { return t.status === 'host'; }); }
  function shell() {
    var n = todo().length, tabs = [['todo', 'Needs attention' + (n ? ' <i>' + n + '</i>' : '')], ['edit', 'Edit my guide'], ['link', 'Guest link & printing'], ['text', 'Listing text'], ['stats', 'Insights'], ['help', 'Support']];
    return '<div class="hc-top"><div><h1 class="gs-h1">Host corner</h1><p class="gs-hp">' + (S.demo ? '<b>Demo.</b> Try anything: changes stay in this browser tab and nobody else sees them.' : 'Private to you. Changes you make here go live right away.') + '</p></div>'
      + (S.demo ? '' : '<button type="button" class="gs-btn2" data-hc="out">Sign out</button>') + '</div>'
      + '<div class="hc-tabs" role="tablist">' + tabs.map(function (t) { return '<button type="button" role="tab" id="hc-t-' + t[0] + '" aria-controls="hc-p-' + t[0] + '" data-hc-tab="' + t[0] + '" aria-selected="' + (t[0] === tab) + '">' + t[1] + '</button>'; }).join('') + '</div>'
      + tabs.map(function (t) { return '<div class="hc-pane" role="tabpanel" id="hc-p-' + t[0] + '" aria-labelledby="hc-t-' + t[0] + '"' + (t[0] === tab ? '' : ' hidden') + '></div>'; }).join('');
  }
  function pane(id) { return document.getElementById('hc-p-' + id); }
  function ticket(t) {
    return '<details class="gs-card hc-tk" data-id="' + (+t.id) + '"' + (t.status === 'host' ? ' open' : '') + '><summary><span class="hc-k ' + esc(t.kind) + '">' + esc(KIND[t.kind] || t.kind) + '</span><b>' + esc(t.subject) + '</b><small>'
      + (t.status === 'done' ? 'Done' : t.status === 'host' ? 'Your turn' : 'With DCL') + ' · ' + esc(when(t.updated)) + '</small></summary>'
      + '<div class="hc-ms">' + t.messages.map(function (m) { return '<div class="hc-m ' + (m.who === 'host' ? 'me' : '') + '"><small>' + (m.who === 'host' ? 'You' : 'DCL') + ' · ' + esc(when(m.at)) + '</small><p>' + esc(m.body).replace(/\n/g, '<br>') + '</p></div>'; }).join('') + '</div>'
      + '<label class="hc-l">Reply<textarea rows="2" maxlength="4000"></textarea></label><div class="hc-acts"><button type="button" class="gs-btn" data-hc="reply">Send reply</button>'
      + (t.status !== 'done' ? '<button type="button" class="gs-btn2" data-hc="done">Mark as done</button>' : '') + '<span class="hc-msg" role="status"></span></div></details>';
  }
  function drawTodo() {
    var l = todo();
    pane('todo').innerHTML = (l.length ? l.map(ticket).join('') : '<div class="gs-card hc-pad"><b>All clear.</b><p class="gs-hp">Nothing needs you right now. If we spot something in your guide, it shows up here.</p></div>')
      + '<div class="gs-card hc-pad"><b>Tip: check your posted emergency sheet</b><p class="gs-hp">You may already have one up for your rental license. Make sure it shows the house address, because guests need it when they call 911 and cell service or Wi-Fi can drop. If it doesn\'t, or you don\'t have one, print our card.</p><button type="button" class="gs-btn2" data-hc-tab="link">Print the card</button></div>'
      + '<h2 class="gs-h2">Recent changes</h2><div class="gs-card hc-pad">' + (S.edits.length ? '<ul class="hc-log">' + S.edits.slice(0, 12).map(function (e) {
        return '<li><b>' + esc(label(e.field)) + '</b> <small>' + esc(when(e.at)) + ' · ' + (e.by === 'host' ? 'you' : 'put back by DCL') + (e.status === 'undone' ? ' · undone' : '') + '</small></li>'; }).join('') + '</ul>' : '<p class="gs-hp">No changes yet.</p>') + '</div>';
  }
  // ── Text tools (GD25, Dec 22): what a host can type, buttons that type it for them, and a preview ──
  // Same format as tx() and lines() in build-guide.js; change them together.
  function legend() {
    var hide = false; try { hide = localStorage.getItem('gs-hc-legend') === 'closed'; } catch (e) {}
    var row = function (w, t, r) { return '<tr><th scope="row">' + w + '</th><td><code>' + t + '</code></td><td>' + r + '</td></tr>'; };
    return '<details class="gs-card hc-leg"' + (hide ? '' : ' open') + '><summary>How to format your text</summary><div class="hc-legb">'
      + '<p class="gs-hp">The buttons above each box do this for you. Select some words first, then tap a button. <b>Preview</b> shows how it will look before you save.</p>'
      + '<table><thead><tr><th scope="col">To do this</th><th scope="col">Type this</th><th scope="col">Guests see</th></tr></thead><tbody>'
      + row('Bold', '**quiet hours**', '<b>quiet hours</b>')
      + row('Link a local business', '[Firewater](place:din-oak01)', '<u>Firewater</u>, which opens its card in your guide. Use the <b>Place</b> button: it finds the business and fills this in.')
      + row('Link a web page', '[trail map](https://dnr.maryland.gov)', '<u>trail map</u>, which opens in a new tab. The address must start with https://')
      + row('New paragraph', 'Leave a blank line', 'A new paragraph (welcome, winter and direction boxes)')
      + row('List item', 'Trash - Bag it and latch the lid', '<b>Trash</b> with the details beside it. One item per line, with a space on each side of the dash.')
      + row('Your own icon', '🐻 Bears - Keep trash inside', 'Your emoji as the icon. Leave it out and we pick one.')
      + row('One of your picks', 'Rainy day - Simon Pearce - Watch the glassblowers', 'Your label, the place and why. Local places here get hours and directions by themselves, so no link is needed.')
      + row('House topic', 'Topic name, then its items on the lines below', 'A heading guests tap to open. Leave a blank line before the next topic.')
      + '</tbody></table>'
      + '<p class="gs-hp"><b>Please leave out:</b> door, gate and lock-box codes; links or text that send guests somewhere else to book, pay or leave a review. We look over new web links, phone numbers and email addresses as a safety check.</p></div></details>';
  }
  function tools(lab) {
    var b = function (k, t, l) { return '<button type="button" data-tt="' + k + '" aria-label="' + l + ': ' + esc(lab) + '">' + t + '</button>'; };
    return '<div class="hc-tt">' + b('bold', '<b>B</b> Bold', 'Bold') + b('place', '📍 Place', 'Link a local business') + b('link', '🔗 Web link', 'Link a web page') + b('view', '👁 Preview', 'Preview') + '</div><div class="hc-ttx" hidden></div>';
  }
  function put2(ta, a, b, text, s0, s1) {   // replace a…b, then select s0…s1 of the new text
    ta.value = ta.value.slice(0, a) + text + ta.value.slice(b); ta.focus(); ta.setSelectionRange(a + s0, a + s1); typed({ target: ta });
  }
  // Words shown in a link: no brackets, and no " - ", which would split a list item in two
  function words(s) { return String(s).replace(/[\[\]]/g, '').replace(/\s+[—–-]\s+/g, ', ').replace(/\s+/g, ' ').trim(); }
  function tool(btn) {
    var w = btn.closest('.hc-fw'), ta = w.querySelector('textarea'), x = w.querySelector('.hc-ttx'), k = btn.getAttribute('data-tt'), a = ta.selectionStart, b = ta.selectionEnd, sel = ta.value.slice(a, b);
    if (k === 'bold') {
      x.hidden = true; var lead = sel.match(/^\s*/)[0].length, core = sel.trim(); a += lead; b = a + core.length;
      if (/\n/.test(core)) { x.hidden = false; x.innerHTML = '<p class="hc-msg err">Bold works within one line. Select words on a single line.</p>'; return; }
      if (/^\*\*[^*]+\*\*$/.test(core)) return put2(ta, a, b, core.slice(2, -2), 0, core.length - 4);
      if (ta.value.slice(a - 2, a) === '**' && ta.value.slice(b, b + 2) === '**') return put2(ta, a - 2, b + 2, core, 0, core.length);
      var t = core || 'your words'; return put2(ta, a, b, '**' + t + '**', 2, 2 + t.length);
    }
    if (!x.hidden && x.getAttribute('data-k') === k) { x.hidden = true; return; }
    x.hidden = false; x.setAttribute('data-k', k); x._at = [a, b]; x._sel = words(sel);   // selected words stay as the link's words
    if (k === 'link') x.innerHTML = '<label>Words guests see<input type="text" data-lw maxlength="80" value="' + esc(words(sel)) + '"></label><label>Web address<input type="url" inputmode="url" data-lu placeholder="https://" maxlength="400"></label><button type="button" class="gs-btn" data-tt-add>Add link</button><span class="hc-msg" role="status"></span>';
    else if (k === 'place') { x.innerHTML = '<label>Find a business or attraction<input type="search" data-pq autocomplete="off" placeholder="Start typing a name" value="' + (sel.length < 40 ? esc(words(sel)) : '') + '"></label><div class="hc-pl" role="list"></div>'; found(x); }
    else if (k === 'view') { preview(w, x); return; }
    var i = x.querySelector(k === 'link' && sel ? '[data-lu]' : 'input'); i.focus();
  }
  function found(x) {
    var q = x.querySelector('[data-pq]').value.toLowerCase().replace(/['’]/g, '').trim(), all = X.places ? X.places() : [], n = function (p) { return p.name.toLowerCase().replace(/['’]/g, ''); };
    var hit = q.length < 2 ? [] : all.filter(function (p) { return n(p).indexOf(q) !== -1; }).sort(function (a, b) { return (n(a).indexOf(q) === 0 ? 0 : 1) - (n(b).indexOf(q) === 0 ? 0 : 1) || (a.name < b.name ? -1 : 1); }).slice(0, 8);
    x.querySelector('.hc-pl').innerHTML = !all.length ? '<p class="gs-hp">The local directory is still loading. Try again in a moment.</p>' : hit.length ? hit.map(function (p) { return '<button type="button" role="listitem" data-pid="' + esc(p.id) + '" data-pn="' + esc(p.name) + '"><b>' + esc(p.name) + '</b><small>' + esc(p.town) + '</small></button>'; }).join('')
      : '<p class="gs-hp">' + (q.length < 2 ? 'Type at least two letters.' : 'No match in our directory. Tell us under Support and we\'ll add it, or use Web link.') + '</p>';
  }
  function insert(x, text) { var ta = x.closest('.hc-fw').querySelector('textarea'), p = x._at || [ta.value.length, ta.value.length]; x.hidden = true; put2(ta, p[0], p[1], text, text.length, text.length); }
  function addLink(x) {
    var w = words(x.querySelector('[data-lw]').value), u = x.querySelector('[data-lu]').value.trim(), m = x.querySelector('.hc-msg'), say = function (t) { m.className = 'hc-msg err'; m.textContent = t; };
    if (u && !/^[a-z]+:/i.test(u)) u = 'https://' + u; u = u.replace(/^http:/i, 'https:').replace(/\(/g, '%28').replace(/\)/g, '%29');
    if (!w) return say('Type the words guests will see.');
    if (!/^https:\/\/[^\s<>"\/]+\.[^\s<>"]+$/i.test(u)) return say('That doesn\'t look like a web address. Copy it from your browser\'s address bar.');
    insert(x, '[' + w + '](' + u.replace(/^https:/i, 'https:') + ')');
  }
  // The section as guests will see it, with everything typed so far
  function preview(w, x) {
    var ta = w.querySelector('textarea'), f = ta.getAttribute('data-f'), id = f.split('.')[0], d = JSON.parse(JSON.stringify(window.GS_LIVE.data || {}));
    pane('edit').querySelectorAll('[data-f]').forEach(function (i) { var k = i.getAttribute('data-f').split('.'); d[k[0]] = d[k[0]] || {}; d[k[0]][k[1]] = i.value; });
    var html = window.GuideBuilder.partial(d, [id], true).sections[id] || ''; if (!html) { x.innerHTML = '<p class="gs-hp">No preview for this one.</p>'; return; }
    var t = document.createElement('template'); t.innerHTML = html; var s = t.content.querySelector('.wrap');
    s.querySelectorAll('[id]').forEach(function (e) { e.removeAttribute('id'); }); s.querySelectorAll('details').forEach(function (e) { e.open = true; }); s.querySelectorAll('input,button').forEach(function (e) { e.disabled = true; });
    x.innerHTML = '<div class="hc-pvh"><b>Preview</b> <small>Not saved yet</small></div><div class="hc-pv"></div>'; x.lastChild.appendChild(s); if (X.links) X.links(x);
    x.querySelectorAll('.hc-pv a').forEach(function (l) { l.removeAttribute('data-gs-explore'); l.addEventListener('click', function (e) { if (!l.target) e.preventDefault(); }); });
  }
  function field(f, priv) {
    var v = f[0] in draft ? draft[f[0]] : at(window.GS_LIVE && window.GS_LIVE.data, f[0]), a = ' data-f="' + f[0] + '" maxlength="' + (f[3] ? 12000 : 200) + '"' + (priv ? ' data-priv' : '');
    if (!f[3]) return '<label class="hc-l">' + esc(f[2]) + (f[4] ? '<small>' + esc(f[4]) + '</small>' : '') + '<input type="text"' + a + ' value="' + esc(v) + '"></label>';
    var id = 'hcf-' + f[0].replace('.', '-');
    return '<div class="hc-l hc-fw"><label for="' + id + '">' + esc(f[2]) + '</label>' + (f[4] ? '<small>' + esc(f[4]) + '</small>' : '') + tools(f[2]) + '<textarea id="' + id + '" rows="' + f[3] + '"' + a + '>' + esc(v) + '</textarea></div>';
  }
  function drawEdit() {
    var L = window.GS_LIVE, el = pane('edit'), on = X.sections(), has = function (f) { return !f[1] || on.indexOf(f[1]) !== -1; };
    if (!S.canEdit) { el.innerHTML = '<div class="gs-card hc-pad"><b>We make the changes for you</b><p class="gs-hp">Editing your guide yourself comes with Premier. On your plan, send us a change request and we\'ll do it: up to 2 a month with Live, $25 each with Essential.</p><button type="button" class="gs-btn" data-hc="ask">Request a change</button></div>'; return; }
    if (!L || !L.data) { el.innerHTML = '<div class="gs-card hc-pad"><p class="gs-hp">This guide has no saved answers to edit yet. Send us a message under Support and we\'ll set it up.</p></div>'; return; }
    var locked = !!document.getElementById('guide-locked'), stale = L.open && L.live && L.live.locked && L.live.locked.rev > (+L.data.hostRev || 0) && !L.priv;
    var priv = !locked ? '<p class="gs-hp">Your guide has no house PIN, so Wi-Fi and check-in details aren\'t edited here. Ask us to add a PIN.</p>'
      : stale ? '<p class="gs-hp">These were saved with an older house PIN. Send us a message under Support and we\'ll sort it out.</p>'
      : L.open ? '<p class="gs-hp">Locked with your house PIN before they leave this device. We can see that you changed them, not what they say.</p>' + P.filter(has).map(function (f) { return field(f, true); }).join('')
      : '<p class="gs-hp">Unlock your guide with the house PIN on this device to change these.</p><button type="button" class="gs-btn2" data-unlock>Enter the house PIN</button>';
    el.innerHTML = legend() + '<div class="gs-card hc-pad hc-form"><p class="gs-hp">Change what you like and save once. Guests see it the next time they open the guide. Look around the guide any time: <b>Host corner</b> in the menu brings you back. <b>Never enter door, gate or lock-box codes.</b></p>'
      + F.filter(has).map(function (f) { return field(f); }).join('') + '</div><h2 class="gs-h2">Private details</h2><div class="gs-card hc-pad hc-form">' + priv + '</div>'
      + '<div class="hc-save"><button type="button" class="gs-btn" data-hc="save">Save and publish</button><span class="hc-msg" role="status"></span></div>';
    if (unsaved()) el.querySelector('.hc-save .hc-msg').textContent = 'You have changes that aren\'t saved yet.';
  }
  function drawHelp() {
    var l = S.tickets.filter(function (t) { return t.status !== 'host'; });
    pane('help').innerHTML = '<div class="gs-card hc-pad hc-form"><b>Send us a message</b><label class="hc-l">What is it?<select id="hcKind">' + ['problem', 'idea', 'change', 'plan'].map(function (k) { return '<option value="' + k + '">' + KIND[k] + '</option>'; }).join('') + '</select></label>'
      + '<label class="hc-l">Subject<input type="text" id="hcSub" maxlength="140"></label><label class="hc-l">Details<small>Please leave out guest names and contact details.</small><textarea id="hcBody" rows="4" maxlength="4000"></textarea></label>'
      + '<div class="hc-acts"><button type="button" class="gs-btn" data-hc="new">Send</button><span class="hc-msg" role="status"></span></div></div>'
      + '<h2 class="gs-h2">Your messages</h2>' + (l.length ? l.map(ticket).join('') : '<div class="gs-card hc-pad"><p class="gs-hp">None yet.</p></div>');
    ['hcSub', 'hcBody'].forEach(function (i) { if (draft['#' + i]) document.getElementById(i).value = draft['#' + i]; });
  }
  function unsaved() { return Object.keys(draft).some(function (k) { return k.charAt(0) !== '#'; }); }
  function typed(e) {
    if (e.target.hasAttribute && e.target.hasAttribute('data-pq')) return found(e.target.closest('.hc-ttx'));
    var f = e.target.getAttribute && e.target.getAttribute('data-f'), id = e.target.id;
    if (id === 'hcSub' || id === 'hcBody') { draft['#' + id] = e.target.value; return; }
    if (!f) return;
    if (e.target.value === at(window.GS_LIVE.data, f)) delete draft[f]; else draft[f] = e.target.value;
    var m = pane('edit').querySelector('.hc-save .hc-msg'); m.className = 'hc-msg'; m.textContent = unsaved() ? 'You have changes that aren\'t saved yet.' : '';
  }
  window.addEventListener('beforeunload', function (e) { if (unsaved()) { e.preventDefault(); e.returnValue = ''; } });
  function show(id) {
    tab = id;
    box.querySelectorAll('.hc-tabs [data-hc-tab]').forEach(function (b) { b.setAttribute('aria-selected', String(b.getAttribute('data-hc-tab') === id)); });
    box.querySelectorAll('.hc-pane').forEach(function (p) { p.hidden = p.id !== 'hc-p-' + id; });
    var bar = box.querySelector('.hc-tabs'); if (bar && bar.getBoundingClientRect().top < 0) bar.scrollIntoView({ block: 'start' });   // opened from a button further down
  }
  function badge() { var n = todo().length, b = document.getElementById('hc-t-todo'); if (b) b.innerHTML = 'Needs attention' + (n ? ' <i>' + n + '</i>' : ''); }
  function put(t) { S.tickets = [t].concat(S.tickets.filter(function (x) { return x.id !== t.id; })); if (S.demo) demoKeep(); drawTodo(); drawHelp(); badge(); }

  function save(btn) {
    var L = window.GS_LIVE, msg = btn.parentNode.querySelector('.hc-msg'), ch = {}, pr = {}, bad = '';
    pane('edit').querySelectorAll('[data-f]').forEach(function (i) {
      var f = i.getAttribute('data-f'), v = i.value.replace(/\r\n/g, '\n').trim(); if (v === at(L.data, f).trim()) return;
      if (f !== 'community.contactPhone' && f !== 'quick.wifiPassword' && f !== 'quick.wifi' && window.GuideBuilder.hasCode(v)) bad = bad || label(f);
      (i.hasAttribute('data-priv') ? pr : ch)[f] = v;
    });
    var pk = Object.keys(pr), ck = Object.keys(ch), say = function (t, k) { msg.className = 'hc-msg ' + (k || ''); msg.textContent = t; };
    if (bad) return say('"' + bad + '": ' + ERR.code, 'err');
    if (!pk.length && !ck.length) return say('Nothing changed yet.');
    btn.disabled = true; say('Saving…');
    var all = Object.assign({}, L.priv || {}, pr);
    (pk.length ? window.GuideBuilder.sealData(all, L.pin) : Promise.resolve(null)).then(function (sealed) {
      return send('host_save', { p_rev: S.rev, p_changes: ch, p_locked: sealed, p_locked_fields: pk.map(label) });
    }).then(function (r) {
      S.rev = r.rev; if (pk.length) L.priv = all;
      draft = Object.keys(draft).reduce(function (o, k) { if (k.charAt(0) === '#') o[k] = draft[k]; return o; }, {});
      ck.concat(pk).forEach(function (f) { var k = f.split('.'); L.data[k[0]] = L.data[k[0]] || {}; L.data[k[0]][k[1]] = f in ch ? ch[f] : pr[f]; });
      if (!S.demo) { var now = new Date().toISOString(); ck.concat(pk.length ? ['private'] : []).forEach(function (f) { S.edits.unshift({ at: now, field: f, by: 'host', status: 'new' }); }); }
      drawTodo(); btn.disabled = false;
      msg.className = 'hc-msg ok'; msg.innerHTML = 'Live now. <button type="button" class="gs-btn2" data-hc="see">See my guide</button>' + ((r.flags || []).length ? '<small>We\'ll double-check: ' + esc(r.flags.filter(function (x, i, a) { return a.indexOf(x) === i; }).join(', ')) + '.</small>' : '');
    }).catch(function (e) { btn.disabled = false; say(why(e), 'err'); });
  }
  function click(e) {
    var tt = e.target.closest && e.target.closest('[data-tt],[data-tt-add],[data-pid]');
    if (tt) { var x = tt.closest('.hc-ttx'); return tt.hasAttribute('data-tt') ? tool(tt) : tt.hasAttribute('data-pid') ? insert(x, '[' + (x._sel || words(tt.getAttribute('data-pn'))) + '](place:' + tt.getAttribute('data-pid') + ')') : addLink(x); }
    var t = e.target.closest && e.target.closest('[data-hc-tab],[data-hc]'); if (!t) return;
    if (t.hasAttribute('data-hc-tab')) return show(t.getAttribute('data-hc-tab'));
    var a = t.getAttribute('data-hc'), msg = t.parentNode.querySelector('.hc-msg'), fail = function (er) { t.disabled = false; if (msg) { msg.className = 'hc-msg err'; msg.textContent = why(er); } };
    if (a === 'out') { try { localStorage.removeItem('gs-host:' + location.pathname); } catch (x) {} window.GS_HOST_KEY = ''; location.reload(); }
    else if (a === 'save') save(t);
    else if (a === 'see') { location.hash = 'home'; location.reload(); }
    else if (a === 'ask') { show('help'); document.getElementById('hcKind').value = 'change'; document.getElementById('hcSub').focus(); }
    else if (a === 'new') {
      var s = document.getElementById('hcSub').value.trim(), b = document.getElementById('hcBody').value.trim();
      if (!s || !b) { msg.className = 'hc-msg err'; msg.textContent = 'Please add a subject and a few details.'; return; }
      t.disabled = true; send('host_ticket', { p_kind: document.getElementById('hcKind').value, p_subject: s, p_body: b }).then(function (k) { delete draft['#hcSub']; delete draft['#hcBody']; put(k); var m = pane('help').querySelector('.hc-msg'); m.className = 'hc-msg ok'; m.textContent = 'Sent. We\'ll answer here.'; }).catch(fail);
    } else if (a === 'reply' || a === 'done') {
      var c = t.closest('.hc-tk'), v = c.querySelector('textarea').value.trim(); if (a === 'reply' && !v) { msg.className = 'hc-msg err'; msg.textContent = 'Type your reply first.'; return; }
      t.disabled = true; send('host_reply', { p_ticket: +c.getAttribute('data-id'), p_body: v, p_done: a === 'done' }).then(put).catch(fail);
    }
  }
  function draw() {
    box.innerHTML = shell(); drawTodo(); drawEdit(); drawHelp();
    X.link(pane('link')); X.pack(pane('text')); X.insights(pane('stats'), S.insights, !!S.demo);
    if (!box._hc) { box._hc = true; box.addEventListener('click', click); box.addEventListener('input', typed);
      box.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.matches('[data-lw],[data-lu]')) { e.preventDefault(); addLink(e.target.closest('.hc-ttx')); } });
      box.addEventListener('toggle', function (e) { if (e.target.classList.contains('hc-leg')) try { localStorage.setItem('gs-hc-legend', e.target.open ? 'open' : 'closed'); } catch (x) {} }, true); }
  }
  function start(x) {
    X = x; box = x.box;
    if (!X.key) { S = demoLoad(); return draw(); }
    box.innerHTML = '<p class="gs-hp">Opening your Host corner…</p>';
    call('host_load', {}).then(function (j) { S = j; draw(); if (!opened) { opened = true; if (!todo().length) show('edit'); } }).catch(function (e) {
      if (e.message === 'signin') { try { localStorage.removeItem('gs-host:' + location.pathname); } catch (y) {} window.GS_HOST_KEY = ''; X.key = ''; }
      box.innerHTML = '<div class="gs-card hc-pad"><b>Host corner didn\'t open</b><p class="gs-hp">' + esc(e.message === 'signin' ? ERR.signin : 'Couldn\'t reach the server. Check your connection and reload the page.') + '</p></div>';
    });
  }
  return { start: start, unsaved: unsaved, FIELDS: F, PRIVATE: P };
})();
