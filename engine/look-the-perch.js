/* Your Home look: The Perch (ROADMAP GD41). Drawn in code from one exterior photo (the photo is not used or stored here).
   Same format as look-runnin-down-a-dream.js. The house is drawn in the photo's own coordinates (2000 wide) and scaled, so the
   proportions are the real ones. Left out on purpose: propane tank, meters, signs, neighbors. */
(window.HOME_LOOKS = window.HOME_LOOKS || {})['the-perch'] = {
  name: 'The Perch',
  // Colors from the house: redwood deck, cedar siding, window-glow amber, chimney cream, rhododendron blush
  css: '[data-theme="home"]{--primary:#52281c;--hero1:#52281c;--hero2:#7d3f25;--hero3:#a3562a;--accent:#9c4420;--accent-soft:#fae8e3;--gold:#dd9a35;--gold-soft:#fcf0da;--gold-ink:#7a4f0e;'
    + '--bg:#f8f4ec;--card:#fffdf9;--ink:#2c2621;--muted:#675d54;--line:#e7dccd;--nav-bg:rgba(248,244,236,.94);--chip-bg:#fffdf9;--btn-bg:#52281c;--btn-ink:#fff;--head-font:Fraunces,Georgia,serif;--radius:14px}',
  emblem: '<rect x="10" y="-15" width="5" height="20" class="sg-c-gold"/><path d="M-14 5L0-19L14 5Z" class="sg-c-ac"/><path d="M-8 3L0-12L8 3Z" class="sg-c-bgf"/><path d="M0-12V3M-5-2H5M-19 5H19M-19 11H19M-17 5v11M-9 5v6M-3 5v6M3 5v6M9 5v6M17 5v11" class="sg-c-ln"/>',
  divider: '<path d="M0 20H140M190 20H330" class="sg-d-ln"/>'
    + [[150, 17], [165, 12], [180, 17]].map(function(p){ return [0, 72, 144, 216, 288].map(function(a){ return '<ellipse cx="' + p[0] + '" cy="' + (p[1] - 4) + '" rx="2.7" ry="4.2" transform="rotate(' + a + ' ' + p[0] + ' ' + p[1] + ')" style="stroke:none;fill:#d9849c"/>'; }).join('') + '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="1.6" class="sg-d-g" style="stroke:none;fill:var(--gold)"/>'; }).join('')
    + '<path d="M142 22Q134 14 126 17Q132 24 142 22ZM188 22Q196 14 204 17Q198 24 188 22Z" style="stroke:none;fill:#5f7d4a"/>',
  scene: function(S, F, T, eve){
    var win = S === 'winter', fall = S === 'fall', spr = S === 'spring', r = T.rand(27), i, k, b = '', m = '', h = '';
    var P = eve ? { sky: ['#1d2c4e','#4a5482','#a87a92','#f0ad84'], far: win ? '#6a7899' : '#46506f', mid: win ? '#5c6b88' : '#2f3f4c', water: ['#e9ab8c','#6f6d92'], trees: win ? ['#55637f','#65748f','#4a5873'] : fall ? ['#6d4632','#80502f','#544430'] : ['#2b4138','#35503f','#243730'],
        lawn: win ? ['#aebad6','#8391b4'] : fall ? ['#6a6a3c','#40452d'] : ['#4c6b3a','#2c472c'], pine: '#1b2c2c', shrub: win ? '#4e6166' : '#2f4c34', shrubHi: win ? '#c4cee4' : '#456645',
        roof: '#2b2428', fascia: '#a35f38', soffit: '#6e3b24', wall: '#8a4a2a', wall2: '#74402a', groove: '#54301f', trim: '#a8633a', glass: ['#ffd98a','#f5a63f'], deck: '#6b352a', deckHi: '#8c4a38', under: '#241c1e', stucco: '#8a6246', stucco2: '#6f4e3a',
        stone: ['#b5a79a','#9a8d86','#c7b8a6','#857a78'], snow: '#d5def0', tub: '#4a2b26', water2: '#5fd6da' }
      : { sky: win ? ['#8fb4da','#cfe0ee','#f3f1ea'] : ['#2f86d0','#7db8e6','#d8ebf4'], far: win ? '#a9bccb' : fall ? '#a98a72' : '#7fa19c', mid: win ? '#93a6b2' : fall ? '#a9672f' : '#5b8a4e', water: win ? ['#dfe9f1','#bccddb'] : ['#8fc0de','#4f8fb8'], trees: win ? ['#a5b3bc','#8b9ba6','#b7c3ca'] : fall ? ['#c9702f','#dd9a2f','#b14a2c','#7a7d3d'] : spr ? ['#8fbf5a','#a8cf6d','#6fa34e'] : ['#4c7d42','#5f934c','#3c6a39'],
        lawn: win ? ['#fafcfd','#d9e4ed'] : fall ? ['#a9ac57','#868a42'] : ['#93c04f','#669a3a'], pine: '#2f5540', shrub: win ? '#6d8a72' : '#6f8f34', shrubHi: win ? '#ffffff' : '#a5bd4c',
        roof: '#4a3f3a', fascia: '#c0703a', soffit: '#8f4c27', wall: '#c17a40', wall2: '#a9632f', groove: '#8a4e26', trim: '#a85c2b', glass: ['#35506e','#7ba3c4'], deck: '#8a4431', deckHi: '#ad614a', under: '#4b3a33', stucco: '#c4935f', stucco2: '#a87a4e',
        stone: ['#e6dcc6','#cdbfa6','#f2ebda','#b5a78f'], snow: '#ffffff', tub: '#5b342c', water2: '#4fb0c6' };
    function rc(x, y, w, ht, f, x2){ return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + ht + '" fill="' + f + '"' + (x2 || '') + '/>'; }
    function pg(p, f, x2){ return '<path d="M' + p.map(function(q){ return q[0] + ' ' + q[1]; }).join('L') + 'Z" fill="' + f + '"' + (x2 || '') + '/>'; }
    function ln(d, c, w, x2){ return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '"' + (x2 || '') + '/>'; }
    // --- sky ---
    b += '<defs>' + T.grad('tps', P.sky) + T.grad('tpg', P.lawn) + T.grad('tpw', P.water) + T.grad('tpv', P.glass) + '<radialGradient id="tpl"><stop offset="0" stop-color="#ffb545" stop-opacity=".9"/><stop offset="1" stop-color="#ffb545" stop-opacity="0"/></radialGradient>'
      + '<filter id="tpb" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="2.4"/></filter><filter id="tpp" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="4" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="1.3" xChannelSelector="R" yChannelSelector="G"/></filter></defs>' + rc(0, 0, 800, 260, 'url(#tps)');
    if (eve) {
      for (i = 0; i < 64; i++) { var st = ' cx="' + (r() * 800).toFixed(0) + '" cy="' + (r() * 92).toFixed(0) + '" r="' + (.5 + r() * .8).toFixed(1) + '" fill="#fff" opacity="' + (.45 + r() * .5).toFixed(2) + '"'; if (i % 5) b += '<circle' + st + '/>'; else m += '<circle class="sg-twinkle" style="animation-delay:' + (i * .21).toFixed(1) + 's"' + st + '/>'; }
      b += '<circle cx="250" cy="46" r="24" fill="#fff3d0" opacity=".16"/><circle cx="250" cy="46" r="11" fill="#fdf3d6"/><circle cx="246.500" cy="43.500" r="2" fill="#e6d7b2" opacity=".7"/><circle cx="253" cy="49" r="1.500" fill="#e6d7b2" opacity=".7"/>'
        + '<g fill="#f2b093"' + T.W1 + '><ellipse cx="120" cy="122" rx="120" ry="5" opacity=".5"/><ellipse cx="610" cy="100" rx="120" ry="5" opacity=".35"/></g>';
    } else {
      b += '<g fill="#fff"' + T.W1 + '><ellipse cx="150" cy="92" rx="90" ry="11" opacity=".7"/><ellipse cx="205" cy="82" rx="46" ry="10" opacity=".7"/><ellipse cx="650" cy="46" rx="86" ry="10" opacity=".6"/></g>';
      m += '<g class="sg-drift" opacity=".75"><ellipse cx="90" cy="44" rx="42" ry="8" fill="#fff"/><ellipse cx="118" cy="37" rx="26" ry="8" fill="#fff"/></g>';
    }
    // --- the long view: ridges and the lake, down to the left ---
    b += '<path d="M-10 146Q60 128 140 136T300 130T470 138T810 120V230H-10Z" fill="' + P.far + '"/><path d="M-10 156Q90 146 190 152T400 148V230H-10Z" fill="' + P.mid + '" opacity=".75"/>'
      + '<path d="M-10 166Q110 160 230 163T420 165V200H-10Z" fill="url(#tpw)"/>' + ln('M30 172H110M150 169H236M70 180H190M206 176H280', eve ? '#ffd9b8' : '#ffffff', 1.1, ' opacity=".55"')
      + '<path d="M-10 190Q60 180 150 186T330 184V240H-10Z" fill="' + P.mid + '"/><g' + T.W2 + '>';
    for (i = 0; i < 46; i++) b += '<circle cx="' + (i * 7.4 - 6 + r() * 5).toFixed(0) + '" cy="' + (190 + r() * 15 - (i > 26 ? (i - 26) * 1.1 : 0)).toFixed(0) + '" r="' + (6 + r() * 6).toFixed(1) + '" fill="' + P.trees[i % P.trees.length] + '"/>';
    for (i = 0; i < 26; i++) b += '<circle cx="' + (284 + r() * 66).toFixed(0) + '" cy="' + (170 + r() * 44).toFixed(0) + '" r="' + (7 + r() * 5).toFixed(1) + '" fill="' + P.trees[i % P.trees.length] + '"/>';   // the trees seen through the deck posts
    b += '</g>';
    // --- the wooded hill the house is tucked into, rising to the right ---
    b += '<path d="M440 176Q520 150 600 128T720 92T810 74V240H440Z" fill="' + P.trees[2] + '"/><g' + T.W2 + '>';
    for (i = 0; i < 120; i++) { var hx = 470 + r() * 340, top = 168 - (hx - 470) * .29, hy = top + r() * (186 - top) * .8; b += '<circle cx="' + hx.toFixed(0) + '" cy="' + hy.toFixed(0) + '" r="' + (7 + r() * 7).toFixed(1) + '" fill="' + P.trees[i % P.trees.length] + '"/>'; }
    b += T.pines(168, 5, 8, P.pine, 62, 120, win ? P.snow : null, 492) + T.pines(150, 7, 15, P.pine, 54, 190, win ? P.snow : null, 616) + '</g>';
    // --- lawn, sloping down from right to left like the real one ---
    b += '<path d="M-10 222Q150 224 285 213T520 186T660 172T810 150V270H-10Z" fill="' + P.lawn[0] + '"/><path d="M-10 222Q150 224 285 213T520 186T660 172T810 150V320H-10Z" fill="url(#tpg)"/>';
    if (!win) { b += '<g stroke="' + (eve ? '#5b7a45' : fall ? '#7d8240' : '#5c9034') + '" stroke-width="1.1" stroke-linecap="round" opacity=".6">'; for (i = 0; i < 130; i++) { var lx = r() * 800, ly = (lx < 285 ? 226 : 226 - (lx - 285) * .12) + r() * 32; b += '<path d="M' + lx.toFixed(0) + ' ' + ly.toFixed(0) + 'l1.3-4"/>'; } b += '</g>'; }

    // ================= the house, in photo coordinates =================
    // side porch roofs
    h += pg([[408,642],[572,566],[660,600],[660,700],[600,694]], P.soffit) + pg([[404,636],[574,558],[600,592],[414,652]], P.fascia) + rc(414, 650, 22, 90, P.deck);
    h += pg([[1380,598],[1618,608],[1618,628],[1380,628]], P.fascia) + pg([[1380,628],[1604,628],[1570,664],[1380,664]], P.soffit) + rc(1560, 626, 22, 60, P.deck);
    // stone chimney
    h += pg([[1292,278],[1366,264],[1388,700],[1318,700]], P.stone[1]);
    for (i = 0; i < 17; i++) for (k = 0; k < 3; k++) { var sy = 284 + i * 24, sx = 1294 + i * 1.5 + k * 24 + (i % 2 ? -3 : 3); h += '<rect x="' + (sx + r() * 3).toFixed(0) + '" y="' + (sy + r() * 4).toFixed(0) + '" width="' + (19 + r() * 6).toFixed(0) + '" height="' + (17 + r() * 5).toFixed(0) + '" rx="6" fill="' + P.stone[Math.floor(r() * 4)] + '"/>'; }
    h += pg([[1286,272],[1370,258],[1372,276],[1288,290]], win ? P.snow : P.stone[2]);
    // walls: two faces of the glass front, meeting at a point
    h += pg([[872,190],[872,810],[655,810],[655,606]], P.wall2) + pg([[872,190],[1300,510],[1300,810],[872,810]], P.wall);
    for (i = 0; i < 17; i++) { var gy = 556 + i * 15; h += ln('M655 ' + (gy + 16) + 'L872 ' + gy + 'H1300', P.groove, 2.6, ' opacity=".55"'); }
    for (i = 0; i < 5; i++) h += ln('M1160 ' + (430 + i * 26) + 'H' + (1196 + i * 34), P.groove, 2.6, ' opacity=".5"');
    // glass: the big gable windows, then the sliding doors
    var V = 'url(#tpv)', W = [[[902,232],[1008,328],[902,328]], [[902,348],[1010,348],[1010,448],[902,448]], [[902,466],[1012,466],[1012,546],[902,546]], [[1032,352],[1146,438],[1146,446],[1032,446]], [[1033,462],[1147,462],[1147,542],[1033,542]],
      [[866,262],[866,344],[810,366]], [[866,362],[866,456],[806,476],[806,386]], [[866,476],[866,560],[802,574],[802,496]], [[784,412],[784,488],[732,504]], [[784,508],[784,578],[734,590],[734,522]], [[724,652],[862,622],[862,806],[724,806]], [[900,612],[1150,612],[1150,806],[900,806]]];
    W.forEach(function(q){ h += pg(q, V, ' stroke="' + P.trim + '" stroke-width="15" stroke-linejoin="round"'); });
    if (!eve) h += pg([[902,348],[950,348],[902,420]], '#cfe4f2', ' opacity=".55"') + pg([[1010,466],[1012,546],[930,546]], '#cfe4f2', ' opacity=".3"') + pg([[1033,542],[1100,462],[1140,462],[1070,542]], '#cfe4f2', ' opacity=".35"') + pg([[806,440],[866,376],[866,430],[820,470]], '#cfe4f2', ' opacity=".4"') + pg([[910,806],[980,612],[1020,612],[960,806]], '#cfe4f2', ' opacity=".28"');
    else h += ln('M902 400L1010 392M1033 500L1147 494M902 512L1010 506', '#c9722c', 7, ' opacity=".65"') + [930, 966, 1064, 1102].map(function(x){ return '<circle cx="' + x + '" cy="520" r="7" fill="#fff6d6"/>'; }).join('');   // beams and the hanging lights inside
    h += rc(870, 190, 30, 620, P.trim) + rc(788, 630, 9, 176, P.trim) + rc(1022, 612, 9, 194, P.trim);
    // roof: deep cedar overhang on the left, dark edge, cedar fascia
    h += pg([[820,112],[884,196],[655,612],[580,598]], P.soffit); for (i = 1; i < 7; i++) h += ln('M' + (820 + i * 9) + ' ' + (112 + i * 12) + 'L' + (580 + i * 10.7).toFixed(0) + ' ' + (598 + i * 2), P.groove, 2.4, ' opacity=".6"');
    h += pg([[820,112],[884,196],[1300,522],[1296,498]], P.soffit)
      + pg([[819,90],[1324,488],[1312,516],[822,134]], P.fascia) + pg([[819,90],[562,594],[590,604],[824,140]], P.fascia)
      + ln('M560 588L819 88L1328 486', win ? P.snow : P.roof, win ? 26 : 13, ' stroke-linejoin="round" stroke-linecap="round"');
    // porch lamps
    h += [[694,662],[1176,620]].map(function(q){ return pg([[q[0]-14,q[1]],[q[0]+14,q[1]],[q[0]+7,q[1]-16],[q[0]-7,q[1]-16]], eve ? '#ffe2a0' : '#3a2a22'); }).join('');
    // lower level
    h += pg([[655,846],[1320,846],[1320,1130],[655,1150]], P.stucco) + rc(655, 846, 220, 300, P.stucco2, ' opacity=".55"') + pg([[1310,846],[1610,846],[1610,960],[1310,1060]], P.under)
      + [[712,886,114,124],[962,886,200,160]].map(function(g){ return rc(g[0], g[1], g[2], g[3], V, ' stroke="' + P.trim + '" stroke-width="13"') + rc(g[0] + g[2] / 2 - 4, g[1], 8, g[3], P.trim); }).join('') + pg([[655,846],[1610,846],[1610,872],[655,884]], P.under, ' opacity=".45"');
    // deck posts
    h += [[312,866,26,226],[392,862,20,240],[440,856,26,290],[606,872,16,100],[1604,836,34,166]].map(function(q){ return rc(q[0], q[1], q[2], q[3], P.deck) + rc(q[0], q[1], 6, q[3], P.deckHi); }).join('');
    // hot tub, cover off, on the patio under the deck
    h += pg([[575,1168],[960,1138],[1010,1160],[640,1214]], win ? P.snow : eve ? '#6b6460' : '#c9c0ae') + pg([[592,1044],[960,1034],[960,1140],[592,1168]], P.tub);
    for (i = 1; i < 16; i++) h += ln('M' + (592 + i * 23) + ' ' + (1046 - i * .6).toFixed(0) + 'V' + (1166 - i * 1.7).toFixed(0), eve ? '#2f1a18' : '#3d211b', 3);
    h += pg([[580,1036],[640,1008],[930,1004],[972,1026],[966,1044],[590,1056]], eve ? '#b9aeb4' : '#d9d2c8') + pg([[612,1036],[656,1017],[920,1013],[948,1028],[930,1036],[630,1042]], P.water2) + ln('M660 1028q18-7 36 0t36 0t36 0t36 0t36 0', '#fff', 5, ' opacity=".8"');
    h += rc(640, 838, 40, 384, P.deck) + rc(640, 838, 9, 384, P.deckHi) + rc(1114, 836, 26, 220, P.deck) + rc(1114, 836, 7, 220, P.deckHi);
    // deck edge and rail: runs back on the left, straight across the front
    h += pg([[320,842],[652,808],[1636,804],[1636,838],[652,842],[320,866]], P.deck) + pg([[320,842],[652,808],[1636,804],[1636,812],[652,817],[320,850]], P.deckHi);
    for (i = 1; i < 19; i++) { var t = i / 19; h += pg([[326 + t * 326, 768 - t * 76], [336 + t * 326, 766 - t * 76], [336 + t * 326, 842 - t * 34], [326 + t * 326, 843 - t * 34]], P.deck); }
    for (i = 1; i < 43; i++) h += rc((668 + i * 22).toFixed(0), 688, 10, 118, i % 2 ? P.deck : P.deckHi);
    h += ln('M322 764L652 684H1624', win ? P.snow : P.deckHi, 15) + ln('M322 832L652 798H1624', P.deck, 8) + [[318,756,18,92],[446,730,16,100],[646,674,28,140],[1112,672,24,138],[1602,666,30,144]].map(function(q){ return rc(q[0], q[1], q[2], q[3], P.deck) + (win ? rc(q[0] - 3, q[1] - 10, q[2] + 6, 13, P.snow) : ''); }).join('');
    // red planters on the deck, and the lantern feeder on its hook
    h += [[716,756],[1530,756]].map(function(q){ return rc(q[0] - 24, q[1], 48, 34, eve ? '#7a2b2c' : '#a8382f', ' rx="6"') + (win ? '' : [[-16,-6],[0,-12],[15,-5]].map(function(d){ return '<circle cx="' + (q[0] + d[0]) + '" cy="' + (q[1] + d[1]) + '" r="11" fill="' + (eve ? '#4d6b3f' : '#6f9f42') + '"/><circle cx="' + (q[0] + d[0]) + '" cy="' + (q[1] + d[1] - 6) + '" r="6" fill="' + (fall ? '#e0862e' : '#f0c944') + '"/>'; }).join('')); }).join('');
    h += ln('M650 684V664Q650 650 626 652Q598 654 598 684V706', eve ? '#1d1719' : '#3a2f2a', 5) + pg([[578,722],[598,704],[618,722]], eve ? '#1d1719' : '#4a3a30') + rc(584, 722, 28, 26, eve ? '#ffcf7a' : '#d9c79a') + rc(580, 748, 36, 7, eve ? '#1d1719' : '#4a3a30');
    if (eve) b += '<ellipse cx="398" cy="118" rx="96" ry="78" fill="url(#tpl)" opacity=".5"/>';
    b += '<g filter="url(#tpp)"><g transform="translate(236.2 20) scale(.168)">' + h + '</g></g>';

    // --- plantings: clipped spruces and the big rhododendron at the corner ---
    function cone(x, y, ht, w){ var o = '<path d="M' + x + ' ' + (y - ht) + 'Q' + (x + w * .5) + ' ' + (y - ht * .45) + ' ' + (x + w * .5) + ' ' + (y - 5) + 'Q' + x + ' ' + (y + 4) + ' ' + (x - w * .5) + ' ' + (y - 5) + 'Q' + (x - w * .5) + ' ' + (y - ht * .45) + ' ' + x + ' ' + (y - ht) + 'Z" fill="' + P.shrub + '"/>';
      for (var j = 0; j < 34; j++) { var u = r(), ww = w * .43 * Math.sqrt(u); o += '<circle cx="' + (x + (r() - .62) * 2 * ww * .8).toFixed(1) + '" cy="' + (y - ht + 4 + u * (ht - 8)).toFixed(1) + '" r="' + (1.2 + r() * 1.2).toFixed(1) + '" fill="' + P.shrubHi + '" opacity="' + (win ? .95 : .7) + '"/>'; } return o; }
    var rh = '<ellipse cx="533" cy="152" rx="25" ry="27" fill="' + (win ? (eve ? '#3a4b4c' : '#5f7a64') : eve ? '#2c4631' : '#4c7a3a') + '"/>';
    for (i = 0; i < 60; i++) { var a = r() * 6.283, q = Math.sqrt(r()); rh += '<circle cx="' + (533 + Math.cos(a) * 25 * q).toFixed(1) + '" cy="' + (152 + Math.sin(a) * 27 * q).toFixed(1) + '" r="' + (2.4 + r() * 2.4).toFixed(1) + '" fill="' + (win ? (i % 3 ? (eve ? '#4a5d5c' : '#6f8b73') : P.snow) : eve ? ['#35543a','#42644a'][i % 2] : ['#5f9145','#7aab54','#437036'][i % 3]) + '"/>'; }
    if (spr) for (i = 0; i < 24; i++) { var a2 = 3.3 + r() * 2.9, q2 = .45 + r() * .55; rh += '<circle cx="' + (533 + Math.cos(a2) * 25 * q2).toFixed(1) + '" cy="' + (152 + Math.sin(a2) * 27 * q2).toFixed(1) + '" r="2.5" fill="' + ['#f3b6c8','#e58aa6','#fbe3ea'][i % 3] + '" opacity="' + (eve ? .7 : 1) + '"/>'; }
    b += rh + cone(434, 222, 43, 29) + cone(478, 220, 50, 36) + cone(258, 226, 44, 36);
    // fire pit on the lawn with two log seats
    b += (eve ? '<ellipse cx="560" cy="226" rx="44" ry="17" fill="url(#tpl)" opacity=".85"/>' : '') + '<g transform="translate(560 226)">' + rc(-36, 0, 14, 6, eve ? '#5a3a2a' : '#8a5a3a', ' rx="3"') + rc(22, 0, 14, 6, eve ? '#5a3a2a' : '#8a5a3a', ' rx="3"') + '<ellipse cx="0" cy="3" rx="16" ry="5.500" fill="' + P.stone[3] + '"/><ellipse cx="0" cy="1.500" rx="12" ry="3.400" fill="#2f2624"/>' + [-14,-9,-3,3,9,14].map(function(x, j){ return '<rect x="' + (x - 3) + '" y="' + (3 + (3 - Math.abs(x) / 5)).toFixed(1) + '" width="6" height="4.200" rx="1.800" fill="' + P.stone[j % 3] + '"/>'; }).join('') + '</g>';
    if (win) b += '<path d="M-10 250Q240 238 470 246T810 226V270H-10Z" fill="' + P.snow + '" opacity=".9"/>';
    if (fall && !eve) { b += '<g>'; for (i = 0; i < 52; i++) { var fx = r() * 800; b += '<ellipse cx="' + fx.toFixed(0) + '" cy="' + ((fx < 285 ? 230 : 230 - (fx - 285) * .1) + r() * 28).toFixed(0) + '" rx="2.800" ry="1.500" fill="' + ['#d9802e','#c9472a','#e0a63a'][i % 3] + '"/>'; } b += '</g>'; }

    // ================= what moves =================
    m += '<g filter="url(#tpb)"><g class="sg-smoke"><circle cx="460" cy="56" r="4.500" fill="#efeae2" opacity="' + (win || eve ? .65 : .28) + '"/><circle cx="466" cy="43" r="6.500" fill="#efeae2" opacity="' + (win || eve ? .45 : .18) + '"/><circle cx="474" cy="28" r="8.500" fill="#efeae2" opacity="' + (win || eve ? .3 : .1) + '"/></g></g>';
    m += '<g filter="url(#tpb)">' + [[350,0],[366,1.6],[384,.8]].map(function(q){ return '<g class="sg-smoke">' + [[0,186,3.2,.8],[2,179,4.2,.55],[-1,171,5.4,.35]].map(function(c, j){ return '<circle style="animation-delay:' + (q[1] + j * 1.5).toFixed(1) + 's" cx="' + (q[0] + c[0]) + '" cy="' + c[1] + '" r="' + c[2] + '" fill="#fff" opacity="' + c[3] + '"/>'; }).join('') + '</g>'; }).join('') + '</g>';
    m += '<g class="sg-sway" style="animation-duration:1.500s"><g transform="translate(560 227) scale(' + (eve ? 1.15 : .8) + ')"><path d="M-7 0Q-9-8-4-13Q-4-7-1-16Q5-9 4-5Q7-7 7 0Z" fill="#f0742a"/><path d="M-4 0Q-5-5-1-9Q3-5 3 0Z" fill="#ffd166"/></g></g>';
    // pets are welcome here, so a dog has the run of the yard: down the lawn, a sit, and back again (made-up dog; swap the colors for the owner's)
    // With motion switched off on the phone it just sits. Drawn facing right, feet on y 0.
    var D = eve ? { c: '#cfa468', d: '#9c7440', l: '#ead2a6', b: '#c4473c' } : { c: '#e2b46c', d: '#a8743a', l: '#f7e6c4', b: '#c9382f' }, leg = function(x, y, c, cl){ return '<g class="' + cl + '"><path d="M' + x + ' ' + y + 'l0 7.500" stroke="' + c + '" stroke-width="2.300" stroke-linecap="round" fill="none"/></g>'; };
    var head = function(x, y){ return '<g transform="translate(' + x + ' ' + y + ')"><path d="M-3.500-3Q-1-6.500 3-5Q5-4 8.500-2.500Q9.500-1.200 8 0Q4 2 0 2.500Q-4 2-3.500-3Z" fill="' + D.c + '"/><path d="M-2.500-4.500Q-6-3-5 2.200Q-2.500 3-1-.500Q-.500-3.500-2.500-4.500Z" fill="' + D.d + '"/><circle cx="8.600" cy="-1.900" r="1.100" fill="#2a1d18"/><circle cx="3.600" cy="-2.600" r=".7" fill="#2a1d18"/><path d="M4.500 .9Q6 3.300 7 .4" fill="#e0707a"/></g>'; };
    m += '<style>.tpd-go{animation:tpdGo 17s linear infinite}.tpd-face{animation:tpdFace 17s linear infinite}.tpd-run{opacity:0;animation:tpdRun 17s linear infinite}.tpd-sit{animation:tpdSit 17s linear infinite}'
      + '.tpd-hop{animation:tpdHop .42s ease-in-out infinite}.tpd-f,.tpd-b{transform-box:fill-box;transform-origin:50% 0;animation:tpdLeg .42s ease-in-out infinite}.tpd-b{animation-direction:reverse}.tpd-wag{transform-box:fill-box;transform-origin:100% 100%;animation:tpdWag .5s ease-in-out infinite alternate}'
      + '@keyframes tpdGo{0%,24%{transform:translate(508px,240px)}34%{transform:translate(440px,247px)}46%,72%{transform:translate(322px,243px)}84%{transform:translate(420px,249px)}96%,100%{transform:translate(508px,240px)}}'
      + '@keyframes tpdFace{0%,71.900%{transform:scaleX(-1)}72%,99.900%{transform:scaleX(1)}100%{transform:scaleX(-1)}}'
      + '@keyframes tpdRun{0%,23.900%{opacity:0}24%,46%{opacity:1}46.100%,71.900%{opacity:0}72%,96%{opacity:1}96.100%,100%{opacity:0}}@keyframes tpdSit{0%,23.900%{opacity:1}24%,46%{opacity:0}46.100%,71.900%{opacity:1}72%,96%{opacity:0}96.100%,100%{opacity:1}}'
      + '@keyframes tpdHop{0%,100%{transform:translateY(0)}50%{transform:translateY(-2.600px)}}@keyframes tpdLeg{0%,100%{transform:rotate(48deg)}50%{transform:rotate(-48deg)}}@keyframes tpdWag{from{transform:rotate(-14deg)}to{transform:rotate(16deg)}}</style>'
      + '<g class="tpd-go" transform="translate(508 240)"><ellipse cx="0" cy=".5" rx="12" ry="1.800" fill="#1a1a1a" opacity=".16"/><g class="tpd-face" transform="scale(-1 1)"><g transform="scale(1.080)">'
      + '<g class="tpd-run"><g class="tpd-hop">' + leg(-7.500, -7.500, D.d, 'tpd-b') + leg(6, -7.500, D.d, 'tpd-f') + '<path d="M-9-11Q-14-15-17-14.500" stroke="' + D.c + '" stroke-width="2.200" stroke-linecap="round" fill="none"/><path d="M-10.500-11Q-9-14-3-13.500Q4-13 9-14.500Q11.500-11 8-7.500Q2-5.500-4-6.500Q-10-6-10.500-11Z" fill="' + D.c + '"/><path d="M4-6.500Q9-7 10-11Q7-9 3-7Z" fill="' + D.l + '"/>' + leg(-8.500, -8, D.c, 'tpd-f') + leg(7, -8, D.c, 'tpd-b') + '<path d="M7-15L11.500-11.500L8-10.500Z" fill="' + D.b + '"/>' + head(12, -15) + '</g></g>'
      + '<g class="tpd-sit"><g class="tpd-wag"><path d="M-6-1.500Q-11-1.500-13-5.500" stroke="' + D.c + '" stroke-width="2.200" stroke-linecap="round" fill="none"/></g><path d="M-7.500 0Q-9.500-7-3.500-12Q0-15.500 3.500-15Q7-12 5.500-6L5.500 0H3L2-5Q0-1 2 0Z" fill="' + D.c + '"/><path d="M5-13Q7-9 5.500-4.500Q3-8 3-12Z" fill="' + D.l + '"/><path d="M-6 0Q-7-5-2-5.500Q1.500-4 .5 0Z" fill="' + D.d + '" opacity=".35"/><path d="M5 0H7.200M.5 0H3.500" stroke="' + D.l + '" stroke-width="1.800" stroke-linecap="round"/><path d="M1.500-15.500L7-13.500L4.200-10.500Z" fill="' + D.b + '"/>' + head(4.500, -18) + '</g>'
      + '</g></g></g>';
    // the namesake: a bluebird perched on the deck rail
    var bd = eve ? ['#4a5f94','#36476f','#b06a48','#d5cdd0'] : ['#3f7fc4','#2c5f9b','#d9824a','#f6efe4'];
    m += '<g transform="translate(303 140.500) scale(-.85 .85)"><g class="sg-bob" style="animation-duration:3.500s"><path d="M-5 0L-12 4L-11 1.500L-5-3Z" fill="' + bd[1] + '"/><path d="M-7-2Q-5-9 1-9.500Q6-9 5.500-4Q4 .8-1 .8Q-5 .8-7-2Z" fill="' + bd[0] + '"/><path d="M5.500-5Q5 .6-.500 .8Q1-4 3.500-6Z" fill="' + bd[2] + '"/><path d="M-6-2Q-4-7 0-6Q0-2-6-2Z" fill="' + bd[1] + '"/><circle cx="3.500" cy="-9.500" r="3.400" fill="' + bd[0] + '"/><path d="M6.500-10.300L9.600-9.300L6.500-8.600Z" fill="#3a2f2a"/><circle cx="4.600" cy="-10.200" r=".7" fill="#141018"/><path d="M-1 .8V2.500M1 .8V2.500" stroke="#3a2f2a" stroke-width=".7"/></g></g>';
    if (eve) m += [[397,82,26,30],[418,104,24,16],[374,92,14,28],[408,140,28,20],[369,142,18,18],[415,182,20,16]].map(function(g, j){ return '<ellipse class="sg-glow" style="animation-delay:' + (j * .7).toFixed(1) + 's" cx="' + g[0] + '" cy="' + g[1] + '" rx="' + g[2] + '" ry="' + g[3] + '" fill="url(#tpl)" opacity=".45"/>'; }).join('')
      + '<circle class="sg-glow" cx="336.500" cy="143.500" r="9" fill="url(#tpl)"/><ellipse class="sg-glow" style="animation-delay:.6s" cx="560" cy="220" rx="25" ry="17" fill="url(#tpl)" opacity=".75"/>';
    else m += '<g class="sg-glide"><path d="M0 0q8-7 16 0q8-7 16 0" fill="none" stroke="#33333b" stroke-width="1.800" stroke-linecap="round" transform="translate(236 60) scale(.75)"/></g>';
    return [b, m];
  }
};
