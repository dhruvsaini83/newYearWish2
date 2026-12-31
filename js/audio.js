/**
 * Zero-dependency Web Audio API engine for:
 * - Firework burst & willow crackle sound effects
 * - Soft ambient festive chime / music box loop
 */
(function () {
  let audioCtx = null;
  let masterGain = null;
  let sfxEnabled = false;
  let musicEnabled = false;
  let musicTimer = null;
  let chordStep = 0;

  // Warm major/add9 festive chime notes (Hz)
  const CHORD_SEQUENCE = [
    [523.25, 659.25, 783.99, 1046.5], // Cmaj
    [440.0, 523.25, 659.25, 880.0],   // Am
    [349.23, 440.0, 523.25, 698.46],  // Fmaj
    [392.0, 493.88, 587.33, 783.99],  // Gmaj
  ];

  function ensureContext() {
    if (!audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      audioCtx = new AudioContext();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = 0.85;
      masterGain.connect(audioCtx.destination);
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(function () {});
    }
    return audioCtx;
  }

  function random(min, max) {
    return Math.random() * (max - min) + min;
  }

  function playBurst(type) {
    if (!sfxEnabled) return;
    const ctx = ensureContext();
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;

    // Low boom
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'sine';
    const isGrand = type === 'willow' || type === 'text' || type === 'heart';
    osc.frequency.setValueAtTime(isGrand ? random(105, 140) : random(90, 155), now);
    osc.frequency.exponentialRampToValueAtTime(28, now + (isGrand ? 0.36 : 0.24));
    oscGain.gain.setValueAtTime(isGrand ? 0.16 : 0.11, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + (isGrand ? 0.38 : 0.26));
    osc.connect(oscGain);
    oscGain.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.4);

    // Filtered noise burst / crackle
    const duration = type === 'crackle' ? 0.55 : type === 'willow' ? 0.48 : 0.34;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      let sample = Math.random() * 2 - 1;
      if (type === 'crackle' && Math.random() > 0.08) {
        sample *= 0.2;
      }
      data[i] = sample * Math.exp(-i / (bufferSize * 0.28));
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(type === 'crackle' ? random(1800, 2900) : random(900, 1650), now);
    filter.Q.value = type === 'crackle' ? 1.4 : 0.85;

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(type === 'crackle' ? 0.15 : 0.11, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(masterGain);
    noise.start(now);
  }

  function playChimeNote(freq, startOffset, duration, volume) {
    const ctx = ensureContext();
    if (!ctx || ctx.state !== 'running') return;
    const t = ctx.currentTime + startOffset;

    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);

    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, t);

    const overGain = ctx.createGain();
    overGain.gain.setValueAtTime(0.18, t);

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(volume, t + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);

    osc.connect(gain);
    overtone.connect(overGain);
    overGain.connect(gain);
    gain.connect(masterGain);

    osc.start(t);
    overtone.start(t);
    osc.stop(t + duration + 0.05);
    overtone.stop(t + duration + 0.05);
  }

  function scheduleMusicStep() {
    if (!musicEnabled) return;
    const chord = CHORD_SEQUENCE[chordStep % CHORD_SEQUENCE.length];
    chord.forEach(function (freq, idx) {
      playChimeNote(freq, idx * 0.28, 2.2, idx === 3 ? 0.032 : 0.042);
    });
    chordStep++;
    musicTimer = window.setTimeout(scheduleMusicStep, 2600);
  }

  function playCelebrateFanfare() {
    const ctx = ensureContext();
    if (!ctx || ctx.state !== 'running') return;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach(function (freq, i) {
      playChimeNote(freq, i * 0.11, 1.8, 0.07);
    });
  }

  window.NewYearAudio = {
    unlock: function () {
      ensureContext();
    },
    playBurst: playBurst,
    playCelebrateFanfare: playCelebrateFanfare,
    setSfxEnabled: function (enabled) {
      sfxEnabled = Boolean(enabled);
      if (sfxEnabled) ensureContext();
      return sfxEnabled;
    },
    setMusicEnabled: function (enabled) {
      musicEnabled = Boolean(enabled);
      if (musicTimer) {
        window.clearTimeout(musicTimer);
        musicTimer = null;
      }
      if (musicEnabled) {
        ensureContext();
        scheduleMusicStep();
      }
      return musicEnabled;
    },
    isSfxEnabled: function () {
      return sfxEnabled;
    },
    isMusicEnabled: function () {
      return musicEnabled;
    },
  };
})();
