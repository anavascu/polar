/*
 * Robbery on the Polar Express - character portraits (head and shoulders).
 * "Vintage storybook" style: muted colours, brown outlines slightly offset, paper grain.
 * Classic JavaScript (ES5): no modules, no arrow functions, no template strings.
 * Drawn with code only: no photos.
 *
 * Every portrait uses the same frame: viewBox "40 40 420 600", head centred at x = 250.
 */
var Retratos = (function () {

  var INK = '#3a2418';

  // ---------- shared shapes ----------

  var KID_FACE = 'M 146 236 C 146 158 196 118 250 118 C 304 118 354 158 354 236 C 354 306 312 360 250 360 C 188 360 146 306 146 236 Z';
  var MAN_FACE = 'M 160 222 C 160 148 202 110 250 110 C 298 110 340 148 340 222 C 340 292 318 344 282 364 ' +
    'C 270 371 260 374 250 374 C 240 374 230 371 218 364 C 182 344 160 292 160 222 Z';
  // like MAN_FACE, but narrower at the sides of the jaw
  var NARROW_JAW_FACE = 'M 160 222 C 160 148 202 110 250 110 C 298 110 340 148 340 222 C 339 289 313 342 280 363 ' +
    'C 269 370 260 374 250 374 C 240 374 231 370 220 363 C 187 342 161 289 160 222 Z';
  var PAPI_FACE = 'M 160 222 C 160 148 202 110 250 110 C 298 110 340 148 340 222 C 339 286 314 334 281 352 ' +
    'C 270 358 260 362 250 362 C 240 362 230 358 219 352 C 186 334 161 286 160 222 Z';
  var WOMAN_FACE = 'M 164 224 C 164 150 204 114 250 114 C 296 114 336 150 336 224 C 336 296 304 354 250 362 C 196 354 164 296 164 224 Z';

  var KID_EARS = 'M 152 226 C 130 218 122 246 128 264 C 134 282 148 290 160 284 Z M 348 226 C 370 218 378 246 372 264 C 366 282 352 290 340 284 Z';
  var ADULT_EARS = 'M 166 216 C 146 208 138 236 144 254 C 150 272 162 280 172 274 Z M 334 216 C 354 208 362 236 356 254 C 350 272 338 280 328 274 Z';

  var KID_NECK = 'M 216 340 L 212 410 C 228 424 272 424 288 410 L 284 340 Z';
  var ADULT_NECK = 'M 222 340 L 220 416 C 234 428 266 428 280 416 L 278 340 Z';

  var KID_BODY = 'M 84 660 C 84 560 94 484 130 458 C 158 440 190 424 214 410 C 232 422 268 422 286 410 ' +
    'C 310 424 342 440 370 458 C 406 484 416 560 416 660 Z';
  var ADULT_BODY = 'M 58 660 C 58 556 70 480 116 452 C 150 432 192 420 220 414 C 236 426 264 426 280 414 ' +
    'C 308 420 350 432 384 452 C 430 480 442 556 442 660 Z';

  function sh(d, fill, line, face) { return { d: d, fill: fill, line: line !== false, face: !!face }; }
  function mirror(d) {
    // mirrors a path around x = 250 (only absolute commands with coordinate pairs)
    var t = d.replace(/,/g, ' ').split(/\s+/), out = [], i = 0;
    while (i < t.length) {
      if (t[i] === '') { i++; continue; }
      if (/^[A-Za-z]$/.test(t[i])) { out.push(t[i]); i++; continue; }
      out.push(String(500 - parseFloat(t[i])) + ' ' + t[i + 1]);
      i += 2;
    }
    return out.join(' ');
  }
  function both(d) { return d + ' ' + mirror(d); }

  // ---------- face features ----------

  // A storybook eye: almond-shaped white, coloured iris, pupil, light, upper lid (and lashes).
  var eyeCount = 0;
  function eye(f, x, side) {
    var ey = f.ey, w = f.erx * 1.55, h = f.ery * 1.05, s = '';
    var r = h * 0.92;
    var id = 'eyeclip' + (eyeCount++);
    var almond = 'M ' + (x - w) + ' ' + ey + ' C ' + (x - w * 0.55) + ' ' + (ey - h * 1.25) + ' ' + (x + w * 0.55) + ' ' + (ey - h * 1.25) + ' ' + (x + w) + ' ' + ey +
      ' C ' + (x + w * 0.5) + ' ' + (ey + h * 0.95) + ' ' + (x - w * 0.5) + ' ' + (ey + h * 0.95) + ' ' + (x - w) + ' ' + ey + ' Z';
    s += '<clipPath id="' + id + '"><path d="' + almond + '"/></clipPath>';
    s += '<path d="' + almond + '" fill="#fbf7f1"/>';
    s += '<g clip-path="url(#' + id + ')">';
    s += '<circle cx="' + x + '" cy="' + (ey + h * 0.05) + '" r="' + r + '" fill="' + (f.iris || '#6b4226') + '" stroke="' + INK + '" stroke-width="' + (r * 0.14) + '"/>';
    s += '<circle cx="' + x + '" cy="' + (ey + h * 0.05) + '" r="' + (r * 0.62) + '" fill="none" stroke="#ffffff" stroke-width="' + (r * 0.12) + '" opacity="0.18"/>';
    s += '<circle cx="' + x + '" cy="' + (ey + h * 0.05) + '" r="' + (r * 0.45) + '" fill="#1a0f08"/>';
    s += '<path d="M ' + (x - w) + ' ' + (ey - h * 0.5) + ' C ' + (x - w * 0.5) + ' ' + (ey - h * 1.1) + ' ' + (x + w * 0.5) + ' ' + (ey - h * 1.1) + ' ' + (x + w) + ' ' + (ey - h * 0.5) +
      ' L ' + (x + w) + ' ' + (ey - h * 1.4) + ' L ' + (x - w) + ' ' + (ey - h * 1.4) + ' Z" fill="#8a6a58" opacity="0.18"/>';
    s += '</g>';
    s += '<circle cx="' + (x + r * 0.35) + '" cy="' + (ey - r * 0.3) + '" r="' + (r * 0.26) + '" fill="#ffffff"/>';
    // upper lid line, thicker at the outer corner
    s += '<path d="M ' + (x - w - 1) + ' ' + (ey + 1) + ' C ' + (x - w * 0.55) + ' ' + (ey - h * 1.3) + ' ' + (x + w * 0.55) + ' ' + (ey - h * 1.3) + ' ' + (x + w + 1) + ' ' + (ey + 1) +
      '" fill="none" stroke="' + INK + '" stroke-width="' + Math.max(2.4, h * 0.28) + '" stroke-linecap="round"/>';
    if (f.lashes) {
      var ox = x + side * w;
      s += '<path d="M ' + ox + ' ' + (ey - 1) + ' l ' + (side * 6) + ' -5 M ' + (ox - side * 5) + ' ' + (ey - h * 0.7) + ' l ' + (side * 4) + ' -6" stroke="' + INK + '" stroke-width="2.2" stroke-linecap="round"/>';
    }
    return s;
  }

  function features(f) {
    var s = '';
    var xs = [250 - f.dx, 250 + f.dx];
    for (var i = 0; i < 2; i++) {
      var x = xs[i];
      s += eye(f, x, i === 0 ? -1 : 1);
      // happy lower lid (adults only)
      if (f.erx <= 9) s += '<path d="M ' + (x - f.erx - 3) + ' ' + (f.ey + f.ery + 4) + ' C ' + (x - 5) + ' ' + (f.ey + f.ery + 8) + ' ' + (x + 5) + ' ' + (f.ey + f.ery + 8) + ' ' + (x + f.erx + 3) + ' ' + (f.ey + f.ery + 3) +
        '" fill="none" stroke="#c98a6c" stroke-width="1.6" stroke-linecap="round"/>';
      // eyebrow
      var by = f.ey - f.ery - f.browGap;
      s += '<path d="M ' + (x - 16) + ' ' + (by + 4) + ' C ' + (x - 6) + ' ' + (by - 4) + ' ' + (x + 8) + ' ' + (by - 4) + ' ' + (x + 16) + ' ' + (by + 2) +
        '" fill="none" stroke="' + f.brow + '" stroke-width="' + (f.browW || 4) + '" stroke-linecap="round"/>';
    }
    // nose
    var ny = f.ny, adult = f.erx <= 9;
    if (adult) {
      // bridge of the nose, from between the eyes
      s += '<path d="M 253 ' + (ny - 30) + ' C 252 ' + (ny - 16) + ' 248 ' + (ny - 4) + ' 243 ' + (ny + 4) + '" fill="none" stroke="#b97f62" stroke-width="2.2" stroke-linecap="round"/>';
    }
    // rounded tip and nostrils
    s += '<path d="M 243 ' + (ny + 2) + ' C 233 ' + (ny + 13) + ' 241 ' + (ny + 22) + ' 252 ' + (ny + 20) + ' C 261 ' + (ny + 19) + ' 265 ' + (ny + 13) + ' 260 ' + (ny + 8) +
      '" fill="none" stroke="#b97f62" stroke-width="2.4" stroke-linecap="round"/>';
    s += '<path d="M 240 ' + (ny + 15) + ' C 242 ' + (ny + 18) + ' 245 ' + (ny + 18) + ' 246 ' + (ny + 16) + ' M 256 ' + (ny + 16) + ' C 257 ' + (ny + 18) + ' 260 ' + (ny + 17) + ' 261 ' + (ny + 14) +
      '" fill="none" stroke="#b97f62" stroke-width="1.6" stroke-linecap="round" opacity="0.8"/>';
    // cheeks
    if (f.blush) {
      s += '<ellipse cx="' + (250 - f.dx - 15) + '" cy="' + f.cy + '" rx="' + f.blush + '" ry="' + (f.blush * 0.62) + '" fill="#f08a80" opacity="0.5"/>';
      s += '<ellipse cx="' + (250 + f.dx + 15) + '" cy="' + f.cy + '" rx="' + f.blush + '" ry="' + (f.blush * 0.62) + '" fill="#f08a80" opacity="0.5"/>';
    }
    s += mouth(f);
    return s;
  }

  function mouth(f) {
    var y = f.my, w = f.mw, s = '';
    var kidLips = f.erx > 9;
    var lip = f.lip || (kidLips ? '#e3a395' : '#cf9a86');
    var lipOp = kidLips ? 0.9 : 1;
    if (f.mouth === 'closed') {
      var lh = f.lipH || 1;
      // upper lip with a little bow, and a fuller lower lip
      s += '<path d="M ' + (250 - w) + ' ' + y + ' C ' + (250 - w * 0.55) + ' ' + (y - 5 * lh) + ' ' + (250 - 5) + ' ' + (y - 7 * lh) + ' 250 ' + (y - 3 * lh) +
        ' C ' + (250 + 5) + ' ' + (y - 7 * lh) + ' ' + (250 + w * 0.55) + ' ' + (y - 5 * lh) + ' ' + (250 + w) + ' ' + y +
        ' C ' + (250 + w / 2) + ' ' + (y + 12) + ' ' + (250 - w / 2) + ' ' + (y + 12) + ' ' + (250 - w) + ' ' + y + ' Z" fill="' + lip + '" opacity="' + lipOp + '"/>';
      s += '<path d="M ' + (250 - w * 0.82) + ' ' + (y + 6) + ' C ' + (250 - w * 0.6) + ' ' + (y + 16 * lh) + ' ' + (250 + w * 0.6) + ' ' + (y + 16 * lh) + ' ' + (250 + w * 0.82) + ' ' + (y + 6) +
        ' C ' + (250 + w / 2) + ' ' + (y + 11) + ' ' + (250 - w / 2) + ' ' + (y + 11) + ' ' + (250 - w * 0.82) + ' ' + (y + 6) + ' Z" fill="' + lip + '" opacity="' + lipOp + '"/>';
      s += '<path d="M ' + (250 - w) + ' ' + y + ' C ' + (250 - w / 2) + ' ' + (y + 12) + ' ' + (250 + w / 2) + ' ' + (y + 12) + ' ' + (250 + w) + ' ' + y +
        '" fill="none" stroke="' + INK + '" stroke-width="2.6" stroke-linecap="round"/>';
      s += '<path d="M ' + (250 - w - 5) + ' ' + (y - 4) + ' C ' + (250 - w - 3) + ' ' + y + ' ' + (250 - w - 1) + ' ' + (y + 2) + ' ' + (250 - w + 2) + ' ' + (y + 3) +
        ' M ' + (250 + w + 5) + ' ' + (y - 4) + ' C ' + (250 + w + 3) + ' ' + y + ' ' + (250 + w + 1) + ' ' + (y + 2) + ' ' + (250 + w - 2) + ' ' + (y + 3) +
        '" fill="none" stroke="#b97f62" stroke-width="1.8" stroke-linecap="round"/>';
      return s;
    }
    // open grin with top teeth (and the gap for Ewan) and a hint of bottom teeth
    var k = w / 38;
    function X(dx) { return 250 + dx * k; }
    function Y(dy) { return y + dy * k; }
    s += '<path d="M ' + X(-38) + ' ' + Y(0) + ' C ' + X(-20) + ' ' + Y(18) + ' ' + X(20) + ' ' + Y(18) + ' ' + X(38) + ' ' + Y(0) +
      ' C ' + X(32) + ' ' + Y(24) + ' ' + X(16) + ' ' + Y(32) + ' ' + X(0) + ' ' + Y(32) + ' C ' + X(-16) + ' ' + Y(32) + ' ' + X(-32) + ' ' + Y(24) + ' ' + X(-38) + ' ' + Y(0) + ' Z" fill="#6b1f22"/>';
    s += '<path d="M ' + X(-34) + ' ' + Y(3) + ' C ' + X(-18) + ' ' + Y(18) + ' ' + X(18) + ' ' + Y(18) + ' ' + X(34) + ' ' + Y(3) +
      ' L ' + X(31) + ' ' + Y(10) + ' C ' + X(16) + ' ' + Y(22) + ' ' + X(-16) + ' ' + Y(22) + ' ' + X(-31) + ' ' + Y(10) + ' Z" fill="#fffaf2"/>';
    if (f.gap) {
      s += '<path d="M ' + X(-14) + ' ' + Y(13) + ' L ' + X(-4) + ' ' + Y(15) + ' L ' + X(-4) + ' ' + Y(21) + ' L ' + X(-14) + ' ' + Y(19) + ' Z" fill="#3a1010"/>';
    }
    s += '<path d="M ' + X(-20) + ' ' + Y(27) + ' C ' + X(-8) + ' ' + Y(31) + ' ' + X(8) + ' ' + Y(31) + ' ' + X(20) + ' ' + Y(27) +
      ' L ' + X(21) + ' ' + Y(24) + ' C ' + X(8) + ' ' + Y(28) + ' ' + X(-8) + ' ' + Y(28) + ' ' + X(-21) + ' ' + Y(24) + ' Z" fill="#f4ede2"/>';
    s += '<path d="M ' + X(-38) + ' ' + Y(0) + ' C ' + X(-22) + ' ' + Y(7) + ' ' + X(-8) + ' ' + Y(7) + ' ' + X(0) + ' ' + Y(9) +
      ' C ' + X(8) + ' ' + Y(7) + ' ' + X(22) + ' ' + Y(7) + ' ' + X(38) + ' ' + Y(0) +
      ' C ' + X(20) + ' ' + Y(18) + ' ' + X(-20) + ' ' + Y(18) + ' ' + X(-38) + ' ' + Y(0) + ' Z" fill="' + lip + '" opacity="' + lipOp + '"/>';
    s += '<path d="M ' + X(-35) + ' ' + Y(8) + ' C ' + X(-28) + ' ' + Y(26) + ' ' + X(-14) + ' ' + Y(32) + ' ' + X(0) + ' ' + Y(32) +
      ' C ' + X(14) + ' ' + Y(32) + ' ' + X(28) + ' ' + Y(26) + ' ' + X(35) + ' ' + Y(8) +
      ' C ' + X(30) + ' ' + Y(32) + ' ' + X(14) + ' ' + Y(kidLips ? 39 : 41) + ' ' + X(0) + ' ' + Y(kidLips ? 39 : 41) + ' C ' + X(-14) + ' ' + Y(kidLips ? 39 : 41) + ' ' + X(-30) + ' ' + Y(32) + ' ' + X(-35) + ' ' + Y(8) + ' Z" fill="' + lip + '" opacity="' + lipOp + '"/>';
    s += '<ellipse cx="' + X(6) + '" cy="' + Y(kidLips ? 35.5 : 37) + '" rx="' + (6 * k) + '" ry="' + (1.3 * k) + '" fill="#ffffff" opacity="0.3"/>';
    s += '<path d="M ' + X(-38) + ' ' + Y(0) + ' C ' + X(-20) + ' ' + Y(18) + ' ' + X(20) + ' ' + Y(18) + ' ' + X(38) + ' ' + Y(0) + '" fill="none" stroke="' + INK + '" stroke-width="2" stroke-linecap="round"/>';
    // smile lines at the corners of the mouth (adults only)
    if (!kidLips) s += '<path d="M ' + X(-46) + ' ' + Y(-6) + ' C ' + X(-47) + ' ' + Y(0) + ' ' + X(-44) + ' ' + Y(6) + ' ' + X(-38) + ' ' + Y(8) +
      ' M ' + X(46) + ' ' + Y(-6) + ' C ' + X(47) + ' ' + Y(0) + ' ' + X(44) + ' ' + Y(6) + ' ' + X(38) + ' ' + Y(8) + '" fill="none" stroke="#c98a6c" stroke-width="2" stroke-linecap="round"/>';
    return s;
  }

  function strokes(list, colour, width) {
    var s = '';
    for (var i = 0; i < list.length; i++) {
      s += '<path d="' + list[i] + '" fill="none" stroke="' + colour + '" stroke-width="' + (width || 2.2) + '" stroke-linecap="round" opacity="0.7"/>';
    }
    return s;
  }

  // ---------- the characters ----------

  var SKIN = { ewan: '#f0cdb0', ander: '#f6d6c2', adelyn: '#f3d2bb', papi: '#e3b994', mami: '#f0caaf', maria: '#e7bf9c', santi: '#e1b38e', whistle: '#eec4a2', santa: '#f0c4a4' };

  var C = {};

  C.ewan = function () {
    var skin = SKIN.ewan;
    var hair = 'M 136 238 C 124 190 132 150 156 126 C 160 112 172 106 184 106 C 192 94 208 88 222 92 ' +
      'C 234 82 254 82 266 90 C 280 84 298 88 306 98 C 322 98 336 108 340 120 C 360 134 372 160 372 190 ' +
      'C 376 210 372 230 366 246 C 360 230 352 220 344 214 C 344 226 336 232 326 234 C 330 222 322 210 312 206 ' +
      'C 306 220 292 226 280 226 C 284 214 276 202 266 198 C 256 210 242 214 228 212 C 232 202 226 192 218 188 ' +
      'C 206 198 192 202 180 200 C 184 192 180 184 174 180 C 160 192 152 208 152 224 Z';
    return {
      hairFills: ['#7a5a40'], scaleTop: true,
      halo: '#e3c98f',
      shapes: [
        sh(KID_BODY, '#3b6fa8'),
        sh('M 88 532 C 180 552 320 552 412 532 L 413 552 C 320 572 180 572 87 552 Z', '#a9cbe0', false),
        sh('M 87 564 C 180 584 320 584 413 564 L 413 572 C 320 592 180 592 87 572 Z', '#a9cbe0', false),
        sh(KID_NECK, skin),
        sh('M 216 404 C 228 418 242 430 252 440 L 238 462 C 218 448 200 430 190 416 Z', '#c9dfe9'),
        sh('M 284 404 C 272 418 258 430 248 440 L 262 462 C 282 448 300 430 310 416 Z', '#c9dfe9'),
        sh('M 241 420 L 259 420 L 260 480 L 240 480 Z', '#335f92', false),
        sh(KID_EARS, skin),
        sh(KID_FACE, skin, true, true),
        sh(hair, '#7a5a40'),
        sh('M 238 90 C 233 78 238 68 250 66 C 245 75 247 82 252 89 Z', '#7a5a40'),
        sh('M 304 99 C 309 86 319 81 330 83 C 322 89 318 96 318 105 Z', '#7a5a40'),
        sh('M 140 196 C 128 191 122 199 122 208 C 129 204 135 205 140 212 Z', '#7a5a40'),
        sh('M 182 108 C 172 98 162 100 158 106 C 166 106 172 110 176 116 Z', '#7a5a40')
      ],
      face: { iris: '#3e2516',  ey: 258, dx: 45, erx: 10, ery: 12, browGap: 18, brow: '#6a4529', ny: 284, cy: 294, blush: 24, mouth: 'grin', gap: true, my: 312, mw: 38 },
      top: strokes(['M 180 120 C 222 132 258 164 280 222', 'M 214 104 C 250 122 302 148 324 230', 'M 160 150 C 192 160 230 172 240 210',
        'M 260 96 C 304 108 336 146 356 210', 'M 150 180 C 160 170 170 168 182 170', 'M 300 120 C 320 132 330 150 336 170',
        'M 230 110 C 244 126 250 140 252 160'], '#5a3e2a'),
      topBody: '<circle cx="250" cy="446" r="4.5" fill="#fffaf2"/>', head: 7, back: []
    };
  };

  C.ander = function () {
    var skin = SKIN.ander;
    var hairCol = '#b38b55';
    return {
      hairFills: [hairCol], scaleTop: true,
      halo: '#e3c98f',
      shapes: [
        // bob, at the back
        sh('M 250 100 C 174 100 132 150 132 236 C 132 292 136 330 146 362 C 156 376 172 374 182 364 C 188 372 200 372 206 362 ' +
          'L 294 362 C 300 372 312 372 318 364 C 328 374 344 376 354 362 C 364 330 368 292 368 236 C 368 150 326 100 250 100 Z', hairCol),
        // red hoodie, open, black T-shirt
        sh('M 150 452 C 170 420 210 404 250 404 C 290 404 330 420 350 452 Z', '#a83a2e'),
        sh(KID_BODY, '#b8423a'),
        sh('M 214 412 C 230 424 270 424 286 412 L 296 660 L 204 660 Z', '#2b2a2e'),
        sh('M 210 414 L 202 660 M 290 414 L 298 660', 'none'),
        sh('M 130 470 C 150 476 160 470 170 460 M 370 470 C 350 476 340 470 330 460', 'none', false),
        sh(KID_NECK, skin),
        sh(KID_EARS, skin),
        sh(KID_FACE, skin, true, true),
        // side-swept fringe, longer on one side
        sh('M 334 146 C 300 112 222 104 180 128 C 150 148 138 192 140 240 C 142 282 148 320 144 352 ' +
          'C 162 332 168 292 168 252 C 170 216 186 198 212 194 C 252 190 298 176 334 154 Z', hairCol),
        sh('M 348 168 C 362 218 362 290 358 344 C 344 324 338 284 338 244 C 338 212 342 188 348 168 Z', hairCol)
      ],
      face: { iris: '#3e2516',  ey: 262, dx: 45, erx: 12, ery: 14, browGap: 16, brow: '#a07a4c', ny: 290, cy: 300, blush: 24, mouth: 'grin', my: 314, mw: 34 },
      top: strokes(['M 300 128 C 250 130 200 150 176 200', 'M 270 116 C 220 126 180 160 164 230', 'M 320 150 C 280 170 230 184 200 190'], '#d8b878', 2.6),
      topBody: '<path d="M 208 414 L 201 660 M 292 414 L 299 660" stroke="#f2efe8" stroke-width="3"/>', head: 7, back: [0]
    };
  };

  C.adelyn = function () {
    var skin = SKIN.adelyn;
    var hairCol = '#9a6a44';
    var curtain = 'M 250 116 C 196 116 158 144 150 200 C 144 260 144 330 136 400 C 128 460 132 520 124 580 ' +
      'C 136 592 148 586 154 576 C 162 588 176 586 182 574 C 176 520 170 460 170 400 C 168 330 162 272 170 222 C 182 178 222 154 250 150 Z';
    return {
      hairFills: [hairCol], scaleTop: true,
      halo: '#e3c98f',
      shapes: [
        sh('M 250 104 C 174 104 136 154 136 236 C 136 330 128 430 124 540 C 150 560 200 560 230 540 L 270 540 C 300 560 350 560 376 540 ' +
          'C 372 430 364 330 364 236 C 364 154 326 104 250 104 Z', hairCol),
        // mint knitted cardigan, black top
        sh(KID_BODY, '#cfe0cb'),
        sh('M 214 412 C 230 424 270 424 286 412 L 250 480 Z', '#2b2a2e'),
        sh('M 250 480 L 250 660', 'none'),
        sh(KID_NECK, skin),
        sh(KID_EARS, 'none', false),
        sh('M 150 236 C 150 160 198 122 250 122 C 302 122 350 160 350 236 C 350 304 310 356 250 358 C 190 356 150 304 150 236 Z', skin, true, true),
        sh(curtain, hairCol),
        sh(mirror(curtain), hairCol)
      ],
      face: { iris: '#3e2516',  lip: '#cc6e70',  ey: 256, dx: 44, erx: 10, ery: 12, browGap: 16, brow: '#7a5234', ny: 282, cy: 292, blush: 22, mouth: 'grin', my: 310, mw: 36, lashes: true },
      top: strokes([both('M 156 300 C 152 380 150 460 142 550'), both('M 164 240 C 158 300 158 360 156 420')], '#c08a5a', 2),
      head: 5, back: [0],
      topBody: knit() + '<circle cx="256" cy="510" r="4" fill="#fbf8ee" stroke="' + INK + '" stroke-width="1"/><circle cx="256" cy="560" r="4" fill="#fbf8ee" stroke="' + INK + '" stroke-width="1"/>'
    };
  };

  function knit() {
    var s = '';
    for (var r = 0; r < 4; r++) {
      for (var q = 0; q < 6; q++) {
        var x = 110 + q * 52 + (q > 2 ? 24 : 0), y = 500 + r * 36;
        if (x > 200 && x < 300) { continue; }
        s += '<path d="M ' + x + ' ' + y + ' l 6 8 l 6 -8" fill="none" stroke="#9fb89a" stroke-width="1.6"/>';
      }
    }
    return s;
  }

  C.papi = function () {
    var skin = SKIN.papi;
    return {
      hairFills: ['url(#papiHair)'], scaleTop: true, volume: 1.02,
      grads: '<linearGradient id="papiHair" x1="0" y1="0" x2="1" y2="0">' +
        '<stop offset="0" stop-color="#8f8a84"/><stop offset="0.09" stop-color="#8a847e"/><stop offset="0.2" stop-color="#4a3a30"/>' +
        '<stop offset="0.8" stop-color="#4a3a30"/><stop offset="0.91" stop-color="#8a847e"/><stop offset="1" stop-color="#8f8a84"/></linearGradient>',
      halo: '#e3c98f',
      shapes: [
        // light puffer jacket with the hood down, grey jumper underneath
        sh('M 166 458 C 150 410 188 372 250 370 C 312 372 350 410 334 458 C 314 432 282 422 250 422 C 218 422 186 432 166 458 Z', '#3d5c7d'),
        sh(ADULT_BODY, '#34506e'),
        sh('M 218 412 C 234 428 266 428 282 412 L 288 440 C 270 452 230 452 212 440 Z', '#8d8f94'),
        sh('M 206 404 C 214 396 230 398 238 412 L 250 660 L 236 660 C 226 560 214 470 206 404 Z', '#3d5c7d'),
        sh('M 294 404 C 286 396 270 398 262 412 L 250 660 L 264 660 C 274 560 286 470 294 404 Z', '#3d5c7d'),
        sh(ADULT_NECK, skin),
        sh(ADULT_EARS, skin),
        sh(PAPI_FACE, skin, true, true),
        // no beard (shapes kept empty so the layer order stays the same)
        sh('M 168 276 C 174 324 206 368 250 376 C 294 368 326 324 332 276 C 322 308 306 330 290 338 C 276 330 262 330 250 332 ' +
          'C 238 330 224 330 210 338 C 194 330 178 308 168 276 Z', 'none', false),
        sh('M 226 314 C 236 308 264 308 274 314 C 264 314 236 314 226 314 Z', 'none', false),
        // short dark hair, grey at the sides
        // side-swept, short
        // short, a higher hairline with marked receding temples (more forehead)
        // hair and the grey sides in one piece: the grey comes from the gradient at the sides
        sh('M 161 240 L 160 212 C 155 150 191 104 250 103 C 311 104 349 148 340 212 L 339 240 C 334 236 331 228 330 214 ' +
          'C 329 196 328 180 326 168 C 318 156 306 148 292 150 C 278 152 266 162 250 163 C 234 162 222 152 208 150 ' +
          'C 194 148 182 156 174 168 C 172 180 171 196 170 214 C 169 228 166 236 161 240 Z', 'url(#papiHair)'),
        sh('M 0 0', 'none', false)
      ],
      face: { iris: '#6f6a3c',  ey: 234, dx: 42, erx: 8, ery: 10, browGap: 14, brow: '#3a2e28', browW: 4.5, ny: 262, cy: 282, blush: 0, mouth: 'closed', my: 312, mw: 28, lipH: 1.35 },
      top: strokes(['M 214 120 C 238 116 272 120 300 134', 'M 196 136 C 222 130 258 136 284 148', 'M 230 112 C 260 110 294 118 318 146'], '#2e241e', 2),
      topBody: quilting() + '<path d="M 178 440 C 200 404 300 404 322 440" fill="none" stroke="#243a52" stroke-width="2.4"/>', head: 6, back: []
    };
  };

  function quilting() {
    var s = '';
    var ys = [470, 520, 570, 620];
    for (var i = 0; i < ys.length; i++) {
      var y = ys[i];
      s += '<path d="M ' + (i === 0 ? 112 : 80) + ' ' + (y + 10) + ' C 130 ' + (y - 6) + ' 180 ' + (y - 8) + ' 236 ' + y + ' M 264 ' + y + ' C 320 ' + (y - 8) + ' 370 ' + (y - 6) + ' ' + (i === 0 ? 388 : 420) + ' ' + (y + 10) +
        '" fill="none" stroke="#243a52" stroke-width="2.4"/>';
    }
    s += '<path d="M 250 430 L 250 660" stroke="#c9ccd2" stroke-width="2.4"/>';
    return s;
  }

  C.mami = function () {
    var skin = SKIN.mami;
    var curtain = 'M 250 112 C 200 112 166 140 160 200 C 156 260 160 330 150 420 C 148 470 146 520 140 560 ' +
      'C 158 556 170 530 176 490 C 182 420 180 300 186 240 C 192 188 222 158 250 152 Z';
    return {
      hairFills: ['url(#mamiHair)'], scaleTop: true,
      halo: '#e3c98f',
      grads: '<linearGradient id="mamiHair" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a3e2a"/>' +
        '<stop offset="0.6" stop-color="#5e4230"/><stop offset="1" stop-color="#9a7350"/></linearGradient>',
      shapes: [
        sh('M 250 100 C 180 100 140 150 140 230 C 140 330 126 440 120 580 C 150 600 200 600 222 580 L 278 580 C 300 600 350 600 380 580 ' +
          'C 374 440 360 330 360 230 C 360 150 320 100 250 100 Z', 'url(#mamiHair)'),
        // black polo-neck, brown bag strap
        sh(ADULT_BODY, '#2c2b2f'),
        sh(ADULT_NECK, skin),
        sh('M 218 380 C 234 392 266 392 282 380 L 284 424 C 268 436 232 436 216 424 Z', '#353438'),
        sh('M 120 470 L 132 462 L 360 660 L 340 660 Z', '#8a5a34'),
        sh(ADULT_EARS, 'none', false),
        sh(WOMAN_FACE, skin, true, true),
        sh(curtain, 'url(#mamiHair)'),
        sh(mirror(curtain), 'url(#mamiHair)')
      ],
      face: { iris: '#3e2516',  lip: '#cc6e70',  ey: 236, dx: 40, erx: 9, ery: 11, browGap: 14, brow: '#4a3020', ny: 262, cy: 280, blush: 20, mouth: 'grin', my: 302, mw: 32, lashes: true },
      top: '<rect x="196" y="106" width="46" height="28" rx="8" fill="none" stroke="#2f7d46" stroke-width="6"/>' +
        '<rect x="258" y="106" width="46" height="28" rx="8" fill="none" stroke="#2f7d46" stroke-width="6"/>' +
        '<path d="M 242 116 L 258 116" stroke="#2f7d46" stroke-width="5"/>' +
        strokes([both('M 236 124 C 206 140 186 190 180 260 C 176 330 174 440 166 540')], '#7a5a3e', 2),
      head: 5, back: [0]
    };
  };

  C.maria = function () {
    var skin = SKIN.maria;
    var hairCol = '#2c2220';
    return {
      hairFills: [hairCol],
      halo: '#e3c98f',
      shapes: [
        sh('M 250 102 C 180 102 146 150 146 230 C 146 300 146 360 140 410 C 170 420 200 418 214 408 L 286 408 ' +
          'C 300 418 330 420 360 410 C 354 360 354 300 354 230 C 354 150 320 102 250 102 Z', hairCol),
        // white lab coat over a purple top
        sh(ADULT_BODY, '#f1ece0'),
        sh('M 214 414 C 232 428 268 428 286 414 L 250 520 Z', '#6d4a9c'),
        sh('M 212 410 L 248 524 L 214 500 L 186 450 L 200 440 Z', '#e4ddcc'),
        sh('M 288 410 L 252 524 L 286 500 L 314 450 L 300 440 Z', '#e4ddcc'),
        sh('M 250 524 L 250 660', 'none'),
        sh('M 300 540 L 360 540 L 358 600 L 302 600 Z', '#e4ddcc'),
        sh(ADULT_NECK, skin),
        sh(ADULT_EARS, 'none', false),
        sh('M 168 224 C 168 150 206 116 250 116 C 294 116 332 150 332 224 C 332 296 302 352 250 360 C 198 352 168 296 168 224 Z', skin, true, true),
        // side parting
        sh('M 282 112 C 212 110 170 140 164 200 C 160 260 162 330 158 400 C 174 396 182 370 184 320 C 186 260 192 200 232 168 C 252 154 270 146 282 140 Z', hairCol),
        sh('M 282 112 C 322 116 344 150 344 210 C 344 270 344 340 348 400 C 334 396 324 370 322 320 C 320 260 318 200 302 160 C 296 146 290 136 282 132 Z', hairCol)
      ],
      face: { iris: '#5a3a22',  lip: '#cc6e70',  ey: 236, dx: 40, erx: 8, ery: 10, browGap: 16, brow: '#241a15', ny: 262, cy: 280, blush: 18, mouth: 'grin', my: 302, mw: 30, lashes: true },
      top: '<circle cx="210" cy="236" r="22" fill="rgba(255,255,255,0.15)" stroke="#8a2a3e" stroke-width="5"/>' +
        '<circle cx="290" cy="236" r="22" fill="rgba(255,255,255,0.15)" stroke="#8a2a3e" stroke-width="5"/>' +
        '<path d="M 232 232 C 240 226 260 226 268 232" fill="none" stroke="#8a2a3e" stroke-width="4"/>',
      head: 8, back: [0],
      // pens in the pocket and a little badge
      topBody: '<rect x="312" y="522" width="7" height="30" rx="2" fill="#2f5fa0" stroke="' + INK + '" stroke-width="1.5"/>' +
        '<rect x="324" y="518" width="7" height="34" rx="2" fill="#b8423a" stroke="' + INK + '" stroke-width="1.5"/>' +
        '<rect x="140" y="530" width="44" height="26" rx="4" fill="#fbf8f0" stroke="' + INK + '" stroke-width="1.5"/>' +
        '<circle cx="152" cy="543" r="7" fill="none" stroke="#2f5fa0" stroke-width="2.5"/><circle cx="152" cy="543" r="2.5" fill="#2f5fa0"/>' +
        '<path d="M 164 538 L 178 538 M 164 548 L 174 548" stroke="#8a8478" stroke-width="2"/>'
    };
  };

  C.santi = function () {
    var skin = SKIN.santi;
    var hairCol = '#1c1817';
    return {
      hairFills: ['#211c1a'], volume: 1.03,
      halo: '#e3c98f',
      shapes: [
        // black biker jacket, wide lapels, zip across, orange detail
        sh(ADULT_BODY, '#262528'),
        sh('M 218 412 C 234 426 266 426 282 412 L 280 450 C 266 460 234 460 220 450 Z', '#6b6b70'),
        sh('M 210 404 L 252 470 L 236 520 L 176 440 Z', '#1a191c'),
        sh('M 290 404 L 262 470 L 300 500 L 330 438 Z', '#1a191c'),
        sh('M 70 520 L 120 512 L 120 524 L 68 532 Z', '#d0742e', false),
        sh('M 430 520 L 380 512 L 380 524 L 432 532 Z', '#d0742e', false),
        sh(ADULT_NECK, skin),
        sh(ADULT_EARS, skin),
        sh(NARROW_JAW_FACE, skin, true, true),
        // shaved head and long sideburns
        // shaved head
        sh('M 161 214 C 152 146 194 106 250 104 C 306 106 348 146 339 214 C 336 194 330 174 318 166 C 302 158 272 170 250 170 ' +
          'C 228 170 198 158 182 166 C 170 174 164 194 161 214 Z', '#211c1a'),
        // long sideburns, inside the face and following its edge (no outline, so they sit on the skin)
        sh(both('M 160 196 C 163 198 167 200 170 200 C 169 240 174 276 184 306 C 178 304 172 296 168 284 C 163 266 160 240 160 196 Z'), '#211c1a', false),
        // moustache and a chin beard, NOT joined
        sh('M 220 301 C 234 290 266 290 280 301 C 266 299 234 299 220 301 Z', hairCol),
        sh('M 230 340 C 232 372 268 372 270 340 C 258 346 242 346 230 340 Z', hairCol)
      ],
      face: { iris: '#4a2c18',  ey: 234, dx: 42, erx: 8, ery: 10, browGap: 14, brow: '#1d1a18', browW: 5, ny: 262, cy: 282, blush: 0, mouth: 'closed', my: 314, mw: 26, lipH: 1.35 },
      head: 7, back: [], top: '',
      topBody: '<path d="M 252 470 L 300 660" stroke="#c9ccd2" stroke-width="2.6"/>' +
        '<circle cx="196" cy="452" r="4" fill="#c9ccd2"/><circle cx="306" cy="452" r="4" fill="#c9ccd2"/>'
    };
  };

  C.whistle = function () {
    var skin = SKIN.whistle;
    var tash = 'M 250 312 C 232 298 200 300 184 314 C 172 324 160 320 156 308 C 158 334 190 340 214 330 C 230 324 242 322 250 322 Z';
    return {
      halo: '#e3c98f',
      shapes: [
        // navy uniform with gold buttons, tartan scarf: a round, chubby gentleman
        sh('M 36 660 C 32 556 52 480 108 448 C 146 426 192 416 216 412 C 234 426 266 426 284 412 ' +
          'C 308 416 354 426 392 448 C 448 480 468 556 464 660 Z', '#24365e'),
        sh('M 206 360 L 204 420 C 224 432 276 432 296 420 L 294 360 Z', skin),
        sh('M 190 404 C 218 422 282 422 310 404 L 316 438 C 282 456 218 456 184 438 Z', '#b8323a'),
        sh('M 292 432 L 322 432 L 320 560 L 290 560 Z', '#b8323a'),
        sh('M 156 216 C 136 208 128 236 134 254 C 140 272 152 280 162 274 Z M 344 216 C 364 208 372 236 366 254 C 360 272 348 280 338 274 Z', skin),
        // round face with full cheeks and a double chin
        sh('M 150 226 C 150 150 198 112 250 112 C 302 112 350 150 350 226 C 350 300 344 350 310 374 ' +
          'C 290 388 270 392 250 392 C 230 392 210 388 190 374 C 156 350 150 300 150 226 Z', skin, true, true),
        sh(both('M 150 212 C 146 236 148 260 154 276 L 164 272 C 160 252 160 232 162 212 Z'), '#c9c5c0'),
        sh(tash + ' ' + mirror(tash), '#7a5638'),
        // conductor's cap
        sh('M 140 196 C 136 118 192 82 250 82 C 308 82 364 118 360 196 Z', '#24365e'),
        sh('M 142 176 L 358 176 L 360 200 L 140 200 Z', '#18264a'),
        sh('M 146 198 C 196 224 304 224 354 198 C 304 213 196 213 146 198 Z', '#141414')
      ],
      face: { iris: '#4f6f8f',  ey: 240, dx: 44, erx: 8, ery: 10, browGap: 12, brow: '#bdb7b0', browW: 7, ny: 268, cy: 292, blush: 22, mouth: 'closed', my: 342, mw: 12 },
      top: '<path d="M 156 308 C 150 292 166 286 172 296 C 176 304 168 308 166 302" fill="none" stroke="#7a5638" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M 344 308 C 350 292 334 286 328 296 C 324 304 332 308 334 302" fill="none" stroke="#7a5638" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M 142 176 L 358 176" stroke="#d2ab44" stroke-width="3"/>' +
        '<path d="M 212 382 C 232 392 268 392 288 382" fill="none" stroke="#c98a6c" stroke-width="2.2" stroke-linecap="round"/>' +
        '<circle cx="250" cy="150" r="13" fill="#d9b445" stroke="' + INK + '" stroke-width="2"/>',
      head: 4, back: [],
      topBody: '<circle cx="200" cy="490" r="7" fill="#d9b445" stroke="' + INK + '" stroke-width="1.5"/><circle cx="200" cy="550" r="7" fill="#d9b445" stroke="' + INK + '" stroke-width="1.5"/>' +
        '<circle cx="250" cy="610" r="7" fill="#d9b445" stroke="' + INK + '" stroke-width="1.5"/>' +
        '<path d="M 200 420 L 300 420 M 296 446 L 296 556 M 288 470 L 312 470 M 288 520 L 312 520" stroke="#1d6b3a" stroke-width="4"/>' +
        '<path d="M 290 562 L 290 576 M 298 562 L 298 576 M 306 562 L 306 576" stroke="#b8323a" stroke-width="3"/>'
    };
  };

  C.santa = function () {
    var skin = SKIN.santa, white = '#f5f2ec';
    var tash = 'M 250 318 C 232 300 196 298 176 314 C 164 324 152 322 148 312 C 150 340 186 350 212 340 C 230 333 242 330 250 330 Z';
    return {
      halo: '#e3c98f',
      shapes: [
        // red coat with white fur, a big round man
        sh('M 36 660 C 32 556 52 480 108 448 C 146 426 192 416 216 412 C 234 426 266 426 284 412 ' +
          'C 308 416 354 426 392 448 C 448 480 468 556 464 660 Z', '#b8262c'),
        sh('M 226 470 L 274 470 L 278 660 L 222 660 Z', white),
        sh('M 206 360 L 204 420 C 224 432 276 432 296 420 L 294 360 Z', skin),
        sh('M 156 216 C 136 208 128 236 134 254 C 140 272 152 280 162 274 Z M 344 216 C 364 208 372 236 366 254 C 360 272 348 280 338 274 Z', skin),
        // round face, rosy cheeks
        sh('M 150 226 C 150 150 198 112 250 112 C 302 112 350 150 350 226 C 350 300 344 350 310 374 ' +
          'C 290 388 270 392 250 392 C 230 392 210 388 190 374 C 156 350 150 300 150 226 Z', skin, true, true),
        // white hair over the ears
        sh(both('M 152 196 C 136 214 130 250 140 282 C 146 300 158 308 166 300 C 160 270 160 236 166 204 Z'), white),
        // big, soft white beard
        sh('M 148 250 C 140 330 168 430 214 466 C 230 478 270 478 286 466 C 332 430 360 330 352 250 ' +
          'C 342 300 322 336 296 346 C 276 354 224 354 204 346 C 178 336 158 300 148 250 Z', white),
        sh(tash + ' ' + mirror(tash), '#ffffff'),
        // red hat with a white fur band, the tip falling to one side
        sh('M 146 192 C 142 118 196 76 256 78 C 318 80 366 118 390 186 C 398 212 404 240 404 262 ' +
          'C 392 254 378 226 362 204 C 360 200 356 196 352 194 Z', '#b8262c'),
        sh('M 134 178 C 196 158 304 158 366 178 L 368 214 C 304 196 196 196 132 214 Z', white)
      ],
      face: { iris: '#4f6f8f', ey: 244, dx: 44, erx: 8, ery: 10, browGap: 12, brow: '#e9e5de', browW: 8, ny: 272, cy: 294, blush: 26, mouth: 'closed', my: 338, mw: 14 },
      top: '<circle cx="404" cy="268" r="18" fill="#f5f2ec" stroke="' + INK + '" stroke-width="2.5"/>' +
        '<path d="M 220 370 C 236 380 264 380 280 370" fill="none" stroke="#d9d3ca" stroke-width="2.5" stroke-linecap="round"/>' +
        '<path d="M 232 400 C 244 408 256 408 268 400 M 210 420 C 230 432 270 432 290 420" fill="none" stroke="#dcd6cc" stroke-width="2.2" stroke-linecap="round"/>',
      head: 4, back: [],
      topBody: ''
    };
  };

  // ---------- rendering ----------

  function render(id) {
    var c = markHair(C[id]());
    var s = '<defs>' +
      '<filter id="grain-' + id + '" x="0" y="0" width="100%" height="100%">' +
      '<feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="7"/>' +
      '<feColorMatrix type="matrix" values="0 0 0 0 0.35  0 0 0 0 0.26  0 0 0 0 0.16  0 0 0 0.14 0"/></filter>' +
      VOL + (c.grads || '') + '</defs>';
    s += '<rect x="-200" y="-200" width="900" height="1100" fill="#efe1c2"/>';
    s += '<circle cx="250" cy="300" r="200" fill="' + c.halo + '" opacity="0.6"/>';
    for (var i = 0; i < c.shapes.length; i++) {
      s += wrapHair(c, i, shapeMarkup(c.shapes[i], 3));
    }
    s += features(c.face);
    s += c.scaleTop ? '<g transform="' + hairT(c) + '">' + (c.top || '') + '</g>' : (c.top || '');
    s += c.topBody || '';
    s += '<rect x="-200" y="-200" width="900" height="1100" filter="url(#grain-' + id + ')"/>';
    return s;
  }

  function hairT(c) {
    var v = c.volume || 1.07;
    return 'translate(250 290) scale(' + v + ' ' + (1 + (v - 1) * 0.85) + ') translate(-250 -290)';
  }
  function isHair(c, i) {
    var f = c.shapes[i].fill, list = c.hairFills || [];
    if (i < c.head && !inList(c.back, i)) { return false; }
    return inList(list, f);
  }
  function inList(list, v) { for (var i = 0; i < list.length; i++) { if (list[i] === v) { return true; } } return false; }
  function wrapHair(c, i, markup) { return isHair(c, i) ? '<g transform="' + hairT(c) + '">' + markup + '</g>' : markup; }
  function markHair(c) { for (var i = 0; i < c.shapes.length; i++) { if (isHair(c, i)) { c.shapes[i].hairShine = true; } } return c; }

  // Soft light from the top left and shadow at the bottom right: gives every shape some volume.
  var VOL = '<linearGradient id="vol" x1="0.15" y1="0" x2="0.85" y2="1">' +
    '<stop offset="0" stop-color="#ffffff" stop-opacity="0.30"/><stop offset="0.42" stop-color="#ffffff" stop-opacity="0"/>' +
    '<stop offset="0.62" stop-color="#000000" stop-opacity="0"/><stop offset="1" stop-color="#2a1208" stop-opacity="0.30"/></linearGradient>' +
    '<radialGradient id="volFace" cx="0.42" cy="0.38" r="0.7"><stop offset="0" stop-color="#ffffff" stop-opacity="0.22"/>' +
    '<stop offset="0.55" stop-color="#ffffff" stop-opacity="0"/><stop offset="1" stop-color="#8a3a20" stop-opacity="0.22"/></radialGradient>' +
    '<linearGradient id="volHair" x1="0.3" y1="0" x2="0.7" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity="0"/>' +
    '<stop offset="0.12" stop-color="#ffffff" stop-opacity="0.26"/><stop offset="0.24" stop-color="#ffffff" stop-opacity="0"/>' +
    '<stop offset="0.7" stop-color="#000000" stop-opacity="0"/><stop offset="1" stop-color="#1a0a04" stop-opacity="0.28"/></linearGradient>';

  function shapeMarkup(p, w) {
    var s = '';
    if (p.fill !== 'none') {
      s += '<path d="' + p.d + '" fill="' + p.fill + '"/>';
      s += '<path d="' + p.d + '" fill="url(#' + (p.face ? 'volFace' : (p.hairShine ? 'volHair' : 'vol')) + ')"/>';
      // soft shadow under the chin, on the neck
      if (p.d === ADULT_NECK || p.d === KID_NECK) {
        s += '<ellipse cx="250" cy="' + (p.d === KID_NECK ? 352 : 356) + '" rx="34" ry="16" fill="#7a3a20" opacity="0.28"/>';
      }
    }
    if (p.line) {
      s += '<path d="' + p.d + '" fill="none" stroke="' + INK + '" stroke-width="' + w + '" stroke-linejoin="round" stroke-linecap="round" transform="translate(1.5 1)" opacity="0.85"/>';
    }
    return s;
  }

  // Head only, in portrait coordinates, split in two layers: hair behind the body, and the rest.
  function headParts(id) {
    var c = markHair(C[id]());
    var back = '', front = '';
    for (var i = 0; i < c.shapes.length; i++) {
      var isBack = false;
      for (var j = 0; j < c.back.length; j++) { if (c.back[j] === i) { isBack = true; } }
      if (isBack) { back += wrapHair(c, i, shapeMarkup(c.shapes[i], 3.4)); }
      else if (i >= c.head) { front += wrapHair(c, i, shapeMarkup(c.shapes[i], 3.4)); }
    }
    front += features(c.face) + (c.scaleTop ? '<g transform="' + hairT(c) + '">' + (c.top || '') + '</g>' : (c.top || ''));
    return { back: back, front: front, grads: VOL + (c.grads || '') };
  }

  return {
    headParts: headParts,
    ids: ['papi', 'mami', 'adelyn', 'ewan', 'ander', 'maria', 'santi', 'whistle', 'santa'],
    names: { papi: 'Papi', mami: 'Mami', adelyn: 'Adelyn', ewan: 'Ewan', ander: 'Ander', maria: 'Tía María', santi: 'Tío Santi', whistle: 'Mr. Whistle', santa: 'Santa' },
    render: render
  };
})();
