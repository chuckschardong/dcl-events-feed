/* Your Home look: Runnin' Down A Dream (ROADMAP GD41). Drawn from the owner's photos, all in code (no photo is used or stored here).
   A look file sets HOME_LOOKS['<id>'] = { name, css, emblem, divider, scene(S, F, T, eve) }.
   scene() returns [still art, moving parts] on the same 800x260 canvas as the ready-made themes. Phones show x 175 to 625.
   eve = true from sunset to early morning. The house number, neighbors and people are left out on purpose. */
(window.HOME_LOOKS = window.HOME_LOOKS || {})['runnin-down-a-dream'] = {
  name: 'Runnin\' Down A Dream',
  // Colors from the house: plum metal roof, slate siding, cedar deck, string-light gold, warm white rails
  css: '[data-theme="home"]{--primary:#5a2540;--hero1:#5a2540;--hero2:#7c3a5c;--hero3:#a3562f;--accent:#a04e26;--accent-soft:#f7e7dc;--gold:#dc9a2e;--gold-soft:#fcf1da;--gold-ink:#7d5210;'
    + '--bg:#f7f3ee;--card:#fffdfa;--ink:#2b2730;--muted:#665f6b;--line:#e6dcd6;--nav-bg:rgba(247,243,238,.94);--chip-bg:#fffdfa;--btn-bg:#5a2540;--btn-ink:#fff;--head-font:Fraunces,Georgia,serif;--radius:14px}',
  emblem: '<path d="M-19-1L-14-12H14L19-1Z" class="sg-c-ink"/><rect x="-17" y="-17" width="5" height="22" class="sg-c-gold"/><rect x="-15" y="0" width="30" height="9" class="sg-c-ac"/><path d="M-8 2h5v7h-5zM3 2h5v7h-5z" class="sg-c-bgf"/><path d="M-19 10H19M-16 10v6M-5 10v6M5 10v6M16 10v6" class="sg-c-ln"/>',
  divider: '<path d="M0 4Q55 24 110 4Q165 24 220 4Q275 24 330 4" class="sg-d-ln"/>' + [[22, 14], [55, 18], [88, 14], [132, 14], [165, 18], [198, 14], [242, 14], [275, 18], [308, 14]].map(function(p){ return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3.6" class="sg-d-g" style="stroke:none;fill:var(--gold)"/>'; }).join(''),
  scene: function(S, F, T, eve){
    var win = S === 'winter', fall = S === 'fall', r = T.rand(12), i, b = '', m = '';
    var P = eve ? { sky: ['#4f6484','#8a86a0','#d9a5a0','#f3cdb0'], hill: win ? '#5d6c86' : '#34443f', hill2: win ? '#74839b' : '#2a3833', trees: win ? ['#6f7f97','#8593a8'] : fall ? ['#6b4a34','#7d4a30','#54472f'] : ['#2f4038','#3a4d3e','#273630'],
        lawn: win ? ['#c3cce0','#97a4c0'] : fall ? ['#77743f','#4c4f30'] : ['#5d7a40','#36502f'], pine: '#1f2c2b', pineSnow: '#a9b6cc', roof: '#54385a', rib: '#76587c', wall: '#4e4e5b', batten: '#403f4b', trim: '#d9c9c0', deck: '#6b432f', under: '#1d1b20', post: '#7a5a44', rail: '#e3dfe8', glass: '#ffc65e', stone: ['#8b7f78','#74696a','#9b8f86','#665d62'], snow: '#dfe6f3', tan: '#a8805f' }
      : { sky: win ? ['#9fbfdf','#dce8f2','#f1efe9'] : ['#6faee2','#a9d0ef','#e4eff3'], hill: win ? '#93a6b2' : fall ? '#a8683a' : '#4f7a45', hill2: win ? '#7f95a3' : fall ? '#8c5a35' : '#3d6639', trees: win ? ['#a9b7c0','#8c9da8'] : fall ? ['#c9702f','#d9962f','#b14a2c','#6f7a3d'] : S === 'spring' ? ['#7fb35f','#98c574','#5f9850'] : ['#4c7d42','#5d8f4c','#3b6839'],
        lawn: win ? ['#f7fafc','#dbe6ee'] : fall ? ['#a9ac57','#8b8f45'] : ['#92bd55','#6f9f42'], pine: '#2f4f40', pineSnow: '#ffffff', roof: '#84385e', rib: '#a45c80', wall: '#66798a', batten: '#566877', trim: '#f3ece0', deck: '#a4623a', under: '#3d3a35', post: '#b48a5e', rail: '#ffffff', glass: '#3d4c58', stone: ['#b9aa98','#9c8d7e','#cdbfae','#8d8177'], snow: '#ffffff', tan: '#c39a72' };
    function rc(x, y, w, h, f, x2){ return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + f + '"' + (x2 || '') + '/>'; }
    function ln(d, c, w, x2){ return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '"' + (x2 || '') + '/>'; }
    // --- sky ---
    b += '<defs>' + T.grad('hls', P.sky) + T.grad('hlg', P.lawn) + '<radialGradient id="hlw"><stop offset="0" stop-color="#ffb545" stop-opacity=".85"/><stop offset="1" stop-color="#ffb545" stop-opacity="0"/></radialGradient>'
      + '<filter id="hls3" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="3"/></filter><filter id="hls2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.3"/></filter><filter id="hlc" x="-5%" y="-20%" width="110%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".012 .03" numOctaves="3" seed="5" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="46" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="4.5"/></filter>'
      + '<filter id="hlp" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="7" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="1.7" xChannelSelector="R" yChannelSelector="G"/></filter></defs>' + rc(0, 0, 800, 260, 'url(#hls)');
    if (eve) {   // the streaked pink sky in the evening photo
var wisp = [[60,4,330,112,'#f0a39c',13,.6],[190,-6,372,104,'#f3b6a6',11,.55],[-10,40,190,104,'#e59aa2',12,.5],[330,2,420,92,'#e9a2a4',10,.4],[600,2,452,96,'#f4b9a4',13,.5],[700,18,540,92,'#eaa6a6',10,.42],[820,44,600,104,'#f49c86',15,.75],[820,74,660,108,'#f7b596',9,.6]];
      b += '<g filter="url(#hlc)">' + wisp.map(function(w){ var o = '', mx = (w[0] + w[2]) / 2 + (w[2] > w[0] ? 26 : -26), my = (w[1] + w[3]) / 2 - 16;
        for (var k = 0; k < 4; k++) { var d = (k - 1.5) * w[5] * 1.25, t = w[5] * (.5 + r() * .5); o += '<path d="M' + (w[0] + d) + ' ' + w[1] + 'Q' + (mx + d * .8).toFixed(0) + ' ' + (my - t).toFixed(0) + ' ' + (w[2] + d * .25).toFixed(0) + ' ' + (w[3] - k * 5) + 'Q' + (mx + d * .8 - t * .5).toFixed(0) + ' ' + (my + t).toFixed(0) + ' ' + (w[0] + d) + ' ' + w[1] + 'Z" fill="' + w[4] + '" opacity="' + (w[6] * (.55 + r() * .45)).toFixed(2) + '"/>'; } return o; }).join('') + '</g>';
      for (i = 0; i < 26; i++) { var st = '<circle cx="' + (r() * 800).toFixed(0) + '" cy="' + (r() * 60).toFixed(0) + '" r="' + (.5 + r() * .7).toFixed(1) + '" fill="#fff" opacity=".7"'; if (i % 4) b += st + '/>'; else m += st.replace('<circle', '<circle class="sg-twinkle" style="animation-delay:' + (i * .3) + 's"') + '/>'; }
    } else {
      b += '<g fill="#fff"' + T.W1 + '><ellipse cx="640" cy="66" rx="96" ry="17" opacity=".85"/><ellipse cx="710" cy="50" rx="70" ry="17" opacity=".8"/><ellipse cx="240" cy="34" rx="58" ry="8" opacity=".6"/></g>';
      m += '<g class="sg-drift" opacity=".7"><ellipse cx="90" cy="52" rx="46" ry="8" fill="#fff"/><ellipse cx="122" cy="45" rx="28" ry="8" fill="#fff"/></g>';
    }
    // --- wooded hill behind the house ---
    b += '<path d="M-10 150Q90 134 200 138T400 130T560 104T690 84T810 92V230H-10Z" fill="' + P.hill + '"/><path d="M-10 150Q90 134 200 138T400 130T560 104T690 84T810 92V230H-10Z" fill="' + P.hill2 + '"' + T.W1 + '/><g' + T.W2 + '>';
    for (i = 0; i < 90; i++) { var hx = i * 9 + r() * 6, hy = hx < 400 ? 143 - hx * .02 : hx < 690 ? 135 - (hx - 400) * .16 : 90 + (hx - 690) * .06; b += '<circle cx="' + hx.toFixed(0) + '" cy="' + (hy + r() * 13).toFixed(0) + '" r="' + (6 + r() * 6).toFixed(1) + '" fill="' + P.trees[i % P.trees.length] + '"/>'; }
    for (i = 0; i < 60; i++) { var gx = 470 + r() * 340; b += '<circle cx="' + gx.toFixed(0) + '" cy="' + (130 + r() * 42).toFixed(0) + '" r="' + (7 + r() * 6).toFixed(1) + '" fill="' + P.trees[(i + 1) % P.trees.length] + '" opacity=".9"/>'; }
    if (S === 'spring') for (i = 0; i < 16; i++) b += '<circle cx="' + (470 + r() * 330).toFixed(0) + '" cy="' + (126 + r() * 40).toFixed(0) + '" r="4.5" fill="#f2b4c6" opacity="' + (eve ? .45 : .9) + '"/>';
    b += T.pines(176, 9, 6, P.pine, 40, 230, win ? P.pineSnow : null, 580) + '</g>';
    // --- lawn, rising gently to the right as it does at the house ---
    b += '<path d="M-10 190Q200 184 420 186T810 170V270H-10Z" fill="' + P.lawn[0] + '"/><path d="M-10 190Q200 184 420 186T810 170V320H-10Z" fill="url(#hlg)"/>';
    if (!win) { b += '<g stroke="' + (eve ? '#4a6637' : fall ? '#7d8240' : '#5f9038') + '" stroke-width="1.2" stroke-linecap="round" opacity=".55">'; for (i = 0; i < 110; i++) { var lx = r() * 800, ly = 206 + r() * 52; b += '<path d="M' + lx.toFixed(0) + ' ' + ly.toFixed(0) + 'l1.4-4"/>'; } b += '</g>'; }
    // --- the big spruce at the chimney end ---
    function spruce(x, y, h, w){ var o = rc(x - 3, y - 8, 6, 14, eve ? '#2a2020' : '#5a4636'), n = 8; for (var k = 0; k < n; k++) { var ty = y - 4 - k * (h - 16) / n, ww = w * (1 - k / (n + .6)) / 2, hh = h / n * 1.75; o += '<path d="M' + x + ' ' + (ty - hh).toFixed(1) + 'Q' + (x + ww * .4).toFixed(1) + ' ' + (ty - hh * .3).toFixed(1) + ' ' + (x + ww).toFixed(1) + ' ' + (ty + 2).toFixed(1) + 'Q' + x + ' ' + (ty - 5).toFixed(1) + ' ' + (x - ww).toFixed(1) + ' ' + (ty + 2).toFixed(1) + 'Q' + (x - ww * .4).toFixed(1) + ' ' + (ty - hh * .3).toFixed(1) + ' ' + x + ' ' + (ty - hh).toFixed(1) + 'Z" fill="' + (k % 2 ? P.pine : (eve ? '#273735' : '#3a5f4c')) + '"/>' + (win ? '<path d="M' + (x + ww * .1).toFixed(1) + ' ' + (ty - hh * .55).toFixed(1) + 'Q' + (x + ww * .5).toFixed(1) + ' ' + (ty - hh * .2).toFixed(1) + ' ' + (x + ww * .9).toFixed(1) + ' ' + (ty + 1).toFixed(1) + '" fill="none" stroke="' + P.pineSnow + '" stroke-width="3" stroke-linecap="round" opacity=".9"/>' : ''); } return o; }
    b += '<g' + T.W2 + '>' + spruce(110, 204, 118, 66) + spruce(166, 206, 168, 86) + '</g>';
    // ================= the house =================
    var h = '';
    // garage end
    h += '<path d="M462 142L480 119H550L570 142Z" fill="' + P.roof + '"/>'; for (i = 0; i < 12; i++) h += ln('M' + (482 + i * 5.8) + ' 119L' + (466 + i * 8.9).toFixed(1) + ' 142', P.rib, .8, ' opacity=".7"');
    h += rc(468, 143, 98, 49, P.wall); for (i = 1; i < 16; i++) h += rc(468 + i * 6.1, 143, .9, 49, P.batten); h += rc(462, 141.5, 109, 2.6, P.trim) + rc(541, 158, 14, 32, eve ? '#8d8a90' : '#dfe4e6') + rc(468, 188, 98, 6, eve ? '#55535a' : '#a7a49c');
    // main house wall, battens, trim
    h += rc(214, 136, 242, 46, P.wall); for (i = 1; i < 40; i++) h += rc(214 + i * 6.05, 136, .9, 46, P.batten);
    // glass doors and windows, as they sit on the real house
    var G = [[230, 143, 34, 37, 1], [290, 143, 33, 37, 1], [336, 144, 17, 20], [364, 144, 12, 18], [400, 144, 32, 36, 1]];
    G.forEach(function(g){ h += rc(g[0] - 1.8, g[1] - 1.8, g[2] + 3.6, g[3] + 3.6, P.trim) + rc(g[0], g[1], g[2], g[3], P.glass) + (eve ? rc(g[0], g[1] + g[3] * .55, g[2], g[3] * .45, '#e8923a', ' opacity=".45"') : '<path d="M' + (g[0] + 2) + ' ' + (g[1] + g[3]) + 'L' + (g[0] + g[2] * .5) + ' ' + g[1] + 'H' + (g[0] + g[2] * .75) + 'L' + (g[0] + g[2] * .3) + ' ' + (g[1] + g[3]) + 'Z" fill="#a9c6d8" opacity=".35"/>') + (g[4] ? rc(g[0] + g[2] / 2 - .9, g[1], 1.8, g[3], P.trim) : rc(g[0], g[1] + g[3] / 2 - .6, g[2], 1.2, P.trim)); });
    h += rc(275, 150, 4, 6, eve ? '#ffe2a0' : '#2b2b2f');
    // metal roof with standing seams and the snow guard line
    h += '<path d="M206 137L222 106H440L460 137Z" fill="' + P.roof + '"/>'; for (i = 0; i <= 36; i++) h += ln('M' + (223 + i * 6).toFixed(1) + ' 106L' + (208 + i * 6.95).toFixed(1) + ' 137', P.rib, .8, ' opacity=".75"');
    h += ln('M210.5 130.5H456', eve ? '#3f2a44' : '#5d2443', 1.6) + ln('M222 106H440', P.rib, 1.6) + rc(205, 136, 256, 3, P.trim);
    if (win) h += '<path d="M209 131Q214 118 221 104Q330 100 441 104L455 131Q440 128 425 131T390 130T350 132T305 130T262 132T230 130T209 131Z" fill="' + P.snow + '"/><path d="M465 139L479 117Q515 114 551 117L567 139Q550 136 535 139T500 138T465 139Z" fill="' + P.snow + '"/>';
    // stone chimney, full height on the left end
    h += rc(203, 92, 17, 102, P.stone[1]); for (var cy = 0; cy < 13; cy++) for (var cx = 0; cx < 3; cx++) h += '<rect x="' + (203.6 + cx * 5.5 + (cy % 2 ? -1 : .6) + r()).toFixed(1) + '" y="' + (93 + cy * 7.7).toFixed(1) + '" width="' + (4.2 + r() * 1.4).toFixed(1) + '" height="' + (5.6 + r() * 1.2).toFixed(1) + '" rx="1.8" fill="' + P.stone[Math.floor(r() * 4)] + '"/>';
    h += rc(201, 89, 21, 4, win ? P.snow : P.stone[0]) + rc(207, 83, 9, 6, eve ? '#6d5550' : '#b0643f');
    // under the deck, posts, deck edge
    h += '<path d="M214 184H480V200H214Z" fill="' + P.under + '" opacity=".88"/>' + [207, 246, 288, 376, 412, 448, 481].map(function(x){ return rc(x, 184, 3, 22, P.post); }).join('') + rc(203, 179, 284, 6.5, P.deck) + rc(203, 179, 284, 1.4, eve ? '#8a5a40' : '#c07c4e');
    // umbrella and table on the deck
    h += rc(246.4, 131, 1.8, 48, eve ? '#5a4030' : '#7a5a40') + (win ? '<path d="M244.5 132Q247.3 124 250 132L251 160Q247 164 243.5 160Z" fill="' + P.tan + '"/>' : '<path d="M217 142Q230 129 247 126Q265 129 278 142Q262 138 247 139Q232 138 217 142Z" fill="' + P.tan + '"/><path d="M247 126Q240 131 236 139M247 126Q255 131 259 139" fill="none" stroke="' + (eve ? '#7f5c42' : '#9c7750') + '" stroke-width="1"/>') + rc(234, 168, 27, 2, eve ? '#4a3428' : '#6b4a33');
    // white rails
    var rail = rc(204, 163, 114, 2, P.rail) + rc(348, 163, 137, 2, P.rail) + rc(204, 176, 114, 1.4, P.rail) + rc(348, 176, 137, 1.4, P.rail);
    for (i = 0; i < 28; i++) rail += rc((207 + i * 4).toFixed(1), 164, 1.1, 13, P.rail); for (i = 0; i < 34; i++) rail += rc((351 + i * 4).toFixed(1), 164, 1.1, 13, P.rail);
    [203, 260, 316, 347, 393, 439, 483].forEach(function(x){ rail += rc(x, 159, 3.4, 21, P.rail) + rc(x - .7, 157.6, 4.8, 2, win ? P.snow : P.rail); });
    h += rail;
    // steps down to the lawn
    for (i = 0; i < 6; i++) h += rc((318.5 - i * 1.1).toFixed(1), 182 + i * 5, (29 + i * 2.2).toFixed(1), 2.4, win ? P.snow : eve ? '#8a6248' : '#b98d62') + (i < 5 ? rc((319 - i * 1.1).toFixed(1), 184.4 + i * 5, (28 + i * 2.2).toFixed(1), 2.6, P.under, ' opacity=".28"') : '');
    h += '<path d="M316 160L307 196V212H310V198L319 164Z" fill="' + P.rail + '"/><path d="M350 160L359 196V212H356V198L347 164Z" fill="' + P.rail + '"/>';
    for (i = 1; i < 6; i++) h += rc((318 - i * 1.7).toFixed(1), (164 + i * 6).toFixed(1), 1, 13, P.rail) + rc((347 + i * 1.7).toFixed(1), (164 + i * 6).toFixed(1), 1, 13, P.rail);
    h += rc(306.5, 193, 4, 19, P.rail) + rc(355.5, 193, 4, 19, P.rail);
    // white pergola
    h += rc(491, 153, 3.4, 48, P.rail) + rc(556, 153, 3.6, 53, P.rail) + rc(520, 155, 3, 44, P.rail, ' opacity=".9"') + rc(485, 151, 81, 3.4, P.rail) + rc(489, 146.5, 72, 2, P.rail); for (i = 0; i < 10; i++) h += rc(488 + i * 8, 146, 2, 7, P.rail);
    if (win) h += '<path d="M486 146Q525 142 564 146V148H486Z" fill="' + P.snow + '"/>';
    // hot tub under the pergola, lid off: cedar sides, water, corner step
    h += rc(496, 181, 36, 21, eve ? '#a2562b' : '#96532f', ' rx="2"') + [501.5, 507, 512.5, 518, 523.5, 528].map(function(x){ return rc(x, 184, .9, 17, eve ? '#743a1c' : '#6f3a22'); }).join('')
      + '<path d="M494 182Q494 176 500 176H528Q534 176 534 182Q534 185 530 185H498Q494 185 494 182Z" fill="' + (win ? P.snow : eve ? '#d8cfd2' : '#e9e6e0') + '"/><path d="M498 181Q499 178 503 178H525Q529 178 530 181Q529 183.4 525 183.4H503Q499 183.4 498 181Z" fill="' + (eve ? '#58d0d6' : '#4fb0c6') + '"/>'
      + ln('M503 180.4q3-1.2 6 0t6 0t6 0', '#ffffff', .8, ' opacity=".8"') + rc(532, 196, 9, 6, eve ? '#7d4224' : '#7d472c', ' rx="1"');
    // two white lawn chairs and the fire ring
    function chair(x, f){ var c = P.rail, d = eve ? '#b9b4c6' : '#cfd6da'; return '<g transform="translate(' + x + ' 213) scale(' + f + ' 1)"><path d="M-9-19Q-5-23-1-19L4-5L-3-4Z" fill="' + c + '"/><path d="M-6-19L0-5M-3-20L2-5" stroke="' + d + '" stroke-width=".8"/><path d="M-5-6H11L12-3H-4Z" fill="' + c + '"/><path d="M-6-11H10V-9H-6Z" fill="' + c + '"/><path d="M8-10V2H10V-10ZM-4-6L-7 2H-4L-1-5Z" fill="' + d + '"/></g>'; }
    h += '<g transform="translate(-27 9)"><ellipse cx="594" cy="214" rx="15" ry="3.6" fill="' + (win ? '#b9c2cb' : eve ? '#5b5650' : '#b9b2a5') + '"/>' + rc(586, 208, 16, 6, '#3a3230', ' rx="2"') + chair(570, 1) + chair(619, -1) + '</g>';   // moved in so phones show the whole fire ring
    // a small scruffy dog on the lawn, watching the fire (the tail is in the moving layer)
    var dg = eve ? ['#8f8a92','#6d6872','#cfc9cc','#a33f4a'] : ['#8c8884','#67635f','#e2dcd3','#c23b46'];
    h += '<g transform="translate(503 230)"><path d="M-6 0V-6H-3.6V0ZM-2.6 0V-5H-.4V0ZM4 0V-6H6.2V0ZM7.2 0V-6H9.2V0Z" fill="' + dg[1] + '"/><path d="M-7.5-6Q-8.5-12-3-11.8L6-12Q11-12 10.5-6Q9.5-3.4 6-4L3-3.4L0-4.3L-3-3.5Q-7-3.2-7.5-6Z" fill="' + dg[0] + '"/>'
      + '<path d="M7-10L8.5-16L13-17.5L16.5-14.5L15-10L10.5-7.5Z" fill="' + dg[0] + '"/><path d="M8.8-15.5L7.6-20.5L12-17.5Z" fill="' + dg[1] + '"/><path d="M12.2-17.3L13.4-20.6L15.2-16Z" fill="' + dg[1] + '"/><path d="M13.5-14.3L18.6-13.6L18.2-11.4L17-9.3L15.6-10.6L14-9.6Z" fill="' + dg[2] + '"/><circle cx="18.5" cy="-13.3" r="1" fill="#1d1a1c"/><circle cx="13.8" cy="-14.8" r=".8" fill="#1d1a1c"/><path d="M8.2-11.5L11.5-8.2" stroke="' + dg[3] + '" stroke-width="1.7"/></g>';
    // stepping stones
    if (!win) h += [[322, 217], [337, 217], [328, 222], [344, 222]].map(function(q){ return rc(q[0], q[1], 12, 3.4, eve ? '#85706a' : '#d3b3a0', ' rx="1"'); }).join('');
    b += (eve ? '<ellipse cx="526" cy="176" rx="62" ry="34" fill="url(#hlw)" opacity=".75"/>' : '') + '<g filter="url(#hlp)">' + h + '</g>';
    if (win) b += '<path d="M-10 246Q240 232 470 242T810 230V270H-10Z" fill="' + P.snow + '" opacity=".85"' + T.W1 + '/>';
    if (fall && !eve) { b += '<g' + T.W2 + '>'; for (i = 0; i < 46; i++) b += '<ellipse cx="' + (r() * 800).toFixed(0) + '" cy="' + (214 + r() * 42).toFixed(0) + '" rx="3" ry="1.6" fill="' + ['#d9802e','#c9472a','#e0a63a'][i % 3] + '"/>'; b += '</g>'; }
    // ================= what moves =================
    m += '<g filter="url(#hls3)"><g class="sg-smoke"><circle cx="211" cy="76" r="5" fill="#e9e4dc" opacity="' + (win || eve ? .6 : .3) + '"/><circle cx="217" cy="62" r="7" fill="#e9e4dc" opacity="' + (win || eve ? .42 : .2) + '"/><circle cx="225" cy="46" r="9" fill="#e9e4dc" opacity="' + (win || eve ? .3 : .12) + '"/></g></g>';
    var fire = '<g transform="translate(594 210) scale(' + (eve ? 1 : .7) + ') translate(-594 -209)"><path d="M588 209Q586 201 591 197Q591 202 594 194Q599 200 598 203Q601 201 601 209Z" fill="#f0742a"/><path d="M591 209Q590 204 594 200Q598 204 597 209Z" fill="#ffd166"/></g>';
    var bulbs = [[494,156],[502,160],[511,161.5],[520,159],[529,161.5],[538,163],[547,161],[555,156.5],[506,154.5],[533,156],[545,155.5]];
    if (eve) {
      b += '<ellipse cx="567" cy="221" rx="40" ry="11" fill="url(#hlw)" opacity=".8"/>' + ln('M493 155Q507 166 521 157Q539 169 557 155', '#4a3a30', .7);
      m += G.map(function(g, k){ return '<ellipse class="sg-glow" style="animation-delay:' + (k * .7) + 's" cx="' + (g[0] + g[2] / 2) + '" cy="' + (g[1] + g[3] / 2) + '" rx="' + (g[2] * .95) + '" ry="' + (g[3] * .72) + '" fill="url(#hlw)" opacity=".5"/>'; }).join('')
        + bulbs.map(function(p, k){ return '<g class="sg-twinkle" style="animation-delay:' + (k * .37).toFixed(2) + 's;animation-duration:4.5s"><circle cx="' + p[0] + '" cy="' + p[1] + '" r="4.6" fill="#ffb43c" opacity=".35"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="1.7" fill="#fff0b8"/></g>'; }).join('')
        + [204.7, 261.7, 317.7, 348.7, 394.7, 440.7, 484.7].map(function(x){ return '<circle cx="' + x + '" cy="157" r="3.4" fill="#e9e4ff" opacity=".35"/><circle cx="' + x + '" cy="157" r="1.3" fill="#fff"/>'; }).join('')
        + '<ellipse class="sg-glow" cx="567" cy="212" rx="22" ry="16" fill="url(#hlw)" opacity=".7"/>';
    } else m += bulbs.map(function(p){ return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="1.2" fill="#f1d9a0"/>'; }).join('') + '<g class="sg-glide"><path d="M0 0q8-7 16 0q8-7 16 0" fill="none" stroke="#3a3a42" stroke-width="1.8" stroke-linecap="round" transform="translate(350 58) scale(.7)"/></g>';
    m += '<g transform="translate(503 230)"><g class="sg-tail" style="animation-duration:.9s"><path d="M-7-9.5Q-11-12-11.5-16.5" fill="none" stroke="' + dg[1] + '" stroke-width="2" stroke-linecap="round"/></g></g>'
      + '<g filter="url(#hls2)">' + [[504,0],[514,1.7],[524,.9]].map(function(q){ return '<g class="sg-smoke">' + [[0,174,3.4,.75],[2,167,4.6,.55],[-1,158,6,.35]].map(function(c, k){ return '<circle style="animation-delay:' + (q[1] + k * 1.6).toFixed(1) + 's" cx="' + (q[0] + c[0]) + '" cy="' + c[1] + '" r="' + c[2] + '" fill="#fff" opacity="' + c[3] + '"/>'; }).join('') + '</g>'; }).join('') + '</g>';
    return [b, m + '<g transform="translate(-27 9)"><g class="sg-sway" style="animation-duration:1.6s"' + (eve ? '' : ' opacity=".9"') + '>' + fire + '</g></g>'];
  }
};
