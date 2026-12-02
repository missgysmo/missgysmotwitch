// Génère la bibliothèque de sons du dashboard (public/sound-library/*.wav) par synthèse :
// aucun fichier téléchargé, donc aucun problème de droits. Relancer : node scripts/generate-sounds.js
const fs = require('fs');
const path = require('path');

const SR = 44100;
const OUT = path.join(__dirname, '..', 'public', 'sound-library');
const TAU = Math.PI * 2;

// ---------- Outils ----------
function buffer(seconds) { return new Float32Array(Math.ceil(seconds * SR)); }
const noise = () => Math.random() * 2 - 1;
const coef = (fc) => 1 - Math.exp(-TAU * fc / SR);

// Filtres à un pôle (état gardé par l'objet renvoyé)
function lowpass() { let y = 0; return (x, fc) => (y += coef(fc) * (x - y)); }
function highpass() { const lp = lowpass(); return (x, fc) => x - lp(x, fc); }
function bandpass() { const hp = highpass(); const lp = lowpass(); return (x, lo, hi) => lp(hp(x, lo), hi); }

function add(buf, start, seconds, fn) {
  const s0 = Math.floor(start * SR);
  const n = Math.floor(seconds * SR);
  for (let i = 0; i < n && s0 + i < buf.length; i++) buf[s0 + i] += fn(i / SR, i);
}

// Oscillateurs à phase continue (fréquence variable)
function osc(shape = 'sine') {
  let ph = 0;
  return (f) => {
    ph += f / SR; ph -= Math.floor(ph);
    if (shape === 'sine') return Math.sin(TAU * ph);
    if (shape === 'saw') return 2 * ph - 1;
    if (shape === 'square') return ph < 0.5 ? 1 : -1;
    if (shape === 'tri') return 1 - 4 * Math.abs(ph - 0.5);
    return 0;
  };
}

function writeWav(name, buf) {
  let peak = 0;
  for (const v of buf) peak = Math.max(peak, Math.abs(v));
  const gain = peak > 0 ? 0.89 / peak : 1;
  // petits fondus pour éviter les clics au début/à la fin
  const fade = Math.floor(0.004 * SR);
  const data = Buffer.alloc(buf.length * 2);
  for (let i = 0; i < buf.length; i++) {
    let v = buf[i] * gain;
    if (i < fade) v *= i / fade;
    if (i > buf.length - fade) v *= (buf.length - i) / fade;
    data.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(v * 32767))), i * 2);
  }
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + data.length, 4); h.write('WAVE', 8);
  h.write('fmt ', 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
  h.writeUInt32LE(SR, 24); h.writeUInt32LE(SR * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34);
  h.write('data', 36); h.writeUInt32LE(data.length, 40);
  fs.writeFileSync(path.join(OUT, `${name}.wav`), Buffer.concat([h, data]));
}

