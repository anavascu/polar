// Soft background music, made in the browser (an original little waltz, like a music box).
// Very quiet, and quieter still while Mr. Whistle is speaking.
var Musica = (function () {
  var Ctx = window.AudioContext || window.webkitAudioContext;
  var ac = null, master = null, timer = null, on = false;
  var VOLUME = 0.06, DUCKED = 0.022;
  var BEAT = 0.72;              // seconds per beat (3 beats a bar)
  // melody: one note per beat (0 = rest), 16 bars
  var MEL = [64, 67, 72, 71, 69, 64, 65, 69, 72, 74, 71, 0,
    72, 71, 72, 67, 64, 67, 69, 72, 77, 76, 74, 0,
    69, 72, 76, 77, 76, 72, 67, 72, 76, 74, 0, 71,
    72, 69, 65, 67, 71, 74, 72, 67, 64, 60, 0, 0];
  // chords, one per bar: root (bass) and the three notes of the chord
  var CH = [[48, 60, 64, 67], [45, 57, 60, 64], [41, 57, 60, 65], [43, 55, 59, 62],
    [48, 60, 64, 67], [40, 55, 59, 64], [41, 57, 60, 65], [43, 55, 59, 62],
    [45, 57, 60, 64], [41, 57, 60, 65], [48, 60, 64, 67], [43, 55, 59, 62],
    [41, 57, 60, 65], [43, 55, 59, 62], [48, 60, 64, 67], [48, 60, 64, 67]];
  var step = 0, nextTime = 0;

  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  // a soft bell note (like a music box)
  function bell(m, t, vol, len) {
    var o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain(), g2 = ac.createGain();
    o.type = 'sine'; o.frequency.value = hz(m);
    o2.type = 'sine'; o2.frequency.value = hz(m) * 3;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    g2.gain.value = 0.12;
    o.connect(g); o2.connect(g2); g2.connect(g); g.connect(master);
    o.start(t); o2.start(t); o.stop(t + len + 0.05); o2.stop(t + len + 0.05);
  }
  // a soft, warm long note (for the chords)
  function pad(m, t, vol, len) {
    var o = ac.createOscillator(), g = ac.createGain();
    o.type = 'triangle'; o.frequency.value = hz(m);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.6);
    g.gain.linearRampToValueAtTime(vol * 0.7, t + len - 0.5);
    g.gain.linearRampToValueAtTime(0.0001, t + len);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + len + 0.05);
  }

  function schedule() {
    while (nextTime < ac.currentTime + 0.4) {
      var beat = step % MEL.length, bar = Math.floor(beat / 3);
      if (beat % 3 === 0) {
        var c = CH[bar];
        pad(c[0], nextTime, 0.35, BEAT * 3);
        for (var i = 1; i < 4; i++) { pad(c[i], nextTime, 0.12, BEAT * 3); }
      } else {
        // light chord notes on beats 2 and 3, like a waltz
        bell(CH[bar][1 + (beat % 3)], nextTime, 0.10, 0.9);
      }
      if (MEL[beat]) { bell(MEL[beat], nextTime, 0.32, 1.6); }
      nextTime += BEAT;
      step++;
    }
  }

  function start() {
    if (on || !Ctx) { return; }
    try {
      if (!ac) {
        ac = new Ctx();
        master = ac.createGain();
        master.gain.value = 0;
        master.connect(ac.destination);
      }
      if (ac.resume) { ac.resume(); }
      on = true;
      master.gain.cancelScheduledValues(ac.currentTime);
      master.gain.setValueAtTime(master.gain.value, ac.currentTime);
      master.gain.linearRampToValueAtTime(VOLUME, ac.currentTime + 3);
      nextTime = ac.currentTime + 0.1;
      timer = setInterval(schedule, 120);
    } catch (e) { on = false; }
  }
  function stop() {
    if (!on) { return; }
    on = false;
    clearInterval(timer);
    try { master.gain.cancelScheduledValues(ac.currentTime); master.gain.setValueAtTime(0, ac.currentTime); } catch (e) { }
  }
  function duck(yes) {
    if (!on) { return; }
    try {
      var t = ac.currentTime;
      master.gain.cancelScheduledValues(t);
      master.gain.setValueAtTime(master.gain.value, t);
      master.gain.linearRampToValueAtTime(yes ? DUCKED : VOLUME, t + (yes ? 0.3 : 1.5));
    } catch (e) { }
  }
  return { start: start, stop: stop, duck: duck, isOn: function () { return on; } };
})();
