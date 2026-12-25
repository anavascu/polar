/*
 * Robbery on the Polar Express - scenery, props and secondary characters (storybook style).
 * Classic JavaScript (ES5). Every scene is 1600 x 900 SVG markup.
 */
var Esc = (function () {

  var INK = '#3a2418';
  function n(v) { return String(Math.round(v * 10) / 10); }

  // A shape with the storybook outline (slightly offset brown line).
  // light from the top left, shadow at the bottom right (added to every coloured shape)
  var DEFS = '<defs><linearGradient id="volE" x1="0.1" y1="0" x2="0.9" y2="1">' +
    '<stop offset="0" stop-color="#ffffff" stop-opacity="0.24"/><stop offset="0.45" stop-color="#ffffff" stop-opacity="0"/>' +
    '<stop offset="0.6" stop-color="#000000" stop-opacity="0"/><stop offset="1" stop-color="#1a0804" stop-opacity="0.3"/></linearGradient></defs>';

  function sh(d, fill, w, extra) {
    var s = '<path d="' + d + '" fill="' + fill + '"' + (extra ? ' ' + extra : '') + '/>';
    if (w !== 0 && fill.charAt(0) === '#') { s += '<path d="' + d + '" fill="url(#volE)"/>'; }
    if (w !== 0) {
      s += '<path d="' + d + '" fill="none" stroke="' + INK + '" stroke-width="' + (w || 3) + '" stroke-linejoin="round" stroke-linecap="round" transform="translate(1.5 1)" opacity="0.85"/>';
    }
    return s;
  }
  function rect(x, y, w, h, fill, line, r) {
    var d = r ? roundRect(x, y, w, h, r) : 'M ' + x + ' ' + y + ' L ' + (x + w) + ' ' + y + ' L ' + (x + w) + ' ' + (y + h) + ' L ' + x + ' ' + (y + h) + ' Z';
    return sh(d, fill, line === false ? 0 : (line || 3));
  }
  function roundRect(x, y, w, h, r) {
    return 'M ' + (x + r) + ' ' + y + ' L ' + (x + w - r) + ' ' + y + ' Q ' + (x + w) + ' ' + y + ' ' + (x + w) + ' ' + (y + r) +
      ' L ' + (x + w) + ' ' + (y + h - r) + ' Q ' + (x + w) + ' ' + (y + h) + ' ' + (x + w - r) + ' ' + (y + h) +
      ' L ' + (x + r) + ' ' + (y + h) + ' Q ' + x + ' ' + (y + h) + ' ' + x + ' ' + (y + h - r) +
      ' L ' + x + ' ' + (y + r) + ' Q ' + x + ' ' + y + ' ' + (x + r) + ' ' + y + ' Z';
  }
  function circ(x, y, r, fill, line) {
    var d = 'M ' + (x - r) + ' ' + y + ' A ' + r + ' ' + r + ' 0 1 0 ' + (x + r) + ' ' + y + ' A ' + r + ' ' + r + ' 0 1 0 ' + (x - r) + ' ' + y + ' Z';
    return sh(d, fill, line === false ? 0 : (line || 3));
  }
  function ell(x, y, rx, ry, fill, extra) { return '<ellipse cx="' + n(x) + '" cy="' + n(y) + '" rx="' + n(rx) + '" ry="' + n(ry) + '" fill="' + fill + '"' + (extra ? ' ' + extra : '') + '/>'; }
  function line(x1, y1, x2, y2, c, w) { return '<path d="M ' + x1 + ' ' + y1 + ' L ' + x2 + ' ' + y2 + '" stroke="' + c + '" stroke-width="' + (w || 3) + '" stroke-linecap="round"/>'; }
  function text(x, y, t, size, fill, anchor, extra) {
    return '<text x="' + x + '" y="' + y + '" font-family="Georgia, serif" font-size="' + size + '" fill="' + fill + '" text-anchor="' + (anchor || 'middle') + '"' + (extra ? ' ' + extra : '') + '>' + t + '</text>';
  }
  function g(t, inner) { return '<g transform="' + t + '">' + inner + '</g>'; }

  // ---------- sky, snow, landscape ----------

  // dawn: 0 = deep night, 1 = sunrise
  function skyColours(dawn) {
    var top = mix('#141a36', '#3b4f86', dawn), bottom = mix('#2c3a6b', '#f2b68a', dawn);
    return [top, bottom];
  }
  function mix(a, b, t) {
    function c(h, i) { return parseInt(h.substr(i, 2), 16); }
    var r = Math.round(c(a, 1) + (c(b, 1) - c(a, 1)) * t), gg = Math.round(c(a, 3) + (c(b, 3) - c(a, 3)) * t), bb = Math.round(c(a, 5) + (c(b, 5) - c(a, 5)) * t);
    function h2(v) { var s = v.toString(16); return s.length < 2 ? '0' + s : s; }
    return '#' + h2(r) + h2(gg) + h2(bb);
  }
  function sky(id, x, y, w, h, dawn) {
    var c = skyColours(dawn || 0);
    return '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + c[0] + '"/><stop offset="1" stop-color="' + c[1] + '"/></linearGradient></defs>' +
      '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="url(#' + id + ')"/>';
  }
  function stars(seed, x, y, w, h, count, dawn) {
    var s = '', r = seed;
    for (var i = 0; i < count; i++) {
      r = (r * 9301 + 49297) % 233280; var px = x + (r / 233280) * w;
      r = (r * 9301 + 49297) % 233280; var py = y + (r / 233280) * h;
      s += '<circle cx="' + n(px) + '" cy="' + n(py) + '" r="' + (i % 5 === 0 ? 2.4 : 1.4) + '" fill="#fff6d8" opacity="' + n(0.8 * (1 - (dawn || 0))) + '"/>';
    }
    return s;
  }
  function hills(y, colour) {
    return sh('M -10 ' + (y + 60) + ' C 200 ' + (y - 40) + ' 420 ' + (y + 30) + ' 640 ' + (y - 10) + ' C 860 ' + (y - 50) + ' 1080 ' + (y + 40) + ' 1300 ' + (y - 20) +
      ' C 1440 ' + (y - 50) + ' 1540 ' + (y + 10) + ' 1610 ' + y + ' L 1610 910 L -10 910 Z', colour, 0);
  }
  function pine(x, y, s, snow) {
    var d = 'M ' + x + ' ' + (y - 120 * s) + ' L ' + (x + 40 * s) + ' ' + (y - 60 * s) + ' L ' + (x + 22 * s) + ' ' + (y - 60 * s) + ' L ' + (x + 55 * s) + ' ' + (y - 10 * s) +
      ' L ' + (x - 55 * s) + ' ' + (y - 10 * s) + ' L ' + (x - 22 * s) + ' ' + (y - 60 * s) + ' L ' + (x - 40 * s) + ' ' + (y - 60 * s) + ' Z';
    return rect(x - 6 * s, y - 12 * s, 12 * s, 14 * s, '#5a3a22', 2) + sh(d, '#2f5a45', 2.5) +
      (snow ? sh('M ' + (x - 18 * s) + ' ' + (y - 88 * s) + ' L ' + x + ' ' + (y - 120 * s) + ' L ' + (x + 18 * s) + ' ' + (y - 88 * s) + ' Q ' + x + ' ' + (y - 80 * s) + ' ' + (x - 18 * s) + ' ' + (y - 88 * s) + ' Z', '#f4f1ea', 0) : '');
  }
  function aurora(op) {
    return '<path d="M 0 180 C 300 80 520 260 800 150 C 1060 50 1260 220 1600 120 L 1600 220 C 1260 320 1060 150 800 250 C 520 360 300 180 0 280 Z" fill="#5fd3a0" opacity="' + (0.22 * op) + '"/>' +
      '<path d="M 0 240 C 340 150 560 320 860 210 C 1100 120 1300 280 1600 190 L 1600 250 C 1300 340 1100 190 860 280 C 560 380 340 220 0 300 Z" fill="#a77be0" opacity="' + (0.18 * op) + '"/>';
  }

  // ---------- the golden bell ----------

  function bell(x, y, s, glow) {
    var k = s || 1;
    var d = 'M ' + x + ' ' + (y - 34 * k) + ' C ' + (x + 22 * k) + ' ' + (y - 34 * k) + ' ' + (x + 26 * k) + ' ' + (y - 10 * k) + ' ' + (x + 28 * k) + ' ' + (y + 10 * k) +
      ' C ' + (x + 30 * k) + ' ' + (y + 22 * k) + ' ' + (x + 38 * k) + ' ' + (y + 24 * k) + ' ' + (x + 38 * k) + ' ' + (y + 30 * k) +
      ' L ' + (x - 38 * k) + ' ' + (y + 30 * k) + ' C ' + (x - 38 * k) + ' ' + (y + 24 * k) + ' ' + (x - 30 * k) + ' ' + (y + 22 * k) + ' ' + (x - 28 * k) + ' ' + (y + 10 * k) +
      ' C ' + (x - 26 * k) + ' ' + (y - 10 * k) + ' ' + (x - 22 * k) + ' ' + (y - 34 * k) + ' ' + x + ' ' + (y - 34 * k) + ' Z';
    var s2 = '';
    if (glow) { s2 += '<circle cx="' + x + '" cy="' + y + '" r="' + (70 * k) + '" fill="#ffe38a" opacity="0.35"/>'; }
    s2 += circ(x, y - 40 * k, 7 * k, '#d9b445', 2);
    s2 += sh(d, '#e2b93b', 3);
    s2 += '<path d="M ' + (x - 12 * k) + ' ' + (y - 22 * k) + ' C ' + (x - 18 * k) + ' ' + (y - 6 * k) + ' ' + (x - 18 * k) + ' ' + (y + 8 * k) + ' ' + (x - 20 * k) + ' ' + (y + 18 * k) + '" stroke="#fff3c4" stroke-width="' + (5 * k) + '" fill="none" stroke-linecap="round" opacity="0.8"/>';
    s2 += circ(x, y + 34 * k, 8 * k, '#b8902a', 2);
    return s2;
  }
  function sparkles(x, y, r, count) {
    var s = '';
    for (var i = 0; i < count; i++) {
      var a = i * 2.4, d = r * (0.4 + (i % 3) * 0.3);
      var px = x + Math.cos(a) * d, py = y + Math.sin(a) * d;
      s += '<path d="M ' + n(px) + ' ' + n(py - 8) + ' L ' + n(px + 2) + ' ' + n(py - 2) + ' L ' + n(px + 8) + ' ' + n(py) + ' L ' + n(px + 2) + ' ' + n(py + 2) +
        ' L ' + n(px) + ' ' + n(py + 8) + ' L ' + n(px - 2) + ' ' + n(py + 2) + ' L ' + n(px - 8) + ' ' + n(py) + ' L ' + n(px - 2) + ' ' + n(py - 2) + ' Z" fill="#fff3b0" class="twinkle" style="animation-delay:' + (i * 0.17) + 's"/>';
    }
    return s;
  }

  // ---------- garland and Christmas lights (they fade as the Christmas spirit fades) ----------

  function garland(x1, x2, y, spirit) {
    var s = '<path d="M ' + x1 + ' ' + y + ' Q ' + (x1 + (x2 - x1) / 4) + ' ' + (y + 40) + ' ' + ((x1 + x2) / 2) + ' ' + y + ' Q ' + (x1 + (x2 - x1) * 3 / 4) + ' ' + (y + 40) + ' ' + x2 + ' ' + y +
      '" stroke="#2f6b45" stroke-width="12" fill="none" stroke-linecap="round"/>';
    var cols = ['#ff5a4e', '#ffd24a', '#5ad1ff', '#8cff7a'];
    for (var i = 0; i <= 12; i++) {
      var t = i / 12, x = x1 + (x2 - x1) * t;
      var yy = y + 40 * (1 - Math.pow(2 * ((t * 2) % 1) - 1, 2)) * 0.5 + 4;
      var on = spirit === undefined ? 1 : spirit;
      s += '<circle cx="' + n(x) + '" cy="' + n(yy + 6) + '" r="6" fill="' + cols[i % 4] + '" opacity="' + n(0.25 + 0.75 * on) + '" class="' + (on < 0.6 && i % 3 === 0 ? 'flicker' : '') + '"/>';
    }
    return s;
  }

  // ---------- train: outside view (cut-away, like a doll's house) ----------

  var CAR_ORDER = ['locomotive', 'luggage', 'kitchen', 'dining', 'lounge', 'sleeping', 'observation'];
  var CAR_LABEL = { locomotive: 'Locomotive', luggage: 'Luggage', kitchen: 'Kitchen', dining: 'Dining Car', lounge: 'Lounge', sleeping: 'Sleeping Car', observation: 'Observation' };

  function trainOutside(o) {
    o = o || {};
    var dawn = o.dawn || 0, spirit = o.spirit === undefined ? 1 : o.spirit;
    var s = sky('skyOut', 0, 0, 1600, 900, dawn) + stars(7, 0, 0, 1600, 400, 70, dawn) + aurora(1 - dawn);
    s += hills(520, '#cfd8e8') + hills(600, '#e9eef5');
    for (var i = 0; i < 9; i++) { s += pine(80 + i * 190, 610 + (i % 2) * 18, 0.7 + (i % 3) * 0.1, true); }
    return s + trainOnly(o);
  }

  // Just the train and the rails (to put in front of other scenes).
  function trainOnly(o) {
    o = o || {};
    var spirit = o.spirit === undefined ? 1 : o.spirit, s = '';
    // rails
    s += rect(0, 700, 1600, 26, '#6a5a4a', false) + rect(0, 706, 1600, 6, '#a9a39a', false);
    for (var k = 0; k < 40; k++) { s += '<rect x="' + (k * 42) + '" y="712" width="26" height="12" fill="#4a3a2a"/>'; }
    s += rect(0, 726, 1600, 180, '#f2efe8', false);
    s += trainCars(o, spirit, true);
    return s;
  }

  // The seven carriages, from the locomotive (right, at the front) to the observation car (left).
  function trainCars(o, spirit, labels) {
    o = o || {};
    var s = '', w = 210, gap = 14, x0 = 1600 - 40 - w;
    for (var c = 0; c < CAR_ORDER.length; c++) {
      var id = CAR_ORDER[c], x = x0 - c * (w + gap), sel = (o.highlight === id);
      s += carOutside(id, x, 470, w, 220, sel, spirit);
      if (labels) { s += text(x + w / 2, 760, CAR_LABEL[id], 22, sel ? '#7a1f1f' : '#3a2418', 'middle', sel ? 'font-weight="bold"' : ''); }
      if (c > 0) { s += rect(x + w, 640, gap, 10, '#2a2a2a', false); }
    }
    if (o.smoke !== false) {
      s += '<g class="smoke">' + circ(1500, 390, 26, '#e8e8ef', 0) + circ(1530, 350, 34, '#dfe0ea', 0) + circ(1490, 300, 40, '#e6e7ef', 0) + '</g>';
    }
    return s;
  }

  function carOutside(id, x, y, w, h, sel, spirit) {
    var s = '';
    if (id === 'locomotive') {
      // drawn with the lamp on the left, then turned round so the front faces away from the carriages
      s += '<g transform="translate(' + (2 * x + w) + ' 0) scale(-1 1)">';
      s += sh('M ' + (x + 10) + ' ' + (y + 220) + ' L ' + (x + 10) + ' ' + (y + 90) + ' L ' + (x + 120) + ' ' + (y + 90) + ' L ' + (x + 120) + ' ' + (y + 40) +
        ' L ' + (x + 200) + ' ' + (y + 40) + ' L ' + (x + 200) + ' ' + (y + 220) + ' Z', '#2a3550', 3);
      s += rect(x + 130, y + 60, 56, 50, '#f6d88c', 2);
      s += rect(x + 20, y + 100, 100, 70, '#1d2640', 2);
      s += rect(x + 40, y + 50, 28, 42, '#1d2640', 2) + rect(x + 34, y + 44, 40, 10, '#c9a23a', 2);
      s += circ(x + 18, y + 140, 14, '#ffe9a0', 2);
      s += rect(x + 10, y + 176, 190, 16, '#b8323a', 2);
      s += '</g>';
    } else {
      var body = id === 'observation' ? '#5a2a30' : '#6e1f2a';
      s += sh(roundRect(x, y + 40, w, h - 40, 14), body, 3);
      s += rect(x - 6, y + 30, w + 12, 16, '#3b2414', 2, 6);
      // windows: we can see inside (cut-away)
      s += rect(x + 14, y + 66, w - 28, 104, sel ? '#ffe7a8' : '#f2d38c', 2.5, 8);
      s += insideIcon(id, x + 14, y + 66, w - 28, 104);
      s += rect(x, y + 180, w, 8, '#c9a23a', false);
      if (id === 'observation') { s += sh('M ' + (x + 20) + ' ' + (y + 40) + ' Q ' + (x + w / 2) + ' ' + (y - 10) + ' ' + (x + w - 20) + ' ' + (y + 40) + ' Z', '#bfe3f2', 2); }
    }
    // wheels
    var wx = [x + 40, x + w - 40];
    for (var i = 0; i < 2; i++) { s += circ(wx[i], y + 222, 20, '#2a2a2a', 2) + circ(wx[i], y + 222, 7, '#c9a23a', 0); }
    if (sel) { s += sh(roundRect(x - 10, y + 20, w + 20, h + 32, 18), 'none', 0, 'stroke="#ffd24a" stroke-width="8" class="pulse"'); }
    if (spirit !== undefined && id !== 'locomotive') { s += garland(x + 10, x + w - 10, y + 52, spirit); }
    return s;
  }

  function insideIcon(id, x, y, w, h) {
    var cx = x + w / 2, by = y + h;
    switch (id) {
      case 'luggage': return rect(cx - 60, by - 44, 50, 40, '#8a5a34', 2, 4) + rect(cx, by - 60, 56, 56, '#3b6fa8', 2, 4) + rect(cx - 30, by - 78, 40, 26, '#b8323a', 2, 4);
      case 'kitchen': return rect(cx - 70, by - 40, 140, 36, '#cfcfd4', 2) + circ(cx - 30, by - 54, 14, '#c9a23a', 2) + rect(cx + 10, by - 66, 34, 26, '#8a5a34', 2);
      case 'dining': return rect(cx - 70, by - 36, 140, 10, '#f6f2e8', 2) + line(cx - 50, by - 26, cx - 50, by, INK, 4) + line(cx + 50, by - 26, cx + 50, by, INK, 4) + circ(cx, by - 50, 12, '#c9a23a', 2);
      case 'lounge': return sh('M ' + (cx + 40) + ' ' + (by - 80) + ' L ' + (cx + 70) + ' ' + by + ' L ' + (cx + 10) + ' ' + by + ' Z', '#2f6b45', 2) + rect(cx - 70, by - 40, 60, 36, '#a8323e', 2, 8);
      case 'sleeping': return rect(cx - 70, by - 70, 40, 66, '#8a5a34', 2) + rect(cx - 20, by - 70, 40, 66, '#8a5a34', 2) + rect(cx + 30, by - 70, 40, 66, '#8a5a34', 2);
      case 'observation': return rect(cx - 70, by - 30, 140, 26, '#a8323e', 2, 6) + line(cx + 40, by - 80, cx + 60, by - 40, '#c9a23a', 6);
    }
    return '';
  }

  // ---------- train: inside views (first person) with the things you can look at ----------
  // Each returns { svg: markup, spots: [ {x, y, w, h, name} ] }. Spots are in scene coordinates.

  // Shared paint for the inside of the carriages: wallpaper, wood, brass, lamps, carpet, light and shadow.
  var DEFS_IN = '<defs>' +
    '<pattern id="damask" width="110" height="120" patternUnits="userSpaceOnUse">' +
      '<path d="M 55 10 C 70 30 80 40 55 60 C 30 40 40 30 55 10 Z M 55 60 C 75 70 90 90 55 110 C 20 90 35 70 55 60 Z" fill="#ffd9a0" opacity="0.10"/>' +
      '<circle cx="0" cy="60" r="6" fill="#ffd9a0" opacity="0.10"/><circle cx="110" cy="60" r="6" fill="#ffd9a0" opacity="0.10"/></pattern>' +
    '<linearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6a3c22"/><stop offset="1" stop-color="#4a2a18"/></linearGradient>' +
    '<linearGradient id="brass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3d77a"/><stop offset="0.5" stop-color="#c9a23a"/><stop offset="1" stop-color="#8a6a1e"/></linearGradient>' +
    '<radialGradient id="lampGlow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ffe7a0" stop-opacity="0.55"/><stop offset="1" stop-color="#ffe7a0" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="vignette" cx="0.5" cy="0.45" r="0.75"><stop offset="0.55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#140806" stop-opacity="0.55"/></radialGradient>' +
    '<linearGradient id="floorShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0.35"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>' +
    '<pattern id="rug" width="80" height="60" patternUnits="userSpaceOnUse"><rect width="80" height="60" fill="#7a1f28"/>' +
      '<path d="M 40 8 L 64 30 L 40 52 L 16 30 Z" fill="none" stroke="#d9b445" stroke-width="3" opacity="0.7"/><circle cx="40" cy="30" r="5" fill="#2f6b45"/></pattern>' +
    '</defs>';

  function wall(dawn, spirit, colour) {
    var s = DEFS_IN;
    s += rect(0, 0, 1600, 900, colour || '#6e1f2a', false);
    s += '<rect x="0" y="0" width="1600" height="560" fill="url(#damask)"/>';
    // windows with the sky outside, a moon, snow and frost in the corners
    for (var w = 0; w < 3; w++) {
      var wx = 170 + w * 470;
      s += sky('skyWin' + w, wx, 90, 300, 220, dawn) + stars(w * 13 + 3, wx, 90, 300, 160, 12, dawn);
      if (w === 1) { s += '<circle cx="' + (wx + 220) + '" cy="150" r="30" fill="#fff4d0" opacity="' + (0.95 - dawn) + '"/><circle cx="' + (wx + 232) + '" cy="142" r="26" fill="' + mix('#1e2850', '#9aa8c8', dawn) + '" opacity="' + (0.95 - dawn) + '"/>'; }
      s += '<g class="snowWin">' + circ(wx + 60, 140, 4, '#fff', 0) + circ(wx + 160, 200, 3, '#fff', 0) + circ(wx + 240, 120, 4, '#fff', 0) + '</g>';
      s += '<path d="M ' + wx + ' 250 Q ' + (wx + 30) + ' 270 ' + (wx + 40) + ' 310 L ' + wx + ' 310 Z M ' + (wx + 300) + ' 250 Q ' + (wx + 270) + ' 270 ' + (wx + 260) + ' 310 L ' + (wx + 300) + ' 310 Z" fill="#ffffff" opacity="0.35"/>';
      s += sh(roundRect(wx, 90, 300, 220, 30), 'none', 0, 'stroke="url(#brass)" stroke-width="14"');
      s += line(wx + 150, 90, wx + 150, 310, '#c9a23a', 8);
      s += rect(wx - 10, 312, 320, 14, '#4e2c1b', 2, 4);
    }
    // brass wall lamps between the windows, with warm light
    for (var l = 0; l < 4; l++) {
      var lx = 85 + l * 470;
      s += '<circle cx="' + lx + '" cy="200" r="150" fill="url(#lampGlow)"/>';
      s += rect(lx - 6, 210, 12, 50, '#c9a23a', 2) + sh('M ' + (lx - 26) + ' 210 L ' + (lx + 26) + ' 210 L ' + (lx + 16) + ' 170 L ' + (lx - 16) + ' 170 Z', '#fff0c0', 2.5) + circ(lx, 262, 10, '#c9a23a', 2);
    }
    s += garland(60, 1540, 40, spirit);
    // wood panels with grain
    s += '<rect x="0" y="560" width="1600" height="340" fill="url(#wood)"/>' + '<rect x="0" y="554" width="1600" height="12" fill="url(#brass)"/>';
    for (var p = 0; p < 8; p++) {
      var px = 30 + p * 200;
      s += rect(px, 600, 160, 120, '#4e2c1b', 2, 8);
      s += '<path d="M ' + (px + 12) + ' 630 C ' + (px + 60) + ' 620 ' + (px + 100) + ' 640 ' + (px + 148) + ' 628 M ' + (px + 12) + ' 660 C ' + (px + 50) + ' 670 ' + (px + 110) + ' 650 ' + (px + 148) + ' 664 M ' + (px + 12) + ' 692 C ' + (px + 70) + ' 684 ' + (px + 100) + ' 700 ' + (px + 148) + ' 690" stroke="#3a2012" stroke-width="2" fill="none" opacity="0.6"/>';
      s += '<path d="M ' + (px + 4) + ' 604 L ' + (px + 156) + ' 604" stroke="#8a5a34" stroke-width="2" opacity="0.7"/>';
    }
    // floor with a long patterned carpet
    s += rect(0, 760, 1600, 140, '#3b2414', false);
    s += '<rect x="0" y="790" width="1600" height="110" fill="url(#rug)"/>' + '<rect x="0" y="786" width="1600" height="8" fill="#d9b445"/>';
    s += '<rect x="0" y="760" width="1600" height="60" fill="url(#floorShade)"/>';
    return s;
  }

  // drawn last: darker corners, so the light seems to come from the lamps
  function vignette() { return '<rect x="0" y="0" width="1600" height="900" fill="url(#vignette)" pointer-events="none"/>'; }

  function spot(list, x, y, w, h, name) { list.push({ x: x, y: y, w: w, h: h, name: name }); }

  function carInside(id, o) {
    o = o || {};
    var dawn = o.dawn || 0, spirit = o.spirit === undefined ? 1 : o.spirit;
    var s = wall(dawn, spirit, id === 'locomotive' ? '#3a3330' : (id === 'kitchen' ? '#5d6a6e' : null)), spots = [];
    switch (id) {
      case 'locomotive':
        s += rect(560, 280, 480, 420, '#2a2a2a', 3, 20) + circ(800, 520, 110, '#e8692a', 3) + circ(800, 520, 70, '#ffcf5a', 0) + rect(700, 420, 200, 30, '#1a1a1a', 2);
        spot(spots, 690, 400, 220, 230, 'the firebox door');
        s += sh('M 120 760 L 160 620 L 440 620 L 480 760 Z', '#1d1d1d', 3) + circ(240, 600, 22, '#1d1d1d', 2) + circ(320, 610, 18, '#1d1d1d', 2) + circ(390, 600, 22, '#1d1d1d', 2);
        spot(spots, 110, 560, 380, 200, 'the coal pile');
        s += rect(1120, 600, 220, 120, '#b8323a', 3, 8) + rect(1150, 580, 160, 24, '#8a2a2a', 2, 6) + line(1180, 650, 1290, 650, '#e2b93b', 6);
        spot(spots, 1110, 570, 240, 160, 'the toolbox');
        s += line(1450, 80, 1450, 380, '#c9a23a', 6) + circ(1450, 395, 18, '#c9a23a', 2);
        spot(spots, 1410, 80, 80, 340, 'the whistle cord');
        s += rect(1080, 300, 160, 220, '#4a5a66', 3, 10) + rect(1100, 330, 120, 30, '#7c8c98', 2);
        spot(spots, 1070, 290, 180, 240, 'the water tank');
        s += rect(300, 360, 160, 200, '#6a4126', 3, 10) + rect(290, 540, 180, 30, '#4e2c1b', 2);
        spot(spots, 280, 350, 200, 230, "the driver's seat");
        break;
      case 'luggage':
        s += rect(100, 70, 1400, 30, '#4e2c1b', 2) + rect(260, 30, 120, 50, '#b8323a', 2, 10) + circ(1200, 50, 30, '#3b6fa8', 2);
        spot(spots, 240, 20, 170, 80, 'the hatbox on the top rack');
        s += rect(140, 560, 260, 180, '#8a5a34', 3, 12) + rect(230, 530, 80, 34, '#5a3a22', 2, 8) + line(140, 640, 400, 640, '#5a3a22', 6);
        spot(spots, 130, 520, 280, 230, 'the big suitcase');
        s += rect(480, 600, 200, 140, '#2f7d46', 3, 6) + rect(570, 600, 20, 140, '#ffd24a', false) + rect(480, 660, 200, 20, '#ffd24a', false);
        spot(spots, 470, 580, 220, 170, 'a present from the elves');
        s += rect(760, 520, 300, 220, '#4e3a2a', 3, 10) + rect(760, 580, 300, 16, '#c9a23a', false) + rect(890, 600, 40, 30, '#c9a23a', 2);
        spot(spots, 750, 510, 320, 240, 'the old trunk');
        s += rect(1140, 600, 140, 140, '#cfc3a6', 3, 40) + text(1210, 680, 'LETTERS', 22, '#7a4a2a');
        spot(spots, 1130, 590, 160, 160, 'the sack of letters');
        s += rect(1360, 560, 80, 180, '#6a4126', 3, 10) + line(1380, 560, 1370, 420, '#2a3550', 8) + line(1410, 560, 1430, 410, '#b8323a', 8);
        spot(spots, 1340, 400, 120, 350, 'the umbrella stand');
        break;
      case 'kitchen':
        s += rect(80, 520, 1440, 220, '#cfcfd4', 3) + rect(80, 500, 1440, 26, '#9a9aa2', 2);
        s += rect(200, 400, 150, 110, '#3a3a3a', 3, 10) + circ(240, 380, 30, '#5a5a5a', 2) + circ(320, 380, 30, '#5a5a5a', 2);
        spot(spots, 190, 340, 170, 180, 'the stove');
        s += sh('M 470 500 C 450 420 560 400 600 440 L 640 420 L 650 440 L 620 460 C 640 500 600 510 560 500 Z', '#c9a23a', 3) + circ(530, 405, 10, '#c9a23a', 2);
        spot(spots, 440, 380, 220, 130, 'the teapot');
        s += rect(720, 410, 110, 90, '#b8d4e8', 3, 14) + rect(715, 395, 120, 22, '#8a5a34', 2, 6) + circ(760, 450, 12, '#8a5a34', 0) + circ(795, 465, 10, '#8a5a34', 0);
        spot(spots, 705, 380, 140, 130, 'the cookie jar');
        s += sh('M 900 500 L 900 430 C 900 400 1080 400 1080 430 L 1080 500 Z', '#f6e6d0', 3) + sh('M 900 440 C 940 460 1040 460 1080 440', 'none', 0, 'stroke="#b8323a" stroke-width="10"') + circ(990, 395, 12, '#b8323a', 2);
        spot(spots, 890, 380, 200, 130, 'the Christmas cake');
        s += rect(1160, 430, 180, 70, '#9aa4aa', 3, 10) + line(1250, 430, 1250, 380, '#7c8c98', 6);
        spot(spots, 1150, 370, 200, 140, 'the sink');
        s += rect(1380, 160, 120, 300, '#8a5a34', 3, 6) + circ(1420, 220, 16, '#6a4126', 0) + rect(1400, 300, 80, 40, '#b8323a', 2);
        spot(spots, 1370, 150, 140, 320, 'the pantry');
        break;
      case 'dining':
        for (var t = 0; t < 2; t++) {
          var tx = 220 + t * 700;
          s += rect(tx, 470, 460, 40, '#f6f2e8', 3, 6) + sh('M ' + tx + ' 510 L ' + (tx + 460) + ' 510 L ' + (tx + 440) + ' 600 L ' + (tx + 20) + ' 600 Z', '#f6f2e8', 3);
          s += line(tx + 60, 600, tx + 60, 760, INK, 10) + line(tx + 400, 600, tx + 400, 760, INK, 10);
        }
        s += sh('M 320 470 C 320 400 460 400 460 470 Z', '#c9cdd2', 3) + circ(390, 405, 10, '#c9cdd2', 2);
        spot(spots, 300, 380, 180, 100, 'the silver dome');
        s += circ(560, 445, 28, '#f6f2e8', 2) + rect(600, 420, 30, 50, '#b8323a', 2) + ell(560, 445, 18, 10, '#d9a066');
        spot(spots, 520, 400, 130, 80, 'the plates and napkins');
        s += sh('M 1060 470 L 1110 330 L 1160 470 Z', '#2f6b45', 3) + circ(1110, 330, 10, '#ffd24a', 2);
        spot(spots, 1040, 310, 140, 170, 'the little Christmas tree');
        s += rect(1260, 420, 90, 50, '#c48a52', 3, 20);
        spot(spots, 1240, 400, 130, 80, 'the bread basket');
        s += rect(120, 560, 90, 200, '#a8323e', 3, 12) + rect(110, 520, 110, 60, '#a8323e', 3, 20);
        spot(spots, 100, 510, 130, 260, 'a velvet chair');
        s += sh('M 820 760 C 760 740 760 700 820 690 C 900 680 980 700 960 740 Z', '#f2efe8', 2);
        spot(spots, 750, 670, 230, 100, 'the floor under the table');
        break;
      case 'lounge':
        s += rect(80, 330, 320, 400, '#8a5a34', 3, 6) + rect(130, 450, 220, 200, '#2a1a12', 2, 4) + circ(240, 600, 50, '#e8692a', 0) + circ(240, 610, 30, '#ffcf5a', 0);
        s += rect(60, 310, 360, 40, '#6a4126', 3, 6);
        for (var st = 0; st < 3; st++) { s += sh('M ' + (130 + st * 90) + ' 350 L ' + (170 + st * 90) + ' 350 L ' + (170 + st * 90) + ' 410 L ' + (190 + st * 90) + ' 420 L ' + (175 + st * 90) + ' 440 L ' + (130 + st * 90) + ' 420 Z', st === 1 ? '#2f7d46' : '#b8323a', 2); }
        spot(spots, 110, 340, 280, 110, 'the stockings on the fireplace');
        s += rect(500, 430, 300, 230, '#1d1a18', 3, 10) + rect(520, 520, 260, 40, '#f6f2e8', 2) + line(540, 520, 540, 560, INK, 2) + line(580, 520, 580, 560, INK, 2);
        spot(spots, 490, 420, 320, 250, 'the piano');
        s += sh('M 1000 700 L 1100 240 L 1200 700 Z', '#2f6b45', 3) + circ(1100, 240, 18, '#ffd24a', 2) + circ(1060, 450, 10, '#ff5a4e', 0) + circ(1140, 560, 10, '#5ad1ff', 0) + circ(1090, 620, 10, '#ffd24a', 0);
        s += rect(1020, 690, 80, 50, '#b8323a', 2, 4) + rect(1110, 680, 70, 60, '#3b6fa8', 2, 4);
        spot(spots, 990, 230, 220, 520, 'the big Christmas tree');
        s += rect(1260, 520, 220, 180, '#a8323e', 3, 30) + rect(1250, 470, 240, 80, '#a8323e', 3, 30);
        spot(spots, 1240, 460, 260, 250, 'the velvet armchair');
        s += rect(860, 560, 100, 90, '#6a4126', 3, 6) + sh('M 900 560 C 880 480 960 470 990 500 L 940 560 Z', '#c9a23a', 2);
        spot(spots, 850, 460, 160, 200, 'the gramophone');
        s += rect(1500, 300, 90, 400, '#6a4126', 3, 4) + rect(1510, 330, 20, 60, '#3b6fa8', 0) + rect(1535, 330, 20, 60, '#b8323a', 0) + rect(1560, 330, 20, 60, '#2f7d46', 0);
        spot(spots, 1490, 290, 110, 420, 'the bookshelf');
        break;
      case 'sleeping':
        var labels = ['One', 'Two', 'Three'];
        for (var dd = 0; dd < 3; dd++) {
          var dx = 180 + dd * 460;
          s += rect(dx, 260, 240, 470, '#8a5a34', 3, 10) + rect(dx + 30, 300, 180, 160, '#f2d38c', 2, 8) + circ(dx + 210, 520, 10, '#c9a23a', 2);
          s += rect(dx + 60, 230, 120, 34, '#3b2414', 2, 6) + text(dx + 120, 256, labels[dd], 22, '#f3d38a');
          spot(spots, dx, 220, 240, 520, 'the door of Compartment ' + labels[dd]);
        }
        s += sh('M 770 120 L 830 120 L 850 170 L 750 170 Z', '#c9a23a', 3) + circ(800, 180, 14, '#ffe9a0', 2);
        spot(spots, 730, 100, 140, 110, 'the low brass lamp');
        s += sh('M 580 760 C 560 740 600 720 640 730 C 680 740 700 760 680 770 Z', '#5a7bb0', 2) + sh('M 650 770 C 630 750 670 730 710 740 C 750 750 770 770 750 780 Z', '#5a7bb0', 2);
        spot(spots, 550, 700, 240, 100, 'a pair of slippers');
        s += rect(1440, 560, 120, 180, '#6a4126', 3, 6) + rect(1450, 580, 100, 40, '#5a3a22', 2) + rect(1450, 640, 100, 40, '#5a3a22', 2);
        spot(spots, 1430, 550, 140, 200, 'the little chest of drawers');
        break;
      case 'observation':
        s += sh('M 0 0 L 1600 0 L 1600 300 Q 800 180 0 300 Z', '#bfe3f2', 0, 'opacity="0.25"');
        s += rect(100, 600, 620, 120, '#a8323e', 3, 20) + rect(100, 560, 620, 60, '#a8323e', 3, 20);
        spot(spots, 90, 550, 640, 180, 'the long velvet bench');
        s += sh('M 1000 760 L 1060 560 L 1120 760 Z', 'none', 0, 'stroke="#6a4126" stroke-width="8"') + sh('M 1010 500 L 1150 440 L 1160 470 L 1020 530 Z', '#c9a23a', 3);
        spot(spots, 990, 420, 190, 350, 'the telescope');
        s += rect(60, 100, 90, 460, '#8a2a2a', 3, 10) + rect(1450, 100, 90, 460, '#8a2a2a', 3, 10);
        spot(spots, 40, 90, 130, 480, 'the heavy curtain');
        s += sh('M 400 600 C 420 540 520 540 560 600 Z', '#2f7d46', 2) + sh('M 380 600 L 600 600 L 590 640 L 390 640 Z', '#c9a24a', 2);
        spot(spots, 370, 520, 240, 130, 'the folded travel blanket');
        s += rect(1250, 560, 70, 100, '#8a5a34', 3, 6) + sh('M 1240 560 C 1230 470 1340 470 1330 560 Z', '#3f8a55', 2);
        spot(spots, 1220, 460, 130, 210, 'the potted plant');
        s += rect(1380, 620, 160, 100, '#f6f2e8', 3, 4) + circ(1430, 660, 6, '#3b6fa8', 0) + circ(1480, 650, 4, '#3b6fa8', 0) + line(1430, 660, 1480, 650, '#3b6fa8', 2);
        spot(spots, 1370, 600, 180, 130, 'the star map');
        break;
    }
    s += vignette();
    return { svg: s, spots: spots };
  }

  // ---------- secondary characters (drawn here, simple storybook figures) ----------

  function elf(x, y, s, col) {
    var k = s || 1, c = col || '#2f7d46';
    var b = '';
    b += sh('M ' + (x - 20 * k) + ' ' + y + ' L ' + (x - 16 * k) + ' ' + (y - 40 * k) + ' L ' + (x + 16 * k) + ' ' + (y - 40 * k) + ' L ' + (x + 20 * k) + ' ' + y + ' Z', c, 2.5);
    b += rect(x - 20 * k, y - 18 * k, 40 * k, 6 * k, '#2a1a12', false);
    b += circ(x - 10 * k, y + 2 * k, 7 * k, '#3a2418', 0) + circ(x + 10 * k, y + 2 * k, 7 * k, '#3a2418', 0);
    b += circ(x, y - 60 * k, 22 * k, '#f2c9a8', 2.5);
    b += sh('M ' + (x - 22 * k) + ' ' + (y - 66 * k) + ' L ' + (x + 22 * k) + ' ' + (y - 66 * k) + ' L ' + (x + 30 * k) + ' ' + (y - 110 * k) + ' Z', '#b8323a', 2.5);
    b += circ(x + 30 * k, y - 112 * k, 6 * k, '#fff', 2);
    b += sh('M ' + (x - 22 * k) + ' ' + (y - 62 * k) + ' L ' + (x - 34 * k) + ' ' + (y - 70 * k) + ' L ' + (x - 20 * k) + ' ' + (y - 54 * k) + ' Z', '#f2c9a8', 2);
    b += sh('M ' + (x + 22 * k) + ' ' + (y - 62 * k) + ' L ' + (x + 34 * k) + ' ' + (y - 70 * k) + ' L ' + (x + 20 * k) + ' ' + (y - 54 * k) + ' Z', '#f2c9a8', 2);
    b += circ(x - 8 * k, y - 62 * k, 3 * k, INK, 0) + circ(x + 8 * k, y - 62 * k, 3 * k, INK, 0);
    b += '<path d="M ' + (x - 8 * k) + ' ' + (y - 52 * k) + ' Q ' + x + ' ' + (y - 46 * k) + ' ' + (x + 8 * k) + ' ' + (y - 52 * k) + '" stroke="' + INK + '" stroke-width="2" fill="none"/>';
    b += ell(x - 14 * k, y - 54 * k, 5 * k, 3 * k, '#f08a80', 'opacity="0.6"') + ell(x + 14 * k, y - 54 * k, 5 * k, 3 * k, '#f08a80', 'opacity="0.6"');
    return b;
  }

  function santa(x, y, s) {
    var k = s || 1, b = '';
    b += sh('M ' + (x - 90 * k) + ' ' + y + ' C ' + (x - 110 * k) + ' ' + (y - 120 * k) + ' ' + (x - 90 * k) + ' ' + (y - 200 * k) + ' ' + x + ' ' + (y - 210 * k) +
      ' C ' + (x + 90 * k) + ' ' + (y - 200 * k) + ' ' + (x + 110 * k) + ' ' + (y - 120 * k) + ' ' + (x + 90 * k) + ' ' + y + ' Z', '#c0262c', 3);
    b += rect(x - 96 * k, y - 100 * k, 192 * k, 22 * k, '#2a1a12', false) + rect(x - 16 * k, y - 104 * k, 32 * k, 30 * k, '#e2b93b', 3);
    b += rect(x - 90 * k, y - 14 * k, 180 * k, 16 * k, '#f6f2ea', 2);
    b += circ(x - 50 * k, y + 8 * k, 18 * k, '#2a1a12', 0) + circ(x + 50 * k, y + 8 * k, 18 * k, '#2a1a12', 0);
    b += circ(x, y - 250 * k, 50 * k, '#f2c9a8', 3);
    b += sh('M ' + (x - 56 * k) + ' ' + (y - 250 * k) + ' C ' + (x - 60 * k) + ' ' + (y - 170 * k) + ' ' + (x - 20 * k) + ' ' + (y - 140 * k) + ' ' + x + ' ' + (y - 130 * k) +
      ' C ' + (x + 20 * k) + ' ' + (y - 140 * k) + ' ' + (x + 60 * k) + ' ' + (y - 170 * k) + ' ' + (x + 56 * k) + ' ' + (y - 250 * k) +
      ' C ' + (x + 30 * k) + ' ' + (y - 226 * k) + ' ' + (x - 30 * k) + ' ' + (y - 226 * k) + ' ' + (x - 56 * k) + ' ' + (y - 250 * k) + ' Z', '#f6f2ea', 3);
    b += sh('M ' + (x - 30 * k) + ' ' + (y - 230 * k) + ' C ' + (x - 10 * k) + ' ' + (y - 244 * k) + ' ' + (x + 10 * k) + ' ' + (y - 244 * k) + ' ' + (x + 30 * k) + ' ' + (y - 230 * k) +
      ' C ' + (x + 10 * k) + ' ' + (y - 222 * k) + ' ' + (x - 10 * k) + ' ' + (y - 222 * k) + ' ' + (x - 30 * k) + ' ' + (y - 230 * k) + ' Z', '#f6f2ea', 2);
    b += circ(x - 18 * k, y - 262 * k, 5 * k, INK, 0) + circ(x + 18 * k, y - 262 * k, 5 * k, INK, 0);
    b += circ(x, y - 246 * k, 9 * k, '#e89a8a', 2);
    b += ell(x - 30 * k, y - 246 * k, 10 * k, 6 * k, '#f08a80', 'opacity="0.6"') + ell(x + 30 * k, y - 246 * k, 10 * k, 6 * k, '#f08a80', 'opacity="0.6"');
    b += sh('M ' + (x - 50 * k) + ' ' + (y - 272 * k) + ' C ' + (x - 40 * k) + ' ' + (y - 330 * k) + ' ' + (x + 50 * k) + ' ' + (y - 340 * k) + ' ' + (x + 90 * k) + ' ' + (y - 300 * k) +
      ' L ' + (x + 50 * k) + ' ' + (y - 272 * k) + ' Z', '#c0262c', 3);
    b += rect(x - 56 * k, y - 284 * k, 112 * k, 20 * k, '#f6f2ea', 2, 8 * k) + circ(x + 92 * k, y - 300 * k, 12 * k, '#f6f2ea', 2);
    b += '<path d="M ' + (x - 18 * k) + ' ' + (y - 212 * k) + ' Q ' + x + ' ' + (y - 200 * k) + ' ' + (x + 18 * k) + ' ' + (y - 212 * k) + '" stroke="' + INK + '" stroke-width="3" fill="none"/>';
    return b;
  }

  function reindeer(x, y, s, red, flip) {
    var k = s || 1, b = '';
    b += sh('M ' + (x - 70 * k) + ' ' + (y - 60 * k) + ' C ' + (x - 70 * k) + ' ' + (y - 100 * k) + ' ' + (x + 60 * k) + ' ' + (y - 100 * k) + ' ' + (x + 60 * k) + ' ' + (y - 60 * k) +
      ' C ' + (x + 60 * k) + ' ' + (y - 40 * k) + ' ' + (x - 70 * k) + ' ' + (y - 40 * k) + ' ' + (x - 70 * k) + ' ' + (y - 60 * k) + ' Z', '#8a5a34', 3);
    var legs = [x - 55 * k, x - 35 * k, x + 30 * k, x + 48 * k];
    for (var i = 0; i < 4; i++) { b += line(legs[i], y - 50 * k, legs[i] + (i % 2 ? 4 : -4) * k, y, '#6a4126', 7 * k); }
    b += sh('M ' + (x + 40 * k) + ' ' + (y - 80 * k) + ' L ' + (x + 70 * k) + ' ' + (y - 140 * k) + ' L ' + (x + 90 * k) + ' ' + (y - 130 * k) + ' L ' + (x + 65 * k) + ' ' + (y - 70 * k) + ' Z', '#8a5a34', 3);
    b += sh('M ' + (x + 60 * k) + ' ' + (y - 150 * k) + ' C ' + (x + 80 * k) + ' ' + (y - 170 * k) + ' ' + (x + 120 * k) + ' ' + (y - 160 * k) + ' ' + (x + 126 * k) + ' ' + (y - 140 * k) +
      ' C ' + (x + 120 * k) + ' ' + (y - 126 * k) + ' ' + (x + 80 * k) + ' ' + (y - 120 * k) + ' ' + (x + 64 * k) + ' ' + (y - 128 * k) + ' Z', '#8a5a34', 3);
    b += '<path d="M ' + (x + 76 * k) + ' ' + (y - 160 * k) + ' L ' + (x + 64 * k) + ' ' + (y - 200 * k) + ' M ' + (x + 68 * k) + ' ' + (y - 184 * k) + ' L ' + (x + 50 * k) + ' ' + (y - 196 * k) +
      ' M ' + (x + 90 * k) + ' ' + (y - 162 * k) + ' L ' + (x + 100 * k) + ' ' + (y - 204 * k) + ' M ' + (x + 97 * k) + ' ' + (y - 186 * k) + ' L ' + (x + 114 * k) + ' ' + (y - 196 * k) +
      '" stroke="#c9a77a" stroke-width="' + (6 * k) + '" stroke-linecap="round" fill="none"/>';
    b += circ(x + 92 * k, y - 148 * k, 4 * k, INK, 0);
    b += circ(x + 128 * k, y - 140 * k, (red ? 9 : 6) * k, red ? '#ff2a2a' : '#3a2418', 2);
    if (red) { b += '<circle cx="' + (x + 128 * k) + '" cy="' + (y - 140 * k) + '" r="' + (22 * k) + '" fill="#ff6a5a" opacity="0.35" class="glow"/>'; }
    b += sh('M ' + (x + 50 * k) + ' ' + (y - 100 * k) + ' C ' + (x + 60 * k) + ' ' + (y - 80 * k) + ' ' + (x + 72 * k) + ' ' + (y - 74 * k) + ' ' + (x + 80 * k) + ' ' + (y - 80 * k), 'none', 0, 'stroke="#b8323a" stroke-width="' + (8 * k) + '"');
    return flip ? '<g transform="translate(' + (2 * x) + ' 0) scale(-1 1)">' + b + '</g>' : b;
  }

  function sleigh(x, y, s) {
    var k = s || 1;
    return sh('M ' + (x - 100 * k) + ' ' + (y - 20 * k) + ' L ' + (x - 110 * k) + ' ' + (y - 110 * k) + ' C ' + (x - 60 * k) + ' ' + (y - 90 * k) + ' ' + (x + 40 * k) + ' ' + (y - 90 * k) + ' ' + (x + 80 * k) + ' ' + (y - 70 * k) +
      ' C ' + (x + 110 * k) + ' ' + (y - 60 * k) + ' ' + (x + 100 * k) + ' ' + (y - 20 * k) + ' ' + (x + 70 * k) + ' ' + (y - 20 * k) + ' Z', '#b8323a', 3) +
      '<path d="M ' + (x - 120 * k) + ' ' + y + ' L ' + (x + 110 * k) + ' ' + y + ' C ' + (x + 140 * k) + ' ' + y + ' ' + (x + 140 * k) + ' ' + (y - 24 * k) + ' ' + (x + 120 * k) + ' ' + (y - 24 * k) + '" stroke="#c9a23a" stroke-width="' + (6 * k) + '" fill="none"/>' +
      sh('M ' + (x - 60 * k) + ' ' + (y - 100 * k) + ' L ' + (x - 30 * k) + ' ' + (y - 150 * k) + ' L ' + (x + 10 * k) + ' ' + (y - 100 * k) + ' Z', '#2f7d46', 2) +
      rect(x + 10 * k, y - 130 * k, 40 * k, 40 * k, '#3b6fa8', 2);
  }

  // Santa's sleigh with two reindeer pulling it, Rudolph at the front with the gold bell on his collar.
  // x, y: the sleigh (the team goes off to the right).
  function sleighTeam(x, y, s) {
    var k = s || 1, rx1 = x + 420 * k, rx2 = x + 680 * k;
    var b = '';
    // reins from the sleigh to the reindeer
    b += '<path d="M ' + (x + 120 * k) + ' ' + (y - 60 * k) + ' L ' + (rx1 - 70 * k) + ' ' + (y - 70 * k) + ' M ' + (rx1 + 55 * k) + ' ' + (y - 70 * k) + ' L ' + (rx2 - 70 * k) + ' ' + (y - 70 * k) +
      '" stroke="#7a3a2a" stroke-width="' + (4 * k) + '" fill="none"/>';
    b += sleigh(x, y, k) + reindeer(rx1, y, k * 1.15, false) + reindeer(rx2, y, k * 1.15, true);
    b += bell(rx2 + 73 * k, y - 81 * k, 0.3 * k, true);
    return b;
  }

  // ---------- little things found while searching (about 120 wide, centred on 0,0) ----------
  function starShape(x, y, r, fill) {
    var d = '';
    for (var i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r;
      d += (i ? ' L ' : 'M ') + n(x + rr * Math.cos(a)) + ' ' + n(y + rr * Math.sin(a));
    }
    return sh(d + ' Z', fill || '#f2c230', 3);
  }
  function findIcon(id) {
    switch (id) {
      case 'duck': return ell(0, 40, 60, 8, '#000', 'opacity="0.15"') + sh('M -50 10 C -56 -20 -20 -28 0 -18 C 10 -50 50 -50 52 -20 C 54 -4 40 2 30 4 C 50 10 50 40 20 40 L -30 40 C -50 40 -56 26 -50 10 Z', '#f6cf2e') +
        sh('M 50 -22 L 74 -16 L 50 -8 Z', '#f08a24') + circ(30, -26, 5, '#2a1a12', false);
      case 'sock': return sh('M -24 -56 L 20 -56 L 20 10 C 20 20 30 24 44 26 C 64 30 64 56 40 56 L -10 56 C -30 56 -24 30 -24 10 Z', '#9aa0aa') +
        rect(-24, -56, 44, 14, '#e8e4dc', 3) + circ(30, 44, 6, '#3a2418', false);
      case 'mouse': return ell(0, 40, 60, 8, '#000', 'opacity="0.15"') + sh('M -50 30 C -50 -10 30 -20 46 20 C 50 30 44 38 34 38 L -40 38 C -48 38 -50 34 -50 30 Z', '#a8a29a') +
        circ(30, -6, 14, '#c9b8b0') + circ(46, 22, 5, '#e48a9a', false) + '<path d="M 28 16 L 38 16" stroke="#3a2418" stroke-width="3"/>' +
        '<path d="M -50 30 C -76 30 -70 0 -90 4" stroke="#a8a29a" stroke-width="5" fill="none"/>' + text(-10, -36, 'z z', 26, '#3b6fa8');
      case 'teacup': return sh('M -44 -20 L 40 -20 C 40 20 24 40 -2 40 C -28 40 -44 20 -44 -20 Z', '#f6f2ea') + sh('M 38 -10 C 64 -10 64 22 34 20', 'none', 0, 'stroke="#3a2418" stroke-width="6"') +
        ell(-2, -20, 42, 8, '#a8683a') + ell(-2, 44, 66, 8, '#e8e4dc', 'stroke="#3a2418" stroke-width="3"') + sh('M -30 0 L 20 0', 'none', 0, 'stroke="#b8323a" stroke-width="5"');
      case 'key': return circ(-36, 0, 24, '#d9b445') + circ(-36, 0, 10, '#f7ecd2') + rect(-14, -6, 80, 12, '#d9b445', 3) + rect(46, 6, 10, 18, '#d9b445', 3) + rect(30, 6, 10, 14, '#d9b445', 3);
      case 'yoyo': return circ(0, 10, 40, '#e2662a') + circ(0, 10, 14, '#f6c24a') + '<path d="M 0 -30 L 0 -70" stroke="#f6f2ea" stroke-width="4"/>' + circ(0, -72, 6, '#f6f2ea');
      case 'feather': return sh('M -50 50 C -40 0 10 -50 56 -60 C 50 -10 10 30 -50 50 Z', '#7fb6d9') + '<path d="M -56 58 C -20 20 20 -20 56 -60" stroke="#3a2418" stroke-width="3" fill="none"/>';
      case 'pinecone': return sh('M 0 -50 C 40 -40 44 20 0 54 C -44 20 -40 -40 0 -50 Z', '#8a5a34') +
        '<path d="M -28 -20 L 28 -20 M -34 4 L 34 4 M -28 28 L 28 28 M 0 -50 L 0 54" stroke="#5a3a22" stroke-width="4"/>';
      case 'soldier': return rect(-16, -20, 32, 50, '#b8323a', 3, 4) + rect(-16, 30, 14, 26, '#24365e', 3) + rect(2, 30, 14, 26, '#24365e', 3) +
        circ(0, -36, 16, '#f2c9a8') + rect(-14, -74, 28, 30, '#1a1a1a', 3, 4) + circ(-4, -38, 2.5, '#2a1a12', false) + circ(5, -38, 2.5, '#2a1a12', false);
      case 'globe': return rect(-40, 34, 80, 22, '#8a5a34', 3, 6) + circ(0, -6, 48, '#cfe7f4') + sh('M -30 20 L 0 -30 L 30 20 Z', '#2f7d46') +
        circ(-20, -30, 4, '#fff', false) + circ(16, -40, 3, '#fff', false) + circ(26, -10, 4, '#fff', false) + circ(-30, 0, 3, '#fff', false);
      case 'spider': return '<path d="M -10 0 L -50 -30 M -10 6 L -54 4 M -10 12 L -48 40 M 10 0 L 50 -30 M 10 6 L 54 4 M 10 12 L 48 40" stroke="#2a1a12" stroke-width="5" fill="none"/>' +
        '<path d="M 0 -20 L 0 -80" stroke="#bbb" stroke-width="2"/>' + circ(0, 6, 22, '#3a2c2a') + circ(-8, 0, 6, '#fff', false) + circ(8, 0, 6, '#fff', false) +
        circ(-8, 1, 3, '#2a1a12', false) + circ(8, 1, 3, '#2a1a12', false) + '<path d="M -8 14 Q 0 20 8 14" stroke="#fff" stroke-width="2" fill="none"/>';
      case 'ticket': return rect(-60, -32, 120, 64, '#e8d5a6', 3, 6) + text(0, -2, 'POLAR', 22, '#6e1f2a', 'middle', 'font-weight="bold"') + text(0, 22, 'EXPRESS', 18, '#6e1f2a') +
        '<path d="M -40 -32 L -40 32" stroke="#a89060" stroke-width="2" stroke-dasharray="5 5"/>';
      case 'button': return circ(0, 0, 44, '#c9a23a') + circ(0, 0, 32, '#e2c25a', false) + circ(-10, -10, 6, '#7a5a1a', false) + circ(10, -10, 6, '#7a5a1a', false) +
        circ(-10, 10, 6, '#7a5a1a', false) + circ(10, 10, 6, '#7a5a1a', false);
      case 'top': return sh('M -50 -10 C -50 -30 50 -30 50 -10 L 0 54 Z', '#3b8f6a') + sh('M -50 -10 C -30 0 30 0 50 -10', 'none', 0, 'stroke="#f6c24a" stroke-width="8"') +
        rect(-6, -52, 12, 26, '#8a5a34', 3);
      case 'plane': return sh('M -60 10 L 60 -30 L -10 30 Z', '#f6f2ea') + sh('M -10 30 L 60 -30 L 0 10 Z', '#d9d4c8') + '<path d="M -60 10 L 0 10" stroke="#3a2418" stroke-width="2"/>';
      case 'balloon': return '<path d="M 0 40 C -10 60 10 70 0 90" stroke="#3a2418" stroke-width="3" fill="none"/>' + sh('M 0 40 C -50 30 -50 -60 0 -60 C 50 -60 50 30 0 40 Z', '#d9343a') +
        sh('M -6 40 L 6 40 L 0 48 Z', '#d9343a') + ell(-16, -30, 8, 14, '#fff', 'opacity="0.5"');
      case 'star': return '<circle cx="0" cy="0" r="70" fill="#ffe9a0" opacity="0.3"/>' + starShape(0, 0, 56, '#f2c230');
    }
    return '';
  }

  // ---------- intro and ending scenes (backgrounds; characters are added by the game) ----------

  function houseOutside() {
    var s = sky('skyH', 0, 0, 1600, 900, 0) + stars(3, 0, 0, 1600, 360, 60, 0);
    s += hills(600, '#e9eef5');
    s += pine(170, 680, 1.2, true) + pine(1420, 690, 1.3, true) + pine(1300, 700, 0.9, true);
    // the house
    s += rect(520, 360, 560, 330, '#e8dcc4', 3) + sh('M 480 370 L 800 170 L 1120 370 Z', '#7a3a2a', 3) + sh('M 500 360 L 800 175 L 1100 360 Q 800 330 500 360 Z', '#f4f1ea', 0);
    s += rect(960, 210, 60, 110, '#8a5a34', 3);
    for (var w = 0; w < 2; w++) { s += rect(580 + w * 340, 430, 130, 110, '#ffd98a', 3, 6) + line(645 + w * 340, 430, 645 + w * 340, 540, '#8a5a34', 5) + line(580 + w * 340, 485, 710 + w * 340, 485, '#8a5a34', 5); }
    s += rect(750, 560, 100, 130, '#6e1f2a', 3, 8) + circ(830, 625, 6, '#c9a23a', 0) + circ(800, 590, 24, '#2f6b45', 2) + circ(800, 590, 12, '#e8dcc4', 0);
    s += garland(530, 1070, 365, 1);
    // street sign
    s += line(300, 700, 300, 560, '#3a3a3a', 8) + rect(200, 520, 200, 50, '#2a4a7a', 3, 6) + text(300, 553, 'Rue de Pouilly', 24, '#ffffff');
    s += rect(0, 690, 1600, 210, '#f2efe8', false);
    return s;
  }

  function livingRoom() {
    var s = rect(0, 0, 1600, 900, '#7a3a2a', false);
    for (var i = 0; i < 16; i++) { s += '<path d="M ' + (i * 100 + 30) + ' 0 L ' + (i * 100 + 30) + ' 620" stroke="#6a3222" stroke-width="4" opacity="0.5"/>'; }
    s += rect(0, 620, 1600, 280, '#8a5a34', false);
    s += sky('skyLR', 1180, 120, 300, 260, 0) + stars(9, 1180, 120, 300, 200, 14, 0) + sh(roundRect(1180, 120, 300, 260, 10), 'none', 0, 'stroke="#f2efe8" stroke-width="16"');
    s += sh('M 120 660 L 300 140 L 480 660 Z', '#2f6b45', 3) + circ(300, 140, 22, '#ffd24a', 3);
    var cols = ['#ff5a4e', '#ffd24a', '#5ad1ff'];
    for (var b = 0; b < 14; b++) { s += circ(180 + (b * 37) % 240, 250 + b * 28, 11, cols[b % 3], 2); }
    s += rect(150, 650, 80, 60, '#b8323a', 2, 4) + rect(250, 640, 90, 70, '#3b6fa8', 2, 4) + rect(360, 655, 70, 55, '#2f7d46', 2, 4);
    s += garland(560, 1560, 40, 1);
    return s;
  }

  function journey(offset) {
    var s = sky('skyJ', 0, 0, 1600, 900, 0) + stars(21, 0, 0, 1600, 420, 80, 0) + aurora(1.3);
    s += '<g class="scroll">' + sh('M -400 560 L -100 260 L 200 560 Z M 100 560 L 450 200 L 800 560 Z M 700 560 L 1000 280 L 1300 560 Z M 1200 560 L 1550 230 L 1900 560 Z', '#cfd8e8', 3) +
      sh('M -160 340 L -100 260 L -40 340 Z M 380 290 L 450 200 L 520 290 Z M 940 360 L 1000 280 L 1060 360 Z M 1480 320 L 1550 230 L 1620 320 Z', '#ffffff', 0) + '</g>';
    s += hills(580, '#e9eef5');
    s += ell(500, 690, 260, 40, '#bfe3f2', 'opacity="0.9"');
    for (var i = 0; i < 8; i++) { s += pine(60 + i * 210, 650 + (i % 2) * 20, 0.9, true); }
    s += rect(0, 700, 1600, 26, '#6a5a4a', false) + rect(0, 726, 1600, 180, '#f2efe8', false);
    // the Polar Express going by, small in the distance (the front of the train is on the right)
    s += '<g class="trainRun"><g transform="translate(-1600 312) scale(0.6)">' + trainCars({}, 1, false) + '</g></g>';
    return s;
  }

  function northPole() {
    var s = sky('skyNP', 0, 0, 1600, 900, 0.05) + stars(5, 0, 0, 1600, 380, 60, 0) + aurora(1.4);
    s += hills(560, '#e9eef5');
    // the workshop building with lanterns
    s += rect(820, 300, 620, 340, '#b8323a', 3) + sh('M 780 310 L 1130 120 L 1480 310 Z', '#f4f1ea', 3);
    s += rect(1060, 470, 140, 170, '#6a4126', 3, 70) + text(1130, 458, 'NORTH POLE', 30, '#ffd24a', 'middle', 'font-weight="bold"');
    for (var w = 0; w < 3; w++) { s += rect(880 + w * 190, 350, 90, 70, '#ffe08a', 3, 8); }
    s += garland(820, 1440, 300, 1);
    // the platform
    s += rect(0, 640, 1600, 40, '#8a5a34', 3) + rect(0, 680, 1600, 220, '#f2efe8', false);
    for (var l = 0; l < 5; l++) { s += line(120 + l * 160, 640, 120 + l * 160, 470, '#2a2a2a', 6) + circ(120 + l * 160, 460, 18, '#ffd98a', 3); }
    // candy-cane pole
    s += rect(1520, 300, 26, 360, '#f6f2ea', 3) + '<path d="M 1520 320 L 1546 300 M 1520 360 L 1546 340 M 1520 400 L 1546 380 M 1520 440 L 1546 420 M 1520 480 L 1546 460 M 1520 520 L 1546 500 M 1520 560 L 1546 540 M 1520 600 L 1546 580" stroke="#c0262c" stroke-width="9"/>';
    return s;
  }

  function workshop() {
    var s = rect(0, 0, 1600, 900, '#8a5a34', false);
    for (var i = 0; i < 12; i++) { s += rect(i * 140, 0, 6, 620, '#6a4126', false); }
    s += rect(0, 620, 1600, 280, '#6a4126', false);
    s += rect(100, 470, 1400, 40, '#c48a52', 3) + rect(140, 510, 30, 120, '#6a4126', 2) + rect(1430, 510, 30, 120, '#6a4126', 2);
    // toys on the bench
    s += circ(260, 430, 36, '#c49a6a', 3) + circ(236, 400, 14, '#c49a6a', 3) + circ(284, 400, 14, '#c49a6a', 3) + circ(250, 428, 4, INK, 0) + circ(270, 428, 4, INK, 0);
    s += sh('M 420 470 L 420 380 L 500 380 L 520 420 L 560 420 L 560 470 Z', '#3b6fa8', 3) + circ(450, 470, 14, '#2a2a2a', 2) + circ(530, 470, 14, '#2a2a2a', 2);
    s += sh('M 660 470 C 640 400 720 360 760 400 C 790 430 760 470 760 470 Z', '#b8323a', 3) + line(700, 400, 700, 320, '#c9a23a', 6);
    s += sh('M 900 470 L 940 330 L 980 470 Z', '#ffd24a', 3) + sh('M 940 330 L 1040 360 L 950 380 Z', '#2f7d46', 2);
    s += rect(1120, 380, 90, 90, '#2f7d46', 3) + rect(1220, 400, 70, 70, '#b8323a', 3) + rect(1150, 330, 60, 50, '#3b6fa8', 3);
    // shelves of presents
    for (var r = 0; r < 2; r++) {
      s += rect(80, 120 + r * 150, 1440, 16, '#4e2c1b', 2);
      for (var p = 0; p < 12; p++) { s += rect(110 + p * 118, 60 + r * 150, 70, 60, ['#b8323a', '#2f7d46', '#3b6fa8', '#ffd24a'][(p + r) % 4], 2, 4); }
    }
    s += garland(60, 1540, 30, 1);
    return s;
  }

  function snowyField(dawn) {
    var s = sky('skySF', 0, 0, 1600, 900, dawn || 0) + stars(11, 0, 0, 1600, 360, 60, dawn || 0) + aurora(1 - (dawn || 0));
    s += hills(560, '#e9eef5') + rect(0, 660, 1600, 240, '#f2efe8', false);
    for (var i = 0; i < 6; i++) { s += pine(100 + i * 290, 640, 1, true); }
    return s;
  }

  function nightCorridor() {
    var c = carInside('sleeping', { dawn: 0, spirit: 0.2 });
    return c.svg + rect(0, 0, 1600, 900, '#0a0e22', false).replace('fill="#0a0e22"', 'fill="#0a0e22" opacity="0.62"') +
      '<circle cx="800" cy="180" r="160" fill="#ffe9a0" opacity="0.12"/>';
  }

  return {
    DEFS: DEFS, sh: sh, rect: rect, circ: circ, line: line, text: text, g: g, roundRect: roundRect,
    bell: bell, findIcon: findIcon, starShape: starShape, sleighTeam: sleighTeam, sparkles: sparkles, garland: garland, sky: sky, stars: stars,
    trainOutside: trainOutside, trainOnly: trainOnly, carInside: carInside, CAR_ORDER: CAR_ORDER, CAR_LABEL: CAR_LABEL,
    elf: elf, santa: santa, reindeer: reindeer, sleigh: sleigh,
    houseOutside: houseOutside, livingRoom: livingRoom, journey: journey, northPole: northPole,
    workshop: workshop, snowyField: snowyField, nightCorridor: nightCorridor, mix: mix
  };
})();
