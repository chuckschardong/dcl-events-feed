/* =========================================================
   DEEP CREEK LAKE HOSTS — GUEST GUIDE ENGINE (shared by every guide)
   A guide file holds only its own content (hero, quick facts, host sections) and a
   GUIDE_CONFIG, then loads engine/guide.css and engine/guide.js. Everything shared lives
   here, so an improvement made once reaches every guide on its next open:
     · This Week at the Lake (events + stay forecast), Trip planner + Trip Concierge,
       Explore Deep Creek, footer, and the Customize panel (sample guides only)
     · live hub listings, trip plans, prices, themes and sections
   Built by hub-admin's New Guide wizard (guides/engine/build-guide.js).
   Netlify Forms: the guide-request and concierge-request forms are also declared in
   guides/engine/forms.html so Netlify registers them at deploy.
   ========================================================= */

/* ---------- 1. Shared sections, added to the guide's page before the engine runs ---------- */
(function(){
  var SYS = {
  "thisweek": "<!-- ============ PERK: This week at the lake (Live and Premier plans) ============ -->\n<section id=\"thisweek\" data-section=\"thisweek\" data-label=\"This week\" data-perk=\"kept\">\n  <div class=\"wrap\">\n    <h2>This week at the lake</h2>\n    <p class=\"lead\">The forecast for your stay and what's happening around Deep Creek, updated every day. Pick a view, a time, or one of our quick picks.</p>\n    <p class=\"tw-perk\" id=\"twPerk\" hidden>Included with the <b>Live</b> and <b>Premier</b> plans.</p>\n    <div class=\"card\">\n      <div class=\"tw-fc\" id=\"twFc\"><p class=\"tw-muted\">Loading the forecast…</p></div>\n      <div id=\"twRoad\"></div>\n    </div>\n    <div class=\"tw-sky\" id=\"twSky\" hidden></div>\n    <div class=\"card tw-evbox\">\n      <div class=\"tw-bar\">\n        <div class=\"tw-views\" role=\"group\" aria-label=\"Choose a view\">\n          <button type=\"button\" class=\"tw-chip\" data-tv=\"list\" aria-pressed=\"true\">☰ List</button>\n          <button type=\"button\" class=\"tw-chip\" data-tv=\"calendar\" aria-pressed=\"false\">📅 Calendar</button>\n          <button type=\"button\" class=\"tw-chip\" data-tv=\"panes\" aria-pressed=\"false\">▤ Panes</button>\n        </div>\n        <div class=\"tw-ranges\" id=\"twRanges\" role=\"group\" aria-label=\"When\">\n          <button type=\"button\" class=\"tw-chip\" data-tr=\"today\" aria-pressed=\"false\">Today</button>\n          <button type=\"button\" class=\"tw-chip\" data-tr=\"weekend\" aria-pressed=\"false\">This weekend</button>\n          <button type=\"button\" class=\"tw-chip\" data-tr=\"week\" aria-pressed=\"true\">Next 7 days</button>\n          <button type=\"button\" class=\"tw-chip\" data-tr=\"month\" aria-pressed=\"false\">Next 30 days</button>\n        </div>\n        <div class=\"tw-picks\" id=\"twPicks\" role=\"group\" aria-label=\"Quick picks\"></div>\n        <div class=\"tw-row\">\n          <select id=\"twCat\" aria-label=\"Category\"><option value=\"\">All categories</option></select>\n          <input type=\"search\" id=\"twQ\" placeholder=\"Search events…\" aria-label=\"Search events\">\n        </div>\n        <div class=\"tw-count\" id=\"twCount\"></div>\n      </div>\n      <div id=\"twEvents\" aria-live=\"polite\"><p class=\"tw-muted\">Loading this week's events…</p></div>\n    </div>\n    <dialog class=\"tw-dlg\" id=\"twDlg\" aria-label=\"Event details\"><button type=\"button\" class=\"tw-x\" data-close aria-label=\"Close\">×</button><div id=\"twDlgBody\"></div></dialog>\n    \n  </div>\n</section>\n",
  "planner": "<!-- ============ ADD-ON: Trip planner ============ -->\n<section id=\"planner\" data-section=\"planner\" data-label=\"Trip planner\">\n  <div class=\"wrap\">\n    <h2>Plan your days</h2>\n    <p class=\"lead\">Pick your kind of trip and how many days. Each plan uses real local businesses, with the drive time from the cabin and one tap to call, visit the website or get directions.</p>\n    <div class=\"card\">\n      <div class=\"tp-label\" id=\"tpTypeLbl\">Your trip</div>\n      <div class=\"tp-chips\" id=\"tpTypes\" role=\"group\" aria-labelledby=\"tpTypeLbl\"></div>\n      <div class=\"tp-label\" id=\"tpDaysLbl\">How many days?</div>\n      <div class=\"tp-chips\" id=\"tpDays\" role=\"group\" aria-labelledby=\"tpDaysLbl\"></div>\n    </div>\n    <!-- Trip Concierge: host add-on (PRICING.concierge per month, up to 2 custom plans a month; included in Premier). Free for guests. -->\n    <div class=\"card tc\" id=\"tcCard\" hidden>\n      <p class=\"tw-perk\" id=\"tcPerk\" hidden>Trip Concierge add-on for hosts: included in <b>Premier</b>, up to 2 custom plans a month. Free for your guests.</p>\n      <div class=\"tc-head\"><span class=\"e\" aria-hidden=\"true\">✨</span><div><b>Want a plan made just for you?</b><small>Free for guests of this home. Tell us about your trip and our local trip concierge will email you a day-by-day plan built from real Deep Creek places.</small></div></div>\n      <button type=\"button\" class=\"tc-open\" id=\"tcOpen\" aria-expanded=\"false\" aria-controls=\"tcForm\">Request my custom plan</button>\n      <form class=\"tc-form\" id=\"tcForm\" name=\"concierge-request\" method=\"POST\" data-netlify=\"true\" netlify-honeypot=\"bot-field\" hidden>\n        <input type=\"hidden\" name=\"form-name\" value=\"concierge-request\">\n        <p class=\"hp\"><label>Leave this empty <input name=\"bot-field\" tabindex=\"-1\" autocomplete=\"off\"></label></p>\n        <input type=\"hidden\" name=\"guide\" id=\"tcGuide\">\n        <input type=\"hidden\" name=\"guide_url\" id=\"tcGuideUrl\">\n        <input type=\"hidden\" name=\"interests\" id=\"tcInterests\">\n        <div class=\"tc-grid\">\n          <label>Your name<input name=\"name\" id=\"tcName\" autocomplete=\"name\" required></label>\n          <label>Email<input name=\"email\" id=\"tcEmail\" type=\"email\" autocomplete=\"email\" required></label>\n          <label>Arriving<input name=\"arrival\" id=\"tcArrive\" type=\"date\"></label>\n          <label>Nights<select name=\"nights\"><option>1</option><option selected>2</option><option>3</option><option>4</option><option>5</option><option>6</option><option>7+</option></select></label>\n        </div>\n        <label>Who's coming?<input name=\"group\" placeholder=\"e.g. 2 adults, kids 6 and 9, one dog\"></label>\n        <fieldset class=\"tc-int\"><legend>What sounds fun?</legend>\n          <label><input type=\"checkbox\" value=\"Outdoors &amp; hiking\"> 🌲 Outdoors &amp; hiking</label>\n          <label><input type=\"checkbox\" value=\"On the water\"> 🚤 On the water</label>\n          <label><input type=\"checkbox\" value=\"Skiing &amp; snow\"> ⛷️ Skiing &amp; snow</label>\n          <label><input type=\"checkbox\" value=\"Kids' activities\"> 👨‍👩‍👧 Kids' activities</label>\n          <label><input type=\"checkbox\" value=\"Food &amp; drink\"> 🍽️ Food &amp; drink</label>\n          <label><input type=\"checkbox\" value=\"Live music &amp; nightlife\"> 🎵 Live music &amp; nightlife</label>\n          <label><input type=\"checkbox\" value=\"Shopping &amp; local makers\"> 🛍️ Shopping &amp; makers</label>\n          <label><input type=\"checkbox\" value=\"Rainy-day ideas\"> 🌧️ Rainy-day ideas</label>\n        </fieldset>\n        <label>Anything else we should know?<textarea name=\"notes\" rows=\"3\" placeholder=\"Celebrating something? Mobility needs? Must-dos or don't-want-tos?\"></textarea></label>\n        <p class=\"tc-note\">Please ask at least 3 days before you arrive. We'll email your plan, usually within 1–2 days. We only use your details for this plan.</p>\n        <button type=\"submit\" class=\"tc-send\" id=\"tcSend\">Send my request</button>\n        <div id=\"tcMsg\" role=\"status\" aria-live=\"polite\"></div>\n      </form>\n    </div>\n\n    <div class=\"callout gold\"><b>Please call ahead.</b> Hours, menus and seasonal openings change, sometimes without notice. Use the phone number or website on each stop to confirm before you go.</div>\n    <div class=\"tw-hint\" id=\"tpHint\" hidden></div>\n    <div id=\"tpOut\" aria-live=\"polite\"></div>\n  </div>\n</section>\n",
  "local": "<!-- ============ BASE: Explore Deep Creek (native directory, ROADMAP ME1 2026-12-15) ============ -->\n<section id=\"local\" data-section=\"local\" data-label=\"Local guide\">\n  <div class=\"wrap\">\n    <h2>Explore Deep Creek</h2>\n    <p class=\"lead\">Restaurants, things to do and services around the lake, closest to the house first. Updated every day.</p>\n    <div id=\"dirBox\" hidden>\n      <div class=\"dir-cats\" role=\"group\" aria-label=\"Category\">\n        <button type=\"button\" data-dir-cat=\"dining\" aria-pressed=\"true\"><span class=\"e\">🍽️</span>Restaurants</button>\n        <button type=\"button\" data-dir-cat=\"activities\" aria-pressed=\"false\"><span class=\"e\">🛶</span>Things to do</button>\n        <button type=\"button\" data-dir-cat=\"sights\" aria-pressed=\"false\"><span class=\"e\">🌲</span>Parks &amp; sights</button>\n        <button type=\"button\" data-dir-cat=\"services\" aria-pressed=\"false\"><span class=\"e\">🛒</span>Services</button>\n      </div>\n      <div class=\"dir-tools\"><input type=\"search\" id=\"dirQ\" placeholder=\"Search by name or kind (pizza, kayak, grocery…)\" aria-label=\"Search this category\"><div class=\"dir-chips\" id=\"dirChips\" role=\"group\" aria-label=\"Filters\"></div></div>\n      <p class=\"dir-count\" id=\"dirCount\" aria-live=\"polite\"></p>\n      <div class=\"dir-list\" id=\"dirList\"></div>\n      <button type=\"button\" class=\"dir-more-btn\" id=\"dirMore\" hidden>Show more</button>\n    </div>\n    <div class=\"local\" id=\"dirFallback\">\n      <a href=\"https://deepcreeklake-tourism.netlify.app/restaurants.html\"><span class=\"e\">🍽️</span>Restaurants<small>With map</small></a>\n      <a href=\"https://deepcreeklake-tourism.netlify.app/activities.html\"><span class=\"e\">🛶</span>Activities<small>By season</small></a>\n      <a href=\"https://deepcreeklake-tourism.netlify.app/activities.html?list=sights\"><span class=\"e\">🌲</span>Parks &amp; sights<small>Swallow Falls &amp; more</small></a>\n      <a href=\"https://deepcreeklake-tourism.netlify.app/services.html\"><span class=\"e\">🛒</span>Services<small>Groceries, gear, firewood</small></a>\n    </div>\n    <p class=\"dir-site\"><a id=\"dirSite\" href=\"https://deepcreeklake-tourism.netlify.app/restaurants.html\" target=\"_blank\" rel=\"noopener\">See everything, with the map, on DCL Tourism ↗</a></p>\n  </div>\n</section>\n",
  "footer": "<footer>\n  <div class=\"wrap\">\n    <button class=\"printbtn\" type=\"button\" onclick=\"window.print()\">Print this guide</button>\n    <p style=\"margin-top:18px;opacity:.7;max-width:520px;margin-left:auto;margin-right:auto\">Local business details change. Please confirm hours and availability before you go. For lock or gate codes, check your booking messages.</p>\n    <p style=\"opacity:.7\" data-sample-only hidden>Sample guide · Details shown for demonstration</p>\n  </div>\n</footer>\n",
  "cfg": "<!-- ============ CONFIGURATOR ============ -->\n<button class=\"cfg-fab\" id=\"cfgOpen\" type=\"button\" hidden>🎨 Customize this guide <span class=\"tot\" id=\"fabTotal\"></span></button>\n<div class=\"cfg-scrim\" id=\"cfgScrim\"></div>\n<aside class=\"cfg-panel\" id=\"cfgPanel\" aria-label=\"Customize this guide\">\n  <div class=\"cfg-head\">\n    <div><h2>Build your guide</h2><p>Three quick steps. The guide behind this changes as you go.</p></div>\n    <button class=\"cfg-x\" id=\"cfgClose\" type=\"button\" aria-label=\"Close\">×</button>\n  </div>\n  <div class=\"cfg-body\">\n   <div id=\"cfgReq\">\n    <form class=\"rq\" id=\"rqForm\" name=\"guide-request\" method=\"POST\" data-netlify=\"true\" netlify-honeypot=\"bot-field\">\n      <input type=\"hidden\" name=\"form-name\" value=\"guide-request\">\n      <p class=\"hp\"><label>Leave this empty <input name=\"bot-field\" tabindex=\"-1\" autocomplete=\"off\"></label></p>\n      <h3 style=\"margin-top:12px\">Request this guide</h3>\n      <p style=\"margin:0;color:#4b5563;font-size:14px\">Send your setup and we'll reply within 1–2 business days to confirm details and next steps. No payment yet.</p>\n      <label for=\"rqName\">Your name</label>\n      <input id=\"rqName\" name=\"name\" autocomplete=\"name\" required>\n      <label for=\"rqEmail\">Email</label>\n      <input id=\"rqEmail\" name=\"email\" type=\"email\" autocomplete=\"email\" required>\n      <label for=\"rqPhone\">Phone <small>(optional)</small></label>\n      <input id=\"rqPhone\" name=\"phone\" type=\"tel\" autocomplete=\"tel\">\n      <label for=\"rqRental\">Rental name or area</label>\n      <input id=\"rqRental\" name=\"rental\" placeholder=\"e.g. Lakeview Chalet, McHenry\">\n      <label for=\"rqCount\">How many rentals?</label>\n      <select id=\"rqCount\" name=\"rental_count\"><option>1</option><option>2–3</option><option>4–10</option><option>More than 10</option></select>\n      <label for=\"rqNotes\">Anything else? <small>(optional)</small></label>\n      <textarea id=\"rqNotes\" name=\"notes\" placeholder=\"Timing, questions, special features…\"></textarea>\n      <input type=\"hidden\" name=\"setup\" id=\"rqSetup\">\n      <input type=\"hidden\" name=\"theme\" id=\"rqTheme\">\n      <input type=\"hidden\" name=\"sections\" id=\"rqSections\">\n      <input type=\"hidden\" name=\"plan\" id=\"rqPlan\">\n      <input type=\"hidden\" name=\"guest_insights\" id=\"rqIns\">\n      <input type=\"hidden\" name=\"trip_concierge\" id=\"rqCon\">\n      <input type=\"hidden\" name=\"monthly\" id=\"rqMonthly\">\n      <input type=\"hidden\" name=\"estimate\" id=\"rqEstimate\">\n      <input type=\"hidden\" name=\"config_link\" id=\"rqLink\">\n      <div class=\"rq-sum\" id=\"rqSum\"></div>\n      <div class=\"cfg-actions\" style=\"margin-top:14px\"><button class=\"pri\" type=\"submit\" id=\"rqSend\">Send request</button></div>\n      <p class=\"cfg-note\">By sending, you agree to our <a href=\"/terms.html\">Terms</a> and <a href=\"/privacy.html\">Privacy Policy</a>.</p>\n      <div id=\"rqMsg\" role=\"status\" aria-live=\"polite\"></div>\n      <button type=\"button\" class=\"rq-back\" id=\"rqBack\">← Back to customizing</button>\n    </form>\n   </div>\n   <div id=\"cfgBuild\">\n    <div class=\"cfg-opennote\" id=\"cfgOpenNote\" hidden><b>Premier:</b> every section, the Trip planner and every theme are included. Pick what you want guests to see.</div>\n    <h3>Plan</h3>\n    <div id=\"cfgPlans\" role=\"radiogroup\" aria-label=\"Plan\"></div>\n    <h3>Theme</h3>\n    <div class=\"cfg-themes\" id=\"cfgThemes\"></div>\n    <h3>What's in the guide</h3>\n    <p class=\"cfg-why\">In the same order as the menu guests see. <span id=\"cfgAddBadge\"></span></p>\n    <div id=\"cfgSections\"></div>\n        <label class=\"cfg-sec cfg-plan\" id=\"cfgConLbl\"><input type=\"checkbox\" id=\"cfgConBox\"><div class=\"t\"><b>Trip Concierge <span class=\"badge add\" id=\"conBadge\"></span></b><small>Your guests request a custom day-by-day plan from the guide; we build it from real local places and email it to them. Up to 2 plans a month. Free for guests.</small></div></label>\n    <label class=\"cfg-sec cfg-plan\" id=\"cfgInsLbl\"><input type=\"checkbox\" id=\"cfgInsBox\"><div class=\"t\"><b>Guest Insights <span class=\"badge add\" id=\"insBadge\"></span></b><small>See what your guests use in your private Host corner, updated every week: guide opens, the sections they read, trip styles they pick, and the places they save and call. Counts only, no personal data.</small></div></label>\n   </div>\n  </div>\n  <div class=\"cfg-foot\">\n    <div id=\"cfgLines\"></div>\n    <div class=\"cfg-total\"><span>One-time setup</span><span id=\"cfgTotal\"></span></div>\n    <div class=\"cfg-total cfg-mo\" id=\"cfgMonthly\" hidden><span id=\"cfgMoLbl\">Monthly</span><span id=\"cfgMoAmt\"></span></div>\n    <div class=\"cfg-actions\">\n      <button class=\"sec\" id=\"cfgShare\" type=\"button\">Copy link</button>\n      <button class=\"pri\" id=\"cfgSummary\" type=\"button\">Request this guide</button>\n    </div>\n    <div class=\"cfg-note\">Setup includes QR code fridge card &amp; print version.</div>\n  </div>\n</aside>\n",
  "nav": "<nav class=\"chips\" aria-label=\"Guide sections\"><div class=\"wrap\" id=\"navchips\"></div></nav>"
};
  function frag(html){ var t = document.createElement('template'); t.innerHTML = html.trim(); return t.content; }
  function place(key, fallback){
    var ph = document.querySelector('[data-system="' + key + '"]');
    if (ph) { ph.parentNode.replaceChild(frag(SYS[key]), ph); return; }
    fallback(frag(SYS[key]));
  }
  var main = document.querySelector('main') || document.body;
  if (!document.getElementById('navchips')) place('nav', function(f){ main.parentNode.insertBefore(f, main); });
  // This Week at the Lake: after Arrival (or Welcome), else at the top
  place('thisweek', function(f){
    var a = document.getElementById('arrival') || document.getElementById('welcome');
    if (a) a.parentNode.insertBefore(f, a.nextSibling); else main.insertBefore(f, main.firstChild);
  });
  // Trip planner, then Explore Deep Creek: before Help (or at the end)
  ['planner', 'local'].forEach(function(k){
    place(k, function(f){ var h = document.getElementById('help'); if (h) h.parentNode.insertBefore(f, h); else main.appendChild(f); });
  });
  if (!document.querySelector('body > footer')) place('footer', function(f){ main.parentNode.insertBefore(f, main.nextSibling); });
  place('cfg', function(f){ document.body.appendChild(f); });
  if (window.GUIDE_CONFIG && window.GUIDE_CONFIG.sample) document.querySelectorAll('[data-sample-only]').forEach(function(el){ el.hidden = false; });
})();

/* =========================================================
   SETTINGS: edit these to configure a client's guide
   ========================================================= */
// All 11 color themes are included. The Signature look (painted art, crest, weather motion) is a one-time add-on; Open includes it.
var SG_PREVIEW_Q = '', GS_LOOKQ = location.search;   // read before the Customize panel rewrites the address
/* ---------- DEMO CONTROLS (ROADMAP DM2, Dec 21): sales sample only ----------
   In the Customize panel: stay stage (no stay / before arrival / check-in day / mid-stay / last day), booked on
   (Airbnb / Vrbo / direct / unknown) and season. Season moves what the guide treats as "in season" (plans, closed-
   for-the-season tags, Explore order, local facts, the Signature art) to a sample date in that season; events,
   weather, hours and specials stay live. Kept for this browser tab only. Client guides ignore all of it. */
var GS_DEMO = (function(){
  var on = !!(window.GUIDE_CONFIG && (window.GUIDE_CONFIG.sample || window.GUIDE_CONFIG.showConfigurator)), season = '', alert = '', tod = '', wx = '';
  if (on) try { season = sessionStorage.getItem('dclguide-demo-season') || ''; alert = sessionStorage.getItem('dclguide-demo-alert') || ''; tod = sessionStorage.getItem('dclguide-demo-tod') || ''; wx = sessionStorage.getItem('dclguide-demo-wx') || ''; } catch (x) {}
  if (on) { var qd = new URLSearchParams(location.search); tod = qd.get('time') || tod; wx = qd.get('wx') || wx; }
  if (on) { var qa = new URLSearchParams(location.search).get('alert'); if (qa !== null) { alert = qa; try { if (/^(storm|severe|advisory)$/.test(qa)) sessionStorage.setItem('dclguide-demo-alert', qa); else sessionStorage.removeItem('dclguide-demo-alert'); } catch (x) {} } }
  if (!/^(winter|spring|summer|fall)$/.test(season)) season = '';
  return { on: on, season: season, alert: /^(storm|severe|advisory)$/.test(alert) ? alert : '', tod: /^(day|eve)$/.test(tod) ? tod : '', wx: /^(clear|cloudy|rain|thunder|snow|fog)$/.test(wx) ? wx : '' };
})();
if (GS_DEMO.season) SG_PREVIEW_Q = GS_DEMO.season;
// The date the guide uses for "what's in season" ('' = today). Demo season only.
function gsSeasonISO(){
  if (!GS_DEMO.season) return '';
  var y = new Date().getFullYear(), md = { winter: '-01-20', spring: '-04-25', summer: '-07-15', fall: '-10-12' }[GS_DEMO.season];
  return y + md;
}
/* ---------- PLATFORM-SAFE MODE (ROADMAP GD7, 2026-12-16) ----------
   Where the guest booked comes from the host's stay link: ?src=airbnb | vrbo | direct (the For hosts link maker
   asks). Airbnb (bookings from Nov 20, 2026) and Vrbo don't allow hosts to collect guest personal data, ask for
   reviews or surveys elsewhere, or point guests to booking off the platform. So unless the link says "direct",
   the guide runs in safe mode: no name fields, no guest book, no Trip Concierge email form, no direct-booking or
   sign-up offers. Unknown (plain link, QR code on the fridge) counts as safe mode. Kept on this phone with the stay. */
var GS_SRC = (function(){
  var key = 'dclguide-src:' + location.pathname, p, v = null;
  try { p = new URLSearchParams(location.search); } catch (x) { p = null; }
  if (p) {
    var raw = (p.get('src') || '').toLowerCase();
    if (/^(airbnb|vrbo|direct)$/.test(raw)) v = raw;
    else if (p.get('stay') || p.get('in') || p.get('checkin')) v = 'unknown';   // a stay link with no source: play safe
  }
  try { if (v) localStorage.setItem(key, v); else v = localStorage.getItem(key); } catch (x) {}
  return /^(airbnb|vrbo|direct)$/.test(v || '') ? v : 'unknown';
})();
function gsPlatformSafe(){ return GS_SRC !== 'direct'; }
// Where this engine was loaded from (the free feed or the site), for files it loads only when needed (GD11)
var GS_ENGINE_BASE = (function(){ var s = document.currentScript && document.currentScript.src || ''; return s ? s.replace(/guide\.js(\?.*)?$/, '') : 'https://deepcreeklake-tourism.netlify.app/guides/engine/'; })();
document.documentElement.setAttribute('data-gs-src', GS_SRC);

// Plan ids stay guide / kept / open in every saved guide, link and report. Hosts see Essential, Live and Premier (Chuck, Dec 22).
// Live's setup includes any liveAddons add-on sections (the dearest ones picked).
var PRICING = { base: 199, liveSetup: 299, liveAddons: 2, addonSection: 29, signature: 69, custom: 149, customPremier: 99, keptCurrent: 19, openSetup: 449, openMonthly: 29, insights: 9,
    change: 25, liveChanges: 4, openChanges: 12, tripPlans: 2 };   // changes we make for a host: this many a year, then `change` each; tripPlans a month (Chuck, Dec 23)

var PLANS = [
  { id:'guide', name:'Essential', trail:'Basecamp',  desc:'Everything about your house, built once, with the local directory beside it. Later changes are $25 each.' },
  { id:'kept',  name:'Live',      trail:'Trailhead', desc:'A guide that\'s new every morning: this week\'s events, the forecast for your guest\'s stay, today\'s specials and the daily lake reel. Change the basics yourself any time, and we make ' + PRICING.liveChanges + ' more changes a year for you. Setup includes any 2 add-on sections.' },
  { id:'open',  name:'Premier',   trail:'Summit',    desc:'Everything, plus help filling open nights. Every section, the Signature look, a planetarium named after your house and Trip Concierge for your guests. For you: your next 90 days, Guest Insights, a monthly email and listing text. Edit everything yourself any time, and we make ' + PRICING.openChanges + ' changes a year for you, usually within 1 business day.' }
];

var THEMES = [
  { id:'lakeside', name:'Lakeside',      tier:'base', sw:['#14304a','#1f8a8a','#d9a441','#f7f5f0'] },
  { id:'pine',     name:'Mountain Pine', tier:'base', sw:['#23402f','#4f7d3a','#c8873a','#f5f2ea'] },
  { id:'simple',   name:'Simple Light',  tier:'base', sw:['#1c1c1c','#2563eb','#93b4ff','#ffffff'] },
  { id:'rustic',       name:'Rustic Cabin',    tier:'base',  sw:['#4a2c1a','#a0522d','#e0b25a','#f4ede1'] },
  { id:'chalet',       name:'Ski Chalet',      tier:'base',  sw:['#0f1a26','#3b6a8c','#7cc4e8','#e8c27c'] },
  { id:'groove',       name:'Retro Groove',    tier:'base',  sw:['#8a3b12','#d9601f','#e9a924','#fdf3e1'] },
  { id:'modern',       name:'Modern',          tier:'base',  sw:['#0d0d0d','#3b5bdb','#e03131','#ffffff'] },
  { id:'contemporary', name:'Contemporary',    tier:'base',  sw:['#1c1816','#9c6b4a','#5a7865','#faf7f3'] },
  { id:'maryland',     name:'Maryland',        tier:'base',  sw:['#1a1a1a','#cf0a2c','#e8a820','#fafaf8'] },
  { id:'coastal',      name:'Coastal',         tier:'base',  sw:['#0b3d5a','#2290b0','#e0a030','#f5f3ee'] },
  { id:'woodland',     name:'Woodland Friends', tier:'base', sw:['#2f3b24','#c0622d','#d9a441','#f6f1e6'] }
];

var SECTIONS = [
  { id:'welcome',   name:'Welcome & property intro', tier:'base', desc:'Your story, location, highlights' },
  { id:'arrival',   name:'Arrival & check-in',       tier:'base', desc:'Check-in steps, Wi-Fi, parking, trash day' },
  { id:'rules',     name:'House rules',              tier:'base', desc:'Quiet hours, smoking, trash, parking' },
  { id:'house',     name:'The house',                tier:'base', desc:'Rooms, heat/AC, TV, kitchen, laundry' },
  { id:'checkout',  name:'Check-out checklist',      tier:'base', desc:'Interactive tap-to-complete list' },
  { id:'local',     name:'Explore Deep Creek',       tier:'base', desc:'Local directory, closest to the house first' },
  { id:'help',      name:'Help & emergencies',       tier:'base', desc:'How to reach help, nearest hospital, pharmacy' },
  { id:'outdoors',  name:'Outdoor amenities',        tier:'add',  desc:'Hot tub, deck, grills, fire pit' },
  { id:'community', name:'Community / HOA rules',    tier:'add',  desc:'Association rules and contact' },
  { id:'lake',      name:'Lake & dock access',       tier:'add',  desc:'Directions, docks, beach rules' },
  { id:'winter',    name:'Roads & winter travel',    tier:'add',  desc:'Live road temperatures, cameras by route, snow help' },
  { id:'pets',      name:'Pet guide',                tier:'add',  desc:'Pet rules, supplies, local vets' },
  { id:'picks',     name:"Host's personal picks",    tier:'add',  desc:'Your curated favorites, in your voice' },
  { id:'planner',   name:'Trip planner',             tier:'add',  desc:'Day-by-day plans by trip style, with call and website links', price: 49 }
];
// Hover tips in the Customize panel (Chuck, Dec 21): what each section does for guests
var SECTION_TIPS = {"welcome": "The first thing guests read: your story, where the house is and what makes it special.", "arrival": "Check-in steps, Wi-Fi with a copy-password button, parking and trash day. Can sit behind the house PIN so only guests see it.", "rules": "Quiet hours, smoking, trash and parking rules in one short list guests can scan.", "house": "Room-by-room notes: beds, heat and A/C, fireplace, TV and streaming, kitchen and laundry.", "checkout": "A tap-to-complete check-out list guests tick off on the last morning.", "local": "The live Deep Creek directory: restaurants, things to do and services sorted by drive time from the house, with open-now hours, specials and a map.", "help": "How to reach you through the booking app, plus the nearest hospital and pharmacies.", "outdoors": "Hot tub, deck, grills and fire pit: how they work and what's seasonal.", "community": "HOA or neighborhood rules and the community contact, so guests are good neighbors.", "lake": "How to reach the lake or dock, with beach and dock rules. Gate details can sit behind the PIN.", "winter": "Live road temperatures and state road cameras for each way in, the forecast for their drive days, local towing, and your notes on the hill and where to park. Useful all year for crashes and closures.", "pets": "Dog rules, where the bowls and blankets are, and local vets from the directory.", "picks": "Your own favorites in your words. Each pick links to the live listing with today's hours.", "planner": "Ready-made day-by-day trip plans by trip style, matched to the season, with call, map and save buttons."};

/* Defaults. A guide's own GUIDE_CONFIG (set before this file loads) overrides any of these. */
var GUIDE_CONFIG = (function(def, own){ for (var k in own) if (own.hasOwnProperty(k)) def[k] = own[k]; return def; })({
  theme: 'lakeside',
  plan: 'guide',          // 'guide' | 'kept' | 'open'
  insights: false,
  concierge: false,       // no longer sold on its own: Trip Concierge comes with Premier only (Chuck, Dec 22)
  signature: false,       // Signature look add-on (one-time; included in Open). sigSeason: one-time guides keep this season's art
  // crest: { est: '2016', place: 'Deep Creek Lake' }   (optional words around the Signature crest)
  hub: 'https://deepcreeklake-tourism.netlify.app/data/listings.json',  // public hub feed (null = local content only)
  rental: null,           // the rental's location for drive times, e.g. { lat: 39.50, lng: -79.33 }
  // tripPlans: ['plan-003','plan-005'], eventPicks: [...], hideEventTypes: [...]   (optional)
  sections: SECTIONS.map(function(s){ return s.id; }),
  showConfigurator: false, // true only on the sales sample
  sample: false
}, window.GUIDE_CONFIG || {});

/* =========================================================
   ENGINE (no need to edit below)
   ========================================================= */
(function(){
  var TRIP = { on: false, off: false, asked: false };   // Trip Concierge (GD54), see tripCheck
  var state = { theme: GUIDE_CONFIG.theme, sections: GUIDE_CONFIG.sections.slice(), plan: GUIDE_CONFIG.plan || 'guide', insights: !!GUIDE_CONFIG.insights, concierge: !!GUIDE_CONFIG.concierge, signature: !!GUIDE_CONFIG.signature, custom: !!GUIDE_CONFIG.custom };
  var showCfg = GUIDE_CONFIG.showConfigurator;

  // URL overrides: ?theme=rustic&s=welcome,house,pets
  // Sales sample only (security review S2, 2026-12-02): on a client guide these switches would let anyone
  // turn on add-ons the host didn't buy (e.g. ?con=1 showed Trip Concierge). Client guides show exactly GUIDE_CONFIG.
  if (GUIDE_CONFIG.sample || GUIDE_CONFIG.showConfigurator) try {
    var q = new URLSearchParams(location.search);
    if (q.get('theme') && THEMES.some(function(t){return t.id===q.get('theme');})) state.theme = q.get('theme');
    if (q.get('s') !== null) state.sections = q.get('s').split(',').filter(function(id){ return SECTIONS.some(function(s){return s.id===id;}); });
    var qp = q.get('plan');
    if (qp === '1') qp = 'kept';
    if (qp && PLANS.some(function(x){return x.id===qp;})) state.plan = qp;
    if (q.get('ins')) state.insights = q.get('ins') === '1';
    if (q.get('season')) SG_PREVIEW_Q = q.get('season');
    if (q.get('own')) state.custom = q.get('own') === '1';
    if (q.get('sig') === '1') state.signature = true; else if (q.get('sig') === '0') state.signature = false;
    if (q.get('demo') === '0') showCfg = false;
  } catch(e){}

  var $ = function(id){ return document.getElementById(id); };
  var money = function(n){ return '$' + n.toLocaleString(); };
  var has = function(id){ return state.sections.indexOf(id) !== -1; };

  function price(){
    var t = THEMES.filter(function(x){return x.id===state.theme;})[0];
    var adds = SECTIONS.filter(function(s){ return s.tier==='add' && has(s.id); });
    var addCost = adds.reduce(function(t,s){ return t + (s.price || PRICING.addonSection); }, 0);
    var open = state.plan === 'open';
    // GD40: a look drawn from the host's own home. Essential and Live get the Signature look with it; Premier already has it
    var ownCost = state.custom ? (open ? PRICING.customPremier : PRICING.custom) : 0;
    var sigCost = (!open && state.signature && !state.custom) ? PRICING.signature : 0, sigOn = open || state.signature || state.custom;
    var insOn = open || state.insights;
    var planMo = open ? PRICING.openMonthly : (state.plan === 'kept' ? PRICING.keptCurrent : 0);
    var insMo = (!open && state.insights) ? PRICING.insights : 0;
    var conOn = open, conMo = 0;   // Trip Concierge: Premier only
    var plan = PLANS.filter(function(x){return x.id===state.plan;})[0], live = state.plan === 'kept';
    var free = live ? adds.map(function(x){ return x.price || PRICING.addonSection; }).sort(function(a, b){ return b - a; }).slice(0, PRICING.liveAddons) : [];
    var base = live ? PRICING.liveSetup : PRICING.base; addCost -= free.reduce(function(t, x){ return t + x; }, 0);
    return { ownCost:ownCost, base:base, live:live, free:free.length, theme:t, adds:adds, sigCost:sigCost, sigOn:sigOn, addCost:addCost, open:open, plan:plan, insOn:insOn,
             planMo:planMo, insMo:insMo, conOn:conOn, conMo:conMo, monthly: planMo + insMo + conMo,
             total: (open ? PRICING.openSetup : base + addCost + sigCost) + ownCost };
  }

  /* DM2 demo controls (Dec 21). Each change is saved, then the page reloads with the panel open, so every part of
     the guide (stay countdown, safe mode, plans, Come back card) redraws exactly as a guest would see it. */
  /* Hover tips for every Customize option (Chuck, Dec 21): one floating box that follows the option under the mouse
     (or keyboard focus), kept on screen. Touch screens skip it; the options' own text still explains them. */
  function cfgTips(){
    var panel = $('cfgPanel'); if (!panel || panel._tips) return; panel._tips = 1;
    var tip = document.createElement('div'); tip.className = 'cfg-tip'; tip.setAttribute('role', 'tooltip'); tip.hidden = true; document.body.appendChild(tip);
    var cur = null;
    var show = function(el){
      var t = el && el.getAttribute('data-tip'); if (!t) return hide();
      cur = el; tip.textContent = t; tip.hidden = false;
      var r = el.getBoundingClientRect(), w = Math.min(280, window.innerWidth - 16); tip.style.maxWidth = w + 'px';
      var tw = tip.offsetWidth, th = tip.offsetHeight, x = Math.max(8, Math.min(r.left + r.width / 2 - tw / 2, window.innerWidth - tw - 8)), y = r.top - th - 8;
      if (y < 8) y = r.bottom + 8;
      tip.style.left = x + 'px'; tip.style.top = y + 'px';
    };
    var hide = function(){ cur = null; tip.hidden = true; };
    panel.addEventListener('mouseover', function(e){ var el = e.target.closest && e.target.closest('[data-tip]'); if (el !== cur) { if (el) show(el); else hide(); } });
    panel.addEventListener('mouseleave', hide);
    panel.addEventListener('focusin', function(e){ var el = e.target.closest && e.target.closest('[data-tip]'); if (el) show(el); });
    panel.addEventListener('focusout', hide);
    panel.addEventListener('scroll', hide, true);
  }
  function demoISO(n){ var d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  var DEMO_STAGES = [
    ['none', 'No stay', 'No dates set: Home shows today\'s events and weather, like a plain link or QR code.'],
    ['before', 'Before arrival', 'The stay starts in 5 days: Home counts down and shows the forecast and events for the trip.'],
    ['checkin', 'Check-in day', 'Arrival day: Home leads with the check-in steps and Wi-Fi.'],
    ['mid', 'Mid-stay', 'The middle of a stay: today\'s plan, what\'s on tonight and the forecast.'],
    ['last', 'Last day', 'Check-out day: the check-out list, plus the Come back card with book-again links.']
  ];
  var DEMO_SRC = [
    ['airbnb', 'Airbnb', 'Platform-safe mode: no guest book or name fields, Trip Concierge requests go through booking messages, nothing that points to booking elsewhere.'],
    ['vrbo', 'Vrbo', 'Platform-safe mode, the same as Airbnb.'],
    ['direct', 'Direct', 'Booked with you: the guest book and the Trip Concierge request form appear.'],
    ['unknown', 'Not known', 'A plain link or QR code: the guide plays safe and runs platform-safe mode.']
  ];
  function demoStage(){
    var s = null; try { s = JSON.parse(localStorage.getItem('dclguide-stay:' + location.pathname) || 'null'); } catch (x) {}
    if (!s || !s.from) return 'none';
    var t = demoISO(0), to = s.to || s.from;
    if (to < t) return 'none';
    return t < s.from ? 'before' : t === s.from ? 'checkin' : t === to ? 'last' : 'mid';
  }
  function demoSet(kind, v){
    try {
      if (kind === 'stage') {
        var R = { before: [5, 8], checkin: [0, 3], mid: [-1, 2], last: [-3, 0] }[v], k = 'dclguide-stay:' + location.pathname;
        if (R) localStorage.setItem(k, JSON.stringify({ from: demoISO(R[0]), to: demoISO(R[1]), src: 'demo' })); else localStorage.removeItem(k);
      } else if (kind === 'src') localStorage.setItem('dclguide-src:' + location.pathname, v);
      else if (kind === 'season') { if (v) sessionStorage.setItem('dclguide-demo-season', v); else sessionStorage.removeItem('dclguide-demo-season'); }
      else if (kind === 'tod' || kind === 'wx') { if (v) sessionStorage.setItem('dclguide-demo-' + kind, v); else sessionStorage.removeItem('dclguide-demo-' + kind);
        if (kind === 'tod') { GS_DEMO.tod = v; demoTod(); hlRedraw(); var ut = new URL(location.href); if (ut.searchParams.has('time')) { ut.searchParams.delete('time'); history.replaceState(null, '', ut); } return; } }
      else if (kind === 'alert') { if (v) sessionStorage.setItem('dclguide-demo-alert', v); else sessionStorage.removeItem('dclguide-demo-alert'); }
      sessionStorage.setItem('dclguide-demo-open', '1');
    } catch (x) {}
    var u = new URL(location.href); u.searchParams.delete('season'); u.searchParams.delete('alert'); u.searchParams.delete('time'); u.searchParams.delete('wx');   // the panel's choice wins over an old ?season= link
    location.replace(u.pathname + (u.searchParams.toString() ? '?' + u.searchParams.toString() : '') + u.hash);
  }
  // Time of day changes the art in place, with no reload
  function demoTod(){ document.querySelectorAll('[data-demo="tod"]').forEach(function(b){ b.setAttribute('aria-pressed', b.dataset.v === GS_DEMO.tod ? 'true' : 'false'); }); }
  function demoPanel(){
    if (!GS_DEMO.on || $('cfgDemo')) return;
    var row = function(kind, label, opts, cur, note){
      return '<div class="cfg-demo-row"><span class="lbl">' + label + '</span><div class="cfg-demo-opts">' + opts.map(function(o){
        return '<button type="button" data-demo="' + kind + '" data-v="' + o[0] + '" aria-pressed="' + (o[0] === cur) + '"' + (o[2] ? ' data-tip="' + o[2] + '"' : '') + '>' + o[1] + '</button>';
      }).join('') + '</div>' + (note ? '<small>' + note + '</small>' : '') + '</div>';
    };
    var d = document.createElement('div'); d.className = 'cfg-demo'; d.id = 'cfgDemo';
    d.innerHTML = '<h3>Demo controls</h3><p class="cfg-demo-why">Show any guest moment. Only on this sample, and only in this browser.</p>'
      + '<div class="cfg-demo-row"><span class="lbl">Everything</span><div class="cfg-demo-opts cfg-every"><button type="button" data-every="1" data-tip="Premier with every section, Guest Insights, Trip Concierge and Your Home look.">All on<small>' + money(PRICING.openSetup + PRICING.customPremier) + ' + ' + money(PRICING.openMonthly) + '/mo</small></button><button type="button" data-every="" data-tip="Essential at its lowest price: the core sections and a standard theme. No add-ons, no extras.">All off<small>' + money(PRICING.base) + ' once</small></button></div></div>'
      + row('stage', 'Stay', DEMO_STAGES, demoStage(), 'Uses dates around today, so events and weather stay real.')
      + row('src', 'Booked on', DEMO_SRC, GS_SRC, 'Airbnb, Vrbo and Not known run platform-safe mode. Direct shows the guest book and the Trip Concierge email form.')
      + row('season', 'Season', [['', 'Now', 'Use today\'s real season.']].concat(['winter','spring','summer','fall'].map(function(x){ return [x, x.charAt(0).toUpperCase() + x.slice(1), 'Show the guide as it looks in ' + x + ': in-season plans, closed-for-the-season tags and the art.']; })), GS_DEMO.season,
            'Changes plans, closed-for-the-season tags, Explore order and the art. Events, weather and hours stay live.')
      + row('tod', 'Time of day', [['', 'Now', 'Real time: the art turns to evening at sunset by itself.'], ['day', 'Day', 'The art as guests see it in daylight.'], ['eve', 'Evening', 'The art after sunset: windows, lanterns, moon and stars.']], GS_DEMO.tod, 'Changes the art on every theme (Signature look or Your Home look).')
      + row('wx', 'Weather', [['', 'Real', 'Today\'s real forecast.'], ['clear', 'Clear', 'A sunny day.'], ['cloudy', 'Cloudy', 'Gray skies and drifting clouds.'], ['rain', 'Rain', 'Rain on the art, and the guide leans to rainy-day ideas.'], ['thunder', 'Thunderstorm', 'Dark clouds, rain and soft lightning.'], ['snow', 'Snow', 'Falling snow and the snow driving notes.'], ['fog', 'Fog', 'Morning mist over the hills.']], GS_DEMO.wx, 'Made up for today and tomorrow, and marked as an example. The rest of the forecast stays real.')
      + row('alert', 'Emergency', [['', 'Real alerts', 'Only alerts in effect right now.'], ['storm', 'Winter storm', 'Pop-up and red bar, a snow emergency, icy roads, a closed highway and snow on the drive days.'], ['severe', 'Severe weather', 'A tornado and thunderstorm warning: the pop-up and red bar.'], ['advisory', 'Minor advisory', 'A wind advisory: a small bar and no pop-up.']], GS_DEMO.alert, 'Made up, and marked as an example. The pop-up shows each time the page opens. Alerts come with every plan; live roads are the add-on.');
    var b = $('cfgBuild'); b.insertBefore(d, b.firstChild);
    d.addEventListener('click', function(e){ var ev = e.target.closest('[data-every]'); if (ev) return every(!!ev.getAttribute('data-every')); var x = e.target.closest('[data-demo]'); if (x && x.getAttribute('aria-pressed') !== 'true') demoSet(x.dataset.demo, x.dataset.v); });
  }

  /* Option 1 (Chuck, Dec 21): "live today" is what Live and Premier pay for. On Essential there is no
     This Week at the Lake (events, stay forecast, night sky, planetarium, slopes), no live parts on Home, no daily reel and no
     today's specials. The directory with hours, open-now and drive times stays on every plan. */
  function gsLive(){ return state.plan !== 'guide'; }
  // Premier only (Chuck, Dec 22): the planetarium, editing everything yourself (Live edits the basics, Dec 23), listing text, the next 90 days and the monthly email
  function gsPremier(){ return state.plan === 'open'; }
  // One honest line under the price: what Premier would cost instead, over the first year
  function planNudge(p){
    if (p.open) return '';
    var d = PRICING.openSetup + (state.custom ? PRICING.customPremier : 0) + 12 * PRICING.openMonthly - p.total - 12 * p.monthly; if (d > 300) return '';
    return '<div class="cfg-nudge"><span>' + (d < 0 ? '<b>Premier costs ' + money(-d) + ' less in the first year</b> and includes every section and feature.' : d === 0 ? '<b>Premier costs the same in the first year</b> and includes every section and feature.' : '<b>For ' + money(d) + ' more in the first year,</b> Premier includes every section and feature.') + '</span><button type="button" data-plan-go="open">See Premier</button></div>';
  }
  function apply(){
    hlLoad(); document.body.setAttribute('data-theme', hlLook() ? 'home' : state.theme);
    var nav = $('navchips'); nav.innerHTML = '';
    document.querySelectorAll('[data-section]').forEach(function(el){
      // Perks come with the plan. On the sales sample too: what the Customize panel shows is exactly what a host would get (Chuck, Dec 21)
      var on = el.getAttribute('data-perk') ? gsLive() : has(el.getAttribute('data-section'));
      el.hidden = !on;
      if (on){ var a=document.createElement('a'); a.href='#'+el.id; a.textContent=el.getAttribute('data-label'); nav.appendChild(a); }
    });
    // theme buttons
    document.querySelectorAll('.cfg-theme').forEach(function(b){ b.setAttribute('aria-pressed', b.dataset.id===state.theme && !hlLook() ? 'true':'false'); });
    // price
    var p = price();
    var lines;
    if (p.open) {
      lines = '<div class="cfg-line"><span>Premier setup (all sections, Signature look)</span><span>'+money(PRICING.openSetup)+'</span></div>';
    } else {
      lines = '<div class="cfg-line"><span>'+p.plan.name+' setup ('+SECTIONS.filter(function(x){return x.tier==='base';}).length+' core sections'+(p.live ? ' + '+PRICING.liveAddons+' add-ons' : '')+')</span><span>'+money(p.base)+'</span></div>';
      if (p.live && p.free < PRICING.liveAddons) lines += '<div class="cfg-line cfg-left"><span>You can still pick '+(PRICING.liveAddons - p.free)+' add-on section'+(PRICING.liveAddons - p.free > 1 ? 's' : '')+'</span><span>Included</span></div>';
      var xa = p.adds.length - p.free;
      if (xa > 0) lines += '<div class="cfg-line"><span>'+xa+(p.live ? ' more' : '')+' add-on section'+(xa>1?'s':'')+'</span><span>'+money(p.addCost)+'</span></div>';
      if (p.sigCost) lines += '<div class="cfg-line"><span>Signature look: '+p.theme.name+'</span><span>'+money(p.sigCost)+'</span></div>';
    }
    if (p.ownCost) lines += '<div class="cfg-line"><span>Your Home look'+(p.open ? '' : ' (with the Signature look)')+'</span><span>'+money(p.ownCost)+'</span></div>';
    if (p.planMo) lines += '<div class="cfg-line"><span>'+p.plan.name+' plan, monthly</span><span>'+money(p.planMo)+'/mo</span></div>';
    if (p.insMo) lines += '<div class="cfg-line"><span>Guest Insights, monthly</span><span>'+money(p.insMo)+'/mo</span></div>';
    if (p.open) lines += '<div class="cfg-line"><span>Signature look</span><span>Included</span></div>';
    if (p.open) lines += '<div class="cfg-line"><span>Guest Insights</span><span>Included</span></div>';
    if (p.open) lines += '<div class="cfg-line"><span>Trip Concierge</span><span>Included</span></div>';
    $('cfgLines').innerHTML = lines + planNudge(p);
    if ($('cfgAddBadge')) $('cfgAddBadge').textContent = p.open ? 'Everything is included.' : p.live ? 'Any ' + PRICING.liveAddons + ' add-ons are included.' : '';
    cfgSecSync(p);
    $('cfgTotal').textContent = money(p.total);
    $('fabTotal').textContent = money(p.total) + (p.monthly ? ' + '+money(p.monthly)+'/mo' : '');
    $('cfgMonthly').hidden = !p.monthly;
    $('cfgMoAmt').textContent = money(p.monthly) + '/mo';
    document.querySelectorAll('#cfgPlans input').forEach(function(i){ i.checked = i.value === state.plan; });
    ptCompare(); ptSoon();
    if ($('cfgInsBox')) {
      $('cfgInsBox').checked = p.insOn; $('cfgInsBox').disabled = p.open;
      $('insBadge').textContent = p.open ? 'Included' : '+'+money(PRICING.insights)+'/mo';
      $('insBadge').className = 'badge ' + (p.open ? 'base' : 'add');
    }
    if ($('cfgSigBox')) {
      if ($('cfgSeason')) { $('cfgSeason').hidden = !p.sigOn; $('cfgSeason').querySelectorAll('[data-season]').forEach(function(b){ b.setAttribute('aria-pressed', String(b.dataset.season === sgSeason())); }); }
      $('cfgSigBox').checked = p.sigOn; $('cfgSigBox').disabled = p.open || state.custom;
      $('sigBadge').textContent = p.open || state.custom ? 'Included' : '+'+money(PRICING.signature);
      $('sigBadge').className = 'badge ' + (p.open || state.custom ? 'base' : 'add');
      $('cfgOwnBox').checked = state.custom; $('ownBadge').textContent = '+' + money(p.open ? PRICING.customPremier : PRICING.custom);
    }
    if ($('cfgConBox')) {
      $('cfgConBox').checked = p.conOn; $('cfgConBox').disabled = true;
      $('conBadge').textContent = p.open ? 'Included' : 'Premier only';
      $('conBadge').className = 'badge ' + (p.open ? 'base' : 'add');
    }
    // Guests see the concierge card on Premier only
    if ($('tcCard')) {
      $('tcCard').hidden = !p.conOn || TRIP.off; $('tcPerk').hidden = true;   // only when bought (or Open)
      if (TRIP.on) tripCard(); else tcSafeMode();
      // It sits in the Trip planner; without the planner it moves to Explore Deep Creek (a core section)
      var tc = $('tcCard'), call = document.querySelector('#planner .callout.gold');
      if (has('planner') && call) { if (tc.nextElementSibling !== call) call.parentNode.insertBefore(tc, call); }
      else { var lw = document.querySelector('#local .wrap'); if (lw && tc.parentNode !== lw) lw.appendChild(tc); }
    }
    if ($('cfgOpenNote')) $('cfgOpenNote').hidden = !p.open;
    if ($('twPerk')) $('twPerk').hidden = state.plan !== 'guide';
    // keep URL shareable
    if (showCfg) try { history.replaceState(null,'', '?theme='+state.theme+'&s='+state.sections.join(',')+'&plan='+state.plan+(state.insights?'&ins=1':GUIDE_CONFIG.insights?'&ins=0':'')+(state.signature?'&sig=1':GUIDE_CONFIG.signature?'&sig=0':'')+(state.custom?'&own=1':GUIDE_CONFIG.custom?'&own=0':'')+(state.custom && HL_Q?'&look='+hlId():'')+location.hash); } catch(e){}
    updChecklist();
    gsRefresh();
    // A plan change turns today's specials on or off in Explore and on the host's picks: redraw them
    if (apply._plan !== undefined && apply._plan !== state.plan) { try { if (DIR.cat) dirRender(); mlWirePicks(); renderSky(); if (GS.area === 'hosts' && $('gsArea')) { $('gsArea').removeAttribute('data-hosts'); gsRenderHosts(); } } catch (x) {} }
    apply._plan = state.plan;
    sgRefresh();
  }

  /* ---------- PLAN LABELS (Chuck, Dec 22) ----------
     Sales sample only: colored labels on everything a host pays extra for, so it's clear in a demo what comes with what.
       Gold    "Add-on"   one-time or monthly extra; all of them come with Premier
       Teal    "Live"     live every day; comes with Live and Premier
       Purple  "Premier"  only with Premier
     Switched on and off in Demo controls; remembered in that browser. Client guides never show them. */
  var PT = { on: (function(){ if (!GS_DEMO.on) return false; try { return localStorage.getItem('dclguide-plan-labels') !== '0'; } catch (x) { return true; } })(), t: 0 };
  function ptTag(kind, price){
    var k = { live: ['live', 'Live', 'Comes with Live and Premier'], prem: ['prem', 'Premier', 'Only with Premier'] }[kind] || ['add', 'Add-on', 'Add-on: ' + price + '. Included with Premier'];
    return '<span class="pt-tag ' + k[0] + '" role="img" aria-label="' + k[2] + '" title="' + k[2] + '" data-l="' + k[1] + '"></span>';   // the words come from CSS, so they never end up in titles or search
  }
  function ptOf(id){
    if (id === 'thisweek') return ptTag('live');
    var s = SECTIONS.filter(function(x){ return x.id === id; })[0];
    return s && s.tier === 'add' ? ptTag('add', money(s.price || PRICING.addonSection)) : '';
  }
  function ptPut(el, html, where){ if (el && html && !el.querySelector('.pt-tag') && !(where === 'afterend' && el.nextElementSibling && el.nextElementSibling.classList.contains('pt-tag'))) el.insertAdjacentHTML(where || 'beforeend', html); }
  function ptPaint(){
    PT.t = 0; document.documentElement.classList.toggle('pt-on', PT.on); if (!PT.on) return;
    var all = function(q, f){ document.querySelectorAll(q).forEach(f); }, live = ptTag('live'), prem = ptTag('prem'), add = function(p, mo){ return ptTag('add', money(p) + (mo ? '/mo' : '')); };
    all('.gs-snav .gs-sub a, .gs-tile', function(a){ var h = ptOf((a.getAttribute('href') || '').slice(1)); ptPut(a.classList.contains('gs-tile') ? a.querySelector('.gs-rt b') : a, h); });
    all('main > section[data-section]', function(x){ ptPut(x.querySelector('h2'), ptOf(x.id)); });
    all('.gs-home .gs-hd, #gsHome .gs-hd', function(x){
      var h = x.querySelector('h2'), a = x.querySelector('a'), to = a && a.getAttribute('href') || '', t = h ? h.textContent : '';
      if (/^#thisweek/.test(to) || /^Today at the lake/.test(t)) ptPut(h, live); else if (/^#planner/.test(to)) ptPut(h, ptOf('planner')); else if (/^#picks/.test(to)) ptPut(h, ptOf('picks'));
    });
    all('#gsHome .gs-slopes', function(x){ ptPut(x, live); });
    all('[data-dir-chip="special"], .dir-chips [data-dir-chip*="special"]', function(x){ ptPut(x, live); });
    all('#tcCard .tc-head b, .gs-tile[href="#concierge"] .gs-rt b', function(x){ ptPut(x, prem); });
    if (sgOn()) all('.sg-scenecard, #gsHome .sg-hero, .sg-band', function(x){ if (getComputedStyle(x).position === 'static') x.style.position = 'relative'; ptPut(x, add(PRICING.signature).replace('pt-tag ', 'pt-tag pt-over ').replace('data-l="Add-on"', 'data-l="Signature look: add-on"')); });
    all('#hc-p-edit > .gs-hp:first-child', function(x){ ptPut(x, live); }); all('#hc-t-text, .gs-skygo, .gi-prem > h2', function(x){ ptPut(x, prem); }); all('#hc-p-stats .gi-dash > h2', function(x){ ptPut(x, add(PRICING.insights, 1)); });
  }
  function ptSoon(){ if (!GS_DEMO.on || PT.t) return; PT.t = setTimeout(ptPaint, 60); }
  function ptKey(){ return '<span class="pt-key"><span class="pt-tag live" data-l="Live"></span> comes with Live and Premier. <span class="pt-tag prem" data-l="Premier"></span> only with Premier. <span class="pt-tag add" data-l="Add-on"></span> extra, or included with Premier. No label: in every guide.</span>'; }
  function ptWire(){
    var d = $('cfgDemo'); if (!d || $('cfgLabels')) return;
    d.insertAdjacentHTML('beforeend', '<label class="cfg-sec cfg-plan" id="cfgLabels"><input type="checkbox"' + (PT.on ? ' checked' : '') + '><div class="t"><b>Show plan labels in the guide</b><small>' + ptKey() + '</small></div></label>');
    d.querySelector('#cfgLabels input').addEventListener('change', function(e){
      PT.on = e.target.checked; try { localStorage.setItem('dclguide-plan-labels', PT.on ? '1' : '0'); } catch (x) {}
      if (!PT.on) document.querySelectorAll('main .pt-tag, .gs-side .pt-tag').forEach(function(x){ x.remove(); }); ptPaint();
    });
    if (window.MutationObserver) new MutationObserver(function(ms){ if (PT.on && ms.some(function(m){ return [].some.call(m.addedNodes, function(n){ return n.nodeType === 1 && !n.classList.contains('pt-tag'); }); })) ptSoon(); }).observe(document.body, { childList: true, subtree: true });
    ptSoon();
  }
  // What comes with each plan, from the same lists and prices as the panel
  function ptCompare(){
    var el = document.querySelector('#cfgCmp > div'); if (!el || el.innerHTML && ptCompare.plan === state.plan) return; ptCompare.plan = state.plan;
    var Y = '<i class="y" aria-label="Included">✓</i>', N = '<i class="n" aria-label="Not included">–</i>', P = function(p, mo){ return '<i class="p">+' + money(p) + (mo ? '/mo' : '') + '</i>'; };
    var ad = SECTIONS.filter(function(x){ return x.tier === 'add'; }), pl = ad.filter(function(x){ return x.price; })[0], C = function(t){ return '<i class="p">' + t + '</i>'; };
    // A one-item row is a group heading
    var rows = [['Setup, one time', money(PRICING.base), money(PRICING.liveSetup), money(PRICING.openSetup)], ['Monthly', '$0', money(PRICING.keptCurrent), money(PRICING.openMonthly)],
      ['In every guide'], [SECTIONS.filter(function(x){ return x.tier === 'base'; }).length + ' core sections, every theme, print and QR card', Y, Y, Y], ['Works without a signal: house info, Wi-Fi, check-out', Y, Y, Y], ['Guest links and support', Y, Y, Y],
      ['New every day'], ['This Week at the Lake: events and forecast', N, Y, Y], ['Today\'s specials', N, Y, Y], ['Daily Today at the lake reel', N, Y, Y], ['Group voting on the trip list', N, Y, Y],
      ['Fill more nights'], ['Your next 90 days, with text and pictures to post', N, N, Y], ['Monthly email: what to do next', N, N, Y], ['Airbnb and Vrbo listing text', N, N, Y], ['Guest Insights: what guests use', P(PRICING.insights, 1), P(PRICING.insights, 1), Y],
      ['Wow your guests'], ['Tonight\'s Sky planetarium, named after your house', N, N, Y], ['Signature look', P(PRICING.signature), P(PRICING.signature), Y], ['Your Home look: art and colors from your own house', P(PRICING.custom), P(PRICING.custom), P(PRICING.customPremier)], ['Trip Concierge: custom plans for your guests', N, N, C('Up to ' + PRICING.tripPlans + ' a month')],
      [ad.length + ' add-on sections', C('+' + money(PRICING.addonSection) + ' each' + (pl ? ', ' + pl.name.toLowerCase() + ' ' + money(pl.price) : '')), C('Any ' + PRICING.liveAddons + ' included, then +' + money(PRICING.addonSection)), 'All ' + ad.length],
      ['Changes'], ['Edit your guide yourself, no limit', N, C('The basics'), Y], ['Changes we make for you', C(money(PRICING.change) + ' each'), C(PRICING.liveChanges + ' a year, then ' + money(PRICING.change) + ' each'), C(PRICING.openChanges + ' a year, then ' + money(PRICING.change) + ' each')]];
    var at = ['guide', 'kept', 'open'].indexOf(state.plan) + 1;
    el.innerHTML = '<table><thead><tr><th scope="col"><span class="sr-only">Feature</span></th>' + PLANS.map(function(x, i){ return '<th scope="col"' + (i + 1 === at ? ' class="on"' : '') + '>' + x.name + '<small>' + x.trail + '</small></th>'; }).join('') + '</tr></thead><tbody>'
      + rows.map(function(r){ return r.length === 1 ? '<tr class="grp"><th scope="rowgroup" colspan="4">' + r[0] + '</th></tr>' : '<tr><th scope="row">' + r[0] + '</th>' + r.slice(1).map(function(c, i){ return '<td' + (i + 1 === at ? ' class="on"' : '') + '>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
  }

  function buildPanel(){
    var th = $('cfgThemes');
    THEMES.forEach(function(t){
      var b = document.createElement('button'); b.type='button'; b.className='cfg-theme'; b.dataset.id=t.id;
      b.setAttribute('data-tip', t.name + ': changes the colors and type across the whole guide. Everything else stays the same.');
      b.innerHTML = '<div class="sw">'+t.sw.map(function(c){return '<i style="background:'+c+'"></i>';}).join('')+'</div>'+
        '<div class="nm">'+t.name+'</div>';
      b.addEventListener('click', function(){ state.theme=t.id; if (hlLook()) state.custom = false; apply(); hlRedraw(); });
      th.appendChild(b);
    });
    var sg = document.createElement('label'); sg.className = 'cfg-sec cfg-plan cfg-sig';
    sg.innerHTML = '<input type="checkbox" id="cfgSigBox"><div class="t"><b>Signature look <span class="badge add" id="sigBadge"></span></b><small>Painted artwork for your theme, a crest with your property\'s name, and gentle motion that follows the real weather: snowfall on snowy days, rain, fireflies on summer nights. The art turns to evening at sunset, and changes with the seasons on Live and Premier.</small></div>';
    sg.setAttribute('data-tip', 'Adds painted scenery and a crest to the top of the guide, with motion that follows the real weather.');
    th.parentNode.insertBefore(sg, th.nextSibling);
    $('cfgSigBox').addEventListener('change', function(e){ state.signature = e.target.checked; apply(); });
    var ow = document.createElement('label'); ow.className = 'cfg-sec cfg-plan cfg-sig';
    ow.innerHTML = '<input type="checkbox" id="cfgOwnBox"><div class="t"><b>Your Home look <span class="badge add" id="ownBadge"></span></b><small>We draw a scene of your own house or view from your photos, and match the colors to it, with the same crest and weather motion. You see it first, with two rounds of changes. One time. On Essential and Live it includes the Signature look.</small></div>';
    ow.setAttribute('data-tip', 'This sample shows the one we made for Runnin\' Down A Dream. Yours would be drawn from your own photos.');
    sg.parentNode.insertBefore(ow, sg.nextSibling);
    $('cfgOwnBox').addEventListener('change', function(e){ state.custom = e.target.checked; apply(); hlRedraw(); });
    var pv = document.createElement('div'); pv.className = 'cfg-season'; pv.id = 'cfgSeason';
    pv.innerHTML = '<span>Preview the art in</span>' + ['winter','spring','summer','fall'].map(function(x){ return '<button type="button" data-season="' + x + '" data-tip="Show the whole guide as it looks in ' + x + ': the art, in-season plans and closed-for-the-season tags.">' + x.charAt(0).toUpperCase() + x.slice(1) + '</button>'; }).join('');
    pv.insertAdjacentHTML('beforeend', '<i class="cfg-brk"></i><span>and by</span>' + [['day','Day'],['eve','Evening']].map(function(x){ return '<button type="button" data-demo="tod" data-v="' + x[0] + '" aria-pressed="' + (GS_DEMO.tod === x[0]) + '" data-tip="The art turns to evening at sunset by itself. This shows it now. Tap again for the real time.">' + x[1] + '</button>'; }).join(''));
    sg.parentNode.insertBefore(pv, sg.nextSibling);
    pv.addEventListener('click', function(e){ var t = e.target.closest('[data-demo]'); if (t) { if (!sgOn()) { state.signature = true; apply(); } return demoSet('tod', GS_DEMO.tod === t.dataset.v ? '' : t.dataset.v); } var b = e.target.closest('[data-season]'); if (!b) return; if (!state.signature && state.plan !== 'open') state.signature = true; demoSet('season', SG.preview === b.dataset.season ? '' : b.dataset.season); });
    demoPanel(); ptWire();
    var pl = $('cfgPlans');
    PLANS.forEach(function(x){
      var pr = x.id==='open' ? money(PRICING.openSetup)+'<small>+ '+money(PRICING.openMonthly)+'/mo</small>'
             : x.id==='kept' ? money(PRICING.liveSetup)+'<small>+ '+money(PRICING.keptCurrent)+'/mo</small>' : money(PRICING.base)+'<small>once</small>';
      var l = document.createElement('label'); l.className = 'cfg-planopt'; l.setAttribute('data-tip', ({ guide: 'Built once: the house sections plus the Deep Creek directory with hours and drive times. No live events, forecast, daily reel or specials; those come with Live.', kept: 'New every day: events and the forecast for each guest\'s stay, today\'s specials and the daily reel. We also keep your house info current every month.', open: 'Everything: every section, theme and extra, kept current every month.' })[x.id] || x.desc);
      l.innerHTML = '<input type="radio" name="cfgplan" value="'+x.id+'"><div class="t"><b>'+x.name+' <span class="cfg-trail">'+x.trail+'</span></b><small>'+x.desc+'</small></div><div class="pr">'+pr+'</div>';
      l.querySelector('input').addEventListener('change', function(){ pickPlan(x.id); });
      pl.appendChild(l);
    });
    $('cfgPanel').addEventListener('click', function(e){ var b = e.target.closest('[data-plan-go]'); if (!b) return; pickPlan(b.getAttribute('data-plan-go')); cfgPage('plan'); pl.scrollIntoView({ block: 'center' }); });
    pl.insertAdjacentHTML('afterend', '<details class="cfg-cmp" id="cfgCmp"><summary>Compare what comes with each plan</summary><div></div></details>');
    $('cfgInsBox').addEventListener('change', function(e){ state.insights = e.target.checked; apply(); });
    $('cfgConLbl').setAttribute('data-tip', 'Lets guests ask for a custom day-by-day plan. Direct guests get it by email. Airbnb and Vrbo guests send the request in their booking messages, so no contact details are collected.');
    $('cfgInsLbl').setAttribute('data-tip', 'Shows you what guests read, saved and called, in your private Host corner. Updated weekly. Counts only, never names or contact details. Premier adds your next 90 days and a monthly email.');
    cfgTips(); cfgPages();
  }

  /* GD46 (Chuck, Dec 23): the panel lists sections in the left menu's own groups and order (GS_AREAS), so the two always match.
     Called once GS_AREAS exists. Page order and prices still come from SECTIONS. */
  function buildSecs(){
    var sc = $('cfgSections'); if (!showCfg || !sc) return;
    GS_AREAS.forEach(function(a){
      var ids = a.id === 'home' ? ['welcome'] : a.groups.reduce(function(o, g){ return o.concat(g[1]); }, []);
      if (a.id === 'stay') SECTIONS.forEach(function(x){ if (x.id !== 'welcome' && !GS_AREAS.some(function(y){ return (y.groups || []).some(function(g){ return g[1].indexOf(x.id) !== -1; }); })) ids.push(x.id); });   // same rule as the menu for sections it doesn't know
      var h = document.createElement('div'); h.className = 'cfg-grp'; h.innerHTML = '<b>' + gi(a.icon, 18) + a.label + '</b>'
        + (ids.length > 1 ? '<span class="cfg-all"><button type="button" data-all="' + a.id + '" data-on="1" aria-label="Select all in ' + a.label + '">Select all</button><button type="button" data-all="' + a.id + '" data-on="" aria-label="Clear ' + a.label + '">Clear</button></span>' : '');
      sc.appendChild(h); buildSecs[a.id] = ids;
      ids.forEach(function(id){
        if (id === 'thisweek') return sc.insertAdjacentHTML('beforeend', '<div class="cfg-sec cfg-auto" id="cfgWeek" data-tip="Events and the forecast for the guest\'s stay, updated every day. It comes with the plan, so there is nothing to tick."><span class="ck" aria-hidden="true"></span><div class="t"><b>This Week at the Lake <span class="badge"></span></b><small>Live events and the forecast for the stay</small></div></div>');
        var s = SECTIONS.filter(function(x){ return x.id === id; })[0]; if (!s) return;
        var l = document.createElement('label'); l.className = 'cfg-sec'; if (SECTION_TIPS[id]) l.setAttribute('data-tip', SECTION_TIPS[id]);
        l.innerHTML = '<input type="checkbox" data-sec="' + id + '"><div class="t"><b>' + s.name + ' <span class="badge"></span></b><small>' + s.desc + '</small></div>';
        l.querySelector('input').addEventListener('change', function(e){ setSections(e.target.checked ? state.sections.concat(id) : state.sections.filter(function(x){ return x !== id; })); apply(); });
        sc.appendChild(l);
        if (id === 'planner') sc.appendChild($('cfgConLbl'));   // guests find the Trip Concierge inside the Trip planner
      });
    });
    sc.insertAdjacentHTML('beforeend', '<div class="cfg-grp"><b>' + gi('key-round', 18) + 'Host corner</b><small>Only you see this</small></div>'); sc.appendChild($('cfgInsLbl'));
    cfgSecSync(price());
  }
  // Ticks and price labels: what each section costs with the plan and picks right now
  function cfgSecSync(p){
    var cost = function(x){ return x.price || PRICING.addonSection; }, free = p.live ? p.adds.slice().sort(function(a, b){ return cost(b) - cost(a); }).slice(0, PRICING.liveAddons).map(function(x){ return x.id; }) : [];
    document.querySelectorAll('#cfgSections [data-sec]').forEach(function(i){
      var x = SECTIONS.filter(function(y){ return y.id === i.getAttribute('data-sec'); })[0], b = i.parentNode.querySelector('.badge');
      var inc = x.tier === 'base' || p.open || free.indexOf(x.id) !== -1, left = !inc && p.live && !has(x.id) && p.free < PRICING.liveAddons;
      i.checked = has(x.id); b.className = 'badge ' + (inc || left ? 'base' : 'add'); b.textContent = inc ? 'Included' : left ? 'Free pick' : '+' + money(cost(x));   // Free pick: Live still has an included add-on to choose
    });
    var w = $('cfgWeek'); if (w) { var on = p.open || p.live, wb = w.querySelector('.badge'); w.classList.toggle('on', on); wb.className = 'badge ' + (on ? 'base' : 'add'); wb.textContent = on ? 'Included' : 'Live and Premier'; }
    var all = SECTIONS.every(function(x){ return has(x.id); }), bare = tierIds('base').length === state.sections.length && !p.adds.length;
    document.querySelectorAll('[data-every]').forEach(function(b){
      b.setAttribute('aria-pressed', String(b.getAttribute('data-every') ? p.open && all && state.custom : !p.open && !p.live && bare && !state.insights && !state.signature && !state.custom && state.theme === THEMES[0].id));
    });
  }
  // All on = Premier with every section and Your Home look. All off = Essential at its lowest price: core sections, first theme, no extras
  function every(on){
    pickPlan.before = null; state.plan = on ? 'open' : 'guide'; state.theme = on ? GUIDE_CONFIG.theme : THEMES[0].id;
    state.custom = state.signature = state.insights = !!on; setSections(on ? SECTIONS.map(function(x){ return x.id; }) : tierIds('base'));
    apply(); hlRedraw();
  }

  function setSections(ids){ state.sections = SECTIONS.map(function(x){ return x.id; }).filter(function(id){ return ids.indexOf(id) !== -1; }); }
  // UX3 (Dec 27): one long page became three steps, plus Demo on the sales sample. The price stays at the bottom; its lines open on a tap.
  var CF = [['plan', 'Plan'], ['look', 'Look'], ['sec', 'Sections'], ['demo', 'Demo']];
  function cfgPages(){
    var b = $('cfgBuild'), foot = document.querySelector('.cfg-foot'), at = 'plan'; if (!b) return;
    [].forEach.call(b.children, function(x){
      if (x.tagName === 'H3') { var t = x.textContent; at = /^Plan/.test(t) ? 'plan' : /^Theme/.test(t) ? 'look' : /^What/.test(t) ? 'sec' : at; }
      if (!x.classList.contains('cfg-nav') && !x.classList.contains('cfg-nextrow')) x.setAttribute('data-cf', x.id === 'cfgDemo' ? 'demo' : at);
    });
    if (b.querySelector('.cfg-nav')) return;
    var L = CF.filter(function(x){ return x[0] !== 'demo' || $('cfgDemo'); });
    b.insertAdjacentHTML('afterbegin', '<div class="tw-tabs cfg-nav" role="group" aria-label="Steps">' + L.map(function(x){ return '<button type="button" data-cfp="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>');
    b.insertAdjacentHTML('beforeend', '<div class="cfg-nextrow"><button type="button" class="cfg-next"></button></div>');
    foot.insertAdjacentHTML('afterbegin', '<button type="button" class="cfg-more" aria-expanded="false" aria-controls="cfgLines">What\'s in the price</button>'); $('cfgLines').hidden = true;
    foot.querySelector('.cfg-more').addEventListener('click', function(){ var o = $('cfgLines').hidden; $('cfgLines').hidden = !o; this.setAttribute('aria-expanded', String(o)); this.textContent = o ? 'Hide the details' : 'What\'s in the price'; });
    b.addEventListener('click', function(e){ var t = e.target.closest('[data-cfp],.cfg-next'); if (t) cfgPage(t.getAttribute('data-cfp') || t.getAttribute('data-to')); });
    cfgPage('plan');
  }
  function cfgPage(k){
    var b = $('cfgBuild'), n = { plan: ['look', 'Next: pick a look'], look: ['sec', 'Next: choose sections'] }[k], x = b.querySelector('.cfg-next'); b.setAttribute('data-pg', k);
    b.querySelectorAll('[data-cfp]').forEach(function(t){ t.setAttribute('aria-pressed', String(t.getAttribute('data-cfp') === k)); });
    x.parentNode.hidden = !n; if (n) { x.textContent = n[1] + ' ›'; x.setAttribute('data-to', n[0]); }
    b.parentNode.scrollTop = 0;
  }
  function tierIds(t){ return SECTIONS.filter(function(x){ return x.tier === t; }).map(function(x){ return x.id; }); }
  // Dec 22: Premier includes every section, so choosing it ticks them all. Going back to Essential or Live brings back
  // the add-ons picked before, or none, so the price shown is that plan's own.
  function pickPlan(id){
    var was = state.plan; state.plan = id; if (was === id) return apply();
    if (id === 'open') { pickPlan.before = state.sections.slice(); setSections(SECTIONS.map(function(x){ return x.id; })); }
    else if (was === 'open') setSections(pickPlan.before || tierIds('base'));
    apply();
  }
  $('cfgSections').addEventListener('click', function(e){
    var b = e.target.closest('[data-all]'); if (!b) return;
    var ids = buildSecs[b.getAttribute('data-all')], other = state.sections.filter(function(id){ return ids.indexOf(id) === -1; });
    // Explore Deep Creek and Help come with every guide, so Clear leaves them on
    setSections(other.concat(b.getAttribute('data-on') ? ids : ids.filter(function(id){ return id === 'local' || id === 'help'; }))); apply();
  });

  function copy(text, btn){
    var done = function(){ var o=btn.textContent; btn.textContent='Copied!'; setTimeout(function(){btn.textContent=o;},1500); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function(){ prompt('Copy this:', text); });
    else prompt('Copy this:', text);
  }

  if (showCfg){
    buildPanel();
    $('cfgOpen').hidden = false;
    var open = function(){ document.body.classList.add('cfg-open'); };
    var close = function(){ document.body.classList.remove('cfg-open'); };
    $('cfgOpen').addEventListener('click', open);
    try { if (sessionStorage.getItem('dclguide-demo-open')) { sessionStorage.removeItem('dclguide-demo-open'); open(); if ($('cfgDemo')) cfgPage('demo'); } } catch (x) {}
    $('cfgClose').addEventListener('click', close);
    $('cfgScrim').addEventListener('click', close);
    document.addEventListener('keydown', function(e){ if(e.key==='Escape') close(); });
    $('cfgShare').addEventListener('click', function(){ copy(location.href, this); });
    function summary(){
      var p = price();
      var secs = SECTIONS.filter(function(s){return has(s.id);}).map(function(s){return s.name;});
      return {
        theme: p.theme.name + (p.sigOn ? ' + Signature look' : '') + (p.ownCost ? ' + Your Home look' : ''),
        sections: secs.join(', '),
        plan: p.plan.name,
        insights: p.open ? 'Included' : (state.insights ? 'Yes' : 'No'),
        concierge: p.open ? 'Included' : 'No',
        monthly: p.monthly ? money(p.monthly) + '/mo' : 'None',
        estimate: money(p.total) + ' one-time' + (p.monthly ? ' + ' + money(p.monthly) + '/mo' : ''),
        link: location.href,
        text: 'Theme: '+p.theme.name+(p.sigOn?' + Signature look':'')+(p.ownCost?' + Your Home look':'')+'\nSections: '+secs.join(', ')+
              '\nPlan: '+p.plan.name+(p.insOn ? ' · Guest Insights' : '')+(p.conOn ? ' · Trip Concierge' : '')+
              '\nEstimate: '+money(p.total)+' one-time'+(p.monthly ? ' + '+money(p.monthly)+'/month' : '')
      };
    }
    // Open the request form, filled with the current setup
    $('cfgSummary').addEventListener('click', function(){
      var s = summary();
      $('rqSetup').value = s.text; $('rqTheme').value = s.theme; $('rqSections').value = s.sections;
      $('rqPlan').value = s.plan; $('rqIns').value = s.insights; $('rqCon').value = s.concierge; $('rqMonthly').value = s.monthly; $('rqEstimate').value = s.estimate; $('rqLink').value = s.link;
      $('rqSum').textContent = 'Your setup\n' + s.text;
      $('rqMsg').innerHTML = ''; $('rqMsg').className = '';
      document.body.classList.add('cfg-req');
      document.querySelector('.cfg-foot').hidden = true;
      $('cfgPanel').querySelector('.cfg-body').scrollTop = 0;
      setTimeout(function(){ $('rqName').focus(); }, 50);
    });
    $('rqBack').addEventListener('click', function(){
      document.body.classList.remove('cfg-req');
      document.querySelector('.cfg-foot').hidden = false;
    });
    // Submit to Netlify Forms (works once the page is hosted on Netlify)
    $('rqForm').addEventListener('submit', function(e){
      e.preventDefault();
      var btn = $('rqSend'), msg = $('rqMsg');
      btn.disabled = true; btn.textContent = 'Sending…';
      var body = new URLSearchParams(new FormData(this)).toString();
      fetch('/', { method:'POST', headers:{'Content-Type':'application/x-www-form-urlencoded'}, body: body })
        .then(function(r){ if(!r.ok) throw new Error(r.status);
          msg.className = 'rq-msg ok';
          msg.textContent = 'Thanks! Your request is in. We’ll be in touch within 1–2 business days.';
          $('rqForm').querySelectorAll('input:not([type=hidden]),select,textarea').forEach(function(f){ f.disabled = true; });
          btn.textContent = 'Sent';
        })
        .catch(function(){
          msg.className = 'rq-msg err';
          msg.innerHTML = 'Sorry, that didn’t go through. Please email us at <a href="mailto:hello@deepcreeklakehosts.com">hello@deepcreeklakehosts.com</a> and paste your setup.';
          btn.disabled = false; btn.textContent = 'Send request';
        });
    });
  } else {
    $('cfgPanel').hidden = true; $('cfgScrim').hidden = true;
  }

  /* ---------- TRIP PLANNER ----------
     Plans come from the tourism site's Trip Planner (data/plans.json, edited in hub-admin's 🗓 Plans tab)
     and every stop is a real hub listing, so names, phones, websites and drive times stay current.
     A host can pick and order plans: GUIDE_CONFIG.tripPlans = ['plan-003','plan-005']. */
  var SITE_URL = 'https://deepcreeklake-tourism.netlify.app';
  var TP = { plans: null, status: 'loading' };
  var tp = { type: null, days: 2, picked: false };   // picked: the guest chose a day count (otherwise it follows their stay dates)
  var TP_MAX = 7;
  var SEASON_OF = ['Winter','Winter','Spring','Spring','Spring','Summer','Summer','Summer','Fall','Fall','Fall','Winter'];
  // The stay's dates (from the host's guest link or the guest), if set and not over. Safe to call before the app layout starts.
  function tpStay(){ try { return (typeof GS !== 'undefined' && GS && typeof gsStay === 'function') ? gsStay() : null; } catch (x) { return null; } }
  function tpStayDays(){ var s = tpStay(); if (!s || !s.to) return 0; return Math.max(1, Math.min(TP_MAX, Math.round((isoDate(s.to) - isoDate(s.from)) / 864e5) + 1)); }
  // Season follows the stay when there is one (a June booking opened in May gets summer plans)
  function tpMonth(){ if (gsSeasonISO()) return isoDate(gsSeasonISO()).getMonth(); var s = tpStay(); return s ? isoDate(s.from).getMonth() : new Date().getMonth(); }
  // Out of season on a date? Returns the season text ("Memorial Day–Labor Day", "Summer") or '' (Dec 16)
  function gsSeasonOff(l, iso){
    if (!l) return '';
    iso = gsSeasonISO() || iso || (window.EventUtils ? EventUtils.localISO() : new Date().toISOString().slice(0, 10));
    var H = window.DCLHours;
    if (l.seasonalDates && H) { var r = H.inSeason(l.seasonalDates, iso); if (r === false) return l.seasonalDates; if (r === true) return ''; }
    var ss = l.seasons || [];
    if (ss.length && ss.length < 4 && ss.indexOf(SEASON_OF[+iso.slice(5, 7) - 1]) === -1) return ss.join(', ');
    return '';
  }
  function gsOutdoor(l){ return !!l && l.indoor === false && l.category !== 'dining' && l.category !== 'services' && l.category !== 'lodging'; }
  function tpInSeason(p){ return !(p.seasons || []).length || p.seasons.indexOf(SEASON_OF[tpMonth()]) !== -1; }
  // Hub picks: ski plans go last while Wisp's report says the slopes are closed
  function tpHub(){
    var shut = SLOPES && SLOPES.status && SLOPES.status !== 'open', ski = function(p){ return /\bski|snowboard/i.test(p.name); };
    if (gsJustOpened()) return TP.plans.filter(ski).concat(TP.plans.filter(function(p){ return !ski(p); }));   // Wisp has just opened: ski plans first (Dec 27)
    return shut ? TP.plans.filter(function(p){ return !ski(p); }).concat(TP.plans.filter(ski)) : TP.plans;
  }
  // The planner opened on a ski plan before Wisp's report arrived, and the guest hasn't picked one: show the next plan instead
  function tpFirst(){ if (!TP.auto || tp.type !== TP.auto || !TP.plans || !TP.plans.length) return; var f = tpHub()[0].id; if (f !== tp.type) { tp.type = TP.auto = f; tpRender(); } }
  function tpPlan(id){ return (TP.plans || []).filter(function(p){ return p.id === id; })[0] || null; }
  function tpFind(re){ return (TP.plans || []).filter(function(p){ return re.test(p.name + ' ' + (p.bestFor || []).join(' ')); })[0] || null; }
  function loadPlans(){
    var src = GUIDE_CONFIG.plans || (SITE_URL + '/data/plans.json'), KEY = 'dclplans:' + src;
    function use(j){
      var all = (j.dcl_plans || j.plans || []).filter(function(p){ return p.status !== 'draft' && (p.days || []).length; });
      // The check-out day plan (A43) isn't a trip type: it's offered for the last day, one route home at a time
      TP.checkout = all.filter(function(p){ return p.type === 'checkout'; })[0] || null;
      all = all.filter(function(p){ return p.type !== 'checkout'; });
      var want = GUIDE_CONFIG.tripPlans;
      // Every plan ticked = "all plans", so keep the in-season order (Dec 16: the wizard saved all ticked in file order)
      if (want && want.length && all.every(function(p){ return want.indexOf(p.id) !== -1; })) want = null;
      if (want && want.length) all = want.map(function(id){ return all.filter(function(p){ return p.id === id; })[0]; }).filter(Boolean);
      else {   // in season first; within that, plans made for this season before all-year ones (Dec 16: no summer plan in December)
        var ins = all.filter(tpInSeason).map(function(p, i){ return { p: p, i: i, n: (p.seasons || []).length || 4 }; })
          .sort(function(a, b){ return a.n - b.n || a.i - b.i; }).map(function(x){ return x.p; });
        all = ins.concat(all.filter(function(p){ return !tpInSeason(p); }));
      }
      TP.plans = all;
    }
    feedFetchJSON(src)
      .then(function(j){ use(j); TP.status = 'loaded'; try { localStorage.setItem(KEY, JSON.stringify(j)); } catch (x) {} })
      .catch(function(){ var c = null; try { c = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (x) {} if (c) { use(c); TP.status = 'cached'; } else TP.status = 'failed'; })
      .then(function(){ if (TP.plans && TP.plans.length && !tpPlan(tp.type)) { tp.type = tpHub()[0].id; TP.auto = tp.type; } tpRender(); gsData(); });
  }
  var HUB_BY_ID = null, HUB_BY_LIST = null;
  function hubById(id){
    if (!HUB.list) return null;
    if (HUB_BY_LIST !== HUB.list) { HUB_BY_ID = {}; HUB.list.forEach(function(l){ HUB_BY_ID[l.id] = l; }); HUB_BY_LIST = HUB.list; }
    return HUB_BY_ID[id] || null;
  }
  // Plan notes often start with the business name ("Shop N Save — grab groceries…"); the card already shows it
  function tpNote(l, note){
    note = String(note || '');
    var i = note.indexOf(' — '), w = (l.name.toLowerCase().match(/[a-z0-9]{4,}/) || [])[0];
    if (i > 0 && i < 70 && w && note.slice(0, i).toLowerCase().indexOf(w) !== -1) note = note.slice(i + 3);
    return note.charAt(0).toUpperCase() + note.slice(1);
  }
  function tpStopL(id, time, note, iso){
    var l = hubById(id); if (!l || l.status === 'closed') return '';
    var m = driveMin(l), sp = !!(l.sponsor && (l.sponsor.tier === 'sponsored' || l.sponsor.label === 'Sponsored'));
    var off = gsSeasonOff(l, iso);
    var meta = [sp ? 'Sponsored' : '', l.type || l.subcategory || '', m ? 'about ' + m + ' min drive' : '', l.status === 'temporarily-closed' ? 'temporarily closed: call first' : ''].filter(Boolean).join(' · ');
    var flag = off ? '<span class="tp-flag off">Closed for the season (' + _hesc(off) + ')</span>' : gsOutdoor(l) ? '<span class="tp-flag wx">Weather permitting</span>' : '';
    var ph = String(l.phone || '').replace(/[^0-9]/g, ''), web = /^https?:\/\//i.test(l.website || '') ? l.website : '', acts = '';
    if (ph.length === 10 || ph.length === 11) acts += '<a href="tel:' + ph + '">Call ' + _hesc(l.phone) + '</a>';
    if (web) acts += '<a href="' + _hesc(web) + '" target="_blank" rel="noopener">Website</a>';
    if (l.lat != null && l.lng != null) acts += '<a href="https://www.google.com/maps/dir/?api=1&destination=' + l.lat + ',' + l.lng + '" target="_blank" rel="noopener">Directions</a>';
    return '<div class="tp-stop"><div class="tp-time">' + _hesc(time || '') + '</div><div><div class="tp-name">' + _hesc(l.name) + '</div>'
      + (meta ? '<div class="tp-meta">' + _hesc(meta) + '</div>' : '') + flag + (note ? '<p class="tp-tip">' + _hesc(tpNote(l, note)) + '</p>' : '')
      + (acts ? '<div class="tp-acts">' + acts + '</div>' : '') + '</div>' + mlBtn(tpItem(l, time, iso), true) + '</div>';
  }
  // A plan stop as a saveable item: on its day of the stay when the guide knows the dates, otherwise a place to try
  function tpItem(l, time, iso){ return iso ? { k: 'place', id: l.id, iso: iso, time: time || '', name: l.name } : { k: 'place', id: l.id, name: l.name }; }
  function tpSaveDay(btn){
    var items = JSON.parse(btn.getAttribute('data-ml-day') || '[]'), added = 0;
    items.forEach(function(it){ if (!mlHas(it)) { it.saved = new Date().toISOString(); ML.push(it); added++; gsTrack('save', it); } });
    mlSave(); mlBadge(); tpRender(); mlWirePicks(); mlToast(added ? added + ' saved to My list' : 'Already in My list');
  }


  /* ---------- CENTRAL HUB ----------
     Trip plan stops are hub listing ids. Live hub data fills in name, type, phone,
     website and drive time; anything set locally (like a tip) stays. If the hub can't be
     reached, the last copy this browser saw is used, then the local fallback text. */
  /* Free data feed (ROADMAP A39): the site's public data files are also served by jsDelivr from the
     dcl-events-feed repo, updated ~10 min after a hub-admin save with no Netlify deploy. A guide that points at
     the site's /data/<file>.json reads the feed first and falls back to the site's own copy. */
  var FEED_BASE = window.GS_FEED || 'https://cdn.jsdelivr.net/gh/chuckschardong/dcl-events-feed@main/';   // lock.js points this at the newest published version (GD24)
  function feedFetchJSON(url){
    var m = /^https:\/\/deepcreeklake-tourism\.netlify\.app\/data\/(listings|plans|faq|sky|specials|facts|events|holiday-hours)\.json$/.exec(url || '');
    function get(u){ return fetch(u, { cache:'no-cache' }).then(function(r){ if (!r.ok) throw new Error(r.status); return r.json(); }); }
    if (!m) return get(url);
    return get(FEED_BASE + m[1] + '.json?v=' + Math.floor(Date.now() / 6e5)).catch(function(){ return get(url); });
  }
  var HUB = { status: GUIDE_CONFIG.hub ? 'loading' : 'off', missing: [] };
  function nearRoad(l, rd){
    var best = null, bd = 0.5;
    (HUB.list || []).forEach(function(x){
      if (x.id === l.id || x.pinFixed || rd[x.id] == null || x.lat == null) return;
      var d = 69 * Math.sqrt(Math.pow(x.lat - l.lat, 2) + Math.pow((x.lng - l.lng) * 0.77, 2)); if (d < bd) { bd = d; best = rd[x.id]; }
    });
    return best;
  }
  function driveMin(l){
    var rd = GUIDE_CONFIG.roads && GUIDE_CONFIG.roads.mi, moved = rd && l && l.pinFixed && l.pinFixed >= String(GUIDE_CONFIG.roads.at || ''), mi = rd && l && !moved ? rd[l.id] : null;   // a distance measured to a pin that was later corrected doesn't count
    if (rd && l && mi == null && l.lat != null) mi = nearRoad(l, rd);   // moved pin, or added after the guide was built: borrow the closest neighbor's measured distance (within half a mile)
    if (mi != null) { var rm = mi / 10; return Math.max(2, Math.round(Math.min(rm, 10) * 2 + Math.max(0, rm - 10) * 4 / 3) + 2); }   // GD2 (Dec 16): road miles x10, measured at build; ~30 mph for the first 10 miles, 45 after that (Dec 26: Canaan Valley showed 95 minutes), + 2 min to park
    var rr = GUIDE_CONFIG.rental; if (!rr || l.lat == null) return null;
    var R = 3958.8, toR = Math.PI/180, dLat = (l.lat-rr.lat)*toR, dLng = (l.lng-rr.lng)*toR;
    var a = Math.sin(dLat/2)*Math.sin(dLat/2) + Math.cos(rr.lat*toR)*Math.cos(l.lat*toR)*Math.sin(dLng/2)*Math.sin(dLng/2);
    var miles = 2*R*Math.asin(Math.sqrt(a)) * 1.35;          // road distance is roughly 1.35x straight-line here
    return Math.max(2, Math.round(miles / (l.outsideArea ? 45 : 32) * 60));   // about 32 mph on local roads, 45 on the highways to Cumberland or Morgantown
  }
  function hubContactCard(l) {
    // Build a rich contact card for a service listing
    var html = '<div style="margin-bottom:14px;padding-bottom:14px;border-bottom:1px solid var(--line)">';
    var nameStr = '<b>' + _hesc(l.name) + '</b>';
    var distStr = '';
    var m = driveMin(l);
    if (m) distStr = ' <span style="color:var(--muted);font-size:.88em">(~' + m + ' min)</span>';
    html += '<div style="margin-bottom:4px">' + nameStr + distStr;
    if (l.tags && l.tags.indexOf('24 Hours') !== -1 && !(l.hours && window.DCLHours)) html += ' <span style="font-size:.8em;color:#2e7d32;font-weight:600">· 24 hrs</span>';
    html += '</div>';
    if (l.address) html += '<div style="font-size:.9em;color:var(--muted)">' + _hesc(l.address) + (l.town && l.address.indexOf(l.town) === -1 ? ', ' + _hesc(l.town) : '') + '</div>';
    if (l.description && /^(Medical|Doctors|Physical Therapy|Dental|Pharmacy)/.test(l.subcategory || '')) html += '<div style="font-size:.9em;margin-top:2px">' + _hesc(l.description) + '</div>';
    var contacts = [];
    if (l.phone) contacts.push('<a href="tel:' + _hesc(l.phone.replace(/[^0-9+]/g,'')) + '" style="color:var(--gold)">' + _hesc(l.phone) + '</a>');
    if (l.website) contacts.push('<a href="' + _hesc(l.website) + '" target="_blank" rel="noopener" style="color:var(--gold)">Website ↗</a>');
    if (contacts.length) html += '<div style="font-size:.9em;margin-top:3px">' + contacts.join(' &nbsp;·&nbsp; ') + '</div>';
    if (l.hours && window.DCLHours) {
      // Open now / opens later / closed for the season — same wording as the site (js/hours.js, ROADMAP A51)
      var H = window.DCLHours, hp = H.parse(l.hours), shut = hrsClosed(l), st = shut ? null : H.statusOf(l.id, hp, H.now(), l.seasonalDates), tx = hrsText(l);
      var all = !shut && hp && hp.every(function(d){ return d.length === 1 && d[0][0] === 0 && d[0][1] === 1440; });
      if (all) html += '<div style="font-size:.85em;margin-top:3px;color:#2e7d32;font-weight:600">Open 24 hours</div>';
      else if (tx) html += '<div style="font-size:.85em;margin-top:3px;color:' + (st && st.open && !st.hol ? '#2e7d32' : 'var(--muted)') + ';font-weight:' + (st && st.open ? 600 : 400) + '">' + _hesc(tx) + (shut || st && st.open ? '' : st && st.txt ? '' : ' · today ' + _hesc(H.todayText(H.week(l.id, hp)))) + '</div>';
    } else if (l.hours) {
      // Format pipe-separated hours into a compact display
      var today = new Date().toLocaleDateString('en-US',{weekday:'long'});
      var hParts = l.hours.split('|').map(function(s){return s.trim();});
      var todayLine = hParts.filter(function(s){return s.indexOf(today)===0;})[0];
      if (todayLine) html += '<div style="font-size:.85em;color:var(--muted);margin-top:3px">Today: ' + _hesc(todayLine.replace(today+': ','')) + '</div>';
    }
    html += '</div>';
    return html;
  }
  function _hesc(s) {
    if (!s) return '';
    return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }
  function hubFillSection(elId, listings, fallback) {
    var el = document.getElementById(elId);
    if (!el) return;
    if (!listings.length) return; // keep fallback text
    var html = listings.map(hubContactCard).join('');
    el.innerHTML = html;
    var last = el.lastElementChild; if (last) last.style.cssText = '';   // no line under the last one
  }

  /* ---------- LIVE ALERTS, ROADS AND WEBCAMS (ROADMAP GD37 + GD38, Dec 23) ---------- engine/roads.js does the work.
     Alerts are on every plan. The road screen is the Roads & winter travel section; guides built before Dec 23 are brought up to date here. */
  function rdPrep(){
    var s = document.getElementById('winter'), h = s && s.querySelector('h2');
    if (h && /^Winter travel$/i.test(gsClean(h.textContent))) { h.textContent = 'Roads & winter travel'; s.setAttribute('data-label', 'Roads & winter'); }
    if (s) s.querySelectorAll('a[href="https://chart.maryland.gov/"]').forEach(function(a){ if (!a.closest('#rdBox')) { var p = a.closest('p'); (p && gsClean(p.textContent) === gsClean(a.textContent) ? p : a).remove(); } });
    var c = s && s.querySelector('.wrap > .card'); if (c && !c.querySelector('h3')) c.insertAdjacentHTML('afterbegin', '<h3>Getting to the house in snow</h3>');
    var el = document.createElement('script'); el.src = GS_ENGINE_BASE + 'roads.js' + (window.GS_V || '');
    el.onload = function(){
      var r = GUIDE_CONFIG.rental || {};
      GSRoads.start({ gi: gi, esc: gsEsc, loc: { lat: r.lat || 39.53, lng: r.lng || -79.35 }, demo: GS_DEMO.on ? GS_DEMO.alert : '', chev: '<span class="gs-chev">' + gi('chevron-down', 18) + '</span>',
        stay: gsStay, wx: function(){ return WX; }, snow: isSnow, fmt: gsFmt, avail: gsAvail, min: driveMin, listings: function(){ return (HUB.list || []).filter(function(l){ return l.status === 'open' || !l.status; }); },
        busy: function(){ return GS.area === 'hosts'; }, changed: function(){ if (!GS.topic && GS.area === 'home') gsRenderHome(); } });
    };
    document.head.appendChild(el);
  }
  function applyHub(listings){
    var OH = window.DCLHours; if (OH && !OH.statusOf) { OH.statusOf = function(id, h, n, s){ return OH.status(h, n, s); }; OH.statusTextOf = function(id, h, n, s){ return OH.statusText(h, n, s); }; OH.week = function(id, h){ return h; }; }   // an older copy of hours.js
    HUB.list = listings; plLinks(); if (window.GSRoads) GSRoads.draw();
    var byId = {}; listings.forEach(function(l){ byId[l.id] = l; });
    HUB.missing = []; HUB.unverified = [];
    // Trip plan stops are matched to the hub when the planner draws (closed or missing stops are skipped and reported)
    document.body.setAttribute('data-hub-missing', HUB.missing.join(','));
    document.body.setAttribute('data-hub-unverified', HUB.unverified.join(','));

    // Populate Help & Pets sections from hub listings by subcategory
    var open = listings.filter(function(l){ return l.status !== 'closed' && l.category === 'services'; });
    var vets     = open.filter(function(l){ return l.subcategory === 'Veterinary & Pets' || l.subcategory === 'Veterinary' || l.subcategory === 'Pet Services'; });
    var medical  = open.filter(function(l){ return l.subcategory === 'Medical' || l.subcategory === 'Medical & Urgent Care'; });
    var pharmacy = open.filter(function(l){ return l.subcategory === 'Pharmacy' || l.subcategory === 'Pharmacy & Health'; });
    var grocery  = open.filter(function(l){ return l.subcategory === 'Grocery' || l.subcategory === 'Grocery & Food'; });
    // Sort each group: outsideArea=false first, then by name
    function sortSvc(a, b) { return (a.outsideArea ? 1 : 0) - (b.outsideArea ? 1 : 0) || a.name.localeCompare(b.name); }
    hubFillSection('hub-vets-body',    vets.sort(sortSvc));
    // GD31: health listings run emergency rooms first, then nearest first; places outside the county go last
    function isER(l) { return (l.tags || []).indexOf('Emergency') !== -1; }
    function sortNear(a, b) { return (a.outsideArea ? 1 : 0) - (b.outsideArea ? 1 : 0) || (isER(b) ? 1 : 0) - (isER(a) ? 1 : 0) || (driveMin(a) || 999) - (driveMin(b) || 999) || a.name.localeCompare(b.name); }
    function bySub(n) { return open.filter(function(l){ return l.subcategory === n; }).sort(sortNear); }
    hubFillSection('hub-medical-body', medical.sort(sortNear));
    // Pharmacy and grocery share one panel, pharmacies first
    hubFillSection('hub-grocery-body', pharmacy.sort(sortNear).concat(grocery.sort(sortSvc)));
    // These groups are added under the hospital list, and only when the hub has listings for them
    var after = document.getElementById('hub-medical-body'); after = after && after.closest('details');
    if (after) [['hub-doctors-body', 'Doctors & clinics', 'Doctors & Clinics'], ['hub-therapy-body', 'Physical therapy & rehab', 'Physical Therapy & Rehab'], ['hub-dental-body', 'Dentists & eye care', 'Dental & Eye Care']].forEach(function(g){
      var ls = bySub(g[2]), body = document.getElementById(g[0]), box = body && body.closest('details');
      if (!ls.length) { if (box) box.remove(); return; }
      if (!box) {
        box = document.createElement('details');
        box.innerHTML = '<summary>' + _hesc(g[1]) + (typeof gi === 'function' && document.querySelector('.gs-chev') ? '<span class="gs-chev">' + gi('chevron-down', 18) + '</span>' : '') + '</summary><div class="body" id="' + g[0] + '"></div>';
        after.parentNode.insertBefore(box, after.nextSibling);
      }
      after = box;
      hubFillSection(g[0], ls);
    });
    hmSet(open);
  }
  /* GD34 (Dec 22): "What's nearest" on Help & emergencies. Closest emergency room, urgent care and pharmacy, then a map of
     every health listing. The map loads only when a guest scrolls to it (gsMapDraw, GD18). Buttons are also the color key. */
  var HM = { list: [], on: { er: 1, uc: 1, rx: 1 } };
  var HM_KIND = [['er', 'Emergency rooms', '#b42318', 'H'], ['uc', 'Urgent & walk-in care', '#b45309', 'U'], ['rx', 'Pharmacies', '#1f7a3d', 'P'], ['dr', 'Doctors', '#1d5fa8', 'D'], ['pt', 'Physical therapy', '#6d3fb0', 'T'], ['de', 'Dentists & eyes', '#0f766e', 'E']];
  function hmKind(l){
    var c = l.subcategory || '';
    return /^Medical/.test(c) ? ((l.tags || []).indexOf('Emergency') !== -1 ? 'er' : 'uc') : /^Pharmacy/.test(c) ? 'rx' : c === 'Doctors & Clinics' ? 'dr' : c === 'Physical Therapy & Rehab' ? 'pt' : c === 'Dental & Eye Care' ? 'de' : '';
  }
  function hmSet(open){
    HM.list = open.map(function(l){ return { l: l, k: hmKind(l), m: driveMin(l) }; }).filter(function(x){ return x.k && x.l.lat != null; }).sort(function(a, b){ return (a.m || 999) - (b.m || 999); });
    hmRender();
  }
  function hmNear(k){   // the closest one open right now, or the closest one if none is
    var a = HM.list.filter(function(x){ return x.k === k; });
    return a.filter(function(x){ return dirOpen(x.l) === true; })[0] || a[0] || null;
  }
  function hmRender(){
    var med = document.getElementById('hub-medical-body'), first = med && med.closest('details'); if (!first) return;
    var box = $('hmBox'); if (!HM.list.length) { if (box) box.remove(); return; }
    if (!box) {
      box = document.createElement('div'); box.id = 'hmBox'; box.className = 'gs-card hm';
      box.innerHTML = '<h3>What\'s nearest to you</h3><div id="hmNear" class="hm-near"></div><div class="hm-key" id="hmKey" role="group" aria-label="Show on the map"></div><div class="gsm-box hm-map" id="hmMap" aria-label="Map of medical care and pharmacies"></div><p class="hm-note">Drive times are estimates in good weather. In an emergency, call 911 instead of driving.</p>';
      first.parentNode.insertBefore(box, first);
      box.addEventListener('click', function(e){
        var b = e.target.closest('[data-hm]'); if (!b) return;
        var k = b.getAttribute('data-hm'); HM.on[k] = HM.on[k] ? 0 : 1; b.setAttribute('aria-pressed', HM.on[k] ? 'true' : 'false'); hmMap();
      });
      if (window.IntersectionObserver) new IntersectionObserver(function(es){ if (es.some(function(x){ return x.isIntersecting; }) && !HM.seen) { HM.seen = true; hmMap(); } }, { rootMargin: '200px' }).observe($('hmMap'));
      else { HM.seen = true; }
    }
    $('hmNear').innerHTML = [['er', 'Emergency room'], ['uc', 'Urgent care'], ['rx', 'Pharmacy']].map(function(t){
      var x = hmNear(t[0]); if (!x) return ''; var l = x.l, day = hrsText(l);
      return '<div class="hm-n"><small>' + t[1] + '</small><b>' + _hesc(l.name) + '</b><span>' + [x.m ? '~' + x.m + ' min drive' : '', t[0] === 'er' ? 'Open 24 hours' : _hesc(day)].filter(Boolean).join(' · ') + '</span><span class="hm-a">'
        + '<a href="https://www.google.com/maps/dir/?api=1&amp;destination=' + encodeURIComponent(l.lat + ',' + l.lng) + '" target="_blank" rel="noopener" data-gs-track="directions" data-ml-lid="' + _hesc(l.id) + '">Directions</a>'
        + (l.phone ? '<a href="tel:' + _hesc(l.phone.replace(/[^0-9+]/g, '')) + '" data-gs-track="call" data-ml-lid="' + _hesc(l.id) + '">' + _hesc(l.phone) + '</a>' : '') + '</span></div>';
    }).join('');
    $('hmKey').innerHTML = HM_KIND.filter(function(k){ return HM.list.some(function(x){ return x.k === k[0]; }); }).map(function(k){
      return '<button type="button" data-hm="' + k[0] + '" aria-pressed="' + (HM.on[k[0]] ? 'true' : 'false') + '"><i style="background:' + k[2] + '">' + k[3] + '</i>' + _hesc(k[1]) + '</button>'; }).join('');
    if (HM.seen) hmMap();
  }
  function hmMap(){
    if (!$('hmMap')) return;
    var used = {}, shown = HM.list.filter(function(x){ return HM.on[x.k]; }), near = shown.filter(function(x){ return x.m && x.m <= 25; }).length;
    gsMapDraw('help', $('hmMap'), shown.map(function(x){
      var l = x.l, k = HM_KIND.filter(function(y){ return y[0] === x.k; })[0], at = l.lat.toFixed(4) + l.lng.toFixed(4), n = used[at] = (used[at] || 0) + 1;   // two offices in one building sit side by side
      return { lat: l.lat, lng: l.lng + (n - 1) * 0.0004, id: l.id, name: l.name, n: k[3], color: k[2], top: x.k === 'er',
        sub: [k[1].replace(/s$/, ''), x.m ? '~' + x.m + ' min drive' : '', x.k === 'er' ? 'Open 24 hours' : hrsText(l), l.phone].filter(Boolean).join(' · ') };
    }), { focus: near || shown.length });
  }
  function loadHub(){
    if (!GUIDE_CONFIG.hub) { document.body.setAttribute('data-hub-status','off'); return; }
    // the site's hours parser first (open now / tonight / closed for the season — ROADMAP A51); go on either way
    if (!window.DCLHours && !loadHub._h) { loadHub._h = true; loadSiteJs('hours.js', function(){ loadHub(); }); return; }
    if (!loadHub._hol) { loadHub._hol = true; feedFetchJSON(GUIDE_CONFIG.hub.replace(/listings\.json$/, 'holiday-hours.json')).then(function(j){ window.HUB_HOLIDAY = j; dirSpecials._m = null; if (HUB.list) applyHub(HUB.list); renderSpecials(); dirRender(); }).catch(function(){}); }   // posted holiday hours (GD44)
    var KEY = 'dclhub:' + GUIDE_CONFIG.hub;
    feedFetchJSON(GUIDE_CONFIG.hub)
      .then(function(j){
        HUB.status = 'loaded'; applyHub(j.dcl_listings || j.listings || []);
        try { localStorage.setItem(KEY, JSON.stringify(j)); } catch(e){}
      })
      .catch(function(){
        var cached = null; try { cached = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch(e){}
        if (cached) { HUB.status = 'cached'; applyHub(cached.dcl_listings || cached.listings || []); }
        else HUB.status = 'failed';
      })
      .then(function(){ document.body.setAttribute('data-hub-status', HUB.status); tpRender(); dirRender(); mlWirePicks(); if (typeof evRender === 'function' && EV && EV.all.length) { EV_LOC = {}; evRender(); } renderSpecials(); });
  }
  function tpChips(){
    var t = $('tpTypes'), d = $('tpDays');
    if (!t) return;
    t.innerHTML = (TP.plans ? tpHub() : []).map(function(p){ return '<button type="button" class="tp-chip" data-k="' + _hesc(p.id) + '" aria-pressed="' + (tp.type === p.id) + '">' + _hesc((p.emoji ? p.emoji + ' ' : '') + p.name) + '</button>'; }).join('');
    var cur = tpPlan(tp.type), max = cur ? TP_MAX : 0;
    if (!tp.picked) tp.days = tpStayDays() || Math.max(1, Math.min(2, cur ? cur.days.length : 2));   // match the stay, else the plan (up to 2)
    var ns = []; for (var n = 1; n <= max; n++) ns.push(n);
    d.innerHTML = ns.map(function(n){ return '<button type="button" class="tp-chip tp-n" data-n="' + n + '" aria-pressed="' + (tp.days === n) + '" aria-label="' + n + ' day' + (n > 1 ? 's' : '') + '">' + n + '</button>'; }).join('');
    $('tpDaysLbl').hidden = !max; d.hidden = !max;
  }
  /* Build an N-day trip: the chosen plan's days first, then days from other in-season plans
     (closest match first: shared "best for" and season, shorter plans first), never repeating a stop.
     A day that would lose most of its stops is skipped. Anything still missing becomes an open day. */
  function tpBuild(cur, n){
    var used = {}, out = [], ok = function(st){ var l = hubById(st.listingId); return l && l.status !== 'closed'; };
    function take(plan, day){
      var all = (day.stops || []).filter(ok), fresh = all.filter(function(st){ return !used[st.listingId]; });
      if (!fresh.length || (out.length && fresh.length < Math.ceil(all.length / 2))) return false;
      fresh.forEach(function(st){ used[st.listingId] = 1; });
      out.push({ plan: plan, title: day.title || '', stops: fresh });
      return true;
    }
    cur.days.forEach(function(day){ if (out.length < n) take(cur, day); });
    if (out.length < n) {
      var tags = (cur.bestFor || []).concat(cur.seasons || []);
      var others = (TP.plans || []).filter(function(p){ return p !== cur && tpInSeason(p); })
        .map(function(p, i){ var sc = (p.bestFor || []).concat(p.seasons || []).filter(function(t){ return tags.indexOf(t) !== -1; }).length; return { p: p, sc: sc, i: i }; })
        .sort(function(a, b){ return b.sc - a.sc || a.p.days.length - b.p.days.length || a.i - b.i; });
      others.forEach(function(o){ o.p.days.forEach(function(day){ if (out.length < n) take(o.p, day); }); });
    }
    while (out.length < n) out.push({ free: true });
    // A "…then home" day belongs on the last day of the trip, not in the middle
    var LAST = /\b(then home|heading home|going home|head home|drive home|last day|last morning|farewell|departure|check-?out)\b/i;
    var home = out.filter(function(d, i){ return d.title && LAST.test(d.title) && i < out.length - 1; });
    if (home.length === 1) { out.splice(out.indexOf(home[0]), 1); out.push(home[0]); }
    return out;
  }
  // "Fri, Dec 12" + that day's forecast, when the guest's stay dates are set
  function tpDayDate(i){
    var s = tpStay(); if (!s || !s.to) return null;
    var dt = isoDate(s.from); dt.setDate(dt.getDate() + i);
    var iso = dt.getFullYear() + '-' + (dt.getMonth() < 9 ? '0' : '') + (dt.getMonth() + 1) + '-' + (dt.getDate() < 10 ? '0' : '') + dt.getDate();
    if (s.to && iso > s.to) return null;
    var w = WX ? WX.filter(function(d){ return d.iso === iso; })[0] : null, wx = '';
    if (w) { var lab = wxIcon(w.code)[1], ic = typeof GS_ICONS !== 'undefined' && GS_ICONS && typeof GS_WX === 'function' ? gi(GS_WX(w.code), 16) : wxIcon(w.code)[0]; wx = '<span class="tp-wx" title="' + lab + '">' + ic + w.hi + '° / ' + w.lo + '°' + (isSnow(w) ? ' · snow' : isRain(w) ? ' · rain' : '') + '</span>'; }
    return { label: dt.toLocaleDateString('en-US', { weekday:'short', month:'short', day:'numeric' }), wx: wx, iso: iso };
  }
  /* Check-out day (ROADMAP A43): a late brunch + last stops by the road home. Each "day" of the checkout plan is a
     route ("Heading east on I-68 (…)"); the guest picks theirs. Closed listings drop out like everywhere else. */
  function tpRouteShort(t){ var m = /heading (\w+) on ([^(]+)/i.exec(t || ''); return m ? m[1].charAt(0).toUpperCase() + m[1].slice(1) + ' · ' + m[2].trim() : (t || 'Route'); }
  /* ---------- BEST NIGHTS FOR STARS (ROADMAP N2, 2026-12-15) ----------
     Ranks the nights of the stay (or the next few nights, with no dates set) for stargazing.
     Within about a week the score uses the cloud forecast (js/night-sky.js); further out it can
     only use the moon, so those nights say so. Fails quietly when night-sky.js can't load. */
  var TP_SKY_LOADING = false;
  function tpStarNights(){
    var s = tpStay(), from = s ? s.from : gsToday(), n = s && s.to ? Math.max(1, Math.round((isoDate(s.to) - isoDate(from)) / 864e5)) : Math.max(2, tp.days || 3);
    var out = [], dt = isoDate(from);
    for (var i = 0; i < Math.min(n, 14); i++) { var d = new Date(dt); d.setDate(dt.getDate() + i); out.push(d.getFullYear() + '-' + (d.getMonth() < 9 ? '0' : '') + (d.getMonth() + 1) + '-' + (d.getDate() < 10 ? '0' : '') + d.getDate()); }
    return { dates: out, stay: !!s };
  }
  function tpStars(){
    if (!window.NightSky) {
      if (!TP_SKY_LOADING && typeof loadSiteJs === 'function') { TP_SKY_LOADING = true; loadSiteJs('night-sky.js', function(ok){ if (ok && window.NightSky) tpRender(); }); }
      return '';
    }
    var loc = GUIDE_CONFIG.rental || { lat: 39.529, lng: -79.381 }, W = tpStarNights(), today = gsToday();
    var rows = W.dates.filter(function(d){ return d >= today; }).map(function(iso){
      var f = SKY && SKY.nights ? SKY.nights.filter(function(x){ return x.date === iso && x.score != null; })[0] : null;
      if (f) return { iso: iso, score: f.score, emoji: f.emoji, label: f.label, text: f.text, fc: true, showers: f.showers || [] };
      // moon only: share of full darkness with no moon in the sky
      var nt = NightSky.nightOf(iso, loc.lat, loc.lng), dark = nt.steps.filter(function(x){ return x.dark; });
      var free = dark.filter(function(x){ return x.moonAlt <= 0 || nt.moon.pct < 8; }).length, hrs = Math.round(free / 6);
      var sc = dark.length ? Math.round(100 * free / dark.length) : 0;
      return { iso: iso, score: sc, emoji: sc >= 80 ? '🌑' : sc >= 40 ? '🌗' : '🌕', label: sc >= 80 ? 'Dark sky' : sc >= 40 ? 'Some moonlight' : 'Bright moon',
        text: (nt.moon.pct < 8 ? 'No moon' : nt.moon.pct + '% moon') + (hrs ? ', about ' + hrs + ' hour' + (hrs === 1 ? '' : 's') + ' of moon-free darkness' : ', up most of the night') + '. ' + ((isoDate(iso) - isoDate(today)) / 864e5 > 7 ? 'Clouds can\'t be forecast this far out.' : 'No cloud forecast right now.'), fc: false, showers: [] };
    });
    if (!rows.length) return '';
    var best = rows.slice().sort(function(a, b){ return b.score - a.score || (a.iso < b.iso ? -1 : 1); }).slice(0, Math.min(3, rows.length));
    if (best[0].score < 20 && best[0].fc) return '<div class="card tp-stars"><h3>✨ Best nights for stars</h3><p class="tp-note">Clouds look likely every night ' + (W.stay ? 'of your stay' : 'this week') + ', so it may not be a stargazing trip. Check back: forecasts change.</p></div>';
    return '<div class="card tp-stars"><h3>✨ Best nights for stars ' + (W.stay ? 'during your stay' : 'coming up') + '</h3><ol>'
      + best.map(function(r){
          var sh = r.showers.slice().sort(function(a, b){ return Math.abs(a.daysToPeak) - Math.abs(b.daysToPeak); })[0];
          return '<li><b>' + gsFmt(r.iso) + '</b> <span class="tp-star-sc">' + r.emoji + ' ' + _hesc(r.label) + (r.fc ? ' · ' + r.score + '/100' : '') + '</span><br><small>' + _hesc(r.text)
            + (sh ? ' 🌠 ' + _hesc(sh.name) + ' meteor shower' + (sh.daysToPeak === 0 ? ' peaks tonight.' : ' is active.') : '') + '</small></li>';
        }).join('') + '</ol><p class="tp-note">Get away from house and dock lights, give your eyes 20 minutes to adjust, and use a red light.</p></div>';
  }
  // planned: ids of the stops already in the trip. They are left out here, so nothing repeats (Dec 25), unless that would empty the route.
  function tpCheckout(planned){
    var p = TP.checkout; if (!p) return '';
    var routes = p.days, r = Math.min(tp.route || 0, routes.length - 1), day = routes[r];
    var stops = (day.stops || []).filter(function(st){ var l = hubById(st.listingId); return l && l.status !== 'closed'; });
    var fresh = stops.filter(function(st){ return !(planned || {})[st.listingId]; }); if (fresh.length) stops = fresh;
    var s = tpStay(), when = s && s.to ? ' · ' + isoDate(s.to).toLocaleDateString('en-US', { weekday:'short', month:'short', day:'numeric' }) : '';
    return '<div class="card tp-day tp-checkout" id="tpCheckout"><h3>' + _hesc((p.emoji ? p.emoji + ' ' : '') + 'Check-out day' + when + ': last stops on the way home') + '</h3>'
      + '<div class="sub">Which way are you heading?</div>'
      + '<div class="tp-routes" role="group" aria-label="Your road home">' + routes.map(function(d, i){ return '<button type="button" class="tp-chip tp-rchip" data-route="' + i + '" aria-pressed="' + (i === r) + '">' + _hesc(tpRouteShort(d.title)) + '</button>'; }).join('') + '</div>'
      + '<p class="tp-rtitle">' + _hesc(day.title) + '</p>'
      + stops.map(function(st){ return tpStopL(st.listingId, st.time, st.note); }).join('')
      + ((p.tips || [])[1] ? '<p class="tp-note">' + _hesc(p.tips[1]) + '</p>' : '') + '</div>';
  }
  document.addEventListener('click', function(e){
    var b = e.target.closest && e.target.closest('.tp-rchip'); if (!b) return;
    e.stopPropagation(); tp.route = +b.getAttribute('data-route'); tpRender();
    var c = $('tpCheckout'); if (c && c.scrollIntoView) c.scrollIntoView({ block:'nearest' });
  }, true);
  function tpFreeDay(i, dd){
    var links = [];
    if (has('thisweek') && $('thisweek') && !$('thisweek').hidden) links.push('<a href="#thisweek">What\'s on this week</a>');
    if (has('picks')) links.push('<a href="#picks">Our personal picks</a>');
    links.push('<a href="#local">Explore Deep Creek</a>');
    return '<div class="card tp-day tp-free"><h3>Day ' + (i + 1) + (dd ? ' · ' + dd.label : '') + ': Your choice</h3>' + (dd && dd.wx ? '<div class="sub">' + dd.wx + '</div>' : '')
      + '<p>A slower day, or a second visit to a favorite. Ideas: ' + links.join(' · ') + '.</p></div>';
  }
  function tpRender(){
    tpChips(); tpHint();
    var out = $('tpOut'); if (!out) return;
    if (TP.status === 'loading' || HUB.status === 'loading') { out.innerHTML = '<p class="tp-note">Loading trip plans…</p>'; return; }
    var cur = tpPlan(tp.type);
    if (!cur || !HUB.list) { out.innerHTML = '<p class="tp-note">Trip plans aren\'t available right now. See the <a href="' + SITE_URL + '/plans.html" target="_blank" rel="noopener">Deep Creek Lake trip planner ↗</a>.</p>'; return; }
    var skipped = [];
    (TP.plans || []).forEach(function(p){ p.days.forEach(function(day){ (day.stops || []).forEach(function(st){ var l = hubById(st.listingId); if (!l || l.status === 'closed') skipped.push(st.listingId); }); }); });
    document.body.setAttribute('data-plan-skipped', skipped.filter(function(x, i, a){ return a.indexOf(x) === i; }).join(','));
    var trip = tpBuild(cur, tp.days), planned = {};
    trip.forEach(function(d){ (d.stops || []).forEach(function(st){ planned[st.listingId] = 1; }); });
    out.innerHTML = '<div class="tp-head">' + (cur.tagline ? '<p class="tp-tag">' + _hesc(cur.tagline) + '</p>' : '')
        + (!tpInSeason(cur) ? '<span class="tp-season">Best in ' + _hesc(cur.seasons.join(' & ')) + '</span>' : '') + '</div>'
      + (function(){
          var mixed = trip.some(function(d){ return d.plan && d.plan !== cur; }), free = trip.filter(function(d){ return d.free; }).length;
          return (mixed || free ? '<p class="tp-mix">' + (mixed ? 'Days beyond the ' + _hesc(cur.name) + ' plan come from other plans for this time of year, with no repeat stops.' : '') + (free ? (mixed ? ' ' : '') + 'We left ' + (free === 1 ? 'one day' : free + ' days') + ' open for you.' : '') + '</p>' : '')
            + trip.map(function(day, i){
              var dd = tpDayDate(i);
              if (day.free) return tpFreeDay(i, dd);
              return '<div class="card tp-day"><h3>Day ' + (i + 1) + (dd ? ' · ' + dd.label : '') + ': ' + _hesc(day.title) + '</h3><div class="sub">' + _hesc(day.plan.name) + (dd && dd.wx ? ' · ' + dd.wx : '') + '</div>'
                + day.stops.map(function(st){ return tpStopL(st.listingId, st.time, st.note, dd && dd.iso); }).join('')
                + (function(){ var its = day.stops.map(function(st){ var l = hubById(st.listingId); return l && l.status !== 'closed' ? tpItem(l, st.time, dd && dd.iso) : null; }).filter(Boolean);
                    return its.length > 1 ? '<button type="button" class="tp-saveday" data-ml-day="' + _hesc(JSON.stringify(its)) + '">☆ Save this day to My list</button>' : ''; })()
                + (function(){ var ids = day.stops.map(function(st){ var l = hubById(st.listingId); return l && l.status !== 'closed' && l.lat != null ? l.id : null; }).filter(Boolean);
                    return ids.length ? '<button type="button" class="tp-saveday tp-mapbtn" data-tp-map="' + _hesc(JSON.stringify(ids)) + '" aria-pressed="false">🗺 Map this day</button>' : ''; })()
                + '</div>';
            }).join('');
        })()
      + tpCheckout(planned) + tpStars()
      + ((cur.tips || []).length ? '<div class="tp-tips"><b>Good to know</b><ul>' + cur.tips.slice(0, 3).map(function(x){ return '<li>' + _hesc(x) + '</li>'; }).join('') + '</ul></div>' : '')
      + '<p class="tp-note">From the Deep Creek Lake trip planner, kept up to date as places open, close and change.</p>';
  }
  document.addEventListener('click', function(e){
    var b = e.target.closest && e.target.closest('.tp-chip'); if (!b) return;
    if (b.dataset.k) { TP.auto = ''; tp.type = b.dataset.k; gsOnce('trip_style', 'plan', b.dataset.k); }
    if (b.dataset.n) { tp.days = +b.dataset.n; tp.picked = true; }
    tpRender();
  });
  tpRender();
  loadHub();

  /* ---------- THIS WEEK AT THE LAKE + STAY FORECAST ----------
     Events come from the tourism site's public feed (same rules as its Events page, js/event-utils.js);
     the forecast comes from Open-Meteo (free, no key) for the rental's location. Both fail quietly to a link. */
  var SITE = 'https://deepcreeklake-tourism.netlify.app';
  var WX = null;
  function wxIcon(c){
    if (c === 0) return ['☀️','Sunny']; if (c <= 2) return ['🌤️','Partly cloudy']; if (c === 3) return ['☁️','Cloudy'];
    if (c === 45 || c === 48) return ['🌫️','Fog']; if ((c >= 71 && c <= 77) || c === 85 || c === 86) return ['❄️','Snow'];
    if (c >= 95) return ['⛈️','Thunderstorms']; if (c >= 51) return ['🌧️','Rain']; return ['🌡️','Weather'];
  }
  function isSnow(d){ return (d.code >= 71 && d.code <= 77) || d.code === 85 || d.code === 86 || d.snow >= 0.5; }
  function isRain(d){ return !isSnow(d) && ((d.code >= 51 && d.code <= 67) || (d.code >= 80 && d.code <= 82) || d.code >= 95 || d.pop >= 60); }
  function isoDate(iso){ var p = iso.split('-'); return new Date(+p[0], p[1]-1, +p[2]); }
  function dayShort(iso, i){ return i === 0 ? 'Today' : isoDate(iso).toLocaleDateString('en-US', { weekday:'short' }); }
  function dayLong(iso){ return isoDate(iso).toLocaleDateString('en-US', { weekday:'long', month:'short', day:'numeric' }); }

  var LAKE = {};   // GD48: { js, data, wind }
  function loadForecast(){
    var loc = GUIDE_CONFIG.rental || { lat: 39.529, lng: -79.381 };   // the lake, when the rental's location isn't set
    var url = 'https://api.open-meteo.com/v1/forecast?latitude=' + loc.lat + '&longitude=' + loc.lng
      + '&current=wind_speed_10m,wind_gusts_10m&wind_speed_unit=mph&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,snowfall_sum,sunset'
      + '&temperature_unit=fahrenheit&precipitation_unit=inch&timezone=America%2FNew_York&forecast_days=5';
    fetch(url).then(function(r){ if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function(j){
        var d = j.daily, cw = j.current;
        if (cw && cw.wind_speed_10m != null) { LAKE.wind = { mph: Math.round(cw.wind_speed_10m), gust: Math.round(cw.wind_gusts_10m || 0) }; gsLakeDraw(); }
        WX = d.time.map(function(t, i){ return { iso:t, code:d.weather_code[i], hi:Math.round(d.temperature_2m_max[i]), lo:Math.round(d.temperature_2m_min[i]), pop:d.precipitation_probability_max[i] || 0, snow:d.snowfall_sum[i] || 0, sunset:(d.sunset || [])[i] || null }; });
        if (GS_DEMO.wx) WX.slice(0, 2).forEach(function(w){ var c = { clear:[0,0,0], cloudy:[3,20,0], rain:[63,90,0], thunder:[95,95,0], snow:[75,95,5], fog:[45,10,0] }[GS_DEMO.wx]; w.code = c[0]; w.pop = c[1]; w.snow = c[2]; w.demo = true; if (c[2]) { w.hi = Math.min(w.hi, 29); w.lo = Math.min(w.lo, 18); } else if (/rain|thunder/.test(GS_DEMO.wx)) { w.hi = Math.max(w.hi, 45); w.lo = Math.max(w.lo, 36); } });
      })
      .catch(function(){ WX = null; })
      .then(renderForecast);
  }
  /* ---------- NIGHT SKY (ROADMAP A34) ----------
     Tonight's stargazing score, the next nights, meteor showers / full moons and space-station flyovers,
     from the tourism site's js/night-sky.js (free data, calculated in the browser). Fails quietly. */
  var SKY = null;
  function loadSky(){
    if (!$('twSky')) return;   // only guides with the This Week section
    var loc = GUIDE_CONFIG.rental || { lat: 39.529, lng: -79.381 };
    function go(){
      NightSky.css();
      NightSky.load({ lat: loc.lat, lng: loc.lng, nights: 7, passNights: 4, eventDays: 30 }).then(function(d){ SKY = d; renderSky(); gsData(); if ($('tpOut')) tpRender(); }).catch(function(){});
    }
    if (window.NightSky) go(); else loadSiteJs('night-sky.js', function(ok){ if (ok && window.NightSky) go(); });
  }
  /* GD23 (Dec 22): Tonight's Sky, the interactive planetarium from the website (/sky/), named after the house. Premier only.
     Opens in its own tab (Chuck, Dec 22); the full-screen version inside the guide is only the fallback when the browser or
     booking app blocks new tabs. embed=1 removes its link out and keeps Google Analytics off. One item: ?event=ID or ?at=MS. */
  var SKY_PAGE = '../sky/index.html';
  function skyOpen(query){
    if (!gsAvail('thisweek') || !gsPremier() || $('gsSkyDlg')) return false;
    var q = new URLSearchParams(query || ''), r = GUIDE_CONFIG.rental, w = null;
    q.set('embed', '1');
    if (r && r.lat && r.lng && GS.name) { q.set('house', GS.name.slice(0, 40)); q.set('lat', r.lat); q.set('lng', r.lng); }
    var url = new URL(SKY_PAGE + '?' + q, location.href).href;
    try { w = window.open(url, '_blank'); if (w) w.opener = null; } catch (x) {}
    if (!w && !skyInside(url)) return false;
    gsTrack('sky_open', { k: 'sky', id: q.get('event') || (q.get('at') ? 'flyover' : 'tonight') });
    return true;
  }
  function skyInside(url){
    if (!window.HTMLDialogElement) return false;
    var d = document.createElement('dialog');
    d.id = 'gsSkyDlg'; d.className = 'gs-sky'; d.setAttribute('aria-label', 'Tonight\'s Sky planetarium');
    d.innerHTML = '<div class="gs-skybar"><b>Tonight\'s Sky</b><button type="button" data-gs-skyx>' + gi('x', 18) + 'Close</button></div><iframe title="Tonight\'s Sky planetarium" src="' + gsEsc(url) + '"></iframe>';
    document.body.appendChild(d); d.showModal(); document.documentElement.classList.add('gs-skyon');
    // The phone's Back button closes it, instead of leaving the screen underneath
    var pushed = false, back = function(){ pushed = false; if (d.open) d.close(); };
    try { history.pushState({ gsSky: 1 }, ''); pushed = true; } catch (x) {}
    window.addEventListener('popstate', back);
    d.addEventListener('close', function(){ window.removeEventListener('popstate', back); document.documentElement.classList.remove('gs-skyon'); d.remove(); if (pushed) history.back(); });
    d.querySelector('[data-gs-skyx]').addEventListener('click', function(){ d.close(); });
    return true;
  }
  document.addEventListener('click', function(e){
    var t = e.target.closest && e.target.closest('[data-gs-sky], a[href*="sky/index.html"]'); if (!t || e.ctrlKey || e.metaKey) return;
    var h = t.getAttribute('href') || '';
    if (skyOpen(h.indexOf('?') === -1 ? '' : h.slice(h.indexOf('?') + 1))) { e.preventDefault(); e.stopPropagation(); }
  }, true);
  function renderSky(){
    var box = $('twSky'); if (!box || !SKY) return;
    var items = NightSky.passesAsEvents(SKY).filter(function(p){ return /^(International|Starlink)/.test(p.title); }).slice(0, 3).concat(SKY.events)
      .sort(function(a, b){ return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; }).slice(0, 6);
    box.innerHTML = NightSky.tonightHTML(SKY) + NightSky.nightsHTML(SKY)
      + (gsPremier() ? '<button type="button" class="gs-btn gs-skygo" data-gs-sky>' + gi('sparkles', 18) + 'Open the planetarium ↗</button>' : '')
      + (items.length ? '<h3 class="tw-skyh">Coming up in the sky</h3>' + NightSky.eventsHTML(items, 6, gsPremier() ? SKY_PAGE : undefined) : '')
      + '<p class="tw-more">Tip: get away from house and dock lights, give your eyes 20 minutes to adjust, and use a red light.</p>';
    box.hidden = false;
    // Save a sky event to My list (Dec 16)
    var lis = box.querySelectorAll('.ns-list .ns-ev');
    items.slice(0, 6).forEach(function(x, i){
      var li = lis[i]; if (!li || li.querySelector('.ml-btn')) return;
      var it = { k: 'sky', id: String(x.id || ('sky-' + x.date + '-' + String(x.title).toLowerCase().replace(/[^a-z0-9]+/g, '-'))).slice(0, 80), iso: x.date, name: x.title };
      if (x.time) it.time = x.time;
      li.insertAdjacentHTML('beforeend', mlBtn(it, true));
    });
  }

  function renderForecast(){
    var fc = $('twFc'), road = $('twRoad');
    if (fc) fc.innerHTML = WX ? WX.map(function(d, i){
      var w = wxIcon(d.code);
      return '<div class="tw-d"><b>' + dayShort(d.iso, i) + '</b><div class="e" aria-hidden="true">' + w[0] + '</div><span class="sr-only">' + w[1] + ', </span>'
        + d.hi + '° / ' + d.lo + '°<small>' + (d.pop ? d.pop + '% chance' : 'Dry') + '</small></div>';
    }).join('') : '<p class="tw-muted" style="grid-column:1/-1">The forecast isn\'t available right now. <a href="' + SITE + '/weather.html" target="_blank" rel="noopener">Deep Creek weather ↗</a></p>';
    var snowDays = WX ? WX.filter(isSnow) : [];
    if (window.GSRoads) GSRoads.draw();
    if (road) road.innerHTML = snowDays.length
      ? '<div class="callout tw-road"><b>❄️ Snow in the forecast: ' + snowDays.map(function(d){ return dayShort(d.iso, WX.indexOf(d)); }).join(', ') + '.</b> Allow extra time on hills and back roads; four-wheel or all-wheel drive helps.'
        + (has('winter') ? ' <a href="#winter">Winter driving tips</a>' : '') + '</div>'
      : '';
    tpRender();   // day dates in the planner pick up the forecast
    gsData();
  }
  // Weather-aware Trip planner: point guests to the plan that fits the next few days
  function tpHint(){
    var h = $('tpHint'); if (!h) return;
    var next = WX ? WX.slice(0, 3) : [];
    var snow = next.filter(isSnow)[0], rain = next.filter(isRain)[0], d = snow || rain;
    if (!d) { h.hidden = true; h.innerHTML = ''; return; }
    var pl = tpFind(snow ? /\bski|snow/i : /rain/i), when = dayShort(d.iso, WX.indexOf(d));
    h.innerHTML = (snow ? '❄️ Snow is forecast ' : '🌧️ Rain is likely ') + (when === 'Today' ? 'today' : 'on ' + when) + '.'
      + (pl && tp.type !== pl.id ? '<button type="button" class="tp-chip" data-k="' + _hesc(pl.id) + '" aria-pressed="false">Show the ' + _hesc(pl.name) + ' plan</button>' : '');
    h.hidden = false;
  }

  /* ---------- TONIGHT'S SPECIALS NEAR THE HOUSE (ROADMAP S8) ----------
     Restaurant specials posted this week (tourism site → free data feed), nearest first with drive time.
     Locals nights are left out (guests are visitors). Shown inside "This week at the lake"; fails quietly. */
  var SPC = null;
  function loadSpecials(){
    if (!$('twSky') && !$('dirBox')) return;
    function go(){
      feedFetchJSON(SITE + '/data/specials.json').then(function(j){ window.HUB_SPECIALS = j; SPC = true; renderSpecials(); dirRender(); }).catch(function(){});
    }
    if (window.DCLSpecials) go(); else loadSiteJs('specials.js', function(ok){ if (ok && window.DCLSpecials) go(); });
  }
  /* ---------- WISP SLOPES REPORT (ROADMAP A41) ----------
     In "This week at the lake" (Live / Premier plans), right under the snow-road warning, and on the
     Home screen next to the weather. Uses the site's js/slopes.js and the free data feed; ski season only;
     fails quietly. Built after the page, so guides made before this version get it too. */
  var SLOPES = null;
  function loadSlopes(){
    if (!$('twRoad')) return;
    function go(){ window.DCLSlopes.load().then(function(s){ SLOPES = s || null; renderSlopes(); if (SLOPES) { tpFirst(); gsData(); } loadSkiNear(); }).catch(function(){}); }
    if (window.DCLSlopes) go(); else loadSiteJs('slopes.js', function(ok){ if (ok && window.DCLSlopes) go(); });
  }
  function renderSlopes(){
    var road = $('twRoad'); if (!road || !SLOPES || !window.DCLSlopes) return;
    var box = $('twSlopes');
    if (!box) { box = document.createElement('div'); box.id = 'twSlopes'; road.parentNode.insertBefore(box, road.nextSibling); }
    box.innerHTML = window.DCLSlopes.html(SLOPES); skiHours();
  }
  /* More skiing within a day trip (A66, Dec 30): always on, under the Wisp card. js/ski-nearby.js from the free feed; miles from this home. Fails quietly. */
  var SKIN = null;
  function skiHours(){ if (SKIN && $('twSlopes')) window.DCLSkiNearby.wispHours($('twSlopes').querySelector('.slopes-card'), SKIN, SLOPES && SLOPES.status === 'open', SLOPES && SLOPES.tubing); if (SKIN && $('twSlopes') && DCLSkiNearby.wispAges) DCLSkiNearby.wispAges($('twSlopes').querySelector('.slopes-card'), SKIN); }
  function loadSkiNear(){
    var go = function(){ window.DCLSkiNearby.load().then(function(d){
      var at = $('twSlopes') || $('twRoad'), box = $('twSkiNear'); if (!d || !at) return; SKIN = d; skiHours();
      if (!box) { box = document.createElement('div'); box.id = 'twSkiNear'; at.parentNode.insertBefore(box, at.nextSibling); }
      window.DCLSkiNearby.mount(box, d, null, GUIDE_CONFIG.rental);
    }).catch(function(){}); };
    if (window.DCLSkiNearby) go(); else loadSiteJs('ski-nearby.js', function(ok){ if (ok && window.DCLSkiNearby) go(); });
  }
  /* ---------- LAKE & RIVER (ROADMAP A52) ----------
     Live lake level + water temperature (USGS gauge) and the next Upper Yough whitewater release, in the
     "This week at the lake" forecast card under the road / slopes notes. js/lake.js from the free feed. Fails quietly. */
  /* GD48 (Chuck, Dec 23): the same card also opens the guide's own lake section, with wind in the boating months. Once the water
     nears freezing (js/lake.js season()) an ice warning shows on every plan: in the lake section, or in Help when a guide has no lake section. The Hub gets one line. */
  function loadLake(){
    var ok2 = function(){ LAKE.js = true; gsLakeDraw(); gsData(); };
    if (window.DCLLake) ok2(); else loadSiteJs('lake.js', function(ok){ if (ok && window.DCLLake) ok2(); });
  }
  function gsLakeNow(){ var iso = gsSeasonISO(); return iso ? isoDate(iso) : new Date(); }
  // What the card shows: live readings, or labeled example numbers when the sample is set to another season
  function gsLakeInfo(){
    var iso = gsSeasonISO(), d = LAKE.data || {};
    if (iso && gsLakeNow().getMonth() !== new Date().getMonth()) return { example: true, lake: { tempF: { winter: 36, spring: 50, summer: 76, fall: 58 }[GS_DEMO.season] }, ww: null, wind: { mph: 7, gust: 11 } };
    return { lake: d.lake, ww: d.ww, wind: LAKE.wind };
  }
  function gsLakeSpot(){ return gsAvail('lake') ? 'lake' : 'help'; }
  function gsLakeDraw(){
    var K = window.DCLLake; if (!LAKE.js || !K || !K.iceHTML) return;
    var x = gsLakeInfo(), live = gsAvail('thisweek');
    if ((live || gsLakeNow().getMonth() > 9) && !LAKE.asked) { LAKE.asked = true; K.load().then(function(s){ LAKE.data = s; gsData(); }); }   // readings show only on Live and Premier; in November and December every plan needs them to know when to warn
    var now = gsLakeNow(), o = { cams: true, wind: x.wind, now: now, example: x.example };
    var html = live && (LAKE.data || x.example) ? K.card(x.lake, x.ww, o) : '', ice = K.season(now, x.lake) === 'ice' ? K.iceHTML() : '';
    var tw = $('twLake'), after = $('twSlopes') || $('twRoad');
    if (!tw && after) { tw = document.createElement('div'); tw.id = 'twLake'; after.parentNode.insertBefore(tw, after.nextSibling); }
    gsLakePut(tw, html);
    ['lake', 'help'].forEach(function(id){
      var sec = document.getElementById(id), w = sec && sec.querySelector('.wrap'); if (!w) return;
      var b = $('gsLk-' + id);
      if (!b) { b = document.createElement('div'); b.id = 'gsLk-' + id; b.className = 'gs-lk'; var ref = w.querySelector('.lead') || w.querySelector('h2'); if (id === 'lake') w.insertBefore(b, ref ? ref.nextSibling : w.firstChild); }
      if (id === 'help') { var up = w.querySelector('.gs-lines') || w.querySelector('.callout') || w.querySelector('h2'); if (up && up.nextSibling !== b) up.parentNode.insertBefore(b, up.nextSibling); }   // right under 911 and the crisis lines
      gsLakePut(b, id === gsLakeSpot() ? ice + (id === 'lake' ? html : '') : '');
    });
  }
  function gsLakePut(el, html){ if (el && el._h !== html) { el._h = html; el.innerHTML = html; } }   // redraw only what changed, so webcams don't reload
  function gsLakeLine(){
    var K = window.DCLLake; if (!LAKE.js || !K || !K.line) return '';
    var x = gsLakeInfo(), ice = K.season(gsLakeNow(), x.lake) === 'ice'; if (!ice && !gsAvail('thisweek')) return '';
    var t = K.line({ lake: x.lake, wind: x.wind, now: gsLakeNow() }); if (!t) return '';
    var to = ice || gsAvail('lake') ? gsLakeSpot() : 'thisweek/slopes';
    return '<a class="gs-warn' + (ice ? '' : ' gs-slopes') + '" href="#' + to + '" data-gs-link>' + gi(ice ? 'triangle-alert' : 'waves', 16) + '<span>' + gsEsc((x.example && !ice ? 'Example. ' : '') + t) + ' ›</span></a>';
  }
  // Opening day (Dec 27): for the first 10 days Wisp is open the Hub says so at the top and ski plans come first. By itself, from the slopes report.
  function gsJustOpened(){ var D = window.DCLSlopes, d = GS_DEMO.season; return SLOPES && D && D.justOpened && (!d || d === 'winter') && gsAvail('thisweek') ? D.justOpened(SLOPES) : null; }
  /* ---------- FALL COLOR (ROADMAP A40) ----------
     Mid-September to mid-November, Live and Premier: Garrett County's stage from the state's weekly report and a drive to
     match, in "This week at the lake", plus one line on the Hub. js/foliage.js from the free feed. Fails quietly. */
  var FOL = null;
  function gsFall(){ var iso = gsSeasonISO(), now = iso ? isoDate(iso) : new Date(), md = now.getMonth() + 1; return md >= 9 && md <= 11 ? { now: now, example: !!iso && new Date().getMonth() !== now.getMonth() } : null; }
  function loadFoliage(){
    if (!gsFall()) return;
    var go = function(){ window.DCLFoliage.load().then(function(f){ FOL = f || {}; renderFoliage(); gsData(); }); };
    if (window.DCLFoliage) go(); else loadSiteJs('foliage.js', function(ok){ if (ok && window.DCLFoliage) go(); });
  }
  function renderFoliage(){
    var o = gsFall(), at = $('twSlopes') || $('twRoad'), box = $('twFoliage'); if (!at || !FOL || !window.DCLFoliage) return;
    if (!box) { box = document.createElement('div'); box.id = 'twFoliage'; at.parentNode.insertBefore(box, at.nextSibling); }
    box.innerHTML = o && gsAvail('thisweek') ? window.DCLFoliage.html(FOL, o) : '';
  }
  function gsFoliageLine(){
    var o = gsFall(); if (!o || !FOL || !window.DCLFoliage || !gsAvail('thisweek')) return '';
    var t = window.DCLFoliage.line(FOL, o); return t ? '<a class="gs-warn gs-slopes" href="#thisweek/slopes" data-gs-link>🍁 <span>' + gsEsc((o.example ? 'Example. ' : '') + t) + ' ›</span></a>' : '';
  }
  function gsSlopesLine(){
    if (!SLOPES || !window.DCLSlopes || !gsAvail('thisweek')) return '';
    var t = window.DCLSlopes.line(SLOPES); if (!t) return '';
    return '<a class="gs-warn gs-slopes" href="#thisweek/slopes" data-gs-link>' + gsEsc(t) + ' ›</a>';
  }

  /* ---------- MY LIST + GUIDE TRACKING (ROADMAP GA1 step 1, 2026-12-15) ----------
     Guests save events, specials and places (☆ Save) into "My list" (#my-list): grouped by day, with one
     button to put every dated item in their calendar and one to share the list. The list stays on this phone
     (localStorage, per guide). gsTrack() is the one place guide actions are counted: it posts to our own
     guide-stats database (GA2, Supabase). Google Analytics is never allowed in a guide
     (Chuck, Dec 25; tests/check-data.mjs blocks it). Add ?nostats to a guide link to test without counting. No names, emails or stay details are ever sent: only guide, action, item kind and item id. */
  // Links into the DCL website say they came from a guide, so the site hides Lodging (GD7: never point
  // guests toward other places to stay). The site also checks the referrer, this just makes it certain.
  document.addEventListener('click', function(e){
    var a = e.target.closest && e.target.closest('a[href*="deepcreeklake-tourism.netlify.app"]'); if (!a || /\/guides\//.test(a.getAttribute('href'))) return;
    try { var u = new URL(a.href); if (!u.searchParams.has('from')) { u.searchParams.set('from', 'guide'); a.href = u.toString(); } } catch (x) {}
  }, true);
  var GS_GUIDE = (location.pathname.split('/').pop() || 'guide').replace(/\.html?$/i, '') || 'guide';
  // Our own guide stats (ROADMAP GA2): Supabase project "dcl-guide-stats", table guide_events. The publishable key
  // is meant to be public; the table only accepts new rows from guides (no reading, changing or deleting).
  var GS_STATS = { url: 'https://prqwjhvltzlsohkvjqqy.supabase.co/rest/v1/guide_events', key: 'sb_publishable__XnNSrmJS9CoktvRXAhZOQ_V3JbdI5u' };
  var ML_KEY = 'dclguide-list:' + GS_GUIDE, ML = [];
  try { ML = JSON.parse(localStorage.getItem(ML_KEY) || '[]') || []; } catch (x) { ML = []; }
  // Repeat visits (GA1 step 3): the list belongs to one stay. When this phone opens the guide for a new stay,
  // last stay's list moves to "From your last visit" (last 3 stays kept, on this phone only).
  var ML_PAST_KEY = 'dclguide-past:' + GS_GUIDE, ML_PAST = [];
  try { ML_PAST = JSON.parse(localStorage.getItem(ML_PAST_KEY) || '[]') || []; } catch (x) { ML_PAST = []; }
  // How long saves last (Chuck asked, Dec 16): everything stays on the guest's phone only.
  //  - With stay dates: the list belongs to that stay. A new stay moves it to "From your last visit".
  //  - Without dates: a visit ends after 14 days without opening the guide; the next visit starts a fresh list
  //    and the old one moves to "From your last visit".
  //  - "From your last visit" keeps the last 3 visits, and drops any older than 18 months.
  var ML_IDLE_DAYS = 14, ML_KEEP_MONTHS = 18;
  function mlArchive(label){
    if (ML.length) { ML_PAST.unshift({ stay: label, items: ML }); ML = []; mlSave(); gsTrack('repeat_visit', { k: 'list', id: String(ML_PAST.length) }); }
    var cut = new Date(); cut.setMonth(cut.getMonth() - ML_KEEP_MONTHS); cut = cut.toISOString().slice(0, 10);
    ML_PAST = ML_PAST.filter(function(p){ return (p.stay || '') >= cut; }).slice(0, 3);
    try { localStorage.setItem(ML_PAST_KEY, JSON.stringify(ML_PAST)); } catch (x) {}
  }
  function mlRollStay(){
    var st = typeof gsStay === 'function' ? gsStay() : null, today = typeof gsToday === 'function' ? gsToday() : new Date().toISOString().slice(0, 10);
    var seen = null; try { seen = localStorage.getItem(ML_KEY + ':seen'); localStorage.setItem(ML_KEY + ':seen', today); } catch (x) {}
    if (!st || !st.from) {
      var cur0 = null; try { cur0 = localStorage.getItem(ML_KEY + ':stay'); } catch (x) {}
      if (seen && !cur0 && (isoDate(today) - isoDate(seen)) / 864e5 > ML_IDLE_DAYS) mlArchive(seen);
      return;
    }
    var cur = null; try { cur = localStorage.getItem(ML_KEY + ':stay'); } catch (x) {}
    if (cur === st.from) return;
    if (!cur && ML.length && seen && (isoDate(st.from) - isoDate(seen)) / 864e5 > ML_IDLE_DAYS) { mlArchive(seen); try { localStorage.setItem(ML_KEY + ':stay', st.from); } catch (x) {} return; }
    if (cur && ML.length) mlArchive(cur);
    try { localStorage.setItem(ML_KEY + ':stay', st.from); } catch (x) {}
  }
  // Not guests: the host's own signed-in browser, and anyone trying the sample's demo controls
  function gsNotGuest(){ try { return !!window.GS_HOST_KEY || !!localStorage.getItem('gs-host:' + location.pathname) || !!GS_DEMO.season || !!sessionStorage.getItem('gs-demo-live'); } catch (x) { return false; } }
  function gsTrack(action, it){
    if (gsNotGuest()) return;
    var d = { guide_id: GS_GUIDE, item_kind: it && it.k || '', item_id: it && it.id || '', listing_id: it && (it.listingId || (it.k === 'place' ? it.id : '')) || '' };
    if (GS_STATS && window.fetch && !/[?&]nostats\b/.test(location.search)) {
      try {
        fetch(GS_STATS.url, { method: 'POST', headers: { apikey: GS_STATS.key, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
          body: JSON.stringify({ guide_id: d.guide_id, action: action, item_kind: d.item_kind || null, item_id: d.item_id || null, listing_id: d.listing_id || null }) }).catch(function(){});
      } catch (x) {}
    }
  }
  // Usage counts for host insights (GA3), with no identity: one 'open' per browser session, and one 'stay' per
  // phone per stay (or per month when the guide has no stay dates). Lets reports say how many guest phones used
  // the guide, and hold back numbers until enough guests are counted.
  // Host insights promise "sections they read" and "trip styles they pick": each counted once per visit
  function gsOnce(action, kind, id){
    try { var k = 'dclguide-once:' + GS_GUIDE + ':' + action + ':' + id; if (sessionStorage.getItem(k)) return; sessionStorage.setItem(k, '1'); } catch (x) {}
    gsTrack(action, { k: kind, id: id });
  }
  function gsCountVisit(){
    if (gsNotGuest()) return;
    try {
      if (!sessionStorage.getItem('dclguide-open:' + GS_GUIDE)) { sessionStorage.setItem('dclguide-open:' + GS_GUIDE, '1'); gsTrack('open', { k: 'guide', id: GS_GUIDE }); }
      var st = typeof gsStay === 'function' ? gsStay() : null, d = new Date();
      // Dec 21: once per phone per month, whatever dates are set, so one phone can't pass for five (the 5-phone privacy rule)
      var key = 'dclguide-counted:' + GS_GUIDE + ':m' + d.getFullYear() + '-' + (d.getMonth() + 1);
      if (!localStorage.getItem(key)) { localStorage.setItem(key, '1'); gsTrack('stay', { k: 'guide', id: st && st.from ? 'dated' : 'undated' }); }
    } catch (x) {}
  }
  function mlKey(it){ return it.k + ':' + it.id + (it.iso ? '@' + it.iso : ''); }
  function mlHas(it){ var k = mlKey(it); return ML.some(function(x){ return mlKey(x) === k; }); }
  function mlSave(){ try { localStorage.setItem(ML_KEY, JSON.stringify(ML)); } catch (x) {} }
  function mlBtn(it, small){
    var on = mlHas(it), a = ' data-ml-k="' + _hesc(it.k) + '" data-ml-id="' + _hesc(it.id) + '" data-ml-name="' + _hesc(it.name) + '"'
      + (it.iso ? ' data-ml-iso="' + _hesc(it.iso) + '"' : '') + (it.time ? ' data-ml-time="' + _hesc(it.time) + '"' : '')
      + (it.sub ? ' data-ml-sub="' + _hesc(it.sub) + '"' : '') + (it.listingId ? ' data-ml-lid="' + _hesc(it.listingId) + '"' : '');
    return '<button type="button" class="ml-btn' + (small ? ' sm' : '') + '"' + a + ' aria-pressed="' + on + '" aria-label="' + (on ? 'Saved: ' : 'Save: ') + _hesc(it.name) + '">' + (on ? '★' : '☆') + (small ? '' : on ? ' Saved' : ' Save') + '</button>';
  }
  function mlFromBtn(b){
    var g = function(n){ return b.getAttribute('data-ml-' + n) || ''; };
    var it = { k: g('k'), id: g('id'), name: g('name') }; ['iso', 'time', 'sub'].forEach(function(n){ if (g(n)) it[n] = g(n); }); if (g('lid')) it.listingId = g('lid');
    return it;
  }
  function mlToggle(it){
    var k = mlKey(it), had = mlHas(it);
    if (had) ML = ML.filter(function(x){ return mlKey(x) !== k; }); else { it.saved = new Date().toISOString(); ML.push(it); }
    mlSave(); gsTrack(had ? 'unsave' : 'save', it);
    document.querySelectorAll('.ml-btn').forEach(function(b){
      if (mlKey(mlFromBtn(b)) !== k) return; var on = !had, sm = b.classList.contains('sm');
      b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', (on ? 'Saved: ' : 'Save: ') + it.name); b.textContent = (on ? '★' : '☆') + (sm ? '' : on ? ' Saved' : ' Save');
    });
    mlBadge(); if (GS.myList) mlRender();
    mlToast(had ? 'Removed from My list' : 'Saved to My list');
  }
  function mlToast(msg){
    var t = $('mlToast'); if (!t) { t = document.createElement('div'); t.id = 'mlToast'; t.className = 'ml-toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.innerHTML = _hesc(msg) + (/Saved/.test(msg) ? ' · <a href="#my-list" data-gs-link>Open</a>' : ''); t.classList.add('on');
    clearTimeout(mlToast._t); mlToast._t = setTimeout(function(){ t.classList.remove('on'); }, 2600);
  }
  function mlBadge(){ document.querySelectorAll('[data-ml-count]').forEach(function(x){ x.textContent = ML.length ? ML.length + ' saved' : 'Nothing saved yet'; }); if (typeof gsSideNav === 'function' && GS.ready) gsSideNav(); }
  function mlPlace(id){ return id && typeof hubListing === 'function' ? hubListing(id) : (HUB.list || []).filter(function(l){ return l.id === id; })[0]; }
  function mlIcsEvents(items){
    var out = [];
    items.forEach(function(it){
      if (!it.iso) return;
      var tm = /\d/.test(it.time || '') ? it.time : '';
      if (it.k === 'event') { var e = evById(it.id); if (e) { var c = JSON.parse(JSON.stringify(e)); c.type = 'dated'; c.dates = [{ date: it.iso, time: tm }]; delete c.schedule; out.push(c); } return; }
      var l = mlPlace(it.k === 'place' ? it.id : it.listingId) || {};
      out.push({ id: it.id + '-' + it.iso, name: it.name + (it.time && !tm ? ' (' + it.time + ')' : ''), type: 'dated', dates: [{ date: it.iso, time: tm }], category: it.k === 'place' ? 'Plan' : it.k === 'sky' ? 'Night sky' : 'Specials', status: 'active',
        location: l.name || '', address: l.address || '', town: l.town || '', description: it.sub || '', url: '' });   // (Dec 16) calendar entries don't point to the website
    });
    return out;
  }
  function mlDownload(items){
    var U = window.EventUtils, evs = mlIcsEvents(items); if (!U || !evs.length) return;
    var isos = evs.map(function(e){ return e.dates[0].date; }).sort();
    var r = U.toICS(evs, { from: isos[0], until: isos[isos.length - 1], name: 'My Deep Creek list' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([r.text], { type: 'text/calendar' })); a.download = 'my-deep-creek-list.ics';
    document.body.appendChild(a); a.click(); a.remove();
    items.forEach(function(it){ if (it.iso) gsTrack('calendar', it); });
  }
  function mlShareText(){
    var lines = ['My Deep Creek list'];
    mlSorted().forEach(function(it){ lines.push('• ' + (it.iso ? gsFmt(it.iso) + (it.time ? ' ' + shortTime(it.time) : '') + ': ' : '') + it.name); });
    return lines.join('\n') + '\n\n' + location.origin + location.pathname;
  }
  /* Group voting (A44): engine/vote.js. The button shows on Live and Premier once Supabase has it (tools/supabase/group_vote.sql)
     and the host has switched it on (Host corner > Edit my guide > Extras). A vote that is already running always opens. */
  function vtOn(){ var d = window.GS_LIVE && GS_LIVE.data; return gsLive() && !!(d && d.extras && d.extras.vote === 'on'); }
  function vtReady(){ return tripApi('vote_ready', {}).then(function(r){ return r === true; }).catch(function(){ return false; }); }
  var VT = { ready: null, n: null };
  function vtMine(){ try { return JSON.parse(localStorage.getItem('gs-vote:' + GS_GUIDE)); } catch (x) { return null; } }
  function vtUse(cb){
    var go = function(){ GroupVote.init({ guide: GS_GUIDE, esc: _hesc, gi: gi, api: tripApi, stay: gsStay, key: mlKey, toast: mlToast, items: mlSorted, place: mlPlace, event: evById, track: function(a){ gsTrack(a, { k: 'list', id: 'vote' }); }, save: function(i){ return mlBtn(i, true); }, changed: function(){ if (GS.myList) mlRender(); },
      sub: function(it){ var l = it.k === 'place' ? mlPlace(it.id) : mlPlace(it.listingId), m = l ? driveMin(l) : null; return [it.iso ? dayLabel(it.iso) + (it.time ? ', ' + shortTime(it.time) : '') : '', it.k === 'place' && l ? dirKind(l) : { event: 'Event', special: 'Special', pick: "Host's pick", sky: 'Night sky' }[it.k] || '', m != null ? '~' + m + ' min drive' : ''].filter(Boolean).map(_hesc).join(' · '); } }); cb(GroupVote); };
    if (window.GroupVote) return go();
    loadScript(GS_ENGINE_BASE + 'vote.js' + (window.GS_V || ''), function(ok){ if (ok && window.GroupVote) go(); else mlToast('Voting can\'t open right now. Please check your connection and try again.'); });
  }
  function vtCard(){
    var m = vtMine(); if (!gsLive() || !VT.ready && !m) return ''; if (!m) return '';
    return '<a class="gs-card gs-now vt-card" href="#vote/' + m.code + '" data-gs-link><span class="gs-bub gold">' + gi('users', 20) + '</span><span class="gs-rt"><b>Your group is voting</b><small>' + (VT.n ? VT.n + (VT.n === 1 ? ' person has' : ' people have') + ' voted so far' : 'See the votes or send the link again') + '</small></span>' + gi('chevron-right', 18) + '</a>';
  }
  function vtCheck(){   // is it set up, and how is our own vote going? Asked once per visit to My list
    if (!gsLive() || !ML.length) return;
    if (vtOn() && VT.ready === null) { VT.ready = false; tripApi('vote_ready', {}).then(function(r){ VT.ready = r === true; if (VT.ready && GS.myList) mlRender(); }).catch(function(){ VT.ready = null; }); }
    if (vtMine()) vtUse(function(V){ V.sync(mlSorted()).then(function(){ var m = V.mine(); return m ? V.load(m.code) : null; }).then(function(d){ if (!d) return; if (!d.gone) { VT.n = d.people; VT.votes = d.votes; } if (GS.myList) mlRender(); }).catch(function(){}); });
  }
  var ML_WORDS = ['early morning', 'morning', 'late morning', 'midday', 'lunch', 'early afternoon', 'afternoon', 'late afternoon', 'dinner', 'evening', 'night'];
  function mlTimeRank(t){
    t = String(t || '').toLowerCase().trim(); if (!t) return 9999;
    var m = t.match(/^(\d{1,2})(?::(\d\d))?\s*(am|pm)?/);
    if (m) { var h = +m[1] % 12 + (m[3] === 'pm' ? 12 : (!m[3] && +m[1] < 8 ? 12 : 0)); return h * 60 + (+m[2] || 0); }
    var i = ML_WORDS.indexOf(t); return i === -1 ? 9000 : [360, 540, 660, 720, 750, 780, 870, 960, 1080, 1170, 1260][i];
  }
  function mlSorted(){ return ML.slice().sort(function(a, b){ return (a.iso || '9999') < (b.iso || '9999') ? -1 : (a.iso || '9999') > (b.iso || '9999') ? 1 : mlTimeRank(a.time) - mlTimeRank(b.time) || a.name.localeCompare(b.name); }); }
  /* My list alerts (Chuck, Dec 27): something a guest saved was canceled, moved, closed or changed its hours. Worked out on
     the phone from the same live data the guide already loads; nothing is sent anywhere. A note stays until the guest taps OK. */
  function mlNews(it){
    var U = window.EventUtils, H = window.DCLHours, t = gsToday(), text = '';
    if (!U) return null;   // the calendar is still loading; asked again when it's in
    if (GS_DEMO.season || (it.iso && it.iso < t)) return null;
    if (it.k === 'event' && U && EV.all.length) {
      var e = evById(it.id), ds = it.iso ? U.addDays(it.iso, 0) : '';
      if (!e) text = 'No longer on the calendar. Check before you go.';
      else if (/cancel+ed|cancelled/i.test(e.name) || /^cancel/i.test(e.status || '')) text = 'Canceled.';
      else if (/postponed/i.test(e.name)) text = 'Postponed.';
      else if (ds) {
        var occ = U.occurrencesOn([e], ds).filter(function(o){ return o.kind !== 'season'; }), was = it.time ? shortTime(it.time) : '', next;
        if (!occ.length) { if (e.type === 'dated' || U.isWeekly(e)) { next = U.nextDateOf(e, t); text = next ? 'Not on this day anymore. Now listed for ' + dayLabel(next) + '.' : 'No longer on the calendar. Check before you go.'; } }
        else if (was && !occ.some(function(o){ return !o.time || shortTime(o.time) === was; })) text = 'New time: ' + shortTime(occ[0].time) + ' (was ' + was + ').';
      }
    }
    var id = it.k === 'place' ? it.id : it.listingId;
    if (!text && id && HUB.list && HUB.list.length) {
      var l = mlPlace(id), st = gsStay();
      if (!l) text = it.k === 'place' ? 'No longer in our listings. Call before you go.' : '';
      else if (l.status === 'closed') text = 'Closed for good.';
      else if (l.status === 'temporarily-closed') text = 'Temporarily closed.';
      else {
        if (H && H.special) for (var i = 0; i < 8 && !text; i++) {   // posted closings: the saved day, or the next week for places without a day
          var d = it.iso || U.addDays(t, i), x = (!st || !st.to || d <= st.to) && H.special(id, d);
          if (x && x.status === 'closed') text = 'Closed ' + (d === t ? 'today' : dayLabel(d) === 'Tomorrow' ? 'tomorrow' : dayLabel(d)) + '.';
          if (it.iso) break;
        }
        if (!text && it.k === 'place' && it.h != null && l.hours && it.h !== mlHours(l)) return { it: it, text: 'New hours since you saved it. ' + (hrsText(l) || ''), h: mlHours(l) };
      }
    }
    return text && text !== it.ack ? { it: it, text: text } : null;
  }
  function mlHours(l){ return String(l && l.hours || '').replace(/\s+/g, ' '); }
  function mlChanges(){
    if (HUB.list && HUB.list.length) { var n = 0; ML.forEach(function(it){ if (it.k !== 'place' || it.h != null) return; var l = mlPlace(it.id); if (l) { it.h = mlHours(l); n++; } }); if (n) mlSave(); }   // remember the hours the guest saw
    return mlSorted().map(mlNews).filter(Boolean);
  }
  function mlOk(k){ ML.forEach(function(it){ if (mlKey(it) !== k) return; var c = mlNews(it); if (!c) return; if (c.h != null) it.h = c.h; else it.ack = c.text; }); mlSave(); mlRender(); gsData(); }
  function mlRow(it, past){
    var l = it.k === 'place' ? mlPlace(it.id) : mlPlace(it.listingId), m = l ? driveMin(l) : null, kind = { event: 'Event', special: 'Special', place: 'Place', pick: "Host's pick", sky: 'Night sky' }[it.k] || '';
    var sub = [it.time ? shortTime(it.time) : '', kind, it.k === 'place' && l ? dirKind(l) : it.sub || '', m != null ? '~' + m + ' min' : ''].filter(Boolean).map(_hesc).join(' · ');
    var dest = l && l.lat != null ? l.lat + ',' + l.lng : '';
    var nw = past || !mlHas(it) ? null : mlNews(it);
    return '<div class="ml-row' + (past ? ' past' : '') + (nw ? ' chg' : '') + '"><div class="ml-t"><b>' + _hesc(it.name) + '</b><small>' + sub + '</small>'
      + (nw ? '<span class="ml-chg">' + gi('triangle-alert', 15) + '<span>' + _hesc(nw.text) + '</span><button type="button" data-ml-ok="' + _hesc(mlKey(it)) + '" aria-label="OK, got it: ' + _hesc(it.name) + '">OK</button></span>' : '') + '</div>'
      + (dest ? '<a class="ml-go" href="https://www.google.com/maps/dir/?api=1&amp;destination=' + encodeURIComponent(dest) + '" target="_blank" rel="noopener" data-gs-track="directions" data-ml-lid="' + _hesc(l.id) + '" aria-label="Directions to ' + _hesc(it.name) + '">' + gi('map-pinned', 16) + '</a>' : '')
      + (VT.votes && vtMine() && VT.votes[mlKey(it)] ? '<span class="vt-n" title="Votes from your group">👍 ' + VT.votes[mlKey(it)] + '</span>' : '')
      + mlBtn(it, true) + '</div>';
  }
  function mlMapPts(){
    var seen = {}, pts = [];
    mlSorted().forEach(function(it){ var l = it.k === 'place' ? mlPlace(it.id) : mlPlace(it.listingId); if (!l || l.lat == null || seen[l.id]) return; seen[l.id] = 1;
      var m = driveMin(l); pts.push({ lat: l.lat, lng: l.lng, id: l.id, name: l.name, sub: [it.k === 'place' ? dirKind(l) : it.name, m != null ? '~' + m + ' min drive' : ''].filter(Boolean).join(' · '), on: dirOpen(l) === true }); });
    return pts;
  }
  function mlRender(){
    var box = $('gsArea'); if (!box) return;
    var today = window.EventUtils ? EventUtils.localISO() : '', items = (mlChanges(), mlSorted()), stay = gsStay();
    var html = '<a class="ml-back" href="#explore" data-gs-link>' + gi('chevron-left', 16) + 'Explore</a><h1 class="gs-h1">My list</h1>'
      + '<p class="gs-desc">Events, specials and places you saved' + (stay ? ' for your stay, ' + gsFmt(stay.from) + (stay.to ? ' – ' + gsFmt(stay.to) : '') : '') + '.</p>';
    if (!items.length) html += '<div class="gs-card ml-empty"><p>Nothing saved yet. Tap <b>☆ Save</b> on an event, a special or a place in <a href="#local" data-gs-link>Explore Deep Creek</a> or <a href="#thisweek" data-gs-link>This week at the lake</a> and it lands here.</p></div>';
    else {
      var dated = items.filter(function(i){ return i.iso; }), places = items.filter(function(i){ return !i.iso; }), up = dated.filter(function(i){ return i.iso >= today; }), past = dated.filter(function(i){ return i.iso < today; });
      html += vtCard() + '<div class="ml-tools">' + (up.length ? '<button type="button" class="gs-btn" data-ml-ics>' + gi('calendar-days', 16) + 'Add ' + up.length + ' dated item' + (up.length === 1 ? '' : 's') + ' to my calendar</button>' : '')
        + (vtOn() && VT.ready && !vtMine() ? '<button type="button" class="gs-btn alt" data-vt-start>👍 Vote with my group</button>' : '')
        + '<button type="button" class="gs-btn alt" data-ml-share>Share my list</button>'
        + '<button type="button" class="gs-btn alt" data-ml-map aria-pressed="' + (GSM.mlOpen ? 'true' : 'false') + '">🗺 ' + (GSM.mlOpen ? 'Hide map' : 'Map') + '</button></div>'
        + (GSM.mlOpen ? '<div class="gsm-box" id="mlMap" aria-label="Map of my saved places"></div>' : '');
      var day = null;
      up.forEach(function(it){ if (it.iso !== day) { if (day) html += '</div>'; day = it.iso; html += '<h3 class="ml-day">' + _hesc(dayLabel(it.iso)) + '</h3><div class="gs-card ml-list">'; } html += mlRow(it); });
      if (day) html += '</div>';
      if (places.length) html += '<h3 class="ml-day">Places to try</h3><div class="gs-card ml-list">' + places.map(function(it){ return mlRow(it); }).join('') + '</div>';
      if (past.length) html += '<details class="ml-past"><summary>Earlier (' + past.length + ')</summary><div class="gs-card ml-list">' + past.map(function(it){ return mlRow(it, true); }).join('') + '</div></details>';
    }
    var lastP = ML_PAST[0] && ML_PAST[0].items.filter(function(it){ return it.k === 'place' || it.listingId; });
    if (lastP && lastP.length) {
      var seen = {}, back = [];
      lastP.forEach(function(it){ var id = it.k === 'place' ? it.id : it.listingId, l = mlPlace(id); if (l && !seen[id] && l.status !== 'closed') { seen[id] = 1; back.push({ k: 'place', id: id, name: l.name }); } });
      if (back.length) html += '<h3 class="ml-day">From your last visit' + (ML_PAST[0].stay ? ' (' + _hesc(gsFmt(ML_PAST[0].stay)) + ')' : '') + '</h3><div class="gs-card ml-list">'
        + back.slice(0, 8).map(function(it){ return mlRow(it); }).join('') + '</div>';
    }
    html += '<p class="ml-privacy">' + (stay ? 'Your list is kept for this stay; next visit it moves to "From your last visit".' : 'Your list is kept until you haven\'t opened the guide for two weeks; then it moves to "From your last visit".') + ' It stays on this phone unless you share it or start a group vote. To learn what guests enjoy, we count saves and taps anonymously: never your name, email or stay details. <a href="' + SITE_URL + '/privacy.html" target="_blank" rel="noopener">Privacy</a></p>';
    box.innerHTML = html;
    if (GSM.mlOpen && $('mlMap')) gsMapDraw('ml', $('mlMap'), mlMapPts(), { open: true });   // GD18
  }
  document.addEventListener('click', function(e){
    var sd = e.target.closest && e.target.closest('.tp-saveday:not([data-tp-map])'); if (sd) { tpSaveDay(sd); return; }
    if (e.target.closest && e.target.closest('[data-ml-map]')) { GSM.mlOpen = !GSM.mlOpen; mlRender(); return; }
    var tm = e.target.closest && e.target.closest('[data-tp-map]');
    if (tm) {   // GD18: a plan day's stops on the map, numbered in order
      var card = tm.closest('.tp-day'), el = card && card.querySelector('.gsm-box');
      if (el) { el.remove(); tm.textContent = '🗺 Map this day'; tm.setAttribute('aria-pressed', 'false'); return; }
      tm.insertAdjacentHTML('afterend', '<div class="gsm-box" aria-label="Map of this day\'s stops"></div>'); el = tm.nextElementSibling;
      tm.textContent = '🗺 Hide map'; tm.setAttribute('aria-pressed', 'true');
      var ids = JSON.parse(tm.getAttribute('data-tp-map') || '[]'), pts = [];
      ids.forEach(function(id, i){ var l = hubById(id); if (l && l.lat != null) pts.push({ lat: l.lat, lng: l.lng, id: l.id, name: l.name, n: i + 1, sub: dirKind(l) }); });
      gsMapDraw('tp-' + (card.getAttribute('data-day') || Math.random()), el, pts, { open: true });
      return;
    }
    var ok = e.target.closest && e.target.closest('[data-ml-ok]'); if (ok) { mlOk(ok.getAttribute('data-ml-ok')); return; }
    var b = e.target.closest && e.target.closest('.ml-btn'); if (b) { e.preventDefault(); e.stopPropagation(); mlToggle(mlFromBtn(b)); return; }
    if (e.target.closest && e.target.closest('[data-ml-ics]')) { var t = window.EventUtils ? EventUtils.localISO() : ''; mlDownload(ML.filter(function(i){ return i.iso && i.iso >= t; })); mlToast('Calendar file downloaded'); return; }
    if (e.target.closest && e.target.closest('[data-vt-start]')) { vtUse(function(V){ V.start(mlSorted()); }); return; }
    if (e.target.closest && e.target.closest('[data-ml-share]')) {
      var txt = mlShareText(); gsTrack('share_list', { k: 'list', id: String(ML.length) });
      if (navigator.share) navigator.share({ title: 'My Deep Creek list', text: txt }).catch(function(){});
      else if (navigator.clipboard) navigator.clipboard.writeText(txt).then(function(){ mlToast('List copied: paste it in a message'); }, function(){});
      return;
    }
    var tr = e.target.closest && e.target.closest('[data-gs-track]');
    if (tr) gsTrack(tr.getAttribute('data-gs-track'), { k: 'place', id: tr.getAttribute('data-ml-lid') || '', listingId: tr.getAttribute('data-ml-lid') || '' });
  }, true);

  /* Host's picks (Chuck, Dec 16): every pick gets ☆ Save, plus "Save all our picks". A pick that matches a hub
     listing by name saves as that place (live hours, directions in My list); otherwise it saves as the host's note.
     Placeholder picks in a sample guide are skipped. */
  function mlNorm(x){ return String(x || '').toLowerCase().replace(/&/g, 'and').replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').replace(/\b(the|restaurant|state park|park|cafe|bar|grill)\b/g, ' ').replace(/\s+/g, ' ').trim(); }
  function mlPickItem(name){
    var n = mlNorm(name), hit = null;
    if (n && HUB.list) hit = HUB.list.filter(function(l){ return l.status !== 'closed' && mlNorm(l.name) === n; })[0]
      || HUB.list.filter(function(l){ var m = mlNorm(l.name); return l.status !== 'closed' && m.length > 5 && (m.indexOf(n) === 0 || n.indexOf(m) === 0); })[0];
    return hit ? { k: 'place', id: hit.id, name: hit.name } : { k: 'pick', id: 'pick-' + n.replace(/ /g, '-').slice(0, 60), name: String(name).trim() };
  }
  // GD10 (Dec 16): a host's pick that matches a local listing shows what's true right now:
  // open or closed (or out of season), today's special, the drive, and Directions / Call / Menu / More.
  function pickLive(l){
    var H = window.DCLHours, tmp = l.status === 'temporarily-closed', off = gsSeasonOff(l), op = dirOpen(l), sp = dirSpecials(l), m = driveMin(l);
    var tx = hrsText(l);
    var st = tmp ? '<span class="pl-st off">Temporarily closed</span>' : off && !/season/i.test(tx) ? '<span class="pl-st off">Closed for the season · ' + _hesc(off) + '</span>' : tx ? '<span class="pl-st' + (op && !hrsSure(l) ? '' : op ? ' on' : op === false ? ' off' : '') + '">' + _hesc(tx) + '</span>' : '';
    var dest = l.lat != null ? l.lat + ',' + l.lng : (l.address || l.name + ' ' + (l.town || '') + ' MD');
    var tk = function(a){ return ' data-gs-track="' + a + '" data-ml-lid="' + _hesc(l.id) + '"'; };
    var cat = { dining: 'dining', activities: 'activities', attractions: 'sights', services: 'services' }[l.category];
    return '<div class="pick-live">' + [st, m != null ? '<span class="pl-mi">~' + m + ' min drive</span>' : ''].filter(Boolean).join(' ')
      + (sp.length ? '<span class="pl-sp">⭐ Today: ' + _hesc(sp[0].title.length > 80 ? sp[0].title.slice(0, 78) + '…' : sp[0].title) + '</span>' : '')
      + '<span class="pl-acts"><a href="https://www.google.com/maps/dir/?api=1&amp;destination=' + encodeURIComponent(dest) + '" target="_blank" rel="noopener"' + tk('directions') + '>Directions</a>'
      + (l.phone ? '<a href="tel:' + _hesc(l.phone.replace(/[^0-9+]/g, '')) + '"' + tk('call') + '>Call</a>' : '')
      + (l.menuUrl ? '<a href="' + _hesc(l.menuUrl) + '" target="_blank" rel="noopener"' + tk('menu') + '>Menu</a>' : '')
      + (cat ? '<a href="#local" data-gs-explore="' + _hesc(l.id) + '" data-gs-cat="' + cat + '">More</a>' : '') + '</span></div>';
  }
  /* ---------- GD18 (Dec 16): maps inside the guide ----------
     One small helper used by Explore (List / Split / Map), My list and each Plan your days day. Same map library and street
     tiles as the website (loaded only when a guest opens a map). The house is shown as an approximate area (the guide only
     knows its rounded point), so guests see where places are in relation to where they're staying. */
  var GSM = { wait: null, maps: {} };
  // GD61 (Dec 31): "Getting there", the host's own maps (engine/maps.js). Private: only once the house PIN has opened the guide.
  function gsMapsUse(cb){ if (window.GuideMaps) return cb(true); loadScript(GS_ENGINE_BASE + 'maps.js' + (window.GS_V || ''), function(ok){ cb(ok && !!window.GuideMaps); }); }
  function gsWayUse(cb){   // GD66 (Jan 1): steps and minutes from the host's route. Works without the road names too, just plainer.
    if (window.GuideWay && window.GuideRoads) return cb(true); var v = window.GS_V || '';
    loadScript(GS_ENGINE_BASE + 'way.js' + v, function(ok){ if (!ok || !window.GuideWay) return cb(false); loadScript(GS_ENGINE_BASE + 'road-names.js' + v, function(){ cb(true); }); });
  }
  function gsMaps(){
    var lk = document.querySelector('#lake [data-lock]');   // before the PIN, a guest should know what is behind it (Chuck, Jan 1)
    if (lk && lk.querySelector('h3')) { lk.querySelector('h3').textContent = '🔒 Getting to the lake'; lk.querySelector('p').textContent = 'The directions, and your hosts\' map if they drew one, open with the house PIN. It\'s in your check-in message or on the card in the house.'; }
    var V = window.GS_LIVE, d = V && V.open && V.data, had = d && d.maps && typeof d.maps.items === 'string'; if (!d || !had && !GUIDE_CONFIG.sample) return;
    if (had && !d.maps.items) { if (window.GuideMaps) GuideMaps.show({ items: '', max: 0, sec: gsSec }); return; }
    gsMapsUse(function(ok){
      if (!ok) return; if (!had) d.maps = { items: GuideMaps.EXAMPLE };
      GuideMaps.show({ items: d.maps.items, max: gsPremier() ? 5 : 1, sec: function(id){ return gsAvail(id) ? gsSec(id) : null; }, icon: function(n){ return gi(n, 18); }, leaflet: gsLeaflet, title: gsAvail('lake') ? gsTitle('lake') : '',
        note: GUIDE_CONFIG.sample && d.maps.items === GuideMaps.EXAMPLE ? 'Example. A host draws the real way from their own house.' : '' });
      gsSideNav(); if (/^#[a-z]+\/getting-there$/.test(location.hash)) gsRoute();
    });
  }
  function gsLeaflet(cb){
    if (window.L && L.map) return cb(true);
    if (GSM.wait) { GSM.wait.push(cb); return; }
    GSM.wait = [cb];
    var css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css'; document.head.appendChild(css);
    var sc = document.createElement('script'); sc.src = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js';
    var done = function(ok){ var w = GSM.wait || []; GSM.wait = null; w.forEach(function(f){ try { f(ok); } catch (x) {} }); };
    sc.onload = function(){ done(!!(window.L && L.map)); }; sc.onerror = function(){ done(false); };
    document.head.appendChild(sc);
  }
  // pts: [{ lat, lng, id, name, sub, n (optional number on the pin), on (open now) }]
  function gsMapDraw(key, el, pts, opts){
    if (!el) return;
    gsLeaflet(function(ok){
      if (!ok) { el.innerHTML = '<p class="gsm-off">The map couldn\'t load. The list still has directions for every place.</p>'; return; }
      var M = GSM.maps[key];
      if (!M || M.el !== el || !document.body.contains(M.map.getContainer())) {
        el.innerHTML = ''; var map = L.map(el, { zoomControl: true, scrollWheelZoom: false, attributionControl: true });
        L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', { maxZoom: 18, attribution: 'Tiles &copy; Esri' }).addTo(map);
        if (M && M.ro) M.ro.disconnect();
        M = GSM.maps[key] = { el: el, map: map, layer: L.layerGroup().addTo(map), byId: {} };
        // A map drawn while its page is hidden has no size (grey box, one tile). Frame it again when it gets one (Dec 25).
        if (window.ResizeObserver) (function(m){ m.ro = new ResizeObserver(function(){ if (!el.clientWidth || !el.clientHeight || !m.frame) return; m.map.invalidateSize({ pan: false }); if (m.todo) m.frame(); }); m.ro.observe(el); })(M);
      }
      M.layer.clearLayers(); M.byId = {};
      var b = [], rr = GUIDE_CONFIG.rental;
      if (rr && rr.lat != null) {
        L.circle([rr.lat, rr.lng], { radius: 700, color: '#1a3a5c', weight: 1.5, fillColor: '#1a3a5c', fillOpacity: 0.12 }).addTo(M.layer)
          .bindTooltip('Your stay (approximate area)', { direction: 'top' });
        L.marker([rr.lat, rr.lng], { icon: L.divIcon({ className: 'gsm-home', html: '🏠', iconSize: [30, 30], iconAnchor: [15, 15] }), keyboard: false, zIndexOffset: 1000 }).addTo(M.layer)
          .bindTooltip('Your stay (approximate area)', { direction: 'top' });
        b.push([rr.lat, rr.lng]);
      }
      var nHome = b.length;
      (pts || []).forEach(function(p){
        if (p.lat == null || p.lng == null) return;
        var html = p.n ? '<span class="gsm-n"' + (p.color ? ' style="background:' + p.color + '"' : '') + '>' + p.n + '</span>' : '<span class="gsm-dot' + (p.on ? ' on' : '') + '"></span>';
        var mk = L.marker([p.lat, p.lng], { icon: L.divIcon({ className: 'gsm-pin', html: html, iconSize: p.n ? [26, 26] : [16, 16], iconAnchor: p.n ? [13, 13] : [8, 8] }), title: p.name, zIndexOffset: p.top ? 900 : 0 });
        mk.bindPopup('<b>' + _hesc(p.name) + '</b>' + (p.sub ? '<br><small>' + _hesc(p.sub) + '</small>' : '') + (p.html ? '<div class="gsm-evs">' + p.html + '</div>' : '')
          + (opts && opts.open && p.id ? '<br><button type="button" class="gsm-open" data-gsm-open="' + _hesc(p.id) + '">Details</button>' : '')
          + '<br><a href="https://www.google.com/maps/dir/?api=1&amp;destination=' + encodeURIComponent(p.lat + ',' + p.lng) + '" target="_blank" rel="noopener" data-gs-track="directions" data-ml-lid="' + _hesc(p.id || '') + '">Directions</a>');
        mk.addTo(M.layer); if (p.id) M.byId[p.id] = mk; b.push([p.lat, p.lng]);
      });
      M.frame = function(){
        M.todo = !el.clientWidth || !el.clientHeight; if (M.todo && window.ResizeObserver) return;
        M.map.invalidateSize();
        // opts.focus = how many of the (closest-first) places to frame at the start, with the house; the rest stay on
        // the map for zooming out (Chuck, Dec 21: don't open the Explore map out at Cumberland and Morgantown)
        var fb = opts && opts.focus ? b.slice(0, nHome + opts.focus) : b;
        if (fb.length > 1) M.map.fitBounds(fb, { padding: [28, 28], maxZoom: 14 }); else if (fb.length) M.map.setView(fb[0], 13); else M.map.setView([39.52, -79.38], 11);
      };
      M.todo = true; setTimeout(M.frame, 30);
    });
  }
  document.addEventListener('click', function(e){
    var b = e.target.closest && e.target.closest('[data-gsm-open]'); if (!b) return;
    var id = b.getAttribute('data-gsm-open'), l = mlPlace(id); if (!l) return;
    var cat = { dining: 'dining', activities: 'activities', attractions: 'sights', services: 'services' }[l.category]; if (!cat) return;
    if (DIR.view === 'map') DIR.view = 'split';
    DIR.cat = cat; DIR.open = id; DIR.shown = Math.max(DIR.shown, 50); dirRender();
    if (location.hash.indexOf('#local') !== 0) location.hash = '#local';
    setTimeout(function(){ var el = document.querySelector('[data-dir-id="' + id + '"]'); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 80);
  });
  function mlWirePicks(){
    document.querySelectorAll('#picks .picks').forEach(function(box){
      var items = [];
      box.querySelectorAll('.pick').forEach(function(pk){
        var b = pk.querySelector('b'); if (!b || b.querySelector('.ph')) return;
        var it = mlPickItem(b.textContent); items.push(it);
        var old = pk.querySelector('.ml-btn'); if (old) old.remove();
        pk.insertAdjacentHTML('beforeend', mlBtn(it, true));
        var live = pk.querySelector('.pick-live'); if (live) live.remove();
        var l = it.k === 'place' ? mlPlace(it.id) : null; if (l) pk.querySelector('div:not(.e)').insertAdjacentHTML('beforeend', pickLive(l));
      });
      var all = box.parentNode.querySelector('.tp-saveday.picks-all'); if (all) all.remove();
      if (items.length > 1) box.insertAdjacentHTML('afterend', '<button type="button" class="tp-saveday picks-all" data-ml-day="' + _hesc(JSON.stringify(items)) + '">☆ Save all our picks to My list</button>');
    });
  }

  /* ---------- EXPLORE DEEP CREEK: native directory (ROADMAP ME1, 2026-12-15) ----------
     The hub's listings (already loaded for Picks and the planner) shown inside the guide: four categories,
     closest to the house first, a few filters, and a tap-to-open card (call, directions, hours, today's
     specials, crowd tip, venue fact). One link out at the bottom for the full site with the map.
     Lodging is deliberately not offered: a host's guide shouldn't send guests to other rentals.
     Falls back to the plain link tiles when the hub can't load. Deep links: #local/dining|activities|sights|services */
  var DIR = { cat: 'dining', q: '', on: {}, shown: 20, open: null, view: 'list' }, DIR_FACTS = null, EV_MORE = {};
  try { var dv = localStorage.getItem('dclguide-dir-view'); if (/^(list|split|map)$/.test(dv)) DIR.view = dv; } catch (x) {}
  var DIR_CATS = {
    dining:     { f: function(l){ return l.category === 'dining' || !!(l.alsoIn && l.alsoIn.dining); }, page: 'restaurants.html', word: 'restaurant' },
    activities: { f: function(l){ return l.category === 'activities'; }, page: 'activities.html', word: 'thing to do', words: 'things to do' },
    sights:     { f: function(l){ return l.category === 'attractions'; }, page: 'activities.html?list=sights', word: 'park or sight', words: 'parks & sights' },
    services:   { f: function(l){ return l.category === 'services'; }, page: 'services.html', word: 'service' }
  };
  // Sort key: drive minutes from the rental; with no rental location set, distance from the middle of the lake
  // (used only for order, never shown as a drive time).
  function dirDist(l){
    var m = driveMin(l); if (m != null) return m; if (l.lat == null) return 9999;
    var dy = (l.lat - 39.51) * 69, dx = (l.lng + 79.33) * 53; return Math.sqrt(dx * dx + dy * dy);
  }
  function dirFeat(l, k){ return !!(l.features && l.features[k]); }
  function dirKids(l){ return (l.vibes || []).indexOf('family') !== -1 || (l.tags || []).indexOf('Family') !== -1; }
  // A place that posted "Closed Christmas Day" is closed that day, whatever its usual hours say (Dec 22). The dates come
  // with the specials data (closedDays), so they only apply once that has loaded.
  function hrsClosed(l){ var H = window.DCLHours, x = H && H.special ? H.special(l.id, H.now().iso) : null; return x && x.status === 'closed' ? { why: x.why || '' } : null; }
  function hrsText(l){ var H = window.DCLHours; if (!H) return ''; return H.statusTextOf(l.id, l.hours ? H.parse(l.hours) : null, H.now(), l.seasonalDates); }
  function dirOpen(l){ var H = window.DCLHours; if (!H) return null; var st = H.statusOf(l.id, l.hours ? H.parse(l.hours) : null, H.now(), l.seasonalDates); return st && st.open !== null ? !!st.open : null; }
  // Holiday hours (Dec 23): the hours shown are the usual ones, so say so. js/hours.js knows the days
  function gsHoliday(){ return window.DCLHours && DCLHours.holiday ? DCLHours.holiday(DCLHours.now().iso) : null; }
  function hrsSure(l){ if (!l.hours || !window.DCLHours) return true; var s = DCLHours.statusOf(l.id, DCLHours.parse(l.hours), DCLHours.now(), l.seasonalDates); return !(s && s.hol); }
  function dirSpecials(l){
    if (!SPC || !window.DCLSpecials || !gsLive()) return [];
    if (!dirSpecials._m || dirSpecials._d !== DCLSpecials.today().date) { dirSpecials._d = DCLSpecials.today().date; dirSpecials._m = DCLSpecials.byListing(dirSpecials._d, { locals: false }); }
    var its = []; (dirSpecials._m[l.id] || []).forEach(function(e){ e.items.forEach(function(i){ i._sid = e.s && e.s.id; its.push(i); }); }); return its;
  }
  var DIR_CHIPS = {
    any:        [['open', 'Open now', function(l){ return dirOpen(l) === true && hrsSure(l); }], ['dog', '🐕 Dog-friendly', function(l){ return dirFeat(l, 'dogFriendly') || dirFeat(l, 'petFriendly'); }]],
    dining:     [['special', 'Special today', function(l){ return dirSpecials(l).length > 0; }], ['takeout', 'Takeout', function(l){ return ((l.features || {}).diningOptions || []).indexOf('takeout') !== -1; }], ['kids', 'Good for kids', dirKids], ['water', 'On the water', function(l){ return dirFeat(l, 'lakefront') || dirFeat(l, 'waterfront') || dirFeat(l, 'boatAccessible'); }]],
    activities: [['kids', 'Good for kids', dirKids], ['indoor', 'Indoor', function(l){ return l.indoor === true; }], ['free', 'Free', function(l){ return (l.tags || []).indexOf('Free') !== -1; }]],
    sights:     [['kids', 'Good for kids', dirKids], ['indoor', 'Indoor', function(l){ return l.indoor === true; }], ['free', 'Free', function(l){ return (l.tags || []).indexOf('Free') !== -1; }]],
    services:   [['rides', '🚐 Rides', function(l){ return /shuttle|transportation|taxi/i.test(l.subcategory || ''); }], ['grocery', 'Groceries', function(l){ return /grocery|food/i.test(l.subcategory || ''); }], ['marina', 'Marinas & boats', function(l){ return /marina|boat/i.test(l.subcategory || ''); }], ['gear', 'Gear & rentals', function(l){ return /gear|rental/i.test(l.subcategory || ''); }]]
  };
  // "Open Christmas Eve" buttons, from a week before a holiday that places have posted hours for (GD44)
  function dirHolChips(cat){
    var H = window.DCLHours; if (!H || !H.holidaysAhead || !HUB.list) return [];
    return H.holidaysAhead(null, 7).filter(function(x){ return HUB.list.some(function(l){ return DIR_CATS[cat].f(l) && (H.special(l.id, x.iso) || {}).status === 'open'; }); })
      .map(function(x){ return ['hol' + x.iso, (/Christmas/.test(x.name) ? '🎄 ' : '') + 'Open ' + x.name, function(l){ return (H.special(l.id, x.iso) || {}).status === 'open'; }]; });
  }
  // "Holiday closure: closed" didn't say which day (Dec 25): a real holiday by name, any other day by its date
  function gsHolName(x){ return DCLHours.holiday(x.date) || new Date(x.date + 'T12:00:00Z').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' }); }
  function dirHolLine(l){
    var H = window.DCLHours; if (!H || !H.upcoming) return '';
    var t = H.now().iso, u = H.upcoming(l.id, null, 4).filter(function(x){ return x.date !== t; });
    return u.length ? '<small class="dir-hd">' + u.map(function(x){ return '<b>' + _hesc(gsHolName(x)) + ':</b> ' + _hesc(x.text); }).join(' · ') + '</small>' : '';
  }
  function dirChipsOf(cat){ return dirHolChips(cat).concat(DIR_CHIPS.any.slice(0, 1).concat((DIR_CHIPS[cat] || []).filter(function(c){ return c[0] !== 'special' || gsLive(); }), cat === 'services' ? [] : DIR_CHIPS.any.slice(1))); }
  function dirKind(l){
    var k = (l.cuisines && l.cuisines.length ? l.cuisines.slice(0, 2).join(', ') : '') || l.subcategory || l.type || l.businessType || '';
    return String(k).replace(/_/g, ' ');
  }
  function mlSpecial(l, i){   // a posted special as a saveable item: today's date, at this restaurant
    var d = window.DCLSpecials ? DCLSpecials.today().date : (window.EventUtils ? EventUtils.localISO() : '');
    return { k: 'special', id: (i._sid || 'sp') + '-' + String(i.title).toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 30), iso: d, time: i.time || '', name: l.name + ': ' + i.title, sub: i.price || '', listingId: l.id };
  }
  function dirRow(l){
    var min = driveMin(l), op = dirOpen(l), sp = dirSpecials(l), isOpen = DIR.open === l.id, tmp = l.status === 'temporarily-closed', off = gsSeasonOff(l);
    var H = window.DCLHours, tx = hrsText(l);
    var meta = [dirKind(l), l.town, min != null ? '~' + min + ' min' : ''].filter(Boolean).map(_hesc).join(' · ');
    var h = '<div class="dir-item' + (isOpen ? ' open' : '') + '" data-dir-id="' + _hesc(l.id) + '">'
      + '<button type="button" class="dir-head" aria-expanded="' + isOpen + '" data-dir-toggle="' + _hesc(l.id) + '"><span class="dir-t"><b>' + _hesc(l.name) + '</b><small>' + meta + '</small>'
      + (tmp ? '<small class="dir-st">Temporarily closed</small>' : off && !/season/i.test(tx) ? '<small class="dir-st">Closed for the season · ' + _hesc(off) + '</small>' : tx ? '<small class="dir-st' + (op && hrsSure(l) ? ' on' : '') + '">' + _hesc(tx) + '</small>' : '')
      + (off || tmp ? '' : dirHolLine(l))
      + (!off && !tmp && gsOutdoor(l) && DIR.cat !== 'dining' ? '<small class="dir-wx">Outdoors · weather permitting</small>' : '')
      + (sp.length ? '<small class="dir-sp">⭐ Special today: ' + _hesc(sp[0].title.length > 70 ? sp[0].title.slice(0, 68) + '…' : sp[0].title) + '</small>' : '')
      + '</span>' + gi('chevron-right', 18) + '</button>';
    if (isOpen) h += dirDetail(l, sp);
    return h + '</div>';
  }
  function dirDetail(l, sp){
    var acts = [], dest = l.lat != null ? l.lat + ',' + l.lng : (l.address || l.name + ' ' + (l.town || '') + ' MD');
    var tk = function(a){ return ' data-gs-track="' + a + '" data-ml-lid="' + _hesc(l.id) + '"'; };
    acts.push(mlBtn({ k: 'place', id: l.id, name: l.name }));
    if (l.phone) acts.push('<a class="gs-btn" href="tel:' + _hesc(l.phone.replace(/[^0-9+]/g, '')) + '"' + tk('call') + '>' + gi('phone', 16) + 'Call</a>');
    acts.push('<a class="gs-btn" href="https://www.google.com/maps/dir/?api=1&amp;destination=' + encodeURIComponent(dest) + '" target="_blank" rel="noopener"' + tk('directions') + '>' + gi('map-pinned', 16) + 'Directions</a>');
    if (l.menuUrl) acts.push('<a class="gs-btn" href="' + _hesc(l.menuUrl) + '" target="_blank" rel="noopener"' + tk('menu') + '>Menu ↗</a>');
    if (l.website) acts.push('<a class="gs-btn" href="' + _hesc(l.website) + '" target="_blank" rel="noopener"' + tk('website') + '>Website ↗</a>');
    var h = '<div class="dir-detail">';
    if (l.description) h += '<p>' + _hesc(l.description.length > 320 ? l.description.slice(0, 318).replace(/\s+\S*$/, '') + '…' : l.description) + '</p>';
    if (l.address) h += '<p class="dir-addr">' + _hesc(l.address) + '</p>';
    if (l.seasonalDates) h += '<p class="dir-addr">🗓 Season: ' + _hesc(l.seasonalDates) + '</p>';
    var hu = window.DCLHours && DCLHours.upcoming ? DCLHours.upcoming(l.id) : []; if (hu.length) h += '<div class="dir-box"><b>Holiday hours</b><ul>' + hu.map(function(x){ return '<li><b>' + _hesc(gsHolName(x)) + ':</b> ' + _hesc(x.text) + (x.note ? '. ' + _hesc(x.note) : '') + '</li>'; }).join('') + '</ul></div>';
    if (l.hours) {
      var H = window.DCLHours, today = hrsClosed(l) ? 'Closed' : H ? H.todayText(H.week(l.id, H.parse(l.hours)), H.now()) : '';
      h += '<details class="dir-hours"><summary>Hours' + (today ? ': today ' + _hesc(today) : '') + '</summary><p>' + l.hours.split('|').map(function(x){ return _hesc(x.trim()); }).join('<br>') + '</p></details>';
    }
    if (sp.length) h += '<div class="dir-box"><b>⭐ Today\'s specials</b><ul>' + sp.slice(0, 4).map(function(i){ return '<li>' + _hesc(i.title) + (i.price ? ' · ' + _hesc(i.price) : '') + (i.time ? ' <small>(' + _hesc(i.time) + ')</small>' : '') + ' ' + mlBtn(mlSpecial(l, i), true) + '</li>'; }).join('') + '</ul></div>';
    if (l.crowdTip) h += '<div class="dir-box"><b>🕒 Beat the crowds</b> ' + _hesc(l.crowdTip) + '</div>';
    var f = DIR_FACTS && DIR_FACTS.filter(function(x){ return x.listingId === l.id; })[0];
    if (f) h += '<div class="dir-box dir-fact"><b>💡 Did you know?</b> ' + _hesc(f.title) + ' ' + _hesc(f.text) + '</div>';
    h += '<div class="dir-acts">' + acts.join('') + '</div>';
    var pg = DIR_CATS[DIR.cat].page.split('?')[0];
    // (Dec 16) no link out to the website: everything stays in the guide
    return h + '</div>';
  }
  function dirRender(){
    var box = $('dirBox'); if (!box) return;
    if (!HUB.list || !HUB.list.length) { box.hidden = true; if ($('dirFallback')) $('dirFallback').hidden = false; return; }
    box.hidden = false; if ($('dirFallback')) $('dirFallback').hidden = true;
    var C = DIR_CATS[DIR.cat], chips = dirChipsOf(DIR.cat), q = DIR.q.toLowerCase();
    box.querySelectorAll('[data-dir-cat]').forEach(function(b){ b.setAttribute('aria-pressed', b.getAttribute('data-dir-cat') === DIR.cat ? 'true' : 'false'); });
    $('dirChips').innerHTML = chips.map(function(c){ return '<button type="button" data-dir-chip="' + c[0] + '" aria-pressed="' + (DIR.on[c[0]] ? 'true' : 'false') + '">' + c[1] + '</button>'; }).join('');
    var list = HUB.list.filter(function(l){ return l.status !== 'closed' && l.status !== 'removed' && C.f(l); })
      .filter(function(l){ return !q || (l.name + ' ' + dirKind(l) + ' ' + (l.town || '') + ' ' + (l.tags || []).join(' ') + ' ' + (l.description || '')).toLowerCase().indexOf(q) !== -1; })
      .filter(function(l){ return chips.every(function(c){ return !DIR.on[c[0]] || c[2](l); }); })
      .map(function(l){ return { l: l, m: dirDist(l) }; })
      .sort(function(a, b){ return (a.l.status === 'temporarily-closed') - (b.l.status === 'temporarily-closed') || (!!gsSeasonOff(a.l)) - (!!gsSeasonOff(b.l)) || a.m - b.m || a.l.name.localeCompare(b.l.name); })
      .map(function(x){ return x.l; });
    var n = list.length, words = C.words || C.word + 's';
    $('dirCount').textContent = n ? n + ' ' + (n === 1 ? C.word : words) + (GUIDE_CONFIG.rental ? ', closest to the house first' : ', closest to the lake first') : '';
    var hol = gsHoliday(), hb = $('dirHol'); if (hol && !hb) $('dirCount').insertAdjacentHTML('beforebegin', '<p class="dir-hol" id="dirHol" role="note"><b>It\'s ' + _hesc(hol) + '.</b> Many places close early or all day. “Call first” means we only have a place’s usual hours.</p>'); else if (!hol && hb) hb.remove();
    $('dirList').innerHTML = n ? list.slice(0, DIR.shown).map(dirRow).join('')
      : '<p class="dir-none">Nothing matches. ' + (Object.keys(DIR.on).some(function(k){ return DIR.on[k]; }) || q ? '<button type="button" class="dir-clear" data-dir-clear>Clear the filters</button>' : '') + '</p>';
    var more = $('dirMore'); more.hidden = n <= DIR.shown; more.textContent = 'Show more (' + (n - DIR.shown) + ')';
    dirMapView(list);
    if ($('dirSite')) { var ds = $('dirSite').closest('p') || $('dirSite'); ds.hidden = true; }   // stays in the guide (Dec 16)
  }
  // GD18: List / Split / Map, like the website. The map shows every place in the current filter, plus the house.
  function dirMapView(list){
    var box = $('dirBox'), cnt = $('dirCount'); if (!box || !cnt) return;
    if (!$('dirViews')) {
      cnt.insertAdjacentHTML('afterend', '<div class="dir-views" id="dirViews" role="group" aria-label="View">'
        + '<button type="button" data-dir-view="list">☰ List</button><button type="button" data-dir-view="split">◧ Split</button><button type="button" data-dir-view="map">🗺 Map</button></div>');
      var wrap = document.createElement('div'); wrap.className = 'dir-split'; wrap.id = 'dirSplit';
      var col = document.createElement('div'); col.className = 'dir-col';
      $('dirList').parentNode.insertBefore(wrap, $('dirList')); col.appendChild($('dirList')); col.appendChild($('dirMore'));
      wrap.appendChild(col); wrap.insertAdjacentHTML('beforeend', '<div class="dir-map" id="dirMap" aria-label="Map of these places"></div>');
    }
    box.querySelectorAll('[data-dir-view]').forEach(function(b){ b.setAttribute('aria-pressed', b.getAttribute('data-dir-view') === DIR.view ? 'true' : 'false'); });
    $('dirSplit').className = 'dir-split v-' + DIR.view;
    if (DIR.view === 'list') return;
    gsMapDraw('dir', $('dirMap'), list.slice(0, 300).map(function(l){
      var m = driveMin(l); return { lat: l.lat, lng: l.lng, id: l.id, name: l.name, sub: [dirKind(l), m != null ? '~' + m + ' min drive' : ''].filter(Boolean).join(' · '), on: dirOpen(l) === true && hrsSure(l) };
    }), { open: true, focus: Math.min(DIR.shown || 20, 20) });
  }
  (function dirWire(){
    var box = $('dirBox'); if (!box) return;
    box.addEventListener('click', function(e){
      var t = e.target.closest('button'); if (!t) return;
      if (t.hasAttribute('data-dir-cat')) { DIR.cat = t.getAttribute('data-dir-cat'); DIR.on = {}; DIR.q = ''; $('dirQ').value = ''; DIR.shown = 20; DIR.open = null; dirRender(); try { history.replaceState(null, '', '#local/' + DIR.cat); } catch (x) {} }
      else if (t.hasAttribute('data-dir-view')) { DIR.view = t.getAttribute('data-dir-view'); try { localStorage.setItem('dclguide-dir-view', DIR.view); } catch (x) {} dirRender(); }
      else if (t.hasAttribute('data-dir-chip')) { var k = t.getAttribute('data-dir-chip'); DIR.on[k] = !DIR.on[k]; DIR.shown = 20; dirRender(); }
      else if (t.hasAttribute('data-dir-clear')) { DIR.on = {}; DIR.q = ''; $('dirQ').value = ''; dirRender(); }
      else if (t.id === 'dirMore') { DIR.shown += 20; dirRender(); }
      else if (t.hasAttribute('data-dir-toggle')) {
        var id = t.getAttribute('data-dir-toggle'); DIR.open = DIR.open === id ? null : id; dirRender();
        var row = box.querySelector('[data-dir-toggle="' + id + '"]'); if (row) row.focus();
        if (DIR.open) gsTrack('place_open', { k: 'place', id: id });
      }
    });
    var tq; $('dirQ').addEventListener('input', function(){ clearTimeout(tq); var v = this.value; tq = setTimeout(function(){ DIR.q = v.trim(); DIR.shown = 20; DIR.open = null; dirRender(); }, 200); });
    function fromHash(){ var m = /^#local\/(dining|activities|sights|services)\b/.exec(location.hash); if (m && m[1] !== DIR.cat) { DIR.cat = m[1]; DIR.on = {}; DIR.q = ''; if ($('dirQ')) $('dirQ').value = ''; DIR.open = null; DIR.shown = 20; dirRender(); } }
    window.addEventListener('hashchange', fromHash); fromHash();
  })();

  /* ---------- DID YOU KNOW? (ROADMAP A48) ----------
     A local fact on the guide's Home screen, from the tourism site's facts (free data feed). One a day,
     this season's first; facts about the rental's town (GUIDE_CONFIG.rental.town) come first. Fails quietly. */
  var GFACTS = null;
  function loadFacts(){
    feedFetchJSON(SITE + '/data/facts.json').then(function(j){
      var m = gsSeasonISO() ? isoDate(gsSeasonISO()).getMonth() : new Date().getMonth(), season = ['Winter','Winter','Spring','Spring','Spring','Summer','Summer','Summer','Fall','Fall','Fall','Winter'][m];
      var town = GUIDE_CONFIG.rental && GUIDE_CONFIG.rental.town;
      DIR_FACTS = ((j && j.dcl_facts) || []).filter(function(f){ return f.status === 'active' && f.verified && f.listingId; });   // venue facts for the directory (ME1)
      var all = ((j && j.dcl_facts) || []).filter(function(f){ return f.status === 'active' && f.verified && (!(f.seasons || []).length || f.seasons.indexOf(season) !== -1); });
      var local = town ? all.filter(function(f){ return (f.places || []).indexOf(town) !== -1; }) : [];
      GFACTS = local.length >= 3 ? local : all;
      if (GFACTS.length) gsData();
    }).catch(function(){});
  }
  function gsFactCard(){
    if (!GFACTS || !GFACTS.length) return '';
    var f = GFACTS[Math.floor(Date.now() / 864e5) % GFACTS.length], src = (f.sources || [])[0];
    return '<div class="gs-hd"><h2>Did you know?</h2></div><div class="gs-card gs-about gs-factcard"><p><b>' + gsEsc(f.title) + '</b> ' + gsEsc(f.text) + '</p>'
      + (src ? '<p class="gs-src"><a href="' + gsEsc(src.url) + '" target="_blank" rel="noopener">Source: ' + gsEsc(src.label) + ' ↗</a></p>' : '') + '</div>';
  }
  function renderSpecials(){
    if (SPC && window.DCLSpecials) { try { mlWirePicks(); } catch (x) {} }   // picks show today's specials too (GD10)
    if (!SPC || !window.DCLSpecials || !$('twSky')) return;
    var box = $('twSpecials');
    if (!box) { box = document.createElement('div'); box.id = 'twSpecials'; box.className = 'card tw-spc'; box.hidden = true; $('twSky').parentNode.insertBefore(box, $('twSky')); }
    var byId = {}; (HUB.list || []).forEach(function(l){ byId[l.id] = l; });
    function pick(offset){
      var d = DCLSpecials.today(); if (offset) { var t = new Date(d.date + 'T12:00:00Z'); t.setUTCDate(t.getUTCDate() + offset); d = { date: t.toISOString().slice(0, 10) }; }
      var m = DCLSpecials.byListing(d.date, { locals: false });
      return Object.keys(m).filter(function(id){ var l = byId[id]; return l && l.status !== 'closed' && l.status !== 'removed'; })
        .map(function(id){ return { l: byId[id], xs: m[id], min: driveMin(byId[id]) }; })
        .sort(function(a, b){ return (a.min == null ? 999 : a.min) - (b.min == null ? 999 : b.min) || a.l.name.localeCompare(b.l.name); });
    }
    var list = pick(0), when = 'Today';
    if (!list.length) { list = pick(1); when = 'Tomorrow'; }
    if (!list.length) { box.hidden = true; return; }
    var rows = list.slice(0, 3).map(function(x){
      var its = []; x.xs.forEach(function(e){ e.items.forEach(function(i){ its.push(i); }); });
      var i = its[0], txt = i.title.length > 100 ? i.title.slice(0, 98) + '…' : i.title;
      i._sid = x.xs[0] && x.xs[0].s && x.xs[0].s.id;
      return '<li>' + mlBtn(mlSpecial(x.l, i), true) + '<b>' + _hesc(x.l.name) + '</b>' + (x.min != null ? ' <span class="tw-spc-mi">· ' + x.min + ' min drive</span>' : '')
        + '<br><span>' + _hesc(txt) + (i.time ? ' <small>(' + _hesc(i.time) + ')</small>' : '') + (its.length > 1 ? ' <small>+' + (its.length - 1) + ' more</small>' : '') + '</span></li>';
    }).join('');
    box.innerHTML = '<h3 class="tw-spch">🍽️ ' + when + '\'s specials near the house</h3><ul class="tw-spc-list">' + rows + '</ul>'
      + '<p class="tw-more">' + (list.length > 3 ? list.length + ' places have specials ' + when.toLowerCase() + '. ' : '') + 'As posted by the restaurants; call to confirm. '
      + '<button type="button" class="tw-link" data-gs-specials>See all ' + when.toLowerCase() + '\'s specials</button></p>';
    box.hidden = false;
  }

  var EV_FALLBACK = '<p class="tw-muted">See what\'s on this week in the <a href="' + SITE + '/events.html" target="_blank" rel="noopener">Deep Creek events calendar ↗</a>.</p>';
  function loadScript(src, cb){ var sc = document.createElement('script'); sc.src = src; sc.onload = function(){ cb(true); }; sc.onerror = function(){ cb(false); }; document.head.appendChild(sc); }
  // Site helpers (hours, slopes, specials, night sky, event utils): the free feed first, the deployed site copy if it fails.
  function loadSiteJs(name, cb){
    var site = (SITE || 'https://deepcreeklake-tourism.netlify.app') + '/js/' + name;
    if (!window.GS_FEED) return loadScript(site, cb);
    loadScript(window.GS_FEED + (window.GS_NEXT || '') + 'js/' + name + (window.GS_V || ''), function(ok){ if (ok) cb(true); else loadScript(site, cb); });
  }
  function loadEvents(){
    var box = $('twEvents'); if (!box) return;
    var src = GUIDE_CONFIG.events || (SITE + '/data/events.json');
    function go(){
      feedFetchJSON(src)   // the free data feed first (updated ~10 min after a hub-admin save), the deployed copy if it fails
        .then(function(j){ startEvents(j.dcl_events || j.events || []); })
        .catch(function(){ box.innerHTML = EV_FALLBACK; });
    }
    if (window.EventUtils) go();
    else loadSiteJs('event-utils.js', function(ok){ if (ok && window.EventUtils) go(); else box.innerHTML = EV_FALLBACK; });
  }
  function shortTime(t){ if (/^12:00 AM\s*[–-]\s*11:\d\d PM$/i.test(t)) return 'All day'; return String(t).replace(/\b([01]\d|2[0-3]):(\d\d)\b(?!\s*[AP]M)/gi, function(m, h, n){ return (h % 12 || 12) + ':' + n + (h < 12 ? ' AM' : ' PM'); }).replace(/:00 (AM|PM)/g, ' $1'); }
  // venue name only: drop the street address ("Last Chair Bar, Wisp Resort, 296 Marsh Hill Rd" -> "Last Chair Bar, Wisp Resort")
  function venue(e){
    var parts = String(e.location || e.town || '').split(/,\s*/), keep = [];
    for (var i = 0; i < parts.length && !/^\d/.test(parts[i]); i++) keep.push(parts[i]);
    return keep.slice(0, 2).join(', ');
  }
  function safeUrl(u){ return /^https?:\/\//i.test(u || '') ? u : ''; }

  /* Events browser: List / Calendar / Panes, time chips, guest quick picks, category, search.
     Hosts can set GUIDE_CONFIG.eventPicks (which quick picks show) and GUIDE_CONFIG.hideEventTypes
     (categories or tags guests won't want; high-school sports are hidden by default). */
  var EV = { all: [], view: 'list', range: 'week', cat: '', pick: '', q: '', month: null, day: null, sel: null };
  try { var savedView = localStorage.getItem('dclguide-ev-view'); if (/^(list|calendar|panes|map)$/.test(savedView)) EV.view = savedView; } catch (x) {}
  var EV_HIDE = GUIDE_CONFIG.hideEventTypes || ['Local High School Event'];
  function evHas(e, catRe, textRe){ return catRe.test(e.category || '') || textRe.test(((e.tags || []).join(' ') + ' ' + e.name).toLowerCase()); }
  var EV_PICKS = {
    music:    { label:'🎵 Live music',      test:function(e){ return evHas(e, /^music$/i, /live music|concert|\bband\b|\bdj\b|open mic|karaoke/); } },
    family:   { label:'👨‍👩‍👧 Kids & family',  test:function(e){ return evHas(e, /family|kids/i, /family|kids|children|story ?time|santa/); } },
    food:     { label:'🍽️ Food & drink',    test:function(e){ return evHas(e, /food|dining|specials|market/i, /dining|food|brewery|wine|beer|tasting|farmers market/); } },
    outdoors: { label:'🌲 Outdoors',         test:function(e){ return evHas(e, /outdoor|sports/i, /outdoor|state park|hike|hiking|\bski|snowshoe|paddle|fishing/); } },
    arts:     { label:'🎭 Arts & theater',   test:function(e){ return evHas(e, /arts|theater|entertainment/i, /theater|theatre|\bart\b|gallery|comedy|trivia/); } },
    holiday:  { label:'🎄 Holidays & festivals', test:function(e){ return evHas(e, /holiday|festival/i, /holiday|christmas|festival|fireworks|new year/); } },
    near:     { label:'📍 Within 15 min',    test:function(e){ var m = evDrive(e); return m != null && m <= 15; }, needsRental:true }
  };
  var EV_PICK_IDS = (GUIDE_CONFIG.eventPicks || ['music','family','food','outdoors','arts','holiday','near'])
    .filter(function(k){ return EV_PICKS[k] && (!EV_PICKS[k].needsRental || GUIDE_CONFIG.rental); });
  var MONTH_NAMES = ['January','February','March','April','May','June','July','August','September','October','November','December'];

  // Most events have no map pin: borrow the location of the hub listing whose name appears in the event's venue
  var EV_LOC = {};
  function evNorm(x){ return String(x || '').toLowerCase().replace(/&amp;/g, '&').replace(/[’']/g, '').replace(/[^a-z0-9&]+/g, ' ').trim(); }
  function evLoc(e){
    if (e.lat != null && e.lng != null) return e;
    if (e.id in EV_LOC) return EV_LOC[e.id];
    var hay = ' ' + evNorm(e.location + ' ' + (e.address || '')) + ' ', best = null;
    (HUB.list || []).forEach(function(l){
      var n = evNorm(l.name); if (n.length < 5 || l.lat == null || l.status === 'closed') return;
      if (hay.indexOf(' ' + n + ' ') !== -1 && (!best || n.length > evNorm(best.name).length)) best = l;
    });
    return (EV_LOC[e.id] = best);
  }
  function evDrive(e){ var l = evLoc(e); return l ? driveMin(l) : null; }
  function evById(id){ for (var i = 0; i < EV.all.length; i++) if (EV.all[i].id === id) return EV.all[i]; return null; }
  // Local community events (school, library, town meetings…): hidden unless the guest ticks "Include local community events".
  // Same rule as the site's Events page: set in hub-admin (local: true/false), otherwise EventUtils guesses. 2026-12-15
  try { EV.local = localStorage.getItem('dclguide-ev-local') === 'on'; } catch (x) { EV.local = false; }
  function evIsLocal(e){ return e.local === true || (e.local !== false && !!window.EventUtils && !!window.EventUtils.audienceOf && window.EventUtils.audienceOf(e).local); }
  function evHidden(e){ return EV_HIDE.indexOf(e.category) !== -1 || (e.tags || []).some(function(t){ return EV_HIDE.indexOf(t) !== -1; }) || (!EV.local && evIsLocal(e)); }
  function evOk(e){
    if (evHidden(e)) return false;
    if (EV.cat && (e.category || 'Other') !== EV.cat) return false;
    if (EV.pick && EV_PICKS[EV.pick] && !EV_PICKS[EV.pick].test(e)) return false;
    if (EV.q) {
      var hay = [e.name, e.description, e.category, e.location, e.town, (e.tags || []).join(' ')].join(' ').toLowerCase();
      if (!EV.q.toLowerCase().split(/\s+/).every(function(w){ return hay.indexOf(w) !== -1; })) return false;
    }
    return true;
  }
  function rangeDays(){
    var U = window.EventUtils, t = U.localISO(), wd = isoDate(t).getDay();
    if (EV.range === 'today') return [t, t];
    if (EV.range === 'weekend') return [wd === 0 || wd >= 5 ? t : U.addDays(t, 5 - wd), U.addDays(t, wd === 0 ? 0 : 7 - wd)];
    if (EV.range === 'month') return [t, U.addDays(t, 29)];
    return [t, U.addDays(t, 6)];
  }
  var RANGE_LABEL = { today:'today', weekend:'this weekend', week:'in the next 7 days', month:'in the next 30 days' };
  function dayLabel(iso){ var U = window.EventUtils; if (!U) return dayLong(iso); var t = U.localISO(); return iso === t ? 'Today' : iso === U.addDays(t, 1) ? 'Tomorrow' : dayLong(iso); }

  // Each matching event once, under the first day it happens in the chosen time span
  function evAgenda(){
    var U = window.EventUtils, r = rangeDays(), list = EV.all.filter(evOk), t = U.localISO(), seen = {}, groups = [], seasonal = [];
    var nowMin = new Date().getHours() * 60 + new Date().getMinutes();
    for (var d = r[0]; d <= r[1]; d = U.addDays(d, 1)) {
      var occ = U.occurrencesOn(list, d), season = occ.filter(function(o){ return o.kind === 'season'; });
      occ = occ.filter(function(o){ return o.kind !== 'season'; });
      if (d === t) { var B = U.dayBuckets(occ, nowMin); B.now.forEach(function(o){ o.now = true; }); occ = B.now.concat(B.allDay, B.later); }   // today: drop what's over
      var g = { iso:d, items:[] };
      occ.concat(season).forEach(function(o){
        var it = seen[o.e.id];
        if (it) { it.more++; return; }
        it = seen[o.e.id] = { o:o, iso:d, more:0 };
        (o.kind === 'season' ? seasonal : g.items).push(it);
      });
      if (g.items.length) groups.push(g);
    }
    return { groups:groups, seasonal:seasonal, count:Object.keys(seen).length };
  }
  function evKey(it){ return it.o.e.id + '|' + it.iso; }
  function evRow(it, inlineDetail){
    var e = it.o.e, sel = EV.sel === evKey(it), m = evDrive(e);
    var meta = [venue(e), m ? 'about ' + m + ' min away' : '',
      it.o.kind === 'weekly' && e.schedule && e.schedule.dayOfWeek ? 'every ' + e.schedule.dayOfWeek : '',
      it.o.kind === 'dated' && it.more ? '+' + it.more + ' more date' + (it.more > 1 ? 's' : '') : ''].filter(Boolean).join(' · ');
    var when = it.o.time ? shortTime(it.o.time) : (it.o.kind === 'season' ? 'All season' : 'Time TBA');
    return '<div class="tw-ev' + (sel ? ' sel' : '') + '" role="button" tabindex="0" aria-expanded="' + sel + '" data-ev="' + _hesc(e.id) + '" data-iso="' + it.iso + '" data-time="' + _hesc(it.o.time || '') + '">'
      + '<div class="t">' + (it.o.now ? '<span class="now">● NOW</span><br>' : '') + _hesc(when) + '</div>'
      + '<div class="b"><b>' + _hesc(e.name) + '</b>' + (evIsLocal(e) ? ' <span class="tw-local-tag">Local</span>' : '') + (meta ? '<div class="w">' + _hesc(meta) + '</div>' : '') + '</div>'
      + '<span class="tw-cat">' + _hesc(e.category || 'Other') + '</span></div>'
      + (inlineDetail && sel ? '<div class="tw-det">' + evDetail(e, it.iso, it.o.time, true) + '</div>' : '');
  }
  function evDetail(e, iso, time, inline){
    var U = window.EventUtils, t = U.localISO(), when = '';
    if (e.type === 'dated') {
      var up = (e.dates || []).filter(function(d){ return d && d.date >= t; }).slice(0, 5);
      if (up.length) when = up.map(function(d){ return _hesc(dayLong(d.date) + (d.time ? ' · ' + shortTime(d.time) : '')); }).join('<br>');
    } else {
      var sc = e.schedule || {}, ms = sc.months || [];
      when = _hesc([sc.dayOfWeek ? (U.isWeekly(e) ? 'Every ' + sc.dayOfWeek : sc.dayOfWeek) : '', sc.time ? shortTime(sc.time) : '',
        ms.length ? ms[0].slice(0, 3) + (ms.length > 1 ? '–' + ms[ms.length - 1].slice(0, 3) : '') : ''].filter(Boolean).join(' · '));
    }
    var where = [e.location, e.address && e.address !== e.location ? e.address : ''].filter(Boolean).join(', ');
    var m = evDrive(e), web = safeUrl(e.website), phone = String(e.phone || '').replace(/[^0-9]/g, '');
    var loc = e.lat != null && e.lng != null ? e : null;   // the event's own pin; otherwise search the address
    var mapQ = loc ? loc.lat + ',' + loc.lng : (where ? encodeURIComponent(where) : '');
    var cal = '';
    if (iso && U.canCalendar && U.canCalendar(e)) {
      try { var L = U.calendarLinks(e, iso, time || null);
        cal = '<div class="tw-addcal">📅 Add to calendar: <button type="button" data-ics="' + _hesc(e.id) + '">Phone / Apple / Outlook</button> · <a href="' + _hesc(L.google) + '" target="_blank" rel="noopener">Google</a></div>'; } catch (x) {}
    }
    return (inline ? '' : '<span class="tw-cat">' + _hesc(e.category || 'Other') + '</span><h3 class="tw-dh">' + _hesc(e.name) + '</h3>')
      + (e.description ? '<p>' + _hesc(String(e.description).slice(0, 500)) + (String(e.description).length > 500 ? '…' : '') + '</p>' : '')
      + '<dl>' + (when ? '<dt>When</dt><dd>' + when + '</dd>' : '')
      + (where ? '<dt>Where</dt><dd>' + _hesc(where) + (m ? ' <span class="tw-mi">(about ' + m + ' min away)</span>' : '') + '</dd>' : '')
      + (phone.length === 10 || phone.length === 11 ? '<dt>Phone</dt><dd><a href="tel:' + phone + '">' + _hesc(e.phone) + '</a></dd>' : '') + '</dl>'
      + '<div class="tw-acts">' + (web ? '<a class="tw-btn" href="' + _hesc(web) + '" target="_blank" rel="noopener">More info ↗</a>' : '')
      + (mapQ ? '<a class="tw-btn alt" href="https://www.google.com/maps/search/?api=1&query=' + mapQ + '" target="_blank" rel="noopener">Directions</a>' : '')
      + ''   // (Dec 16) no "On the events site" link: the event's details are all here
      + mlBtn({ k: 'event', id: e.id, iso: iso || t, time: time || '', name: e.name, sub: venue(e), listingId: e.venueId || '' }) + '</div>' + cal;
  }
  function evCalendar(box){
    var U = window.EventUtils, t = U.localISO();
    if (!EV.month) EV.month = t.slice(0, 7);
    if (!EV.day || EV.day.slice(0, 7) !== EV.month) EV.day = EV.month === t.slice(0, 7) ? t : EV.month + '-01';
    var y = +EV.month.slice(0, 4), mo = +EV.month.slice(5, 7) - 1, startOff = new Date(y, mo, 1).getDay(), nDays = new Date(y, mo + 1, 0).getDate();
    var list = EV.all.filter(evOk), ids = {}, cells = '';
    ['S','M','T','W','T','F','S'].forEach(function(d){ cells += '<div class="tw-dow" aria-hidden="true">' + d + '</div>'; });
    for (var i = 0; i < startOff; i++) cells += '<div class="tw-cell other"></div>';
    for (var d = 1; d <= nDays; d++) {
      var iso = EV.month + '-' + (d < 10 ? '0' : '') + d;
      var occ = U.occurrencesOn(list, iso).filter(function(o){ return o.kind !== 'season'; });
      occ.forEach(function(o){ ids[o.e.id] = 1; });
      cells += '<button type="button" class="tw-cell' + (iso < t ? ' past' : '') + (iso === t ? ' today' : '') + (iso === EV.day ? ' sel' : '') + '" data-day="' + iso + '" aria-pressed="' + (iso === EV.day) + '" aria-label="' + dayLong(iso) + ': ' + occ.length + ' event' + (occ.length === 1 ? '' : 's') + '">'
        + '<span class="n">' + d + '</span>' + (occ.length ? '<span class="dots">' + new Array(Math.min(occ.length, 4) + 1).join('<i></i>') + '</span>' : '') + '</button>';
    }
    var season = U.occurrencesOn(list, EV.month + '-15').filter(function(o){ return o.kind === 'season'; });
    var dayOcc = U.occurrencesOn(list, EV.day).filter(function(o){ return o.kind !== 'season'; });
    var n = Object.keys(ids).length + season.length;
    $('twCount').textContent = n + ' event' + (n === 1 ? '' : 's') + ' in ' + MONTH_NAMES[mo];
    box.innerHTML = '<div class="tw-calhead"><button type="button" class="tw-chip" data-mon="-1" aria-label="Previous month">‹</button><h4>' + MONTH_NAMES[mo] + ' ' + y + '</h4>'
      + '<button type="button" class="tw-chip" data-mon="1" aria-label="Next month">›</button><button type="button" class="tw-chip" data-mon="0">Today</button></div>'
      + (season.length ? '<p class="tw-note">Also during ' + MONTH_NAMES[mo] + ': ' + season.map(function(o){ return '<button type="button" class="tw-link" data-open="' + _hesc(o.e.id) + '">' + _hesc(o.e.name) + '</button>'; }).join(', ') + '</p>' : '')
      + '<div class="tw-grid">' + cells + '</div>'
      + '<div class="tw-day"><h4>' + dayLabel(EV.day) + '</h4>' + (dayOcc.length ? dayOcc.map(function(o){ return evRow({ o:o, iso:EV.day, more:0 }, false); }).join('') : '<p class="tw-muted">Nothing listed for this day.</p>') + '</div>';
  }
  function evRender(){
    var box = $('twEvents'); if (!box || !window.EventUtils) return;
    document.querySelectorAll('#thisweek [data-tv]').forEach(function(b){ b.setAttribute('aria-pressed', String(b.getAttribute('data-tv') === EV.view)); });
    document.querySelectorAll('#thisweek [data-tr]').forEach(function(b){ b.setAttribute('aria-pressed', String(b.getAttribute('data-tr') === EV.range)); });
    document.querySelectorAll('#thisweek [data-tp]').forEach(function(b){ b.setAttribute('aria-pressed', String(b.getAttribute('data-tp') === EV.pick)); });
    $('twRanges').hidden = EV.view === 'calendar';
    if (EV.view === 'calendar') return evCalendar(box);
    var a = evAgenda(), flat = [];
    a.groups.forEach(function(g){ g.items.forEach(function(it){ flat.push(it); }); });
    a.seasonal.forEach(function(it){ flat.push(it); });
    $('twCount').textContent = a.count + ' event' + (a.count === 1 ? '' : 's') + ' ' + RANGE_LABEL[EV.range];
    if (!flat.length) {
      box.innerHTML = '<p class="tw-muted">No events match.' + (EV.cat || EV.pick || EV.q || EV.range !== 'month' ? ' <button type="button" class="tw-link" data-clear>Show everything in the next 30 days</button>' : '') + '</p>';
      return;
    }
    var panes = EV.view === 'panes', cur = null;
    if (panes) { cur = flat.filter(function(it){ return evKey(it) === EV.sel; })[0] || flat[0]; EV.sel = evKey(cur); }
    var CAP = 6, html = a.groups.map(function(g){   // EV_MORE: days the guest opened in full (Dec 16)
      return '<div class="tw-day"><h4>' + dayLabel(g.iso) + '</h4>' + g.items.slice(0, EV_MORE[g.iso] ? 999 : CAP).map(function(it){ return evRow(it, !panes); }).join('')
        + (g.items.length > CAP && !EV_MORE[g.iso] ? '<p class="tw-more"><button type="button" class="tw-link" data-ev-more="' + g.iso + '">+ ' + (g.items.length - CAP) + ' more that day</button></p>' : '') + '</div>';
    }).join('') + (a.seasonal.length ? '<div class="tw-day"><h4>Going on all season</h4>' + a.seasonal.map(function(it){ return evRow(it, !panes); }).join('') + '</div>' : '');
    box.innerHTML = panes
      ? '<div class="tw-panes"><div class="tw-pdet" id="twPdet">' + evDetail(cur.o.e, cur.o.kind === 'season' ? null : cur.iso, cur.o.time) + '</div><div class="tw-plist">' + html + '</div></div>'
      : (EV.view === 'map' ? '<div class="gsm-box tw-map" id="twMap" aria-label="Map of these events"></div>' : '') + html;
    if (EV.view === 'map') evMapDraw(a);
  }
  // GD18: one pin per venue; its popup lists what's on there (tap one for the details)
  function evMapDraw(a){
    var by = {}, order = [];
    a.groups.forEach(function(g){ g.items.forEach(function(it){
      var e = it.o.e, l = evLoc(e); if (!l || l.lat == null) return;
      var k = (+l.lat).toFixed(4) + ',' + (+l.lng).toFixed(4);
      if (!by[k]) { by[k] = { lat: l.lat, lng: l.lng, name: venue(e) || l.name || e.location || 'Event', evs: [] }; order.push(k); }
      if (by[k].evs.length < 6) by[k].evs.push('<div class="tw-ev tw-ev-pop" role="button" tabindex="0" data-ev="' + _hesc(e.id) + '" data-iso="' + it.iso + '" data-time="' + _hesc(it.o.time || '') + '"><small>' + _hesc(isoDate(it.iso).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) + (it.o.time ? ' · ' + shortTime(it.o.time) : '')) + '</small> ' + _hesc(e.name) + '</div>');
    }); });
    gsMapDraw('ev', $('twMap'), order.map(function(k){ var v = by[k], m = driveMin(v); return { lat: v.lat, lng: v.lng, name: v.name, sub: m != null ? '~' + m + ' min drive' : '', html: v.evs.join('') }; }), {});
  }
  function evDialog(e, iso, time){
    $('twDlgBody').innerHTML = evDetail(e, iso, time, false);
    var dl = $('twDlg'); if (dl.showModal) dl.showModal(); else dl.setAttribute('open', '');
  }
  /* This week, in three tabs (Dec 27): Events, Weather & sky, Slopes & lake. The page had grown to nine phone screens.
     Links: #thisweek/events, /weather, /sky, /slopes. Any other #thisweek/<heading> opens the tab that heading is in. */
  var TW = [['ev', 'events', 'Events'], ['wx', 'weather', 'Weather & sky'], ['out', 'slopes', '']];
  function twTabs(sec){
    var fc = $('twFc'), box = sec.querySelector('.tw-evbox'), card = fc && fc.closest('.card'); if (!card || !box || $('twOut')) return;
    var ld = sec.querySelector('.lead'); if (ld) ld.textContent = 'What\'s on, the forecast and lake conditions, updated every day.';
    card.classList.add('tw-p-wx'); if ($('twSky')) $('twSky').classList.add('tw-p-wx'); box.classList.add('tw-p-ev');
    card.insertAdjacentHTML('beforebegin', '<div class="tw-tabs" role="group" aria-label="Show">' + TW.map(function(t){ return '<button type="button" data-twt="' + t[0] + '">' + t[2] + '</button>'; }).join('') + '</div>');
    card.insertAdjacentHTML('afterend', '<div class="tw-p-out" id="twOut"><div id="twSlopes"></div><div id="twFoliage"></div><div id="twLake"></div></div>');
    twSet('ev'); twOutName();
    if (window.MutationObserver) new MutationObserver(twOutName).observe($('twOut'), { childList: true, subtree: true });
    sec.querySelector('.tw-tabs').addEventListener('click', function(e){
      var b = e.target.closest('[data-twt]'); if (!b) return; var k = b.getAttribute('data-twt'); twSet(k);
      try { history.replaceState(null, '', '#thisweek/' + TW.filter(function(t){ return t[0] === k; })[0][1]); } catch (x) {} gsSideNav();
    });
  }
  function twOutName(){   // what the third tab holds depends on the season; empty = no tab
    var b = document.querySelector('[data-twt="out"]'), has = function(id){ return !!($(id) && $(id).childNodes.length); }; if (!b) return;
    var a = has('twSlopes') || has('twSkiNear') ? 'Slopes' : has('twFoliage') ? 'Fall color' : '', n = a && has('twLake') ? a + ' & lake' : a || (has('twLake') ? 'Lake & river' : '');
    TW[2][2] = n; b.hidden = !n; if (b.textContent !== n) b.textContent = n;
    if (!n && $('thisweek').getAttribute('data-tw') === 'out' && TW.had) twSet('ev'); if (n) TW.had = true;
  }
  function twSet(k){
    var sec = $('thisweek'), was = sec.getAttribute('data-tw'); sec.setAttribute('data-tw', k);
    sec.querySelectorAll('[data-twt]').forEach(function(b){ b.setAttribute('aria-pressed', String(b.getAttribute('data-twt') === k)); });
    if (k === 'ev' && was && was !== 'ev' && EV.view === 'map') evRender();   // a map drawn while hidden has no size
  }
  function twGo(sub){   // true = the whole tab, so stay at the top
    if (!$('twOut')) return false;
    var t = TW.filter(function(x){ return x[1] === sub; })[0]; if (t || !sub) { twSet(t ? t[0] : 'ev'); return true; }
    if (sub === 'sky') twSet('wx'); return false;
  }
  function twShow(el){ var p = el.closest('.tw-p-wx,.tw-p-out,.tw-p-ev,#twSpecials'); if (p) twSet(p.classList.contains('tw-p-wx') ? 'wx' : p.classList.contains('tw-p-out') ? 'out' : 'ev'); }
  function evCloseDialog(){ var dl = $('twDlg'); if (dl.close) dl.close(); else dl.removeAttribute('open'); }
  function evMapBtn(){   // GD18 (Dec 16): a Map view for events, added here so every guide gets it
    var v = document.querySelector('#thisweek .tw-views'); if (!v || v.querySelector('[data-tv="map"]')) return;
    v.insertAdjacentHTML('beforeend', '<button type="button" class="tw-chip" data-tv="map" aria-pressed="false">🗺 Map</button>');
  }
  function evLocalBox(){   // the checkbox is added here, so guides built before it existed get it too
    if ($('twLocal')) return;
    var row = document.querySelector('#thisweek .tw-row'); if (!row) return;
    var lab = document.createElement('label'); lab.className = 'tw-local';
    lab.title = 'School, library, town and other local community events';
    lab.innerHTML = '<input type="checkbox" id="twLocal"' + (EV.local ? ' checked' : '') + '> Include local community events';
    row.parentNode.insertBefore(lab, row.nextSibling);
    $('twLocal').addEventListener('change', function(){
      EV.local = this.checked; try { localStorage.setItem('dclguide-ev-local', EV.local ? 'on' : 'off'); } catch (x) {}
      startEvents(EV.all);
    });
  }
  function startEvents(list){
    EV.all = list;
    evLocalBox(); evMapBtn();
    var t = window.EventUtils.localISO(), cats = {};
    list.forEach(function(e){ if (!evHidden(e) && !/cancelled|removed|completed/.test(e.status || '') && (e.type !== 'dated' || (e.dates || []).some(function(d){ return d && d.date >= t; }))) cats[e.category || 'Other'] = 1; });
    if (EV.cat && !cats[EV.cat]) EV.cat = '';
    $('twCat').innerHTML = '<option value="">All categories</option>' + Object.keys(cats).sort().map(function(c){ return '<option>' + _hesc(c) + '</option>'; }).join(''); $('twCat').value = EV.cat;
    $('twPicks').innerHTML = EV_PICK_IDS.map(function(k){ return '<button type="button" class="tw-chip" data-tp="' + k + '" aria-pressed="false">' + EV_PICKS[k].label + '</button>'; }).join('');
    evRender();
    gsData();
  }
  (function(){
    var sec = $('thisweek'); if (!sec) return;
    twTabs(sec);
    sec.addEventListener('click', function(ev){
      var t = ev.target, b;
      if ((b = t.closest('[data-ics]'))) { var ie = evById(b.getAttribute('data-ics')); if (ie && window.EventUtils) window.EventUtils.downloadICS([ie], ie.name, { from: window.EventUtils.localISO() }); return; }
      if (t.closest('a[href]')) return;                          // real links work as links
      if (t.closest('[data-close]') || t === $('twDlg')) { evCloseDialog(); return; }
      if ((b = t.closest('[data-tv]'))) { EV.view = b.getAttribute('data-tv'); try { localStorage.setItem('dclguide-ev-view', EV.view); } catch (x) {} evRender(); return; }
      if ((b = t.closest('[data-tr]'))) { EV.range = b.getAttribute('data-tr'); evRender(); return; }
      if ((b = t.closest('[data-tp]'))) { EV.pick = EV.pick === b.getAttribute('data-tp') ? '' : b.getAttribute('data-tp'); evRender(); return; }
      if (t.closest('[data-clear]')) { EV.cat = EV.pick = EV.q = ''; EV.range = 'month'; $('twCat').value = ''; $('twQ').value = ''; evRender(); return; }
      if ((b = t.closest('[data-mon]'))) {
        var step = +b.getAttribute('data-mon'), cur = new Date(+EV.month.slice(0, 4), +EV.month.slice(5, 7) - 1 + step, 1);
        EV.month = step ? cur.getFullYear() + '-' + (cur.getMonth() < 9 ? '0' : '') + (cur.getMonth() + 1) : window.EventUtils.localISO().slice(0, 7);
        EV.day = null; evRender(); return;
      }
      if ((b = t.closest('[data-day]'))) { EV.day = b.getAttribute('data-day'); evRender(); return; }
      if ((b = t.closest('[data-open]'))) { var se = evById(b.getAttribute('data-open')); if (se) evDialog(se, null, null); return; }
      if ((b = t.closest('.tw-ev'))) {
        var e = evById(b.getAttribute('data-ev')), iso = b.getAttribute('data-iso'), tm = b.getAttribute('data-time') || null;
        if (!e) return;
        if (EV.view === 'calendar' || EV.view === 'map') { evDialog(e, iso, tm); return; }
        var key = e.id + '|' + iso;
        EV.sel = EV.view === 'list' && EV.sel === key ? null : key;
        evRender();
        if (EV.view === 'panes' && window.innerWidth < 640 && $('twPdet')) $('twPdet').scrollIntoView({ block:'nearest', behavior:'smooth' });
      }
    });
    sec.addEventListener('keydown', function(ev){ if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.classList && ev.target.classList.contains('tw-ev')) { ev.preventDefault(); ev.target.click(); } });
    $('twCat').addEventListener('change', function(){ EV.cat = this.value; evRender(); });
    $('twQ').addEventListener('input', function(){ EV.q = this.value.trim(); evRender(); });
  })();
  loadForecast();
  loadSky();
  loadSpecials();
  loadFacts();
  loadSlopes();
  loadFoliage();
  loadLake();
  loadEvents();
  loadPlans();

  // Wi-Fi copy
  document.querySelectorAll('[data-copy]').forEach(function(btn){
    btn.addEventListener('click', function(){ copy(btn.getAttribute('data-copy'), btn); });
  });

  // Check-out progress
  var boxes = document.querySelectorAll('.checklist input');
  function updChecklist(){
    var n = Array.prototype.filter.call(boxes, function(b){return b.checked;}).length;
    $('bar').style.width = (n/boxes.length*100)+'%';
    $('count').textContent = n===boxes.length ? 'All done. Safe travels! 👋' : n+' of '+boxes.length+' done';
  }
  boxes.forEach(function(b){ b.addEventListener('change', updChecklist); });

  // Print: open all collapsibles
  window.addEventListener('beforeprint', function(){ document.querySelectorAll('details').forEach(function(d){ d.dataset.was=d.open; d.open=true; }); });
  window.addEventListener('afterprint', function(){ document.querySelectorAll('details').forEach(function(d){ d.open = d.dataset.was==='true'; }); });
  // Printed guidebook (ROADMAP GD4, 2026-12-15): a contents page after the cover, and a note that the live
  // guide is the up-to-date one. Print → "Save as PDF" gives the host a PDF for a binder or an email.
  window.addEventListener('beforeprint', function(){
    var old = document.getElementById('gsPrintToc'); if (old) old.remove();
    var secs = [].slice.call(document.querySelectorAll('main > section')).filter(function(x){ return !x.hidden && x.querySelector('h2'); });   // the same sections the print styles show
    if (!secs.length) return;
    var d = new Date().toLocaleDateString('en-US', { month:'long', day:'numeric', year:'numeric' });
    var box = document.createElement('div'); box.id = 'gsPrintToc'; box.className = 'gs-ptoc';
    box.innerHTML = '<h2>Contents</h2><ol>' + secs.map(function(x){ return '<li>' + _hesc(x.querySelector('h2').textContent.trim()) + '</li>'; }).join('') + '</ol>'
      + '<p class="gs-pnote">Printed ' + d + '. Hours, events, specials and conditions change: the live guide at <b>' + _hesc(location.origin + location.pathname) + '</b> is always up to date.</p>';
    var hero = document.querySelector('header.hero'), main = document.querySelector('main');
    if (hero && hero.parentNode) hero.parentNode.insertBefore(box, hero.nextSibling); else if (main) main.parentNode.insertBefore(box, main);
  });
  window.addEventListener('afterprint', function(){ var t = document.getElementById('gsPrintToc'); if (t) t.remove(); });
  /* GD35 (Dec 22): emergency card for the fridge, printed by the host from the Host corner, alone or as a page of the
     printed guidebook. The address is typed for this one print or written by hand: never saved, never sent. */
  var EC = { addr: '' };
  function ecIn(){ try { return localStorage.getItem('gs-ecard') !== 'off'; } catch (x) { return true; } }
  function ecHTML(){
    var er = HM.list.filter(function(x){ return x.k === 'er'; })[0], uc = HM.list.filter(function(x){ return x.k === 'uc'; })[0];
    var place = function(t, x){ if (!x) return ''; var l = x.l, ad = l.address || ''; if (l.town && ad.indexOf(l.town) === -1) ad += ', ' + l.town;
      return '<div><small>' + t + '</small><b>' + _hesc(l.name) + '</b><span>' + _hesc(ad) + '<br>' + _hesc(l.phone || '') + (x.m ? ' · about ' + x.m + ' minutes' : '') + '</span></div>'; };
    return '<div class="ec-top"><small>' + _hesc(GS.name || 'Guest house') + '</small><h2>Emergency? Call 911</h2></div>'
      + '<div class="ec-addr"><small>You are at this address</small>' + (EC.addr ? '<b>' + _hesc(EC.addr) + '</b>' : '<i></i><i></i>') + '</div>'
      + '<div class="ec-g"><div><small>Poison Control, day and night</small><b>1-800-222-1222</b></div><div><small>Crisis line, day and night</small><b>Call or text 988</b></div>'
      + place('Nearest emergency room, open 24 hours', er) + place('Nearest urgent care', uc) + '</div>'
      + '<div class="ec-w"><div><small>Fire extinguisher is</small><i></i></div><div><small>Water shut-off is</small><i></i></div><div><small>Host or property manager</small><i></i></div></div>'
      + '<p>Printed ' + new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) + '. Check the phone numbers once a year.</p>';
  }
  function ecPut(only){
    var old = document.getElementById('gsECard'); if (old) old.remove();
    var d = document.createElement('div'); d.id = 'gsECard'; d.className = 'gs-ecard'; d.innerHTML = ecHTML();
    var toc = !only && document.getElementById('gsPrintToc'); if (toc) toc.parentNode.insertBefore(d, toc.nextSibling); else document.body.appendChild(d);
  }
  function ecPrint(){ ecPut(true); document.body.classList.add('ec-only'); window.print(); }
  window.addEventListener('beforeprint', function(){ if (!document.body.classList.contains('ec-only') && gsIsHost() && ecIn()) ecPut(false); });
  // Some phones say "done printing" while the page is still being drawn, so wait a moment
  window.addEventListener('afterprint', function(){ setTimeout(function(){ document.body.classList.remove('ec-only'); var d = document.getElementById('gsECard'); if (d) d.remove(); }, 1000); });

  // GD8 (Dec 21): Airbnb/Vrbo guests (and unknown bookings) never give a name or email. The form writes their request as
  // text to paste into their booking messages; the host passes it to us in the Host corner and sends the plan back there.
  function tcSafeMode(){
    var safe = gsPlatformSafe(), f = $('tcForm'); if (!f) return;
    ['tcName', 'tcEmail'].forEach(function(id){ var i = $(id); if (i) { i.required = !safe; i.disabled = safe; i.closest('label').hidden = safe; } });
    var sm = $('tcCard').querySelector('.tc-head small'), nt = f.querySelector('.tc-note'), b = $('tcSend');
    if (!sm.dataset.d) { sm.dataset.d = sm.textContent; nt.dataset.d = nt.textContent; }
    sm.textContent = safe ? 'Free for guests of this home. Tell us about your trip, then send the request to your host in your booking messages. Your day-by-day plan comes back the same way.' : sm.dataset.d;
    nt.textContent = safe ? 'Please ask at least 3 days before you arrive. Nothing you type here is sent or saved by this guide: you copy it and send it to your host yourself.' : nt.dataset.d;
    if (!b.disabled) b.textContent = safe ? 'Copy my request' : 'Send my request';
  }
  function tcText(f){
    var v = function(n){ var x = f.querySelector('[name="' + n + '"]'); return x ? x.value.trim() : ''; }, int = $('tcInterests').value;
    return ['Trip Concierge request', v('arrival') ? 'Arriving: ' + v('arrival') : '', 'Nights: ' + v('nights'), v('group') ? 'Who\'s coming: ' + v('group') : '', int ? 'Sounds fun: ' + int : '', v('notes') ? 'Notes: ' + v('notes') : ''].filter(Boolean).join('\n');
  }
  // Trip Concierge request (direct bookings): Netlify form "concierge-request"
  (function(){
    var open = $('tcOpen'), form = $('tcForm'); if (!open || !form) return;
    open.addEventListener('click', function(){ var show = form.hidden; form.hidden = !show; open.setAttribute('aria-expanded', String(show)); if (show) setTimeout(function(){ (gsPlatformSafe() ? $('tcArrive') : $('tcName')).focus(); }, 30); });
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var btn = $('tcSend'), msg = $('tcMsg');
      $('tcGuide').value = document.title; $('tcGuideUrl').value = location.href.split(/[?#]/)[0];
      $('tcInterests').value = Array.prototype.filter.call(form.querySelectorAll('.tc-int input'), function(c){ return c.checked; }).map(function(c){ return c.value; }).join(', ');
      if (gsPlatformSafe()) {
        var tx = tcText(form), ok = function(){ msg.className = 'rq-msg ok'; msg.textContent = 'Copied. Paste it into your booking messages to your host.'; }, no = function(){ msg.className = 'rq-msg'; msg.innerHTML = 'Copy this text and send it to your host:<textarea readonly rows="6">' + gsEsc(tx) + '</textarea>'; };
        gsTrack('concierge_copy', { k: 'guide', id: GS_GUIDE });
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(tx).then(ok, no); else no();
        return;
      }
      var fd = new FormData(form); fd.delete && fd.delete('');
      var body = new URLSearchParams(fd).toString();
      btn.disabled = true; btn.textContent = 'Sending…';
      fetch('/', { method:'POST', headers:{'Content-Type':'application/x-www-form-urlencoded'}, body: body })
        .then(function(r){ if (!r.ok) throw new Error(r.status);
          msg.className = 'rq-msg ok'; msg.textContent = 'Thanks! Your request is in. Watch your email for your custom plan.';
          form.querySelectorAll('input:not([type=hidden]),select,textarea').forEach(function(f){ f.disabled = true; }); btn.textContent = 'Sent';
        })
        .catch(function(){ msg.className = 'rq-msg err'; msg.textContent = 'Sorry, that didn\'t send. Please try again, or ask your host.'; btn.disabled = false; btn.textContent = 'Send my request'; });
    });
  })();


  /* =========================================================
     APP LAYOUT (guide redesign, Dec 2026)
     Turns the long page into an app: Hub · Your Stay · Explore · Assistance, each topic on its own screen.
     Phones and portrait tablets: app bar + bottom tabs. 960px and wider: side menu (+ "On this page" from 1200px).
     It only regroups the guide's existing sections, so guide files and the wizard don't change.
     Links: #home, #stay, #explore, #get-help, #<section id>, #<section id>/<topic slug>, #concierge.
     Printing still prints every included section as one document.
     Icons: Lucide (lucide.dev, ISC licence), embedded so the guide works offline.
     ========================================================= */
  // GD33 (Dec 22): the street address is never on this public page, so point to where the guest already has it
  // GD50 (Dec 25): a home whose guests deal with a manager, not the owner. GUIDE_CONFIG.managedBy = { name, phone }
  function gsMgr(){ var m = GUIDE_CONFIG.managedBy; return m && m.name ? m : null; }
  function gsAskHost(verb, rest){ var m = gsMgr(); return m ? (verb ? 'contact ' : 'Contact ') + _hesc(m.name) + (m.phone ? ' at <a href="tel:' + _hesc(String(m.phone).replace(/[^0-9]/g, '')) + '">' + _hesc(m.phone) + '</a>' : '') + '.' : (verb ? 'message' : 'Message') + rest; }
  var GS_ADDR = 'They will ask where you are: the house address is in the app you booked with, or in your booking confirmation.';
  function gsLines(){   // GD32 (Dec 22): free national lines, open 24/7
    return '<div class="gs-card gs-lines"><a href="tel:18002221222"><b>Poison Control: 1-800-222-1222</b><small>Swallowed, touched or breathed in something harmful. Free, day and night.</small></a>'
      + '<a href="tel:988"><b>Crisis line: call or text 988</b><small>If you or someone with you is struggling. Free, day and night.</small></a></div>';
  }
  var GS_ICONS = {"house":"<svg class=\"gi\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8\" /> <path d=\"M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\" /> </svg>","bed-double":"<svg class=\"gi\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M2 20v-8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v8\" /> <path d=\"M4 10V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4\" /> <path d=\"M12 4v6\" /> <path d=\"M2 18h20\" /> </svg>","compass":"<svg class=\"gi\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z\" /> <circle cx=\"12\" cy=\"12\" r=\"10\" /> </svg>","life-buoy":"<svg class=\"gi\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <circle cx=\"12\" cy=\"12\" r=\"10\" /> <path d=\"m4.93 4.93 4.24 4.24\" /> <path d=\"m14.83 9.17 4.24-4.24\" /> <path d=\"m14.83 14.83 4.24 4.24\" /> <path d=\"m9.17 14.83-4.24 4.24\" /> <circle cx=\"12\" cy=\"12\" r=\"4\" /> </svg>","wifi":"<svg class=\"gi\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M12 20h.01\" /> <path d=\"M2 8.82a15 15 0 0 1 20 0\" /> <path d=\"M5 12.859a10 10 0 0 1 14 0\" /> <path d=\"M8.5 16.429a5 5 0 0 1 7 0\" /> </svg>","copy":"<svg class=\"gi\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <rect width=\"14\" height=\"14\" x=\"8\" y=\"8\" rx=\"2\" ry=\"2\" /> <path d=\"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2\" /> </svg>","check":"<svg class=\"gi\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M20 6 9 17l-5-5\" /> </svg>","log-out":"<svg class=\"gi\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4\" /> <polyline points=\"16 17 21 12 16 7\" /> <line x1=\"21\" x2=\"9\" y1=\"12\" y2=\"12\" /> </svg>","moon":"<svg class=\"gi\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z\" /> </svg>","trash-2":"<svg class=\"gi\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M3 6h18\" /> <path d=\"M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6\" /> <path d=\"M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2\" /> <line x1=\"10\" x2=\"10\" y1=\"11\" y2=\"17\" /> <line x1=\"14\" x2=\"14\" y1=\"11\" y2=\"17\" /> </svg>","cloud":"<svg class=\"gi\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z\" /> </svg>","cloud-rain":"<svg class=\"gi\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242\" /> <path d=\"M16 14v6\" /> <path d=\"M8 14v6\" /> <path d=\"M12 16v6\" /> </svg>","cloud-snow":"<svg class=\"gi\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242\" /> <path d=\"M8 15h.01\" /> <path d=\"M8 19h.01\" /> <path d=\"M12 17h.01\" /> <path d=\"M12 21h.01\" /> <path d=\"M16 15h.01\" /> <path d=\"M16 19h.01\" /> </svg>","cloud-sun":"<svg class=\"gi\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M12 2v2\" /> <path d=\"m4.93 4.93 1.41 1.41\" /> <path d=\"M20 12h2\" /> <path d=\"m19.07 4.93-1.41 1.41\" /> <path d=\"M15.947 12.65a4 4 0 0 0-5.925-4.128\" /> <path d=\"M13 22H7a5 5 0 1 1 4.9-6H13a3 3 0 0 1 0 6Z\" /> </svg>","sun":"<svg class=\"gi\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <circle cx=\"12\" cy=\"12\" r=\"4\" /> <path d=\"M12 2v2\" /> <path d=\"M12 20v2\" /> <path d=\"m4.93 4.93 1.41 1.41\" /> <path d=\"m17.66 17.66 1.41 1.41\" /> <path d=\"M2 12h2\" /> <path d=\"M20 12h2\" /> <path d=\"m6.34 17.66-1.41 1.41\" /> <path d=\"m19.07 4.93-1.41 1.41\" /> </svg>","cloud-fog":"<svg class=\"gi\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242\" /> <path d=\"M16 17H7\" /> <path d=\"M17 21H9\" /> </svg>","cloud-lightning":"<svg class=\"gi\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M6 16.326A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 .5 8.973\" /> <path d=\"m13 12-3 5h4l-3 5\" /> </svg>","snowflake":"<svg class=\"gi\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"m10 20-1.25-2.5L6 18\" /> <path d=\"M10 4 8.75 6.5 6 6\" /> <path d=\"m14 20 1.25-2.5L18 18\" /> <path d=\"m14 4 1.25 2.5L18 6\" /> <path d=\"m17 21-3-6h-4\" /> <path d=\"m17 3-3 6 1.5 3\" /> <path d=\"M2 12h6.5L10 9\" /> <path d=\"m20 10-1.5 2 1.5 2\" /> <path d=\"M22 12h-6.5L14 15\" /> <path d=\"m4 10 1.5 2L4 14\" /> <path d=\"m7 21 3-6-1.5-3\" /> <path d=\"m7 3 3 6h4\" /> </svg>","message-circle":"<svg class=\"gi\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M7.9 20A9 9 0 1 0 4 16.1L2 22Z\" /> </svg>","phone":"<svg class=\"gi\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z\" /> </svg>","key-round":"<svg class=\"gi\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z\" /> <circle cx=\"16.5\" cy=\"7.5\" r=\".5\" fill=\"currentColor\" /> </svg>","sofa":"<svg class=\"gi\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M20 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v3\" /> <path d=\"M2 16a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v1.5a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5V11a2 2 0 0 0-4 0z\" /> <path d=\"M4 18v2\" /> <path d=\"M20 18v2\" /> <path d=\"M12 4v9\" /> </svg>","flame":"<svg class=\"gi\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z\" /> </svg>","waves":"<svg class=\"gi\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1\" /> <path d=\"M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1\" /> <path d=\"M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1\" /> </svg>","paw-print":"<svg class=\"gi\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <circle cx=\"11\" cy=\"4\" r=\"2\" /> <circle cx=\"18\" cy=\"8\" r=\"2\" /> <circle cx=\"20\" cy=\"16\" r=\"2\" /> <path d=\"M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045Q6.52 17.48 4.46 16.84A3.5 3.5 0 0 1 5.5 10Z\" /> </svg>","scroll-text":"<svg class=\"gi\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M15 12h-5\" /> <path d=\"M15 8h-5\" /> <path d=\"M19 17V5a2 2 0 0 0-2-2H4\" /> <path d=\"M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3\" /> </svg>","users":"<svg class=\"gi\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\" /> <circle cx=\"9\" cy=\"7\" r=\"4\" /> <path d=\"M22 21v-2a4 4 0 0 0-3-3.87\" /> <path d=\"M16 3.13a4 4 0 0 1 0 7.75\" /> </svg>","list-checks":"<svg class=\"gi\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"m3 17 2 2 4-4\" /> <path d=\"m3 7 2 2 4-4\" /> <path d=\"M13 6h8\" /> <path d=\"M13 12h8\" /> <path d=\"M13 18h8\" /> </svg>","chevron-right":"<svg class=\"gi\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"m9 18 6-6-6-6\" /> </svg>","chevron-left":"<svg class=\"gi\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"m15 18-6-6 6-6\" /> </svg>","chevron-down":"<svg class=\"gi\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"m6 9 6 6 6-6\" /> </svg>","search":"<svg class=\"gi\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <circle cx=\"11\" cy=\"11\" r=\"8\" /> <path d=\"m21 21-4.3-4.3\" /> </svg>","x":"<svg class=\"gi\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M18 6 6 18\" /> <path d=\"m6 6 12 12\" /> </svg>","calendar-days":"<svg class=\"gi\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M8 2v4\" /> <path d=\"M16 2v4\" /> <rect width=\"18\" height=\"18\" x=\"3\" y=\"4\" rx=\"2\" /> <path d=\"M3 10h18\" /> <path d=\"M8 14h.01\" /> <path d=\"M12 14h.01\" /> <path d=\"M16 14h.01\" /> <path d=\"M8 18h.01\" /> <path d=\"M12 18h.01\" /> <path d=\"M16 18h.01\" /> </svg>","map":"<svg class=\"gi\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z\" /> <path d=\"M15 5.764v15\" /> <path d=\"M9 3.236v15\" /> </svg>","sparkles":"<svg class=\"gi\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z\" /> <path d=\"M20 3v4\" /> <path d=\"M22 5h-4\" /> <path d=\"M4 17v2\" /> <path d=\"M5 18H3\" /> </svg>","star":"<svg class=\"gi\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z\" /> </svg>","map-pinned":"<svg class=\"gi\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M18 8c0 3.613-3.869 7.429-5.393 8.795a1 1 0 0 1-1.214 0C9.87 15.429 6 11.613 6 8a6 6 0 0 1 12 0\" /> <circle cx=\"12\" cy=\"8\" r=\"2\" /> <path d=\"M8.714 14h-3.71a1 1 0 0 0-.948.683l-2.004 6A1 1 0 0 0 3 22h18a1 1 0 0 0 .948-1.316l-2-6a1 1 0 0 0-.949-.684h-3.712\" /> </svg>","siren":"<svg class=\"gi\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M7 18v-6a5 5 0 1 1 10 0v6\" /> <path d=\"M5 21a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-1a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2z\" /> <path d=\"M21 12h1\" /> <path d=\"M18.5 4.5 18 5\" /> <path d=\"M2 12h1\" /> <path d=\"M12 2v1\" /> <path d=\"m4.929 4.929.707.707\" /> <path d=\"M12 12v6\" /> </svg>","car":"<svg class=\"gi\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2\" /> <circle cx=\"7\" cy=\"17\" r=\"2\" /> <path d=\"M9 17h6\" /> <circle cx=\"17\" cy=\"17\" r=\"2\" /> </svg>","printer":"<svg class=\"gi\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2\" /> <path d=\"M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6\" /> <rect x=\"6\" y=\"14\" width=\"12\" height=\"8\" rx=\"1\" /> </svg>","info":"<svg class=\"gi\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <circle cx=\"12\" cy=\"12\" r=\"10\" /> <path d=\"M12 16v-4\" /> <path d=\"M12 8h.01\" /> </svg>","cigarette-off":"<svg class=\"gi\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M12 12H3a1 1 0 0 0-1 1v2a1 1 0 0 0 1 1h13\" /> <path d=\"M18 8c0-2.5-2-2.5-2-5\" /> <path d=\"m2 2 20 20\" /> <path d=\"M21 12a1 1 0 0 1 1 1v2a1 1 0 0 1-.5.866\" /> <path d=\"M22 8c0-2.5-2-2.5-2-5\" /> <path d=\"M7 12v4\" /> </svg>","ban":"<svg class=\"gi\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <circle cx=\"12\" cy=\"12\" r=\"10\" /> <path d=\"m4.9 4.9 14.2 14.2\" /> </svg>","lightbulb":"<svg class=\"gi\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5\" /> <path d=\"M9 18h6\" /> <path d=\"M10 22h4\" /> </svg>","triangle-alert":"<svg class=\"gi\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3\" /> <path d=\"M12 9v4\" /> <path d=\"M12 17h.01\" /> </svg>","dog":"<svg class=\"gi\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M11.25 16.25h1.5L12 17z\" /> <path d=\"M16 14v.5\" /> <path d=\"M4.42 11.247A13.152 13.152 0 0 0 4 14.556C4 18.728 7.582 21 12 21s8-2.272 8-6.444a11.702 11.702 0 0 0-.493-3.309\" /> <path d=\"M8 14v.5\" /> <path d=\"M8.5 8.5c-.384 1.05-1.083 2.028-2.344 2.5-1.931.722-3.576-.297-3.656-1-.113-.994 1.177-6.53 4-7 1.923-.321 3.651.845 3.651 2.235A7.497 7.497 0 0 1 14 5.277c0-1.39 1.844-2.598 3.767-2.277 2.823.47 4.113 6.006 4 7-.08.703-1.725 1.722-3.656 1-1.261-.472-1.855-1.45-2.239-2.5\" /> </svg>","utensils":"<svg class=\"gi\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2\" /> <path d=\"M7 2v20\" /> <path d=\"M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7\" /> </svg>","coffee":"<svg class=\"gi\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M10 2v2\" /> <path d=\"M14 2v2\" /> <path d=\"M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1\" /> <path d=\"M6 2v2\" /> </svg>","thermometer":"<svg class=\"gi\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z\" /> </svg>","sunset":"<svg class=\"gi\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M12 10V2\" /> <path d=\"m4.93 10.93 1.41 1.41\" /> <path d=\"M2 18h2\" /> <path d=\"M20 18h2\" /> <path d=\"m19.07 10.93-1.41 1.41\" /> <path d=\"M22 22H2\" /> <path d=\"m16 6-4 4-4-4\" /> <path d=\"M16 18a4 4 0 0 0-8 0\" /> </svg>","sailboat":"<svg class=\"gi\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M22 18H2a4 4 0 0 0 4 4h12a4 4 0 0 0 4-4Z\" /> <path d=\"M21 14 10 2 3 14h18Z\" /> <path d=\"M10 2v16\" /> </svg>","gauge":"<svg class=\"gi\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"m12 14 4-4\" /> <path d=\"M3.34 19a10 10 0 1 1 17.32 0\" /> </svg>","droplets":"<svg class=\"gi\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M7 16.3c2.2 0 4-1.83 4-4.05 0-1.16-.57-2.26-1.71-3.19S7.29 6.75 7 5.3c-.29 1.45-1.14 2.84-2.29 3.76S3 11.1 3 12.25c0 2.22 1.8 4.05 4 4.05z\" /> <path d=\"M12.56 6.6A10.97 10.97 0 0 0 14 3.02c.5 2.5 2 4.9 4 6.5s3 3.5 3 5.5a6.98 6.98 0 0 1-11.91 4.97\" /> </svg>","trees":"<svg class=\"gi\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M10 10v.2A3 3 0 0 1 8.9 16H5a3 3 0 0 1-1-5.8V10a3 3 0 0 1 6 0Z\" /> <path d=\"M7 16v6\" /> <path d=\"M13 19v3\" /> <path d=\"M12 19h8.3a1 1 0 0 0 .7-1.7L18 14h.3a1 1 0 0 0 .7-1.7L16 9h.2a1 1 0 0 0 .8-1.7L13 3l-1.4 1.5\" /> </svg>","shopping-cart":"<svg class=\"gi\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <circle cx=\"8\" cy=\"21\" r=\"1\" /> <circle cx=\"19\" cy=\"21\" r=\"1\" /> <path d=\"M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12\" /> </svg>","bed":"<svg class=\"gi\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M2 4v16\" /> <path d=\"M2 8h18a2 2 0 0 1 2 2v10\" /> <path d=\"M2 17h20\" /> <path d=\"M6 8v9\" /> </svg>","tv":"<svg class=\"gi\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <rect width=\"20\" height=\"15\" x=\"2\" y=\"7\" rx=\"2\" ry=\"2\" /> <polyline points=\"17 2 12 7 7 2\" /> </svg>","shield-check":"<svg class=\"gi\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\" /> <path d=\"m9 12 2 2 4-4\" /> </svg>","clock":"<svg class=\"gi\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <circle cx=\"12\" cy=\"12\" r=\"10\" /> <polyline points=\"12 6 12 12 16 14\" /> </svg>"};
  GS_ICONS.heart = '<svg class="gi" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>';   // A46
  function gi(n, s){ var svg = GS_ICONS[n] || GS_ICONS.info; return svg.replace('<svg ', '<svg width="' + (s || 20) + '" height="' + (s || 20) + '" aria-hidden="true" focusable="false" '); }
  var GS_AREAS = [
    // desc: one line under each main heading explaining what's there (ME3, 2026-12-15)
    { id:'home',    route:'home',     label:'Hub',      icon:'house', desc:'Your home base for the trip: today at the lake, what\'s coming up, and the quickest way to everything else.' },
    { id:'stay',    route:'stay',     label:'Your Stay', icon:'bed-double', desc:'Everything about the house: arriving, house rules, how things work, and checking out.', groups:[['Arriving',['arrival','rules']], ['The property',['house','outdoors','lake','pets','community']], ['Leaving',['checkout']]] },
    { id:'explore', route:'explore',  label:'Explore',  icon:'compass',    desc:'Things to do, places to eat and what\'s happening around Deep Creek Lake, updated every day.', groups:[['',['thisweek','picks','planner','local']]] },
    { id:'help',    route:'get-help', label:'Assistance', tab:'Assistance', icon:'life-buoy', desc:'Who to contact, from your hosts to emergencies, plus the nearest hospital and pharmacy.', groups:[['',['help','winter']]] }
  ];
  buildSecs();
  var GS_ICON_OF = { arrival:'key-round', rules:'scroll-text', house:'sofa', outdoors:'flame', lake:'waves', pets:'paw-print', community:'users', checkout:'list-checks',
    thisweek:'calendar-days', planner:'map', picks:'star', local:'map-pinned', help:'siren', winter:'snowflake' };
  var GS_EMOJI = { '🌙':'moon','🚭':'cigarette-off','🐻':'triangle-alert','🚗':'car','🗑️':'trash-2','🗑':'trash-2','🐕':'dog','🦮':'dog','🥣':'utensils','💩':'trash-2','🛋️':'sofa','🛋':'sofa',
    '🚫':'ban','💡':'lightbulb','👥':'users','🔥':'flame','♨️':'flame','♨':'flame','🍖':'utensils','🌅':'sunset','🛶':'sailboat','🚽':'droplets','🚸':'gauge','🗝️':'key-round','🗝':'key-round',
    '📶':'wifi','🌡️':'thermometer','🌡':'thermometer','🍽️':'utensils','🍽':'utensils','🛏️':'bed','🛏':'bed','❄️':'snowflake','❄':'snowflake','✔️':'check','✔':'check','🧭':'compass','☕':'coffee',
    '🌊':'waves','🌧️':'cloud-rain','🌧':'cloud-rain','🛒':'shopping-cart','🏡':'house','🌲':'trees','⭐':'star','✨':'sparkles','🐾':'paw-print','📺':'tv','🔑':'key-round' };
  var GS_EMOJI_RE = /^\s*((?:\p{Extended_Pictographic}|️|‍)+)\s*/u;
  var GS = { ready:false, area:'home', topic:null, first:true };
  var gsEsc = _hesc;
  function gsSlug(t){ return String(t || '').toLowerCase().replace(GS_EMOJI_RE, '').replace(/&amp;|&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40); }
  function gsClean(t){ return String(t || '').replace(/(?:\p{Extended_Pictographic}|️|‍)+/gu, '').replace(/\s+/g, ' ').trim(); }
  function gsSec(id){ var el = document.getElementById(id); return el && el.tagName === 'SECTION' && el.parentNode && el.parentNode.tagName === 'MAIN' ? el : null; }
  function gsAvail(id){ var el = gsSec(id); return !!el && !el.hidden; }
  function gsAreaOf(id){
    for (var i = 0; i < GS_AREAS.length; i++) for (var g = 0; g < (GS_AREAS[i].groups || []).length; g++) if (GS_AREAS[i].groups[g][1].indexOf(id) !== -1) return GS_AREAS[i];
    return GS_AREAS[1];   // the welcome card (About the house) and sections the layout doesn't know yet go with Your Stay
  }
  var GS_HOSTS = { id:'hosts', route:'for-hosts', label:'For hosts', icon:'key-round' };   // link-only screen: make a guest link with stay dates
  function gsArea(key){ if (key === 'hosts' || key === 'for-hosts') return GS_HOSTS; for (var i = 0; i < GS_AREAS.length; i++) if (GS_AREAS[i].id === key || GS_AREAS[i].route === key) return GS_AREAS[i]; return null; }
  function gsTitle(id){ var s = gsSec(id), h = s && s.querySelector('h2'); return h ? gsClean(h.textContent) : id; }
  function gsTopicsOf(area){
    var out = [];
    (area.groups || []).forEach(function(g){ g[1].forEach(function(id){ if (gsAvail(id)) out.push(id); }); });
    document.querySelectorAll('main > section[data-section]').forEach(function(s){   // unknown sections land in Your Stay
      if (area.id === 'stay' && !s.hidden && s.id !== 'welcome' && out.indexOf(s.id) === -1 && !GS_AREAS.some(function(a){ return (a.groups || []).some(function(g){ return g[1].indexOf(s.id) !== -1; }); })) out.push(s.id);
    });
    return out;
  }
  function gsSummary(id){
    var s = gsSec(id); if (!s) return '';
    if (id === 'thisweek') {
      var n = gsUpcoming(7).length;
      return n ? n + ' event' + (n === 1 ? '' : 's') + ' in the next 7 days · forecast' : 'Events and the forecast for your stay';
    }
    if (id === 'planner') return TP.plans && TP.plans.length ? tpHub().slice(0, 2).map(function(p){ return p.name; }).join(' · ') + (TP.plans.length > 2 ? ' · +' + (TP.plans.length - 2) + ' more' : '') : 'Day-by-day plans with real local places';
    if (id === 'local') return 'Restaurants, things to do and services, closest first';
    if (id === 'help') return 'Emergencies, your hosts, hospital, pharmacy';
    if (id === 'winter') return 'Live road temperatures, cameras and help if you\'re stuck';
    if (id === 'checkout') { var n2 = s.querySelectorAll('.checklist input').length, co = gsFact('check-out'); return n2 + ' quick step' + (n2 === 1 ? '' : 's') + (co ? ' · by ' + co : ''); }
    var parts = [];
    s.querySelectorAll('details > summary, .card > h3, .rule b, .pick b, .contact-row b').forEach(function(e){
      var t = gsClean(e.textContent).replace(/\s+[—–-]\s.*$/, ''); if (t && parts.indexOf(t) === -1 && t.length < 40) parts.push(t);
    });
    if (!parts.length) { var lead = s.querySelector('.lead'); return lead ? gsClean(lead.textContent).slice(0, 70) : ''; }
    var txt = parts.slice(0, 3).join(', ');
    return txt.length > 64 ? txt.slice(0, 62).replace(/[ ,]+\S*$/, '') + '…' : txt;
  }
  function gsFact(label){
    var out = '';
    document.querySelectorAll('.quick .qc').forEach(function(q){ var l = q.querySelector('.lbl'), v = q.querySelector('.val'); if (l && v && gsClean(l.textContent).toLowerCase() === label) out = gsClean(v.textContent); });
    return out;
  }
  /* ---------- build the layout once ---------- */
  function gsInit(){
    if (GS.ready) return; GS.ready = true; rdPrep();
    gsApplyLink();
    var main = document.querySelector('main'); if (!main) return;
    document.body.classList.add('gs-on');
    document.querySelectorAll('#help .contact-row').forEach(function(r){ var c = r.closest('.card') || r; c.remove(); });   // old "Text us" card (removed Dec 16)
    var hero = document.querySelector('.hero'), q = document.querySelector('.quick');
    if (q && q.parentNode && q.parentNode !== document.body) q.parentNode.classList.add('gs-legacy');
    GS.name = gsClean(hero && hero.querySelector('h1') ? hero.querySelector('h1').textContent : document.title.replace(/\s*[–-]\s*Guest Guide.*$/i, ''));
    GS.eyebrow = gsClean(hero && hero.querySelector('.eyebrow') ? hero.querySelector('.eyebrow').textContent.replace(/^Guest Guide\s*·\s*/i, '') : 'Deep Creek Lake');
    GS.tagline = gsClean(hero && hero.querySelector('p') ? hero.querySelector('p').textContent : '');
    var sub = 'Guest guide · Deep Creek Lake';

    var bar = document.createElement('header'); bar.className = 'gs-bar';
    bar.innerHTML = '<a class="gs-back" href="#home" data-gs-link hidden>' + gi('chevron-left', 22) + '<span>Back</span></a>'
      + '<div class="gs-ttl"><b>' + gsEsc(GS.name) + '</b><small>' + sub + '</small></div>'
      + '<a class="hc-barlink" href="#for-hosts" data-gs-link hidden>' + gi('key-round', 16) + '<span>Host corner</span></a>'
      + '<button type="button" class="gs-icbtn" data-gs-search aria-label="Search the guide">' + gi('search', 19) + '</button>';
    var side = document.createElement('aside'); side.className = 'gs-side'; side.setAttribute('aria-label', 'Guide menu');
    side.innerHTML = '<div class="gs-brand"><b>' + gsEsc(GS.name) + '</b><small>' + sub + '</small></div>'
      + '<button type="button" class="gs-sbox" data-gs-search>' + gi('search', 16) + '<span>Search the guide…</span></button>'
      + '<nav class="gs-snav" aria-label="Guide areas"></nav><div class="gs-sfoot"></div>';
    var tabs = document.createElement('nav'); tabs.className = 'gs-tabs'; tabs.setAttribute('aria-label', 'Guide areas');
    tabs.innerHTML = GS_AREAS.map(function(a){ return '<a href="#' + a.route + '" data-gs-link data-gs-area="' + a.id + '">' + gi(a.icon, 23) + '<span>' + (a.tab || a.label) + '</span></a>'; }).join('');
    document.body.insertBefore(side, document.body.firstChild);
    document.body.insertBefore(bar, side);
    document.body.appendChild(tabs);

    var home = document.createElement('div'); home.id = 'gsHome'; home.className = 'gs-view';
    var area = document.createElement('div'); area.id = 'gsArea'; area.className = 'gs-view';
    main.insertBefore(area, main.firstChild); main.insertBefore(home, area);
    main.setAttribute('tabindex', '-1');

    var srch = document.createElement('div'); srch.className = 'gs-search'; srch.hidden = true; srch.setAttribute('role', 'dialog'); srch.setAttribute('aria-label', 'Search the guide');
    srch.innerHTML = '<div class="gs-spanel"><div class="gs-sinput">' + gi('search', 18) + '<input type="search" id="gsQ" placeholder="Search the guide — hot tub, trash, Wi-Fi…" autocomplete="off" aria-label="Search the guide"><button type="button" class="gs-icbtn" data-gs-close aria-label="Close search">' + gi('x', 18) + '</button></div><div class="gs-sres" id="gsRes" aria-live="polite"></div></div>';
    document.body.appendChild(srch);

    var dates = document.createElement('dialog'); dates.className = 'gs-dlg'; dates.id = 'gsDates'; dates.setAttribute('aria-label', 'Your stay dates');
    dates.innerHTML = '<h3>Your stay dates</h3><p class="gs-dnote" id="gsDNote" hidden>' + gi('check', 15) + 'Your hosts added these dates. Change them if your plans change.</p><p>We\'ll show what matters each day: check-in on arrival day, the check-out list on your last morning. Saved on this device only.</p>'
      + '<label>Arriving<input type="date" id="gsFrom"></label><label>Leaving<input type="date" id="gsTo"></label>'
      + '<div class="gs-dlgacts"><button type="button" class="gs-btn2" data-gs-dates-clear>Clear</button><button type="button" class="gs-btn" data-gs-dates-save>Save</button></div>';
    document.body.appendChild(dates);

    // The event pop-up lives in This Week; move it to the page so it also opens from Home
    var tw = $('twDlg');
    if (tw) {
      document.body.appendChild(tw);
      tw.addEventListener('click', function(ev){
        var t = ev.target, b;
        if ((b = t.closest('[data-ics]'))) { var ie = evById(b.getAttribute('data-ics')); if (ie && window.EventUtils) window.EventUtils.downloadICS([ie], ie.name, { from: window.EventUtils.localISO() }); return; }
        if (t.closest('[data-close]') || t === tw) evCloseDialog();
      });
    }
    gsDecorate();
    document.addEventListener('click', gsClick);
    document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && !srch.hidden) gsSearchClose(); if (e.key === '/' && srch.hidden && !/input|textarea|select/i.test((e.target.tagName || ''))) { e.preventDefault(); gsSearchOpen(); } });
    $('gsQ').addEventListener('input', function(){ gsSearchRun(this.value); });
    $('gsQ').addEventListener('keydown', function(e){ if (e.key === 'Enter') { var f = $('gsRes').querySelector('a'); if (f) f.click(); } });
    window.addEventListener('hashchange', gsRoute);
    gsOffline(); gsMaps();
  }

  /* =========================================================
     WORKS WITHOUT A SIGNAL (ROADMAP GD15, Dec 27, 2026), on every plan. guides/sw.js keeps a copy of the page and the files
     it used on this phone. This part asks for it, says so only once it's really saved, and shows a bar when there's no signal.
     ========================================================= */
  var OFF = { key: 'gs-offline:' + location.pathname, n: 0 };
  function offSaved(){ try { return +localStorage.getItem(OFF.key) || 0; } catch (x) { return 0; } }
  function offWhen(t){ return new Date(t).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }); }
  function offLine(){ return offSaved() && 'caches' in window ? '<p class="gs-offok">' + gi('check', 15) + '<span><b>Works without a signal.</b> This guide is saved on this ' + (window.matchMedia && matchMedia('(pointer:coarse)').matches ? 'phone' : 'device') + '.</span></p>' : ''; }
  function offBar(){
    var off = navigator.onLine === false, b = $('gsOffBar'); document.body.classList.toggle('gs-off', off);
    if (!off) { if (b) b.remove(); return; }
    if (b) return; b = document.createElement('div'); b.id = 'gsOffBar'; b.className = 'gs-offbar'; b.setAttribute('role', 'status');
    b.innerHTML = '<b>No signal.</b> ' + (offSaved() ? 'This is the copy saved on ' + offWhen(offSaved()) + '. House info, Wi-Fi and check-out still work. Weather, roads, alerts and maps need a signal, and opening hours may have changed.' : 'Weather, roads, alerts and maps need a signal, and opening hours may have changed.');
    var m = document.querySelector('main'); if (m) m.insertBefore(b, m.firstChild);
  }
  function offSave(){
    var sw = navigator.serviceWorker, urls = [location.href.split('#')[0]].concat((performance.getEntriesByType('resource') || []).map(function(r){ return r.name; }).filter(function(u){ return u.indexOf('tile.openstreetmap.org') === -1; }));
    if (!sw || !sw.controller && !OFF.reg || navigator.onLine === false || urls.length === OFF.n) return; OFF.n = urls.length;
    sw.ready.then(function(r){
      if (!r.active) return; var ch = new MessageChannel();
      ch.port1.onmessage = function(e){
        if (!e.data || !e.data.ok) return; var first = !offSaved(); try { localStorage.setItem(OFF.key, String(Date.now())); } catch (x) {}
        if (first && !GS.topic && (GS.area === 'stay' || GS.area === 'help')) gsRenderArea(gsArea(GS.area));
      };
      r.active.postMessage({ type: 'save', urls: urls }, [ch.port2]);
    });
  }
  function gsOffline(){
    offBar(); window.addEventListener('offline', offBar); window.addEventListener('online', offBar);
    if (!('serviceWorker' in navigator) || location.protocol !== 'https:' || !/\/guides\/[^\/]*$/.test(location.pathname)) return;
    navigator.serviceWorker.register(location.pathname.replace(/[^\/]*$/, 'sw.js')).then(function(r){ OFF.reg = r; setTimeout(offSave, 5000); setTimeout(offSave, 20000); }).catch(function(){});
  }

  // Line icons for the section headers, fold-out arrows, and the emoji in guide content
  function gsDecorate(){
    document.querySelectorAll('main > section[data-section]').forEach(function(s){
      var h = s.querySelector('h2'); if (!h || s.querySelector('.gs-tbub') || s.id === 'welcome') return;
      var b = document.createElement('span'); b.className = 'gs-tbub'; b.innerHTML = gi(GS_ICON_OF[s.id] || 'info', 24); h.parentNode.insertBefore(b, h);
      h.setAttribute('tabindex', '-1');
    });
    // GD32: Poison Control and 988 under "Call 911" in Help & emergencies, on every guide (also on paper)
    var h911 = document.querySelector('#help .callout'); if (h911 && !document.querySelector('#help .gs-lines')) { h911.insertAdjacentHTML('beforeend', '<small class="gs-addr">' + GS_ADDR + '</small>'); h911.insertAdjacentHTML('afterend', gsLines()); }
    document.querySelectorAll('main summary').forEach(function(sm){ if (!sm.querySelector('.gs-chev')) sm.insertAdjacentHTML('beforeend', '<span class="gs-chev">' + gi('chevron-down', 18) + '</span>'); });
    document.querySelectorAll('.rule .ic, .pick .e, .local .e, .tc-head .e').forEach(gsIconify);
    document.querySelectorAll('main .card > h3').forEach(function(h){
      var m = h.innerHTML.match(GS_EMOJI_RE); if (!m || !GS_EMOJI[m[1]]) return;
      h.innerHTML = '<span class="gs-hi">' + gi(GS_EMOJI[m[1]], 18) + '</span>' + h.innerHTML.slice(m[0].length);
    });
  }
  function gsIconify(el){
    var t = (el.textContent || '').trim(); if (!t || el.querySelector('svg')) return;
    var n = GS_EMOJI[t] || GS_EMOJI[t.replace(/️/g, '')]; if (n) { el.innerHTML = gi(n, 20); el.classList.add('gs-gi'); }
  }

  /* ---------- views ---------- */
  function gsRoute(){
    var h = decodeURIComponent(location.hash.slice(1) || ''), parts = h.split('/'), key = parts[0] || 'home';
    if (key === 'welcome') key = 'home';
    mlRollStay(); if (!gsRoute._counted) { gsRoute._counted = true; gsCountVisit(); }
    GS.myList = key === 'my-list'; GS.vote = false;
    if (key === 'my-list') { gsShow(gsArea('explore'), null); gsSideNav(); document.body.setAttribute('data-gs-view', 'area'); mlRender(); vtCheck(); window.scrollTo(0, 0); gsTrack('list_open', { k: 'list', id: String(ML.length) }); return; }
    if (key === 'vote' && /^[0-9a-f]{32}$/.test(parts[1] || '')) { gsShow(gsArea('explore'), null); $('gsArea').innerHTML = ''; GS.vote = true; vtUse(function(V){ V.open(parts[1]); }); window.scrollTo(0, 0); return; }   // A44: a group's vote
    var a = gsSec(key) ? null : gsArea(key);           // a section id wins (#help is the Help topic; #get-help is the Help tab)
    if (a) return gsShow(a, null, a.id === 'home' ? parts[1] : '');
    if (key === 'trip') { gsShow(gsArea('explore'), null); tripOpen(/^[0-9a-f]{32}$/.test(parts[1] || '') ? parts[1] : (tripMine() || { code: '' }).code); return; }   // a plan's pickup link (GD54)
    if (key === 'concierge') { var tc = $('tcCard'); var sec = tc && tc.closest('main > section'); if (sec && !tc.hidden) { gsShow(gsAreaOf(sec.id), sec.id); setTimeout(function(){ tc.scrollIntoView({ block:'start' }); }, 30); return; } return gsShow(GS_AREAS[2], null); }
    if (gsSec(key)) return gsShow(gsAreaOf(key), key, parts[1]);
    var target = document.getElementById(key), host = target && target.closest && target.closest('main > section');
    if (host && host.id) { gsShow(gsAreaOf(host.id), host.id); setTimeout(function(){ target.scrollIntoView({ block:'start' }); }, 30); return; }
    gsShow(GS_AREAS[0], null);
  }
  function gsShow(area, topic, sub){
    if (topic && !gsAvail(topic)) topic = null;
    GS.area = area.id; GS.topic = topic; document.body.setAttribute('data-gs-topic', topic || '');
    if (topic) gsOnce('section_open', 'section', topic);
    document.body.setAttribute('data-gs-view', topic ? 'topic' : (area.id === 'home' ? 'home' : 'area'));
    document.querySelectorAll('main > section').forEach(function(s){ s.classList.toggle('gs-cur', s.id === topic); });
    if (!topic) { if (area.id === 'home') gsRenderHome(); else gsRenderArea(area); }
    document.querySelectorAll('[data-gs-area]').forEach(function(x){ var on = x.getAttribute('data-gs-area') === area.id; x.classList.toggle('on', on); if (on) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current'); });
    gsSideNav();
    var back = document.querySelector('.gs-back');
    back.hidden = !topic; back.setAttribute('href', '#' + area.route); back.querySelector('span').textContent = area.label;
    if (topic === 'thisweek' && twGo(sub)) sub = '';
    if (topic && sub) {
      var hit = topic === 'thisweek' && sub === 'sky' ? $('twSky') : null;
      gsSec(topic).querySelectorAll('details').forEach(function(d){ var sm = d.querySelector('summary'); if (sm && gsSlug(sm.textContent) === sub) hit = d; });
      if (!hit) gsSec(topic).querySelectorAll('.card, .rule').forEach(function(c){ var t = c.querySelector('h3, b'); if (!hit && t && gsSlug(t.textContent) === sub) hit = c; });
      if (!hit) gsSec(topic).querySelectorAll('h3').forEach(function(h){ if (!hit && gsSlug(h.textContent) === sub) hit = h; });
      if (hit) { if (topic === 'thisweek') twShow(hit); if (hit.tagName === 'DETAILS') hit.open = true; hit.classList.add('gs-flash'); setTimeout(function(){ hit.scrollIntoView({ block: hit.tagName === 'H3' || hit.offsetHeight > innerHeight * .7 ? 'start' : 'center' }); }, 30); setTimeout(function(){ hit.classList.remove('gs-flash'); }, 2200); }
    } else {
      var hp = !topic && sub ? gsHomeParts().filter(function(x){ return x[0] === sub; })[0] : null;   // a Hub section from the left menu
      if (hp) { setTimeout(function(){ hp[2].scrollIntoView({ block:'start' }); }, 30); hp[2].classList.add('gs-flash'); setTimeout(function(){ hp[2].classList.remove('gs-flash'); }, 2200); }
      else window.scrollTo(0, 0);
    }
    if (!GS.first) { var f = topic ? gsSec(topic).querySelector('h2') : document.querySelector(area.id === 'home' ? '#gsHome h1' : '#gsArea h1'); if (f) { f.setAttribute('tabindex', '-1'); f.focus({ preventScroll: !!sub }); } }
    GS.first = false; document.body.classList.toggle('gs-hosts-on', area.id === 'hosts');
  }
  function gsRow(id){
    return '<a class="gs-row" href="#' + id + '" data-gs-link><span class="gs-bub">' + gi(GS_ICON_OF[id] || 'info', 20) + '</span><span class="gs-rt"><b>' + gsEsc(gsTitle(id)) + '</b><small>' + gsEsc(gsSummary(id)) + '</small></span>' + gi('chevron-right', 18) + '</a>';
  }
  // Host contact (Chuck, Dec 16): the guide no longer offers "Text us" / call-the-host buttons. Guests reach
  // their hosts in the app they booked with, which also keeps Airbnb and Vrbo bookings on-platform.
  // Whether to show management contact details is an open roadmap item (GD17).
  function gsHostCard(){
    return '<div class="gs-card gs-host"><span class="gs-bub gold">' + gi('message-circle', 20) + '</span><div><b>Questions about the house?</b><small>' + gsAskHost(0, ' your hosts in the app you booked with (Airbnb, Vrbo), or the way you booked directly.') + '</small></div></div>';
  }
  function gsRenderArea(area){
    if (GS.vote) { if (window.GroupVote) GroupVote.redraw(); return; } if (GS.myList) return mlRender();   // data that arrives later must not draw over the vote or My list
    if (area.id === 'hosts') return gsRenderHosts();
    $('gsArea').removeAttribute('data-hosts');
    var html = (sgOn() ? sgBand() : '') + '<h1 class="gs-h1">' + area.label + '</h1>' + (area.desc ? '<p class="gs-desc">' + gsEsc(area.desc) + '</p>' : '');
    if (area.id === 'stay' || area.id === 'help') html += offLine();
    if (area.id === 'stay') html += gsAboutHouse();
    if (area.id === 'stay') html += '<button type="button" class="gs-sfield" data-gs-search>' + gi('search', 17) + '<span>Search the guide — hot tub, trash, Wi-Fi…</span></button>';
    if (area.id === 'help') html += '<a class="gs-card gs-sos" href="tel:911">' + gi('siren', 24) + '<div><b>Emergency? Call 911</b><small>Fire, police or ambulance. ' + GS_ADDR + '</small></div></a>' + gsLines() + gsHostCard();
    if (area.id === 'explore') {
      html += '<a class="gs-card gs-tile ml-tile" href="#my-list" data-gs-link><span class="gs-tt"><span class="gs-bub gold">' + gi('star', 22) + '</span><span class="gs-rt"><b>My list</b><small data-ml-count>' + (ML.length ? ML.length + ' saved' : 'Nothing saved yet') + '</small></span>' + gi('chevron-right', 18) + '</span></a>';
      var tc = $('tcCard');
      if (tc && !tc.hidden) html += '<a class="gs-card gs-tile" href="' + (TRIP.on ? '#trip' : '#concierge') + '" data-gs-link><span class="gs-tt"><span class="gs-bub gold">' + gi('sparkles', 22) + '</span><span class="gs-rt"><b>Trip Concierge</b><small>A day-by-day plan made just for your group, free</small></span>' + gi('chevron-right', 18) + '</span></a>';
      html += gsRainyTile();
      html += gsTopicsOf(area).map(gsTile).join('');
      html += gsSitePromo();
    } else {
      (area.groups || [['', []]]).forEach(function(g, i){
        var ids = i === 0 && area.id === 'stay' ? g[1].filter(gsAvail) : g[1].filter(gsAvail);
        if (area.id === 'stay' && i === area.groups.length - 1) gsTopicsOf(area).forEach(function(x){ if (ids.indexOf(x) === -1 && !area.groups.some(function(gg){ return gg[1].indexOf(x) !== -1; })) ids.unshift(x); });
        if (!ids.length) return;
        html += (g[0] ? '<div class="gs-grp">' + g[0] + '</div>' : '') + '<div class="gs-card gs-list">' + ids.map(gsRow).join('') + '</div>';
      });
    }
    if (area.id === 'help') html += gsSitePromo();
    if (area.id === 'help') html += '<button type="button" class="gs-print" onclick="window.print()">' + gi('printer', 16) + 'Print the whole guide</button>';
    $('gsArea').innerHTML = html;
  }
  // "Powered by DCL Tourism" (2026-12-14): where this guide's live local info comes from, and what else the site has.
  // Numbers come from what this guide actually loaded, so they're never made up; a number that isn't known is left out.
  function gsSitePromo(){
    var today = window.EventUtils ? EventUtils.localISO() : new Date().toISOString().slice(0, 10);
    var places = HUB.list ? HUB.list.filter(function(l){ return l.status !== 'closed' && l.status !== 'removed'; }).length : 0;
    var events = EV.all.filter(function(e){ return !evHidden(e) && (e.end || e.start || '') >= today; }).length;
    var bits = [places ? places + ' local places' : 'Every local business', events ? events + ' upcoming events' : 'Upcoming events', 'trip plans', 'live weather, slopes & cams', 'tonight\'s specials'];
    return '<div class="gs-promo">'
      + '<div class="gs-promo-h">' + gi('compass', 16) + '<span>Powered by <b>Deep Creek Lake Tourism</b></span></div>'
      + '<p>The local places, events and conditions in this guide come live from the independent visitor guide to the whole lake: every business, not just paid members, updated daily.</p>'
      + '</div>';   // (Dec 16) no site pitch or link: guests stay in the guide
  }
  // Rainy day switch (ROADMAP A50): indoor picks on the tourism site + this guide's Rainy Day plan.
  // Shown on top and highlighted when rain is forecast today or tomorrow; a quiet tile otherwise.
  function gsRainyTile(){
    var next = WX ? WX.slice(0, 2) : [], wet = next.filter(isRain)[0], when = wet ? (WX.indexOf(wet) === 0 ? 'today' : 'tomorrow') : '';
    var pl = typeof tpFind === 'function' && TP && TP.plans ? tpFind(/rain/i) : null;
    var title = wet ? 'Rain ' + when + '? Indoor things to do' : 'Rainy day? Indoor things to do';
    var sub = 'Museums, bowling, breweries, shops and more' + (pl ? ' · or follow the ' + pl.name + ' plan' : '');
    var out = '<a class="gs-card gs-tile' + (wet ? ' gs-rainy' : '') + '" href="#local" data-gs-indoor><span class="gs-tt"><span class="gs-bub' + (wet ? ' gold' : '') + '">' + gi('cloud-rain', 22) + '</span><span class="gs-rt"><b>' + gsEsc(title) + '</b><small>' + gsEsc(sub) + ' ↗</small></span></span></a>';
    if (pl && has('planner')) out += '<a class="gs-card gs-tile" href="#planner" data-gs-link data-gs-plan="' + gsEsc(pl.id) + '"><span class="gs-tt"><span class="gs-bub">' + gi('map', 22) + '</span><span class="gs-rt"><b>' + gsEsc(pl.name) + '</b><small>A ready-made rainy day, stop by stop</small></span></span></a>';
    return wet ? out : '';
  }
  function gsTile(id){
    var extra = '';
    if (id === 'thisweek') {
      var up = gsUpcoming(7).slice(0, 3);
      if (up.length) extra = '<span class="gs-mini">' + up.map(function(o){ return '<span><i>' + gsEsc(o.when) + '</i>' + gsEsc(o.e.name) + '</span>'; }).join('') + '</span>';
    }
    return '<a class="gs-card gs-tile" href="#' + id + '" data-gs-link><span class="gs-tt"><span class="gs-bub">' + gi(GS_ICON_OF[id] || 'info', 22) + '</span><span class="gs-rt"><b>' + gsEsc(gsTitle(id)) + '</b><small>' + gsEsc(gsSummary(id)) + '</small></span>' + gi('chevron-right', 18) + '</span>' + extra + '</a>';
  }
  // GD19 (Dec 22): a signed-in host (or someone who opened the sample's demo) sees the guide as guests do, plus a way
  // back to the Host corner on every screen. Guests never see it.
  function gsIsHost(){ try { return !!window.GS_HOST_KEY || !!localStorage.getItem('gs-host:' + location.pathname) || (!!GUIDE_CONFIG.sample && !!sessionStorage.getItem('gs-demo-hc')); } catch (x) { return !!window.GS_HOST_KEY; } }
  function gsSideNav(){
    var nav = document.querySelector('.gs-snav'); if (!nav) return;
    var host = gsIsHost(), here = GS.area === 'hosts', unsaved = host && window.HostCorner && HostCorner.unsaved && HostCorner.unsaved(), bl = document.querySelector('.hc-barlink');
    if (bl) { bl.hidden = !host || here; bl.classList.toggle('dot', !!unsaved); bl.setAttribute('aria-label', unsaved ? 'Host corner, unsaved changes' : 'Host corner'); }
    nav.innerHTML = (host ? '<a class="gs-nav hc-nav' + (here ? ' on" aria-current="page' : '') + '" href="#for-hosts" data-gs-link>' + gi('key-round', 20) + 'Host corner' + (unsaved ? '<small>Unsaved</small>' : '') + '</a><p class="hc-navnote">Only you see this link. Below is your guide as guests see it.</p>' : '') + GS_AREAS.map(function(a){
      var on = a.id === GS.area, all = a.id !== 'home' ? gsTopicsOf(a) : [], subs = on ? all : [];
      var caret = all.length || a.id === 'explore' ? '<span class="gs-caret" aria-hidden="true">' + gi('chevron-down', 16) + '</span>' : '';   // more inside (Dec 16)
      var ml = a.id === 'explore' ? '<a href="#my-list" data-gs-link class="gs-sub-ml' + (GS.myList ? ' on" aria-current="page' : '') + '">★ My list' + (ML.length ? ' (' + ML.length + ')' : '') + '</a>' + (TRIP.on && $('tcCard') && !$('tcCard').hidden ? '<a href="#trip" data-gs-link class="gs-sub-ml">✦ Trip Concierge</a>' : '') : '';
      var hs = a.id === 'home' && on ? gsHomeParts() : []; if (a.id === 'home') { caret = '<span class="gs-caret" aria-hidden="true">' + gi('chevron-down', 16) + '</span>'; gsSideNav.hub = hs.map(String).join(); }
      return '<a class="gs-nav' + (on && !GS.myList ? ' on' : '') + '" href="#' + a.route + '" data-gs-link data-gs-area="' + a.id + '"' + (on && !GS.myList ? ' aria-current="page"' : '') + (caret ? ' aria-expanded="' + on + '"' : '') + '>' + gi(a.icon, 20) + a.label + caret + '</a>'
        + (hs.length ? '<div class="gs-sub">' + hs.map(function(x){ return '<a href="#home/' + x[0] + '" data-gs-link' + (location.hash === '#home/' + x[0] ? ' class="on"' : '') + '>' + gsEsc(x[1]) + '</a>'; }).join('') + '</div>' : '')
        + (subs.length || ml ? '<div class="gs-sub">' + ml + subs.map(function(id){ return '<a href="#' + id + '" data-gs-link' + (id === GS.topic ? ' class="on" aria-current="page"' : '') + '>' + gsEsc(gsTitle(id)) + '</a>'
          + (id === GS.topic ? (function(p){ return p.length ? '<div class="gs-parts">' + p.map(function(x){ return '<a href="#' + id + '/' + x[0] + '" data-gs-link' + (location.hash === '#' + id + '/' + x[0] ? ' class="at"' : '') + '>' + gsEsc(x[1]) + '</a>'; }).join('') + '</div>' : ''; })(gsParts(id)) : ''); }).join('') + '</div>' : '');
    }).join('');
    var f = document.querySelector('.gs-sfoot');
    f.innerHTML = '<small>Questions about the house? ' + gsAskHost(0, ' your hosts in the app you booked with.') + '</small>';
  }
  // The sections of the open page, listed under it in the left menu (Chuck, Dec 22). This replaces the "On this page"
  // panel on the right, which missed some pages and stopped at 10. Every page with two or more headed sections gets it.
  // The Hub's own sections, listed under Hub (Chuck, Dec 22). Only what's on the page now: weather, for one, comes and goes.
  function gsHomeParts(){
    var out = [], box = $('gsHome'), add = function(k, t, el){ if (el && el.getClientRects().length) out.push([k, t, el]); }; if (!box) return out;
    add('basics', 'House basics', box.querySelector('.gs-facts'));
    var KEY = { 'today at the lake': 'video', 'happening today': 'events', 'coming up': 'events', 'tonight\'s sky': 'sky', 'plan your days': 'plans' };
    box.querySelectorAll('.gs-cols .gs-hd h2').forEach(function(h){ var t = gsClean(h.textContent); add(KEY[t.toLowerCase()] || gsSlug(t), t, h.parentNode); });
    return out;
  }
  function gsParts(topic){
    var sec = gsSec(topic), seen = {}, out = []; if (!sec || sec.hidden) return out;
    if (topic === 'thisweek' && $('twOut')) return TW.filter(function(t){ return t[2]; }).map(function(t){ return [t[1], t[2]]; });
    sec.querySelectorAll('details > summary, h3').forEach(function(e){
      if (e.tagName === 'H3' ? e.closest('details') : e.parentNode.parentNode.closest('details')) return;
      if (e.closest('[hidden]') || !e.getClientRects().length) return;
      var c = e.cloneNode(true); c.querySelectorAll('small, button, a').forEach(function(x){ x.remove(); });
      var t = gsClean(c.textContent), k = gsSlug(e.textContent); if (t && k && !seen[k]) { seen[k] = 1; out.push([k, t]); }
    });
    return out.length > 1 || seen['getting-there'] ? out : [];
  }

  /* ---------- For hosts: guest link with stay dates (#for-hosts; not in the menus) ---------- */
  /* GD19 (Dec 21): #for-hosts is the Host corner (engine/host-corner.js, loaded only here). Signed-in hosts, and the
     sample as a demo, get the whole thing; anyone else sees how to sign in plus the guest-link maker. */
  function gsRenderHosts(){
    var box = $('gsArea'); if (!box || $('gsHFrom') || box.getAttribute('data-hosts')) return;          // already open: keep what the host typed when data refreshes
    var key = window.GS_HOST_KEY || ''; try { key = key || localStorage.getItem('gs-host:' + location.pathname) || ''; } catch (x) {}
    if (!key && !GUIDE_CONFIG.sample) {
      box.innerHTML = '<div class="gs-card hc-pad"><b>' + gi('key-round', 18) + ' Host corner</b><p class="gs-hp">Hosts: open the private link we sent you to edit your guide, see your insights and send us messages. Lost it? Ask us for a new one.</p></div><div id="gsHLinkBox"></div>';
      return gsHostLink($('gsHLinkBox'));
    }
    if (!key) { try { sessionStorage.setItem('gs-demo-hc', '1'); } catch (x) {} gsSideNav(); }
    box.setAttribute('data-hosts', '1'); box.innerHTML = '<p class="gs-hp">Opening your Host corner…</p>';
    var need = [['HostCorner', 'host-corner.js'], ['GuideBuilder', 'build-guide.js']].filter(function(n){ return !window[n[0]]; }), left = need.length;
    var go = function(){ if (GS.area !== 'hosts') { box.removeAttribute('data-hosts'); return; }
      HostCorner.start({ box: box, key: key, guide: GS_GUIDE, live: gsLive, premier: gsPremier, limits: PRICING, voting: vtReady, sections: function(){ return state.sections; }, link: gsHostLink, pack: gsPack, insights: gsInsights,
        places: function(){ return (HUB.list || []).filter(plOpen).map(function(l){ return { id: l.id, name: l.name, town: l.town || '' }; }); }, links: plLinks,
        maps: gsMapsUse, way: gsWayUse, leaflet: gsLeaflet, center: function(){ var d = window.GS_LIVE && GS_LIVE.data || {}, p = d.location && d.location.lat != null ? d.location : GUIDE_CONFIG.rental || { lat: 39.51, lng: -79.32 }; return [+p.lat, +p.lng]; } }); };
    if (!left) return go();
    need.forEach(function(n){ var el = document.createElement('script'); el.src = GS_ENGINE_BASE + n[1] + (window.GS_V || ''); el.onload = function(){ if (!--left) go(); }; el.onerror = function(){ box.removeAttribute('data-hosts'); box.innerHTML = '<p class="gs-hp">Couldn\'t open the Host corner. Check your connection and reload.</p>'; }; document.head.appendChild(el); });
  }
  // GD25: places a host linked in their text ([name](place:id)). A place that has closed or left the directory goes back to plain words.
  function plCat(l){ return l && { dining: 'dining', activities: 'activities', attractions: 'sights', services: 'services' }[l.category]; }
  function plOpen(l){ return l && l.status !== 'closed' && l.status !== 'removed' && plCat(l); }
  function plLinks(root){
    if (!HUB.list) return;
    (root || document).querySelectorAll('a.gs-pl').forEach(function(a){ var id = a.getAttribute('data-gs-explore'); if (!plOpen(HUB.list.filter(function(l){ return l.id === id; })[0])) a.replaceWith(document.createTextNode(a.textContent)); });
  }
  function gsHostLink(box, pbox){   // pbox: the printing part goes on its own page
    var L = window.GS_LIVE || {}, pin = L.open && L.pin || '';
    var base = location.origin + location.pathname, t = gsToday();
    var pr = '<div class="gs-card gs-hprint"><b>' + gi('printer', 18) + ' Printed guidebook</b><small>Print the whole guide for a binder in the house, or choose "Save as PDF" in the print window to email it. It starts with a contents page; the printed copy notes that the live guide is the up-to-date one.</small><label class="hc-chk"><input type="checkbox" id="ecIn"' + (ecIn() ? ' checked' : '') + '> <span>Include the emergency card as a page</span></label><button type="button" class="gs-btn" onclick="window.print()">Print or save as PDF</button></div>'
      + '<div class="gs-card gs-hprint" id="ecBox"><b>' + gi('siren', 18) + ' Emergency card for the fridge</b><small>If the emergency sheet you already post shows the house address, you may not need this. If not, print this card and put it on the fridge or by the door. It is an extra for guests, not a replacement for anything the county or state requires you to post, such as an evacuation diagram. It has 911, your address, Poison Control, the 988 crisis line, the nearest emergency room and urgent care, and lines to write where the fire extinguisher and water shut-off are.</small>'
      + '<label class="hc-l">House address (optional)<input type="text" id="ecAddr" maxlength="120" autocomplete="off" placeholder="Leave blank to write it by hand"></label><small>The address is only used for this print. It is not saved, sent to us or shown to guests online.</small><button type="button" class="gs-btn" id="ecGo">' + gi('printer', 16) + 'Print the card</button></div>';
    if (pbox) pbox.innerHTML = pr;
    box.innerHTML = '<h2 class="gs-h2">Guest link with stay dates</h2>'
      + '<p class="gs-hp">Optional. Send this link in your booking messages and the guide opens with the guest\'s dates already filled in: a countdown before they arrive, check-in steps on arrival day, the stay forecast, and the check-out list on their last morning.</p>'
      + '<div class="gs-card gs-hl"><label>Arriving<input type="date" id="gsHFrom" min="' + t + '"></label><label>Leaving<input type="date" id="gsHTo" min="' + t + '"></label>'
      + '<label>Where did they book?<select id="gsHSrc"><option value="airbnb">Airbnb</option><option value="vrbo">Vrbo</option><option value="direct">Directly with you</option></select></label>'
      + '<p class="gs-hsrc">For Airbnb and Vrbo guests the guide follows their rules: no guest book or name fields, Trip Concierge requests go through their booking messages, nothing that points to booking elsewhere. Pick "Directly with you" only for your own bookings.</p>'
      + (pin ? '<label class="hc-chk"><input type="checkbox" id="gsHPin" checked> <span>Open the private parts without typing the PIN<small>For guests who have booked. Anyone with this link can see the Wi-Fi and check-in steps.</small></span></label>' : document.getElementById('guide-locked') ? '<p class="gs-hsrc">Unlock the guide with the house PIN on this device and this link can open the private parts for guests, with no PIN to type.</p>' : '')
      + '<label class="gs-hout">Guest link<input type="text" id="gsHLink" readonly value="' + gsEsc(base) + '"></label>'
      + '<div class="gs-dlgacts"><a class="gs-btn2" id="gsHTry" href="' + gsEsc(base) + '" target="_blank" rel="noopener">Preview</a><button type="button" class="gs-btn" id="gsHCopy" data-gs-copy="' + gsEsc(base) + '">' + gi('copy', 16) + 'Copy link</button></div></div>'
      + '<details class="gs-card hc-fold"><summary><b>More about guest links</b><small>No dates, privacy, typing one by hand</small></summary><div class="gs-about"><p><b>No dates? No problem.</b> The plain guide link works exactly the same. Guests can tap <i>Set my stay dates</i> themselves, or skip it and Home shows today\'s events and weather.</p>'
      + '<p>Dates are saved only on the guest\'s phone, never sent anywhere, and clear themselves after check-out. A new link for the next booking replaces the old dates.</p>'
      + '<p class="gs-hfmt">Typing a link by hand works too: <code>' + gsEsc(base) + '?stay=2026-12-12..2026-12-15&amp;src=airbnb</code> (12/12/2026 style dates are fine).</p></div></details>' + (pbox ? '' : pr);
    var upd = function(){
      var f = $('gsHFrom').value, to = $('gsHTo').value;
      if (f && to && to < f) { var x = f; f = to; to = x; }
      if (f) $('gsHTo').min = f;
      var sv = $('gsHSrc').value, u = (f ? base + '?stay=' + f + (to ? '..' + to : '') : base) + (f ? '&' : '?') + 'src=' + sv + (pin && $('gsHPin').checked ? '#k=' + encodeURIComponent(pin) : '');
      $('gsHLink').value = u; $('gsHCopy').setAttribute('data-gs-copy', u); $('gsHTry').href = u;
    };
    $('ecAddr').value = EC.addr; $('ecAddr').addEventListener('input', function(){ EC.addr = this.value.trim(); }); $('ecGo').addEventListener('click', ecPrint);
    $('ecIn').addEventListener('change', function(){ try { if (this.checked) localStorage.removeItem('gs-ecard'); else localStorage.setItem('gs-ecard', 'off'); } catch (x) {} });
    $('gsHFrom').addEventListener('change', upd); $('gsHTo').addEventListener('change', upd); $('gsHSrc').addEventListener('change', upd); if ($('gsHPin')) $('gsHPin').addEventListener('change', upd); upd();
    $('gsHLink').addEventListener('focus', function(){ this.select(); });
  }
  /* GD11 (Dec 21): Platform pack. Copy-ready text for Airbnb and Vrbo from this guide's own answers, so the guide and
     both listings say the same thing. Built from the readable saved answers; check-in steps and Wi-Fi are added only
     after the host unlocks the guide with the PIN on this device. Never includes codes. */
  function gsPackPrivate(){
    var o = {}; if (!document.documentElement.hasAttribute('data-unlocked')) return o;
    [].forEach.call(document.querySelectorAll('h3'), function(h){
      var t = h.textContent, card = h.parentNode;
      if (/check-?in steps/i.test(t)) { var li = card.querySelectorAll('li'); if (li.length) o.checkin = [].map.call(li, function(x){ return '• ' + x.textContent.replace(/\s+/g, ' ').trim(); }).join('\n'); }
      if (/wi-?fi/i.test(t) && !o.wifi) { var p = card.querySelector('p'); if (p) o.wifi = p.textContent.replace(/\s*·\s*/g, '\n').replace(/\s+\n/g, '\n').trim(); }
    });
    return o;
  }
  function gsPack(box){
    if (!gsPremier()) { box.innerHTML = '<div class="gs-card hc-pad"><b>Airbnb and Vrbo text</b><p class="gs-hp">Comes with Premier: copy-ready text for both listings and your booking messages, made from this guide.</p></div>'; return; }
    box.insertAdjacentHTML('beforeend', '<div class="gs-card gs-pack" id="gsPack"><h2 class="gs-h2">' + gi('list-checks', 20) + ' Airbnb and Vrbo text</h2>'
      + '<p class="gs-hp">Copy-ready text for your listings and booking messages, made from this guide. Paste each part where it says, and make it again after you change the guide so everything matches. No codes are included: use each platform\'s own fields for lock-box and door codes.</p>'
      + '<button type="button" class="gs-btn" id="gsPackGo">' + gi('sparkles', 16) + 'Make the text</button><div id="gsPackOut"></div></div>');
    $('gsPackGo').addEventListener('click', function(){
      var b = this; b.disabled = true;
      var go = function(){
        var src = document.getElementById('guide-source'), d = null;
        try { d = JSON.parse(src.textContent); } catch (x) {}
        if (window.GS_LIVE && GS_LIVE.data) d = GS_LIVE.data;   // with the host's own edits
        if (!d || !window.PlatformPack) { $('gsPackOut').innerHTML = '<p class="gs-hp">This guide has no saved answers to work from. Ask us for the text.</p>'; b.disabled = false; return; }
        var P = gsPackPrivate(), packs = PlatformPack.build(d, { url: location.origin + location.pathname, private: P });
        var blk = function(x){ return '<div class="pk-item"><div class="pk-h"><b>' + gsEsc(x.title) + '</b><small>' + gsEsc(x.where) + '</small></div><textarea readonly rows="' + Math.min(12, x.text.split('\n').length + 1) + '">' + gsEsc(x.text) + '</textarea><button type="button" class="gs-btn2" data-gs-copy="' + gsEsc(x.text) + '">' + gi('copy', 14) + 'Copy</button></div>'; };
        $('gsPackOut').innerHTML = (document.documentElement.hasAttribute('data-unlocked') ? '' : '<p class="pk-note">' + gi('key-round', 14) + ' Check-in steps and Wi-Fi are behind this guide\'s PIN. Unlock the guide on this device first and they\'ll be filled in.</p>')
          + '<div class="pk-tabs" role="tablist">' + packs.map(function(p, i){ return '<button type="button" role="tab" data-pk="' + p.id + '" aria-selected="' + (i === 0) + '">' + gsEsc(p.name) + '</button>'; }).join('') + '</div>'
          + packs.map(function(p, i){ return '<div class="pk-pane" data-pk-pane="' + p.id + '"' + (i ? ' hidden' : '') + '><p class="gs-hp">Guide link for ' + gsEsc(p.name) + ' guests: <code>' + gsEsc(p.link) + '</code></p><h3>Listing</h3>' + p.items.map(blk).join('') + '<h3>Booking messages</h3>' + p.messages.map(blk).join('') + '</div>'; }).join('')
          + '<p class="gs-hp"><small>Where-to-paste names follow each platform\'s host menus and can change a little. The text never asks guests for contact details, reviews elsewhere, or booking off the platform.</small></p>';
        b.innerHTML = gi('sparkles', 16) + 'Make it again'; b.disabled = false;
      };
      if (window.PlatformPack) return go();
      var s = document.createElement('script'); s.src = GS_ENGINE_BASE + 'platform-pack.js' + (window.GS_V || ''); s.onload = go; s.onerror = function(){ $('gsPackOut').innerHTML = '<p class="gs-hp">Couldn\'t load the text maker. Check your connection and try again.</p>'; b.disabled = false; };
      document.head.appendChild(s);
    });
    box.addEventListener('click', function(e){
      var t = e.target.closest && e.target.closest('[data-pk]'); if (!t) return;
      box.querySelectorAll('[data-pk]').forEach(function(x){ x.setAttribute('aria-selected', String(x === t)); });
      box.querySelectorAll('[data-pk-pane]').forEach(function(x){ x.hidden = x.getAttribute('data-pk-pane') !== t.getAttribute('data-pk'); });
    });
  }
  // GA3 (Dec 16): Guest insights for the host, from the weekly summary in the data feed (insights/<guide>.json).
  // Place-by-place detail only once 5+ guest phones are counted. The sales sample shows labelled demo numbers.
  // Dec 21: real numbers come only through the host's sign-in (no longer in the public data feed); the sample shows demo numbers.
  // GD59: the picture maker (engine/promo.js), with this home's art for the week's own season
  function gsPromo(el, o){
    el.innerHTML = '<p class="gs-hp">Drawing…</p>'; sgDefs();
    var cs = getComputedStyle(document.body), v = function(n, d){ return cs.getPropertyValue(n).trim() || d; };
    o.colors = { card: v('--card', '#fffdf8'), ink: v('--ink', '#222'), muted: v('--muted', '#5a6b72'), primary: v('--primary', '#1f3d36'), accent: v('--accent', '#9c4420'), gold: v('--gold', '#dd9a35'), head: v('--head-font', 'Georgia, serif'), body: 'Inter, system-ui, sans-serif' };
    o.defs = $('sgDefs').querySelector('defs').outerHTML;
    o.art = function(iso, eve){ return sgParts(state.theme, SG_SEASONS[isoDate(iso).getMonth()], eve, hlLook()); };
    var go = function(){ GuidePromo.open(el, o); };
    if (window.GuidePromo) return go();
    loadScript(GS_ENGINE_BASE + 'promo.js' + (window.GS_V || ''), function(ok){ if (ok && window.GuidePromo) go(); else el.innerHTML = '<p class="gs-hp">The picture maker didn\'t load. Check your connection and try again.</p>'; });
  }
  function gsInsights(box, j, demo, nights){
    // GD30: signed in on the sales sample, the host can flip between example data (a busy year, labeled) and the real
    // numbers. Only the sample has example data; a client's guide always shows its own.
    if (GUIDE_CONFIG.sample && !demo && j) {
      var ex = gsInsights.real !== true;
      box.innerHTML = '<div class="gi-sw" role="group" aria-label="Which numbers to show"><button type="button" aria-pressed="' + ex + '">Example data</button><button type="button" aria-pressed="' + !ex + '">My real numbers</button></div><div></div>';
      box.querySelectorAll('.gi-sw button').forEach(function(b, i){ b.addEventListener('click', function(){ gsInsights.real = i === 1; gsInsights(box, j, false, nights); }); });
      return gsInsights(box.lastChild, ex ? null : j, ex ? true : 'own', nights);
    }
    if (demo === 'own') demo = false;
    if (!demo && !j && !state.insights && state.plan !== 'open') { box.innerHTML = '<div class="gs-card gs-ins"><h2 class="gs-h2">' + gi('sparkles', 20) + ' Guest insights</h2><p class="gs-hp">Guest Insights isn\'t part of your plan. Ask us under Help to add it.</p></div>'; return; }
    if (demo && !state.insights && state.plan !== 'open') { box.innerHTML = '<div class="gs-card gs-ins"><h2 class="gs-h2">' + gi('sparkles', 20) + ' Guest insights</h2><p class="gs-hp">An add-on: see what your guests read, save and call. Included with Premier, which also shows your next 90 days and what to do each month.</p></div>'; return; }
    // GA8 (Dec 22): engine/insights.js draws the screen (actions, next 90 days, trends) and writes the monthly emails too
    box.innerHTML = '<div class="gs-card gs-ins"><p class="gs-hp">Loading…</p></div>';
    var fail = function(){ box.innerHTML = '<div class="gs-card gs-ins"><p class="gs-hp">Couldn\'t load your insights. Check your connection and reload the page.</p></div>'; };
    var get = function(n){ return feedFetchJSON((SITE || 'https://deepcreeklake-tourism.netlify.app') + '/data/' + n + '.json').catch(function(){ return null; }); };
    var js = function(have, load){ return have() ? Promise.resolve() : new Promise(function(ok, no){ load(function(r){ if (r !== false && have()) ok(); else no(new Error('load')); }); }); };
    Promise.all([
      js(function(){ return window.GuideInsights; }, function(cb){ var x = document.createElement('script'); x.src = GS_ENGINE_BASE + 'insights.js' + (window.GS_V || ''); x.onload = cb; x.onerror = function(){ cb(false); }; document.head.appendChild(x); }),
      js(function(){ return window.EventUtils; }, function(cb){ loadSiteJs('event-utils.js', cb); }), get('events'), get('sky'),
      demo ? fetch((window.GS_FEED || 'https://cdn.jsdelivr.net/gh/chuckschardong/dcl-events-feed@main/') + 'insights/demo.json?v=' + Math.floor(Date.now() / 36e5), { cache: 'no-cache' }).then(function(r){ if (!r.ok) throw new Error(r.status); return r.json(); }) : j,
      demo ? null : nights   // GD58: open nights, only through the host's sign-in
    ]).then(function(r){
      if (!box.isConnected) return;
      var d = window.GS_LIVE && GS_LIVE.data || {}, today = gsToday(), ev = r[2] && (r[2].dcl_events || r[2].events);
      GuideInsights.render(box, r[4] || {}, { full: gsPremier(), promo: gsPromo, today: today, house: d.name || GUIDE_CONFIG.name || 'Our home', picks: GuideInsights.pickNames(d.picks && d.picks.items), out: ev ? GuideInsights.addOpen(GuideInsights.outlook(ev, r[3], today, EventUtils), demo ? GuideInsights.demoOpen(today) : r[5], today) : null });
    }).catch(fail);
  }

  /* ---------- Home ---------- */
  /* Stay dates. Three sources, all optional:
     1. A guest link from the hosts: ?stay=2026-12-12..2026-12-15 (also ?in=…&out=…, and 12/12/2026 style dates).
     2. The guest's own "Set my stay dates".
     3. Neither: Home simply shows today (no "your stay" features), exactly as before.
     A link fills the dates once; the guest can still change them, and the same link won't undo that.
     A different link (a new booking) replaces them. Dates clear themselves after check-out day. Kept on this device only. */
  var GS_STAY_KEY = 'dclguide-stay:' + location.pathname;
  function gsRead(){ try { return JSON.parse(localStorage.getItem(GS_STAY_KEY) || 'null'); } catch (x) { return null; } }
  function gsWrite(o){ try { if (o) localStorage.setItem(GS_STAY_KEY, JSON.stringify(o)); else localStorage.removeItem(GS_STAY_KEY); } catch (x) {} GS.mem = o; }
  function gsToday(){ return window.EventUtils ? window.EventUtils.localISO() : new Date().toLocaleDateString('en-CA', { timeZone: 'America/New_York' }); }
  function gsParseDate(v){
    v = String(v || '').trim(); var m, y, mo, d;
    if ((m = v.match(/^(\d{4})-?(\d{1,2})-?(\d{1,2})$/))) { y = +m[1]; mo = +m[2]; d = +m[3]; }
    else if ((m = v.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})$/))) { mo = +m[1]; d = +m[2]; y = +m[3]; if (y < 100) y += 2000; }
    else return null;
    var dt = new Date(y, mo - 1, d);
    if (dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== d) return null;
    return y + '-' + (mo < 10 ? '0' : '') + mo + '-' + (d < 10 ? '0' : '') + d;
  }
  function gsLinkStay(){
    var p; try { p = new URLSearchParams(location.search); } catch (x) { return null; }
    var raw = p.get('stay'), a, b;
    if (raw) { var parts = raw.split(/\.\.|_|,|\s+to\s+|~/); a = parts[0]; b = parts[1]; } else { a = p.get('in') || p.get('checkin'); b = p.get('out') || p.get('checkout'); }
    var from = gsParseDate(a), to = b ? gsParseDate(b) : '';
    if (!from || to === null) return null;
    if (to && to < from) { var t = from; from = to; to = t; }
    if (to && (isoDate(to) - isoDate(from)) / 864e5 > 60) return null;        // not a real stay
    return { from: from, to: to || '', key: from + '..' + (to || '') };
  }
  // Security review S6: once the guide has read a host's stay link, take the dates out of the address bar,
  // so they aren't passed on when the guest shares or bookmarks the page.
  function gsStripLink(){
    try {
      var u = new URL(location.href), had = false;
      ['stay','in','out','checkin','checkout','src'].forEach(function(k){ if (u.searchParams.has(k)) { u.searchParams.delete(k); had = true; } });
      if (had && history.replaceState) history.replaceState(history.state, '', u.pathname + (u.searchParams.toString() ? '?' + u.searchParams.toString() : '') + u.hash);
    } catch (x) {}
  }
  function gsApplyLink(){
    var L = gsLinkStay(); gsStripLink(); if (!L) return;
    var s = gsRead();
    if (s && s.link === L.key) return;                                         // already applied (the guest may have changed them since)
    if ((L.to || L.from) < gsToday()) return;                                  // an old link: ignore
    gsWrite({ from: L.from, to: L.to, src: 'host', link: L.key });
  }
  function gsStay(){
    var s = gsRead(); if (s === null && GS.mem !== undefined) s = GS.mem;      // private browsing: keep for this visit
    if (!s || !s.from) return null;
    if ((s.to || s.from) < gsToday()) { gsWrite(s.link ? { link: s.link } : null); return null; }   // the stay is over
    return s;
  }
  function gsFmt(iso){ return isoDate(iso).toLocaleDateString('en-US', { weekday:'short', month:'short', day:'numeric' }); }
  function gsUpcoming(days){
    if (!window.EventUtils || !EV.all.length || !gsAvail('thisweek')) return [];
    var U = window.EventUtils, t = U.localISO(), out = [], seen = {}, list = EV.all.filter(function(e){ return !evHidden(e); });
    var nowMin = new Date().getHours() * 60 + new Date().getMinutes();
    for (var i = 0; i < days; i++) {
      var iso = U.addDays(t, i), occ = U.occurrencesOn(list, iso).filter(function(o){ return o.kind !== 'season'; });
      if (i === 0) { var B = U.dayBuckets(occ, nowMin); B.now.forEach(function(o){ o.now = true; }); occ = B.now.concat(B.allDay, B.later); }
      var quiet = function(o){ return evIsLocal(o.e) || /library|story ?time|town (council|meeting)/i.test(o.e.name + ' ' + (o.e.venue || '') + ' ' + (o.e.location || '')); };   // visitors' events first
      occ = occ.filter(function(o){ return !quiet(o); }).concat(occ.filter(quiet));
      occ.forEach(function(o){ if (seen[o.e.id]) return; seen[o.e.id] = 1; o.iso = iso; o.when = i === 0 ? 'Today' : i === 1 ? 'Tmrw' : isoDate(iso).toLocaleDateString('en-US', { weekday:'short' }); out.push(o); });
    }
    return out;
  }
  function gsFactIcon(l){ l = l.toLowerCase(); return /wi-?fi/.test(l) ? 'wifi' : /check-?out/.test(l) ? 'log-out' : /quiet/.test(l) ? 'moon' : /trash/.test(l) ? 'trash-2' : /check-?in/.test(l) ? 'key-round' : 'info'; }
  var GS_WX = function(c){ return c === 0 ? 'sun' : c <= 2 ? 'cloud-sun' : c === 3 ? 'cloud' : (c === 45 || c === 48) ? 'cloud-fog' : ((c >= 71 && c <= 77) || c === 85 || c === 86) ? 'cloud-snow' : c >= 95 ? 'cloud-lightning' : c >= 51 ? 'cloud-rain' : 'cloud'; };
  // A46 (Dec 16): "Come back" card on the last day and check-out day. Big events later in the year (dated
  // festivals, markets and outdoor events, plus annual ones by month), each saveable, and a book-again link for the
  // platform this guest booked on. Airbnb / Vrbo / unknown guests never see a direct-booking link.
  function gsComeBack(){
    var U = window.EventUtils, stay = gsStay(), from = isoDate(stay.to).getTime() + 14 * 864e5, to = from + 300 * 864e5;
    var MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    var big = { 'Festival': 0, 'Market': 1, 'Outdoors & Nature': 2 }, seen = {}, picks = [];
    EV.all.forEach(function(e){
      if (!e || e.status === 'cancelled' || !(e.category in big) || seen[e.name]) return;
      (e.dates || []).forEach(function(x){ var t = x && x.date && isoDate(x.date).getTime(); if (t && t >= from && t <= to && !seen[e.name]) { seen[e.name] = 1; picks.push({ e: e, t: t, iso: x.date, w: gsFmt(x.date) }); } });
      var ms = e.schedule && e.schedule.frequency === 'annual' && e.schedule.months || [];
      if (!seen[e.name] && ms.length) {
        for (var k = 0; k < 11; k++) { var d = new Date(from + k * 30 * 864e5), mn = MONTHS[d.getMonth()]; if (ms.indexOf(mn) !== -1) { seen[e.name] = 1; picks.push({ e: e, t: d.getTime(), w: 'every ' + mn }); break; } }
      }
    });
    picks.sort(function(a, b){ return big[a.e.category] - big[b.e.category] || a.t - b.t; }); picks = picks.slice(0, 3).sort(function(a, b){ return a.t - b.t; });
    var B = GUIDE_CONFIG.booking || {}, url = GS_SRC === 'direct' ? B.direct : GS_SRC === 'vrbo' ? B.vrbo : GS_SRC === 'airbnb' ? B.airbnb : (B.airbnb || B.vrbo);
    var where = url === B.direct ? 'directly with us' : url === B.vrbo ? 'on Vrbo' : 'on Airbnb';
    return '<div class="gs-card gs-comeback"><div class="cb-h">' + gi('heart', 18) + '<b>Come back soon</b></div>'
      + '<p>Thanks for staying at ' + gsEsc(GS.name) + '. ' + (picks.length ? 'Here\'s what\'s coming up at the lake:' : 'Every season at the lake has something new.') + '</p>'
      + (picks.length ? '<ul class="cb-list">' + picks.map(function(p){ return '<li>' + (p.iso ? mlBtn({ k: 'event', id: p.e.id, iso: p.iso, name: p.e.name }, true) : '') + '<b>' + gsEsc(p.e.name) + '</b> <small>' + gsEsc(p.w) + '</small></li>'; }).join('') + '</ul>' : '')
      + (url ? '<a class="gs-btn" href="' + gsEsc(url) + '" target="_blank" rel="noopener" data-gs-track="book_again">' + gi('calendar-days', 16) + 'Book your next stay ' + where + '</a>'
             : '<p class="cb-note">To plan your next stay, ' + gsAskHost(1, ' your hosts in the app you booked with.') + '</p>') + '</div>';
  }
  /* ---------- Today at the lake (Dec 16): the daily reel from the dcl-reels feed ----------
     Quick Skinny Dip (9:00 AM) and Deep Dive (4:30 PM). The guide plays the GUIDE cut (no end card, no website or
     social mention), only when the reel is marked guideSafe, and only until it expires (the next reel in that series
     is due), so guests never see yesterday's specials. Nothing plays until the guest taps. Places the reel mentions
     link to their card in Explore, with ☆ Save. Free (jsDelivr), no deploy per reel. */
  var REEL_FEED = window.GS_REELS || 'https://cdn.jsdelivr.net/gh/chuckschardong/dcl-reels@main/reels/';
  var REEL = { list: null, busy: false };
  var REEL_SLOT = { 'skinny-dip': 'Quick Skinny Dip', 'deep-dive': 'Deep Dive' };
  function reelNow(){
    if (!gsLive()) return null;   // the daily reel is part of Live and Premier
    var t = Date.now();
    return (REEL.list || []).filter(function(r){ return r && r.guideSafe === true && r.guideFile && Date.parse(r.publishedAt) <= t && t < Date.parse(r.expiresAt); })
      .sort(function(a, b){ return Date.parse(b.publishedAt) - Date.parse(a.publishedAt); })[0] || null;
  }
  function reelLoad(){
    if (REEL.list || REEL.busy || !window.fetch) return; REEL.busy = true;
    fetch(REEL_FEED + 'latest.json?v=' + Math.floor(Date.now() / 6e5), { cache: 'no-cache' })
      .then(function(r){ if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function(j){ REEL.list = j.reels || []; reelFill(); })
      .catch(function(){ REEL.list = []; });
  }
  function reelFill(){
    var el = $('gsReel'); if (!el || el.querySelector('video')) return;
    var r = reelNow(); el.hidden = !r; el.innerHTML = r ? reelHTML(r) : '';
  }
  var REEL_ALL = false;
  document.addEventListener('click', function(e){ var b = e.target.closest && e.target.closest('[data-reel-all]'); if (!b) return; REEL_ALL = true; var c = b.parentNode; c.classList.remove('few'); b.remove(); var n = c.children[3], l = n && n.querySelector('a,button'); if (l) l.focus(); });
  function reelHTML(r){
    var at = new Date(r.publishedAt), tm = isNaN(at) ? '' : at.toLocaleTimeString('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' });
    var mins = r.durationSec ? Math.max(1, Math.round(r.durationSec / 60)) : 0;
    var CAT = { dining: 'dining', activities: 'activities', attractions: 'sights', services: 'services' };
    var chips = (r.mentions || []).slice(0, 12).map(function(n){
      var it = mlPickItem(n), l = it.k === 'place' && HUB.list ? HUB.list.filter(function(x){ return x.id === it.id; })[0] : null, cat = l && CAT[l.category];
      return '<span class="rl-chip">' + (cat ? '<a href="#local" data-gs-explore="' + gsEsc(l.id) + '" data-gs-cat="' + cat + '">' + gsEsc(l.name) + '</a>' : gsEsc(it.name)) + mlBtn(it, true) + '</span>';
    });
    return '<div class="gs-hd"><h2>Today at the lake</h2></div><div class="gs-card gs-reel">'
      + '<button type="button" class="rl-play" data-reel-play aria-label="Play ' + gsEsc(REEL_SLOT[r.slot] || 'today\'s reel') + '">'
      + (r.poster ? '<img src="' + gsEsc(REEL_FEED + r.poster) + '" alt="" loading="lazy">' : '') + '<span class="rl-btn" aria-hidden="true">▶</span>'
      + (mins ? '<span class="rl-dur">' + mins + ' min</span>' : '') + '</button>'
      + '<div class="rl-meta"><b>' + gsEsc(REEL_SLOT[r.slot] || 'Today\'s reel') + '</b><small>' + gsEsc([r.summary, tm ? 'Posted ' + tm : ''].filter(Boolean).join(' · ')) + '</small>'
      + (chips.length ? '<div class="rl-in">In this reel</div><div class="rl-chips' + (REEL_ALL || chips.length < 5 ? '' : ' few') + '">' + chips.join('') + (REEL_ALL || chips.length < 5 ? '' : '<button type="button" class="rl-all" data-reel-all>See all ' + chips.length + '</button>') + '</div>' : '') + '</div></div>';
  }
  document.addEventListener('click', function(e){
    var b = e.target.closest && e.target.closest('[data-reel-play]'); if (!b) return;
    var r = reelNow(); if (!r) return;
    var v = document.createElement('video');
    v.controls = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.crossOrigin = 'anonymous'; v.preload = 'auto'; v.className = 'rl-video';
    if (r.poster) v.poster = REEL_FEED + r.poster;
    v.src = REEL_FEED + r.guideFile;
    if (r.captions) { var t = document.createElement('track'); t.kind = 'captions'; t.srclang = 'en'; t.label = 'English'; t.src = REEL_FEED + r.captions; t.default = true; v.appendChild(t); }
    var card = b.closest('.gs-reel'); if (card) card.classList.add('playing');
    b.parentNode.replaceChild(v, b);
    try { var p = v.play(); if (p && p.catch) p.catch(function(){}); } catch (x) {}
    gsTrack('reel_play', { k: 'reel', id: r.id });
  });
  function gsRenderHome(){
    var box = $('gsHome'); if (!box || !GS.ready) return;
    var stay = gsStay(), U = window.EventUtils, today = U ? U.localISO() : null, wel = gsAvail('welcome') ? gsSec('welcome') : null;
    var title = wel && wel.querySelector('h2') ? gsClean(wel.querySelector('h2').textContent) : 'Welcome to ' + GS.name;
    var inner = '<div class="gs-ey">' + gsEsc(GS.eyebrow) + '</div><h1>' + gsEsc(title) + '</h1>' + (GS.tagline ? '<p>' + gsEsc(GS.tagline) + '</p>' : '')
      + '<button type="button" class="gs-dates" data-gs-dates>' + gi('calendar-days', 16) + (stay ? 'Your stay · ' + gsFmt(stay.from) + (stay.to ? ' – ' + gsFmt(stay.to) : '') : 'Set my stay dates') + '</button>';
    var html = sgOn() ? sgHello(inner) : '<section class="gs-hello">' + inner + '</section>';
    // The one thing that matters today
    if (stay && today) {
      var co = gsFact('check-out');
      if (today === stay.from && gsAvail('arrival')) html += gsNow('key-round', 'Welcome! Start with check-in', 'Lock box, Wi-Fi, parking and a quick walk-through', '#arrival');
      else if (stay.to && today === stay.to && gsAvail('checkout')) html += gsNow('list-checks', 'Check-out day' + (co ? ' · by ' + co : ''), 'Your quick check-out list', '#checkout');
      if (stay.to && today === stay.to && TP.checkout && gsAvail('planner')) html += gsNow('map', 'Heading home? Brunch and last stops', 'Good stops on your road home: east, west or north', '#planner');
      else if (today < stay.from) { var d = Math.round((isoDate(stay.from) - isoDate(today)) / 864e5); html += gsNow('calendar-days', 'See you in ' + d + ' day' + (d === 1 ? '' : 's'), 'Plan ahead: this week\'s events and trip plans', gsAvail('thisweek') ? '#thisweek' : '#explore'); }
    }
    var ch = mlChanges();
    if (ch.length) html += gsNow('triangle-alert', ch.length === 1 ? 'A change to your list' : ch.length + ' changes to your list', ch[0].it.name + ': ' + ch[0].text + (ch.length > 1 ? ' Plus ' + (ch.length - 1) + ' more.' : ''), '#my-list');
    var facts = [];
    document.querySelectorAll('.quick .qc').forEach(function(q){
      var l = q.querySelector('.lbl'), v = q.querySelector('.val'), c = q.querySelector('[data-copy]'); if (!l || !v) return;
      facts.push('<div class="gs-fact"><span class="gs-bub">' + gi(gsFactIcon(l.textContent), 18) + '</span><div><small>' + gsEsc(gsClean(l.textContent)) + '</small><b>' + (q.hasAttribute('data-lock') ? '<a href="#arrival" data-unlock>Enter house PIN</a>' : gsEsc(gsClean(v.textContent))) + '</b>'
        + (c ? '<button type="button" class="gs-copy" data-gs-copy="' + gsEsc(c.getAttribute('data-copy')) + '">' + gi('copy', 13) + 'Copy password</button>' : '') + '</div></div>');
    });
    if (facts.length) html += '<div class="gs-facts n' + facts.length + '">' + facts.join('') + '</div>';
    if (stay && stay.to && today && (today === stay.to || isoDate(stay.to) - isoDate(today) === 864e5)) html += gsComeBack();   // A46: last day
    var wo = gsJustOpened(); if (wo) html += gsNow('snowflake', wo.title, wo.sub, '#thisweek/slopes');
    if (ch.length);   // shown above, before the house basics
    else if (ML_PAST.length && !ML.length) html += gsNow('star', 'Welcome back!', 'Your favorite places from last visit are in My list', '#my-list');
    else if (ML.length) html += gsNow('star', 'My list', ML.length + ' saved: ' + mlSorted().slice(0, 2).map(function(i){ return i.name; }).join(', ') + (ML.length > 2 ? '…' : ''), '#my-list');
    var rr = reelNow(); reelLoad();
    var left = '', right = '<div id="gsReel"' + (rr ? '' : ' hidden') + '>' + (rr ? reelHTML(rr) : '') + '</div>';
    var up = gsUpcoming(2).slice(0, 4);
    if (gsAvail('thisweek') && up.length) {
      left += '<div class="gs-hd"><h2>' + (up[0].when === 'Today' ? 'Happening today' : 'Coming up') + '</h2><a href="#thisweek" data-gs-link>This week ›</a></div><div class="gs-card gs-list">'
        + up.map(function(o){ var m = evDrive(o.e); return '<button type="button" class="gs-ev" data-gs-ev="' + gsEsc(o.e.id) + '" data-iso="' + o.iso + '" data-time="' + gsEsc(o.time || '') + '"><span class="tm">' + (o.now ? '<i>● NOW</i>' : (o.when !== 'Today' ? '<i class="d">' + o.when + '</i>' : '')) + gsEsc(o.time ? shortTime(o.time) : 'Time TBA') + '</span><span class="gs-rt"><b>' + gsEsc(o.e.name) + '</b><small>' + gsEsc([venue(o.e), m ? m + ' min' : ''].filter(Boolean).join(' · ')) + '</small></span></button>'; }).join('') + '</div>';
    }
    if (gsAvail('thisweek') && WX) {
      left += '<div class="gs-hd"><h2>Weather' + (GS_DEMO.wx ? ' <small style="font:600 12px Inter,system-ui,sans-serif;color:var(--muted)">Example for today and tomorrow</small>' : '') + '</h2><a href="#thisweek/weather" data-gs-link>Forecast ›</a></div><div class="gs-card gs-wx">'
        + WX.map(function(d, i){ var inStay = stay && d.iso >= stay.from && (!stay.to || d.iso <= stay.to); return '<div' + (inStay ? ' class="st"' : '') + '><b>' + dayShort(d.iso, i) + '</b>' + gi(GS_WX(d.code), 22) + '<span><em>' + d.hi + '°</em> / ' + d.lo + '°</span></div>'; }).join('') + '</div>';
      var sn = WX.filter(isSnow)[0];
      if (sn) left += '<a class="gs-warn" href="#' + (gsAvail('winter') ? 'winter' : 'thisweek/weather') + '" data-gs-link>' + gi('snowflake', 16) + 'Snow ' + (WX.indexOf(sn) === 0 ? 'today' : dayShort(sn.iso, WX.indexOf(sn))) + ' — allow extra time on the hills</a>';
      left += gsSlopesLine();
    }
    left += gsFoliageLine();
    gsLakeDraw(); left += gsLakeLine();   // GD48
    if (gsAvail('winter') && window.GSRoads && GSRoads.short()) {   // GD37
      left += '<a class="gs-warn gs-road ' + GSRoads.kind() + '" href="#winter" data-gs-link>' + gi('car', 16) + '<span>' + gsEsc(GSRoads.short()) + ' · Cameras ›</span></a>';
    }
    left += tripHub() + askCard();
    if (gsAvail('thisweek') && SKY && SKY.nights[0]) {   // Night sky (ROADMAP A34)
      var sk = SKY.nights[0], ps = (SKY.passes || []).filter(function(p){ return p.short === 'ISS' && NightSky.etISO(p.start) === sk.date && p.start > new Date(); })[0];
      var skEv = SKY.events.filter(function(x){ return x.date === sk.date; })[0];
      right += '<div class="gs-hd"><h2>Tonight\'s sky</h2><a href="#thisweek/sky" data-gs-link>Night sky ›</a></div><a class="gs-card gs-now" href="#thisweek/sky" data-gs-link><span class="gs-bub gold" style="font-weight:800">' + (sk.score == null ? '–' : sk.score) + '</span><span class="gs-rt"><b>' + gsEsc(sk.label + ' ' + sk.emoji) + '</b><small>'
        + gsEsc(sk.text) + (ps ? ' 🛰 Space station overhead at ' + NightSky.etTime(ps.start) + '.' : '') + (skEv ? ' ' + gsEsc(skEv.title) + '.' : '') + (SKY.aurora ? ' 🟢 Northern lights possible.' : '') + '</small></span>' + gi('chevron-right', 18) + '</a>' + (gsPremier() ? '<button type="button" class="gs-btn2 gs-skygo" data-gs-sky>' + gi('sparkles', 16) + 'Open the planetarium ↗</button>' : '');
    }
    if (gsAvail('planner') && TP.plans && TP.plans.length) {
      right += '<div class="gs-hd"><h2>Plan your days</h2><a href="#planner" data-gs-link>All plans ›</a></div><div class="gs-card gs-list">'
        + tpHub().slice(0, 2).map(function(p){ return '<a class="gs-row" href="#planner" data-gs-link data-gs-plan="' + gsEsc(p.id) + '"><span class="gs-bub">' + gi(/ski|snow/i.test(p.name) ? 'snowflake' : /rain/i.test(p.name) ? 'cloud-rain' : /famil/i.test(p.name) ? 'users' : 'map', 20) + '</span><span class="gs-rt"><b>' + gsEsc(p.name) + '</b><small>' + gsEsc(p.tagline || p.duration || '') + '</small></span>' + gi('chevron-right', 18) + '</a>'; }).join('') + '</div>';
    }
    right += gsFactCard();
    right += '<div class="gs-hostwrap">' + gsHostCard() + '</div>';
    right += gsSitePromo();
    html += '<div class="gs-cols"><div>' + left + '</div><div>' + right + '</div></div>';
    var keep = $('gsReel'); keep = keep && keep.querySelector('video') ? keep : null;   // don't stop a reel that's playing
    box.innerHTML = html;
    if (keep) { var nw = $('gsReel'); if (nw) nw.parentNode.replaceChild(keep, nw); }
    if (GS.area === 'home' && gsSideNav.hub !== undefined && gsSideNav.hub !== gsHomeParts().map(String).join()) gsSideNav();   // data arrived: list the new sections
  }
  // "About the house": the host's welcome card + feedback note, shown at the top of Your Stay (moved from the Hub, ME3)
  function gsAboutHouse(){
    var wel = gsAvail('welcome') ? gsSec('welcome') : null; if (!wel) return '';
    var out = '', card = wel.querySelector('.card'), cb = wel.querySelector('.callout');
    if (card) out += '<div class="gs-hd"><h2>About the house</h2></div><div class="gs-card gs-about">' + card.innerHTML + '</div>';
    // Safe mode (GD7): the host's own note stands alone (a paper guest book in the house is fine); the online
    // "Report a problem" form gets its own card so it doesn't read as a request for feedback or a review.
    var fbBtn = function(label){ return '<button type="button" class="gs-btn" data-gs-feedback aria-expanded="false">' + gi('message-circle', 16) + ' ' + label + '</button>'; };
    if (gsPlatformSafe()) {
      if (cb) out += '<div class="callout gold">' + cb.innerHTML + '</div>';
      out += '<div class="gs-card gs-fb-card"><div><b>Something not working?</b><small>Tell the hosts here. No name needed.</small></div>' + fbBtn('Report a problem') + '</div>';
    } else if (cb) out += '<div class="callout gold">' + cb.innerHTML + '<div class="gs-fb-act">' + fbBtn('Leave feedback') + '</div></div>';
    out += gsFeedbackForm();
    return out;
  }
  // Guest feedback (ME3, 2026-12-15): Netlify form "guest-feedback" (declared in engine/forms.html so Netlify registers it).
  // Guest book notes and "something needs attention" reports; urgent problems still go to the hosts directly.
  function gsFeedbackForm(){
    return '<form class="gs-card gs-fb" name="guest-feedback" hidden novalidate>'
      + '<input type="hidden" name="form-name" value="guest-feedback"><p hidden><label>Leave empty <input name="bot-field"></label></p>'
      + '<input type="hidden" name="guide"><input type="hidden" name="guide_url">'
      // GD7: no name or contact fields for anyone; the guest book is offered only to guests who booked direct
      + (gsPlatformSafe()
        ? '<input type="hidden" name="kind" value="Needs attention">'
        : '<fieldset class="gs-fb-kind"><legend>What would you like to do?</legend>'
          + '<label><input type="radio" name="kind" value="Guest book" checked> Sign the guest book</label>'
          + '<label><input type="radio" name="kind" value="Needs attention"> Tell us something needs attention</label></fieldset>')
      + '<label class="gs-fb-f">' + (gsPlatformSafe() ? 'What needs attention?' : 'Your note') + '<textarea name="message" rows="4" maxlength="2000" required></textarea></label>'
      + '<p class="gs-fb-urgent">Something urgent, like no heat or a leak? ' + gsAskHost(0, ' your hosts right away in the app you booked with.') + ' For emergencies, call 911.</p>'
      + '<button type="submit" class="gs-btn wide">Send</button><p class="gs-fb-msg" role="status"></p></form>';
  }
  document.addEventListener('click', function(e){
    var b = e.target.closest && e.target.closest('[data-gs-feedback]'); if (!b) return;
    var f = document.querySelector('form.gs-fb'); if (!f) return;
    f.hidden = !f.hidden; b.setAttribute('aria-expanded', String(!f.hidden));
    if (!f.hidden) setTimeout(function(){ f.querySelector('textarea').focus(); }, 30);
  });
  document.addEventListener('submit', function(e){
    var f = e.target.closest && e.target.closest('form.gs-fb'); if (!f) return;
    e.preventDefault();
    var msg = f.querySelector('.gs-fb-msg'), btn = f.querySelector('button[type=submit]'), ta = f.querySelector('textarea');
    if (!ta.value.trim()) { msg.className = 'gs-fb-msg err'; msg.textContent = 'Please write a short note first.'; ta.focus(); return; }
    f.querySelector('[name=guide]').value = GS.name || document.title;
    f.querySelector('[name=guide_url]').value = location.origin + location.pathname;   // no stay dates
    var body = new URLSearchParams(new FormData(f)).toString();
    btn.disabled = true; btn.textContent = 'Sending…';
    fetch('/', { method:'POST', headers:{'Content-Type':'application/x-www-form-urlencoded'}, body: body })
      .then(function(r){ if (!r.ok) throw new Error(r.status);
        msg.className = 'gs-fb-msg ok'; msg.textContent = 'Thank you! Your note is on its way to your hosts.';
        f.querySelectorAll('input,textarea').forEach(function(x){ x.disabled = true; }); btn.textContent = 'Sent';
      })
      .catch(function(){ msg.className = 'gs-fb-msg err'; msg.textContent = 'Sorry, that didn\'t send. Please try again, or tell your hosts directly.'; btn.disabled = false; btn.textContent = 'Send'; });
  });
  function gsNow(icon, title, text, href){ return '<a class="gs-card gs-now" href="' + href + '" data-gs-link><span class="gs-bub gold">' + gi(icon, 22) + '</span><span class="gs-rt"><b>' + gsEsc(title) + '</b><small>' + gsEsc(text) + '</small></span>' + gi('chevron-right', 18) + '</a>'; }

  /* ---------- search ---------- */
  function gsSearchOpen(){ var s = document.querySelector('.gs-search'); s.hidden = false; document.body.classList.add('gs-noscroll'); var i = $('gsQ'); i.value = ''; gsSearchRun(''); setTimeout(function(){ i.focus(); }, 20); }
  function gsSearchClose(){ document.querySelector('.gs-search').hidden = true; document.body.classList.remove('gs-noscroll'); }
  function gsIndex(){
    var idx = [];
    document.querySelectorAll('.quick .qc').forEach(function(q){ idx.push({ topic:'home', route:'#home', title:gsClean(q.textContent.replace(/Copy password/, '')), text:'' }); });
    document.querySelectorAll('main > section[data-section]').forEach(function(s){
      if (s.hidden) return;
      var topic = s.id === 'welcome' ? 'home' : s.id, title = s.id === 'welcome' ? 'Hub' : gsTitle(s.id);
      idx.push({ topic:topic, route:'#' + (topic === 'home' ? 'home' : topic), title:title, text:gsClean((s.querySelector('.lead') || {}).textContent || ''), top:true });
      s.querySelectorAll('details, .card, .rule, .pick, .checklist label, .contact-row').forEach(function(b){
        if (b.closest('.tw-evbox, #tpOut, .tc-form') || (b.classList.contains('card') && b.querySelector('details, .card'))) return;
        var h = b.querySelector('summary, h3, b'), t = h ? gsClean(h.textContent) : '', body = gsClean(b.innerHTML.replace(/<(br|\/(b|h3|li|p|div|summary|span))\b[^>]*>/gi, ' $&').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&(#39|rsquo);/g, '’').replace(/&nbsp;/g, ' ')).replace(t, '').trim();
        if (!t && !body) return;
        idx.push({ topic:topic, route:'#' + topic + (t && topic !== 'home' ? '/' + gsSlug(t) : ''), title:t || title, text:body.slice(0, 400), sec:title });
      });
    });
    return idx;
  }
  function gsSearchRun(q){
    var res = $('gsRes'); q = String(q || '').trim().toLowerCase();
    if (!q) { res.innerHTML = '<p class="gs-hint">Try <button type="button" data-gs-try>hot tub</button> <button type="button" data-gs-try>trash</button> <button type="button" data-gs-try>Wi-Fi</button> <button type="button" data-gs-try>check-out</button> <button type="button" data-gs-try>vet</button></p>'; return; }
    res.innerHTML = gsSearchHTML(q) || '<p class="gs-hint">Nothing found for "' + gsEsc(q) + '". <a href="#get-help" data-gs-link>Ask your hosts</a></p>';
  }
  // Results as HTML, or '' for none. any = a whole question (Ask the Local's fallback): drop the small words, match any of the rest
  var GS_SMALL = /^(a|an|and|any|are|at|be|can|could|do|does|for|from|get|go|good|has|have|how|i|in|is|it|me|my|near|need|now|of|on|or|our|should|some|that|the|there|this|to|today|tonight|us|want|was|we|what|when|where|which|who|why|will|with|work|would|you|your)$/;
  function gsSearchHTML(q, any){
    q = String(q || '').trim().toLowerCase();
    var words = (any ? q.replace(/[^\p{L}\p{N}\s-]/gu, ' ') : q).split(/\s+/).filter(function(w){ return w && !(any && (w.length < 3 || GS_SMALL.test(w))); }); if (!words.length) return '';
    var hits = gsIndex().map(function(it){
      var tl = it.title.toLowerCase(), hay = tl + ' ' + it.text.toLowerCase() + ' ' + (it.sec || '').toLowerCase();
      var n = words.filter(function(w){ return hay.indexOf(w) !== -1 || hay.indexOf(w.replace(/-/g, ' ')) !== -1 || hay.replace(/-/g, '').indexOf(w.replace(/-/g, '')) !== -1; }).length;
      if (any ? !n : n < words.length) return null;
      return { it:it, score:(any ? n * 5 : 0) + (words.every(function(w){ return tl.indexOf(w) !== -1; }) ? 10 : 0) + (it.top ? 3 : 0) - it.text.length / 1000 };
    }).filter(Boolean).sort(function(a, b){ return b.score - a.score; }).slice(0, any ? 4 : 12);
    return hits.map(function(h){
      var it = h.it, i = it.text.toLowerCase().indexOf(words[0]), snip = it.text ? (i > 40 ? '…' + it.text.slice(i - 30, i + 90) : it.text.slice(0, 120)) : '';
      var mark = gsEsc(snip).replace(new RegExp('(' + words.map(function(w){ return w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|') + ')', 'ig'), '<mark>$1</mark>');
      return '<a href="' + gsEsc(it.route) + '" data-gs-link data-gs-close><span class="gs-bub">' + gi(it.topic === 'home' ? 'house' : (GS_ICON_OF[it.topic] || 'info'), 18) + '</span><span class="gs-rt"><b>' + gsEsc(it.title) + '</b><small>' + (it.sec && it.sec !== it.title ? '<i>' + gsEsc(it.sec) + '</i> · ' : '') + mark + '</small></span></a>';
    }).join('');
  }

  /* ---------- clicks ---------- */
  function gsClick(e){
    var t = e.target, b;
    if ((b = t.closest('[data-gs-search]'))) { gsSearchOpen(); return; }
    if (t.closest('[data-trip-open]')) { tripOpen(tripMine() ? tripMine().code : ''); return; }
    if ((b = t.closest('[data-ask]'))) { askOpen(b.getAttribute('data-ask')); return; }
    if ((b = t.closest('[data-gs-try]'))) { $('gsQ').value = b.textContent; gsSearchRun(b.textContent); return; }
    if (t.closest('.gs-search') && (t.closest('[data-gs-close]') || t === document.querySelector('.gs-search'))) { gsSearchClose(); if (!t.closest('a')) return; }
    if ((b = t.closest('[data-gs-copy]'))) { copy(b.getAttribute('data-gs-copy'), b); return; }
    if ((b = t.closest('[data-gs-ev]'))) { var ev = evById(b.getAttribute('data-gs-ev')); if (ev) evDialog(ev, b.getAttribute('data-iso'), b.getAttribute('data-time') || null); return; }
    if ((b = t.closest('[data-gs-plan]'))) { TP.auto = ''; tp.type = b.getAttribute('data-gs-plan'); gsOnce('trip_style', 'plan', tp.type); tpRender(); }
    if ((b = t.closest('[data-gs-explore]'))) {   // a pick's "More" opens its card in Explore (GD10)
      e.preventDefault(); DIR.cat = b.getAttribute('data-gs-cat') || plCat((HUB.list || []).filter(function(l){ return l.id === b.getAttribute('data-gs-explore'); })[0]) || 'dining'; DIR.on = {}; DIR.q = ''; DIR.shown = 50; DIR.open = b.getAttribute('data-gs-explore'); dirRender(); location.hash = '#local';
      setTimeout(function(){ var el = document.querySelector('[data-dir-id="' + DIR.open + '"]'); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'center' }); }, 60);
    }
    if ((b = t.closest('[data-ev-more]'))) { EV_MORE[b.getAttribute('data-ev-more')] = true; evRender(); }
    if ((b = t.closest('[data-gs-indoor]'))) {   // rainy-day tile → indoor things to do, inside the guide (Dec 16)
      e.preventDefault(); DIR.cat = 'activities'; DIR.on = { indoor: true }; DIR.q = ''; DIR.shown = 50; DIR.open = null; dirRender(); location.hash = '#local';
    }
    if ((b = t.closest('[data-gs-specials]'))) {   // all of today's specials, inside the guide (Dec 16)
      DIR.cat = 'dining'; DIR.on = { special: true }; DIR.q = ''; DIR.shown = 50; DIR.open = null; dirRender();
      location.hash = '#local';
    }
    if ((b = t.closest('[data-gs-dates]'))) { var s = gsStay() || {}; $('gsFrom').value = s.from || ''; $('gsTo').value = s.to || ''; $('gsDNote').hidden = s.src !== 'host'; var d = $('gsDates'); if (d.showModal) d.showModal(); else d.setAttribute('open', ''); return; }
    if (t.closest('[data-gs-dates-save]') || t.closest('[data-gs-dates-clear]')) {
      var clear = !!t.closest('[data-gs-dates-clear]'), from = $('gsFrom').value, to = $('gsTo').value;
      if (!clear && to && from && to < from) { var x = from; from = to; to = x; }
      var lk = (gsRead() || GS.mem || {}).link;
      if (clear || !from) gsWrite(lk ? { link: lk } : null); else gsWrite({ from: from, to: to || '', src: 'guest', link: lk });
      var dl = $('gsDates'); if (dl.close) dl.close(); else dl.removeAttribute('open');
      tp.picked = false; gsRenderHome(); tpRender(); return;   // the planner follows the new stay length
    }
    if (t === $('gsDates')) { $('gsDates').close(); return; }
    // Re-tapping the current link (e.g. Home while on Home) still resets the view
    if ((b = t.closest('a[data-gs-link]')) && b.getAttribute('href') === location.hash) { e.preventDefault(); gsRoute(); }
  }

  /* =========================================================
     ASK THE LOCAL (ROADMAP GD47, Dec 23, 2026): AI answers from this guide and today's local data.
     Whether a guide has it is decided in Supabase (hub-admin > Hosts), never by the page or a link. The sample shows it on
     Premier only. engine/ask.js (the chat) loads when a guest opens it; it draws places, events and plans with askThing(),
     from the data this phone already has, so a made-up one can't appear.
     ========================================================= */
  var ASK_NAME = 'Ask \u201cthe Local\u201d', ASK = { on: false, asked: false };
  function askOn(){ return ASK.on && (!GUIDE_CONFIG.sample || gsPremier()); }
  function askCheck(){
    var A = window.GS_HOST_API; if (ASK.asked || !A || !window.fetch) return; ASK.asked = true;
    fetch(A.url + 'ask_on', { method: 'POST', headers: { apikey: A.key, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_guide: GS_GUIDE }) })
      .then(function(r){ return r.ok ? r.json() : false; }).then(function(on){ ASK.on = on === true; if (!ASK.on) return; askButton(); if (GS.area === 'home' && !GS.topic) gsRenderHome(); }).catch(function(){});
  }
  function askButton(){
    var b = document.querySelector('.ask-fab');
    if (!askOn()) { if (b) b.remove(); return; }
    if (b) return;
    b = document.createElement('button'); b.type = 'button'; b.className = 'ask-fab'; b.setAttribute('data-ask', ''); b.innerHTML = gi('message-circle', 20) + '<span>' + ASK_NAME + '</span>'; b.setAttribute('aria-label', ASK_NAME); document.body.appendChild(b); askTuck();
  }
  var ASK_T = 0;
  function askTuck(){   // phones: a round icon (the Hub has the full card); never parked on a phone number, link or button
    var b = document.querySelector('.ask-fab'); if (!b) return;
    b.classList.add('small');
    clearTimeout(ASK_T); ASK_T = setTimeout(function(){
      if (!b.isConnected) return; b.style.translate = ''; if (window.innerWidth >= 960) return;
      var w = b.classList.contains('small') ? 50 : b.offsetWidth, R = window.innerWidth - 16, bot = window.innerHeight - parseFloat(getComputedStyle(b).bottom);
      var busy = [].filter.call(document.querySelectorAll('main > section.gs-cur a, main > section.gs-cur button, main > section.gs-cur select, main > section.gs-cur input, #gsArea a, #gsArea button, #gsHome .gs-fact a, #gsHome .gs-copy'), function(e){
        return e.offsetWidth && e.offsetWidth < 260 && e.offsetHeight < 70; }).map(function(e){ return e.getBoundingClientRect(); });
      var free = [0, 56, 112, 168].filter(function(d){ var y2 = bot - d + 4, y1 = y2 - 58; return !busy.some(function(r){ return r.right > R - w - 4 && r.left < R + 4 && r.bottom > y1 && r.top < y2; }); })[0];
      if (free) b.style.translate = '0 ' + (-free) + 'px';
    }, 160);
  }
  window.addEventListener('scroll', askTuck, { passive: true }); window.addEventListener('hashchange', function(){ setTimeout(askTuck, 60); });
  function askIdeas(){   // 4 suggestions for right now; the first match wins
    var st = gsStay(), w = WX && WX[0], R = window.GSRoads, n = window.DCLHours ? DCLHours.now().m : new Date().getHours() * 60;
    if (st && st.to && st.to === gsToday()) return ['What do we need to do before check-out?', 'Where can we get brunch today?', 'How are the roads right now?', 'What\'s worth one last stop?'];
    if (w && isSnow(w) || R && (R.titles().length || R.kind() === 'bad')) return ['How are the roads right now?', 'What can we do indoors today?', 'Which restaurants are open right now?', 'Where\'s the closest grocery store?'];
    if (w && isRain(w)) return ['What can we do indoors today?', 'What\'s good for kids on a rainy day?', 'Where can we get lunch?', 'What\'s happening today?'];
    if (GS_DEMO.tod ? GS_DEMO.tod === 'eve' : n >= 1020) return ['Where can we eat that\'s open right now?', 'Any live music tonight?', 'What\'s open after 9 tonight?', 'Will we see stars tonight?'];
    return ['What should we do today?', 'Where\'s good for dinner with kids?', 'What\'s happening this weekend?', 'What are the house rules?'];
  }
  function askCard(){
    if (!askOn()) return '';
    return '<div class="gs-card ask-home"><button type="button" class="ask-go" data-ask=""><span class="gs-bub">' + gi('message-circle', 20) + '</span><span class="gs-rt"><b>' + ASK_NAME + '</b><small>Ask anything about the house or the lake, in any language</small></span>' + gi('chevron-right', 18) + '</button><div class="ask-ideas">'
      + askIdeas().map(function(q){ return '<button type="button" data-ask="' + gsEsc(q) + '">' + gsEsc(q) + '</button>'; }).join('') + '</div></div>';
  }
  function askLive(){   // the live facts this phone already has. No names, no PIN, no address
    var s = gsStay(), R = window.GSRoads, k = SKY && SKY.nights && SKY.nights[0], o = { src: GS_SRC, alerts: R ? R.titles().slice(0, 5) : [], roads: R ? R.say() : '', sky: k ? k.label + '. ' + k.text : '' };
    if (s && s.from) o.stay = { from: s.from, to: s.to || '' };
    o.wx = (WX || []).map(function(d){ return d.iso + ': high ' + d.hi + ', low ' + d.lo + (isSnow(d) ? ', snow' : isRain(d) ? ', rain' : ''); });
    return o;
  }
  function askThing(it){   // one card, or '' when this phone doesn't know the id
    var l, e, p, s, U = window.EventUtils, by = function(id){ return (HUB.list || []).filter(function(x){ return x.id === id && x.status !== 'closed' && x.status !== 'removed'; })[0]; };
    if (it.kind === 'section') return gsAvail(it.id) ? '<a class="ask-card ask-row" href="#' + it.id + '" data-gs-link><span class="gs-bub">' + gi(GS_ICON_OF[it.id] || 'info', 18) + '</span><span class="gs-rt"><b>' + gsEsc(gsTitle(it.id)) + '</b><small>In your guide</small></span>' + gi('chevron-right', 18) + '</a>' : '';
    if (it.kind === 'plan') return (p = tpPlan(it.id)) && gsAvail('planner') ? '<a class="ask-card ask-row" href="#planner" data-gs-link data-gs-plan="' + gsEsc(p.id) + '"><span class="gs-bub">' + gi('map', 18) + '</span><span class="gs-rt"><b>' + gsEsc(p.name) + '</b><small>' + gsEsc(p.tagline || 'Trip plan') + '</small></span>' + gi('chevron-right', 18) + '</a>' : '';
    if (it.kind === 'event') {
      e = evById(it.id); if (!e || !U) return '';
      for (var i = 0, t = U.localISO(), o = null, iso; i < 15 && !o; i++) { iso = U.addDays(t, i); o = U.occurrencesOn([e], iso)[0]; }
      if (!o) return ''; var m = evDrive(e);
      return '<div class="ask-card"><b>' + gsEsc(e.name) + '</b><small>' + gsEsc([dayLabel(iso) + (o.time ? ', ' + shortTime(o.time) : ''), venue(e), m ? '~' + m + ' min' : ''].filter(Boolean).join(' · ')) + '</small><div class="dir-acts">' + mlBtn({ k: 'event', id: e.id, iso: iso, time: o.time || '', name: e.name, sub: venue(e), listingId: e.venueId || '' }) + '<button type="button" class="gs-btn" data-gs-ev="' + gsEsc(e.id) + '" data-iso="' + iso + '" data-time="' + gsEsc(o.time || '') + '">Details</button></div></div>';
    }
    if (it.kind === 'special') { s = ((window.HUB_SPECIALS || {}).dcl_specials || []).filter(function(x){ return x.id === it.id; })[0]; l = s && by(s.listingId); }
    else if (it.kind === 'place') l = by(it.id);
    if (!l) return '';
    var min = driveMin(l), tx = hrsText(l), on = dirOpen(l) === true && hrsSure(l), dest = l.lat != null ? l.lat + ',' + l.lng : (l.address || l.name + ' ' + (l.town || '') + ' MD'), tk = function(a){ return ' data-gs-track="' + a + '" data-ml-lid="' + gsEsc(l.id) + '"'; };
    return '<div class="ask-card"><b>' + gsEsc(l.name) + '</b><small>' + gsEsc([dirKind(l), l.town, min != null ? '~' + min + ' min' : '', l.sponsor && l.sponsor.tier && l.sponsor.tier !== 'free' ? 'Sponsored' : ''].filter(Boolean).join(' · ')) + '</small>'
      + (l.status === 'temporarily-closed' ? '<small class="dir-st">Temporarily closed</small>' : tx ? '<small class="dir-st' + (on ? ' on' : '') + '">' + gsEsc(tx) + '</small>' : '') + (s ? '<small class="dir-sp">⭐ ' + gsEsc(s.title) + '</small>' : '')
      + '<div class="dir-acts">' + mlBtn({ k: 'place', id: l.id, name: l.name }) + (l.phone ? '<a class="gs-btn" href="tel:' + gsEsc(l.phone.replace(/[^0-9+]/g, '')) + '"' + tk('call') + '>' + gi('phone', 16) + 'Call</a>' : '')
      + '<a class="gs-btn" href="https://www.google.com/maps/dir/?api=1&amp;destination=' + encodeURIComponent(dest) + '" target="_blank" rel="noopener"' + tk('directions') + '>' + gi('map-pinned', 16) + 'Directions</a>' + (plCat(l) && gsAvail('local') ? '<button type="button" class="gs-btn2" data-gs-explore="' + gsEsc(l.id) + '" data-gs-cat="' + plCat(l) + '">More</button>' : '') + '</div></div>';
  }
  function askOpen(q){
    var go = function(){ AskLocal.open({ guide: GS_GUIDE, name: ASK_NAME, esc: gsEsc, gi: gi, addr: GS_ADDR, askHost: gsMgr() ? gsAskHost(1, '') : '', ideas: askIdeas, live: askLive, card: askThing, search: function(t){ return gsSearchHTML(t, true); }, day: function(){ return window.DCLHours ? DCLHours.now().iso : gsToday(); } }, q); };
    if (window.AskLocal) return go();
    loadScript(GS_ENGINE_BASE + 'ask.js' + (window.GS_V || ''), function(ok){ if (ok && window.AskLocal) return go(); gsSearchOpen(); if (q) $('gsQ').value = q; $('gsRes').innerHTML = (q ? gsSearchHTML(q, true) : '') + '<p class="gs-hint">' + ASK_NAME + ' can\'t open right now, but you can search the guide here. In danger? <a href="tel:911">Call 911</a>.</p>'; });
  }

  /* =========================================================
     TRIP CONCIERGE (ROADMAP GD54, Dec 25, 2026): an AI drafts the guest's plan, Chuck approves it in hub-admin, the guest reads
     it here. engine/trip.js has the form and the plan. Supabase decides whether a guide has it. Until it answers (or before it
     is set up) the older request form in the page stays as it was.
     ========================================================= */
  function tripMine(){ try { var m = JSON.parse(localStorage.getItem('gs-trip:' + GS_GUIDE)); if (m && m.until && m.until <= gsToday()) { localStorage.removeItem('gs-trip:' + GS_GUIDE); return null; } return m && m.code ? m : null; } catch (x) { return null; } }
  function tripApi(fn, a){ var A = window.GS_HOST_API; return A && window.fetch ? fetch(A.url + fn, { method: 'POST', headers: { apikey: A.key, 'Content-Type': 'application/json' }, body: JSON.stringify(a) }).then(function(r){ if (!r.ok) throw new Error(r.status); return r.json(); }) : Promise.reject(new Error('offline')); }
  function tripCheck(){
    if (TRIP.asked || !window.GS_HOST_API) return; TRIP.asked = true;
    tripApi('trip_on', { p_guide: GS_GUIDE }).then(function(r){
      TRIP.on = !!(r && r.on); TRIP.off = !TRIP.on; TRIP.free = !!(r && r.open); if (!TRIP.on) { if ($('tcCard')) $('tcCard').hidden = true; } else tripCard();
      var m = tripMine(); if (TRIP.on && m && m.status === 'making') tripApi('trip_get', { p_guide: GS_GUIDE, p_code: m.code }).then(function(g){   // is it ready?
        if (g.status === 'ready') m = { code: m.code, status: 'ready', until: g.until, plan: g.plan, rev: g.rev }; else if (g.status === 'gone') m = null; else return;
        try { if (m) localStorage.setItem('gs-trip:' + GS_GUIDE, JSON.stringify(m)); else localStorage.removeItem('gs-trip:' + GS_GUIDE); } catch (x) {} tripRedraw();
      }).catch(function(){});
      tripRedraw();
    }).catch(function(){});
  }
  function tripRedraw(){ gsSideNav(); if (!GS.topic && (GS.area === 'home' || GS.area === 'explore')) { if (GS.area === 'home') gsRenderHome(); else gsRenderArea(gsArea(GS.area)); } tripCard(); }
  function tripCard(){
    var c = $('tcCard'); if (!c || !TRIP.on) return; var m = tripMine(), d = c.querySelector('.trip-cta');
    c.querySelectorAll('.tc-head,#tcOpen,#tcForm').forEach(function(x){ x.hidden = true; x.style.display = 'none'; });
    if (!d) { d = document.createElement('div'); d.className = 'trip-cta'; c.appendChild(d); }
    d.innerHTML = '<span class="gs-bub gold">' + gi('sparkles', 22) + '</span><div><span class="trip-tag">Trip Concierge</span><b>' + (m ? m.status === 'ready' ? 'Your trip plan is ready' : 'Your request is in' : 'Want a plan made just for you?') + '</b><small>'
      + (m ? m.status === 'ready' ? gsEsc(m.plan && m.plan.title || 'Day by day, made for your group') : 'The real person behind “the Local” checks every plan before you see it, usually within a day.' : 'Free for guests of this home. Tell us about your group and get a day-by-day plan, checked by the real person behind “the Local,” right here in your guide.') + '</small><button type="button" class="tc-open" data-trip-open>' + (m ? m.status === 'ready' ? 'Open my plan' : 'See my request' : 'Plan my trip') + '</button></div>';
  }
  function tripHub(){ var m = TRIP.on && $('tcCard') && !$('tcCard').hidden && tripMine(); return !m ? (TRIP.on && TRIP.free && $('tcCard') && !$('tcCard').hidden ? gsNow('sparkles', 'Trip Concierge', 'Tell us about your group and get a day-by-day plan, free with your stay', '#trip') : '') : m.status === 'ready' ? gsNow('sparkles', 'Trip Concierge: your plan is ready', m.plan && m.plan.title || 'Day by day, made for your group', '#trip/' + m.code) : gsNow('sparkles', 'Trip Concierge: your request is in', 'Your plan will show here, usually within a day', '#trip/' + m.code); }
  function tripOpen(code){
    var go = function(){ TripPlan.open({ guide: GS_GUIDE, esc: gsEsc, gi: gi, api: tripApi, stay: gsStay, today: gsToday, map: gsMapDraw, place: mlPlace, free: function(){ return TRIP.free !== false; }, changed: tripRedraw, track: function(a){ gsTrack(a, { k: 'guide', id: GS_GUIDE }); },
      still: function(){ return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); },
      post: function(b){ return fetch('https://prqwjhvltzlsohkvjqqy.supabase.co/functions/v1/hyper-service', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }).then(function(r){ return r.json(); }); } }, code); };
    if (window.TripPlan) return go();
    loadScript(GS_ENGINE_BASE + 'trip.js' + (window.GS_V || ''), function(ok){ if (ok && window.TripPlan) go(); else gsToastTrip(); });
  }
  function gsToastTrip(){ mlToast('Trip Concierge can\'t open right now. Please check your connection and try again.'); }

  // Re-draw after the Customize panel, hub data, events, plans or forecast change
  function gsRefresh(){
    gsInit(); if (!GS.ready) return; askCheck(); askButton(); tripCheck();
    if (GS.first) { gsRoute(); return; }
    if (GS.topic && !gsAvail(GS.topic)) { location.hash = '#' + gsArea(GS.area).route; return; }
    if (!GS.topic) { if (GS.area === 'home') gsRenderHome(); else gsRenderArea(gsArea(GS.area)); }
    gsSideNav();
  }
  function gsData(){ if (!GS.ready || GS.first) return; document.querySelectorAll('.tw-d .e').forEach(function(e){ var d = WX && WX[[].indexOf.call(e.closest('.tw-fc').children, e.parentNode)]; if (d) e.innerHTML = gi(GS_WX(d.code), 24); }); if (!GS.topic) { if (GS.area === 'home') gsRenderHome(); else gsRenderArea(gsArea(GS.area)); } gsSideNav(); }


  /* =========================================================
     SIGNATURE LOOK (v1.4): painted scene per theme and season, property crest, section dividers,
     and motion tied to the real forecast (snow, rain) and season (fireflies, falling leaves).
     Paid add-on (PRICING.signature, one-time; included in Premier). Seasonal scenes: Live and Premier;
     one-time guides keep the season they were made in (GUIDE_CONFIG.sigSeason).
     All art is drawn here in code: no image files, original artwork, recolors with the theme.
     Scenes are drawn on a wide 800x260 canvas so phones show the middle and computers show it all.
     Static art and moving parts are separate layers so phones don't repaint the painted filters.
     ========================================================= */
  var SG_SEASONS = ['winter','winter','spring','spring','spring','summer','summer','summer','fall','fall','fall','winter'];
  var SG = { cache: {}, preview: SG_PREVIEW_Q };
  function sgOn(){ return !!(state.signature || state.custom || state.plan === 'open'); }
  function sgSeason(){
    if (showCfg && SG_SEASONS.indexOf(SG.preview) !== -1) return SG.preview;   // sample only: the Customize panel's season preview
    if (state.plan === 'kept' || state.plan === 'open') return SG_SEASONS[new Date().getMonth()];
    return SG_SEASONS.indexOf(GUIDE_CONFIG.sigSeason) !== -1 ? GUIDE_CONFIG.sigSeason : SG_SEASONS[new Date().getMonth()];
  }
  /* Your Home look (GD41): engine/look-<id>.js holds one house's scene, colors, crest emblem and divider.
     GUIDE_CONFIG.homeLook names the file. Until it loads, or if it can't, the guide shows its ready-made theme. */
  var HL_Q = GUIDE_CONFIG.sample && new URLSearchParams(GS_LOOKQ).get('look') || '';   // sample only: &own=1&look=<name> shows another home's look for approval
  function hlId(){ return String(HL_Q || GUIDE_CONFIG.homeLook || (GUIDE_CONFIG.sample ? 'runnin-down-a-dream' : '')).replace(/[^a-z0-9-]/g, ''); }
  function hlLook(){ return state.custom && window.HOME_LOOKS && HOME_LOOKS[hlId()] || null; }
  function hlLoad(){
    var id = hlId(); if (!state.custom || !id || SG.asked) return; SG.asked = true;
    var el = document.createElement('script'); el.src = GS_ENGINE_BASE + 'look-' + id + '.js' + (window.GS_V || '');
    el.onload = function(){ var L = window.HOME_LOOKS && HOME_LOOKS[id]; if (!L) return; var c = document.createElement('style'); c.textContent = L.css; document.head.appendChild(c); apply(); hlRedraw(); };
    document.head.appendChild(el);
  }
  // Evening from 20 minutes before sunset until 6:30 in the morning
  function hlEve(){
    if (GS_DEMO.tod) return GS_DEMO.tod === 'eve';
    var n = new Date(), h = n.getHours() + n.getMinutes() / 60, w = WX && WX[0], s = w && w.sunset ? new Date(w.sunset) : null;
    if (h < 6.5) return true;
    return s && !isNaN(s) ? n > new Date(s - 12e5) : h >= [17,17.5,19,19.5,20,20.5,20.5,20,19,18.5,17,16.5][n.getMonth()];
  }
  // Draw the art again in place, fading from the old picture to the new one
  function hlRedraw(){
    if (!sgOn()) return;
    [['#gsHome .sg-art', function(){ return sgScene() + sgFx() + sgChip(); }], ['.sg-band', sgScene]].forEach(function(q){
      var h = document.querySelector(q[0]); if (!h) return;
      var old = document.createElement('div'); old.className = 'sg-old'; h.querySelectorAll(':scope > svg').forEach(function(x){ old.appendChild(x); });
      h.innerHTML = q[1](); h.appendChild(old); setTimeout(function(){ old.remove(); }, 1300);
    });
    var cr = document.querySelector('#gsHome .sg-row > .sg-crest'); if (cr) cr.outerHTML = sgCrest(96);
  }
  setInterval(function(){ if (sgOn() && SG.eve !== undefined && SG.eve !== hlEve()) hlRedraw(); }, 60000);   // an open guide turns to evening at sunset
  function sgR(seed){ var x = seed; return function(){ x = (x * 9301 + 49297) % 233280; return x / 233280; }; }
  function sgRidge(y, amp, seed, w, x0){ var r = sgR(seed), d = 'M' + (x0 || 0) + ' ' + y, x = x0 || 0; w = w || 800; while (x < w) { x += 22 + r() * 34; d += ' L' + x.toFixed(0) + ' ' + (y - r() * amp).toFixed(0); } return d + ' L' + w + ' 300 L' + (x0 || 0) + ' 300Z'; }
  function sgPines(y, n, seed, col, h, w, snow, x0){
    var r = sgR(seed), out = ''; w = w || 800; x0 = x0 || 0;
    for (var i = 0; i < n; i++) { var x = x0 + (i + r() * .8) * (w / n), hh = h * (.6 + r() * .6), b = y + r() * 6;
      out += '<path d="M' + x.toFixed(1) + ' ' + (b - hh).toFixed(1) + 'L' + (x - hh * .32).toFixed(1) + ' ' + b.toFixed(1) + 'L' + (x + hh * .32).toFixed(1) + ' ' + b.toFixed(1) + 'Z" fill="' + col + '"/>';
      if (snow) out += '<path d="M' + x.toFixed(1) + ' ' + (b - hh).toFixed(1) + 'L' + (x - hh * .12).toFixed(1) + ' ' + (b - hh * .62).toFixed(1) + 'L' + (x + hh * .12).toFixed(1) + ' ' + (b - hh * .62).toFixed(1) + 'Z" fill="' + snow + '"/>'; }
    return out;
  }
  function sgBlobs(y, n, seed, cols, rad, w, x0){ var r = sgR(seed), out = ''; w = w || 800; x0 = x0 || 0;
    for (var i = 0; i < n; i++) out += '<circle cx="' + (x0 + r() * w).toFixed(0) + '" cy="' + (y + r() * 16).toFixed(0) + '" r="' + (rad * (.6 + r() * .7)).toFixed(1) + '" fill="' + cols[i % cols.length] + '"/>';
    return out; }
  function sgGrad(id, stops, horiz){ return '<linearGradient id="' + id + '" x1="0" y1="0" x2="' + (horiz ? 1 : 0) + '" y2="' + (horiz ? 0 : 1) + '">' + stops.map(function(c, i){ return '<stop offset="' + (i / (stops.length - 1)).toFixed(2) + '" stop-color="' + c + '"/>'; }).join('') + '</linearGradient>'; }
  var W1 = ' filter="url(#sg-wc)"', W2 = ' filter="url(#sg-wc2)"';
  // Shared season looks for land and trees
  var SG_F = {
    winter:{ sky:['#b9cde0','#e8eef5','#f4f1ea'], far:'#a9bccf', mid:'#7d97ae', tree:'#3f5b6e', leaf:['#6f8798'], ground:'#eef3f7', snow:'#ffffff', water:['#dbe7f1','#a8c0d4'], glint:'#ffffff' },
    spring:{ sky:['#bfe0d6','#f6efe0','#f4dce3'], far:'#a7c7b2', mid:'#7fb27c', tree:'#4f8a52', leaf:['#8cc47a','#a7d38f'], bloom:'#f2a7bd', ground:'#9cc98a', water:['#5aa5a4','#2f6f7e'], glint:'#fff1c8' },
    summer:{ sky:['#9fd0d2','#f3dfc0','#f6c98f'], far:'#8fb3b9', mid:'#4f8a7f', tree:'#2c5a4b', leaf:['#4f8a5a','#3f7a4c'], ground:'#6fa565', water:['#3f8f90','#1f5068'], glint:'#ffe3a3' },
    fall:{ sky:['#c9d8c8','#f5d9b2','#f2b88a'], far:'#b9a38a', mid:'#c46a2f', tree:'#3c5a40', leaf:['#d9802e','#c9472a','#e0a63a'], ground:'#b9a06a', water:['#4c7d82','#24485a'], glint:'#ffd08a' }
  };
  function sgSky(id, F){ return '<defs>' + sgGrad(id + 's', F.sky) + sgGrad(id + 'w', F.water) + '</defs><rect width="800" height="260" fill="url(#' + id + 's)"/>'
    + sgBlobs(40, 7, 17, ['#ffffff'], 60, 800).replace(/<circle /g, '<ellipse ry="14" ').replace(/ r="/g, ' rx="').replace(/fill="#ffffff"/g, 'fill="#ffffff" opacity=".28"' + W1); }
  function sgLake(id, F, y){ return '<rect x="-10" y="' + y + '" width="820" height="' + (270 - y) + '" fill="url(#' + id + 'w)"' + W1 + '/>'; }
  function sgGlints(F, cx, y, n){ var r = sgR(3), m = ''; for (var i = 0; i < n; i++) { var w = 18 + r() * 44; m += '<rect class="sg-shim" style="animation-delay:' + (i * .35).toFixed(2) + 's" x="' + (cx - w / 2 + (r() - .5) * 40).toFixed(0) + '" y="' + (y + i * 8) + '" width="' + w.toFixed(0) + '" height="2" rx="1" fill="' + F.glint + '"/>'; } return m; }

  var SG_SCENES = {
    lakeside: function(S, F, eve){
      var b = sgSky('lk', F) + (eve ? '' : '<circle class="sg-orb" cx="540" cy="126" r="22" fill="#ffd98a" opacity=".85"' + W2 + '/>')
        + '<path d="' + sgRidge(150, 46, 3) + '" fill="' + F.far + '" opacity=".78"' + W1 + '/>'
        + '<path d="' + sgRidge(162, 28, 8) + '" fill="' + F.mid + '" opacity=".85"' + W1 + '/>'
        + '<g' + W2 + '>' + sgPines(176, 46, 5, F.tree, 34, 800, F.snow) + (F.bloom ? sgBlobs(150, 20, 3, [F.bloom], 5) : '') + (S === 'fall' ? sgBlobs(146, 30, 13, F.leaf, 8) : '') + '</g>'
        + sgLake('lk', F, 180)
        + (S === 'winter' ? '<path d="M120 212L220 206M360 236L470 228M560 250L690 244" stroke="#fff" stroke-width="1.5" opacity=".6"/>'
          : '<g' + W2 + '><rect x="250" y="190" width="80" height="5" fill="#6b4a33"/><rect x="258" y="190" width="3" height="18" fill="#5a3d29"/><rect x="320" y="190" width="3" height="18" fill="#5a3d29"/></g>');
      var m = sgGlints(F, 540, 188, 9) + (S === 'winter' ? '' : '<g class="sg-bob"><path d="M372 212Q398 221 428 212Q400 216 372 212Z" fill="#b5532e"/></g><ellipse class="sg-rip" cx="400" cy="216" rx="34" ry="4" fill="none" stroke="#fff" stroke-opacity=".7"/><ellipse class="sg-rip" style="animation-delay:2s" cx="400" cy="216" rx="34" ry="4" fill="none" stroke="#fff" stroke-opacity=".7"/>')
        + '<g class="sg-drift" opacity=".55"><ellipse cx="120" cy="66" rx="50" ry="10" fill="#fff"/><ellipse cx="160" cy="58" rx="32" ry="8" fill="#fff"/></g>';
      return [b, m];
    },
    pine: function(S, F){
      var tones = { winter:['#cfdbe5','#b3c5d4','#93abbf','#6f8aa1','#4a6378'], spring:['#d5e6cf','#b5d3a8','#8fbb83','#6a9c62','#467a45'], summer:['#c9dccc','#9fc3a6','#73a17f','#4c7c5c','#2c5a40'], fall:['#e8d6bd','#d9b48a','#c48a55','#9a5a33','#5e3a24'] }[S];
      var b = sgSky('pn', F);
      tones.forEach(function(c, i){ b += '<path d="' + sgRidge(110 + i * 26, 46 - i * 5, 30 + i * 7) + '" fill="' + c + '"' + W1 + '/>'; if (i === 2) b += '<rect x="0" y="150" width="800" height="22" fill="#fff" opacity=".35" filter="url(#sg-soft)"/>'; });
      b += '<g' + W2 + '>' + sgPines(222, 40, 11, tones[4], 52, 800, F.snow) + sgPines(252, 30, 19, '#20352a', 70, 800, F.snow) + (S === 'fall' ? sgBlobs(206, 26, 7, F.leaf, 9) : '') + '</g>';
      var m = '<g class="sg-drift" opacity=".5"><rect x="0" y="176" width="260" height="10" rx="5" fill="#fff" filter="url(#sg-soft)"/></g>'
        + '<g class="sg-glide"><path d="M0 0q8-7 16 0q8-7 16 0" fill="none" stroke="#2a2a2a" stroke-width="2.2" stroke-linecap="round" transform="translate(470 58)"/></g>';
      return [b, m];
    },
    simple: function(S, F, eve){
      var ink = eve ? '#e9edf7' : '#1c1c1c', ac = eve ? '#8fb0ff' : '#2563eb';
      var motif = { winter:'<path d="M0-12V12M-10.4-6L10.4 6M10.4-6L-10.4 6" stroke="' + ac + '" stroke-width="2" stroke-linecap="round"/>',
        spring:'<g fill="none" stroke="' + ac + '" stroke-width="2"><circle r="3"/><circle cx="0" cy="-8" r="5"/><circle cx="7.6" cy="-2.5" r="5"/><circle cx="4.7" cy="6.5" r="5"/><circle cx="-4.7" cy="6.5" r="5"/><circle cx="-7.6" cy="-2.5" r="5"/></g>',
        summer:'<g stroke="' + ac + '" stroke-width="2" stroke-linecap="round"><path d="M0-15V-10M0 10V15M-15 0H-10M10 0H15M-10.6-10.6l3.5 3.5M7.1 7.1l3.5 3.5M10.6-10.6l-3.5 3.5M-7.1 7.1l-3.5 3.5"/></g>',
        fall:'<path d="M0 12C-10 4-10-8 0-14C10-8 10 4 0 12ZM0 12V-10" fill="none" stroke="' + ac + '" stroke-width="2" stroke-linejoin="round"/>' }[S];
      var b = '<rect width="800" height="260" fill="' + (eve ? '#141c30' : '#ffffff') + '"/>' + (eve ? [[60,40],[128,70],[210,36],[282,88],[404,44],[470,72],[636,52],[700,90],[752,38]].map(function(p){ return '<path d="M' + p[0] + ' ' + (p[1] - 4) + 'v8M' + (p[0] - 4) + ' ' + p[1] + 'h8" stroke="' + ink + '" stroke-width="1.2" opacity=".7"/>'; }).join('') : '')
        + '<path d="M0 182L150 120L230 150L340 80L430 150L500 112L610 168L700 132L800 170" fill="none" stroke="' + ink + '" stroke-width="2.2" stroke-linejoin="round"/>'
        + (S === 'winter' ? '<path d="M318 92L340 80L362 96M484 120L500 112L518 122" fill="none" stroke="' + ink + '" stroke-width="2.2"/>' : '')
        + '<circle cx="560" cy="86" r="26" fill="none" stroke="' + ac + '" stroke-width="2.2"/><g transform="translate(560 86)">' + (eve ? '<path d="M5-14A15 15 0 1 0 14 6A12 12 0 0 1 5-14Z" fill="none" stroke="' + ac + '" stroke-width="2" stroke-linejoin="round"/>' : motif) + '</g>'
        + '<path d="M0 200H800" stroke="' + ink + '" stroke-width="1.6"/>';
      var m = '<path class="sg-shim" d="M330 218H470M370 230H430" stroke="' + ac + '" stroke-width="1.6" stroke-linecap="round"/>'
        + '<g class="sg-bob"><path d="M380 196L420 196L412 204L388 204Z M400 196V176L414 194" fill="none" stroke="' + ink + '" stroke-width="1.8" stroke-linejoin="round"/></g>';
      return [b, m];
    },
    rustic: function(S, F){
      var b = sgSky('ru', F) + '<path d="' + sgRidge(150, 40, 41) + '" fill="' + F.far + '" opacity=".8"' + W1 + '/>'
        + '<path d="M0 205Q200 175 400 190T800 180V270H0Z" fill="' + F.ground + '"' + W1 + '/>'
        + '<g' + W2 + '>' + sgPines(200, 14, 23, F.tree, 70, 300, F.snow) + sgPines(196, 14, 29, F.tree, 70, 300, F.snow, 500) + (S !== 'winter' ? sgBlobs(170, 10, 5, F.leaf, 16, 200, 270) : '') + '</g>'
        // cabin
        + '<g' + W2 + '><rect x="340" y="168" width="120" height="58" fill="#7a4a2a"/>'
        + [0,1,2,3,4].map(function(i){ return '<rect x="336" y="' + (170 + i * 11) + '" width="128" height="8" rx="4" fill="#8f5a34"/>'; }).join('')
        + '<path d="M326 170L400 124L474 170Z" fill="' + (S === 'winter' ? '#ffffff' : '#4a2c1a') + '"/><rect x="430" y="126" width="14" height="30" fill="#5a3d29"/>'
        + '<rect x="388" y="194" width="22" height="32" fill="#3d2416"/></g>'
        + '<rect x="352" y="188" width="20" height="16" fill="#ffcf7a"/><rect x="428" y="188" width="20" height="16" fill="#ffcf7a"/>'
        + '<g' + W2 + '>' + [0,1,2].map(function(r){ return [0,1,2,3].map(function(c){ return c + r > 4 ? '' : '<circle cx="' + (486 + c * 11 + r * 5.5) + '" cy="' + (222 - r * 10) + '" r="5.5" fill="#b07a4a" stroke="#6b4a33" stroke-width="1.5"/>'; }).join(''); }).join('') + '</g>'
        + (S === 'winter' ? '<path d="M0 230Q400 214 800 226V270H0Z" fill="#ffffff"' + W1 + '/>' : '');
      var m = '<g class="sg-smoke"><circle cx="437" cy="112" r="6" fill="#e9e4dc" opacity=".7"/><circle cx="444" cy="96" r="8" fill="#e9e4dc" opacity=".5"/><circle cx="452" cy="76" r="10" fill="#e9e4dc" opacity=".35"/></g>'
        + '<rect class="sg-glow" x="352" y="188" width="20" height="16" fill="#ffe2a0"/><rect class="sg-glow" style="animation-delay:1.3s" x="428" y="188" width="20" height="16" fill="#ffe2a0"/>';
      return [b, m];
    },
    chalet: function(S, F, eve){
      var snowy = S === 'winter', r = sgR(21), stars = '';
      for (var i = 0; i < 80; i++) stars += '<circle' + (i % 5 ? '' : ' class="sg-twinkle" style="animation-delay:' + (r() * 4).toFixed(1) + 's"') + ' cx="' + (r() * 800).toFixed(0) + '" cy="' + (r() * 120).toFixed(0) + '" r="' + (r() * 1.1 + .3).toFixed(2) + '" fill="#fff" opacity="' + (.4 + r() * .5).toFixed(2) + '"/>';
      var b = '<defs>' + sgGrad('chs', eve ? ['#0a1420','#1c3550','#3b6a8c'] : snowy ? ['#7fb0dc','#bcd8ee','#eaf2f8'] : ['#6faee2','#b4d6ef','#eaf3f5']) + '<radialGradient id="chm"><stop offset="0" stop-color="#fff8e0"/><stop offset="1" stop-color="#fff8e0" stop-opacity="0"/></radialGradient></defs>'
        + '<rect width="800" height="260" fill="url(#chs)"/>' + (eve ? '<circle cx="560" cy="64" r="40" fill="url(#chm)" opacity=".6"/><circle cx="560" cy="64" r="15" fill="#fbf3dc"' + W2 + '/>' : '<g fill="#fff"' + W1 + '><ellipse cx="610" cy="58" rx="80" ry="13" opacity=".8"/><ellipse cx="180" cy="46" rx="60" ry="9" opacity=".6"/></g>')
        + '<path d="M0 190L120 120L200 150L300 92L400 60L480 132L560 98L660 150L740 116L800 150V300H0Z" fill="' + (snowy ? (eve ? '#cfe0ee' : '#e6eff7') : eve ? '#5c7d99' : '#8ba6bb') + '"' + W1 + '/>'
        + '<path d="M300 92L330 120L318 128L360 118L400 60L430 100L418 108L480 132" fill="none" stroke="#eef4f9" stroke-width="' + (snowy ? 0 : 6) + '"' + W2 + '/>'
        + '<path d="' + sgRidge(206, 22, 31) + '" fill="' + (snowy ? '#eaf2f8' : eve ? '#2b4a3e' : F.mid) + '"' + W1 + '/>'
        + '<g' + W2 + '>' + sgPines(214, 40, 9, eve ? '#14293b' : F.tree, 48, 800, snowy ? '#f4f8fb' : null) + '</g>'
        + '<g' + W2 + '><path d="M362 228L400 200L438 228Z" fill="' + (snowy ? '#eef4f9' : eve ? '#5a3d29' : '#8a4a32') + '"/><rect x="368" y="226" width="64" height="32" fill="' + (eve ? '#3b2a20' : '#7a5238') + '"/><rect x="394" y="238" width="11" height="20" fill="#22160f"/></g>'
        + '<rect x="374" y="232" width="10" height="10" fill="' + (eve ? '#ffd38a' : '#5b7385') + '"/><rect x="416" y="232" width="10" height="10" fill="' + (eve ? '#ffd38a' : '#5b7385') + '"/>'
        + '<path d="M-10 250H810V270H-10Z" fill="' + (snowy ? '#f4f8fb' : eve ? '#1f3a30' : F.ground) + '"' + W1 + '/>';
      var m = stars.replace(/<circle cx[^>]*\/>/g, '') + '<circle class="sg-glow" cx="379" cy="237" r="16" fill="#ffcf7a" opacity=".35" filter="url(#sg-soft)"/><circle class="sg-glow" style="animation-delay:1.2s" cx="421" cy="237" r="16" fill="#ffcf7a" opacity=".35" filter="url(#sg-soft)"/>';
      b = b.replace('<rect width="800" height="260" fill="url(#chs)"/>', '<rect width="800" height="260" fill="url(#chs)"/>' + stars.replace(/<circle class="sg-twinkle"[^>]*\/>/g, ''));
      if (!eve) { b = b.replace(/<circle cx="[\d]+" cy="[\d]+" r="[\d.]+" fill="#fff" opacity="[\d.]+"\/>/g, ''); m = '<g class="sg-smoke"><circle cx="424" cy="196" r="4" fill="#fff" opacity=".7"/><circle cx="428" cy="184" r="5.5" fill="#fff" opacity=".5"/><circle cx="433" cy="170" r="7" fill="#fff" opacity=".35"/></g><g class="sg-drift" opacity=".6"><ellipse cx="120" cy="40" rx="44" ry="8" fill="#fff"/></g>'; }
      return [b, m];
    },
    groove: function(S, F, eve){
      var C = { summer:['#fde6bf','#f7cf8a','#ffd166','#e9762b','#e9a924','#d9601f','#a8431a','#7a3410'],
        fall:['#f6dcb4','#eec48a','#f2b04a','#c96a24','#c9852b','#a8431a','#7a3410','#4f2410'],
        winter:['#e3efe9','#c9e2dc','#ffd166','#e9a924','#7fb6b0','#3f8f8a','#e9a924','#7a3410'],
        spring:['#fde8e4','#f7cdc6','#ffd166','#f28c6b','#f2a7bd','#e9a924','#8cc47a','#4f8a52'] }[S];
      if (eve) C = { summer:['#2b1c4d','#3a2563','#ffb35c','#e0507a','#8a3a7c','#6a2d70','#472158','#2a143c'], fall:['#2e1a35','#432545','#ffab55','#c9502f','#8a3d3a','#6b2c34','#4a1f2a','#2c121c'], winter:['#152544','#1f365c','#ffd591','#e08a6a','#2f6278','#264c66','#1b3850','#10243a'], spring:['#33224f','#472f68','#ffc07a','#ea6f8f','#7d4a86','#5c4a7c','#3c4a68','#26324c'] }[S];
      var stars = ''; if (eve) for (var q = 0, sr = sgR(33); q < 46; q++) stars += '<circle cx="' + (sr() * 800).toFixed(0) + '" cy="' + (sr() * 130).toFixed(0) + '" r="' + (.8 + sr() * 1.2).toFixed(1) + '" fill="#ffe9c4" opacity="' + (.5 + sr() * .5).toFixed(2) + '"/>';
      var rays = ''; for (var i = 0; i < 28; i++) { var a = i * (360 / 28) * Math.PI / 180, a2 = (i + .5) * (360 / 28) * Math.PI / 180;
        rays += '<path d="M400 168L' + (400 + Math.cos(a) * 600).toFixed(0) + ' ' + (168 + Math.sin(a) * 600).toFixed(0) + 'L' + (400 + Math.cos(a2) * 600).toFixed(0) + ' ' + (168 + Math.sin(a2) * 600).toFixed(0) + 'Z" fill="' + C[1] + '" opacity=".6"/>'; }
      var b = '<rect width="800" height="260" fill="' + C[0] + '"/>';
      var sun = '<defs><clipPath id="sgsun"><circle cx="400" cy="150" r="64"/></clipPath>' + sgGrad('sgsg', [C[2], C[3]]) + '</defs><g clip-path="url(#sgsun)"' + W2 + '><rect x="330" y="80" width="140" height="140" fill="url(#sgsg)"/>';
      for (var k = 0; k < 5; k++) sun += '<rect x="330" y="' + (160 + k * 11) + '" width="140" height="' + (3 + k * 1.4).toFixed(1) + '" fill="' + C[0] + '"/>';
      sun += '</g>';
      var m = '<g class="sg-spin" style="transform-origin:400px 168px">' + rays + '</g>' + stars + sun;
      [4,5,6,7].forEach(function(ci, k){ var y = 184 + k * 20, d = 'M-40 ' + y; for (var x = -40; x <= 860; x += 60) d += ' q30 ' + (k % 2 ? -14 : 14) + ' 60 0';
        m += '<g class="sg-sway" style="animation-delay:' + (k * .6) + 's;animation-duration:' + (5 + k) + 's"><path d="' + d + ' L860 300 L-40 300Z" fill="' + C[ci] + '"/></g>'; });
      return [b, m];
    },
    modern: function(S, F, eve){
      var ac = { winter:'#3b5bdb', spring:'#2f9e44', summer:'#e03131', fall:'#e8590c' }[S];
      var b = '<rect width="800" height="260" fill="' + (eve ? '#10162b' : '#ffffff') + '"/>' + (eve ? [[70,60],[200,44],[250,96],[380,40],[440,70],[660,48],[720,100],[760,62]].map(function(p){ return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="2" fill="#fff" opacity=".8"/>'; }).join('') : '')
        + '<path d="M180 200L300 70L420 200Z" fill="' + (eve ? '#33406b' : '#0d0d0d') + '"/><path d="M340 200L470 100L600 200Z" fill="#3b5bdb"/><path d="M520 200L610 130L700 200Z" fill="' + (eve ? '#26305a' : '#0d0d0d') + '" opacity=".9"/>'
        + (S === 'winter' ? '<path d="M300 70L334 107L266 107Z" fill="#fff"/><path d="M470 100L504 126L436 126Z" fill="#fff"/>' : '')
        + '<rect x="0" y="200" width="800" height="60" fill="' + (eve ? '#070a16' : '#0d0d0d') + '"/>' + [0,1,2,3].map(function(i){ return '<rect x="' + (220 + i * 40) + '" y="' + (214 + i * 10) + '" width="' + (360 - i * 80) + '" height="3" fill="#fff" opacity=".7"/>'; }).join('')
        + '<rect x="120" y="40" width="10" height="160" fill="' + ac + '"/>';
      var m = '<g class="sg-float"><circle cx="560" cy="72" r="34" fill="' + (eve ? '#f4efe0' : ac) + '"/></g><g class="sg-spin" style="transform-origin:560px 72px"><circle cx="560" cy="72" r="48" fill="none" stroke="' + (eve ? '#f4efe0' : '#0d0d0d') + '" stroke-width="2" stroke-dasharray="4 10"/></g>';
      return [b, m];
    },
    contemporary: function(S, F, eve){
      var C = { winter:['#f3efe9','#c9d3d6','#8fa3a8','#9c6b4a'], spring:['#faf3ec','#c7d8c2','#7f9d84','#c98b6a'], summer:['#faf1e6','#b9cfb6','#5a7865','#9c6b4a'], fall:['#f8ede2','#e2c4a3','#b47a52','#7a4a32'] }[S], arch = '#e8c9a8', orb = C[3];
      if (eve) { C = { winter:['#272b3d','#4a5670','#33405a','#c98a52'], spring:['#322b40','#5a5a70','#3f4a5c','#d08a62'], summer:['#2e2a40','#4a5566','#33434f','#cc8450'], fall:['#33262f','#6b4a48','#4a3238','#cc7a42'] }[S]; arch = '#ffd08a'; orb = '#f5ead2'; }
      var b = '<rect width="800" height="260" fill="' + C[0] + '"/>'
        + '<g transform="translate(400 210)">' + [96,72,48].map(function(r, i){ return '<path d="M-' + r + ' 0A' + r + ' ' + r + ' 0 0 1 ' + r + ' 0Z" fill="' + [C[3],arch,C[3]][i] + '" opacity="' + [1,.9,.75][i] + '"/>'; }).join('') + '</g>'
        + '<path d="M-20 214Q140 150 300 206T620 196T820 200V270H-20Z" fill="' + C[1] + '"' + W2 + '/>'
        + '<path d="M-20 236Q200 196 420 228T820 222V270H-20Z" fill="' + C[2] + '"' + W2 + '/>'
        + '<g fill="none" stroke="' + C[2] + '" stroke-width="2"><path d="M140 140V206M140 160q-12-6-16-18M140 172q12-6 16-18"/><path d="M660 150V200M660 168q-10-5-14-15M660 180q10-5 14-15"/></g>';
      var m = '<g class="sg-float"><circle cx="540" cy="80" r="18" fill="' + orb + '" opacity=".9"/></g><g class="sg-float" style="animation-delay:-3s"><ellipse cx="250" cy="70" rx="40" ry="10" fill="#fff" opacity="' + (eve ? .12 : .7) + '"/></g>';
      if (eve) for (var i = 0, sr = sgR(12); i < 30; i++) b += '<circle cx="' + (sr() * 800).toFixed(0) + '" cy="' + (sr() * 120).toFixed(0) + '" r="' + (.7 + sr()).toFixed(1) + '" fill="#f5ead2" opacity=".7"/>';
      return [b, m];
    },
    maryland: function(S, F){
      var b = sgSky('md', F) + '<path d="' + sgRidge(150, 30, 51) + '" fill="' + F.far + '" opacity=".8"' + W1 + '/>'
        + '<g' + W2 + '>' + sgPines(168, 40, 53, F.tree, 26, 800, F.snow) + '</g>' + sgLake('md', F, 170)
        + '<g' + W2 + ' transform="translate(100 0)"><rect x="150" y="96" width="4" height="120" fill="#5a3d29"/><rect x="120" y="206" width="90" height="6" fill="#6b4a33"/></g>';
      if (S === 'winter') b += '<path d="M-10 236Q400 220 810 232V270H-10Z" fill="#fff"' + W1 + '/>';
      // Maryland-style pennant: gold/black quarters and red/white quarters
      var flag = '<g transform="translate(100 0)"><g class="sg-flag" style="transform-origin:254px 100px"><rect x="154" y="98" width="40" height="26" fill="#1a1a1a"/>'
        + [0,1,2].map(function(i){ return '<rect x="' + (156 + i * 6) + '" y="98" width="3" height="13" fill="#e8a820"/>'; }).join('')
        + '<rect x="174" y="98" width="20" height="13" fill="#cf0a2c"/><rect x="182" y="98" width="4" height="13" fill="#fff"/><rect x="174" y="103" width="20" height="3" fill="#fff"/>'
        + '<rect x="154" y="111" width="20" height="13" fill="#cf0a2c"/><rect x="162" y="111" width="4" height="13" fill="#fff"/><rect x="154" y="116" width="20" height="3" fill="#fff"/>'
        + [0,1,2].map(function(i){ return '<rect x="' + (176 + i * 6) + '" y="111" width="3" height="13" fill="#e8a820"/>'; }).join('') + '</g></g>';
      var boat = '<g class="sg-bob"><path d="M440 212L520 212L506 226L452 226Z" fill="#fafaf8"/><rect x="478" y="130" width="3" height="82" fill="#5a3d29"/>'
        + '<path d="M482 134L482 206L530 206Z" fill="#1a1a1a"/><path d="M482 150L482 206L512 206Z" fill="#e8a820" opacity=".9"/><path d="M476 140L476 206L442 206Z" fill="#cf0a2c"/></g>';
      var flowers = '';
      if (S !== 'winter') { var r = sgR(61); for (var i = 0; i < 15; i++) { var x = 20 + i * 54 + r() * 20, y = 232 + r() * 14;
        flowers += '<g class="sg-sway" style="animation-delay:' + (r() * 3).toFixed(1) + 's"><path d="M' + x.toFixed(0) + ' 262V' + y.toFixed(0) + '" stroke="#3f7a3a" stroke-width="2"/>'
          + [0,1,2,3,4,5,6,7].map(function(p){ var a = p * Math.PI / 4; return '<ellipse cx="' + (x + Math.cos(a) * 10).toFixed(1) + '" cy="' + (y + Math.sin(a) * 10).toFixed(1) + '" rx="7" ry="3.3" transform="rotate(' + (p * 45) + ' ' + (x + Math.cos(a) * 10).toFixed(1) + ' ' + (y + Math.sin(a) * 10).toFixed(1) + ')" fill="' + (S === 'fall' ? '#d99a1e' : '#e8a820') + '"/>'; }).join('')
          + '<circle cx="' + x.toFixed(0) + '" cy="' + y.toFixed(0) + '" r="5" fill="#3b2414"/></g>'; } }
      return [b, sgGlints(F, 600, 186, 7) + flag + boat + flowers];
    },
    coastal: function(S, F){
      var b = sgSky('co', F) + '<path d="M0 170Q200 160 400 166T800 164V200H0Z" fill="' + F.far + '" opacity=".6"' + W1 + '/>' + sgLake('co', F, 172)
        + '<path d="M-10 236Q160 222 330 236T810 232V270H-10Z" fill="' + (S === 'winter' ? '#f4f1ea' : '#e9d9b6') + '"' + W1 + '/>'
        + '<g' + W2 + '>' + [0,1,2,3,4].map(function(i){ return '<rect x="' + (90 + i * 26) + '" y="' + (196 + (i % 2) * 6) + '" width="9" height="44" rx="3" fill="#6b4a33"/>'; }).join('') + '<rect x="80" y="196" width="130" height="6" fill="#8a6a4a"/></g>';
      var boat = function(x, s, c, d){ return '<g class="sg-bob" style="animation-delay:' + d + 's"><g transform="translate(' + x + ' 206) scale(' + s + ')"><path d="M-30 0L30 0L22 10L-22 10Z" fill="#fff"/><rect x="-1.5" y="-62" width="3" height="62" fill="#5a3d29"/><path d="M2-58L2-4L32-4Z" fill="' + c + '"/><path d="M-3-50L-3-4L-26-4Z" fill="#fff"/></g></g>'; };
      var grass = ''; if (S !== 'winter') { var r = sgR(71); for (var i = 0; i < 26; i++) { var x = 560 + i * 9 + r() * 6; grass += '<path class="sg-sway" style="animation-delay:' + (r() * 3).toFixed(1) + 's" d="M' + x.toFixed(0) + ' 248q' + (r() * 10 - 5).toFixed(0) + ' -18 ' + (r() * 14 - 7).toFixed(0) + ' -34" fill="none" stroke="' + (S === 'fall' ? '#b8913f' : '#7c9a4a') + '" stroke-width="2"/>'; } }
      var m = sgGlints(F, 420, 182, 6) + boat(380, 1, '#2290b0', 0) + boat(560, .7, '#e0a030', 1.4)
        + '<g class="sg-glide"><path d="M0 0q7-6 14 0q7-6 14 0" fill="none" stroke="#33414a" stroke-width="2" stroke-linecap="round" transform="translate(300 70)"/></g>'
        + '<g class="sg-bob" style="animation-delay:.7s"><path d="M700 214L708 190L716 214Z" fill="#cf3b2c"/><rect x="702" y="200" width="12" height="4" fill="#fff"/></g>' + grass;
      return [b, m];
    },
    woodland: function(S, F, eve){
      var winter = S === 'winter';
      var b = sgSky('wd', F) + '<path d="' + sgRidge(140, 34, 81) + '" fill="' + F.far + '" opacity=".75"' + W1 + '/>'
        + '<g' + W2 + '>' + sgPines(176, 18, 83, F.tree, 70, 300, F.snow) + sgBlobs(150, 14, 85, F.leaf, 20, 260, 10) + '</g>'
        + sgLake('wd', F, 186).replace('x="-10"', 'x="545"').replace('width="820"', 'width="275"')
        + '<path d="M-10 200Q180 186 380 198T560 196Q580 230 540 270H-10Z" fill="' + F.ground + '"' + W1 + '/>'
        + '<g' + W2 + '>' + sgBlobs(206, 12, 87, winter ? ['#e9f0f5','#d5e0e8'] : [F.leaf[0], F.tree], 12, 130, 20) + '</g>'
        // tree stump for the squirrel
        + '<g' + W2 + '><rect x="498" y="206" width="34" height="30" rx="4" fill="#8a5a34"/><ellipse cx="515" cy="206" rx="17" ry="5" fill="#c99a6a"/></g>';
      // bear cub peeking from the bushes (away for the winter)
      var bear = winter ? '' : '<g class="sg-peek"><g transform="translate(222 198)"><circle cx="-13" cy="-15" r="7" fill="#2a2420"/><circle cx="13" cy="-15" r="7" fill="#2a2420"/><circle cx="-13" cy="-15" r="3.4" fill="#6b5a4a"/><circle cx="13" cy="-15" r="3.4" fill="#6b5a4a"/>'
        + '<ellipse cx="0" cy="0" rx="20" ry="18" fill="#2a2420"/><ellipse cx="0" cy="7" rx="9" ry="7" fill="#c9a27a"/><ellipse cx="0" cy="3.6" rx="3.4" ry="2.4" fill="#1a1410"/><circle cx="-7.5" cy="-4" r="2.3" fill="#fff"/><circle cx="7.5" cy="-4" r="2.3" fill="#fff"/><circle cx="-7.2" cy="-4" r="1.3" fill="#111"/><circle cx="7.8" cy="-4" r="1.3" fill="#111"/></g></g>'
        + '<g' + W2 + '>' + sgBlobs(208, 7, 89, [F.leaf[0], F.tree], 14, 70, 186) + '</g>';
      // deer (facing left)
      var deer = '<g transform="translate(300 236)"><g fill="#a8693a"><rect x="-22" y="-30" width="5" height="30" rx="2"/><rect x="-12" y="-30" width="5" height="30" rx="2"/><rect x="12" y="-30" width="5" height="30" rx="2"/><rect x="22" y="-30" width="5" height="30" rx="2"/>'
        + '<ellipse cx="2" cy="-40" rx="28" ry="15"/><path d="M-18-48Q-24-58-24-64L-12-62Q-10-54-8-46Z"/></g>'
        + '<g class="sg-ear"><ellipse cx="-15" cy="-77" rx="5" ry="10" transform="rotate(40 -15 -77)" fill="#a8693a"/><ellipse cx="-15" cy="-77" rx="2.4" ry="6.5" transform="rotate(40 -15 -77)" fill="#e8c9a8"/></g><ellipse cx="-35" cy="-79" rx="5" ry="10" transform="rotate(-40 -35 -79)" fill="#94592f"/>'
        + '<circle cx="-25" cy="-68" r="11.5" fill="#a8693a"/><ellipse cx="-34" cy="-63" rx="7" ry="5.4" fill="#d9b48a"/><ellipse cx="-39" cy="-64" rx="2.6" ry="2" fill="#2a1a10"/><circle cx="-25" cy="-70" r="2.6" fill="#111"/><circle cx="-24.2" cy="-70.9" r=".9" fill="#fff"/>'
        + '<ellipse cx="32" cy="-48" rx="5" ry="6" fill="#fff"/>' + (S === 'spring' || S === 'summer' ? '<g fill="#fff" opacity=".85"><circle cx="0" cy="-46" r="2"/><circle cx="10" cy="-44" r="2"/><circle cx="-8" cy="-42" r="1.8"/><circle cx="16" cy="-48" r="1.8"/></g>' : '') + '<ellipse cx="2" cy="-30" rx="24" ry="5" fill="#d9b48a" opacity=".6"/></g>';
      // turkey
      var turkey = '<g transform="translate(380 238)"><g' + W2 + '>' + ['#6b3a1e','#8a5a2a','#b07a3a','#6b3a1e','#8a5a2a'].map(function(c, i){ return '<ellipse cx="' + (8 + (i - 2) * 9) + '" cy="-40" rx="9" ry="26" transform="rotate(' + ((i - 2) * 22) + ' 8 -24)" fill="' + c + '"/>'; }).join('') + '</g>'
        + '<g fill="#c99a3a"><rect x="-6" y="-14" width="3" height="14"/><rect x="5" y="-14" width="3" height="14"/></g><ellipse cx="0" cy="-24" rx="17" ry="14" fill="#4a2a18"/><path d="M-12-30Q-20-44-16-54" stroke="#4a2a18" stroke-width="6" fill="none" stroke-linecap="round"/>'
        + '<circle cx="-16" cy="-56" r="6" fill="#7aa6c9"/><circle cx="-17.5" cy="-57.5" r="1.4" fill="#111"/><path d="M-22-56L-27-54L-22-52Z" fill="#e0a63a"/><path d="M-21-52q-2 6 1 9" stroke="#d64535" stroke-width="3" fill="none" stroke-linecap="round"/></g>';
      // fox sitting
      var fox = '<g transform="translate(450 238)"><g class="sg-tail" style="transform-origin:12px -6px"><path d="M10-4Q44-2 40-30Q36-12 14-12Z" fill="#d9692a"/><path d="M40-30Q44-20 36-14Q38-24 40-30Z" fill="#fff"/></g>'
        + '<path d="M-16 0Q-18-30 0-40Q18-30 16 0Z" fill="#d9692a"/><path d="M-7 0Q-8-22 0-30Q8-22 7 0Z" fill="#fff"/>'
        + '<path d="M-14-46L-12-62L-4-50Z" fill="#d9692a"/><path d="M14-46L12-62L4-50Z" fill="#d9692a"/><path d="M-11-49L-11-58L-6-51Z" fill="#3a2418"/><path d="M11-49L11-58L6-51Z" fill="#3a2418"/>'
        + '<path d="M-15-44Q0-56 15-44Q12-30 0-26Q-12-30-15-44Z" fill="#d9692a"/><path d="M-12-38Q0-32 12-38Q8-28 0-26Q-8-28-12-38Z" fill="#fff"/><circle cx="0" cy="-28" r="2.2" fill="#1a1410"/><circle cx="-6" cy="-42" r="1.9" fill="#111"/><circle cx="6" cy="-42" r="1.9" fill="#111"/>'
        + '<g fill="#3a2418"><ellipse cx="-7" cy="0" rx="4" ry="2.4"/><ellipse cx="7" cy="0" rx="4" ry="2.4"/></g></g>';
      // squirrel on the stump
      var squirrel = '<g transform="translate(516 204)"><g class="sg-tail" style="transform-origin:8px -6px;animation-duration:1.8s"><path d="M8-4Q30-4 26-26Q22-40 10-34Q20-28 16-18Q12-10 6-10Z" fill="#8a6a4a"/></g>'
        + '<ellipse cx="0" cy="-10" rx="8" ry="10" fill="#9a7654"/><ellipse cx="-1" cy="-7" rx="4" ry="6" fill="#e9d5b5"/><circle cx="-4" cy="-22" r="6.5" fill="#9a7654"/><path d="M-6-27L-5-33L-2-28Z" fill="#9a7654"/><circle cx="-6.5" cy="-23" r="1.4" fill="#111"/>'
        + '<circle cx="-7" cy="-12" r="3.2" fill="#7a4a2a"/><path d="M-9-15h4" stroke="#5a3a22" stroke-width="1.4"/></g>';
      // trout jumping in the lake (lake frozen in winter)
      var fish = winter ? '<path d="M560 214L700 208M580 236L760 230" stroke="#fff" stroke-width="1.5" opacity=".7"/>'
        : '<g class="sg-jump"><g transform="translate(588 212) rotate(-28)"><path d="M-20 0Q-6-10 12-4L22-12L20 0L22 12L12 4Q-6 10-20 0Z" fill="#7f9a6a"/><path d="M-16 1Q-2 6 12 3" stroke="#e58a8a" stroke-width="2.4" fill="none"/><g fill="#3a4a2a"><circle cx="-6" cy="-3" r="1"/><circle cx="0" cy="-4" r="1"/><circle cx="5" cy="-2" r="1"/></g><circle cx="-14" cy="-1" r="1.4" fill="#111"/></g></g>'
          + '<ellipse class="sg-rip" cx="588" cy="226" rx="26" ry="3.5" fill="none" stroke="#fff" stroke-opacity=".75"/>';
      var snowLine = winter ? '<path d="M-10 238Q300 226 545 236V270H-10Z" fill="#fff" opacity=".9"/>' : '';
      return [b, bear + snowLine + deer + turkey + fox + squirrel + sgGlints(F, 690, 196, 4) + fish];
    }
  };

  /* Crest: the property's name around a badge with the theme's emblem; colors come from the theme. */
  var SG_EMBLEM = {
    lakeside:'<path d="M-15 6L-6-8L0 0L6-11L15 6Z" class="sg-c-ac"/><path d="M-18 9q4.5-3 9 0t9 0t9 0t9 0" class="sg-c-ln"/><path d="M-14 15q4.5-3 9 0t9 0t9 0" class="sg-c-ln" opacity=".6"/>',
    pine:'<path d="M0-18L-11 0H-5L-13 12H13L5 0H11Z" class="sg-c-ac"/><rect x="-2" y="12" width="4" height="6" class="sg-c-ink"/>',
    simple:'<circle cx="7" cy="-7" r="5" class="sg-c-ln"/><path d="M-16 10L-5-6L3 4L8-2L16 10Z" class="sg-c-ln"/>',
    rustic:'<path d="M-14 0L0-13L14 0Z" class="sg-c-ac"/><rect x="-10" y="0" width="20" height="13" class="sg-c-ink"/><rect x="-3" y="5" width="6" height="8" class="sg-c-bgf"/><rect x="6" y="-12" width="4" height="8" class="sg-c-ink"/>',
    chalet:'<g class="sg-c-ln2"><path d="M0-16V16M-13.9-8L13.9 8M13.9-8L-13.9 8"/><path d="M-4-12.5L0-9L4-12.5M-4 12.5L0 9L4 12.5"/></g>',
    groove:'<circle r="13" class="sg-c-gold"/><rect x="-13" y="2" width="26" height="2.4" class="sg-c-bgf"/><rect x="-13" y="7" width="26" height="3" class="sg-c-bgf"/>',
    modern:'<circle cx="6" cy="-6" r="7" class="sg-c-ac"/><path d="M-15 12L-3-10L9 12Z" class="sg-c-ink"/>',
    contemporary:'<path d="M-14 12A14 14 0 0 1 14 12Z" class="sg-c-ac"/><path d="M-8 12A8 8 0 0 1 8 12Z" class="sg-c-gold"/><circle cx="0" cy="-10" r="3.5" class="sg-c-ink"/>',
    maryland:'<g>' + [0,1,2,3,4,5,6,7].map(function(p){ return '<ellipse cx="0" cy="-9" rx="3.4" ry="6.5" transform="rotate(' + (p * 45) + ')" class="sg-c-gold"/>'; }).join('') + '<circle r="4.6" class="sg-c-ink"/></g>',
    coastal:'<path d="M-14 8L14 8L10 13L-10 13Z" class="sg-c-ink"/><path d="M1-16L1 6L15 6Z" class="sg-c-ac"/><path d="M-2-11L-2 6L-13 6Z" class="sg-c-gold"/>',
    woodland:'<path d="M-15-14L-6-4L0-8L6-4L15-14L12 4Q6 14 0 15Q-6 14-12 4Z" class="sg-c-ac"/><path d="M-6 6Q0 10 6 6Q3 13 0 14Q-3 13-6 6Z" class="sg-c-bgf"/><circle cx="-5.5" cy="-1" r="1.8" class="sg-c-ink"/><circle cx="5.5" cy="-1" r="1.8" class="sg-c-ink"/><circle cx="0" cy="12" r="1.8" class="sg-c-ink"/>'
  };
  function sgCrest(size){
    var name = String(GS && GS.name || document.title.split(/\s[–-]\s/)[0] || 'Our place').toUpperCase().replace(/'/g, '’');
    var cr = GUIDE_CONFIG.crest || {}, low = ((cr.est ? 'EST. ' + cr.est + ' · ' : '') + (cr.place || 'Deep Creek Lake')).toUpperCase();
    var fs = Math.max(5.4, Math.min(8.4, 132 / (name.length * .74))), fs2 = Math.max(5, Math.min(7, 140 / (low.length * .72)));
    var id = 'sgc' + (++SG.n || (SG.n = 1));
    return '<svg class="sg-crest" viewBox="0 0 120 120" width="' + size + '" height="' + size + '" role="img" aria-label="' + _hesc(name) + '"><defs><path id="' + id + 't" d="M60 60m-41 0a41 41 0 1 1 82 0"/><path id="' + id + 'b" d="M60 60m-47 0a47 47 0 0 0 94 0"/></defs>'
      + '<circle cx="60" cy="60" r="57" class="sg-c-bgf"/><circle cx="60" cy="60" r="53" class="sg-c-ring" stroke-width="2"/><circle cx="60" cy="60" r="31" class="sg-c-ring" stroke-width="1.2" opacity=".7"/>'
      + '<text class="sg-c-txt" font-size="' + fs.toFixed(1) + '" font-weight="700" letter-spacing=".9"><textPath href="#' + id + 't" startOffset="50%" text-anchor="middle">' + _hesc(name) + '</textPath></text>'
      + '<text class="sg-c-txt2" font-size="' + fs2.toFixed(1) + '" font-weight="700" letter-spacing="1.2"><textPath href="#' + id + 'b" startOffset="50%" text-anchor="middle">' + _hesc(low) + '</textPath></text>'
      + '<g transform="translate(60 60)">' + (hlLook() ? hlLook().emblem : SG_EMBLEM[state.theme] || SG_EMBLEM.lakeside) + '</g><circle cx="19" cy="60" r="1.8" class="sg-c-dot"/><circle cx="101" cy="60" r="1.8" class="sg-c-dot"/></svg>';
  }
  /* Small decoration placed before section headings */
  function sgDivider(){
    var t = state.theme;
    var d = { lakeside:'<path d="M0 16q20-8 40 0t40 0t40 0M210 16q20-8 40 0t40 0t40 0" class="sg-d-ln"/><g transform="translate(165 13)"><path d="M-16 4Q-6-2 4 2Q10-6 15-3Q11 0 8 3Q-2 8-16 4Z" class="sg-d-ink"/></g>',
      pine: sgPines(24, 22, 4, 'currentColor', 18, 330), simple:'<path d="M0 14H140M190 14H330" class="sg-d-ln"/><circle cx="165" cy="14" r="5" class="sg-d-ln"/>',
      rustic:'<path d="M0 14H130M200 14H330" class="sg-d-ln" stroke-dasharray="10 5"/><g transform="translate(165 14)"><circle r="7" class="sg-d-ac"/><circle r="4" class="sg-d-ln"/></g>',
      chalet: sgPines(24, 22, 4, 'currentColor', 18, 330), groove:'<path d="M0 8q27.5-8 55 0t55 0t55 0t55 0t55 0t55 0" class="sg-d-g"/><path d="M0 15q27.5-8 55 0t55 0t55 0t55 0t55 0t55 0" class="sg-d-a"/><path d="M0 22q27.5-8 55 0t55 0t55 0t55 0t55 0t55 0" class="sg-d-i"/>',
      modern:'<rect x="0" y="12" width="150" height="3" class="sg-d-ink"/><circle cx="165" cy="13.5" r="6" class="sg-d-ac"/><rect x="180" y="12" width="150" height="3" class="sg-d-ink"/>',
      contemporary:'<path d="M0 18Q80 4 165 14T330 12" class="sg-d-ln"/><path d="M150 22A15 15 0 0 1 180 22Z" class="sg-d-ac"/>',
      maryland:'<path d="M0 14H140M190 14H330" class="sg-d-ln"/><g transform="translate(165 14)">' + [0,1,2,3,4,5,6,7].map(function(p){ return '<ellipse cx="0" cy="-6" rx="2.4" ry="4.4" transform="rotate(' + (p * 45) + ')" class="sg-d-g"/>'; }).join('') + '<circle r="3" class="sg-d-ink"/></g>',
      coastal:'<path d="M0 16q15-7 30 0t30 0t30 0t30 0t30 0M200 16q15-7 30 0t30 0t30 0t30 0" class="sg-d-ln"/><g transform="translate(165 14)"><path d="M-10 4L10 4L7 8L-7 8Z" class="sg-d-ink"/><path d="M1-10L1 3L9 3Z" class="sg-d-ac"/></g>',
      woodland:'<path d="M0 16q20-6 40 0t40 0t40 0M210 16q20-6 40 0t40 0t40 0" class="sg-d-ln"/><g class="sg-d-ac" transform="translate(150 6)"><ellipse cx="0" cy="8" rx="3" ry="4.2"/><ellipse cx="5.4" cy="3" rx="2.4" ry="3.2"/><ellipse cx="11" cy="3" rx="2.4" ry="3.2"/><ellipse cx="16" cy="8" rx="3" ry="4.2"/><ellipse cx="8" cy="12" rx="5.4" ry="4.6"/></g><g class="sg-d-ac" opacity=".6" transform="translate(176 12) scale(.7)"><ellipse cx="0" cy="8" rx="3" ry="4.2"/><ellipse cx="5.4" cy="3" rx="2.4" ry="3.2"/><ellipse cx="11" cy="3" rx="2.4" ry="3.2"/><ellipse cx="16" cy="8" rx="3" ry="4.2"/><ellipse cx="8" cy="12" rx="5.4" ry="4.6"/></g>' }[t] || '';
    if (hlLook()) d = hlLook().divider;
    return '<div class="sg-div" aria-hidden="true"><svg viewBox="0 0 330 28" preserveAspectRatio="xMidYMid meet">' + d + '</svg></div>';
  }
  /* Weather and season motion, from today's forecast: snow, rain; otherwise fireflies (summer evenings) or falling leaves (fall) */
  function sgFx(){
    var w = WX && WX[0], m = GS_DEMO.season ? { winter:0, spring:3, summer:6, fall:9 }[GS_DEMO.season] : new Date().getMonth(), eve = hlEve(), S = sgSeason(), r = sgR(5), out = '', i, kind = '';
    if (w && isSnow(w)) kind = 'snow'; else if (w && isRain(w)) kind = 'rain';
    else if (S === 'summer' && m >= 5 && m <= 7 && eve) kind = 'fireflies'; else if (S === 'fall' && m >= 8 && m <= 10) kind = 'leaves';
    if (kind === 'snow') for (i = 0; i < 60; i++) { var sz = 1.5 + r() * 3.2; out += '<i class="sg-flake" style="left:' + (r() * 100).toFixed(1) + '%;width:' + sz.toFixed(1) + 'px;height:' + sz.toFixed(1) + 'px;opacity:' + (.55 + r() * .45).toFixed(2) + ';--dx:' + ((r() - .5) * 60).toFixed(0) + 'px;animation-duration:' + (7 + r() * 8).toFixed(1) + 's;animation-delay:-' + (r() * 14).toFixed(1) + 's"></i>'; }
    if (kind === 'rain') for (i = 0; i < 46; i++) out += '<i class="sg-drop" style="left:' + (r() * 100).toFixed(1) + '%;animation-duration:' + (.7 + r() * .5).toFixed(2) + 's;animation-delay:-' + (r() * 2).toFixed(2) + 's"></i>';
    if (kind === 'fireflies') for (i = 0; i < 16; i++) out += '<i class="sg-fly" style="left:' + (5 + r() * 90).toFixed(1) + '%;top:' + (35 + r() * 55).toFixed(1) + '%;animation-duration:' + (4 + r() * 5).toFixed(1) + 's;animation-delay:-' + (r() * 6).toFixed(1) + 's"></i>';
    if (kind === 'leaves') for (i = 0; i < 12; i++) out += '<i class="sg-leaf" style="left:' + (r() * 100).toFixed(1) + '%;background:' + ['#d9802e','#c9472a','#e0a63a'][i % 3] + ';--dx:' + ((r() - .2) * 120).toFixed(0) + 'px;animation-duration:' + (8 + r() * 7).toFixed(1) + 's;animation-delay:-' + (r() * 14).toFixed(1) + 's"></i>';
    // Gray skies, storms and fog (GD42)
    var c = w ? w.code : 0, sky = c >= 95 ? 'storm' : (c === 45 || c === 48) ? 'fog' : (kind === 'rain' || kind === 'snow') ? 'wet' : c === 3 ? 'cloudy' : '';
    if (sky) { var veil = '<b class="sg-veil sg-veil-' + sky + (eve ? ' sg-veil-eve' : '') + '"></b>';
      if (sky === 'fog') veil += '<b class="sg-mist"></b><b class="sg-mist sg-mist2"></b>'; else for (i = 0; i < (sky === 'wet' ? 4 : 6); i++) veil += '<b class="sg-cloud" style="left:' + (i * 19 - 12 + r() * 8).toFixed(0) + '%;top:' + (-14 + r() * 16).toFixed(0) + '%;width:' + (30 + r() * 16).toFixed(0) + '%;animation-delay:-' + (r() * 20).toFixed(0) + 's"></b>';
      if (sky === 'storm') veil += '<b class="sg-bolt"></b>';
      out = veil + out; }
    return out ? '<div class="sg-fx sg-fx-' + (kind || sky) + '" aria-hidden="true">' + out + '</div>' : '';
  }
  // One line about today on the art: snow, rain, sunset, or tonight's low
  function sgChip(){
    var w = WX && WX[0]; if (!w) return '';
    var txt, ic;
    if (w.demo) { ic = { clear:'sun', cloudy:'cloud', rain:'cloud-rain', thunder:'cloud-lightning', snow:'snowflake', fog:'cloud-fog' }[GS_DEMO.wx]; txt = { clear:'Clear', cloudy:'Cloudy', rain:'Rain', thunder:'Thunderstorms', snow:'Snow', fog:'Fog' }[GS_DEMO.wx] + ' (example)'; }
    else if (isSnow(w)) { ic = 'snowflake'; txt = 'Snow today' + (w.snow >= .5 ? ' · ' + (Math.round(w.snow * 10) / 10) + '″' : ''); }
    else if (isRain(w)) { ic = 'cloud-rain'; txt = 'Rain today · ' + w.hi + '°'; }
    else if (w.sunset && new Date() < new Date(w.sunset)) { ic = 'sunset'; txt = 'Sunset ' + new Date(w.sunset).toLocaleTimeString('en-US', { hour:'numeric', minute:'2-digit' }); }
    else { ic = 'moon'; txt = 'Tonight ' + w.lo + '°'; }
    return '<span class="sg-chip">' + gi(ic, 15) + txt + '</span>';
  }
  /* Evening (GD42): the six painted themes keep their drawing. The sky and water change color, a dusk layer goes over the land,
     and lights go on top: moon, stars, and what would be lit at that place. The other five draw their own evening. */
  var SG_EVE_SKY = { winter:['#33466b','#6f789c','#c9a3a8'], spring:['#3d4a74','#8a7a9c','#e0a6a4'], summer:['#36487a','#8d7299','#f0a588'], fall:['#3b3f68','#8b6787','#e8935f'] };
  function sgEveLights(t, S){
    var win = S === 'winter', r = sgR(44), o = '', i;
    function glow(x, y, rad, d, c){ return '<circle class="sg-glow" style="animation-delay:' + (d || 0) + 's" cx="' + x + '" cy="' + y + '" r="' + rad + '" fill="url(#ev' + (c || 'g') + ')"/>'; }
    function lamp(x, y, d, rad){ return glow(x, y, rad || 13, d) + '<circle cx="' + x + '" cy="' + y + '" r="1.9" fill="#fff0c0"/>'; }
    function shore(y, xs){ return xs.map(function(x, k){ return '<rect x="' + x + '" y="' + y + '" width="2.6" height="2.6" fill="#ffd88a"/>' + glow(x + 1.3, y + 1, 7, k * .6) + '<rect class="sg-shim" style="animation-delay:' + k * .5 + 's" x="' + (x + .4) + '" y="' + (y + 13) + '" width="1.8" height="' + (10 + k % 3 * 4) + '" fill="#ffd88a" opacity=".45"/>'; }).join(''); }
    var rg = function(id, c, a){ return '<radialGradient id="' + id + '"><stop offset="0" stop-color="' + c + '" stop-opacity="' + a + '"/><stop offset="1" stop-color="' + c + '" stop-opacity="0"/></radialGradient>'; };
    o += '<defs>' + rg('evg', '#ffb84d', .85) + rg('evm', '#fdf4dc', .55) + rg('evr', '#ff5a45', .8) + '<linearGradient id="evd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2444" stop-opacity=".1"/><stop offset=".5" stop-color="#1b2444" stop-opacity=".28"/><stop offset=".68" stop-color="#161d38" stop-opacity="' + (win ? .42 : .56) + '"/><stop offset="1" stop-color="#121830" stop-opacity="' + (win ? .5 : .66) + '"/></linearGradient></defs><rect width="800" height="260" fill="url(#evd)"/>';
    for (i = 0; i < 44; i++) o += '<circle' + (i % 5 ? '' : ' class="sg-twinkle" style="animation-delay:' + (r() * 4).toFixed(1) + 's"') + ' cx="' + (r() * 800).toFixed(0) + '" cy="' + (r() * 88).toFixed(0) + '" r="' + (.5 + r() * .8).toFixed(1) + '" fill="#fff" opacity="' + (.45 + r() * .5).toFixed(2) + '"/>';
    var mx = { lakeside:540, maryland:600, coastal:470, woodland:560, rustic:560, pine:530 }[t] || 540;
    o += '<g class="sg-orb"><circle cx="' + mx + '" cy="58" r="36" fill="url(#evm)"/><circle cx="' + mx + '" cy="58" r="13" fill="#fbf3dc"/><circle cx="' + (mx - 4) + '" cy="55" r="2.4" fill="#e9dfc2"/><circle cx="' + (mx + 4) + '" cy="62" r="1.8" fill="#e9dfc2"/></g>';
    var flies = function(n, x0, w, y0, h){ var q = ''; if (S === 'summer' || S === 'spring') for (var k = 0; k < n; k++) q += '<circle class="sg-twinkle" style="animation-delay:' + (r() * 4).toFixed(1) + 's" cx="' + (x0 + r() * w).toFixed(0) + '" cy="' + (y0 + r() * h).toFixed(0) + '" r="1.5" fill="#fff3a0"/>'; return q; };
    if (t === 'lakeside') o += shore(170, [214, 268, 366, 452, 604, 668]) + (win ? '' : lamp(259, 186, .4) + lamp(321, 186, 1.3) + '<g class="sg-bob">' + lamp(400, 209, .8, 10) + '</g>');
    if (t === 'maryland') o += shore(162, [236, 330, 420, 566, 640, 712]) + '<g class="sg-bob"><circle cx="479" cy="130" r="10" fill="url(#evg)"/><circle cx="479" cy="130" r="1.8" fill="#fff0c0"/>' + [456, 468, 490, 502].map(function(x){ return '<circle cx="' + x + '" cy="214" r="1.3" fill="#ffd88a"/>'; }).join('') + '</g>' + lamp(252, 200, .6);
    if (t === 'coastal') o += [94, 146, 198].map(function(x, k){ return lamp(x, 194, k * .8); }).join('') + shore(162, [250, 330, 610, 690]) + '<g class="sg-bob"><circle cx="380" cy="143" r="9" fill="url(#evg)"/><circle cx="380" cy="143" r="1.7" fill="#fff0c0"/></g><g class="sg-bob" style="animation-delay:1.4s"><circle cx="560" cy="162" r="8" fill="url(#evg)"/><circle cx="560" cy="162" r="1.5" fill="#fff0c0"/></g><g class="sg-bob" style="animation-delay:.7s">' + glow(708, 189, 13, 0, 'r') + '<circle cx="708" cy="189" r="2" fill="#ffb0a0"/></g>';
    if (t === 'rustic') o += [352, 428].map(function(x, k){ return glow(x + 10, 196, 30, k * 1.3) + '<rect x="' + x + '" y="188" width="20" height="16" fill="#ffd27a"/><path d="M' + (x + 10) + ' 188v16M' + x + ' 196h20" stroke="#6b4426" stroke-width="1.4"/>'; }).join('') + lamp(399, 188, .5, 12) + flies(12, 130, 560, 200, 46);
    if (t === 'pine') o += glow(400, 236, 44, 0) + '<path d="M370 248L400 208L430 248Z" fill="#f2a63f"/><path d="M400 208L430 248H414Z" fill="#c97a2c"/><path d="M400 214L408 248H392Z" fill="#ffe1a0"/>' + flies(14, 190, 420, 196, 54);
    if (t === 'woodland') o += '<g transform="translate(342 247)"><path d="M-4-2h8v-9h-8zM-2.5-11h5l-1-3h-3z" fill="#3a2a1c"/><rect x="-2.8" y="-9.5" width="5.6" height="6.5" fill="#ffe1a0"/></g>' + glow(342, 240, 46, .3) + flies(16, 180, 440, 176, 66);
    return o;
  }
  var SG_OWN_EVE = { simple:1, chalet:1, groove:1, modern:1, contemporary:1 };
  // The layers of one scene: painting, moving parts, and lights on some evenings. Ids get a suffix so day and evening can cross-fade
  function sgParts(t, S, eve, L){
    if (!L && !SG_SCENES[t]) t = 'lakeside';
    var F = SG_F[S], x;
    if (L) x = L.scene(S, F, { rand: sgR, grad: sgGrad, pines: sgPines, W1: W1, W2: W2 }, eve);
    else { if (eve && !SG_OWN_EVE[t]) { F = Object.assign({}, F, { sky: SG_EVE_SKY[S], water: S === 'winter' ? ['#8b9cc0','#5b6d94'] : ['#54628c','#1f2c4e'], glint: '#f6e8c0' }); }
      x = SG_SCENES[t](S, F, eve); if (eve && !SG_OWN_EVE[t]) x.push(sgEveLights(t, S)); }
    var sfx = '_' + (L ? 'h' : t) + S.charAt(0) + S.charAt(1) + (eve ? 'e' : 'd');
    return x.map(function(h, i){ return '<svg class="' + (i ? 'sg-move' : 'sg-base') + '" viewBox="0 0 800 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + h.replace(/ id="([\w-]+)"/g, ' id="$1' + sfx + '"').replace(/url\(#(?!sg-)([\w-]+)\)/g, 'url(#$1' + sfx + ')') + '</svg>'; });
  }
  function sgScene(){
    var S = sgSeason(), L = hlLook(), eve = hlEve(), key = (L ? 'home' : state.theme) + ':' + eve + ':' + S;
    SG.eve = eve;
    if (!SG.cache[key]) SG.cache[key] = sgParts(state.theme, S, eve, L).join('');
    return SG.cache[key];
  }
  function sgDefs(){
    if ($('sgDefs')) return;
    var d = document.createElement('div'); d.id = 'sgDefs'; d.setAttribute('aria-hidden', 'true'); d.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    d.innerHTML = '<svg width="0" height="0"><defs>'
      + '<filter id="sg-wc" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".018" numOctaves="3" seed="4" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="14" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation=".7" result="b"/><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="9" result="g"/><feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.1 1.15" result="ga"/><feComposite in="b" in2="ga" operator="in"/></filter>'
      + '<filter id="sg-wc2" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="2" seed="11" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="8" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation=".4"/></filter>'
      + '<filter id="sg-soft"><feGaussianBlur stdDeviation="6"/></filter></defs></svg>';
    document.body.appendChild(d);
  }
  // Home banner with the Signature look
  function sgHello(inner){
    sgDefs();
    return '<section class="gs-hello sg-hello"><div class="sg-art">' + sgScene() + sgFx() + sgChip() + '</div><div class="sg-row">' + sgCrest(96) + '<div class="sg-txt">' + inner + '</div></div></section>';
  }
  function sgBand(){ sgDefs(); return '<div class="sg-band" aria-hidden="true">' + sgScene() + '</div>'; }
  // Called from apply(): body class, sidebar crest, dividers in each section
  function sgRefresh(){
    var on = sgOn();
    document.body.classList.toggle('sg-on', on);
    var brand = document.querySelector('.gs-brand');
    if (brand) { var c = brand.querySelector('.sg-crest'); if (c) c.remove(); if (on) brand.insertAdjacentHTML('afterbegin', sgCrest(52)); }
    document.querySelectorAll('main > section[data-section] .sg-div').forEach(function(x){ x.remove(); });
    if (on) document.querySelectorAll('main > section[data-section]').forEach(function(s){
      var lead = s.querySelector('p.lead') || s.querySelector('h2'); if (lead && s.id !== 'welcome') lead.insertAdjacentHTML('afterend', sgDivider());
    });
  }

  gsApplyLink();   // read a host's ?stay= link before the Customize panel (demo only) rewrites the address
  apply();
})();

