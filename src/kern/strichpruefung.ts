/** Ein Strich aus KanjiVG: Startpunkt, dann kubische Bézierstücke zu je 6 Zahlen, im Raster 109 × 109. */
export type Pfad = number[];
export type Ort = [number, number];
export type Linie = Ort[] & { lang?: number };
export const pfad = (s: Pfad) => { let d = `M${s[0]} ${s[1]}`; for (let i = 2; i < s.length; i += 6) d += `C${s.slice(i, i + 6).join(' ')}`; return d; };
export function gleich(p: Ort[], n = 24): Linie {
  const L = [0]; for (let i = 1; i < p.length; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const G = L[L.length - 1] || 1, o: Linie = []; let j = 1;
  for (let i = 0; i < n; i++) { const z = G * i / (n - 1); while (j < p.length - 1 && L[j] < z) j++; const a = p[j - 1], b = p[j] ?? a, q = p.length > 1 ? (z - L[j - 1]) / ((L[j] - L[j - 1]) || 1) : 0; o.push([a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q]); }
  o.lang = G; return o;
}
export function punkte(s: Pfad, n = 24): Linie {
  const p: Ort[] = [[s[0], s[1]]]; let [x, y] = s;
  for (let i = 2; i < s.length; i += 6) { const [a, b, c, d, e, f] = s.slice(i, i + 6); for (let k = 1; k <= 12; k++) { const t = k / 12, u = 1 - t; p.push([u * u * u * x + 3 * u * u * t * a + 3 * u * t * t * c + t * t * t * e, u * u * u * y + 3 * u * u * t * b + 3 * u * t * t * d + t * t * t * f]); } x = e; y = f; }
  return gleich(p, n);
}
export const fern = (a: Ort[], b: Ort[]) => a.reduce((s, p, i) => s + Math.hypot(p[0] - b[i][0], p[1] - b[i][1]), 0) / a.length;
export type Urteil = { ok: true } | { ok: false; art: 'richtung' | 'folge' | 'kurz' | 'start' | 'form'; t: string };
/** Glättet das Zittern einer Hand, damit es den Strich nicht künstlich verlängert. */
const glaette = (p: Ort[]): Ort[] => { const q = gleich(p, 48); return q.map((_, i) => { const a = Math.max(0, i - 2), b = Math.min(47, i + 2), r = Math.min(i - a, b - i); let x = 0, y = 0; for (let k = i - r; k <= i + r; k++) { x += q[k][0]; y += q[k][1]; } return [x / (2 * r + 1), y / (2 * r + 1)] as Ort; }); };
/**
 * Mittlerer Abstand zweier Linien in gleicher Laufrichtung (Dynamic Time Warping).
 * Ein starrer Vergleich Punkt für Punkt lehnte sauber nachgezogene Bögen ab: War der Strich etwas länger,
 * verschoben sich alle folgenden Punkte. Hier darf sich die Zuordnung anpassen, die Reihenfolge bleibt.
 */
export function abstand(a: Ort[], b: Ort[]): number {
  const n = a.length, m = b.length; let alt = new Float64Array(m).fill(Infinity), w = new Uint16Array(m);
  for (let i = 0; i < n; i++) { const neu = new Float64Array(m), v = new Uint16Array(m); for (let j = 0; j < m; j++) { const d = Math.hypot(a[i][0] - b[j][0], a[i][1] - b[j][1]); let c = i || j ? Infinity : 0, l = 0; if (i && alt[j] < c) { c = alt[j]; l = w[j]; } if (j && neu[j - 1] < c) { c = neu[j - 1]; l = v[j - 1]; } if (i && j && alt[j - 1] <= c) { c = alt[j - 1]; l = w[j - 1]; } neu[j] = c + d; v[j] = l + 1; } alt = neu; w = v; }
  return alt[m - 1] / w[m - 1];
}
const NAH = 9.5;
export function pruefeStrich(roh: Ort[], S: Pfad[], i: number): Urteil {
  if (roh.length < 2) return { ok: false, art: 'kurz', t: 'Zieh den Strich in einem Zug' };
  const u = gleich(glaette(roh), 32), z = punkte(S[i], 32), d = abstand(u, z), r = abstand([...u].reverse(), z), start = Math.hypot(u[0][0] - z[0][0], u[0][1] - z[0][1]), kurz = z.lang! < 16;
  let k = -1, dk = Infinity; for (let n = i + 1; n < S.length; n++) { const x = abstand(u, punkte(S[n], 32)); if (x < dk) { dk = x; k = n; } }
  if (k > 0 && dk < 6 && dk < d * .6) return { ok: false, art: 'folge', t: `Das ist Strich ${k + 1}. Zuerst kommt Strich ${i + 1}` };
  if (!kurz && r < d * .8 && r < NAH * 1.3) return { ok: false, art: 'richtung', t: 'Richtung umdrehen' };
  if (u.lang! < z.lang! * .5) return { ok: false, art: 'kurz', t: 'Etwas länger ziehen' };
  if (d < NAH && start < 26 && u.lang! < (kurz ? 46 : z.lang! * 1.9 + 14)) return { ok: true };
  if (start >= 26) return { ok: false, art: 'start', t: 'Beginne am roten Punkt' };
  return { ok: false, art: 'form', t: 'Fast. Folge der grauen Linie noch etwas genauer' };
}
/** Prüft ein fertiges Zeichen aus dem Atelier. Lage und Grösse werden vorher angeglichen. */
export function pruefeZeichen(ich: Ort[][], S: Pfad[]): string[] {
  const o: string[] = []; const n = ich.length;
  const rahmen = (L: Ort[][]) => { const p = L.flat(), x = p.map(q => q[0]), y = p.map(q => q[1]); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; };
  if (!n) return ['Noch kein Strich auf dem Blatt.'];
  if (n !== S.length) o.push(`${n} ${n === 1 ? 'Strich' : 'Striche'} gezählt, das Zeichen hat ${S.length}.`);
  const soll = S.map(s => punkte(s)), a = rahmen(ich), b = rahmen(soll), g = Math.max(a[2] - a[0], a[3] - a[1]) || 1, G = Math.max(b[2] - b[0], b[3] - b[1]) || 1, k = G / g;
  const mitte = [(a[0] + a[2]) / 2, (a[1] + a[3]) / 2], M = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2];
  const an = ich.map(l => l.map(([x, y]) => [(x - mitte[0]) * k + M[0], (y - mitte[1]) * k + M[1]] as Ort));
  let gut = 0; for (let i = 0; i < Math.min(n, S.length); i++) { const r = pruefeStrich(an[i], S, i); if (r.ok) gut++; else if (o.length < 4) o.push(`Strich ${i + 1}: ${{ richtung: 'verläuft in die andere Richtung', folge: 'die Reihenfolge weicht ab', kurz: 'dürfte länger sein', start: 'beginnt an einer anderen Stelle', form: 'weicht in der Form ab' }[r.art]}.`); }
  if (gut === S.length && n === gut) o.push('Reihenfolge, Richtung und Form stimmen.');
  if (Math.hypot(mitte[0] - M[0], mitte[1] - M[1]) > 12) { const dx = mitte[0] - M[0], dy = mitte[1] - M[1]; o.push(`Das Zeichen sitzt etwas zu weit ${Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'rechts' : 'links') : (dy > 0 ? 'unten' : 'oben')}.`); }
  if (g / G < .7) o.push('Du darfst grösser schreiben und das Feld füllen.'); if (g / G > 1.22) o.push('Lass rundum etwas mehr Weissraum.');
  return o;
}
