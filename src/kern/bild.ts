/* Bildbearbeitung für Scans. Alles rechnet auf dem Gerät und ohne fremde Bibliothek. */
export interface Bild { w: number; h: number; d: Uint8ClampedArray }
export type Ecke = [number, number];
/** oben links, oben rechts, unten rechts, unten links, als Anteil von Breite und Höhe */
export type Ecken = [Ecke, Ecke, Ecke, Ecke];
export const RAHMEN: Ecken = [[.04, .04], [.96, .04], [.96, .96], [.04, .96]];
const hell = (d: Uint8ClampedArray, i: number) => .3 * d[i] + .59 * d[i + 1] + .11 * d[i + 2];

/** Sucht das grösste helle Viereck. null, wenn kein klares Blatt zu sehen ist. */
export function findeEcken(b: Bild): Ecken | null {
  const W = 240, H = Math.max(1, Math.round(W * b.h / b.w)), g = new Float32Array(W * H), hist = new Uint32Array(256), fx = b.w / W, fy = b.h / H;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let s = 0; for (let k = 0; k < 9; k++) { const X = Math.min(b.w - 1, Math.floor((x + (k % 3 + .5) / 3) * fx)), Y = Math.min(b.h - 1, Math.floor((y + (Math.floor(k / 3) + .5) / 3) * fy)); s += hell(b.d, (Y * b.w + X) * 4); } g[y * W + x] = s / 9; hist[Math.round(s / 9)]++; }
  /* Schwelle nach Otsu */
  let sum = 0; for (let i = 0; i < 256; i++) sum += i * hist[i]; let wB = 0, sB = 0, best = 0, th = 128; const N = W * H;
  for (let i = 0; i < 256; i++) { wB += hist[i]; if (!wB) continue; const wF = N - wB; if (!wF) break; sB += i * hist[i]; const d = sB / wB - (sum - sB) / wF, v = wB * wF * d * d; if (v > best) { best = v; th = i; } }
  const m = new Int32Array(N); let gross = 0, nr = 0, n = 0; const st: number[] = [];
  for (let i = 0; i < N; i++) if (g[i] > th && !m[i]) { nr++; let z = 0; st.push(i); m[i] = nr; while (st.length) { const p = st.pop()!, x = p % W; z++; for (const q of [x ? p - 1 : -1, x < W - 1 ? p + 1 : -1, p - W, p + W]) if (q >= 0 && q < N && g[q] > th && !m[q]) { m[q] = nr; st.push(q); } } if (z > n) { n = z; gross = nr; } }
  if (n < N * .12) return null;
  let e: [number, number, number][] = [[1e9, 0, 0], [-1e9, 0, 0], [-1e9, 0, 0], [1e9, 0, 0]];
  for (let i = 0; i < N; i++) if (m[i] === gross) { const x = i % W, y = (i - x) / W, s = x + y, d = x - y; if (s < e[0][0]) e[0] = [s, x, y]; if (d > e[1][0]) e[1] = [d, x + 1, y]; if (s > e[2][0]) e[2] = [s, x + 1, y + 1]; if (d < e[3][0]) e[3] = [d, x, y + 1]; }
  let A = 0; for (let i = 0; i < 4; i++) { const a = e[i], c = e[(i + 1) % 4]; A += a[1] * c[2] - c[1] * a[2]; } A = Math.abs(A) / 2;
  if (A < N * .12 || n / A < .55 || n / A > 1.35) return null;
  /* Ein Hauch nach innen, damit kein Tischrand mitkommt */
  const mx = e.reduce((a, c) => a + c[1], 0) / 4, my = e.reduce((a, c) => a + c[2], 0) / 4; return e.map(([, x, y]) => [Math.min(1, (x + (mx - x) * .014) / W), Math.min(1, (y + (my - y) * .014) / H)]) as Ecken;
}
/** Projektive Abbildung vom Einheitsquadrat auf vier Punkte. */
export function abbildung(p: Ecke[]): number[] {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = p, dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3, n = dx1 * dy2 - dx2 * dy1, g = (dx3 * dy2 - dx2 * dy3) / n, h = (dx1 * dy3 - dx3 * dy1) / n;
  return [x1 - x0 + g * x1, x3 - x0 + h * x3, x0, y1 - y0 + g * y1, y3 - y0 + h * y3, y0, g, h];
}
/** Schneidet das Blatt aus und richtet es gerade. drehung in Vierteln nach rechts. */
export function entzerre(b: Bild, e: Ecken, max = 2200, drehung = 0): Bild {
  let p = e.map(([x, y]) => [x * b.w, y * b.h] as Ecke); const r = ((drehung % 4) + 4) % 4; for (let i = 0; i < r; i++) p = [p[3], p[0], p[1], p[2]];
  const L = (a: Ecke, c: Ecke) => Math.hypot(a[0] - c[0], a[1] - c[1]); let w = Math.max(L(p[0], p[1]), L(p[3], p[2])), h = Math.max(L(p[0], p[3]), L(p[1], p[2])); const s = Math.min(1, max / Math.max(w, h)); w = Math.max(8, Math.round(w * s)); h = Math.max(8, Math.round(h * s));
  const m = abbildung(p), o = new Uint8ClampedArray(w * h * 4), S = b.d, B = b.w;
  for (let y = 0; y < h; y++) { const v = (y + .5) / h; for (let x = 0; x < w; x++) { const u = (x + .5) / w, q = m[6] * u + m[7] * v + 1, X = Math.min(B - 1.001, Math.max(0, (m[0] * u + m[1] * v + m[2]) / q - .5)), Y = Math.min(b.h - 1.001, Math.max(0, (m[3] * u + m[4] * v + m[5]) / q - .5)), ix = X | 0, iy = Y | 0, a = X - ix, c = Y - iy, i = (iy * B + ix) * 4, k = i + (ix < B - 1 ? 4 : 0), z = iy < b.h - 1 ? B * 4 : 0, t = (y * w + x) * 4; for (let f = 0; f < 3; f++) o[t + f] = (S[i + f] * (1 - a) + S[k + f] * a) * (1 - c) + (S[i + z + f] * (1 - a) + S[k + z + f] * a) * c; o[t + 3] = 255; } }
  return { w, h, d: o };
}
export type Modus = 'farbe' | 'grau' | 'schwarz';
export interface Regler { modus: Modus; papier: boolean; kontrast: number; helligkeit: number }
export const REGLER: Regler = { modus: 'grau', papier: true, kontrast: .35, helligkeit: 0 };
/** Papier aufhellen und Kontrast setzen. Graustufen in der Tusche bleiben, nur der Modus «schwarz» verdichtet sie. */
export function optimiere(b: Bild, r: Regler): Bild {
  const { w, h } = b, o = new Uint8ClampedArray(b.d.length), K = Math.max(12, Math.round(Math.max(w, h) / 40)), gx = Math.ceil(w / K), gy = Math.ceil(h / K); let grund: Float32Array[] = [];
  if (r.papier) grund = [0, 1, 2].map(f => {
    let g = new Float32Array(gx * gy); const v: number[] = [];
    for (let Y = 0; Y < gy; Y++) for (let X = 0; X < gx; X++) { v.length = 0; const sx = Math.max(1, K >> 3); for (let y = Y * K; y < Math.min(h, (Y + 1) * K); y += sx) for (let x = X * K; x < Math.min(w, (X + 1) * K); x += sx) v.push(b.d[(y * w + x) * 4 + f]); v.sort((a, c) => a - c); g[Y * gx + X] = v[Math.floor(v.length * .85)] ?? 255; }
    /* Felder unter der Tusche übernehmen das Papier der Umgebung */
    const s = [...g].sort((a, c) => a - c), mitte = s[Math.floor(s.length * .7)]; for (let n = 0; n < 40 && g.some(x => x < mitte * .62); n++) { const z = g.slice(); for (let i = 0; i < g.length; i++) if (g[i] < mitte * .62) { const X = i % gx, Y = (i - X) / gx; let q = 0, c = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const x = X + dx, y = Y + dy; if (x >= 0 && y >= 0 && x < gx && y < gy && g[y * gx + x] >= mitte * .62) { q += g[y * gx + x]; c++; } } if (c) z[i] = q / c; } g = z; }
    const z = g.slice(); for (let Y = 0; Y < gy; Y++) for (let X = 0; X < gx; X++) { let q = 0, c = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const x = X + dx, y = Y + dy; if (x >= 0 && y >= 0 && x < gx && y < gy) { q += g[y * gx + x]; c++; } } z[Y * gx + X] = q / c; } return z;
  });
  const lo = r.kontrast * .38, hi = 1 - r.kontrast * .16, kurve = new Float32Array(1024); for (let i = 0; i < 1024; i++) { let v = i / 800 + r.helligkeit * .35; v = Math.min(1, Math.max(0, (v - lo) / (hi - lo))); if (r.modus === 'schwarz') { const t = Math.min(1, Math.max(0, (v - .38) / .24)); v = t * t * (3 - 2 * t); } kurve[i] = v * 255; }
  for (let y = 0; y < h; y++) { const fy = Math.min(gy - 1.001, Math.max(0, y / K - .5)), iy = fy | 0, ay = gy > 1 ? fy - iy : 0; for (let x = 0; x < w; x++) { const t = (y * w + x) * 4; let c0 = b.d[t], c1 = b.d[t + 1], c2 = b.d[t + 2];
    if (r.papier) { const fx = Math.min(gx - 1.001, Math.max(0, x / K - .5)), ix = fx | 0, ax = gx > 1 ? fx - ix : 0, i = iy * gx + ix, rx = gx > 1 ? 1 : 0, ry = gy > 1 ? gx : 0, G = (g: Float32Array) => 246 / Math.max(24, (g[i] * (1 - ax) + g[i + rx] * ax) * (1 - ay) + (g[i + ry] * (1 - ax) + g[i + ry + rx] * ax) * ay); c0 *= G(grund[0]); c1 *= G(grund[1]); c2 *= G(grund[2]); }
    if (r.modus !== 'farbe') c0 = c1 = c2 = .3 * c0 + .59 * c1 + .11 * c2;
    o[t] = kurve[Math.min(1023, c0 / 255 * 800) | 0]; o[t + 1] = kurve[Math.min(1023, c1 / 255 * 800) | 0]; o[t + 2] = kurve[Math.min(1023, c2 / 255 * 800) | 0]; o[t + 3] = 255; } }
  return { w, h, d: o };
}