// ---------- Sons ----------
const SOUNDS = {
  // Coup de fouet : sifflement qui monte, puis claquement sec
  fouet() {
    const b = buffer(0.7);
    const bp = bandpass();
    add(b, 0, 0.2, (t) => { const k = t / 0.2; return bp(noise(), 300 + 2500 * k, 900 + 5000 * k) * 0.5 * k * k; });
    const hp = highpass(); const lp = lowpass(); const thump = osc('sine');
    add(b, 0.2, 0.5, (t) => {
      const crack = t < 0.0015 ? noise() : hp(noise(), 1800) * Math.exp(-t / 0.011);
      const body = thump(140 - 60 * t) * Math.exp(-t / 0.025) * 0.35;
      const tail = lp(noise(), 1200) * Math.exp(-t / 0.09) * 0.25;
      return crack * 1.2 + body + tail;
    });
    return b;
  },

  // Ba-dum-tss
  badumtss() {
    const b = buffer(1.4);
    const tom = (start, base) => { const o = osc('sine'); add(b, start, 0.35, (t) => o(base + 120 * Math.exp(-t * 25)) * Math.exp(-t / 0.13)); };
    tom(0, 140); tom(0.2, 100);
    const kick = osc('sine');
    add(b, 0.42, 0.3, (t) => kick(50 + 100 * Math.exp(-t * 35)) * Math.exp(-t / 0.1) * 0.9);
    const hp = highpass(); const hp2 = highpass();
    add(b, 0.42, 0.95, (t) => hp2(hp(noise(), 5000), 7000) * Math.exp(-t / 0.3) * 1.6 * Math.min(1, t / 0.002));
    return b;
  },

  // Klaxon de stade (corne de brume)
  klaxon() {
    const b = buffer(1.75);
    const blasts = [[0, 0.17], [0.24, 0.17], [0.48, 1.2]];
    for (const [start, len] of blasts) {
      const oscs = [466, 554, 698].map(() => osc('saw'));
      const lp = lowpass();
      add(b, start, len, (t) => {
        const env = Math.min(1, t / 0.01) * Math.min(1, (len - t) / 0.03);
        const v = oscs.reduce((s, o, i) => s + o([466, 554, 698][i] * (1 + 0.004 * Math.sin(TAU * 7 * t))), 0) / 3;
        return Math.tanh(lp(v, 2600) * 3) * env;
      });
    }
    return b;
  },

  // Boing de ressort
  boing() {
    const b = buffer(1);
    const o = osc('sine'); const o3 = osc('sine');
    add(b, 0, 1, (t) => {
      const f = 170 + 180 * t + 70 * Math.sin(TAU * 13 * t) * Math.exp(-2.2 * t);
      return (o(f) + 0.3 * o3(f * 3)) * Math.exp(-t / 0.35) * Math.min(1, t / 0.005);
    });
    return b;
  },

  // Trombone triste (wah wah wah waaah)
  fail() {
    const b = buffer(2.9);
    const notes = [[233.08, 0, 0.42], [220, 0.48, 0.42], [207.65, 0.96, 0.42], [196, 1.44, 1.35]];
    for (const [f0, start, len] of notes) {
      const o = osc('saw'); const lp = lowpass();
      add(b, start, len, (t) => {
        const env = Math.min(1, t / 0.05) * Math.min(1, (len - t) / 0.12);
        const vib = len > 1 ? 1 + 0.025 * Math.sin(TAU * 5.5 * t) * Math.min(1, t / 0.3) : 1;
        return lp(o(f0 * vib), 250 + 1600 * env * (0.6 + 0.4 * Math.sin(Math.PI * Math.min(1, t / 0.25)))) * env;
      });
    }
    return b;
  },

  // Ta-daaa !
  tada() {
    const b = buffer(1.8);
    const chord = [523.25, 659.25, 783.99, 1046.5];
    const play = (start, len) => {
      const oscs = chord.map(() => osc('saw')); const lp = lowpass();
      add(b, start, len, (t) => {
        const env = Math.min(1, t / 0.015) * Math.min(1, (len - t) / 0.25);
        const vib = 1 + 0.006 * Math.sin(TAU * 6 * t) * Math.min(1, t / 0.2);
        return lp(oscs.reduce((s, o, i) => s + o(chord[i] * vib), 0) / 4, 3500) * env;
      });
    };
    play(0, 0.13); play(0.17, 1.55);
    return b;
  },

  // Ding de cloche
  ding() {
    const b = buffer(2);
    const partials = [[1318.5, 1, 1.3], [1318.5 * 2.76, 0.35, 0.45], [1318.5 * 5.4, 0.15, 0.2]];
    for (const [f, a, d] of partials) { const o = osc('sine'); add(b, 0, 2, (t) => o(f) * a * Math.exp(-t / d) * Math.min(1, t / 0.002)); }
    return b;
  },

  // Pop (bulle)
  pop() {
    const b = buffer(0.2);
    const o = osc('sine');
    add(b, 0, 0.2, (t) => o(250 + 1100 * Math.exp(-t * 40)) * Math.exp(-t / 0.035) + (t < 0.002 ? noise() * 0.3 : 0));
    return b;
  },

  // Pew pew (laser)
  pew() {
    const b = buffer(0.6);
    for (const start of [0, 0.26]) {
      const o = osc('square'); const lp = lowpass();
      add(b, start, 0.24, (t) => lp(o(150 + 1700 * Math.exp(-t * 13)), 4000) * Math.exp(-t / 0.12) * 0.7);
    }
    return b;
  },

  // Pièce de jeu vidéo
  piece() {
    const b = buffer(0.6);
    const o = osc('square'); const lp = lowpass();
    add(b, 0, 0.6, (t) => lp(o(t < 0.08 ? 987.77 : 1318.5), 6000) * (t < 0.08 ? 1 : Math.exp(-(t - 0.08) / 0.15)) * 0.5);
    return b;
  },

  // Roulement de tambour + cymbale
  roulement() {
    const b = buffer(3);
    const hits = Math.floor(1.9 * 28);
    for (let i = 0; i < hits; i++) {
      const start = i / 28 + (Math.random() - 0.5) * 0.004;
      const amp = 0.25 + 0.75 * (i / hits) ** 1.5;
      const bp = bandpass(); const o = osc('tri');
      add(b, start, 0.06, (t) => (bp(noise(), 1500, 6000) * 1.3 + o(190) * 0.4) * Math.exp(-t / 0.022) * amp);
    }
    const kick = osc('sine');
    add(b, 1.95, 0.35, (t) => kick(48 + 90 * Math.exp(-t * 30)) * Math.exp(-t / 0.12));
    const hp = highpass(); const hp2 = highpass();
    add(b, 1.95, 1.05, (t) => hp2(hp(noise(), 3500), 5000) * Math.exp(-t / 0.4) * 1.8);
    return b;
  },

  // Applaudissements
  applaudir() {
    const b = buffer(3.2);
    for (let i = 0; i < 700; i++) {
      const start = Math.random() * 3;
      const density = Math.min(1, start / 0.25) * Math.min(1, (3 - start) / 0.9);
      if (Math.random() > density) continue;
      const bp = bandpass(); const amp = 0.3 + Math.random() * 0.7; const lo = 700 + Math.random() * 800;
      add(b, start, 0.05, (t) => bp(noise(), lo, lo * 3.5) * Math.exp(-t / 0.012) * amp);
    }
    return b;
  },

  // Criquets (silence gênant)
  criquet() {
    const b = buffer(3.4);
    const cricket = (f, offset, period) => {
      for (let c = offset; c < 3.2; c += period) {
        for (let p = 0; p < 4; p++) {
          const o = osc('sine');
          add(b, c + p * 0.028, 0.018, (t) => o(f) * Math.sin(Math.PI * t / 0.018) * 0.6);
        }
      }
    };
    cricket(4600, 0.1, 0.62); cricket(4300, 0.4, 0.75);
    return b;
  },
};

fs.mkdirSync(OUT, { recursive: true });
for (const [name, make] of Object.entries(SOUNDS)) {
  writeWav(name, make());
  console.log('✔', name);
}
