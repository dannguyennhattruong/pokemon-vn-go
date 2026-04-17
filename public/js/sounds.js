// Sound effects using Web Audio API (no external files needed)
class SoundFX {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.volume = 0.3;
  }

  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
  }

  play(type) {
    if (!this.enabled) return;
    try {
      this.init();
      switch (type) {
        case 'click': this._beep(800, 0.05, 'sine'); break;
        case 'catch': this._melody([523, 659, 784, 1047], 0.12, 'sine'); break;
        case 'escape': this._beep(200, 0.2, 'sawtooth'); break;
        case 'battle_hit': this._noise(0.08); break;
        case 'battle_win': this._melody([523, 659, 784, 1047, 1319], 0.15, 'sine'); break;
        case 'battle_lose': this._melody([400, 350, 300, 250], 0.2, 'sine'); break;
        case 'evolve': this._evolveSound(); break;
        case 'level_up': this._melody([440, 554, 659, 880], 0.1, 'triangle'); break;
        case 'badge': this._melody([523, 784, 1047, 1319, 1568], 0.12, 'sine'); break;
        case 'buy': this._beep(1200, 0.06, 'sine'); break;
        case 'toast': this._beep(600, 0.04, 'sine'); break;
        case 'egg_hatch': this._melody([400, 500, 600, 800, 1000], 0.1, 'triangle'); break;
        case 'pokeball_throw': this._swoosh(); break;
        case 'pokeball_shake': this._beep(300, 0.1, 'triangle'); break;
        case 'menu_open': this._beep(500, 0.04, 'sine'); break;
        case 'menu_close': this._beep(400, 0.04, 'sine'); break;
      }
    } catch (e) {}
  }

  _beep(freq, dur, type) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + dur);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + dur);
  }

  _melody(freqs, noteDur, type) {
    freqs.forEach((f, i) => {
      setTimeout(() => this._beep(f, noteDur, type), i * noteDur * 800);
    });
  }

  _noise(dur) {
    const bufferSize = this.ctx.sampleRate * dur;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    const source = this.ctx.createBufferSource();
    const gain = this.ctx.createGain();
    source.buffer = buffer;
    gain.gain.setValueAtTime(this.volume * 0.5, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + dur);
    source.connect(gain).connect(this.ctx.destination);
    source.start();
  }

  _swoosh() {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(300, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1200, this.ctx.currentTime + 0.15);
    gain.gain.setValueAtTime(this.volume * 0.4, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.2);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.2);
  }

  _evolveSound() {
    const freqs = [300, 400, 500, 600, 700, 800, 1000, 1200, 1400, 1600];
    freqs.forEach((f, i) => {
      setTimeout(() => this._beep(f, 0.15, 'sine'), i * 120);
    });
  }
}

const sfx = new SoundFX();
