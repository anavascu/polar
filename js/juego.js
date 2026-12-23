/*
 * Robbery on the Polar Express - the game.
 * Classic JavaScript (ES5): no modules, no arrow functions, no promises.
 * Controls: arrows + OK (Enter / Space / TV remote OK), or tap / click. With only one key,
 * choices are highlighted one after another and OK picks the highlighted one.
 */
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  var IDS = Pistas.IDS;
  var N = Textos.names;
  var SAVE_KEY = 'rotpe-save-1';
  var PREFS_KEY = 'rotpe-prefs-1';
  var FAST = /[?&]fast=1/.test(location.search);      // used by the automatic tests
  var stage = document.getElementById('stage');
  var frame = document.getElementById('frame');
  var box = document.getElementById('box');
  var choicesEl = document.getElementById('choices');
  var bar = document.getElementById('bar');
  var titleEl = document.getElementById('title');
  var notebookEl = document.getElementById('notebook');

  var G = null;              // the saved game
  var prefs = loadPrefs();
  var input = null;          // what the keys do right now
  var usedArrows = false;    // once someone uses the arrows, no automatic highlighting
  // The family plays with the arrows of the remote, so the highlight never moves by itself.
  // (One-key play, where it does move by itself, can be turned on with ?scan=1 in the address.)
  var AUTOSCAN = /[?&]scan=1/.test(location.search);
  var scanTimer = null, idleTimer = null;

  // ---------- helpers ----------

  function $(id) { return document.getElementById(id); }
  function fill(t, o) { return t.replace(/\{(\w+)\}/g, function (m, k) { return o[k] !== undefined ? o[k] : m; }); }
  function rnd(list) { return list[Math.floor(Math.random() * list.length)]; }
  function later(ms, fn) { return setTimeout(fn, FAST ? 1 : ms); }
  function store(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { } }
  function load(key) { try { var v = localStorage.getItem(key); return v ? JSON.parse(v) : null; } catch (e) { return null; } }
  function loadPrefs() { var p = load(PREFS_KEY) || {}; if (p.voice === undefined) { p.voice = true; } if (p.music === undefined) { p.music = true; } if (!p.tips) { p.tips = {}; } return p; }
  function save() { if (G) { store(SAVE_KEY, G); } }

  function setScene(markup, cls) {
    var div = document.createElement('div');
    div.innerHTML = '<svg xmlns="' + NS + '">' + Esc.DEFS + markup + '</svg>';
    var src = div.firstChild;
    while (stage.firstChild) { stage.removeChild(stage.firstChild); }
    while (src.firstChild) { stage.appendChild(src.firstChild); }
    stage.setAttribute('class', cls || '');
  }
  function snow(count) {
    var s = '';
    for (var i = 0; i < count; i++) {
      s += '<circle class="snow" cx="' + Math.floor(Math.random() * 1600) + '" cy="0" r="' + (2 + Math.random() * 4) + '" fill="#fff" opacity="0.85" style="animation-duration:' +
        (6 + Math.random() * 8).toFixed(1) + 's;animation-delay:-' + (Math.random() * 10).toFixed(1) + 's"/>';
    }
    return s;
  }
  function fig(id, x, y, scale, prefix, extra) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + scale + ')"' + (extra || '') + '>' + Figuras.draw(id, prefix || ('f-' + id + '-' + Math.floor(Math.random() * 1e6))) + '</g>';
  }
  function family(ids, x0, gap, y, scale) {
    var s = '';
    for (var i = 0; i < ids.length; i++) { s += fig(ids[i], x0 + i * gap, y, scale); }
    return s;
  }
  function portrait(id) {
    return '<svg viewBox="40 60 420 480" preserveAspectRatio="xMidYMid slice">' + Retratos.render(id) + '</svg>';
  }
  function fadeClass() {
    if (!G || G.phase === 'intro' || G.phase === 'end') { return ''; }
    return 'fade' + (G.round + 1 > 3 ? 3 : G.round + (G.phase === 'meeting' || G.phase === 'turns' ? 1 : 0));
  }
  function dawn() { return G ? [0.05, 0.25, 0.5][Math.min(G.round, 2)] : 0; }
  function spirit() { return G ? [0.9, 0.6, 0.3][Math.min(G.round, 2)] : 1; }

  // ---------- layout: keep 16:9 and scale the text with the screen ----------

  function layout() {
    var w = window.innerWidth, h = window.innerHeight;
    var fw = w, fh = w * 9 / 16;
    if (fh > h) { fh = h; fw = h * 16 / 9; }
    frame.style.width = fw + 'px'; frame.style.height = fh + 'px';
    frame.style.fontSize = (fw / 100) + 'px';
  }
  window.onresize = layout;
  layout();

  // ---------- voice (the browser's own voice, if it has one) ----------

  var voice = null;
  function pickVoice() {
    if (!window.speechSynthesis) { return; }
    var vs = window.speechSynthesis.getVoices();
    for (var i = 0; i < vs.length; i++) { if (/en-GB/i.test(vs[i].lang)) { voice = vs[i]; return; } }
    for (var j = 0; j < vs.length; j++) { if (/^en/i.test(vs[j].lang)) { voice = vs[j]; return; } }
  }
  if (window.speechSynthesis) { pickVoice(); window.speechSynthesis.onvoiceschanged = pickVoice; }
  // Every line of the game has its own recorded audio file (made beforehand with a good voice).
  // A line can be a plain string, or { t: text shown, a: [parts spoken one after another] }.
  function plain(t) { return t.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, ''); }
  function hashText(t) {
    var h = 0x811c9dc5;
    for (var i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    var x = h.toString(16);
    while (x.length < 8) { x = '0' + x; }
    return x;
  }
  function L(text, parts) { return { t: text, a: parts }; }
  function textOf(x) { return typeof x === 'string' ? x : x.t; }
  var playing = null, seqId = 0;
  window.__missingAudio = window.__missingAudio || {};
  function speak(item, who) {
    hush();
    if (!prefs.voice) { return; }
    var parts = (typeof item === 'string' || !item.a) ? [textOf(item)] : item.a;
    var v = 'w'; // the whole game is read by Mr. Whistle's voice
    var files = [], ok = true;
    for (var i = 0; i < parts.length; i++) {
      var key = v + '-' + hashText(plain(parts[i]));
      if (window.AUDIOS && window.AUDIOS[key]) { files.push('audio/' + key + '.mp3'); } else { ok = false; window.__missingAudio[key] = plain(parts[i]); }
    }
    if (FAST) { return; }
    if (ok && files.length) { playFiles(files); return; }
    // no recording: use the browser's own voice, if it has one
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) { return; }
    try {
      var clean = plain(textOf(item)).replace(/Tía/g, 'Tia').replace(/Tío/g, 'Tio').replace(/Adelyn/g, 'Adeline').replace(/Papi/g, 'Pahpee').replace(/Mami/g, 'Mahmee');
      var u = new window.SpeechSynthesisUtterance(clean);
      if (voice) { u.voice = voice; }
      u.lang = voice ? voice.lang : 'en-GB';
      u.rate = 0.92;
      window.speechSynthesis.speak(u);
    } catch (e) { }
  }
  function playFiles(files) {
    var my = ++seqId, k = 0;
    musicDuck(true);
    function next() {
      if (my !== seqId) { return; }
      if (k >= files.length) { musicDuck(false); return; }
      try {
        var a = new Audio(files[k++]);
        playing = a;
        a.onended = next;
        a.onerror = next;
        var pr = a.play();
        if (pr && pr['catch']) { pr['catch'](function () { }); }
      } catch (e) { }
    }
    next();
  }
  function musicDuck(yes) { if (window.Musica) { Musica.duck(yes); } }
  // the music starts with the first key or tap (browsers only allow sound after that)
  function music() { if (window.Musica && !FAST) { if (prefs.music) { Musica.start(); } else { Musica.stop(); } } }
  function hush() {
    if (playing) { musicDuck(false); }
    seqId++;
    try { if (playing) { playing.pause(); playing = null; } } catch (e) { }
    try { if (window.speechSynthesis) { window.speechSynthesis.cancel(); } } catch (e) { }
  }

  // ---------- input ----------

  var KEYS = { 37: 'left', 38: 'up', 39: 'right', 40: 'down', 13: 'ok', 32: 'ok', 461: 'back', 8: 'back', 27: 'back' };
  document.onkeydown = function (e) {
    var k = KEYS[e.keyCode];
    if (!k) { return; }
    music();
    e.preventDefault();
    if (k === 'left' || k === 'right' || k === 'up' || k === 'down') { usedArrows = true; stopScan(); }
    if (input && input.key) { input.key(k); }
  };
  function tapAnywhere(e) { usedArrows = true; stopScan(); if (input && input.tap) { input.tap(e); } }
  document.getElementById('ui').addEventListener('click', tapAnywhere, false);
  document.addEventListener('click', music, false);
  document.addEventListener('touchend', music, false);

  function hideUI() {
    box.style.display = 'none'; choicesEl.style.display = 'none'; notebookEl.style.display = 'none'; titleEl.style.display = 'none';
    stopScan();
  }

  // Show some lines of text, one after another (OK or tap to go on). who: speaker name (optional).
  function say(lines, who, done, opts) {
    if (!(lines instanceof Array)) { lines = [lines]; }
    var i = 0;
    opts = opts || {};
    function show() {
      hideUI();
      box.className = opts.top ? 'top' : '';
      bar.style.visibility = opts.top ? 'hidden' : 'visible';
      box.style.display = 'block';
      box.querySelector('.who').style.display = who ? 'inline-block' : 'none';
      box.querySelector('.who').innerHTML = who || '';
      box.querySelector('.txt').innerHTML = textOf(lines[i]);
      speak(lines[i], who);
      var ready = false;
      later(350, function () { ready = true; });
      function next() {
        if (!ready) { return; }
        hush();
        i++;
        if (i < lines.length) { show(); } else { input = null; hideUI(); done(); }
      }
      input = { key: function (k) { if (k === 'ok') { next(); } }, tap: next };
      if (FAST && window.__autoOK) { later(1, next); }
    }
    show();
  }

  // Let the players choose among buttons. opts: { prompt, mid, cards }. done(index)
  function choose(items, done, opts) {
    opts = opts || {};
    hideUI();
    choicesEl.className = opts.mid ? 'mid' : '';
    var html = opts.prompt ? '<div class="prompt">' + opts.prompt + '</div><br>' : '';
    for (var i = 0; i < items.length; i++) { html += '<div class="btn' + (items[i].cls ? ' ' + items[i].cls : '') + '" data-i="' + i + '">' + items[i].html + '</div>'; }
    choicesEl.innerHTML = html;
    choicesEl.style.display = 'block';
    if (opts.prompt) { speak(plain(opts.prompt), opts.who); }
    var btns = choicesEl.querySelectorAll('.btn');
    var focus = opts.focus || 0;
    function paint() { for (var j = 0; j < btns.length; j++) { btns[j].className = btns[j].className.replace(/ ?focus/g, '') + (j === focus ? ' focus' : ''); } }
    paint();
    function pickIt(n) { hush(); stopScan(); input = null; hideUI(); done(n); }
    input = {
      key: function (k) {
        if (k === 'left' || k === 'up') { focus = (focus + btns.length - 1) % btns.length; paint(); }
        else if (k === 'right' || k === 'down') { focus = (focus + 1) % btns.length; paint(); }
        else if (k === 'ok') { if (!tooSoon()) { pickIt(focus); } }
      },
      tap: function (e) {
        var t = e.target;
        while (t && t !== choicesEl && !(t.getAttribute && t.getAttribute('data-i'))) { t = t.parentNode; }
        if (t && t.getAttribute && t.getAttribute('data-i')) { pickIt(+t.getAttribute('data-i')); }
      }
    };
    startScan(function () { focus = (focus + 1) % btns.length; paint(); }, opts.noScan);
    window.__choice = { count: items.length, pick: pickIt, focus: function () { return focus; } };
  }

  // One-key play: if nobody uses the arrows, the highlight moves by itself.
  // It never happens on the title screen, nor once someone has used the arrows, the finger or the mouse.
  var lastAutoMove = 0;
  function startScan(step, noScan) {
    stopScan();
    if (!AUTOSCAN || usedArrows || FAST || noScan) { return; }
    idleTimer = setTimeout(function () { scanTimer = setInterval(function () { lastAutoMove = new Date().getTime(); step(); }, 2600); }, 5000);
  }
  // OK pressed just as the highlight moved by itself: ignore it, it was meant for the one before
  function tooSoon() { return new Date().getTime() - lastAutoMove < 800; }
  function stopScan() { if (scanTimer) { clearInterval(scanTimer); scanTimer = null; } if (idleTimer) { clearTimeout(idleTimer); idleTimer = null; } }

  function tip(key, done) {
    if (prefs.tips[key]) { done(); return; }
    prefs.tips[key] = 1; store(PREFS_KEY, prefs);
    say(Textos.tips[key], N.whistle, done);
  }

  function setBar() {
    if (!G || G.phase !== 'turns') { bar.style.display = 'none'; return; }
    bar.style.display = 'block';
    bar.innerHTML = 'Round ' + (G.round + 1) + ' of 3 &nbsp;&middot;&nbsp; Turn ' + (G.turn + 1) + ' of 7 &nbsp;&middot;&nbsp; Clues: ' + G.found.length;
  }

  // ---------- title screen ----------

  function title(focus) {
    hideUI(); setBar();
    setScene(Esc.trainOutside({ dawn: 0, spirit: 1 }) + snow(60));
    titleEl.style.display = 'block';
    var saved = load(SAVE_KEY);
    var items = [];
    if (saved && saved.phase && saved.phase !== 'end') { items.push({ html: 'Continue', act: 'continue' }); }
    items.push({ html: 'New game', act: 'new' });
    items.push({ html: 'Voice: ' + (prefs.voice ? 'on' : 'off'), act: 'voice' });
    items.push({ html: 'Music: ' + (prefs.music ? 'on' : 'off'), act: 'music' });
    hideUI(); titleEl.style.display = 'block';
    choose(items, function (n) {
      var a = items[n].act;
      if (a === 'voice') { prefs.voice = !prefs.voice; store(PREFS_KEY, prefs); title(n); return; }
      if (a === 'music') { prefs.music = !prefs.music; store(PREFS_KEY, prefs); music(); title(n); return; }
      if (a === 'continue') { G = saved; resume(); return; }
      newGame();
    }, { noScan: true, focus: focus || 0 });
    titleEl.style.display = 'block';
  }

  function newGame() {
    G = { v: 1, phase: 'intro', step: 0, seed: Math.floor(Math.random() * 1e9), choices: {}, round: 0, turn: 0,
      found: [], missed: [], cleared: {}, stats: {}, log: [] };
    for (var i = 0; i < IDS.length; i++) { G.stats[IDS[i]] = { search: 0, ask: 0, test: 0 }; }
    save();
    intro();
  }

  function resume() {
    if (G.phase === 'intro') { intro(); }
    else if (G.phase === 'turns') { nextTurn(); }
    else if (G.phase === 'meeting') { meeting(); }
    else if (G.phase === 'accuse') { accuse(); }
    else { title(); }
  }

  // ---------- the story at the start ----------

  var ALL = ['papi', 'mami', 'adelyn', 'ewan', 'ander', 'maria', 'santi'];

  function introScene(step) {
    var t = Textos.intro;
    switch (step) {
      case 0: return Esc.houseOutside() + snow(70);
      case 1: return Esc.livingRoom() + family(ALL, 560, 140, 745, 2.0);
      case 2: return Esc.houseOutside() + Esc.g('translate(80 150) scale(0.9)', Esc.trainOnly({ smoke: true })) + snow(50);
      case 3: return Esc.trainOutside({ dawn: 0, spirit: 1 }) + fig('whistle', 960, 745, 1.5) + family(['papi', 'mami', 'adelyn', 'ewan', 'ander'], 1120, 95, 745, 1.5) + snow(40);
      case 4: return Esc.journey() + snow(40);
      case 5: return Esc.northPole() + Esc.elf(200, 720, 1.6) + Esc.elf(330, 720, 1.4, '#b8323a') + Esc.elf(460, 720, 1.6, '#3b6fa8') + Esc.elf(590, 720, 1.3) + family(ALL, 860, 100, 745, 1.5) + snow(40);
      case 6: return Esc.workshop() + Esc.elf(300, 720, 1.5) + Esc.elf(1300, 720, 1.5, '#b8323a') + family(['adelyn', 'ewan', 'ander'], 700, 140, 745, 2.0);
      case 7: return Esc.workshop() + Esc.santa(1150, 720, 1.4) + family(['papi', 'mami', 'adelyn', 'ewan', 'ander', 'maria', 'santi'], 180, 110, 745, 1.6);
      case 8: return Esc.snowyField(0) + Esc.reindeer(500, 700, 1.5, false) + Esc.reindeer(850, 700, 1.5, true) + Esc.bell(945, 595, 0.35, true) + Esc.sleigh(1300, 700, 1.3) + snow(40);
      case 9: return Esc.snowyField(0) + Esc.santa(450, 740, 1.4) + Esc.bell(640, 420, 1.2, true) + Esc.sparkles(640, 420, 120, 14) + family(ALL, 850, 105, 745, 1.5) + snow(30);
      case 10: return Esc.carInside('dining', { dawn: 0 }).svg + family(ALL, 230, 190, 745, 1.8);
      case 11: return Esc.carInside('sleeping', { dawn: 0 }).svg;
      case 12: return Esc.nightCorridor() + '<g class="walkAcross"><g transform="translate(0 760)" opacity="0.88">' +
          '<path d="M -40 0 C -50 -120 -60 -220 -30 -260 C -60 -300 -40 -360 0 -360 C 40 -360 60 -300 30 -260 C 60 -220 50 -120 40 0 Z" fill="#05060f"/>' +
          '<text x="40" y="-370" font-family="Georgia" font-size="40" fill="#cfd8ff">z z z</text></g></g>' +
        '<g class="walkAcross"><g transform="translate(60 520)">' + Esc.bell(0, 0, 0.5, true) + '</g></g>';
      case 13: return Esc.carInside('dining', { dawn: 0.02, spirit: 0.2 }).svg + family(ALL, 230, 190, 745, 1.8);
      case 14: return Esc.carInside('dining', { dawn: 0.02, spirit: 0.2 }).svg + fig('whistle', 1000, 745, 1.35) + family(['papi', 'mami', 'adelyn', 'ewan', 'ander', 'maria', 'santi'], 150, 100, 745, 1.3);
    }
    return '';
  }

  function intro() {
    G.phase = 'intro';
    var step = G.step || 0;
    if (step >= Textos.intro.length) { startMystery(); return; }
    setScene(introScene(step), step >= 13 ? 'fade1' : '');
    if (step === 10) {
      say(Textos.intro[step], null, function () { dinner(0); });
      return;
    }
    say(Textos.intro[step], step === 3 ? null : null, function () { G.step = step + 1; save(); intro(); });
  }

  // At dinner, everyone chooses a pudding and pyjamas (this matters later!).
  function dinner(i) {
    if (i >= ALL.length) { G.step = 11; save(); intro(); return; }
    var id = ALL[i];
    setScene(Esc.carInside('dining', { dawn: 0 }).svg + fig(id, 1380, 745, id === 'ander' ? 3.0 : 2.3));
    say(fill(Textos.passRemote, { name: N[id] }), N.whistle, function () {
      var ds = Pistas.DESSERTS, items = [];
      for (var d = 0; d < ds.length; d++) { items.push({ html: ds[d].name }); }
      choose(items, function (n) {
        G.choices[id] = { dessert: ds[n].id };
        var pj = Pistas.PYJAMAS, items2 = [];
        for (var p = 0; p < pj.length; p++) {
          var sw = pj[p].colour === 'stripes' ? 'background:repeating-linear-gradient(90deg,#b8323a 0 4px,#fff 4px 8px)' : 'background:' + pj[p].colour;
          items2.push({ html: '<span class="sw" style="' + sw + '"></span>' + pj[p].name });
        }
        choose(items2, function (m) {
          G.choices[id].pyjama = pj[m].id;
          save();
          dinner(i + 1);
        }, { prompt: N[id] + ', choose your pyjamas!', mid: true });
      }, { prompt: N[id] + ', choose your pudding!', mid: true });
    });
  }

  // ---------- setting up the mystery ----------

  function startMystery() {
    var plan = Pistas.plan(G.seed, G.choices);
    G.plan = plan;
    G.schedule = [];
    var r = Pistas.rng(G.seed + 99);
    for (var round = 0; round < 3; round++) {
      var order = Pistas.shuffle(r, IDS);
      var types = Pistas.shuffle(r, ['search', 'search', 'search', 'ask', 'ask', 'test', 'test']);
      var clueTurns = Pistas.shuffle(r, [0, 1, 2, 3, 4, 5, 6]).slice(0, 3);
      var roundClues = [];
      for (var c = 0; c < plan.clues.length; c++) { if (plan.clues[c].round === round) { roundClues.push(plan.clues[c]); } }
      var turns = [];
      for (var t = 0; t < 7; t++) {
        var k = clueTurns.indexOf(t);
        var spec = { who: order[t], type: types[t], clue: k >= 0 ? roundClues[k] : null };
        // little Ander gets challenges and searches, not questions
        if (spec.who === 'ander' && spec.type === 'ask') { spec.type = 'test'; }
        if (spec.type === 'search') {
          spec.car = spec.clue ? Pistas.pick(r, Pistas.clueCars(spec.clue)) : Pistas.pick(r, Pistas.CARS);
          spec.spot = Math.floor(r() * 6);
        }
        turns.push(spec);
      }
      G.schedule.push(turns);
    }
    G.phase = 'whistle';
    save();
    setScene(Esc.carInside('lounge', { dawn: 0.02, spirit: 0.6 }).svg + fig('whistle', 800, 745, 2.4), 'fade1');
    say(Textos.whistleIntro, N.whistle, function () {
      tip('choose', function () { G.phase = 'turns'; G.round = 0; G.turn = 0; save(); roundStart(); });
    });
  }

  function roundStart() {
    setBar();
    // if the family cleared the real sleepwalker, the last round brings a clue that fits none of the others
    if (G.round === 2 && G.cleared[G.plan.culprit] && !G.contraAdded) {
      var turns = G.schedule[2];
      for (var t = 0; t < 7; t++) {
        if (!turns[t].clue) {
          turns[t].clue = Pistas.contradiction(G.plan.culprit);
          turns[t].type = 'search';
          turns[t].car = Pistas.pick(Pistas.rng(G.seed + 7), Pistas.clueCars(turns[t].clue));
          turns[t].spot = 2;
          break;
        }
      }
      G.contraAdded = true;
    }
    setScene(Esc.trainOutside({ dawn: dawn(), spirit: spirit() }) + snow(40), fadeClass());
    say(Textos.roundStart[G.round], N.whistle, function () { nextTurn(); });
  }

  // ---------- turns ----------

  function nextTurn() {
    G.phase = 'turns';
    save(); setBar();
    if (G.turn >= 7) { G.phase = 'meeting'; G.meetingStep = 0; save(); meeting(); return; }
    var spec = G.schedule[G.round][G.turn];
    setScene(Esc.carInside('lounge', { dawn: dawn(), spirit: spirit() }).svg + fig(spec.who, 800, 745, spec.who === 'ander' ? 3.4 : 2.5), fadeClass());
    say(fill(Textos.passRemote, { name: N[spec.who] }), N.whistle, function () {
      if (spec.type === 'search') { searchTurn(spec); }
      else if (spec.type === 'ask') { askTurn(spec); }
      else { testTurn(spec); }
    });
  }

  function endTurn() { G.turn++; save(); nextTurn(); }

  function addClue(spec, form, by) {
    var c = spec.clue;
    if (!c) { return; }
    for (var i = 0; i < G.found.length; i++) { if (G.found[i].id === c.id) { return; } }
    G.found.push({ id: c.id, set: c.set, unique: !!c.unique, by: by, round: G.round, note: Pistas.clueText(c, 'note') });
    G.stats[by][form] = (G.stats[by][form] || 0) + 1;
  }

  // Search: three looks in a carriage.
  function searchTurn(spec) {
    var car = spec.car;
    var carName = Pistas.CAR_NAMES[car];
    setScene(Esc.trainOutside({ highlight: car, dawn: dawn(), spirit: spirit() }), fadeClass());
    say(L(fill(Textos.searchIntro, { name: N[spec.who], car: carName }), [N[spec.who] + ',', fill(Textos.searchIntro2, { car: carName })]), N.whistle, function () {
      tip('search', function () { lookAround(spec, 3, []); });
    });
  }

  function lookAround(spec, left, done) {
    var room = Esc.carInside(spec.car, { dawn: dawn(), spirit: spirit() });
    var m = room.svg;
    for (var i = 0; i < room.spots.length; i++) {
      var p = room.spots[i];
      m += '<g class="spot' + (done.indexOf(i) >= 0 ? ' done' : '') + '" data-s="' + i + '"><rect class="ring" x="' + p.x + '" y="' + p.y + '" width="' + p.w + '" height="' + p.h + '" rx="18"/></g>';
    }
    setScene(m, fadeClass());
    hideUI();
    box.className = 'top'; box.style.display = 'block'; bar.style.visibility = 'hidden';
    box.querySelector('.who').style.display = 'inline-block';
    box.querySelector('.who').innerHTML = N[spec.who];
    box.querySelector('.txt').innerHTML = 'Where will you look? (' + left + ' look' + (left > 1 ? 's' : '') + ' left)';
    var spots = stage.querySelectorAll('.spot');
    var focus = 0;
    while (done.indexOf(focus) >= 0 && focus < spots.length - 1) { focus++; }
    function paint() { for (var j = 0; j < spots.length; j++) { spots[j].setAttribute('class', 'spot' + (done.indexOf(j) >= 0 ? ' done' : '') + (j === focus ? ' focus' : '')); } }
    paint();
    function look(n) {
      stopScan();
      input = null;
      done.push(n);
      var name = room.spots[n].name;
      var hit = spec.clue && n === spec.spot;
      // last look and the clue is still here? then it is found anyway sometimes... no: a missed clue goes to the meeting
      if (hit) {
        setScene(m + Esc.g('translate(' + (room.spots[n].x + room.spots[n].w / 2) + ' ' + (room.spots[n].y + room.spots[n].h / 2) + ')', Esc.sparkles(0, 0, 90, 12)), fadeClass());
        var fc = rnd(Textos.foundClue);
        say(['You look at ' + name + '...', Pistas.clueText(spec.clue, 'search'), spec.clue.unique ? L(fc + ' ' + Textos.contradiction, [fc, Textos.contradiction]) : fc], N.whistle, function () {
          addClue(spec, 'search', spec.who); endTurn();
        });
        return;
      }
      var nothing = rnd(Textos.nothing);
      say(L('You look at ' + name + '... ' + nothing, ['You look at ' + name + '...', nothing]), N.whistle, function () {
        if (left - 1 > 0) { lookAround(spec, left - 1, done); }
        else {
          if (spec.clue) { G.missed.push({ spec: spec, by: spec.who }); }
          say(Textos.noLooksLeft, N.whistle, endTurn);
        }
      });
    }
    input = {
      key: function (k) {
        if (k === 'left' || k === 'up') { do { focus = (focus + spots.length - 1) % spots.length; } while (done.indexOf(focus) >= 0); paint(); }
        else if (k === 'right' || k === 'down') { do { focus = (focus + 1) % spots.length; } while (done.indexOf(focus) >= 0); paint(); }
        else if (k === 'ok') { if (!tooSoon()) { look(focus); } }
      },
      tap: function (e) {
        var t = e.target;
        // taps land on the UI layer: find which spot is under the finger
        var r = stage.getBoundingClientRect();
        var sx = (e.clientX - r.left) / r.width * 1600, sy = (e.clientY - r.top) / r.height * 900;
        for (var s = 0; s < room.spots.length; s++) {
          var p2 = room.spots[s];
          if (done.indexOf(s) < 0 && sx >= p2.x && sx <= p2.x + p2.w && sy >= p2.y && sy <= p2.y + p2.h) { look(s); return; }
        }
      }
    };
    startScan(function () { do { focus = (focus + 1) % spots.length; } while (done.indexOf(focus) >= 0); paint(); });
    window.__search = { spot: spec.clue ? spec.spot : -1, look: look, done: done };
  }

  // Ask: question someone else in the family.
  function askTurn(spec) {
    setScene(Esc.carInside('lounge', { dawn: dawn(), spirit: spirit() }).svg + fig(spec.who, 800, 745, 2.5), fadeClass());
    say(fill(rnd(Textos.askIntro), { name: N[spec.who] }), N.whistle, function () {
      var others = [], items = [];
      for (var i = 0; i < IDS.length; i++) {
        if (IDS[i] !== spec.who) { others.push(IDS[i]); items.push({ html: portrait(IDS[i]) + '<span class="nm">' + N[IDS[i]] + '</span>', cls: 'card' }); }
      }
      choose(items, function (n) {
        var w = others[n];
        setScene(Esc.carInside('lounge', { dawn: dawn(), spirit: spirit() }).svg + fig(w, 800, 745, w === 'ander' ? 3.4 : 2.5), fadeClass());
        if (spec.clue) {
          say([Pistas.clueText(spec.clue, 'say')], N[w], function () {
            say(rnd(Textos.foundClue), N.whistle, function () { addClue(spec, 'ask', spec.who); endTurn(); });
          });
        } else {
          say(Textos.sleptWell[w], N[w], function () { say('Hmm. Thank you anyway.', N.whistle, endTurn); });
        }
      }, { prompt: 'Who will you ask?', mid: true });
    });
  }

  // Test: a little "press OK at the right moment" challenge, dressed up for each person.
  function testTurn(spec) {
    var th = Textos.tests[spec.who];
    setScene(Esc.carInside('lounge', { dawn: dawn(), spirit: spirit() }).svg + fig(spec.who, 800, 745, spec.who === 'ander' ? 3.4 : 2.5), fadeClass());
    say([fill(Textos.testIntro, { name: N[spec.who] }), '<b>' + th.title + '</b> ' + th.how], N.whistle, function () { playTest(spec, 0); });
  }

  function playTest(spec, tries) {
    var kid = spec.who === 'ander' ? 0.42 : (spec.who === 'ewan' || spec.who === 'adelyn' ? 0.26 : 0.16);
    var zoneStart = 0.5 - kid / 2 + (Math.random() - 0.5) * 0.3;
    var th = Textos.tests[spec.who];
    var t0 = new Date().getTime(), speed = spec.who === 'ander' ? 0.00045 : 0.0007, raf = null, pos = 0, finished = false;
    var base = Esc.carInside(spec.who === 'papi' ? 'locomotive' : (spec.who === 'mami' ? 'observation' : 'lounge'), { dawn: dawn(), spirit: spirit() }).svg;
    var X0 = 250, W = 1100, Y = 600;
    var m = base + '<rect x="0" y="0" width="1600" height="900" fill="#1a0f0a" opacity="0.45"/>' +
      Esc.rect(X0 - 30, Y - 120, W + 60, 260, '#f7ecd2', 4, 30) +
      Esc.rect(X0, Y - 20, W, 40, '#d9cdb0', 3, 20) +
      Esc.rect(X0 + zoneStart * W, Y - 20, kid * W, 40, '#6fbf73', 3, 20) +
      Esc.text(800, Y - 60, th.title, 48, '#6e1f2a') +
      '<g id="marker">' + testIcon(spec.who) + '</g>';
    setScene(m, fadeClass());
    hideUI();
    box.className = 'top'; box.style.display = 'block'; bar.style.visibility = 'hidden';
    box.querySelector('.who').style.display = 'inline-block'; box.querySelector('.who').innerHTML = N[spec.who];
    box.querySelector('.txt').innerHTML = th.how;
    var marker = $('marker');
    function frameStep() {
      if (finished) { return; }
      var t = new Date().getTime() - t0;
      pos = (Math.sin(t * speed * Math.PI) + 1) / 2;
      marker.setAttribute('transform', 'translate(' + (X0 + pos * W) + ' ' + Y + ')');
      raf = window.requestAnimationFrame ? window.requestAnimationFrame(frameStep) : setTimeout(frameStep, 30);
    }
    frameStep();
    function press() {
      if (finished) { return; }
      finished = true;
      var win = pos >= zoneStart && pos <= zoneStart + kid;
      input = null;
      if (win) {
        say(rnd(Textos.testWin), N.whistle, function () { testReward(spec); });
      } else if (tries + 1 >= 3) {
        say(Textos.testHelp, N.whistle, function () { testReward(spec); });
      } else {
        say(Textos.testMiss, N.whistle, function () { playTest(spec, tries + 1); });
      }
    }
    input = { key: function (k) { if (k === 'ok') { press(); } }, tap: press };
    window.__test = { press: press, zone: [zoneStart, zoneStart + kid], pos: function () { return pos; } };
  }

  function testIcon(id) {
    var c = { ander: '#2f8fe0', ewan: '#3b6fa8', adelyn: '#cfe0cb', mami: '#2f7d46', papi: '#3d5c7d', maria: '#8a2a3e', santi: '#d0742e' }[id];
    return Esc.circ(0, 0, 34, c, 4) + Esc.circ(0, 0, 12, '#fff3c4', 0) + '<path d="M 0 -70 L 0 -40" stroke="#3a2418" stroke-width="6"/>';
  }

  function testReward(spec) {
    if (spec.clue) {
      say([Pistas.clueText(spec.clue, 'search'), rnd(Textos.foundClue)], N.whistle, function () { addClue(spec, 'test', spec.who); endTurn(); });
    } else {
      G.stats[spec.who].test++;
      say('Well done! No clue this time, but a real detective is always ready.', N.whistle, endTurn);
    }
  }

  // ---------- meetings: review the clues and clear suspects ----------

  function notebookHtml(highlightRound) {
    var h = '<h2>Mr. Whistle\u2019s notebook</h2><ol>';
    for (var i = 0; i < G.found.length; i++) {
      h += '<li' + (G.found[i].round === highlightRound ? ' class="new"' : '') + '>' + G.found[i].note + '</li>';
    }
    if (!G.found.length) { h += '<li>No clues yet...</li>'; }
    return h + '</ol>';
  }

  function meeting() {
    G.phase = 'meeting';
    setBar();
    setScene(Esc.carInside('lounge', { dawn: dawn(), spirit: spirit() }).svg + fig('whistle', 1300, 745, 1.35) + family(ALL, 160, 140, 745, 1.25), fadeClass());
    var lines = [];
    if (G.missed.length) {
      for (var i = 0; i < G.missed.length; i++) { addClue(G.missed[i].spec, 'search', G.missed[i].by); }
      G.missed = [];
      lines.push(Textos.meetingMissed);
    }
    save();
    lines = lines.concat(Textos.meeting);
    if (G.round > 0) { lines.push(Textos.meetingTip); }
    say(lines, N.whistle, function () { showNotebook(function () { G.newClears = 0; clearBoard(); }); });
  }

  function showNotebook(done) {
    hideUI();
    notebookEl.innerHTML = notebookHtml(G.round);
    notebookEl.style.display = 'block';
    choicesEl.className = '';
    choicesEl.innerHTML = '<div class="btn focus" data-i="0">OK, let\u2019s decide</div>';
    choicesEl.style.display = 'block';
    input = { key: function (k) { if (k === 'ok') { input = null; hideUI(); done(); } }, tap: function () { input = null; hideUI(); done(); } };
  }

  function clearBoard(focus) {
    var items = [];
    for (var i = 0; i < IDS.length; i++) {
      var c = G.cleared[IDS[i]];
      items.push({ html: portrait(IDS[i]) + '<span class="nm">' + N[IDS[i]] + (c ? '<span class="badge">Detective\u2019s Helper</span>' : '') + '</span>', cls: 'card' + (c ? ' cleared' : '') });
    }
    items.push({ html: 'Notebook' });
    items.push({ html: 'Done' });
    var left = 2 - (G.newClears || 0);
    choose(items, function (n) {
      if (n === IDS.length) { showNotebook(function () { clearBoard(n); }); return; }
      if (n === IDS.length + 1) { finishMeeting(); return; }
      var id = IDS[n];
      if (G.cleared[id]) {
        delete G.cleared[id];
        if (G.clearedNow && G.clearedNow[id]) { G.newClears--; delete G.clearedNow[id]; }
        save(); clearBoard(n); return;
      }
      if ((G.newClears || 0) >= 2) { say(Textos.tooMany, N.whistle, function () { clearBoard(n); }); return; }
      G.cleared[id] = true; G.newClears = (G.newClears || 0) + 1;
      G.clearedNow = G.clearedNow || {}; G.clearedNow[id] = true;
      save(); clearBoard(n);
    }, { prompt: 'Choose who could NOT be the sleepwalker (' + left + ' left this time). Choose again to take a badge back.', focus: focus || 0 });
  }

  function finishMeeting() {
    G.clearedNow = {};
    G.newClears = 0;
    if (G.round < 2) { G.round++; G.turn = 0; G.phase = 'turns'; save(); roundStart(); }
    else { G.phase = 'accuse'; save(); accuse(); }
  }

  // ---------- the accusation and the two endings ----------

  function accuse() {
    setBar();
    setScene(Esc.carInside('lounge', { dawn: 0.7, spirit: 0.2 }).svg + fig('whistle', 1300, 745, 1.35) + family(ALL, 160, 140, 745, 1.25), 'fade3');
    say(Textos.accuse, N.whistle, function () { pickAccused(0); });
  }

  function pickAccused(focus) {
    var items = [];
    for (var i = 0; i < IDS.length; i++) {
      var c = G.cleared[IDS[i]];
      items.push({ html: portrait(IDS[i]) + '<span class="nm">' + N[IDS[i]] + (c ? '<span class="badge">Detective\u2019s Helper</span>' : '') + '</span>', cls: 'card' + (c ? ' cleared' : '') });
    }
    items.push({ html: 'Notebook' });
    var first = 0;
    for (var f = 0; f < IDS.length; f++) { if (!G.cleared[IDS[f]]) { first = f; break; } }
    choose(items, function (n) {
      if (n === IDS.length) { showNotebook(function () { pickAccused(n); }); return; }
      var id = IDS[n];
      choose([{ html: 'Yes!' }, { html: 'Think again' }], function (m) {
        if (m === 1) { pickAccused(n); return; }
        G.accused = id; G.phase = 'end'; save();
        if (id === G.plan.culprit) { happyEnd(); } else { sadEnd(); }
      }, { prompt: fill(Textos.sure, { name: N[id] }), mid: true });
    }, { prompt: 'Who is the sleepwalker?', focus: focus || first });
  }

  function spotName() {
    var room = Esc.carInside(G.plan.hide.car, {});
    return room.spots[G.plan.hide.spot].name;
  }

  function happyEnd() {
    var c = G.plan.culprit;
    var lines = Textos.success;
    var o = { name: N[c], his: Textos.his[c], sleepwalk: Textos.sleepwalk[c], spot: spotName(), car: Pistas.CAR_NAMES[G.plan.hide.car] };
    setScene(Esc.carInside('lounge', { dawn: 0.7, spirit: 0.3 }).svg + fig('whistle', 1250, 745, 2.5) + fig(c, 700, 745, c === 'ander' ? 3.4 : 2.5), 'fade2');
    say(fill(lines[0], o), N.whistle, function () {
      setScene(Esc.nightCorridor() + '<g class="walkAcross"><g transform="translate(0 860) scale(2.2)">' + Figuras.draw(c, 'sleepy') + '</g></g>' +
        '<g class="walkAcross"><g transform="translate(70 500)">' + Esc.bell(0, 0, 0.5, true) + '</g></g>', '');
      say(fill(lines[1], o), null, function () {
        var room = Esc.carInside(G.plan.hide.car, { dawn: 0.9, spirit: 1 });
        var p = room.spots[G.plan.hide.spot];
        setScene(room.svg + fig(c, 1300, 745, c === 'ander' ? 3.0 : 2.2) +
          Esc.g('translate(' + (p.x + p.w / 2) + ' ' + (p.y + p.h / 2) + ')', Esc.bell(0, 0, 1.1, true) + Esc.sparkles(0, 0, 120, 14)), '');
        say([L(fill(lines[2], o) + ' ' + fill(Textos.hidBell, o), [fill(lines[2], o), fill(Textos.hidBell, o)]), fill(lines[3], o)], N[c], function () {
          setScene(Esc.houseOutside().replace(/stop-color="#141a36"/, 'stop-color="#3b4f86"').replace(/stop-color="#2c3a6b"/, 'stop-color="#f2b68a"') +
            '<g class="fly"><g transform="translate(0 300) scale(0.6)">' + Esc.reindeer(0, 0, 1, true) + Esc.sleigh(-260, 10, 1) + '</g></g>' +
            family(ALL, 420, 125, 745, 1.6) + fig('whistle', 1350, 745, 1.65), '');
          say([fill(lines[4], o), fill(lines[5], o), fill(lines[6], o)], null, medals);
        });
      });
    });
  }

  function sadEnd() {
    var a = G.accused, c = G.plan.culprit;
    var lines = Textos.fail, o = { name: N[a], culprit: N[c] };
    setScene(Esc.carInside('lounge', { dawn: 0.8, spirit: 0.1 }).svg + fig(a, 800, 745, a === 'ander' ? 3.4 : 2.5), 'fade3');
    say(Textos.wrong[a], N[a], function () {
      setScene(Esc.carInside('lounge', { dawn: 0.8, spirit: 0.1 }).svg + fig(c, 800, 745, c === 'ander' ? 3.4 : 2.5), 'fade3');
      say(L(fill(lines[0], o), [fill(Textos.notHim, o), fill(Textos.realOne, o)]), null, function () {
        setScene(Esc.houseOutside() + family(ALL, 420, 125, 745, 1.6), 'fade2');
        say([lines[1], lines[2], lines[3]], null, function () {
          setScene(Esc.livingRoom() + Esc.bell(300, 640, 0.8, true) + Esc.sparkles(300, 640, 100, 10) + Esc.rect(360, 640, 130, 70, '#fbf5e4', 3, 6) + family(ALL, 620, 130, 745, 1.8), '');
          say(lines[4], null, medals);
        });
      });
    });
  }

  function medals() {
    // one medal for every detective, from what they did in the game
    var order = IDS.slice().sort(function (a, b) {
      var sa = G.stats[a], sb = G.stats[b];
      return (sb.search + sb.ask + sb.test) - (sa.search + sa.ask + sa.test);
    });
    var given = {}, html = [];
    function best(field) {
      var top = null;
      for (var i = 0; i < order.length; i++) { var id = order[i]; if (!given[id] && (!top || G.stats[id][field] > G.stats[top][field])) { top = id; } }
      return top;
    }
    var names = Textos.medalNames;
    var fields = ['search', 'ask', 'test'];
    for (var f = 0; f < 3; f++) { var w = best(fields[f]); if (w) { given[w] = names[f]; } }
    var k = 3;
    for (var j = 0; j < IDS.length; j++) { if (!given[IDS[j]]) { given[IDS[j]] = names[k++ % names.length]; } }
    for (var m = 0; m < IDS.length; m++) { html.push({ html: portrait(IDS[m]) + '<span class="nm">' + N[IDS[m]] + '<span class="badge">' + given[IDS[m]] + '</span></span>', cls: 'card' }); }
    setScene(Esc.livingRoom() + snow(30), '');
    say(Textos.medals, N.whistle, function () {
      choose(html.concat([{ html: 'The End' }]), function (n) {
        if (n < IDS.length) { medals(); return; }
        store(SAVE_KEY, null);
        say(Textos.theEnd, null, title);
      }, { prompt: 'Medals!' });
    });
  }

  // for the automatic tests
  window.__game = { state: function () { return G; }, title: title };

  title();
})();
