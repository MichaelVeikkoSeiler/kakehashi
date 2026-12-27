import type { Punkt, Strich } from '../kern/typen';

/** Tuschefarben: Sumi, helle Tusche, Korrekturrot. */
export const FARBEN = ['#171514', '#8d8983', '#b3172f'];
const zufall = (n: number) => () => { n |= 0; n = n + 0x6d2b79f5 | 0; let t = Math.imul(n ^ n >>> 15, 1 | n); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const klemme = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/**
 * Zeichnet einen Strich Punkt für Punkt. Derselbe Ablauf dient beim Schreiben und beim Neuzeichnen,
 * darum sieht ein Strich nach Rückgängig, Drehen oder Export gleich aus.
 */
export class Maler {
  private x = 0; private y = 0; private b = 0; private v = 0; private weg = 0; private lt = 0; private lx = 0; private ly = 0; private rx = 1; private ry = 0; private da = false; private druck = 0;
  private haar: { q: number; r: number; t: number[] }[]; private rest = 0;
  constructor(private c: CanvasRenderingContext2D, private s: Strich, private m: number) {
    const z = zufall(s.n); /* Jedes Haar trägt eine eigene, zufällig wechselnde Menge Tusche. */
    this.haar = Array.from({ length: 46 }, (_, i) => { const eigen = z() * .55; return { q: (i + .5) / 46 * 2 - 1 + (z() - .5) * .04, r: .8 + z() * .5, t: Array.from({ length: 64 }, () => eigen + z() * .45) }; });
  }
  private bereit() { this.c.globalCompositeOperation = this.s.w === 'radierer' ? 'destination-out' : 'source-over'; this.c.fillStyle = this.s.w === 'radierer' ? '#000' : FARBEN[this.s.f] ?? FARBEN[0]; }
  private breite(p: Punkt) {
    const g = this.s.g, d = p[2], n = 1 + p[4] * .45;
    if (this.s.w === 'radierer') return g; if (this.s.w === 'stift') return g * (.8 + d * .3); if (this.s.w === 'fude') return g * (.3 + d * .95) * n;
    return g * (.12 + 1.15 * Math.pow(d, 1.25)) * n;
  }
  punkt(p: Punkt) {
    this.bereit();
    if (!this.da) { this.da = true; this.x = this.lx = p[0]; this.y = this.ly = p[1]; this.lt = p[3]; this.druck = p[2] * .6; this.b = this.breite([p[0], p[1], this.druck, 0, p[4]]) * .7; this.stempel(this.x, this.y, this.b, 0); return; }
    const dt = Math.max(1, p[3] - this.lt), roh = Math.hypot(p[0] - this.lx, p[1] - this.ly); this.v += (roh / dt * 1000 - this.v) * .25; this.lt = p[3]; this.lx = p[0]; this.ly = p[1];
    this.druck += (p[2] - this.druck) * .35;
    const f = this.s.w === 'pinsel' ? .5 : .65; this.linie(this.x + (p[0] - this.x) * f, this.y + (p[1] - this.y) * f, this.breite([0, 0, this.druck, 0, p[4]]));
  }
  ende() {
    if (!this.da) return; this.bereit(); const w = this.s.w;
    this.linie(this.lx, this.ly, this.b);
    /* Harai: Wer den Pinsel in Bewegung abhebt, lässt den Strich auslaufen. */
    if ((w === 'pinsel' || w === 'fude') && this.v > .35 && this.weg > this.s.g) { const L = klemme(this.v * .05, 0, .07); this.linie(this.x + this.rx * L, this.y + this.ry * L, 0); }
    this.c.globalCompositeOperation = 'source-over';
  }
  private linie(x: number, y: number, b: number) {
    const dx = x - this.x, dy = y - this.y, L = Math.hypot(dx, dy); if (L < 1e-6) { this.b += (b - this.b) * .15; return; }
    this.rx += (dx / L - this.rx) * .5; this.ry += (dy / L - this.ry) * .5; const n = Math.hypot(this.rx, this.ry) || 1; this.rx /= n; this.ry /= n;
    const b0 = this.b; let t = this.rest; const schritt = Math.max(.35 / this.m, Math.min(b0, b || b0) * .05);
    const trocken = this.s.w === 'pinsel' ? klemme((this.v - 1.2) * .3 + this.weg * .2 - .1, 0, .8) * this.s.tr * 1.5 : 0;
    for (; t < L; t += schritt) { const q = t / L; this.stempel(this.x + dx * q, this.y + dy * q, b0 + (b - b0) * q, trocken); this.weg += schritt; }
    this.rest = t - L; this.x = x; this.y = y; this.b = b;
  }
  private stempel(x: number, y: number, b: number, tr: number) {
    const c = this.c, m = this.m, X = x * m, Y = y * m, r = b * m / 2; if (r <= .05) return;
    if (tr < .02) { c.beginPath(); if (this.s.w === 'pinsel') c.ellipse(X, Y, r, r * .74, -.7, 0, 7); else c.arc(X, Y, r, 0, 7); c.fill(); return; }
    const h = r / 20, w = this.weg / .035, i = Math.floor(w), u = w - i;
    for (const k of this.haar) { const a = k.t[i & 63], tusche = a + (k.t[(i + 1) & 63] - a) * u + (1 - Math.abs(k.q)) * .12, zu = tusche - tr; if (zu <= 0) continue; const g = h * k.r * Math.min(1.25, .45 + zu * 4); c.fillRect(X - this.ry * k.q * r - g, Y + this.rx * k.q * r - g, g * 2, g * 2); }
  }
}
export function maleAlle(c: CanvasRenderingContext2D, s: Strich[], m: number) { for (const k of s) { const x = new Maler(c, k, m); for (const p of k.p) x.punkt(p); x.ende(); } }

export const VERHAELTNIS = { quadrat: 1, vier: 1, hanshi: 1.36 } as const;
/** Fertiges Werk als PNG auf Papierweiss. */
export function alsPNG(s: Strich[], format: keyof typeof VERHAELTNIS, breite = 2000, papier = '#fdfcf9'): Promise<Blob> {
  const e = document.createElement('canvas'), h = Math.round(breite * VERHAELTNIS[format]); e.width = breite; e.height = h; maleAlle(e.getContext('2d')!, s, breite);
  const c = document.createElement('canvas'); c.width = breite; c.height = h; const x = c.getContext('2d')!; if (papier) { x.fillStyle = papier; x.fillRect(0, 0, breite, h); } x.drawImage(e, 0, 0);
  return new Promise((ja, nein) => c.toBlob(b => b ? ja(b) : nein(new Error('PNG')), 'image/png'));
}
