// 零外部音檔的 Web Audio 合成水底音效器
// 落水啵啵聲、吃食五聲音階微音、敲玻璃共振、河豚膨脹聲

export class TankAudio {
  constructor() {
    this.enabled = false;
    this.ctx = null;
    this._lastPlop = 0;
    this._lastEat = 0;
  }

  toggle() {
    this.enabled = !this.enabled;
    if (this.enabled) {
      this._ensureCtx();
      this.playEat('pellet');
    }
    return this.enabled;
  }

  _ensureCtx() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  // Minnaert 氣泡物理模型：氣泡共振頻率 f0 = 3.26 / r 隨上升張力指數上滑＋微弱濺水瞬態
  playPlop() {
    if (!this.enabled) return;
    const now = performance.now();
    if (now - this._lastPlop < 70) return;
    this._lastPlop = now;

    this._ensureCtx();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const radiusM = 0.0042 + Math.random() * 0.0048; // 4.2mm ~ 9.0mm 氣泡半徑
    const f0 = Math.max(310, Math.min(820, 3.26 / radiusM));
    const dur = 0.062 + Math.random() * 0.025;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(f0, t);
    osc.frequency.exponentialRampToValueAtTime(f0 * (1.85 + Math.random() * 0.45), t + dur * 0.88);

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.068, t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0008, t + dur);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.015);

    // 極短濺水高通瞬態
    const nLen = Math.max(64, Math.floor(this.ctx.sampleRate * 0.022));
    const buf = this.ctx.createBuffer(1, nLen, this.ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < nLen; i++) {
      ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / nLen, 2.5);
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 2400;
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.022, t);
    noise.connect(hp);
    hp.connect(ng);
    ng.connect(this.ctx.destination);
    noise.start(t);
  }

  playEat(foodType = 'pellet') {
    if (!this.enabled) return;
    const now = performance.now();
    if (now - this._lastEat < 85) return;
    this._lastEat = now;

    this._ensureCtx();
    if (!this.ctx) return;

    const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
    const freq = scale[Math.floor(Math.random() * scale.length)] * (foodType === 'shrimp' ? 1.25 : 1.0);
    const t = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.15, t + 0.09);

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.075, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.17);
  }

  // 厚玻璃阻尼模態合成（4 個非整數共振模態＋指節敲擊瞬態）
  playTap() {
    if (!this.enabled) return;
    this._ensureCtx();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const base = 245 + Math.random() * 28;
    const modes = [
      { ratio: 1.0, amp: 0.085, dur: 0.22 },
      { ratio: 2.32, amp: 0.048, dur: 0.14 },
      { ratio: 3.89, amp: 0.026, dur: 0.09 },
      { ratio: 5.71, amp: 0.014, dur: 0.055 },
    ];
    for (const m of modes) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(base * m.ratio, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(m.amp, t + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + m.dur);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + m.dur + 0.015);
    }

    const nLen = Math.max(48, Math.floor(this.ctx.sampleRate * 0.012));
    const buf = this.ctx.createBuffer(1, nLen, this.ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < nLen; i++) {
      ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / nLen, 3.0);
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1850;
    bp.Q.value = 2.0;
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.055, t);
    noise.connect(bp);
    bp.connect(ng);
    ng.connect(this.ctx.destination);
    noise.start(t);
  }

  playPuff() {
    if (!this.enabled) return;
    this._ensureCtx();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(160, t);
    osc.frequency.exponentialRampToValueAtTime(420, t + 0.18);

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.055, t + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.23);
  }

  playMutate() {
    if (!this.enabled) return;
    this._ensureCtx();
    if (!this.ctx) return;

    const notes = [523.25, 659.25, 783.99, 1046.5];
    const t0 = this.ctx.currentTime;
    notes.forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const t = t0 + i * 0.055;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.08, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.25);
    });
  }

  playBirth() {
    if (!this.enabled) return;
    this._ensureCtx();
    if (!this.ctx) return;

    const chord = [659.25, 880.0, 1174.66, 1318.5];
    const t0 = this.ctx.currentTime;
    chord.forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const t = t0 + i * 0.07;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.07, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.36);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.38);
    });
  }
}
