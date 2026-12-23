/*
 * Robbery on the Polar Express - the mystery: suspects, clues and how they are dealt out.
 * Classic JavaScript (ES5). Works in the browser and in Node (for the test simulator).
 *
 * SPOILER WARNING: this file contains every clue of the game.
 */
var Pistas = (function () {

  var IDS = ['papi', 'mami', 'adelyn', 'ewan', 'ander', 'maria', 'santi'];

  // Fixed traits of every suspect.
  var T = {
    papi:   { adult: 1, tall: 1, hair: 'short',    col: 'brown', glasses: 0, swim: 1, ski: 0, comp: 1 },
    mami:   { adult: 1, tall: 0, hair: 'long',     col: 'brown', glasses: 1, swim: 0, ski: 1, comp: 1 },
    adelyn: { adult: 0, tall: 0, hair: 'long',     col: 'light', glasses: 0, swim: 0, ski: 1, comp: 3 },
    ewan:   { adult: 0, tall: 0, hair: 'short',    col: 'brown', glasses: 0, swim: 0, ski: 0, comp: 3 },
    ander:  { adult: 0, tall: 0, hair: 'shoulder', col: 'light', glasses: 0, swim: 0, ski: 0, comp: 3 },
    maria:  { adult: 1, tall: 0, hair: 'shoulder', col: 'dark',  glasses: 1, swim: 1, ski: 0, comp: 2 },
    santi:  { adult: 1, tall: 1, hair: 'short',    col: 'dark',  glasses: 0, swim: 0, ski: 0, comp: 2 }
  };

  // Choices made at the farewell dinner.
  var DESSERTS = [
    { id: 'gingerbread', name: 'Gingerbread', clue: 'gingerbread crumbs', smell: 'ginger and cinnamon' },
    { id: 'pudding', name: 'Plum pudding', clue: 'a sticky blob of plum pudding', smell: 'plums and brandy sauce' },
    { id: 'chocolate', name: 'Chocolate log', clue: 'chocolate smudges', smell: 'warm chocolate' },
    { id: 'candy', name: 'Candy cane', clue: 'a broken piece of red-and-white candy cane', smell: 'peppermint' }
  ];
  var PYJAMAS = [
    { id: 'red', name: 'Red pyjamas', colour: '#b8323a', thread: 'a red thread' },
    { id: 'green', name: 'Green pyjamas', colour: '#2f7d46', thread: 'a green thread' },
    { id: 'blue', name: 'Blue pyjamas', colour: '#3b6fa8', thread: 'a blue thread' },
    { id: 'stripes', name: 'Striped pyjamas', colour: 'stripes', thread: 'a thread with tiny white and red stripes' }
  ];

  // ---------- clue templates ----------
  // test(t, ch): true if the suspect with traits t (and dinner choices ch) matches.
  // search: what you find in a carriage. say: what a witness remembers. note: the line in Mr. Whistle's notebook.

  var TEMPLATES = [
    { id: 'tall', cars: ['luggage'], test: function (t) { return t.tall === 1; },
      search: 'The hatbox on the very top rack has been moved... and there is no stool or ladder anywhere near it.',
      say: 'I opened one eye and saw a shadow on the curtain. It was SO tall, its head nearly touched the lamp!',
      note: 'Something moved on the very top rack, with no stool.' },
    { id: 'notTall', cars: ['sleeping'], test: function (t) { return t.tall === 0; },
      search: 'The low brass lamp in the corridor has not been bumped. Very tall grown-ups ALWAYS bump into it!',
      say: 'Whoever it was walked right under the low lamp without ducking at all.',
      note: 'The low corridor lamp was not bumped.' },
    { id: 'adult', cars: ['dining', 'kitchen'], test: function (t) { return t.adult === 1; },
      search: 'A footprint in spilled sugar... a big one. Much bigger than a child\u2019s slipper.',
      say: 'The footsteps were slow and heavy... clump... clump... clump.',
      note: 'Big footprint in the sugar.' },
    { id: 'child', cars: ['lounge', 'observation'], test: function (t) { return t.adult === 0; },
      search: 'A small handprint on the misty window, low down... at the height of a child\u2019s nose.',
      say: 'The footsteps were tiny and quick. Pitter-patter, pitter-patter!',
      note: 'Small handprint, low on the window.' },
    { id: 'glasses', cars: ['observation', 'lounge'], test: function (t) { return t.glasses === 1; },
      search: 'Two little round marks on the misty glass, as if someone leaned very close... with something round on their face.',
      say: 'Something on the sleepwalker\u2019s face glinted in the moonlight, like two little windows.',
      note: 'Two round marks on the misty glass.' },
    { id: 'longHair', cars: ['sleeping', 'luggage'], test: function (t) { return t.hair === 'long'; },
      search: 'A hair caught on the door handle. A VERY long one... it goes on and on!',
      say: 'When it turned around, its hair swung behind it like a curtain. Long, long hair.',
      note: 'A very long hair on a door handle.' },
    { id: 'shortHair', cars: ['lounge'], test: function (t) { return t.hair === 'short'; },
      search: 'The sleepwalker rested on the velvet cushion... and left not one single long hair. Only tiny short ones.',
      say: 'Its head looked round and neat, like a hedgehog. Very short hair, I think.',
      note: 'Only tiny short hairs on the cushion.' },
    { id: 'shoulderHair', cars: ['dining'], test: function (t) { return t.hair === 'shoulder'; },
      search: 'A hair on the napkin. Not short, not very long... about as long as from your ear to your shoulder.',
      say: 'Its hair bounced just above the shoulders, swish, swish.',
      note: 'A hair as long as from ear to shoulder.' },
    { id: 'darkHair', cars: ['lounge', 'observation'], test: function (t) { return t.col === 'dark'; },
      search: 'A hair on the armchair, black as coal from the engine.',
      say: 'In the dark I could see its hair. Very, very black, like the night outside.',
      note: 'A coal-black hair.' },
    { id: 'brownHair', cars: ['dining', 'kitchen'], test: function (t) { return t.col === 'brown'; },
      search: 'A brown hair on the tablecloth. Not black, not golden... brown, like hot chocolate.',
      say: 'The lamp lit up its hair for a moment. Brown, like a conker.',
      note: 'A brown hair, like hot chocolate.' },
    { id: 'lightHair', cars: ['luggage', 'observation'], test: function (t) { return t.col === 'light'; },
      search: 'Something glinting on the carpet... a golden, light-coloured hair.',
      say: 'Its hair shone in the moonlight, light and golden.',
      note: 'A light, golden hair.' },
    { id: 'swim', cars: ['kitchen', 'dining'], test: function (t) { return t.swim === 1; },
      search: 'A towel by the sink smells faintly of swimming pool. Someone here loves to swim!',
      say: 'When it walked past me, I smelled swimming pool. Like after a swimming lesson!',
      note: 'Smell of swimming pool.' },
    { id: 'ski', cars: ['luggage'], test: function (t) { return t.ski === 1; },
      search: 'A little ski-lift ticket fell out of somebody\u2019s pocket here. Someone who goes skiing!',
      say: 'It walked with its feet together, gliding along, like somebody skiing down a mountain!',
      note: 'A dropped ski-lift ticket.' },
    { id: 'comp1', cars: ['sleeping'], test: function (t) { return t.comp === 1; },
      search: 'A trail of sparkly bell glitter on the carpet... It starts at the door of Compartment One!',
      say: 'I heard a door creak. I am sure it was the door of Compartment One.',
      note: 'The glitter trail starts at Compartment One.' },
    { id: 'comp2', cars: ['sleeping'], test: function (t) { return t.comp === 2; },
      search: 'A trail of sparkly bell glitter on the carpet... It starts at the door of Compartment Two!',
      say: 'I heard a door creak. I am sure it was the door of Compartment Two.',
      note: 'The glitter trail starts at Compartment Two.' },
    { id: 'comp3', cars: ['sleeping'], test: function (t) { return t.comp === 3; },
      search: 'A trail of sparkly bell glitter on the carpet... It starts at the door of Compartment Three!',
      say: 'I heard a door creak. I am sure it was the door of Compartment Three.',
      note: 'The glitter trail starts at Compartment Three.' }
  ];

  // broader clues (they rule out only one or two people)
  TEMPLATES.push(
    { id: 'noGlasses', cars: ['observation', 'lounge'], test: function (t) { return t.glasses === 0; },
      search: 'The sleepwalker pressed their nose against the window here. One nose mark... and no marks from glasses at all.',
      say: 'I saw its face in the moonlight for a second. Nothing on its nose. No glasses at all.',
      note: 'A nose mark on the window, but no glasses marks.' },
    { id: 'noLongHair', cars: ['sleeping', 'lounge'], test: function (t) { return t.hair !== 'long'; },
      search: 'The sleepwalker brushed past the sticky Christmas garland here... and not one long hair got stuck in it.',
      say: 'Its hair did not swing or flap at all when it walked. No long hair, I think.',
      note: 'No long hair stuck in the sticky garland.' },
    { id: 'notDark', cars: ['dining', 'luggage'], test: function (t) { return t.col !== 'dark'; },
      search: 'A hair on the white napkin. Whatever colour it is... it is certainly NOT black.',
      say: 'The lamp lit up its hair for a moment. Not black. I am sure it was not black.',
      note: 'A hair on the napkin: not black.' },
    { id: 'notLight', cars: ['observation', 'kitchen'], test: function (t) { return t.col !== 'light'; },
      search: 'A hair floating in the teacup. Dark-ish... certainly not golden or fair.',
      say: 'Its hair looked dark in the moonlight. Not golden, not fair at all.',
      note: 'A hair in the teacup: not golden or fair.' },
    { id: 'notShort', cars: ['lounge', 'sleeping'], test: function (t) { return t.hair !== 'short'; },
      search: 'A hair on the pillow by the window, long enough to curl around your finger. Not a short one.',
      say: 'Its hair moved when it walked. It was not very short, I am sure of that.',
      note: 'A hair long enough to curl round a finger.' },
    { id: 'notComp1', cars: ['sleeping'], test: function (t) { return t.comp !== 1; },
      search: 'The door of Compartment One has a little bell-shaped sticker over the crack... and it is not broken. Nobody came out of Compartment One!',
      say: 'I was awake by Compartment One all night, and that door never opened. Not once!',
      note: 'Nobody came out of Compartment One.' },
    { id: 'notComp2', cars: ['sleeping'], test: function (t) { return t.comp !== 2; },
      search: 'The door of Compartment Two has a little bell-shaped sticker over the crack... and it is not broken. Nobody came out of Compartment Two!',
      say: 'I could hear snoring from Compartment Two all night, and its door never opened.',
      note: 'Nobody came out of Compartment Two.' },
    { id: 'notComp3', cars: ['sleeping'], test: function (t) { return t.comp !== 3; },
      search: 'The door of Compartment Three has a little bell-shaped sticker over the crack... and it is not broken. Nobody came out of Compartment Three!',
      say: 'I peeked at Compartment Three in the night. Its door stayed shut the whole time.',
      note: 'Nobody came out of Compartment Three.' }
  );

  // dessert and pyjama clues depend on the dinner choices
  for (var d = 0; d < DESSERTS.length; d++) {
    (function (ds) {
      TEMPLATES.push({ id: 'dessert-' + ds.id, cars: ['dining', 'kitchen', 'lounge'], dinner: 'dessert', value: ds.id,
        test: function (t, ch) { return ch.dessert === ds.id; },
        search: 'Look... ' + ds.clue + '! Someone had a midnight nibble of the same pudding they chose at dinner.',
        say: 'When the sleepwalker passed by, there was a sweet smell of ' + ds.smell + '.',
        note: ds.name + ' at midnight.' });
    })(DESSERTS[d]);
  }
  for (var q = 0; q < PYJAMAS.length; q++) {
    (function (pj) {
      TEMPLATES.push({ id: 'pyjama-' + pj.id, cars: ['sleeping', 'luggage', 'locomotive'], dinner: 'pyjama', value: pj.id,
        test: function (t, ch) { return ch.pyjama === pj.id; },
        search: 'Caught on a little nail: ' + pj.thread + ', from a pair of pyjamas!',
        say: 'I only saw its pyjamas for a second... ' + pj.name.toLowerCase() + ', I am almost sure.',
        note: pj.name + ': a thread on a nail.' });
    })(PYJAMAS[q]);
  }

  // Very strong clues: point to one person only. Used only to warn the family if they cleared the sleepwalker.
  var UNIQUE = {
    papi: { search: 'A pair of swimming goggles, still a little wet, tangled in the curtain.', note: 'Wet swimming goggles.' },
    mami: { search: 'A little pile of garden soil, as if someone tried to plant something here.', note: 'Garden soil, as if planting.' },
    adelyn: { search: 'A coloured pencil and a tiny drawing of a bell!', note: 'A coloured pencil and a drawing of a bell.' },
    ewan: { search: 'Tiny footprints of a toy dinosaur in the flour. Stomp, stomp!', note: 'Toy dinosaur footprints.' },
    ander: { search: 'A line of water drops... like from a little water pistol. Squirt!', note: 'Water drops, like from a water pistol.' },
    maria: { search: 'A tiny bottle of eye drops, the kind an eye scientist would carry.', note: 'A bottle of eye drops.' },
    santi: { search: 'A smear of engine oil and a little motorbike key ring.', note: 'Engine oil and a motorbike key ring.' }
  };

  // ---------- the carriages and the things you can look at ----------

  var CARS = ['locomotive', 'luggage', 'kitchen', 'dining', 'lounge', 'sleeping', 'observation'];
  var CAR_NAMES = { locomotive: 'the Locomotive', luggage: 'the Luggage Van', kitchen: 'the Kitchen', dining: 'the Dining Car',
    lounge: 'the Lounge', sleeping: 'the Sleeping Car', observation: 'the Observation Car' };

  // ---------- random numbers (seeded, so a game can be saved and replayed) ----------

  function rng(seed) {
    var s = seed >>> 0;
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      var x = s;
      x = Math.imul(x ^ (x >>> 15), x | 1);
      x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
  }
  function pick(r, list) { return list[Math.floor(r() * list.length)]; }
  function shuffle(r, list) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  // Math.imul polyfill for old browsers
  if (!Math.imul) {
    Math.imul = function (a, b) {
      var ah = (a >>> 16) & 0xffff, al = a & 0xffff, bh = (b >>> 16) & 0xffff, bl = b & 0xffff;
      return ((al * bl) + (((ah * bl + al * bh) << 16) >>> 0) | 0);
    };
  }

  // Who matches a template, given the dinner choices of everyone.
  function setOf(tp, choices) {
    var out = [];
    for (var i = 0; i < IDS.length; i++) {
      var id = IDS[i];
      if (tp.test(T[id], choices[id] || {})) { out.push(id); }
    }
    return out;
  }
  function intersect(a, b) { var o = []; for (var i = 0; i < a.length; i++) { if (b.indexOf(a[i]) >= 0) { o.push(a[i]); } } return o; }

  // ---------- planning a game ----------
  // Picks the sleepwalker and 9 real clues (3 per round) so that, if the family reasons well:
  // after round 1 there are 4-5 possible suspects, after round 2 there are 2-3, after round 3 just 1.

  function plan(seed, choices, forcedCulprit) {
    var r = rng(seed);
    var culprit = forcedCulprit || pick(r, IDS);
    var pool = [];
    for (var i = 0; i < TEMPLATES.length; i++) {
      var tp = TEMPLATES[i];
      var set = setOf(tp, choices);
      if (set.indexOf(culprit) >= 0 && set.length >= 2 && set.length <= 6) { pool.push({ tp: tp, set: set }); }
    }
    // Search (with backtracking) for 9 clues, 3 per round, that follow the targets.
    // A clue that tells nothing new is allowed, but the search prefers clues that narrow things down.
    var targets = [[3, 5], [2, 3], [1, 1]];
    var order = shuffle(r, pool);
    var chosen = [], used = {}, nodes = 0;
    function step(k, cur) {
      if (k === 9) { return true; }
      if (++nodes > 50000) { return false; }
      var round = Math.floor(k / 3), lo = targets[round][0], hi = targets[round][1], last = (k % 3 === 2);
      var narrowing = [], confirming = [];
      for (var c = 0; c < order.length; c++) {
        var o = order[c];
        if (used[o.tp.id] || (o.tp.dinner && used[o.tp.dinner])) { continue; }
        var next = intersect(cur, o.set);
        if (next.length < lo) { continue; }
        if (last && next.length > hi) { continue; }
        if (next.length === cur.length) { confirming.push(o); } else { narrowing.push(o); }
      }
      var tries = narrowing.concat(confirming);
      for (var t = 0; t < tries.length; t++) {
        var o2 = tries[t];
        used[o2.tp.id] = 1; if (o2.tp.dinner) { used[o2.tp.dinner] = 1; }
        chosen.push({ id: o2.tp.id, set: o2.set, round: round });
        if (step(k + 1, intersect(cur, o2.set))) { return true; }
        chosen.pop();
        used[o2.tp.id] = 0; if (o2.tp.dinner) { used[o2.tp.dinner] = 0; }
      }
      return false;
    }
    var best = step(0, IDS.slice()) ? chosen : null;
    var hide = { car: pick(r, CARS), spot: Math.floor(r() * 6) };
    return { seed: seed, culprit: culprit, clues: best, hide: hide, ok: !!best };
  }

  function template(id) { for (var i = 0; i < TEMPLATES.length; i++) { if (TEMPLATES[i].id === id) { return TEMPLATES[i]; } } return null; }

  // The clue that warns the family when they have cleared the real sleepwalker.
  function contradiction(culprit) { return { id: 'unique-' + culprit, set: [culprit], unique: true }; }

  function clueText(clue, form) {
    if (clue.unique) { var u = UNIQUE[clue.id.substr(7)]; return form === 'note' ? u.note : u.search; }
    var tp = template(clue.id);
    return form === 'say' ? tp.say : (form === 'note' ? tp.note : tp.search);
  }
  function clueCars(clue) {
    if (clue.unique) { return ['lounge', 'dining', 'observation']; }
    return template(clue.id).cars;
  }

  return {
    IDS: IDS, TRAITS: T, DESSERTS: DESSERTS, PYJAMAS: PYJAMAS, CARS: CARS, CAR_NAMES: CAR_NAMES,
    plan: plan, rng: rng, shuffle: shuffle, pick: pick, intersect: intersect,
    contradiction: contradiction, clueText: clueText, clueCars: clueCars, template: template,
    TEMPLATES: TEMPLATES, UNIQUE: UNIQUE
  };
})();
if (typeof module !== 'undefined') { module.exports = Pistas; }
