/*
 * Robbery on the Polar Express - full-body characters, "vintage storybook" style.
 * The heads come from Retratos (js/retratos.js); the bodies are drawn here.
 * Classic JavaScript (ES5): no modules, no arrow functions, no template strings.
 *
 * Coordinates: 1 unit = 1 cm of real height. Origin at the feet, negative y goes up.
 */
var Figuras = (function () {

  var INK = '#3a2418';
  var LW = 0.55;            // outline width
  var OFF = 'translate(0.28 0.18)';

  function n(v) { return String(Math.round(v * 100) / 100); }
  function P(x, y) { return n(x) + ' ' + n(y); }

  function shape(d, fill, line) {
    var s = '';
    if (fill !== 'none') { s += '<path d="' + d + '" fill="' + fill + '"/><path d="' + d + '" fill="url(#vol)"/>'; }
    if (line !== false) {
      s += '<path d="' + d + '" fill="none" stroke="' + INK + '" stroke-width="' + LW + '" stroke-linejoin="round" stroke-linecap="round" transform="' + OFF + '" opacity="0.85"/>';
    }
    return s;
  }
  function stroke(d, colour, w) {
    return '<path d="' + d + '" fill="none" stroke="' + colour + '" stroke-width="' + n(w) + '" stroke-linecap="round"/>';
  }
  function dot(x, y, r, fill) {
    return '<circle cx="' + n(x) + '" cy="' + n(y) + '" r="' + n(r) + '" fill="' + fill + '" stroke="' + INK + '" stroke-width="0.25"/>';
  }

  // ---------- body measurements ----------

  var SKIN = { ewan: '#f0cdb0', ander: '#f6d6c2', adelyn: '#f3d2bb', papi: '#e3b994', mami: '#f0caaf', maria: '#e7bf9c', santi: '#e1b38e', whistle: '#eec4a2', santa: '#f0c4a4' };

  var BODY = {
    papi:    { H: 175, head: 36, chin: 362, sw: 44, hw: 36, kind: 'adult' },
    mami:    { H: 165, head: 35, chin: 362, sw: 37, hw: 35, kind: 'adult' },
    adelyn:  { H: 127, head: 33, chin: 358, sw: 30, hw: 27, kind: 'kid' },
    ewan:    { H: 123, head: 33, chin: 360, sw: 32, hw: 29, kind: 'kid' },
    ander:   { H: 85,  head: 30, chin: 360, sw: 25, hw: 24, kind: 'small' },
    maria:   { H: 165, head: 34, chin: 360, sw: 35, hw: 33, kind: 'adult' },
    santi:   { H: 178, head: 35, chin: 374, sw: 42, hw: 34, kind: 'adult' },
    whistle: { H: 186, head: 37, chin: 392, sw: 50, hw: 54, kind: 'adult' },
    santa:   { H: 180, head: 37, chin: 392, sw: 50, hw: 56, kind: 'adult' }
  };

  function geometry(id) {
    var b = BODY[id];
    var g = { H: b.H, sw: b.sw, hw: b.hw };
    g.k = b.head / 280;                        // portrait units -> cm
    g.chinY = -b.H + b.head * 0.97;
    g.sy = g.chinY + (b.kind === 'adult' ? 4 : 2.5);   // shoulder line
    g.legLen = b.H * (b.kind === 'small' ? 0.36 : (b.kind === 'kid' ? 0.44 : 0.47));
    g.hy = -g.legLen;                          // hip line
    g.aw = b.kind === 'adult' ? 8.5 : (b.kind === 'kid' ? 7 : 6);   // arm width
    g.shoeH = b.kind === 'adult' ? 6 : 4.5;
    g.chin = b.chin;
    return g;
  }

  // ---------- body parts ----------

  // Torso from the shoulders down to bottomY. belly > 0 makes the sides round (Mr. Whistle).
  function torso(g, bottomY, bottomW, belly) {
    var sw = g.sw, sy = g.sy, r = sw * 0.2, bw = bottomW || g.hw, by = bottomY || g.hy, b = belly || 0;
    var mid = sy + (by - sy) * 0.5;
    return 'M ' + P(-sw / 2 + r, sy) + ' Q ' + P(-sw / 2, sy) + ' ' + P(-sw / 2, sy + r) +
      ' C ' + P(-sw / 2 - b, mid) + ' ' + P(-bw / 2 - b * 0.6, by - (by - sy) * 0.15) + ' ' + P(-bw / 2, by) +
      ' L ' + P(bw / 2, by) +
      ' C ' + P(bw / 2 + b * 0.6, by - (by - sy) * 0.15) + ' ' + P(sw / 2 + b, mid) + ' ' + P(sw / 2, sy + r) +
      ' Q ' + P(sw / 2, sy) + ' ' + P(sw / 2 - r, sy) + ' Z';
  }

  function legs(g, colour, opts) {
    opts = opts || {};
    var lw = g.hw * 0.4, gap = g.hw * 0.06, top = g.hy - 2, bottom = -g.shoeH * 0.6;
    var s = '';
    var L = 'M ' + P(-gap / 2 - lw, top) + ' L ' + P(-gap / 2, top) + ' L ' + P(-gap / 2 - lw * 0.08, bottom) + ' L ' + P(-gap / 2 - lw * 0.92, bottom) + ' Z';
    var R = 'M ' + P(gap / 2, top) + ' L ' + P(gap / 2 + lw, top) + ' L ' + P(gap / 2 + lw * 0.92, bottom) + ' L ' + P(gap / 2 + lw * 0.08, bottom) + ' Z';
    s += shape(L, colour) + shape(R, colour);
    if (opts.pattern) {
      for (var i = 0; i < 8; i++) {
        var y = top + 4 + i * (bottom - top - 6) / 7;
        s += stroke('M ' + P(-gap / 2 - lw * 0.7, y) + ' l 2.5 0', '#e8e8e8', 0.5) + stroke('M ' + P(gap / 2 + lw * 0.3, y + 2) + ' l 2.5 0', '#e8e8e8', 0.5);
      }
    }
    return s + shoes(g, opts.shoes || '#5b3a24', opts.boots, opts.sole);
  }

  function shoes(g, colour, boots, sole) {
    var lw = g.hw * 0.4, gap = g.hw * 0.06, h = g.shoeH + (boots ? 6 : 0);
    var s = '';
    var sides = [-1, 1];
    for (var i = 0; i < 2; i++) {
      var sd = sides[i];
      var inner = sd * gap / 2, outer = sd * (gap / 2 + lw * 1.12);
      var d = 'M ' + P(inner, 0) + ' L ' + P(inner, -h) + ' L ' + P(sd * (gap / 2 + lw * 0.9), -h) +
        ' C ' + P(sd * (gap / 2 + lw * 0.95), -g.shoeH * 0.7) + ' ' + P(outer, -g.shoeH * 0.6) + ' ' + P(outer, -1) + ' Q ' + P(outer, 0) + ' ' + P(outer - sd * 1.5, 0) + ' Z';
      s += shape(d, colour);
      if (sole) { s += '<rect x="' + n(Math.min(inner, outer)) + '" y="-1.2" width="' + n(Math.abs(outer - inner)) + '" height="1.2" fill="' + sole + '"/>'; }
    }
    return s;
  }

  function neck(g, skin, w) {
    var nw = w || (g.sw * 0.28);
    return shape('M ' + P(-nw / 2, g.chinY - 4) + ' L ' + P(-nw / 2, g.sy + 2) + ' L ' + P(nw / 2, g.sy + 2) + ' L ' + P(nw / 2, g.chinY - 4) + ' Z', skin);
  }

  // One arm in its own group (so it can wave). side: -1 left of the screen, 1 right.
  function arm(id, g, side, o) {
    var aw = g.aw;
    var jx = side * (g.sw / 2 - aw * 0.45), jy = g.sy + aw * 0.45;
    var L = (g.hy - g.sy) * (o.long ? 1.0 : 0.98) + 3;
    var angle = side * -(o.angle || 7);
    var s = '<g id="' + o.p + '-arm' + (side < 0 ? 'L' : 'R') + '" data-x="' + n(jx) + '" data-y="' + n(jy) + '" data-a="' + angle +
      '" transform="translate(' + n(jx) + ' ' + n(jy) + ') rotate(' + angle + ')">';
    var sleeveLen = o.short ? L * 0.38 : L;
    var arm = 'M ' + P(-aw / 2, -aw * 0.3) + ' L ' + P(aw / 2, -aw * 0.3) + ' L ' + P(aw * 0.42, L) + ' L ' + P(-aw * 0.42, L) + ' Z';
    if (o.short) { s += shape('M ' + P(-aw * 0.38, sleeveLen - 1) + ' L ' + P(aw * 0.38, sleeveLen - 1) + ' L ' + P(aw * 0.34, L) + ' L ' + P(-aw * 0.34, L) + ' Z', o.skin); }
    var sleeve = 'M ' + P(-aw / 2, -aw * 0.3) + ' L ' + P(aw / 2, -aw * 0.3) + ' L ' + P(aw * 0.44, sleeveLen) + ' L ' + P(-aw * 0.44, sleeveLen) + ' Z';
    s += shape(o.short ? sleeve : arm, o.sleeve);
    if (o.cuff) { s += shape('M ' + P(-aw * 0.45, sleeveLen - 1.6) + ' L ' + P(aw * 0.45, sleeveLen - 1.6) + ' L ' + P(aw * 0.44, sleeveLen) + ' L ' + P(-aw * 0.44, sleeveLen) + ' Z', o.cuff, false); }
    if (o.stripe) { s += '<rect x="' + n(-aw * 0.1 + side * aw * 0.18) + '" y="' + n(L * 0.2) + '" width="' + n(aw * 0.18) + '" height="' + n(L * 0.62) + '" fill="' + o.stripe + '"/>'; }
    // hand
    s += shape('M ' + P(-aw * 0.42, L - 0.5) + ' C ' + P(-aw * 0.55, L + aw * 0.6) + ' ' + P(-aw * 0.2, L + aw * 0.95) + ' ' + P(0, L + aw * 0.95) +
      ' C ' + P(aw * 0.3, L + aw * 0.95) + ' ' + P(aw * 0.55, L + aw * 0.6) + ' ' + P(aw * 0.42, L - 0.5) + ' Z', o.skin);
    if (o.extra) { s += o.extra(aw, L); }
    s += '</g>';
    return s;
  }

  function waterPistol(aw, L) {
    var y = L + aw * 0.5;
    return shape('M ' + P(-1, y - 1.5) + ' L ' + P(9, y - 1.5) + ' L ' + P(9, y + 1.2) + ' L ' + P(-1, y + 1.2) + ' Z', '#2f8fe0') +
      shape('M ' + P(9, y - 0.8) + ' L ' + P(12.5, y - 0.8) + ' L ' + P(12.5, y + 0.4) + ' L ' + P(9, y + 0.4) + ' Z', '#ff8a1f') +
      shape('M ' + P(2, y - 1.5) + ' C ' + P(2, y - 5) + ' ' + P(6, y - 5) + ' ' + P(6, y - 1.5) + ' Z', '#ff8a1f') +
      shape('M ' + P(0, y + 1.2) + ' L ' + P(2.6, y + 1.2) + ' L ' + P(2.2, y + 4.5) + ' L ' + P(-0.4, y + 4.5) + ' Z', '#ff8a1f');
  }

  // ---------- outfits ----------

  function body(id, g, p) {
    var skin = SKIN[id], s = '', sw = g.sw, sy = g.sy, hy = g.hy;
    var arms = function (o) { o.p = p; o.skin = skin; return arm(id, g, -1, o) + arm(id, g, 1, o); };
    switch (id) {
      case 'papi':
        s += legs(g, '#3a4a66', { shoes: '#f4f2ec', sole: '#d8d4cc' });
        // hood down, behind the neck
        s += shape('M ' + P(-sw * 0.4, sy + 5) + ' C ' + P(-sw * 0.48, sy - 6) + ' ' + P(-12, g.chinY - 4) + ' ' + P(0, g.chinY - 4) +
          ' C ' + P(12, g.chinY - 4) + ' ' + P(sw * 0.48, sy - 6) + ' ' + P(sw * 0.4, sy + 5) + ' Z', '#3d5c7d');
        s += neck(g, skin);
        s += shape(torso(g, hy + 5, g.hw * 1.08), '#34506e');
        for (var i = 1; i < 6; i++) {
          var y = sy + i * (hy + 5 - sy) / 6;
          s += stroke('M ' + P(-sw / 2 + 1, y + 1) + ' Q ' + P(-sw / 4, y - 1) + ' ' + P(-1, y) + ' M ' + P(1, y) + ' Q ' + P(sw / 4, y - 1) + ' ' + P(sw / 2 - 1, y + 1), '#243a52', 0.5);
        }
        s += shape('M ' + P(-6, sy - 2.5) + ' L ' + P(6, sy - 2.5) + ' L ' + P(6.5, sy + 2) + ' L ' + P(-6.5, sy + 2) + ' Z', '#3d5c7d');
        s += shape('M ' + P(-3.5, sy - 2) + ' L ' + P(3.5, sy - 2) + ' L ' + P(0, sy + 1.5) + ' Z', '#8d8f94', false);
        s += stroke('M 0 ' + n(sy) + ' L 0 ' + n(hy + 5), '#c9ccd2', 0.6);
        s += arms({ sleeve: '#34506e' });
        break;
      case 'mami':
        s += legs(g, '#3a5680', { shoes: '#6a4126', boots: true });
        s += neck(g, skin);
        s += shape(torso(g, hy + 2), '#2c2b2f');
        s += shape('M ' + P(-5, g.chinY - 1) + ' L ' + P(5, g.chinY - 1) + ' L ' + P(5.5, sy + 1.5) + ' L ' + P(-5.5, sy + 1.5) + ' Z', '#353438');
        s += arms({ sleeve: '#2c2b2f' });
        s += stroke('M ' + P(-sw * 0.4, sy + 1) + ' L ' + P(sw * 0.36, hy - 1), '#8a5a34', 1.1);
        s += shape('M ' + P(sw * 0.26, hy - 3) + ' L ' + P(sw * 0.26 + 10, hy - 3) + ' L ' + P(sw * 0.26 + 10, hy + 5) + ' L ' + P(sw * 0.26, hy + 5) + ' Z', '#8a5a34');
        break;
      case 'adelyn':
        s += legs(g, '#1f1e22', { shoes: '#d3b2e3', pattern: true });
        s += neck(g, skin);
        s += shape(torso(g, hy + 3), '#cfe0cb');
        s += shape('M ' + P(-5, sy) + ' L ' + P(5, sy) + ' L ' + P(0, sy + 8) + ' Z', '#2b2a2e');
        s += stroke('M 0 ' + n(sy + 8) + ' L 0 ' + n(hy + 3), '#9fb89a', 0.4);
        for (var b = 0; b < 4; b++) { s += dot(1, sy + 11 + b * 5.5, 0.55, '#fbf8ee'); }
        for (var r = 0; r < 5; r++) { for (var q = 0; q < 4; q++) {
          var x = -sw * 0.38 + q * sw * 0.24;
          if (Math.abs(x) < 3) { continue; }
          s += stroke('M ' + P(x, sy + 6 + r * 5.5) + ' l 0.8 1 l 0.8 -1', '#9fb89a', 0.3);
        } }
        s += arms({ sleeve: '#cfe0cb' });
        break;
      case 'ewan':
        s += legs(g, '#4a3a2e', { shoes: '#55667a', sole: '#f2f2ee' });
        s += neck(g, skin);
        s += shape(torso(g, hy + 1.5), '#3b6fa8');
        var st = sy + (hy - sy) * 0.42;
        s += '<rect x="' + n(-sw / 2 + 0.4) + '" y="' + n(st) + '" width="' + n(sw - 0.8) + '" height="2" fill="#a9cbe0"/>';
        s += '<rect x="' + n(-sw / 2 + 0.5) + '" y="' + n(st + 3.2) + '" width="' + n(sw - 1) + '" height="0.9" fill="#a9cbe0"/>';
        s += shape('M ' + P(-5, sy - 1.5) + ' L ' + P(0, sy + 3) + ' L ' + P(-1.6, sy + 5) + ' L ' + P(-6.5, sy + 1) + ' Z', '#c9dfe9');
        s += shape('M ' + P(5, sy - 1.5) + ' L ' + P(0, sy + 3) + ' L ' + P(1.6, sy + 5) + ' L ' + P(6.5, sy + 1) + ' Z', '#c9dfe9');
        s += '<rect x="-1" y="' + n(sy + 3) + '" width="2" height="6" fill="#335f92"/>' + dot(0, sy + 5.5, 0.5, '#fffaf2');
        s += arms({ sleeve: '#3b6fa8', short: true, cuff: '#a9cbe0' });
        break;
      case 'ander':
        s += legs(g, '#2b2a33', { shoes: '#3a3a44', sole: '#dddddd' });
        s += neck(g, skin);
        s += shape('M ' + P(-sw * 0.36, sy + 2) + ' C ' + P(-sw * 0.3, sy - 4) + ' ' + P(sw * 0.3, sy - 4) + ' ' + P(sw * 0.36, sy + 2) + ' Z', '#a83a2e');
        s += shape(torso(g, hy + 2), '#b8423a');
        s += shape('M ' + P(-sw * 0.18, sy) + ' L ' + P(sw * 0.18, sy) + ' L ' + P(sw * 0.15, hy + 2) + ' L ' + P(-sw * 0.15, hy + 2) + ' Z', '#2b2a2e');
        s += stroke('M ' + P(-sw * 0.18, sy + 0.5) + ' L ' + P(-sw * 0.15, hy + 2), '#f2efe8', 0.5) + stroke('M ' + P(sw * 0.18, sy + 0.5) + ' L ' + P(sw * 0.15, hy + 2), '#f2efe8', 0.5);
        s += arms({ sleeve: '#b8423a', cuff: '#a83a2e', extra: null });
        // water pistol in the left hand (redraw the left arm with it)
        s = s.replace(/<g id="[^"]*-armL"[\s\S]*?<\/g>/, arm(id, g, -1, { p: p, skin: skin, sleeve: '#b8423a', cuff: '#a83a2e', extra: waterPistol }));
        break;
      case 'maria':
        s += legs(g, '#55565e', { shoes: '#2a2a2a' });
        s += neck(g, skin);
        s += shape(torso(g, hy + 1), '#6d4a9c');
        // white lab coat, open at the front, down to the knees
        var coatY = hy + g.legLen * 0.42;
        s += shape('M ' + P(-sw / 2 + 6, sy) + ' Q ' + P(-sw / 2, sy) + ' ' + P(-sw / 2, sy + 6) + ' L ' + P(-g.hw / 2 - 3, coatY) + ' L ' + P(-3, coatY) +
          ' L ' + P(-3, sy + 14) + ' L ' + P(-5, sy) + ' Z', '#f1ece0');
        s += shape('M ' + P(sw / 2 - 6, sy) + ' Q ' + P(sw / 2, sy) + ' ' + P(sw / 2, sy + 6) + ' L ' + P(g.hw / 2 + 3, coatY) + ' L ' + P(3, coatY) +
          ' L ' + P(3, sy + 14) + ' L ' + P(5, sy) + ' Z', '#f1ece0');
        s += shape('M ' + P(-5, sy - 0.5) + ' L ' + P(-2.6, sy + 14) + ' L ' + P(-7, sy + 9) + ' L ' + P(-10, sy + 2) + ' Z', '#e4ddcc');
        s += shape('M ' + P(5, sy - 0.5) + ' L ' + P(2.6, sy + 14) + ' L ' + P(7, sy + 9) + ' L ' + P(10, sy + 2) + ' Z', '#e4ddcc');
        s += shape('M ' + P(6, sy + 18) + ' L ' + P(13, sy + 18) + ' L ' + P(13, sy + 25) + ' L ' + P(6, sy + 25) + ' Z', '#e4ddcc');
        s += '<rect x="7" y="' + n(sy + 15.5) + '" width="0.9" height="4" fill="#2f5fa0"/><rect x="8.6" y="' + n(sy + 15) + '" width="0.9" height="4.5" fill="#b8423a"/>';
        s += shape('M ' + P(-14, sy + 18) + ' L ' + P(-8, sy + 18) + ' L ' + P(-8, sy + 22) + ' L ' + P(-14, sy + 22) + ' Z', '#fbf8f0');
        s += '<circle cx="-12.5" cy="' + n(sy + 20) + '" r="1" fill="none" stroke="#2f5fa0" stroke-width="0.4"/>';
        s += arms({ sleeve: '#f1ece0' });
        break;
      case 'santi':
        s += legs(g, '#34445e', { shoes: '#1a1a1a', boots: true });
        s += neck(g, skin);
        s += shape(torso(g, hy + 3, g.hw * 1.04), '#262528');
        s += shape('M ' + P(-5, sy) + ' L ' + P(5, sy) + ' L ' + P(4.5, sy + 5) + ' L ' + P(-4.5, sy + 5) + ' Z', '#6b6b70');
        s += shape('M ' + P(-5.5, sy - 1) + ' L ' + P(0.5, sy + 9) + ' L ' + P(-2, sy + 14) + ' L ' + P(-11, sy + 3) + ' Z', '#1a191c');
        s += shape('M ' + P(5.5, sy - 1) + ' L ' + P(2, sy + 9) + ' L ' + P(6, sy + 12) + ' L ' + P(11, sy + 3) + ' Z', '#1a191c');
        s += stroke('M ' + P(0.5, sy + 9) + ' L ' + P(7, hy + 3), '#c9ccd2', 0.5);
        s += dot(-8, sy + 3, 0.5, '#c9ccd2') + dot(8, sy + 3, 0.5, '#c9ccd2');
        s += '<rect x="' + n(-sw / 2 + 1) + '" y="' + n(hy - 1) + '" width="' + n(sw - 2) + '" height="2.5" fill="#1a191c"/>';
        s += arms({ sleeve: '#262528', stripe: '#d0742e' });
        break;
      case 'whistle':
        s += legs(g, '#1d2a48', { shoes: '#111111' });
        s += neck(g, skin, g.sw * 0.34);
        var coatEnd = hy + g.legLen * 0.38;
        s += shape(torso(g, coatEnd, g.hw * 1.02, 6), '#24365e');
        s += stroke('M 0 ' + n(sy + 4) + ' L 0 ' + n(coatEnd), '#16224a', 0.5);
        for (var k = 0; k < 5; k++) { s += dot(-5, sy + 7 + k * 8, 1, '#d9b445') + dot(5, sy + 7 + k * 8, 1, '#d9b445'); }
        s += stroke('M ' + P(-5, sy + 23) + ' Q ' + P(2, sy + 30) + ' ' + P(9, sy + 22), '#d9b445', 0.5);
        s += '<rect x="' + n(-sw / 2 - 3) + '" y="' + n(hy - 2) + '" width="' + n(sw + 6) + '" height="1.6" fill="#16224a"/>';
        // tartan scarf
        s += shape('M ' + P(-9, sy - 3) + ' Q ' + P(0, sy + 2) + ' ' + P(9, sy - 3) + ' L ' + P(10, sy + 1.5) + ' Q ' + P(0, sy + 6) + ' ' + P(-10, sy + 1.5) + ' Z', '#b8323a');
        s += shape('M ' + P(4, sy + 1) + ' L ' + P(9.5, sy + 1) + ' L ' + P(9, sy + 20) + ' L ' + P(4.5, sy + 20) + ' Z', '#b8323a');
        s += stroke('M ' + P(-9, sy - 0.5) + ' Q ' + P(0, sy + 4.2) + ' ' + P(9, sy - 0.5), '#1d6b3a', 0.7);
        s += stroke('M ' + P(6.8, sy + 2) + ' L ' + P(6.8, sy + 19), '#1d6b3a', 0.7) + stroke('M ' + P(4.6, sy + 8) + ' L ' + P(9.4, sy + 8) + ' M ' + P(4.6, sy + 14) + ' L ' + P(9.4, sy + 14), '#1d6b3a', 0.6);
        s += arms({ sleeve: '#24365e', cuff: '#c9a23a', angle: 12 });
        break;
      case 'santa':
        s += legs(g, '#b8262c', { shoes: '#141414', boots: true });
        s += neck(g, skin, g.sw * 0.34);
        var coatEnd2 = hy + g.legLen * 0.3, cw = g.hw * 1.04;
        s += shape(torso(g, coatEnd2, cw, 7), '#b8262c');
        // white fur down the front and round the bottom of the coat
        s += shape('M ' + P(-3, sy + 2) + ' L ' + P(3, sy + 2) + ' L ' + P(3, coatEnd2) + ' L ' + P(-3, coatEnd2) + ' Z', '#f5f2ec', false);
        s += shape('M ' + P(-cw / 2 - 0.5, coatEnd2 - 4) + ' L ' + P(cw / 2 + 0.5, coatEnd2 - 4) + ' L ' + P(cw / 2, coatEnd2) + ' L ' + P(-cw / 2, coatEnd2) + ' Z', '#f5f2ec');
        // black belt with a gold buckle
        s += '<rect x="' + n(-g.hw / 2 - 5) + '" y="' + n(hy - 6) + '" width="' + n(g.hw + 10) + '" height="5" fill="#1a1a1a"/>';
        s += shape('M ' + P(-4, hy - 7) + ' L ' + P(4, hy - 7) + ' L ' + P(4, hy) + ' L ' + P(-4, hy) + ' Z', '#d9b445');
        s += shape('M ' + P(-2, hy - 5) + ' L ' + P(2, hy - 5) + ' L ' + P(2, hy - 2) + ' L ' + P(-2, hy - 2) + ' Z', '#1a1a1a', false);
        s += arms({ sleeve: '#b8262c', cuff: '#f5f2ec', angle: 12 });
        break;
    }
    return s;
  }

  // ---------- whole figure ----------

  // Returns SVG markup for the character, feet at (0, 0). p: unique prefix for element ids.
  function draw(id, p) {
    var g = geometry(id);
    var head = Retratos.headParts(id);
    // portrait units -> figure units, with the chin of the portrait on the figure's chin line
    var t = 'translate(0 ' + n(g.chinY) + ') scale(' + n(g.k * 1000) / 1000 + ') translate(-250 ' + (-g.chin) + ')';
    var s = '';
    if (head.grads) { s += '<defs>' + head.grads + '</defs>'; }
    s += '<g id="' + p + '-body">';
    s += '<ellipse cx="0" cy="0.5" rx="' + n(g.hw * 0.75) + '" ry="2" fill="#000" opacity="0.2"/>';
    s += '<g transform="' + t + '">' + head.back + '</g>';
    s += body(id, g, p);
    s += '<g transform="' + t + '">' + head.front + '</g>';
    s += '</g>';
    return s;
  }

  // ---------- waving ----------

  var actors = [];
  function now() { return new Date().getTime(); }
  function animate(p) { actors.push({ p: p, waveStart: -99999, phase: Math.random() * 6 }); }
  function wave(p) { for (var i = 0; i < actors.length; i++) { if (actors[i].p === p) { actors[i].waveStart = now(); } } }
  function tick() {
    var t = now();
    for (var i = 0; i < actors.length; i++) {
      var a = actors[i];
      var body = document.getElementById(a.p + '-body');
      if (body) { body.setAttribute('transform', 'translate(0 ' + n(Math.sin(t / 700 + a.phase) * 0.35) + ')'); }
      var armR = document.getElementById(a.p + '-armR');
      if (!armR) { continue; }
      var wt = t - a.waveStart, base = parseFloat(armR.getAttribute('data-a')), ang = base;
      if (wt < 2200) {
        var up = Math.min(1, wt / 300, (2200 - wt) / 300);
        ang = base + up * (-150 + Math.sin(wt / 120) * 18 - base);
      }
      armR.setAttribute('transform', 'translate(' + armR.getAttribute('data-x') + ' ' + armR.getAttribute('data-y') + ') rotate(' + n(ang) + ')');
    }
  }
  function loop() { tick(); if (window.requestAnimationFrame) { window.requestAnimationFrame(loop); } else { setTimeout(loop, 40); } }
  var started = false;

  return {
    ids: ['whistle', 'papi', 'mami', 'adelyn', 'ewan', 'ander', 'maria', 'santi', 'santa'],
    height: function (id) { return BODY[id].H; },
    draw: draw,
    animate: animate,
    wave: wave,
    start: function () { if (!started) { started = true; loop(); } }
  };
})();