/* ---------- Schriftanalyse: vergleicht Silhouetten in einem Raster von 96 × 96 ---------- */
export const N = 96;
export type Maske = { m: Uint8Array; kasten: [number, number, number, number]; anteil: number } | null;
/** Tusche in einem Bild, auf den Schriftkasten normiert. Kasten als Anteil des Blattes. */
export function maske(b: Bild): Maske {
  let x0 = b.w, y0 = b.h, x1 = 0, y1 = 0, n = 0; const t = new Uint8Array(b.w * b.h), rand = .02;
  for (let y = Math.floor(b.h * rand); y < b.h * (1 - rand); y++) for (let x = Math.floor(b.w * rand); x < b.w * (1 - rand); x++) if (hell(b.d, (y * b.w + x) * 4) < 120) { t[y * b.w + x] = 1; n++; }
  if (n < b.w * b.h * .002) return null; const sp = new Uint32Array(b.w), ze = new Uint32Array(b.h); for (let i = 0; i < t.length; i++) if (t[i]) { sp[i % b.w]++; ze[Math.floor(i / b.w)]++; }
  const min = (a: Uint32Array, L: number) => { const g = Math.max(1, L * .004); let i = 0; while (i < a.length && a[i] < g) i++; let k = a.length - 1; while (k > i && a[k] < g) k--; return [i, k]; }; [x0, x1] = min(sp, b.h); [y0, y1] = min(ze, b.w); if (x1 - x0 < 4 || y1 - y0 < 4) return null;
  const g = Math.max(x1 - x0, y1 - y0) + 1, ox = (x0 + x1) / 2 - g / 2, oy = (y0 + y1) / 2 - g / 2, m = new Uint8Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const X = Math.round(ox + (x + .5) / N * g), Y = Math.round(oy + (y + .5) / N * g); if (X >= 0 && Y >= 0 && X < b.w && Y < b.h && t[Y * b.w + X]) m[y * N + x] = 1; }
  return { m, kasten: [x0 / b.w, y0 / b.h, (x1 + 1) / b.w, (y1 + 1) / b.h], anteil: m.reduce((a, c) => a + c, 0) / (N * N) };
}
const dehne = (m: Uint8Array, r: number) => { const o = new Uint8Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (m[y * N + x]) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (dx * dx + dy * dy <= r * r) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < N && Y < N) o[Y * N + X] = 1; } return o; };
export interface Analyse { aehnlich: number; saetze: string[] }
/** Beurteilt nur, was ein fertiges Bild hergibt. Strichfolge und Richtung lassen sich daraus nicht ablesen. */
export function vergleiche(ich: NonNullable<Maske>, soll: NonNullable<Maske>): Analyse {
  const zaehl = (a: Uint8Array, b: Uint8Array) => { let t = 0, n = 0; for (let i = 0; i < a.length; i++) if (a[i]) { n++; if (b[i]) t++; } return n ? t / n : 0; }, p = zaehl(ich.m, dehne(soll.m, 5)), r = zaehl(soll.m, dehne(ich.m, 5)), f = p + r ? 2 * p * r / (p + r) : 0, s: string[] = [];
  s.push(f > .9 ? 'Die Silhouette liegt sehr nah an der Regelschrift.' : f > .75 ? 'Die Silhouette folgt der Regelschrift, mit eigenem Charakter.' : 'Die Silhouette weicht deutlich von der Regelschrift ab. In freieren Stilen ist das gewollt.');
  const [x0, y0, x1, y1] = ich.kasten, mx = (x0 + x1) / 2 - .5, my = (y0 + y1) / 2 - .5, g = Math.max(x1 - x0, y1 - y0); s.push(Math.hypot(mx, my) < .05 ? 'Das Zeichen steht schön in der Mitte.' : `Das Zeichen steht etwas ${Math.abs(mx) > Math.abs(my) ? (mx > 0 ? 'rechts' : 'links') : (my > 0 ? 'unterhalb' : 'oberhalb')} der Mitte.`);
  s.push(g < .5 ? 'Rundum ist viel Leere. Grösser geschrieben wirkt es kräftiger.' : g > .92 ? 'Es füllt das Blatt fast ganz. Etwas mehr Weissraum lässt es atmen.' : 'Schrift und Weissraum stehen in gutem Verhältnis.');
  const sch = (m: Uint8Array) => { let x = 0, y = 0, n = 0; for (let i = 0; i < m.length; i++) if (m[i]) { x += i % N; y += Math.floor(i / N); n++; } return [x / n / N, y / n / N]; }, a = sch(ich.m), b = sch(soll.m); if (Math.hypot(a[0] - b[0], a[1] - b[1]) > .06) { const dx = a[0] - b[0], dy = a[1] - b[1]; s.push(`Der Schwerpunkt liegt weiter ${Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'rechts' : 'links') : (dy > 0 ? 'unten' : 'oben')} als in der Vorlage.`); }
  const ver = ((x1 - x0) / (y1 - y0)) / ((soll.kasten[2] - soll.kasten[0]) / (soll.kasten[3] - soll.kasten[1])); if (ver > 1.2) s.push('Es ist breiter als die Vorlage.'); else if (ver < .83) s.push('Es ist schmaler als die Vorlage.'); return { aehnlich: f, saetze: s };
}
