import type { Punkt, Strich } from '../kern/typen';

/** Tuschefarben: Sumi, helle Tusche, Korrekturrot. */
export const FARBEN = ['#171514', '#8d8983', '#b3172f'];
const zufall = (n: number) => () => { n |= 0; n = n + 0x6d2b79f5 | 0; let t = Math.imul(n ^ n >>> 15, 1 | n); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const klemme = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/**
 * Zeichnet einen Strich Punkt für Punkt. Derselbe Ablauf dient beim Schreiben und beim Neuzeichnen,
 * darum sieht ein Strich nach Rückgängig, Drehen oder Export gleich aus.
 */
interface Haar { q: number; r: number; eigen: number; lang: number; ab: number; t: number[]; an: boolean }
const BORSTEN = 72, KIPP = [Math.cos(-.7), Math.sin(-.7)];
export class Maler {
  private x = 0; private y = 0; private b = 0; private v = 0; private weg = 0; private lt = 0; private lx = 0; private ly = 0; private rx = 1; private ry = 0; private da = false; private druck = 0;
  private haar: Haar[]; private rest = 0; private tr = 0; private tx = 0; private ty = 0; private max = 0;
  constructor(private c: CanvasRenderingContext2D, private s: Strich, private m: number) {
    /* Jede Borste trägt ihre eigene Tuschemenge. Nachbarn ähneln sich, so entstehen Bündel wie bei einem echten Pinsel. Der Vorrat schwankt langsam und bei jeder Borste versetzt. */
    const z = zufall(s.n), grob = Array.from({ length: 13 }, z);
    this.haar = Array.from({ length: BORSTEN }, (_, i) => { const u = i / (BORSTEN - 1), k = u * 11.99, n = Math.floor(k), buendel = grob[n] + (grob[n + 1] - grob[n]) * (k - n); return { q: u * 2 - 1, r: 1 + z() * .5, eigen: buendel * .6 + z() * .4, lang: .16 + z() * .3, ab: z() * 60, t: Array.from({ length: 64 }, z), an: false }; });
  }
  private bereit() { this.c.globalCompositeOperation = this.s.w === 'radierer' ? 'destination-out' : 'source-over'; this.c.fillStyle = this.s.w === 'radierer' ? '#000' : FARBEN[this.s.f] ?? FARBEN[0]; }
  private breite(p: Punkt) {
    const g = this.s.g, d = p[2], n = 1 + p[4] * .45;
    if (this.s.w === 'radierer') return g; if (this.s.w === 'stift') return g * (.8 + d * .3); if (this.s.w === 'fude') return g * (.3 + d * .95) * n;
    return g * (.12 + 1.15 * Math.pow(d, 1.25)) * n;
  }
  punkt(p: Punkt) {
    this.bereit();
    if (!this.da) { this.da = true; this.x = this.lx = this.tx = p[0]; this.y = this.ly = this.ty = p[1]; this.lt = p[3]; this.druck = p[2] * .6; this.b = this.breite([p[0], p[1], this.druck, 0, p[4]]) * .7; this.stempel(this.x, this.y, this.b); return; }
    const dt = Math.max(1, p[3] - this.lt), roh = Math.hypot(p[0] - this.lx, p[1] - this.ly); this.v += (roh / dt * 1000 - this.v) * .25; this.lt = p[3]; this.lx = p[0]; this.ly = p[1];
    this.druck += (p[2] - this.druck) * .35;
    const f = this.s.w === 'pinsel' ? .5 : .65; const tx = this.tx + (p[0] - this.tx) * f, ty = this.ty + (p[1] - this.ty) * f;
    this.kurve(this.tx, this.ty, (this.tx + tx) / 2, (this.ty + ty) / 2, this.breite([0, 0, this.druck, 0, p[4]])); this.tx = tx; this.ty = ty;
  }
  ende() {
    if (!this.da) return; this.bereit(); const w = this.s.w;
    const faellt = this.b < this.max * .7; this.kurve(this.tx, this.ty, this.lx, this.ly, this.b * (faellt ? .7 : 1));
    /* Harai: Wer den Pinsel in Bewegung abhebt, lässt den Strich auslaufen. */
    if ((w === 'pinsel' || w === 'fude') && this.v > .35 && this.weg > this.s.g) { const b = this.b, L = klemme(this.v * .06, 0, Math.max(.05, b * 2)), rx = this.rx, ry = this.ry, x = this.x, y = this.y; for (let i = 1; i <= 10; i++) this.linie(x + rx * L * i / 10, y + ry * L * i / 10, b * (faellt ? 1 - i / 10 : Math.cos(i / 10 * Math.PI / 2))); }
    this.c.globalCompositeOperation = 'source-over';
  }
  /** Weicher Bogen über einen Zwischenpunkt, damit auch schnelle Züge mit wenigen Messpunkten rund bleiben. */
  private kurve(cx: number, cy: number, x: number, y: number, b: number) {
    const x0 = this.x, y0 = this.y, b0 = this.b, n = Math.min(40, Math.max(1, Math.ceil((Math.hypot(cx - x0, cy - y0) + Math.hypot(x - cx, y - cy)) / .012)));
    for (let i = 1; i <= n; i++) { const q = i / n, u = 1 - q; this.linie(u * u * x0 + 2 * u * q * cx + q * q * x, u * u * y0 + 2 * u * q * cy + q * q * y, b0 + (b - b0) * q); }
  }
  private linie(x: number, y: number, b: number) {
    const dx = x - this.x, dy = y - this.y, L = Math.hypot(dx, dy); if (L < 1e-6) { this.b += (b - this.b) * .15; return; }
    const rx0 = this.rx, ry0 = this.ry; this.rx += (dx / L - this.rx) * .5; this.ry += (dy / L - this.ry) * .5; const n = Math.hypot(this.rx, this.ry) || 1; this.rx /= n; this.ry /= n; const ersteRichtung = this.weg === 0;
    const b0 = this.b, tr0 = this.tr, ziel = this.s.w === 'pinsel' ? klemme((this.v - 1.2) * .3 + this.weg * .2 - .1, 0, .8) * this.s.tr * 1.5 : 0; this.tr += (ziel - tr0) * (1 - Math.exp(-L / .06));
    /* Nass: volle Stempel. Kurz bevor es trocken wird, laufen Stempel und Borsten zusammen, damit kein Absatz entsteht. */
    if (tr0 < .15) { let t = this.rest; const schritt = Math.max(.35 / this.m, Math.min(b0, b || b0) * .05); for (; t < L; t += schritt) { const q = t / L; this.stempel(this.x + dx * q, this.y + dy * q, b0 + (b - b0) * q); } this.rest = t - L; } else this.rest = 0;
    if (tr0 >= .09 || this.tr >= .09) this.borsten(dx, dy, L, b0, b, tr0, ersteRichtung ? this.rx : rx0, ersteRichtung ? this.ry : ry0); else for (const k of this.haar) k.an = false;
    this.weg += L; this.x = x; this.y = y; this.b = b; this.max = Math.max(this.max, b);
  }
  private stempel(x: number, y: number, b: number) {
    const c = this.c, X = x * this.m, Y = y * this.m, r = b * this.m / 2; if (r <= .05) return;
    c.beginPath(); if (this.s.w === 'pinsel') c.ellipse(X, Y, r, r * .74, -.7, 0, 7); else c.arc(X, Y, r, 0, 7); c.fill();
  }
  /** Trockener Strich: Jede Borste zieht eine zusammenhängende, weich gerandete Spur in Strichrichtung. Alle Umrisse laufen gleich herum und werden in einem Zug gefüllt. */
  private borsten(dx: number, dy: number, L: number, b0: number, b: number, tr0: number, rx0: number, ry0: number) {
    const c = this.c, m = this.m, N = Math.max(1, Math.ceil(L / .008)), P: { X: number; Y: number; nx: number; ny: number; r: number; tr: number; w: number }[] = [];
    for (let i = 0; i <= N; i++) { const q = i / N, a = rx0 + (this.rx - rx0) * q, e = ry0 + (this.ry - ry0) * q, l = Math.hypot(a, e) || 1; P.push({ X: (this.x + dx * q) * m, Y: (this.y + dy * q) * m, nx: -e / l, ny: a / l, r: (b0 + (b - b0) * q) * m / 2 * Math.hypot((-e * KIPP[0] + a * KIPP[1]) / l, .74 * (e * KIPP[1] + a * KIPP[0]) / l), tr: tr0 + (this.tr - tr0) * q, w: this.weg + L * q }); }
    c.beginPath();
    for (const k of this.haar) {
      let li: number[] = [], re: number[] = []; const zu = () => { if (li.length > 2) { c.moveTo(li[0], li[1]); for (let i = 2; i < li.length; i += 2) c.lineTo(li[i], li[i + 1]); for (let i = re.length - 2; i >= 0; i -= 2) c.lineTo(re[i], re[i + 1]); c.closePath(); } li = []; re = []; };
      const setze = (x: number, y: number, nx: number, ny: number, g: number) => { li.push(x + nx * g, y + ny * g); re.push(x - nx * g, y - ny * g); };
      for (let i = 0; i <= N; i++) {
        const p = P[i], f = p.w / k.lang + k.ab, j = Math.floor(f), u = f - j, s = u * u * (3 - 2 * u), a = k.t[j & 63], tusche = .1 + k.eigen * .62 + (a + (k.t[(j + 1) & 63] - a) * s) * .38 + (1 - Math.abs(k.q)) * .14, voll = klemme((tusche - p.tr) / .12, 0, 1), g = p.r / BORSTEN * 1.9 * k.r * voll, x = p.X + p.nx * k.q * p.r * .97, y = p.Y + p.ny * k.q * p.r * .97;
        if (g < .06) { if (li.length) setze(x, y, p.nx, p.ny, .02); zu(); k.an = false; continue; }
        if (!li.length) { if (i === 0 && k.an) setze(x - dx / L * 2.5, y - dy / L * 2.5, p.nx, p.ny, g); else if (i > 0) { const o = P[i - 1]; setze(o.X + o.nx * k.q * o.r * .97, o.Y + o.ny * k.q * o.r * .97, o.nx, o.ny, .02); } }
        setze(x, y, p.nx, p.ny, g); k.an = true;
      }
      zu();
    }
    c.fill();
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
