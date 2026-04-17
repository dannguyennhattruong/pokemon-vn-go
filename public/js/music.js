// Background music - procedural lo-fi ambient using Web Audio API
class BGMusic {
  constructor() {
    this.ctx = null;
    this.playing = false;
    this.gainNode = null;
    this.volume = 0.12;
    this.nodes = [];
  }

  start() {
    if (this.playing) return;
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.gainNode = this.ctx.createGain();
      this.gainNode.gain.value = this.volume;
      this.gainNode.connect(this.ctx.destination);

      this.playing = true;
      this.playLoop();
    } catch (e) { console.log('Music failed:', e); }
  }

  playLoop() {
    if (!this.playing) return;

    // Ambient pad chord
    const chords = [
      [261, 329, 392],  // C major
      [293, 349, 440],  // D minor-ish
      [261, 311, 392],  // C minor
      [220, 277, 329],  // A minor
      [246, 311, 370],  // B dim-ish
      [261, 329, 392],  // C major
    ];

    const chord = chords[Math.floor(Math.random() * chords.length)];
    const duration = 4 + Math.random() * 3;

    chord.forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = 'sine';
      osc.frequency.value = freq * (0.5 + Math.random() * 0.01); // slight detune
      filter.type = 'lowpass';
      filter.frequency.value = 800 + Math.random() * 400;

      gain.gain.setValueAtTime(0, this.ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.04, this.ctx.currentTime + 1);
      gain.gain.linearRampToValueAtTime(0.03, this.ctx.currentTime + duration - 1.5);
      gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + duration);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.gainNode);

      osc.start(this.ctx.currentTime + i * 0.1);
      osc.stop(this.ctx.currentTime + duration);
    });

    // Soft high note melody
    setTimeout(() => {
      if (!this.playing) return;
      const melodyNotes = [523, 587, 659, 784, 659, 523, 440, 523];
      const note = melodyNotes[Math.floor(Math.random() * melodyNotes.length)];

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = note;
      gain.gain.setValueAtTime(0, this.ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.02, this.ctx.currentTime + 0.3);
      gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 2);
      osc.connect(gain);
      gain.connect(this.gainNode);
      osc.start();
      osc.stop(this.ctx.currentTime + 2);
    }, 1500 + Math.random() * 2000);

    // Schedule next chord
    setTimeout(() => this.playLoop(), duration * 1000 - 500);
  }

  stop() {
    this.playing = false;
    if (this.gainNode) {
      this.gainNode.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 1);
    }
  }

  toggle() {
    if (this.playing) this.stop();
    else this.start();
    return this.playing;
  }
}

const bgMusic = new BGMusic();
