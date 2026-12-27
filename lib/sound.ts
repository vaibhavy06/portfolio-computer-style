/* WebAudio-generated UI sound design — no audio files.
   Master mute persisted in localStorage; context created on first user gesture. */
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let lastHover = 0;
let lastKey = 0;

export function isMuted(): boolean {
  try { return localStorage.getItem("vu-muted") === "1"; } catch { return false; }
}
export function setMuted(m: boolean) {
  try { localStorage.setItem("vu-muted", m ? "1" : "0"); } catch { /* noop */ }
  if (master && ctx) master.gain.linearRampToValueAtTime(m ? 0 : 0.9, ctx.currentTime + 0.15);
  window.dispatchEvent(new CustomEvent("vu-mute", { detail: m }));
}
function ensure(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    try {
      ctx = new AudioContext();
      master = ctx.createGain();
      master.gain.value = isMuted() ? 0 : 0.9;
      master.connect(ctx.destination);
    } catch { return null; }
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}
function tone(freq: number, dur: number, type: OscillatorType, vol: number, slideTo?: number, delay = 0) {
  const c = ensure(); if (!c || !master || isMuted()) return;
  const t0 = c.currentTime + delay;
  const o = c.createOscillator(); const g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(vol, t0 + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur + 0.05);
}
function noise(dur: number, vol: number, freq: number, delay = 0, q = 0.8) {
  const c = ensure(); if (!c || !master || isMuted()) return;
  const t0 = c.currentTime + delay;
  const len = Math.max(1, Math.floor(c.sampleRate * dur));
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource(); src.buffer = buf;
  const f = c.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = freq; f.Q.value = q;
  const g = c.createGain(); g.gain.value = vol;
  src.connect(f); f.connect(g); g.connect(master); src.start(t0);
}

export const sfx = {
  unlock() { ensure(); },
  click() { tone(1400, 0.05, "triangle", 0.06, 700); noise(0.03, 0.05, 3200); },
  pop() { tone(520, 0.11, "sine", 0.11, 980); },
  hover() {
    const now = performance.now(); if (now - lastHover < 90) return; lastHover = now;
    tone(2100, 0.03, "sine", 0.018, 2400);
  },
  open() { noise(0.22, 0.05, 900, 0, 0.6); tone(440, 0.18, "sine", 0.07, 880, 0.03); },
  close() { noise(0.18, 0.045, 700, 0, 0.6); tone(760, 0.15, "sine", 0.06, 340); },
  menu() { tone(1100, 0.04, "triangle", 0.045, 1500); },
  key() {
    const now = performance.now(); if (now - lastKey < 35) return; lastKey = now;
    noise(0.025, 0.06, 2400 + Math.random() * 900, 0, 1.4); tone(900 + Math.random() * 300, 0.03, "square", 0.012);
  },
  clunk() { tone(150, 0.16, "sine", 0.22, 60); noise(0.09, 0.16, 480, 0, 1); tone(90, 0.2, "triangle", 0.18, 45, 0.05); },
  cartSlide() { noise(0.35, 0.07, 1400, 0, 0.7); },
  staticBurst(dur = 0.7) { noise(dur, 0.12, 2600, 0, 0.35); noise(dur, 0.08, 900, 0.02, 0.4); },
  whoosh() { noise(0.85, 0.1, 600, 0, 0.5); noise(0.85, 0.06, 1600, 0.1, 0.5); },
  chime() { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 0.55, "sine", 0.07, undefined, i * 0.11)); },
  blip() { tone(880, 0.09, "square", 0.05, 1320); tone(1320, 0.12, "square", 0.045, 1760, 0.09); },
  trash() { noise(0.3, 0.1, 700, 0, 0.7); tone(300, 0.2, "triangle", 0.07, 120, 0.05); },
};
