/*
 * Robbery on the Polar Express - the challenges: five little games.
 * They are played with the arrows and OK of the TV remote, or by tapping the screen.
 * level: 0 = Ander (easiest), 1 = Adelyn and Ewan, 2 = the grown-ups.
 * Classic JavaScript (ES5).
 *
 * Mini.start(kind, level, api)
 *   api.setScene(markup)  draw the whole scene (the game's own function)
 *   api.setInput(obj)     obj = { key: function (k) {}, tap: function (x, y) {} }  (x, y in scene units)
 *   api.sfx(name)         a little sound
 *   api.fast              true in the automatic tests
 *   api.done(win)         called once, at the end
 */
var Mini = (function () {
  var KINDS = ['catch', 'memory', 'peek', 'odd', 'snowball'];
  var DIRS = ['up', 'right', 'down', 'left'];
  // the four places used by "memory" and "peek", one for each arrow
  var CROSS = [{ x: 800, y: 395 }, { x: 1080, y: 565 }, { x: 800, y: 735 }, { x: 520, y: 565 }];

  function now() { return new Date().getTime(); }
  function n(v) { return String(Math.round(v * 10) / 10); }
  function $(id) { return document.getElementById(id); }

  // add SVG markup inside an SVG group, and return the first new element
  function add(group, markup) {
    var d = document.createElement('div');
    d.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg">' + markup + '</svg>';
    var svg = d.firstChild, first = null;
    while (svg.firstChild) {
      var c = svg.firstChild;
      svg.removeChild(c);
      group.appendChild(c);
      if (!first && c.nodeType === 1) { first = c; }
    }
    return first;
  }
  function show(el, yes) { if (el) { el.style.display = yes ? '' : 'none'; } }
  function move(el, x, y, extra) { if (el) { el.setAttribute('transform', 'translate(' + n(x) + ' ' + n(y) + ')' + (extra || '')); } }

  // a panel over the carriage, a title and a time bar
  function frame(title, withTime) {
    return '<rect x="0" y="0" width="1600" height="900" fill="#1a0f0a" opacity="0.55"/>' +
      Esc.rect(200, 190, 1200, 690, '#f7ecd2', 4, 30) +
      Esc.text(800, 250, title, 46, '#6e1f2a', 'middle', 'font-weight="bold"') +
      (withTime ? '<rect x="300" y="272" width="1000" height="14" rx="7" fill="#d9cdb0"/><rect id="mgTime" x="300" y="272" width="1000" height="14" rx="7" fill="#c9a23a"/>' : '') +
      '<text id="mgScore" x="1360" y="250" font-family="Georgia, serif" font-size="38" fill="#3a2418" text-anchor="end"></text>' +
      '<g id="mg"></g>';
  }
  function arrowShape(dir, x, y, s) {
    var rot = { up: 0, right: 90, down: 180, left: 270 }[dir];
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + rot + ') scale(' + (s || 1) + ')"><path d="M 0 -22 L 20 8 L 7 8 L 7 22 L -7 22 L -7 8 L -20 8 Z" fill="#3a2418" opacity="0.75"/></g>';
  }
  function present(colour) {
    return Esc.rect(-36, -30, 72, 60, colour, 3, 6) + Esc.rect(-7, -30, 14, 60, '#f6d24a', false) + Esc.rect(-36, -7, 72, 14, '#f6d24a', false) +
      '<path d="M 0 -30 C -20 -56 -34 -40 0 -30 C 34 -40 20 -56 0 -30" fill="#f6d24a" stroke="#3a2418" stroke-width="3"/>';
  }
  function coal() {
    return Esc.sh('M -34 10 C -40 -16 -16 -34 4 -28 C 30 -30 42 -6 34 14 C 26 34 -24 34 -34 10 Z', '#2b2b2e', 3) +
      '<circle cx="-10" cy="-8" r="5" fill="#55555c"/><circle cx="12" cy="6" r="4" fill="#55555c"/>';
  }
  function snowman(s) {
    return '<g transform="scale(' + (s || 1) + ')">' + Esc.circ(0, 40, 50, '#fbfbff', 3) + Esc.circ(0, -30, 36, '#fbfbff', 3) +
      '<circle cx="-12" cy="-38" r="5" fill="#2a1a12"/><circle cx="12" cy="-38" r="5" fill="#2a1a12"/>' +
      '<path d="M 0 -30 L 30 -24 L 0 -20 Z" fill="#f08a24"/>' + '<path d="M -14 -14 Q 0 -6 14 -14" stroke="#2a1a12" stroke-width="3" fill="none"/>' +
      Esc.rect(-30, -78, 60, 14, '#2a2a2a', 3) + Esc.rect(-20, -110, 40, 34, '#2a2a2a', 3) + Esc.rect(-36, 0, 72, 12, '#b8323a', false) + '</g>';
  }
  function tree(withStar) {
    return Esc.sh('M 0 -70 L 46 0 L 24 0 L 56 50 L -56 50 L -24 0 L -46 0 Z', '#2f7d46', 3) + Esc.rect(-10, 50, 20, 20, '#6a4126', 3) +
      (withStar ? Esc.starShape(0, -76, 18, '#f2c230') : '');
  }

  function start(kind, level, api) {
    var finished = false, raf = null, timers = [];
    function wait(ms, fn) { var t = setTimeout(fn, api.fast ? 1 : ms); timers.push(t); return t; }
    function loop(step) {
      var last = now();
      function f() {
        if (finished) { return; }
        var t = now(), dt = Math.min(0.1, (t - last) / 1000);
        last = t;
        step(dt);
        if (finished) { return; }
        raf = window.requestAnimationFrame ? window.requestAnimationFrame(f) : setTimeout(f, 30);
      }
      f();
    }
    function end(win) {
      if (finished) { return; }
      finished = true;
      info.over = true;
      (window.__miniLog = window.__miniLog || []).push({ kind: kind, level: level, win: win });
      for (var i = 0; i < timers.length; i++) { clearTimeout(timers[i]); }
      api.setInput(null);
      api.sfx(win ? 'ding' : 'boop');
      setTimeout(function () { api.done(win); }, api.fast ? 1 : 700);
    }
    function timeBar(left, total) { var el = $('mgTime'); if (el) { el.setAttribute('width', n(Math.max(0, 1000 * left / total))); } }
    function score(t) { var el = $('mgScore'); if (el) { el.textContent = t; } }
    var info = { kind: kind, finish: end, over: false, state: function () { return {}; } };
    window.__test = info;

    switch (kind) {

      // ---------- catch the presents (and not the coal) ----------
      case 'catch': (function () {
        var LANES = [480, 640, 800, 960, 1120], goal = [4, 6, 8][level], total = 30, left = total;
        var speed = [170, 240, 320][level], every = [1.5, 1.1, 0.85][level], coalP = [0.2, 0.3, 0.35][level];
        var lane = 2, got = 0, items = [], spawn = 0.3;
        api.setScene(api.base + frame(Textos.minis.catch.title, true));
        var g = $('mg');
        var basket = add(g, '<g>' + Esc.sh('M -70 -30 L 70 -30 L 54 30 L -54 30 Z', '#a8683a', 3) + '<path d="M -60 -10 L 60 -10 M -56 10 L 56 10" stroke="#7a4a26" stroke-width="4"/></g>');
        function place() { move(basket, LANES[lane], 790); }
        place();
        score('\u2605 0 / ' + goal);
        api.setInput({
          key: function (k) { if (k === 'left' && lane > 0) { lane--; place(); } if (k === 'right' && lane < LANES.length - 1) { lane++; place(); } },
          tap: function (x) { var best = 0; for (var i = 1; i < LANES.length; i++) { if (Math.abs(LANES[i] - x) < Math.abs(LANES[best] - x)) { best = i; } } lane = best; place(); }
        });
        info.state = function () { return { lane: lane, items: items.map(function (it) { return { lane: it.lane, y: it.y, bad: it.bad }; }) }; };
        info.move = function (l) { lane = l; place(); };
        loop(function (dt) {
          left -= dt; timeBar(left, total);
          if (left <= 0) { end(false); return; }
          spawn -= dt;
          if (spawn <= 0) {
            spawn = every;
            var bad = Math.random() < coalP, colours = ['#b8323a', '#3b6fa8', '#2f7d46', '#8a4fa8'];
            var it = { lane: Math.floor(Math.random() * LANES.length), y: 320, bad: bad };
            it.el = add(g, '<g>' + (bad ? coal() : present(colours[Math.floor(Math.random() * 4)])) + '</g>');
            items.push(it);
          }
          for (var i = items.length - 1; i >= 0; i--) {
            var o = items[i];
            o.y += speed * dt;
            move(o.el, LANES[o.lane], o.y);
            if (o.y >= 745 && o.y < 830 && o.lane === lane) {
              if (o.bad) { got = Math.max(0, got - 1); api.sfx('boop'); } else { got++; api.sfx('pop'); }
              score('\u2605 ' + got + ' / ' + goal);
              g.removeChild(o.el); items.splice(i, 1);
              if (got >= goal) { end(true); return; }
            } else if (o.y > 860) { g.removeChild(o.el); items.splice(i, 1); }
          }
        });
      })(); break;

      // ---------- train lights: repeat the order ----------
      case 'memory': (function () {
        var len = [3, 4, 5][level], on = [750, 560, 480][level];
        var colours = ['#d9343a', '#2f9d58', '#2f6fd0', '#f2c230'], seq = [], pos = 0, ready = false;
        for (var i = 0; i < len; i++) { seq.push(Math.floor(Math.random() * 4)); }
        api.setScene(api.base + frame(Textos.minis.memory.title, false));
        var g = $('mg'), lamps = [];
        for (var k = 0; k < 4; k++) {
          var c = CROSS[k];
          add(g, Esc.circ(c.x, c.y, 78, '#3a3330', 4) + '<circle cx="' + c.x + '" cy="' + c.y + '" r="62" fill="' + colours[k] + '" opacity="0.35"/>');
          lamps.push(add(g, '<g style="display:none"><circle cx="' + c.x + '" cy="' + c.y + '" r="110" fill="' + colours[k] + '" opacity="0.3"/><circle cx="' + c.x + '" cy="' + c.y + '" r="64" fill="' + colours[k] + '"/>' +
            '<circle cx="' + (c.x - 20) + '" cy="' + (c.y - 22) + '" r="16" fill="#fff" opacity="0.6"/></g>'));
          add(g, arrowShape(DIRS[k], c.x, c.y, 1.2));
        }
        score('');
        function flash(k, ms) { show(lamps[k], true); api.sfx('note' + k); wait(ms, function () { show(lamps[k], false); }); }
        function play(i) {
          if (i >= seq.length) { ready = true; score('Your turn!'); return; }
          flash(seq[i], on);
          wait(on + 260, function () { play(i + 1); });
        }
        score('Watch...');
        wait(900, function () { play(0); });
        function press(k) {
          if (!ready || finished) { return; }
          flash(k, 260);
          if (k !== seq[pos]) { ready = false; end(false); return; }
          pos++;
          score(pos + ' / ' + seq.length);
          if (pos >= seq.length) { ready = false; wait(300, function () { end(true); }); }
        }
        api.setInput({
          key: function (k) { var d = DIRS.indexOf(k); if (d >= 0) { press(d); } },
          tap: function (x, y) { for (var j = 0; j < 4; j++) { if (Math.abs(CROSS[j].x - x) < 120 && Math.abs(CROSS[j].y - y) < 120) { press(j); } } }
        });
        info.state = function () { return { ready: ready, seq: seq, pos: pos }; };
        info.press = press;
      })(); break;

      // ---------- peek-a-boo: a snowman in one of four windows ----------
      case 'peek': (function () {
        var goal = [4, 6, 7][level], stay = [1.8, 1.25, 0.95][level], total = 30, left = total;
        var hits = 0, where = -1, timer = 0, gap = 0.6;
        api.setScene(api.base + frame(Textos.minis.peek.title, true));
        var g = $('mg'), faces = [];
        for (var k = 0; k < 4; k++) {
          var c = CROSS[k];
          add(g, Esc.rect(c.x - 90, c.y - 75, 180, 150, '#2c3a6b', 4, 14) + '<path d="M ' + c.x + ' ' + (c.y - 75) + ' L ' + c.x + ' ' + (c.y + 75) + ' M ' + (c.x - 90) + ' ' + c.y + ' L ' + (c.x + 90) + ' ' + c.y + '" stroke="#8a5a34" stroke-width="6"/>');
          faces.push(add(g, '<g style="display:none" transform="translate(' + c.x + ' ' + (c.y + 20) + ')"><g class="pop">' + snowman(0.85) + '</g></g>'));
          add(g, Esc.circ(c.x - 66, c.y - 56, 24, '#f7ecd2', 3) + arrowShape(DIRS[k], c.x - 66, c.y - 56, 0.75));
        }
        score('\u2603 0 / ' + goal);
        function hide() { if (where >= 0) { show(faces[where], false); } where = -1; }
        function hit(k) {
          if (finished || k !== where) { return; }
          hits++; api.sfx('pop'); hide(); gap = 0.45;
          score('\u2603 ' + hits + ' / ' + goal);
          if (hits >= goal) { end(true); }
        }
        api.setInput({
          key: function (k) { var d = DIRS.indexOf(k); if (d >= 0) { hit(d); } },
          tap: function (x, y) { for (var j = 0; j < 4; j++) { if (Math.abs(CROSS[j].x - x) < 110 && Math.abs(CROSS[j].y - y) < 100) { hit(j); } } }
        });
        info.state = function () { return { where: where }; };
        info.hit = hit;
        loop(function (dt) {
          left -= dt; timeBar(left, total);
          if (left <= 0) { end(false); return; }
          if (where >= 0) { timer -= dt; if (timer <= 0) { hide(); gap = 0.5; } }
          else {
            gap -= dt;
            if (gap <= 0) {
              var next = Math.floor(Math.random() * 4);
              if (next === where) { next = (next + 1) % 4; }
              where = next; timer = stay; show(faces[where], true); api.sfx('tick');
            }
          }
        });
      })(); break;

      // ---------- odd one out ----------
      case 'odd': (function () {
        var count = [3, 4, 5][level], allowed = [3, 2, 2][level], round = 0, mistakes = 0, odd = 0, focus = 0;
        api.setScene(api.base + frame(Textos.minis.odd.title, false));
        var g = $('mg'), row = null, ring = null, xs = [];
        function build() {
          if (row) { g.removeChild(row); }
          var type = ['star', 'bell', 'tree'][round % 3];
          odd = Math.floor(Math.random() * count);
          xs = [];
          var gapX = Math.min(240, 1000 / count), x0 = 800 - gapX * (count - 1) / 2, m = '<g>';
          for (var i = 0; i < count; i++) {
            var x = x0 + i * gapX, isOdd = i === odd, y = 560;
            xs.push(x);
            if (type === 'star') { m += Esc.starShape(x, y, 70, isOdd ? (level === 0 ? '#3b8fd9' : '#f29a30') : '#f2c230'); }
            else if (type === 'bell') { m += '<g transform="translate(' + x + ' ' + y + ')' + (isOdd ? ' rotate(' + (level === 0 ? 180 : 35) + ')' : '') + '">' + Esc.bell(0, 0, 0.9, false) + '</g>'; }
            else { m += '<g transform="translate(' + x + ' ' + (y - 10) + ') scale(1.4)">' + tree(!isOdd) + '</g>'; }
          }
          row = add(g, m + '</g>');
          if (!ring) { ring = add(g, '<rect x="-100" y="-110" width="200" height="230" rx="24" fill="none" stroke="#ffd24a" stroke-width="10"/>'); }
          focus = 0; paint();
          score('Round ' + (round + 1) + ' of 3');
        }
        function paint() { move(ring, xs[focus], 560); }
        function pick(i) {
          if (finished) { return; }
          if (i === odd) {
            api.sfx('star'); round++;
            if (round >= 3) { end(true); } else { build(); }
          } else {
            mistakes++; api.sfx('boop');
            if (mistakes >= allowed) { end(false); }
          }
        }
        build();
        api.setInput({
          key: function (k) {
            if (k === 'left' || k === 'up') { focus = (focus + count - 1) % count; paint(); }
            else if (k === 'right' || k === 'down') { focus = (focus + 1) % count; paint(); }
            else if (k === 'ok') { pick(focus); }
          },
          tap: function (x, y) { for (var i = 0; i < xs.length; i++) { if (Math.abs(xs[i] - x) < 100 && Math.abs(560 - y) < 140) { focus = i; paint(); pick(i); } } }
        });
        info.state = function () { return { odd: odd, focus: focus, round: round }; };
        info.pick = pick;
      })(); break;

      // ---------- snowball throw ----------
      case 'snowball': (function () {
        var need = [2, 3, 3][level], balls = [8, 6, 5][level], speed = [210, 320, 430][level], width = [120, 85, 65][level];
        var tx = 400, dir = 1, hits = 0, ball = null;
        api.setScene(api.base + frame(Textos.minis.snowball.title, false));
        var g = $('mg');
        add(g, '<path d="M 300 520 L 1300 520" stroke="#d9cdb0" stroke-width="6" stroke-dasharray="14 14"/>');
        var target = add(g, '<g>' + snowman(0.9) + '</g>');
        var ballEl = add(g, '<g style="display:none">' + Esc.circ(0, 0, 22, '#ffffff', 3) + '</g>');
        add(g, '<g transform="translate(800 800)">' + Esc.sh('M -60 40 C -60 -10 60 -10 60 40 Z', '#b8a890', 3) + '</g>');
        function sc() { score('\u2603 ' + hits + ' / ' + need + '   \u25CF ' + balls); }
        sc();
        function throwIt() {
          if (finished || ball || balls <= 0) { return; }
          balls--; sc(); api.sfx('whoosh');
          ball = { t: 0 };
          show(ballEl, true);
        }
        api.setInput({ key: function (k) { if (k === 'ok') { throwIt(); } }, tap: function () { throwIt(); } });
        info.state = function () { return { tx: tx, dir: dir, speed: speed, flying: !!ball, balls: balls }; };
        info.throwIt = throwIt;
        loop(function (dt) {
          tx += dir * speed * dt;
          if (tx > 1250) { tx = 1250; dir = -1; }
          if (tx < 350) { tx = 350; dir = 1; }
          move(target, tx, 470);
          if (ball) {
            ball.t += dt / 0.45;
            var y = 780 - 330 * Math.min(1, ball.t);
            move(ballEl, 800, y, ' scale(' + n(1 - 0.35 * Math.min(1, ball.t)) + ')');
            if (ball.t >= 1) {
              ball = null; show(ballEl, false);
              if (Math.abs(tx - 800) < width) { hits++; api.sfx('pop'); sc(); if (hits >= need) { end(true); return; } }
              else { api.sfx('boop'); }
              if (balls <= 0) { end(false); return; }
            }
          }
        });
      })(); break;

      // ---------- follow the trail: glowing footprints in the dark ----------
      case 'trail': (function () {
        var W = [5, 6, 7][level], H = [3, 4, 4][level], branches = [0, 1, 2][level];
        var CW = Math.min(150, 1000 / W), CH = Math.min(140, 520 / H);
        var X0 = 800 - CW * W / 2, Y0 = 330;
        function key(x, y) { return x + ',' + y; }
        // the real trail: from the left side to the right side, never crossing itself
        var path = [], inPath = {}, x = 0, y = Math.floor(Math.random() * H), vert = 0;
        path.push({ x: x, y: y }); inPath[key(x, y)] = 0;
        var guard = 0;
        while (x < W - 1 && guard++ < 200) {
          var opts = [];
          if (vert < 2) {
            if (y > 0 && inPath[key(x, y - 1)] === undefined) { opts.push([0, -1]); }
            if (y < H - 1 && inPath[key(x, y + 1)] === undefined) { opts.push([0, 1]); }
          }
          var mv = (opts.length && Math.random() < 0.45) ? opts[Math.floor(Math.random() * opts.length)] : [1, 0];
          vert = mv[0] === 0 ? vert + 1 : 0;
          x += mv[0]; y += mv[1];
          inPath[key(x, y)] = path.length; path.push({ x: x, y: y });
        }
        // false trails that stop
        var fake = {};
        for (var b = 0; b < branches; b++) {
          var from = path[1 + Math.floor(Math.random() * Math.max(1, path.length - 2))], fx = from.x, fy = from.y;
          for (var st = 0; st < 2; st++) {
            var cand = [[0, -1], [0, 1], [-1, 0]], ok = [];
            for (var c = 0; c < cand.length; c++) {
              var nx = fx + cand[c][0], ny = fy + cand[c][1];
              if (nx >= 0 && ny >= 0 && nx < W && ny < H && inPath[key(nx, ny)] === undefined && !fake[key(nx, ny)]) { ok.push([nx, ny]); }
            }
            if (!ok.length) { break; }
            var pk = ok[Math.floor(Math.random() * ok.length)];
            fake[key(pk[0], pk[1])] = { fx: fx, fy: fy };
            fx = pk[0]; fy = pk[1];
          }
        }
        // suitcases on some of the other squares
        var blocked = {};
        for (var by = 0; by < H; by++) { for (var bx = 0; bx < W; bx++) {
          var kk = key(bx, by);
          if (inPath[kk] === undefined && !fake[kk] && Math.random() < 0.35) { blocked[kk] = true; }
        } }
        api.setScene(api.base + frame(Textos.minis.trail.title, false));
        var g = $('mg');
        function cx(i) { return X0 + CW * i + CW / 2; }
        function cy(j) { return Y0 + CH * j + CH / 2; }
        var floor = '';
        for (var j = 0; j < H; j++) { for (var i = 0; i < W; i++) {
          floor += '<rect x="' + n(X0 + CW * i + 3) + '" y="' + n(Y0 + CH * j + 3) + '" width="' + n(CW - 6) + '" height="' + n(CH - 6) + '" rx="10" fill="#2a2440"/>';
          if (blocked[key(i, j)]) { floor += '<g transform="translate(' + n(cx(i)) + ' ' + n(cy(j)) + ')">' + Esc.rect(-40, -30, 80, 60, '#8a5a34', 3, 8) + Esc.rect(-14, -42, 28, 14, '#5a3a22', 3, 4) + '</g>'; }
        } }
        add(g, floor);
        // footprints (hidden until the lantern comes near)
        var prints = {};
        function printsMarkup(i, j, ni, nj) {
          var ang = Math.atan2(nj - j, ni - i) * 180 / Math.PI;
          return '<g style="display:none" transform="translate(' + n(cx(i)) + ' ' + n(cy(j)) + ') rotate(' + n(ang) + ')">' +
            '<ellipse cx="-16" cy="-12" rx="14" ry="8" fill="#9fe8ff" opacity="0.85"/><ellipse cx="16" cy="12" rx="14" ry="8" fill="#9fe8ff" opacity="0.85"/></g>';
        }
        for (var p = 0; p < path.length - 1; p++) { prints[key(path[p].x, path[p].y)] = add(g, printsMarkup(path[p].x, path[p].y, path[p + 1].x, path[p + 1].y)); }
        for (var fk in fake) { if (fake.hasOwnProperty(fk)) { var xy = fk.split(','), fr = fake[fk]; prints[fk] = add(g, printsMarkup(fr.fx, fr.fy, +xy[0], +xy[1]).replace('translate(' + n(cx(fr.fx)) + ' ' + n(cy(fr.fy)) + ')', 'translate(' + n(cx(+xy[0])) + ' ' + n(cy(+xy[1])) + ')')); } }
        var last = path[path.length - 1];
        var goalEl = add(g, '<g style="display:none" transform="translate(' + n(cx(last.x)) + ' ' + n(cy(last.y)) + ')"><g class="pulse">' + Esc.circ(0, 0, 42, '#ffe08a', 3) + '</g>' +
          Esc.text(0, 14, '?', 44, '#6e1f2a', 'middle', 'font-weight="bold"') + '</g>');
        var lantern = add(g, '<g><circle cx="0" cy="0" r="' + n(Math.max(CW, CH) * 1.1) + '" fill="#ffe9a0" opacity="0.13"/>' +
          Esc.rect(-18, -26, 36, 46, '#c9a23a', 3, 6) + '<rect x="-11" y="-18" width="22" height="30" rx="4" fill="#fff3c4"/>' + Esc.rect(-10, -36, 20, 10, '#3a2418', 3, 3) + '</g>');
        var px = path[0].x, py = path[0].y, steps = 0;
        function reveal() {
          for (var dj = -1; dj <= 1; dj++) { for (var di = -1; di <= 1; di++) {
            var k2 = key(px + di, py + dj);
            if (prints[k2]) { show(prints[k2], true); }
            if (px + di === last.x && py + dj === last.y) { show(goalEl, true); }
          } }
        }
        function place() { move(lantern, cx(px), cy(py)); reveal(); }
        place();
        score('');
        function go(dx, dy) {
          if (finished) { return; }
          var nx = px + dx, ny = py + dy;
          if (nx < 0 || ny < 0 || nx >= W || ny >= H || blocked[key(nx, ny)]) { api.sfx('boop'); return; }
          px = nx; py = ny; steps++; api.sfx('tick'); place();
          if (px === last.x && py === last.y) { wait(300, function () { end(true); }); }
        }
        api.setInput({
          key: function (k) { if (k === 'up') { go(0, -1); } if (k === 'down') { go(0, 1); } if (k === 'left') { go(-1, 0); } if (k === 'right') { go(1, 0); } },
          tap: function (tx, ty) {
            var i2 = Math.floor((tx - X0) / CW), j2 = Math.floor((ty - Y0) / CH);
            if (Math.abs(i2 - px) + Math.abs(j2 - py) === 1) { go(i2 - px, j2 - py); }
          }
        });
        info.state = function () { return { path: path, x: px, y: py }; };
        info.go = go;
      })(); break;
    }
  }

  return { KINDS: KINDS, start: start };
})();
