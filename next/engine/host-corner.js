/* Host corner (ROADMAP GD19, 2026-12-21): the host's private screen at #for-hosts.
 *
 *  Start · Edit · Share (guest link, print, listing text) · Insights · Help (messages, rental rules)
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
    ['lake.title', 'lake', 'What this page is called', 0, 'Pick what fits your house. Guests see it in the menu and at the top of the page.'], ['lake.lead', 'lake', 'Lake page: intro', 2], ['winter.text', 'winter', 'Winter notes', 5, 'How steep is the road? Is it plowed, and by whom? Do guests need 4WD? Where should they park if they can\'t get up the hill?'],
    ['cams.items', '', 'Webcam links', 4, 'Public webcams only, like one from your HOA. One per line: Name - https://link - page. Pages: Lake, Community, Outdoors, Roads, This week.'], ['pets.rules', 'pets', 'Pet rules', 5, 'One per line: Title - details'],
    ['checkout.items', 'checkout', 'Check-out list', 6, 'One per line: Title - details']
  ];
  var P = [
    ['quick.wifi', '', 'Wi-Fi network', 0], ['quick.wifiPassword', '', 'Wi-Fi password', 0], ['arrival.steps', 'arrival', 'Check-in steps', 6, 'One per line: Title - details. Never door or lock-box codes.'],
    ['arrival.wifiNotes', 'arrival', 'Wi-Fi notes', 2], ['arrival.parking', 'arrival', 'Parking', 3], ['arrival.trash', 'arrival', 'Trash details', 3],
    ['community.contactName', 'community', 'Community contact', 0], ['community.contactPhone', 'community', 'Community phone', 0],
    ['lake.directions', 'lake', 'Lake directions', 4], ['lake.details', 'lake', 'Lake details', 6],
    ['cams.own', '', 'Your own webcam', 3, 'Same format. Only guests with the house PIN see it. Point it at a view, like the lake or the road. Never show the house, doors, hot tub or people. Airbnb bans cameras indoors and asks you to list outdoor ones.']
  ];
  var M = ['maps.items', '', 'Getting there maps'];   // GD61: a small map editor instead of a text box
  var NAMES = ['Community lake access', 'Lake access', 'Lakefront'];   // Chuck, Dec 31: some houses share an HOA access, some have their own
  // Extras a host can switch on (Chuck, Dec 27: off until the host chooses). Live and Premier.
  var SW = [['extras.vote', 'Let guests vote on what to do', 'Adds "Vote with my group" to My list. A guest texts a private link, and friends tap 👍 on the places and events they\'d like. We count votes without names, and everything is deleted after the stay. If you switch this off, no new votes can start. Votes already running finish on their own.']];
  // What a Live host edits (Chuck, Dec 23). Premier edits everything above. We change the rest for Live hosts.
  var BASIC = ['welcome.title', 'welcome.text', 'quick.checkout', 'quick.quiet', 'quick.trash', 'house.details', 'checkout.items', 'lake.title', 'maps.items', 'quick.wifi', 'quick.wifiPassword', 'arrival.wifiNotes'];
  var KIND = { problem: 'Something is wrong', idea: 'Idea', change: 'Change request', plan: 'Guest trip plan', attention: 'From DCL' };
  var ERR = {
    signin: 'This private link no longer works. Ask us for a new one.', conflict: 'Your guide was changed somewhere else since you opened this screen. Reload the page, then make your change again.',
    field: 'We haven\'t switched this box on yet. Your other changes will save if you clear it. Please tell us under Help.',
    readonly: 'Editing is off for this guide. Send us a change request under Help.', code: 'This looks like it has a door, gate or lock-box code. Codes never go in the guide: send them in your Airbnb or Vrbo messages.',
    toomany: 'That\'s a lot of changes in one day. Please try again tomorrow, or message us under Help.', toolong: 'That text is too long, or something is blank. Please check it and try again.'
  };
  // Typing that isn't saved yet. Kept in this page's memory while the host looks around the guide (never stored: it can hold Wi-Fi details)
  var draft = {};
  var X = null, S = null, tab = 'todo', box = null;   // X = what guide.js hands over, S = the host's data
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function when(iso) { var d = new Date(iso); return isNaN(d) ? '' : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ', ' + d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }); }
  function at(d, p) { var k = p.split('.'), v = d && d[k[0]] && d[k[0]][k[1]]; return typeof v === 'string' ? v : ''; }
  function label(f) { if (f === 'private') return 'Private details (locked)'; var m = F.concat(P, [M]).filter(function (x) { return x[0] === f; })[0] || SW.filter(function (x) { return x[0] === f; }).map(function (x) { return [f, '', x[1]]; })[0]; return m ? m[2] : f; }
  function val(i) { return i.type === 'checkbox' ? (i.checked ? 'on' : at(window.GS_LIVE.data, i.getAttribute('data-f')) ? 'off' : '') : i.value; }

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
    return { demo: true, canEdit: X.live(), rev: live && live.rev || 0, edits: st.edits, tickets: st.tickets };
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
  // UX2 (Dec 27): five groups, by what a host comes to do. Every page keeps its own id, so links to one still work.
  var GROUPS = [['start', 'Start', [['todo', '']]], ['edit', 'Edit', [['edit', '']]], ['share', 'Share', [['link', 'Guest link'], ['print', 'Print'], ['text', 'Listing text']]], ['stats', 'Insights', [['stats', '']]], ['help', 'Help', [['help', 'Messages'], ['rules', 'Rental rules']]]];
  function shell() {
    return '<div class="hc-top"><div><h1 class="gs-h1">Host corner</h1><p class="gs-hp">' + (S.demo ? '<b>Demo.</b> Try anything: changes stay in this browser tab and nobody else sees them.' : 'Private to you. Changes you make here go live right away.') + '</p></div>'
      + (S.demo ? '' : '<button type="button" class="gs-btn2" data-hc="out">Sign out</button>') + '</div>'
      + '<div class="tw-tabs hc-groups" role="group" aria-label="Host corner">' + GROUPS.map(function (g) { return '<button type="button" id="hc-g-' + g[0] + '" data-hc-tab="' + g[2][0][0] + '">' + g[1] + '</button>'; }).join('') + '</div>'
      + GROUPS.filter(function (g) { return g[2].length > 1; }).map(function (g) { return '<div class="hc-tabs" data-g="' + g[0] + '" role="group" aria-label="' + g[1] + '" hidden>' + g[2].map(function (t) { return '<button type="button" id="hc-t-' + t[0] + '" data-hc-tab="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>'; }).join('')
      + GROUPS.map(function (g) { return g[2].map(function (t) { return '<div class="hc-pane" role="region" id="hc-p-' + t[0] + '" aria-label="' + (t[1] || g[1]) + '" hidden></div>'; }).join(''); }).join('');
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
    var l = todo(), go = function (t, b, sm) { return '<button type="button" class="gs-card" data-hc-tab="' + t + '"><b>' + b + '</b><small>' + sm + '</small></button>'; };
    pane('todo').innerHTML = (l.length ? '<h2 class="gs-h2">Needs your answer</h2>' + l.map(ticket).join('') : '<div class="gs-card hc-pad"><b>All clear.</b><p class="gs-hp">Nothing needs you right now. If we spot something in your guide, it shows up here.</p></div>')
      + '<h2 class="gs-h2">What would you like to do?</h2><div class="hc-go">' + go('link', 'Send a guest their link', 'With their dates filled in') + go('edit', 'Change something', X.live() ? 'Wi-Fi, house notes, check-out' : 'Tell us and we\'ll do it') + go('stats', 'See how guests use it', 'Places they save and call') + go('help', 'Ask us', 'Problems, ideas, changes') + '</div>'
      + '<h2 class="gs-h2">Recent changes</h2><div class="gs-card hc-pad">' + (S.edits.length ? '<ul class="hc-log">' + S.edits.slice(0, 8).map(function (e) {
        return '<li><b>' + esc(label(e.field)) + '</b> <small>' + esc(when(e.at)) + ' · ' + (e.by === 'host' ? 'you' : 'put back by DCL') + (e.status === 'undone' ? ' · undone' : '') + '</small></li>'; }).join('') + '</ul>' : '<p class="gs-hp">No changes yet.</p>') + '</div>'
      + '<div class="gs-card hc-pad"><b>Tip: check your posted emergency sheet</b><p class="gs-hp">Make sure it shows the house address. Guests need it when they call 911, and cell service or Wi-Fi can drop. No sheet? Print our card.</p><button type="button" class="gs-btn2" data-hc-tab="print">Print the card</button> <button type="button" class="gs-btn2" data-hc-tab="rules">Rental rules</button></div>';
  }
  // ── Rental rules (GD36, Dec 22): the state and county rules as a checklist. Read from the sources below on RULES_AT;
  // read them again before changing a line or the date. Ticks stay in this browser and are never sent.
  var RULES_AT = 'December 22, 2026';
  var RSRC = {
    law: ['State law', 'https://mgaleg.maryland.gov/2026RS/chapters_noln/Ch_9_hb1221T.pdf'],
    code: ['County code', 'https://codelibrary.amlegal.com/codes/garrettcounty/latest/garrettco_md/0-0-0-5858'],
    ord: ['County ordinance', 'https://www.garrettcountymd.gov/sites/default/files/tvruordinance.pdf'],
    app: ['License form', 'https://www.garrettcountymd.gov/sites/default/files/2026-12/STR_Application_Adop.%202026_0.pdf'],
    page: ['County rental page', 'https://www.garrettcountymd.gov/community-development/planning-land-management/transient-vacation-rental-units-tvrus']
  };
  var RULES = [
    ['Fire safety', 'Maryland\'s short-term rental fire safety law covers homes rented for fewer than 30 days in a row. It took effect October 1, 2026. The county has its own safety rules too.', [
      ['exits', 'Evacuation diagram posted', 'Put it where guests will see it. Show every exit from the house, and from the building if the home is part of a larger one.', ['law']],
      ['numbers', 'Emergency phone numbers posted', 'A list for police and for fire and rescue, where guests will see it. Adding the house address helps them when they call.', ['law']],
      ['exting', 'Working fire extinguisher', 'The county wants it mounted on a wall in the kitchen area.', ['law', 'code']],
      ['smoke', 'Working smoke alarms', 'The county asks for one in each bedroom, plus one more on each floor.', ['law', 'code']],
      ['linked', 'Smoke alarms connected to each other', 'If your home needs more than one, setting one off has to set off all of them. The State Fire Marshal can approve another way to meet this.', ['law']],
      ['heard', 'Alarms loud enough in every sleeping area', 'Test with the doors closed.', ['law']],
      ['age', 'No smoke alarm past 10 years old', 'Look for the date on the back. Replace any that are over 10 years old, have no date or don\'t work.', ['law']],
      ['co', 'Working carbon monoxide alarms', 'The law asks for these as well as smoke alarms.', ['law']],
      ['egress', 'A way out of every bedroom, and an exit plan', 'Each bedroom needs a proper emergency escape opening, such as a window that is large enough.', ['code', 'app']]
    ]],
    ['County license and house rules', 'For homes licensed by Garrett County as a transient vacation rental unit (TVRU).', [
      ['license', 'License is current', 'It renews every two years. Tell the county if the owner or rental agency changes.', ['ord', 'page']],
      ['person', 'Someone can respond to problems', 'You or an agent must be able to deal with problems at the house, including emergencies.', ['code']],
      ['water', 'Well water tested this year', 'Only if the house has a well. A state-certified sampler and lab do the test.', ['code', 'app']],
      ['tub', 'Hot tub or pool kept by a certified operator', 'Only if you have one. It needs weekly care, with the records kept at the house.', ['code']],
      ['people', 'Guest limit is right everywhere', 'The most allowed is two people per bedroom, plus four. Check your listings and this guide.', ['page', 'app']],
      ['parking', 'One parking space per bedroom', 'Off the street, 9 by 18 feet each. Some townhouse and condo lots have a different count.', ['app']],
      ['trash', 'Bear-proof trash enclosure and weekly pickup', 'At least 192 gallons for 1 to 4 bedrooms, 288 for 5 or 6, and 384 for 7 or 8.', ['page', 'app']],
      ['quiet', 'Guests are told the quiet hours', 'The county\'s standard is 11 PM to 8 AM. Check that this guide and your listings say so.', ['app', 'ord']],
      ['lease', 'Rules included in your rental agreement', 'If you use a written agreement, it should sum up the county\'s limits and conditions.', ['ord']],
      ['tax', 'County room tax reported every month', 'The county page lists it as 8%. Ask your booking sites whether they collect any of it for you.', ['page']]
    ]]
  ];
  var rkey = function () { return 'gs-hc-rules:' + location.pathname; };
  function rdone() { try { return JSON.parse(localStorage.getItem(rkey()) || '{}') || {}; } catch (e) { return S.rd || {}; } }
  function rcount(d) { var a = 0, n = 0; RULES.forEach(function (g) { g[2].forEach(function (x) { a++; if (d[x[0]]) n++; }); }); return n + ' of ' + a + ' checked'; }
  function rgroup(g, d) { return g[2].filter(function (x) { return d[x[0]]; }).length + ' of ' + g[2].length + ' checked'; }
  function drawRules() {
    var d = rdone();
    pane('rules').innerHTML = '<div class="gs-card hc-pad"><h2 class="gs-h2">Rental rules checklist</h2><p class="gs-hp">The main state and Garrett County rules for renting your home, in plain words. Tick what you have done. Your ticks stay in this browser: we don\'t see them, and guests don\'t either.</p>'
      + '<p class="hc-rn"><b id="hcRn" role="status">' + rcount(d) + '</b></p>'
      + '<p class="hc-rnote"><b>This is information, not legal advice.</b> It may not list every rule for your home, and a full checklist doesn\'t mean you passed an inspection. We last read the sources on ' + RULES_AT + '. The county had rental rule changes on its November 17, 2026 agenda, so check with the licensing office before you rely on this: <a href="tel:3013341981">301-334-1981</a>.</p></div>'
      + RULES.map(function (g) {
        return '<details class="gs-card hc-fold hc-rl"><summary><b>' + g[0] + '</b><small data-rn="' + g[0] + '">' + rgroup(g, d) + '</small></summary><div><p class="gs-hp">' + g[1] + '</p>' + g[2].map(function (x) {
          return '<div class="hc-r"><label><input type="checkbox" data-rule="' + x[0] + '"' + (d[x[0]] ? ' checked' : '') + '><span><b>' + x[1] + '</b><small>' + x[2] + '</small></span></label><p>Source: ' + x[3].map(function (k) { return '<a href="' + RSRC[k][1] + '" target="_blank" rel="noopener">' + RSRC[k][0] + '</a>'; }).join(' · ') + '</p></div>'; }).join('') + '</div></details>'; }).join('')
      + '<div class="gs-card hc-pad"><h3>Coming by July 1, 2028</h3><p class="gs-hp">Every Maryland county that allows short-term rentals must have yearly inspections for the state fire safety rules. Homes that pass get paperwork, and the law has booking sites ask hosts for it. <a href="' + RSRC.law[1] + '" target="_blank" rel="noopener">State law</a></p></div>'
      + '<div class="gs-card hc-pad"><h3>Who to ask</h3><p class="gs-hp">County rental licensing: <a href="tel:3013341981">301-334-1981</a><br>County Health Department, for wells, septic and hot tubs: <a href="tel:3013347760">301-334-7760</a></p></div>';
  }
  function rtick(i) {
    var d = rdone(); if (i.checked) d[i.getAttribute('data-rule')] = 1; else delete d[i.getAttribute('data-rule')];
    S.rd = d; try { localStorage.setItem(rkey(), JSON.stringify(d)); } catch (e) {}
    document.getElementById('hcRn').textContent = rcount(d);
    RULES.forEach(function (g) { box.querySelector('[data-rn="' + g[0] + '"]').textContent = rgroup(g, d); });
  }
  // ── Text tools (GD25, Dec 22): what a host can type, buttons that type it for them, and a preview ──
  // Same format as tx() and lines() in build-guide.js; change them together.
  function legend() {
    var hide = true; try { hide = localStorage.getItem('gs-hc-legend') !== 'open'; } catch (e) {}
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
      + (!X.premier() ? '' : row('Webcam', 'Beach cam - https://example.com/cam - Lake', 'A <b>Webcam</b> card at the bottom of that page. YouTube live, ResortCams and picture links show in the guide. Others open in a new tab.')
      + row('One of your picks', 'Rainy day - Simon Pearce - Watch the glassblowers', 'Your label, the place and why. Local places here get hours and directions by themselves, so no link is needed.'))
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
      : '<p class="gs-hp">' + (q.length < 2 ? 'Type at least two letters.' : 'No match in our directory. Tell us under Help and we\'ll add it, or use Web link.') + '</p>';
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
    pane('edit').querySelectorAll('[data-f]').forEach(function (i) { var k = i.getAttribute('data-f').split('.'); d[k[0]] = d[k[0]] || {}; d[k[0]][k[1]] = val(i); });
    if (id === 'cams') {
      var l = window.GSRoads ? window.GSRoads.parse(ta.value) : [], n = ta.value.split('\n').filter(function (y) { return y.trim(); }).length;
      x.innerHTML = '<div class="hc-pvh"><b>Preview</b> <small>Not saved yet</small></div>' + (l.length ? '<ul class="hc-log">' + l.map(function (c) { return '<li><b>' + esc(c.name) + '</b> · <a href="' + esc(c.url) + '" target="_blank" rel="noopener">Test the link ↗</a>' + (c.where ? ' · goes on: ' + esc(c.where) : ' · no page named, so we pick one') + '</li>'; }).join('') + '</ul>' : '')
        + (n > l.length ? '<p class="gs-hp">' + (n - l.length) + ' line' + (n - l.length > 1 ? 's need' : ' needs') + ' a link that starts with https://</p>' : ''); return;
    }
    var html = window.GuideBuilder.partial(d, [id], true).sections[id] || ''; if (!html) { x.innerHTML = '<p class="gs-hp">No preview for this one.</p>'; return; }
    var t = document.createElement('template'); t.innerHTML = html; var s = t.content.querySelector('.wrap');
    s.querySelectorAll('[id]').forEach(function (e) { e.removeAttribute('id'); }); s.querySelectorAll('details').forEach(function (e) { e.open = true; }); s.querySelectorAll('input,button').forEach(function (e) { e.disabled = true; });
    x.innerHTML = '<div class="hc-pvh"><b>Preview</b> <small>Not saved yet</small></div><div class="hc-pv"></div>'; x.lastChild.appendChild(s); if (X.links) X.links(x);
    x.querySelectorAll('.hc-pv a').forEach(function (l) { l.removeAttribute('data-gs-explore'); l.addEventListener('click', function (e) { if (!l.target) e.preventDefault(); }); });
  }
  function field(f, priv) {
    var v = f[0] in draft ? draft[f[0]] : at(window.GS_LIVE && window.GS_LIVE.data, f[0]), a = ' data-f="' + f[0] + '" maxlength="' + (f[3] ? 12000 : 200) + '"' + (priv ? ' data-priv' : '');
    if (f[0] === 'lake.title') {
      v = v || 'Lake access'; var own = NAMES.indexOf(v) === -1;
      return '<div class="hc-l"><label for="hcLake">' + esc(f[2]) + '</label><small>' + esc(f[4]) + '</small><select id="hcLake" data-hc-name>' + NAMES.map(function (n) { return '<option' + (n === v ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '<option value=""' + (own ? ' selected' : '') + '>My own words</option></select>'
        + '<input type="text" aria-label="Your own words" data-f="lake.title" maxlength="40" value="' + esc(v) + '"' + (own ? '' : ' hidden') + '></div>';
    }
    if (!f[3]) return '<label class="hc-l">' + esc(f[2]) + (f[4] ? '<small>' + esc(f[4]) + '</small>' : '') + '<input type="text"' + a + ' value="' + esc(v) + '"></label>';
    var id = 'hcf-' + f[0].replace('.', '-');
    return '<div class="hc-l hc-fw"><label for="' + id + '">' + esc(f[2]) + '</label>' + (f[4] ? '<small>' + esc(f[4]) + '</small>' : '') + tools(f[2]) + '<textarea id="' + id + '" rows="' + f[3] + '"' + a + '>' + esc(v) + '</textarea></div>';
  }
  // The maps save with the other private details, so they are locked with the house PIN before they leave this device
  function mapsFold() {
    var L = window.GS_LIVE, n = 0; try { n = JSON.parse(M[0] in draft ? draft[M[0]] : at(L.data, M[0]) || '[]').length; } catch (e) {}
    return fold('maps', '🗺️ Getting there: your maps', !L.open ? 'Locked with your house PIN' : n ? n + (n === 1 ? ' map' : ' maps') : 'Show guests the way to the lake', !L.open ? '<p class="gs-hp">Unlock your guide with the house PIN on this device to draw a map.</p><button type="button" class="gs-btn2" data-unlock>Enter the house PIN</button>'
      : '<p class="gs-hp">Tap out the way from the house to your lake access. We fill in the minutes and the turn-by-turn steps, and you check them. It works on private roads and paths that map apps don\'t know. Guests need the house PIN to see it. ' + (X.premier() ? 'Premier includes up to 5 maps, for places like overflow parking or a trailhead.' : 'Live includes 1 map. Premier includes up to 5.') + '</p><input type="hidden" data-priv data-f="' + M[0] + '"><div class="hc-maps"></div>');
  }
  function mapsOpen(d) {
    var h = d.querySelector('input[data-f="maps.items"]'), el = d.querySelector('.hc-maps'); if (!h || !el || el._on) return; el._on = true; el.innerHTML = '<p class="gs-hp">Loading the map…</p>';
    X.maps(function (ok) {
      if (!ok) { el._on = false; el.innerHTML = '<p class="gs-hp">The map couldn\'t load. Check your connection, then close this and open it again.</p>'; return; }
      window.GuideMaps.editor(el, { value: h.value, max: X.premier() ? 5 : 1, center: X.center(), leaflet: X.leaflet, way: X.way, sections: X.sections(), hasCode: window.GuideBuilder.hasCode, change: function (v) { h.value = v; typed({ target: h }); } });
    });
  }
  function codeText(f, v) { return f === M[0] && window.GuideMaps ? window.GuideMaps.parse(v).map(function (m) { return [m.n, m.t, m.b].join('\n'); }).join('\n') : v; }
  function switches() {
    if (!S.extras) return '';   // nothing to switch on until Supabase has it
    return '<h2 class="gs-h2">Extras for your guests</h2><div class="gs-card hc-pad hc-rl">' + SW.map(function (f) {
      var v = f[0] in draft ? draft[f[0]] : at(window.GS_LIVE.data, f[0]);
      return '<div class="hc-r"><label><input type="checkbox" data-f="' + f[0] + '"' + (v === 'on' ? ' checked' : '') + '><span><b>' + f[1] + '</b><small>' + f[2] + '</small></span></label></div>'; }).join('') + '</div>';
  }
  // The boxes, in topics that open one at a time. A topic shows what is in it, and whether it has typing that isn't saved.
  var TOPICS = [['Welcome', ['welcome.title', 'welcome.text']], ['Check-out time, quiet hours and trash day', ['quick.checkout', 'quick.quiet', 'quick.trash']], ['Check-out list', ['checkout.items']], ['House rules', ['rules.items', 'rules.important']], ['How the house works', ['house.details']],
    ['Hot tub and outdoors', ['outdoors.lead', 'outdoors.items']], ['Your picks', ['picks.lead', 'picks.items']], ['Community and lake', ['community.lead', 'community.rules', 'lake.title', 'lake.lead']], ['Winter', ['winter.text']], ['Pets', ['pets.rules']], ['Webcams', ['cams.items']]], openT = {};
  function fold(k, title, sub, body) { return '<details class="gs-card hc-fold" data-top="' + esc(k) + '"' + (openT[k] ? ' open' : '') + '><summary><b>' + title + '</b><small>' + esc(sub) + '</small></summary><div class="hc-form">' + body + '</div></details>'; }
  function peek(keys) {   // the first words of what is there now
    var d = window.GS_LIVE.data, t = keys.map(function (k) { return k in draft ? draft[k] : at(d, k); }).filter(Boolean).join(' · ').replace(/\*\*|\[|\]\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
    return t ? (t.length > 60 ? t.slice(0, 58).trim() + '…' : t) : 'Nothing here yet';
  }
  function marks() {   // "not saved" beside a topic that has typing in it
    pane('edit').querySelectorAll('.hc-fold').forEach(function (d) { d.classList.toggle('dirty', [].some.call(d.querySelectorAll('[data-f]'), function (i) { return i.getAttribute('data-f') in draft; })); });
  }
  // What the plan includes when we make the change. Nothing here counts for the host; hub-admin shows Chuck the tally.
  function allowance() {
    var L = X.limits, n = X.premier() ? L.openChanges : X.live() ? L.liveChanges : 0;
    return n ? 'Your plan includes ' + n + ' changes a year made by us, then $' + L.change + ' each. Fixing our mistakes, safety fixes, closures, business hours, events and your first 30 days never count.' : 'Changes are $' + L.change + ' each. Fixing our mistakes never costs you.';
  }
  function drawEdit() {
    var L = window.GS_LIVE, el = pane('edit'), on = X.sections(), all = X.premier(), has = function (f) { return (!f[1] || on.indexOf(f[1]) !== -1) && (all || BASIC.indexOf(f[0]) !== -1) && (f[0] !== 'lake.title' || S.demo || S.extras); };   // the page name needs group_vote.sql too
    if (!S.canEdit || !X.live()) { el.innerHTML = '<div class="gs-card hc-pad"><b>We make the changes for you</b><p class="gs-hp">' + (X.live() ? 'Editing is off for this guide right now. ' : 'Editing your guide yourself comes with Live and Premier. ') + 'Send us a change request and we\'ll do it. ' + allowance() + '</p><button type="button" class="gs-btn" data-hc="ask">Request a change</button></div>'; return; }
    if (!L || !L.data) { el.innerHTML = '<div class="gs-card hc-pad"><p class="gs-hp">This guide has no saved answers to edit yet. Send us a message under Help and we\'ll set it up.</p></div>'; return; }
    var locked = !!document.getElementById('guide-locked'), stale = L.open && L.live && L.live.locked && L.live.locked.rev > (+L.data.hostRev || 0) && !L.priv;
    var priv = !locked ? '<p class="gs-hp">Your guide has no house PIN, so Wi-Fi and check-in details aren\'t edited here. Ask us to add a PIN.</p>'
      : stale ? '<p class="gs-hp">These were saved with an older house PIN. Send us a message under Help and we\'ll sort it out.</p>'
      : L.open ? '<p class="gs-hp">Locked with your house PIN before they leave this device. We can see that you changed them, not what they say.</p>' + P.filter(has).map(function (f) { return field(f, true); }).join('')
      : '<p class="gs-hp">Unlock your guide with the house PIN on this device to change these.</p><button type="button" class="gs-btn2" data-unlock>Enter the house PIN</button>';
    el.innerHTML = (all ? '' : '<div class="gs-card hc-pad"><b>You can change the basics yourself</b><p class="gs-hp">Your welcome, Wi-Fi, house notes and check-out list, as often as you like. For anything else, ask us. ' + allowance() + ' Premier hosts can edit everything.</p><button type="button" class="gs-btn2" data-hc="ask">Request a change</button></div>') + '<p class="gs-hp">Open a topic, change what you like and save once. Guests see it the next time they open the guide. <b>Never enter door, gate or lock-box codes.</b></p>'
      + TOPICS.map(function (t) { var l = F.filter(function (f) { return t[1].indexOf(f[0]) !== -1 && has(f); }); return l.length ? fold(t[0], t[0], peek(l.map(function (f) { return f[0]; })), l.map(function (f) { return field(f); }).join('')) : ''; }).join('')
      + (locked && !stale && has(M) ? mapsFold() : '') + fold('private', '🔒 Wi-Fi, check-in and other private details', L.open ? 'Unlocked on this device' : 'Locked with your house PIN', priv) + switches() + legend()
      + '<div class="hc-save"><button type="button" class="gs-btn" data-hc="save">Save and publish</button><span class="hc-msg" role="status"></span></div>';
    var mh = el.querySelector('input[data-f="maps.items"]'); if (mh) { mh.value = M[0] in draft ? draft[M[0]] : at(L.data, M[0]); var md = mh.closest('details'); md.addEventListener('toggle', function () { if (md.open) mapsOpen(md); }); if (md.open) mapsOpen(md); }
    if (unsaved()) el.querySelector('.hc-save .hc-msg').textContent = 'You have changes that aren\'t saved yet.';
    marks();
  }
  function drawHelp() {
    var l = S.tickets.filter(function (t) { return t.status !== 'host'; });
    pane('help').innerHTML = '<div class="gs-card hc-pad hc-form"><b>Send us a message</b><p class="gs-hp">' + allowance() + (X.premier() ? ' Guest trip plans: up to ' + X.limits.tripPlans + ' a month.' : '') + '</p><label class="hc-l">What is it?<select id="hcKind">' + ['problem', 'idea', 'change'].concat(X.premier() ? ['plan'] : []).map(function (k) { return '<option value="' + k + '">' + KIND[k] + '</option>'; }).join('') + '</select></label>'
      + '<label class="hc-l">Subject<input type="text" id="hcSub" maxlength="140"></label><label class="hc-l">Details<small>Please leave out guest names and contact details.</small><textarea id="hcBody" rows="4" maxlength="4000"></textarea></label>'
      + '<div class="hc-acts"><button type="button" class="gs-btn" data-hc="new">Send</button><span class="hc-msg" role="status"></span></div></div>'
      + '<h2 class="gs-h2">Your messages</h2>' + (l.length ? l.map(ticket).join('') : '<div class="gs-card hc-pad"><p class="gs-hp">None yet.</p></div>');
    ['hcSub', 'hcBody'].forEach(function (i) { if (draft['#' + i]) document.getElementById(i).value = draft['#' + i]; });
  }
  function unsaved() { return Object.keys(draft).some(function (k) { return k.charAt(0) !== '#'; }); }
  function typed(e) {
    if (e.target.hasAttribute && e.target.hasAttribute('data-pq')) return found(e.target.closest('.hc-ttx'));
    if (e.target.hasAttribute && e.target.hasAttribute('data-hc-name')) { var own = e.target.parentNode.querySelector('input'); own.hidden = !!e.target.value; if (e.target.value) own.value = e.target.value; else own.focus(); return typed({ target: own }); }
    var f = e.target.getAttribute && e.target.getAttribute('data-f'), id = e.target.id;
    if (id === 'hcSub' || id === 'hcBody') { draft['#' + id] = e.target.value; return; }
    if (!f) return;
    if (val(e.target) === at(window.GS_LIVE.data, f)) delete draft[f]; else draft[f] = val(e.target);
    var m = pane('edit').querySelector('.hc-save .hc-msg'); m.className = 'hc-msg'; m.textContent = unsaved() ? 'You have changes that aren\'t saved yet.' : ''; marks();
  }
  window.addEventListener('beforeunload', function (e) { if (unsaved()) { e.preventDefault(); e.returnValue = ''; } });
  function show(id) {
    tab = id;
    var g = GROUPS.filter(function (x) { return x[2].some(function (t) { return t[0] === id; }); })[0];
    box.querySelectorAll('.hc-groups button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.id === 'hc-g-' + g[0])); });
    box.querySelectorAll('.hc-tabs[data-g]').forEach(function (t) { t.hidden = t.getAttribute('data-g') !== g[0]; t.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-hc-tab') === id)); }); });
    box.querySelectorAll('.hc-pane').forEach(function (p) { p.hidden = p.id !== 'hc-p-' + id; });
    var bar = box.querySelector('.hc-groups'); if (bar && bar.getBoundingClientRect().top < 0) bar.scrollIntoView({ block: 'start' });   // opened from a button further down
  }
  function badge() { var n = todo().length, b = document.getElementById('hc-g-start'); if (b) b.innerHTML = 'Start' + (n ? ' <i>' + n + '</i>' : ''); }
  function put(t) { S.tickets = [t].concat(S.tickets.filter(function (x) { return x.id !== t.id; })); if (S.demo) demoKeep(); drawTodo(); drawHelp(); badge(); }

  function save(btn) {
    var L = window.GS_LIVE, msg = btn.parentNode.querySelector('.hc-msg'), ch = {}, pr = {}, bad = '';
    pane('edit').querySelectorAll('[data-f]').forEach(function (i) {
      var f = i.getAttribute('data-f'), v = val(i).replace(/\r\n/g, '\n').trim(); if (v === at(L.data, f).trim()) return;
      if (f !== 'community.contactPhone' && f !== 'quick.wifiPassword' && f !== 'quick.wifi' && window.GuideBuilder.hasCode(codeText(f, v))) bad = bad || label(f);
      (i.hasAttribute('data-priv') ? pr : ch)[f] = v;
    });
    var pk = Object.keys(pr), ck = Object.keys(ch), say = function (t, k) { msg.className = 'hc-msg ' + (k || ''); msg.textContent = t; };
    if (bad) { var bf = [].filter.call(pane('edit').querySelectorAll('[data-f]'), function (i) { return label(i.getAttribute('data-f')) === bad; })[0], bd = bf && bf.closest('details'); if (bd) { bd.open = true; bf.focus(); } }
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
      drawTodo(); marks(); btn.disabled = false;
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
    box.innerHTML = shell(); drawTodo(); drawEdit(); drawRules(); drawHelp();
    if (S.extras == null && X.live()) { S.extras = false; X.voting().then(function (ok) { if (ok && (S.extras = true)) drawEdit(); }); }   // typing is kept in draft
    X.link(pane('link'), pane('print')); X.pack(pane('text')); if (!S.demo && !S.nights) S.nights = call('host_open_nights', {}).catch(function () { return null; });   // GD58; not set up yet = none
    X.insights(pane('stats'), S.insights, !!S.demo, S.nights);
    if (!box._hc) { box._hc = true; box.addEventListener('click', click); box.addEventListener('input', typed);
      box.addEventListener('change', function (e) { if (e.target.hasAttribute('data-rule')) rtick(e.target); });
      box.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.matches('[data-lw],[data-lu]')) { e.preventDefault(); addLink(e.target.closest('.hc-ttx')); } });
      box.addEventListener('toggle', function (e) { if (e.target.classList.contains('hc-leg')) try { localStorage.setItem('gs-hc-legend', e.target.open ? 'open' : 'closed'); } catch (x) {} var tp = e.target.getAttribute && e.target.getAttribute('data-top'); if (tp) openT[tp] = e.target.open; }, true); }
    badge(); show(tab);
  }
  function start(x) {
    X = x; box = x.box;
    if (!X.key) { S = demoLoad(); return draw(); }
    box.innerHTML = '<p class="gs-hp">Opening your Host corner…</p>';
    call('host_load', {}).then(function (j) { S = j; draw(); }).catch(function (e) {
      if (e.message === 'signin') { try { localStorage.removeItem('gs-host:' + location.pathname); } catch (y) {} window.GS_HOST_KEY = ''; X.key = ''; }
      box.innerHTML = '<div class="gs-card hc-pad"><b>Host corner didn\'t open</b><p class="gs-hp">' + esc(e.message === 'signin' ? ERR.signin : 'Couldn\'t reach the server. Check your connection and reload the page.') + '</p></div>';
    });
  }
  return { start: start, unsaved: unsaved, FIELDS: F, PRIVATE: P };
})();
