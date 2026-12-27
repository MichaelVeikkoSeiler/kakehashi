/* Kleine Klänge, alle hier im Gerät erzeugt: gezupfte Saite, Holz, Glocke, Papier, Pinsel, Wassertropfen. Keine Dateien, kein Netz. */
import { useSyncExternalStore } from 'react';
import { holeStand } from './speicher';
export type Effekt = 'richtig' | 'falsch' | 'fertig' | 'strich' | 'stempel' | 'blatt' | 'umdrehen' | 'gong';
export const LAUT = { aus: 0, leise: .35, normal: .8 };
let ctx: AudioContext | null = null, aus: GainNode, hall: DelayNode;
const laut = () => LAUT[holeStand().ein.klaenge] ?? 0;
function bereit(): AudioContext | null {
  try {
    if (!ctx) { ctx = new AudioContext(); const presse = ctx.createDynamicsCompressor(); aus = ctx.createGain(); aus.connect(presse).connect(ctx.destination); hall = ctx.createDelay(1); hall.delayTime.value = .17; const r = ctx.createGain(), w = ctx.createGain(); r.gain.value = .32; w.gain.value = .22; hall.connect(r).connect(hall); hall.connect(w).connect(aus); }
    if (ctx.state !== 'running') void ctx.resume().catch(() => {}); return ctx;
  } catch { return null; }
}
/** Safari gibt Ton erst nach einer Berührung frei. */
globalThis.addEventListener?.('pointerdown', () => { if (laut() || garten) bereit(); }, { passive: true });
const saiten = new Map<number, AudioBuffer>();
/** Gezupfte Saite nach Karplus und Strong, klingt entfernt wie eine Koto. */
function saite(c: AudioContext, hz: number) {
  let b = saiten.get(hz); if (b) return b; const sr = c.sampleRate, n = Math.round(sr / hz), d = (b = c.createBuffer(1, sr * 1.6, sr)).getChannelData(0); let alt = 0;
  for (let i = 0; i < n; i++) d[i] = alt = alt * .45 + (Math.random() * 2 - 1) * .55; for (let i = n; i < d.length; i++) d[i] = .4975 * (d[i - n] + d[Math.max(0, i - n - 1)]);
  for (let i = d.length - 2000; i < d.length; i++) d[i] *= (d.length - i) / 2000; saiten.set(hz, b); return b;
}
function spiele(q: AudioScheduledSourceNode & { connect: AudioNode['connect'] }, t: number, st: number, an: number, ab: number, nass = false, davor?: AudioNode) { const g = ctx!.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, st), t + an); g.gain.exponentialRampToValueAtTime(.0001, t + an + ab); (davor ? (q.connect(davor), davor) : q as AudioNode).connect(g); g.connect(aus); if (nass) g.connect(hall); q.start(t); q.stop(t + an + ab + .05); }
const zupf = (c: AudioContext, hz: number, t: number, st: number) => { const q = c.createBufferSource(); q.buffer = saite(c, hz); spiele(q, t, st, .003, 1.4, true); };
const ton = (c: AudioContext, hz: number, t: number, st: number, ab: number, bis = hz, art: OscillatorType = 'sine') => { const o = c.createOscillator(); o.type = art; o.frequency.setValueAtTime(hz, t); if (bis !== hz) o.frequency.exponentialRampToValueAtTime(bis, t + ab); spiele(o, t, st, .004, ab, true); };
let rausch: AudioBuffer | null = null; const rauschen = (c: AudioContext) => { if (!rausch) { rausch = c.createBuffer(1, c.sampleRate * 3, c.sampleRate); const d = rausch.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } const q = c.createBufferSource(); q.buffer = rausch; q.loop = true; return q; };
const wisch = (c: AudioContext, t: number, st: number, dauer: number, von: number, bis: number) => { const f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = .8; f.frequency.setValueAtTime(von, t); f.frequency.exponentialRampToValueAtTime(bis, t + dauer); spiele(rauschen(c), t, st, dauer * .35, dauer * .65, false, f); };
/** Halbtöne der Miyako-Bushi-Leiter. Jede weitere richtige Antwort in Folge steigt eine Stufe höher. */
const LEITER = [0, 1, 5, 7, 8, 12, 13, 17], hz = (h: number) => 293.66 * 2 ** (h / 12); let folge = 0;
const glocke = (c: AudioContext, t: number, st: number) => [1, 2.76, 5.4].forEach((m, i) => ton(c, 660 * m, t, st / (i * 2 + 1), 2.4 / (i + 1)));
export function effekt(e: Effekt) {
  if (e === 'falsch') folge = 0; const l = laut(), c = l ? bereit() : null; if (!c) return; aus.gain.value = 1; const t = c.currentTime + .01;
  if (e === 'richtig') { const n = Math.min(folge++, LEITER.length - 1); zupf(c, hz(LEITER[n]), t, l * .7); zupf(c, hz(LEITER[n] + 12), t + .07, l * .35); }
  else if (e === 'falsch') { ton(c, 210, t, l * .5, .12, 150, 'triangle'); ton(c, 170, t + .11, l * .4, .14, 120, 'triangle'); }
  else if (e === 'fertig') { folge = 0; [0, 5, 7, 12, 17].forEach((h, i) => zupf(c, hz(h), t + i * .11, l * .55)); glocke(c, t + .6, l * .22); }
  else if (e === 'gong') glocke(c, t, l * .3);
  else if (e === 'strich') wisch(c, t, l * .16, .22, 2600, 900);
  else if (e === 'blatt') wisch(c, t, l * .1, .2, 1400, 4200);
  else if (e === 'umdrehen') { wisch(c, t, l * .14, .12, 1800, 5200); ton(c, 420, t + .1, l * .12, .05, 300, 'triangle'); }
  else if (e === 'stempel') { ton(c, 120, t, l * .8, .16, 60); wisch(c, t, l * .2, .09, 900, 400); }
}
/** Selbst komponierte Bahnsteigmelodie, keiner echten Station nachgemacht. Gibt die Dauer in ms zurück. */
export function bahnsteig(): number {
  const l = laut(), c = l ? bereit() : null; if (!c) return 0; const t = c.currentTime + .02, m: [number, number][] = [[7, 0], [12, .2], [16, .4], [19, .6], [17, .9], [14, 1.1], [16, 1.3], [12, 1.6], [7, 1.8], [12, 2.1]];
  m.forEach(([h, x]) => { ton(c, 2 * hz(h - 2) / 1.5, t + x, l * .22, .9); ton(c, 4 * hz(h - 2) / 1.5, t + x, l * .06, .5); }); return 2900;
}
/** Klingt vor der Stimme, damit sich beide nicht überlagern. */
export const nachKlang = (f: () => void) => { laut() ? setTimeout(f, 320) : f(); };

