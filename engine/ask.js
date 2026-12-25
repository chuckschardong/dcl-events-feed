/* Ask the Local (ROADMAP GD47): the chat in the guest guide. guide.js loads this when a guest opens it.
 *
 *   AskLocal.emergencyOf(q) -> null | '911' | '988' | 'poison'    checked on the phone before anything is sent
 *   AskLocal.open(X, q)     the chat; q = a question to ask right away, or ''. X = what guide.js hands over (askOpen)
 *
 * The answer comes from the Supabase function "hyper-service" (a name Supabase made up; the code is tools/supabase/ask-local). When it can't answer, for any reason,
 * the guest gets the guide's own search results. The chat is kept in this browser tab only; nothing typed is stored by us.
 */
(function (root, make) { var A = make(); if (typeof module === 'object' && module.exports) module.exports = A; else root.AskLocal = A; })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // ── Emergencies ──
  // Order matters. SURE is checked on the whole question first, so an everyday word can never hide a real emergency
  // ("the campfire is out of control"). Then words that only sound like one come out (fire pit, Firewater, the town of
  // Accident), and NOW looks at what is left. A false alarm costs the guest one tap; a missed one could cost much more, so
  // when in doubt, add the phrase. Text arrives in small letters with accents removed. Tests: tests/ask-core.test.mjs
  var KID = '(child|children|kid|kids|son|daughter|baby|toddler|boy|girl|grandson|granddaughter|\\d+.?year.?old)', LIMB = '(arm|leg|neck|back|hip|wrist|ankle|foot|hand|finger|nose|bone|collarbone|shoulder)', OURS = '(our|my|a|the|his|her|their)';
  var LIFE = /\b(want|wants|wanted|going|ready|trying|try) to (die|kill (my|him|her|them) ?sel(f|ves)|end (my|his|her) life|end it all)\b|\bwant to end it\b(?! (early|by|on|with))|\bkill(ing)? (my|him|her) ?self\b|\bsuicid\w*|\bend(ing)? my life\b|\b(don'?t|do not) want to (live|be alive|be here anymore)\b|\bno (point|reason) (in|to) (living|live)\b|\b(don'?t|do not|can'?t) see (the|a|any) (point|reason) (in|to) (living|live)\b|\bbetter off dead\b|\bwish i (was|were) (dead|never born)\b|\b(hurt|harm|cut)(ing|ting)? myself\b|\bself.?harm\w*|\bquiero morir(me)?\b|\bno quiero (vivir|seguir viviendo)\b|\bmatarme\b|\bquitarme la vida\b/;
  var SURE = new RegExp([
    '\\b(on|catch|catching|caught) fire\\b(?! (pit|place))|\\bcaught\\b[^.?!]{0,25}\\bon fire\\b',
    '\\b(fire|fires|campfire|bonfire|flames|fuego|fogata|fire ?pit)\\b[^.?!]{0,30}\\b(out of control|spread|spreading|got away|getting bigger|fuera de control)\\b',
    '\\b(is|are|it\'?s|started|something|smells like) burning\\b(?! (wood|leaves|trash|a|candles?|incense|allowed|calories|man)\\b)|\\bburning down\\b|\\ben llamas\\b',
    '\\b(smoke|fire|co|carbon monoxide|gas) ?(alarm|detector)s?\\b[^.?!]{0,40}\\b(going off|went off|goes off|sounding|beep\\w*|screaming|ringing)\\b|\\b(co|carbon monoxide) (alarm|detector)s?\\b[^.?!]{0,40}\\b(chirp\\w*|dizzy|sick|headaches?)\\b',
    '\\b(smell|smells|smelled|smelling|smelly|odor|hissing)\\b[^.?!]{0,16}\\b(gas|propane|smoke)\\b|\\b(gas|propane) (leak\\w*|smell|odor)\\b|\\bhuele\\b[^.?!]{0,12}\\b(gas|humo|quemado)\\b|\\bfuga de gas\\b',
    '\\b(car|truck|snowmobile|boat|atv|utv|motorcycle|bike|jet ?ski|ski|sled|bad|terrible) (crash|accident|wreck)\\b|\\ba (bad |big |terrible )?crash\\b|\\b(tuvimos|tuve|hubo|tuvo) un (accidente|choque)\\b|\\baccidente de (coche|carro|auto|trineo)\\b'
  ].join('|'));
  var SAFE = [
    /\bfire ?(pits?|places?|wood|works|water|flies|fly|rings?|side|extinguishers?|departments?|trucks?|stations?|halls?|company|tower|starters?|tables?|roasted|sauce|escape|exits?|bans?|permits?|sticks?|tv)\b/g, /\b(camp|bon|back)fires?\b/g,
    /\b(have|having|make|making|build|building|start|starting|light|lighting)( up)?( a| the| our)?( small| little| nice| gas| wood)* fires?\b(?! (alarm|in the (house|kitchen|bed|living|bath|base)))/g, /\b(by|around|near) the fire\b/g,
    /\bfuegos artificiales\b|\bfogatas?\b|\b(prend\w+|enciend\w+|encender|hac\w+) (el |un |una )?fuego\b/g,
    /\b(where|is there|are there|how many|do you have)\b[^.?!]*\b(detectors?|alarms?|extinguishers?)\b/g, /\b(smoke|fire) (alarm|detector)s?\b[^.?!]*\b(chirp\w*|battery|batteries)\b/g,
    /\bemergency (rooms?|vets?|sheet|card|contacts?|exits?|kit|brake|numbers?)\b/g, /\bpoison (ivy|oak|sumac|control)\b/g, /\bstroke of\b|\b(golf|breast|back) ?strokes?\b/g,
    /\b(can|could|may|might|let|friends?|buddy|cousin)\b[^.?!]{0,30}\bcrash (on|at|with)\b[^.?!]*/g, /\bcrash (on|at) (the |our |a |your )?(couch|sofa|floor|bed)\b/g, /\bpolice (station|department)\b/g,
    new RegExp('\\b(lost|find|missing) ' + OURS + ' ' + KID + "'s\\b", 'g')
  ];
  var NOW = new RegExp([
    '\\bfires?\\b|\\bflames\\b|\\bexplo(ded|sion)\\b|\\bincendio\\b|\\bfuego\\b|\\bse (esta )?quema|\\b(there is|there\'s|filling with|full of|lots of|see|seeing) (gas|smoke)\\b|\\bhay humo\\b|\\bcarbon monoxide\\b|\\bco (alarm|detector)\\b|\\bmonoxido\\b',
    '\\b(not|isn\'?t|stopped|can\'?t|cannot|can not|trouble|hard to|struggling to|difficulty) ?breath(e|ing)\\b|\\bno (puede |puedo |podemos )?respir\\w*|\\bchoking\\b|\\bse (esta )?ahog\\w*|\\bdrown(ed|ing)\\b|\\b(fell|fallen|went) (in|into|through|off) (the |a )?(lake|water|ice|river|creek|hot tub|pool|deck|roof|stairs|ladder|cliff|balcony|dock|porch|lift|chairlift)\\b|\\bfell down (the |some )?(stairs|steps|hill|cliff)\\b',
    '\\bheart attack\\b|\\bchest pains?\\b|\\bchest (hurts|is tight)\\b|\\bstroke\\b|\\bseizures?\\b|\\bunconscious\\b|\\bunresponsive\\b|\\bnot (responding|waking|moving)\\b|\\bpassed out\\b|\\bcollaps\\w+|\\bfaint(ed|ing)?\\b|\\bwon\'?t wake\\b|\\bno pulse\\b|\\banaphyla\\w*|\\ballergic reaction\\b|\\b(throat|tongue|face|lips)\\b[^.?!]{0,8}\\b(swelling|swollen|closing)\\b|\\belectrocut\\w*|\\belectric shock\\b',
    '\\b(duele|dolor)\\b[^.?!]{0,10}\\bpecho\\b|\\binfarto\\b|\\bataque al corazon\\b|\\bdesmay\\w+|\\bno despierta\\b|\\binconsciente\\b|\\bsangrando\\b|\\bherid[oa]\\b|\\bconvulsi\\w+',
    '\\bbleeding\\b(?! hearts?)|\\bbroken? ' + LIMB + '\\b|\\bbroke (his|her|my|their|an?|the) ' + LIMB + '\\b|\\b(badly|seriously|really|got|is|was|am|he\'?s|she\'?s) (hurt|injured|burned)\\b|\\binjur(y|ed)\\b|\\bsnake ?bit(e|ten)\\b|\\bbit(ten)? by a (snake|bear|dog)\\b',
    '\\b(was|had|been( in)?|were in|having) (a|an) (bad |terrible |awful )?accident\\b|\\btree (fell|came down) on\\b|\\bice (broke|cracked)\\b|\\bsmoke (coming|pouring|everywhere|in the|filling)\\b|\\b(in|into) labor\\b|\\bwater (just )?broke\\b|\\bse cayo (al|en el) (lago|agua|rio|hielo)\\b|\\bcrash(ed)? (on|into|at|our|the|my)\\b|\\boverdos\\w*|\\bsobredosis\\b|\\btoo many (pills|gummies|edibles)\\b',
    '\\b(lost|can\'?t find|cannot find|can not find|missing) ' + OURS + ' ' + KID + '\\b|\\b' + KID + ' (is|are|has gone|went|got) (lost|missing|gone)\\b|\\bno encuentr\\w+ a (mi|nuestr[oa]) (hij|nin|beb)\\w+|\\bmi (hij[oa]|nin[oa]) (esta |se )?(perd\\w+)',
    '\\bemergency\\b|\\bemergencia\\b|\\b(call|dial|need|llam\\w+ al?) (911|the (police|cops)|la policia)\\b|\\bambulanc\\w*|\\b(is|are|someone|somebody) (breaking|broke|trying to (get|break)) in\\b|\\b(breaking|broke) into (our|the|my)\\b|\\b(a|the|had a) break.?in\\b|\\bintruders?\\b|\\bburglar\\w*|\\b(has|with) a (gun|knife)\\b|\\bbeing attacked\\b|\\b(he|she|husband|wife|boyfriend|girlfriend|partner|dad|mom|man|someone) (just )?(hit|is hitting|hits|choked|attacked|beat|is hurting|threatened) me\\b'
  ].join('|').replace('(a|the|had a) break.?in', '(a|the|had a) break-?in(?! the)'));
  var ATE = /\b(swallow(ed)?|ate|eaten|drank|ingested|licked|trago|bebio|comio)\b[^.?!]*\b(soap|bleach|detergent|pods?|cleaner|pills?|medicines?|medication|batter(y|ies)|antifreeze|chemicals?|poison|berr(y|ies)|mushrooms?|nicotine|gummies|edibles?|lighter fluid|jabon|cloro|pastillas?|pilas?|medicinas?)\b|\bpoison(ed|ing)\b|\benvenen\w*/;
  function emergencyOf(q) {
    var s = ' ' + String(q || '').toLowerCase().replace(/[‘’`]/g, "'").normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ') + ' ';
    if (LIFE.test(s)) return '988';
    if (SURE.test(s)) return '911';
    SAFE.forEach(function (r) { s = s.replace(r, ' '); });
    return NOW.test(s) ? '911' : ATE.test(s) ? 'poison' : null;
  }

  // ── The chat ──
  var URL_ = 'https://prqwjhvltzlsohkvjqqy.supabase.co/functions/v1/hyper-service', NOTICE = 'AI answers from this guide. Hours can change, so call before you drive.';
  var X = null, box = null, busy = false, turns = [], mem = null, run = 0;
  function $(c) { return box.querySelector(c); }
  function key() { return 'gs-ask:' + X.guide; }
  function keep() { try { sessionStorage.setItem(key(), JSON.stringify(turns.slice(-20))); } catch (e) {} }
  function code() {   // counts questions per phone per day; a new random one every day, and it says nothing about the guest
    var day = X.day(), c = mem; try { c = JSON.parse(localStorage.getItem('gs-ask-code')) || mem; } catch (e) {}
    if (!c || c.day !== day || !/^[0-9a-f]{32}$/.test(c.code)) { c = { day: day, code: Array.prototype.map.call(crypto.getRandomValues(new Uint8Array(16)), function (b) { return ('0' + b.toString(16)).slice(-2); }).join('') }; try { localStorage.setItem('gs-ask-code', JSON.stringify(c)); } catch (e) {} }
    mem = c; return c.code;
  }
  function help(k) {
    var a = function (tel, b, s) { return '<a href="tel:' + tel + '"><b>' + b + '</b><small>' + s + '</small></a>'; }, call = a('911', 'Call 911', 'Fire, crime, a crash or anyone in danger. ' + X.esc(X.addr));
    var life = a('988', 'Call or text 988', 'Talk with someone now. Free, day and night.'), pois = a('18002221222', 'Poison Control: 1-800-222-1222', 'Free, day and night. If they pass out, can\'t breathe or have a seizure, call 911.');
    return '<div class="ask-help" role="alert">' + (k === '988' ? '<p>I\'m really glad you said something. You don\'t have to go through this alone.</p>' + life + call : k === 'poison' ? pois + call : call) + '</div>';
  }
  function bubble(cls, html) { var d = document.createElement('div'); d.className = cls; d.innerHTML = html; $('.ask-log').appendChild(d); d.scrollIntoView({ block: 'end' }); return d; }
  function me(q) { bubble('ask-me', X.esc(q)); }
  function answerHTML(r) {
    var seen = {}, cards = (r.items || []).filter(function (i) { return i.kind !== 'help'; }).map(X.card).filter(function (h) { if (!h || seen[h]) return false; return seen[h] = true; }).join('');
    var tel = (r.items || []).filter(function (i) { return i.kind === 'help'; })[0], em = r.emergency || (tel && tel.id);
    return (em ? help(em) : '') + (r.answer ? '<p lang="' + X.esc(r.lang || 'en') + '">' + X.esc(r.answer) + '</p>' : '') + cards;
  }
  var WHY = { phone: 'That\'s 25 questions today, the most for one phone. Here\'s what the guide has:', day: 'I\'ve had a lot of questions today. Here\'s what the guide has:' };
  var DANGER = '<p class="ask-911">In danger? <a href="tel:911">Call 911</a>.</p>';   // on every "can't answer", in case a real emergency was missed
  function fallback(q, why) {
    var h = ''; try { h = X.search(q); } catch (e) {}
    return h ? '<p>' + (WHY[why] || 'I can\'t answer that right now. Here\'s what the guide has:') + '</p><div class="gs-sres">' + h + '</div>' + DANGER
      : '<p>' + (WHY[why] ? WHY[why].replace(/ Here.*$/, '') : 'I can\'t answer that right now.') + ' Try <a href="#explore" data-gs-link>Explore</a>, or ' + (X.askHost || 'message your hosts in the app you booked with.') + '</p>' + DANGER;
  }
  // Never disabled: an emergency has to get through while another question is loading
  function setBusy(b) { busy = b; $('.ask-send').classList.toggle('wait', b); }
  function send(q, sure) {
    q = String(q || '').replace(/\s+/g, ' ').trim().slice(0, 300); var em = sure ? null : emergencyOf(q); if (!q || (busy && !em)) return;
    $('.ask-ideas').hidden = true;
    if (!sure) {
      me(q);
      if (em) {
        var d = bubble('ask-ai', help(em) + '<button type="button" class="gs-btn2">Not an emergency? Send my question</button>'); $('.ask-in').value = '';
        d.querySelector('button').addEventListener('click', function () { if (busy) return; this.remove(); send(q, true); }); return;
      }
    }
    setBusy(true); $('.ask-in').value = q;   // stays in the box until there is an answer
    var w = bubble('ask-ai wait', '<p>Looking it up…</p>'), mine = run, ctl = new AbortController(), t = setTimeout(function () { ctl.abort(); }, 15000);
    var end = function (html, ok) { clearTimeout(t); if (mine !== run) return; setBusy(false); w.className = 'ask-ai'; w.innerHTML = html; if (ok && $('.ask-in').value === q) $('.ask-in').value = ''; if (w === w.parentNode.lastChild) w.scrollIntoView({ block: w.offsetHeight > 380 ? 'start' : 'end' }); };
    var req; try { req = fetch(URL_, { method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ guide: X.guide, code: code(), q: q, turns: turns.slice(-6).map(function (x) { return { q: x.q, a: x.r.answer }; }), live: X.live() }) }); } catch (e) { req = Promise.reject(e); }
    req.then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (r) {
      if (!r || r.fallback || !(r.answer || r.emergency)) return end(fallback(q, r && r.reason));
      if (mine === run) { turns.push({ q: q, r: r }); keep(); } end(answerHTML(r), true);
    }).catch(function () { end(fallback(q)); });
  }
  function ideas() { var el = $('.ask-ideas'); el.innerHTML = X.ideas().map(function (q) { return '<button type="button">' + X.esc(q) + '</button>'; }).join(''); el.hidden = false; }
  function draw() { $('.ask-log').innerHTML = ''; turns.forEach(function (t) { me(t.q); bubble('ask-ai', answerHTML(t.r)); }); if (turns.length) $('.ask-ideas').hidden = true; else ideas(); }
  function build() {
    box = document.createElement('dialog'); box.className = 'ask'; box.setAttribute('aria-label', X.name);
    box.innerHTML = '<div class="ask-hd"><b>' + X.esc(X.name) + '</b><button type="button" class="ask-new">Start over</button><button type="button" class="gs-icbtn ask-x" aria-label="Close">' + X.gi('x', 18) + '</button></div>'
      + '<p class="ask-note">' + NOTICE + '</p><div class="ask-body"><div class="ask-log" role="log" aria-live="polite"></div><div class="ask-ideas"></div></div>'
      + '<form class="ask-form"><input class="ask-in" type="text" maxlength="300" autocomplete="off" enterkeyhint="send" placeholder="Ask about the house or the lake" aria-label="Your question"><button class="ask-send" type="submit">Send</button></form><p class="ask-priv">Please leave out names, phone numbers and other personal details.</p>';
    document.body.appendChild(box);
    $('.ask-form').addEventListener('submit', function (e) { e.preventDefault(); send($('.ask-in').value); });
    $('.ask-ideas').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) send(b.textContent); });
    $('.ask-new').addEventListener('click', function () { run++; turns = []; keep(); setBusy(false); $('.ask-in').value = ''; draw(); $('.ask-in').focus(); });
    $('.ask-x').addEventListener('click', function () { box.close(); });
    // a tap outside the panel, or on anything that opens another page of the guide, closes the chat
    box.addEventListener('click', function (e) { if (e.target === box || e.target.closest('a[data-gs-link], [data-gs-explore]')) box.close(); });
  }
  function open(x, q) {
    X = x; if (!box) { build(); try { turns = JSON.parse(sessionStorage.getItem(key())) || []; } catch (e) {} if (!Array.isArray(turns)) turns = []; draw(); }
    if (!box.open) box.showModal(); if (!turns.length && !busy && !$('.ask-log').children.length) ideas();
    if (q) send(q); else $('.ask-in').focus();
  }

  return { emergencyOf: emergencyOf, open: open };
});
