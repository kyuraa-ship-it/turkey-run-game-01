// Turkey Run — all sound is synthesized with WebAudio. No audio files.
// One job: bleeps, squawks and a little autumn tune, plus mute.

var AudioFX = (function () {
  var ctx = null;
  var master = null;
  var musicTimer = null;
  var muted = false;
  var musicOn = false;

  // A tiny autumn melody: A minor pentatonic, bouncy and warm.
  var MELODY = [220, 261.6, 329.6, 392, 440, 392, 329.6, 261.6,
                220, 261.6, 329.6, 440, 523.3, 440, 329.6, 261.6];
  var BASS = [110, 110, 130.8, 164.8, 110, 130.8, 164.8, 196];

  function ensure() {
    if (ctx) return true;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.35;
      master.connect(ctx.destination);
    } catch (e) {
      return false;
    }
    return true;
  }

  // Unlock audio on the first user gesture.
  function unlock() {
    if (ensure() && ctx.state === 'suspended') ctx.resume();
  }

  function tone(freq, dur, type, vol, when, slideTo) {
    if (!ensure() || muted) return;
    var t0 = ctx.currentTime + (when || 0);
    var o = ctx.createOscillator();
    var g = ctx.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.2, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g);
    g.connect(master);
    o.start(t0);
    o.stop(t0 + dur + 0.05);
  }

  function noise(dur, vol, when, lowpass) {
    if (!ensure() || muted) return;
    var t0 = ctx.currentTime + (when || 0);
    var len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    var buf = ctx.createBuffer(1, len, ctx.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var src = ctx.createBufferSource();
    src.buffer = buf;
    var g = ctx.createGain();
    g.gain.value = vol || 0.2;
    var f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = lowpass || 1200;
    src.connect(f);
    f.connect(g);
    g.connect(master);
    src.start(t0);
  }

  var sfx = {
    unlock: unlock,
    jump: function () { tone(300, 0.18, 'square', 0.12, 0, 620); },
    doubleJump: function () { tone(420, 0.16, 'square', 0.12, 0, 840); },
    land: function () { noise(0.08, 0.1, 0, 500); },
    corn: function () { tone(880, 0.09, 'sine', 0.18); tone(1318, 0.12, 'sine', 0.14, 0.07); },
    golden: function () {
      tone(660, 0.1, 'sine', 0.18); tone(880, 0.1, 'sine', 0.18, 0.08);
      tone(1108, 0.16, 'sine', 0.18, 0.16);
    },
    dash: function () { noise(0.22, 0.14, 0, 2400); },
    hide: function () { tone(520, 0.12, 'triangle', 0.12, 0, 260); },
    hit: function () {
      noise(0.18, 0.25, 0, 700);
      tone(180, 0.25, 'sawtooth', 0.16, 0, 70);
    },
    squawk: function () {
      tone(700, 0.09, 'sawtooth', 0.14, 0, 420);
      tone(640, 0.09, 'sawtooth', 0.14, 0.1, 380);
    },
    stage: function () {
      tone(523, 0.1, 'sine', 0.16); tone(659, 0.1, 'sine', 0.16, 0.09);
      tone(784, 0.18, 'sine', 0.16, 0.18);
    },
    caught: function () {
      tone(392, 0.22, 'sawtooth', 0.16, 0, 370);
      tone(311, 0.22, 'sawtooth', 0.16, 0.2, 294);
      tone(233, 0.5, 'sawtooth', 0.18, 0.4, 180);
    },
    escaped: function () {
      var notes = [523, 659, 784, 1046, 784, 1046];
      for (var i = 0; i < notes.length; i++) tone(notes[i], 0.22, 'triangle', 0.18, i * 0.13);
    },
    click: function () { tone(600, 0.06, 'sine', 0.12); },
  };

  function startMusic() {
    if (musicOn || !ensure()) return;
    musicOn = true;
    var step = 0;
    var beat = 0.24; // ~125 bpm eighth notes
    musicTimer = setInterval(function () {
      if (muted || !ctx) return;
      var m = MELODY[step % MELODY.length];
      var b = BASS[Math.floor(step / 2) % BASS.length];
      tone(m, beat * 0.9, 'triangle', 0.07);
      if (step % 2 === 0) tone(b, beat * 1.8, 'sine', 0.09);
      step++;
    }, beat * 1000);
  }

  function stopMusic() {
    musicOn = false;
    if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
  }

  function toggleMute() {
    muted = !muted;
    if (master) master.gain.value = muted ? 0 : 0.35;
    return muted;
  }

  return {
    sfx: sfx,
    startMusic: startMusic,
    stopMusic: stopMusic,
    toggleMute: toggleMute,
    isMuted: function () { return muted; },
  };
})();
