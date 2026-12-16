// Tiny WebAudio synth: no audio files, every sound is made here.
let ctx = null;
let muted = false;

function ensureContext() {
if (!ctx) {
const AC = window.AudioContext || window.webkitAudioContext;
if (!AC) return null;
ctx = new AC();
}
if (ctx.state === 'suspended') ctx.resume();
return ctx;
}

function tone(freq, start, dur, type, gainPeak) {
const ac = ensureContext();
if (!ac || muted) return;
const osc = ac.createOscillator();
const gain = ac.createGain();
osc.type = type;
osc.frequency.value = freq;
const t0 = ac.currentTime + start;
gain.gain.setValueAtTime(0.0001, t0);
gain.gain.exponentialRampToValueAtTime(gainPeak, t0 + 0.015);
gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
osc.connect(gain).connect(ac.destination);
osc.start(t0);
osc.stop(t0 + dur + 0.05);
}

export function playFound(combo) {
const base = 660 + Math.min(combo, 8) * 45;
tone(base, 0, 0.22, 'sine', 0.16);
tone(base * 1.5, 0.07, 0.3, 'sine', 0.14);
tone(base * 2, 0.14, 0.36, 'triangle', 0.08);
}

export function playWrong() {
tone(196, 0, 0.18, 'triangle', 0.1);
tone(147, 0.09, 0.24, 'triangle', 0.09);
}

export function playHint() {
tone(880, 0, 0.16, 'sine', 0.08);
tone(1174, 0.12, 0.22, 'sine', 0.08);
}

export function playWin() {
[523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.11, 0.42, 'triangle', 0.13));
}

export function toggleMute() {
muted = !muted;
return muted;
}
export function isMuted() {
return muted;
}