/* Gartenklang: leiser Wind und Tropfen wie in einem Suikinkutsu, dem klingenden Wassergefäss japanischer Gärten. */
let garten: { stopp: () => void } | null = null; const H = new Set<() => void>(), sagAn = () => H.forEach(h => h());
export function stelleGarten(an: boolean) {
  if (!an) { garten?.stopp(); garten = null; sagAn(); return; } const c = bereit(); if (!c || garten) return; const g = c.createGain(), f = c.createBiquadFilter(), q = rauschen(c), welle = c.createOscillator(), hub = c.createGain(); aus.gain.value = 1;
  f.type = 'lowpass'; f.frequency.value = 520; welle.frequency.value = .07; hub.gain.value = 230; welle.connect(hub).connect(f.frequency); g.gain.setValueAtTime(.0001, c.currentTime); g.gain.linearRampToValueAtTime(.035, c.currentTime + 3); q.connect(f).connect(g).connect(aus); q.start(); welle.start();
  let u = 0; const tropf = () => { if (!document.hidden) { const h = 720 * 2 ** ([0, 1, 5, 7, 8, 12][Math.floor(Math.random() * 6)] / 12), t = c.currentTime + .02; ton(c, h, t, .05 + Math.random() * .04, .9, h * .985); if (Math.random() < .35) ton(c, h * 1.5, t + .16, .03, .7); } u = window.setTimeout(tropf, 900 + Math.random() * 3800); }; u = window.setTimeout(tropf, 700);
  garten = { stopp: () => { clearTimeout(u); g.gain.cancelScheduledValues(c.currentTime); g.gain.setTargetAtTime(0, c.currentTime, .3); setTimeout(() => { q.stop(); welle.stop(); }, 1500); } }; sagAn();
}
globalThis.addEventListener?.('aufnahme', () => { if (garten) stelleGarten(false); });
globalThis.document?.addEventListener('visibilitychange', () => { if (ctx && document.hidden) void ctx.suspend(); else if (ctx && garten) void ctx.resume(); });
export const useGarten = () => useSyncExternalStore(h => { H.add(h); return () => { H.delete(h); }; }, () => !!garten);
/** Pinsel auf Papier: rauscht, solange gezogen wird, schneller gezogen etwas heller und lauter. */
export function pinselKlang() {
  const l = laut(), c = l ? bereit() : null; if (!c) return null; const q = rauschen(c), f = c.createBiquadFilter(), g = c.createGain(); aus.gain.value = 1; f.type = 'bandpass'; f.Q.value = .7; f.frequency.value = 900; g.gain.value = 0; q.connect(f).connect(g).connect(aus); q.start(0, Math.random() * 2);
  let p: ArrayLike<number> | null = null, z = 0, u = 0; const still = () => g.gain.setTargetAtTime(0, c.currentTime, .05);
  return { zieh(n: ArrayLike<number>) { const t = performance.now(); if (p) { const v = Math.min(1, Math.hypot(n[0] - p[0], n[1] - p[1]) / Math.max(4, t - z) * 500); g.gain.setTargetAtTime(l * .11 * v, c.currentTime, .04); f.frequency.setTargetAtTime(700 + 1500 * v, c.currentTime, .06); } p = [n[0], n[1]]; z = t; clearTimeout(u); u = window.setTimeout(still, 90); }, ende() { clearTimeout(u); still(); q.stop(c.currentTime + .4); } };
}
