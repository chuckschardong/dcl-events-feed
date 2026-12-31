/*
 * Platform pack (ROADMAP GD11, Dec 21, 2026): build once, paste everywhere.
 * From a guide's saved answers, makes copy-ready plain text for Airbnb (house manual, house rules, check-in and
 * checkout instructions, guidebook places) and Vrbo (the same sections), plus booking-message templates that carry
 * the guide link. Re-make it after every guide change so the guide and both platforms say the same thing.
 *
 * Used by: the guide's For hosts screen (#for-hosts, from the readable saved answers plus anything the host has
 * unlocked with the PIN on that device) and hub-admin's New Guide finish card (full answers).
 *
 * Platform rules it keeps (GD7): nothing asks guests for names, emails or phone numbers, no reviews or surveys
 * elsewhere, no booking off the platform, no codes. The guide link carries ?src=airbnb or ?src=vrbo, so the guide
 * runs in platform-safe mode. Lock-box, door and gate codes are never included: hosts use the platform's own
 * fields for those.
 *
 * window.PlatformPack.build(data, { url, private: { checkin, wifi, parking, trash } }) -> [{ id, name, items: [{ title, where, text }] }]
 */
(function (w) {
  var plain = function (s) {
    return String(s == null ? '' : s).replace(/\r/g, '').replace(/\[([^\[\]]+)\]\((?:https:\/\/|place:)[^\s()]+\)/g, '$1').replace(/\*\*(.+?)\*\*/g, '$1').replace(/[ \t]+\n/g, '\n').trim();
  };
  // A blank [[fill-in]] the host still has to complete stays visible as [[...]] so it's easy to spot.
  var lines = function (s) { return plain(s).split('\n').map(function (x) { return x.trim(); }).filter(Boolean); };
  // "🌙 Quiet hours 11 PM – 8 AM — Please also…" -> "🌙 Quiet hours 11 PM – 8 AM: Please also…"
  var item = function (x) {
    var i = x.indexOf(' — ');
    if (i <= 0) return x;
    var a = x.slice(0, i).trim(), b = x.slice(i + 3).trim();
    return a + (/[.!?:]$/.test(a) ? ' ' : ': ') + b;
  };
  var bullets = function (s) { return lines(s).map(function (x) { return '• ' + item(x); }).join('\n'); };
  var para = function (s) { return plain(s).replace(/\n{3,}/g, '\n\n'); };
  var join = function (parts) { return parts.filter(function (p) { return p && String(p).trim(); }).join('\n\n'); };
  var get = function (o, path) { return path.split('.').reduce(function (a, k) { return a && a[k] != null ? a[k] : null; }, o); };
  // Picks: "☕ First morning — Trader's Coffee House — Great coffee…" -> place, label, note
  var picks = function (s) {
    return lines(s).map(function (x) {
      var p = x.split(' — ');
      if (p.length >= 3) return { label: p[0], place: p[1], note: p.slice(2).join(' — ') };
      if (p.length === 2) return { label: '', place: p[0], note: p[1] };
      return { label: '', place: x, note: '' };
    }).filter(function (p) { return p.place && !/^\[\[/.test(p.place); });
  };

  function build(d, opt) {
    d = d || {}; opt = opt || {};
    var P = opt.private || {}, name = plain(d.name) || 'our place', home = plain(d.shortName) || 'the house';
    var base = String(opt.url || '').split('?')[0].split('#')[0];
    var link = function (src) { return base ? base + '?src=' + src : '[[your guide link]]'; };
    var co = plain(get(d, 'quick.checkout')), quiet = plain(get(d, 'quick.quiet')), trashDay = plain(get(d, 'quick.trash'));
    var has = function (id) { return !d.sections || d.sections.indexOf(id) !== -1; };

    var checkinSteps = P.checkin || (get(d, 'arrival.steps') ? bullets(d.arrival.steps) : '');
    var wifi = P.wifi || (get(d, 'quick.wifi') ? 'Wi-Fi network: ' + plain(d.quick.wifi) + (get(d, 'quick.wifiPassword') ? '\nPassword: ' + plain(d.quick.wifiPassword) : '') : '');
    var parking = P.parking || plain(get(d, 'arrival.parking'));
    var trash = P.trash || plain(get(d, 'arrival.trash'));
    var lockedNote = '[[Check-in steps: your guide keeps these behind its PIN. Unlock the guide on this device to fill them in, or type them here.]]';

    var rules = join([
      quiet && !/quiet/i.test(plain(get(d, 'rules.items'))) ? 'Quiet hours: ' + quiet : '',
      get(d, 'rules.items') ? bullets(d.rules.items) : '',
      get(d, 'rules.important') ? 'Important: ' + item(plain(d.rules.important)) : '',
      has('pets') && get(d, 'pets.rules') ? 'Dogs:\n' + bullets(d.pets.rules) : '',
      has('community') && get(d, 'community.rules') ? 'Community rules' + (plain(d.area) ? ' (' + plain(d.area) + ')' : '') + ':\n' + bullets(d.community.rules) : ''
    ]);
    var manual = join([
      get(d, 'welcome.text') ? para(d.welcome.text) : '',
      get(d, 'house.details') ? para(d.house.details) : '',
      has('outdoors') && get(d, 'outdoors.items') ? 'Outdoors' + (plain(get(d, 'outdoors.lead')) ? ' (' + plain(d.outdoors.lead).replace(/\.$/, '') + ')' : '') + ':\n' + bullets(d.outdoors.items) : '',
      has('lake') && get(d, 'lake.lead') ? plain(get(d, 'lake.title') || 'Lake access') + ': ' + plain(d.lake.lead) : '',
      has('winter') && get(d, 'winter.text') ? 'Winter driving:\n' + para(d.winter.text) : '',
      trashDay || trash ? 'Trash' + (trashDay ? ' (pickup ' + trashDay + ')' : '') + (trash ? ': ' + trash : '') : '',
      'Our full guide, with house details, local picks, this week\'s events and the forecast: ' + link('{src}')
    ]);
    var checkin = join([
      checkinSteps || lockedNote,
      parking ? 'Parking: ' + parking : '',
      has('winter') && get(d, 'winter.text') ? 'Winter: ' + plain(d.winter.text).split('\n')[0] : '',
      'Lock-box and door codes are in the platform\'s check-in fields, not in the guide.',
      'Everything else is in your guide: ' + link('{src}')
    ]);
    var checkout = join([
      co ? 'Check-out is at ' + co + '. Before you go:' : 'Before you go:',
      get(d, 'checkout.items') ? bullets(d.checkout.items) : '[[Your check-out list]]',
      'Thank you for staying with us!'
    ]);
    var pk = picks(get(d, 'picks.items'));
    var guidebook = pk.length ? join([
      'Add each place in the platform\'s guidebook or local-recommendations section, with this note:',
      pk.map(function (p) { return p.place + (p.label ? ' (' + p.label + ')' : '') + (p.note ? '\n' + p.note : ''); }).join('\n\n'),
      'Hundreds more places, with today\'s hours and specials, are in your guide: ' + link('{src}')
    ]) : '';
    var wifiText = wifi ? wifi : '[[Wi-Fi network and password: add them in the platform\'s Wi-Fi fields]]';

    var forSrc = function (txt, src) { return txt.split(link('{src}')).join(link(src)); };
    var sections = function (src, where) {
      return [
        { title: 'House manual', where: where.manual, text: forSrc(manual, src) },
        { title: 'House rules', where: where.rules, text: rules },
        { title: 'Check-in instructions', where: where.checkin, text: forSrc(checkin, src) },
        { title: 'Wi-Fi', where: where.wifi, text: wifiText },
        { title: 'Checkout instructions', where: where.checkout, text: checkout },
        guidebook ? { title: 'Local picks', where: where.guidebook, text: forSrc(guidebook, src) } : null
      ].filter(Boolean).filter(function (x) { return x.text; });
    };
    var msgs = function (src) {
      var L = link(src), tag = home.charAt(0).toUpperCase() + home.slice(1);
      return [
        { title: 'Booking confirmed', where: 'Send right after booking', text: 'Thanks for booking ' + name + '! We can\'t wait to host you.\n\nHere\'s your guide to ' + home + ' and Deep Creek Lake. It has everything for your stay, plus local picks, this week\'s events and the forecast. No app or sign-up needed:\n' + L + '\n\nIt opens best on your phone. Tap "Set my stay dates" and it will count down to your trip.' },
        { title: 'A few days before', where: 'Schedule 3 days before check-in', text: 'Your stay at ' + name + ' is coming up! The guide now shows the forecast and what\'s happening while you\'re here:\n' + L + (has('winter') ? '\n\nHeading up in winter? Mountain roads can be snowy, so check the Winter section in the guide before you drive.' : '') + '\n\nCheck-in details will be in your check-in message here.' },
        { title: 'Check-in day', where: 'Schedule the morning of check-in', text: 'Welcome day! ' + tag + ' is ready for you. Your check-in steps, Wi-Fi and house tips are all in the guide:\n' + L + '\n\nMessage us here if you need anything at all.' },
        { title: 'The evening before check-out', where: 'Schedule the night before check-out', text: 'We hope you\'ve had a great stay! ' + (co ? 'Check-out is at ' + co + ' tomorrow. ' : '') + 'The quick check-out list is in the guide:\n' + L + '\n\nSafe travels, and thank you for taking such good care of ' + home + '.' }
      ];
    };
    var AIR = { manual: 'Arrival guide: House manual', rules: 'House rules: Additional rules', checkin: 'Arrival guide: Check-in instructions', wifi: 'Arrival guide: Wi-Fi details', checkout: 'Arrival guide: Checkout instructions', guidebook: 'Guidebooks: add each place' };
    var VRBO = { manual: 'Your property\'s house manual or guest guide', rules: 'House rules', checkin: 'Check-in instructions', wifi: 'Wi-Fi details', checkout: 'Checkout instructions', guidebook: 'Local recommendations, if your listing has them' };
    return [
      { id: 'airbnb', name: 'Airbnb', link: link('airbnb'), items: sections('airbnb', AIR), messages: msgs('airbnb') },
      { id: 'vrbo', name: 'Vrbo', link: link('vrbo'), items: sections('vrbo', VRBO), messages: msgs('vrbo') }
    ];
  }

  w.PlatformPack = { build: build, version: '2026-12-21' };
})(window);
