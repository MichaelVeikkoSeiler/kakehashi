import type { Karte } from './typen';
import { ART } from './karten';
import { STR, pinselVorlagen, type Pinselpfad } from './striche';
import { pfad, type Pfad } from './strichpruefung';
import { KANA, roma } from './umschrift';

export interface Optionen { gr: number; zeilen: number; spuren: number; hell: number; dick: number; kalli: number; nummern: boolean; folge: boolean; umriss: boolean; gitter: string; verlauf?: boolean }
type W = { l: string; k: string; de: string };
/* eslint-disable-next-line -- Zeichenbefehle haben je nach Art andere Felder */
type Befehl = any;
const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
/* A4-Druck: Seiten sind Listen von Zeichenbefehlen in Millimetern. Vorschau (SVG) und PDF nutzen dieselbe Liste. */
let PINSEL: Record<string, Pinselpfad> = {};
export const ladePinsel = async () => { PINSEL = await pinselVorlagen(); };
/* Heftrand: Auf der Vorderseite bleiben links 22 mm frei zum Lochen, auf der Rückseite rechts (siehe heften). */
const R = 12, H0 = 22, HB = 176, /* Abstand zum nächsten Zeichen */ LUFT = 5.5, ROT = '#dfa79c';
export class Seite {
  o: Befehl[] = [];
  linie(x1: number,y1: number,x2: number,y2: number,f='#d2cec6',w=.15,dash?: number[]) { this.o.push({a:'l',x1,y1,x2,y2,f,w,dash}); }
  kasten(x: number,y: number,b: number,h: number,f='#a19c93',w=.2,dash?: number[]) { this.o.push({a:'r',x,y,b,h,f,w,dash}); }
  flaeche(x: number,y: number,b: number,h: number,f: string) { this.o.push({ a: 'f', x, y, b, h, f }); }
  text(t: string,x: number,y: number,pt=9,f='#444',al: 'left' | 'center' | 'right'='left',fett=false) { this.o.push({a:'t',t,x,y,pt,f,al,fett}); }
  zeichen(c: string,x: number,y: number,g: number,{f='#111',w=3,bis=99,nr=false}: { f?: string; w?: number; bis?: number; nr?: boolean }={}) {
    const S = STR[c]; if (!S) return;
    this.o.push({a:'z', s:S.slice(0,bis), x, y, k:g/109, f, w});
    if (nr) S.forEach((s, i) => { this.text(String(i+1), x + Math.max(1, s[0]-7)/109*g, y + Math.max(6, s[1]-1)/109*g, Math.max(4.5, g*.17), '#c8452e'); });
  }
  wort(t: string,x: number,y: number,g: number,opt: { f?: string; w?: number }) { [...t].forEach((c,i) => this.zeichen(c, x+i*g, y, g, opt)); }
  pinsel(c: string,x: number,y: number,g: number,opt: { f: string | null; rand?: string; w?: number }) { if (PINSEL[c]) this.o.push({a:'p', c, x, y, k:g/1000, ...opt}); }
  zelle(x: number,y: number,g: number,art: string) {
    if (art === 'kreuz' || art === 'stern') { this.linie(x+g/2,y,x+g/2,y+g,ROT,.12,[1,1]); this.linie(x,y+g/2,x+g,y+g/2,ROT,.12,[1,1]); }
    if (art === 'stern') { this.linie(x,y,x+g,y+g,ROT,.12,[1,1]); this.linie(x+g,y,x,y+g,ROT,.12,[1,1]); }
    this.kasten(x,y,g,g);
  }
  /** Das Datum steht nur auf der ersten Seite einer Serie. */
  kopf(t: string, datum = true) { this.text(t, H0, 13, 12, '#111', 'left', true); if (datum) { this.text('Datum', 159, 13, 8, '#777'); this.linie(169,13.5,198,13.5,'#999'); } }
}
const grau = (h: number) => { const v = Math.round(255 * h / 100).toString(16).padStart(2, '0'); return '#' + v + v + v; };

/** Grauton der k-ten von n Vorlagen. Mit Verlauf wird jede etwas heller, die letzte ist nur noch ein Hauch. */
export const ton = (o: Optionen, k: number, n: number) => grau(o.verlauf && n > 1 ? o.hell + (Math.max(HELLSTE, o.hell) - o.hell) * (k - 1) / (n - 1) : o.hell);
export const HELLSTE = 96;

/** Kästchen so breit, dass sie die Zeile genau füllen und beide Ränder stimmen. */
const raster = (gr: number) => { const n = Math.round(HB / gr); return { n, g: HB / n }; };
/** neu = An diesen Stellen beginnt eine neue Seite, damit jede Kana-Reihe ihre eigene Seite hat. */
export function blattZeichen(cs: string[], o: Optionen, titel: string, neu: number[] = []) {
  const { n, g } = raster(o.gr), x0 = H0, seiten: Seite[] = []; let s = new Seite(), y = 999;
  const G = (k: number) => ({ f: ton(o, k, Math.min(o.spuren, o.zeilen * n - 1)), w: o.dick }), je = Math.min(26, Math.floor((H0 + HB - x0) / 7));
  for (const [nr, c] of cs.entries()) {
    const st = STR[c]?.length || 0, fg = 7, folge = o.folge ? Math.ceil(st / je) * 8 + .5 : 0, h = 5 + folge + o.zeilen * g;
    if (y + h > 288 || neu.includes(nr)) { s = new Seite(); s.kopf(titel, !seiten.length); seiten.push(s); y = 20; }
    const a = ART['k:'+c] || ART['j:'+c];
    s.text(a ? (a.typ === 'kana' ? a.de : `${a.de}   ${roma((a.kun || '').split('、')[0]) || ''}`) : '', x0, y + 3.5, 9, '#333');
    y += 5;
    if (o.folge) { for (let i = 0; i < st; i++) { const fx = x0 + (i % je) * fg, fy = y + Math.floor(i / je) * 8; s.zeichen(c, fx, fy, fg, {f:'#c4c9c8', w:3, bis:i}); s.o.push({a:'z', s:[STR[c][i]], x:fx, y:fy, k:fg/109, f:'#c8452e', w:4.5}); } y += folge; }
    for (let z = 0; z < o.zeilen; z++) for (let i = 0; i < n; i++) {
      const x = x0 + i*g, yy = y + z*g; s.zelle(x, yy, g, o.gitter);
      const k = z*n + i; if (k === 0) s.zeichen(c, x+g*.06, yy+g*.06, g*.88, {w:o.dick > 3 ? o.dick : 3.2, nr:o.nummern}); else if (k <= o.spuren) s.zeichen(c, x+g*.06, yy+g*.06, g*.88, G(k));
    }
    y += o.zeilen * g + LUFT;
  }
  return seiten;
}
export function blattWoerter(ws: W[], o: Optionen, titel: string) {
  const { n, g } = raster(Math.min(o.gr, 20)), x0 = H0, seiten: Seite[] = []; let s = new Seite(), y = 999; const G = (r: number, m: number) => ({ f: ton(o, r, m), w: o.dick });
  for (const w of ws) for (const t of (w.k && w.k !== w.l ? [w.l, w.k] : [w.l])) {
    const zeile = Math.ceil(t.length / n) || 1; if (y + g*zeile + 11 > 288) { s = new Seite(); s.kopf(titel, !seiten.length); seiten.push(s); y = 20; }
    if (t === w.l) { s.text(`${w.de}   (${roma(w.l)})`, x0, y + 3.5, 9, '#333'); y += 5; }
    for (let i = 0; i < n*zeile; i++) { const x = x0 + (i%n)*g, yy = y + Math.floor(i/n)*g; s.zelle(x, yy, g, o.gitter); const r = Math.floor(i / t.length), c = t[i % t.length];
      if (zeile > 1 ? i < t.length : (r+1)*t.length <= n) if (r === 0) s.zeichen(c, x+g*.06, yy+g*.06, g*.88, {w:3}); else { const m = Math.max(1, Math.round(o.spuren/3)); if (r <= m) s.zeichen(c, x+g*.06, yy+g*.06, g*.88, G(r, Math.min(m, Math.floor(n / t.length) - 1))); } }
    y += g*zeile + (t === w.l && w.k && w.k !== w.l ? 1.5 : 5);
  }
  return seiten;
}
export function blattTafel(art: string) {
  const s = new Seite(), K = KANA.filter(k => k.art === art), Rh = ['a','ka','sa','ta','na','ha','ma','ya','ra','wa'], bw = 33, bh = 22, x0 = 27, y0 = 26;
  s.text(art === 'h' ? 'Hiragana' : 'Katakana', x0, 18, 20, '#111', 'left', true); ['a','i','u','e','o'].forEach((v,i) => s.text(v, x0+i*bw+bw/2, 24, 9, '#c8452e', 'center'));
  const z = (k: { z: string; ro: string }, r: number, c: number) => { const x = x0+c*bw, y = y0+r*bh; s.kasten(x,y,bw,bh,'#d5dad9'); s.zeichen(k.z, x+3, y+1.5, 19, {w:3.4}); s.text(k.ro, x+bw-3, y+bh-3.5, 11, '#555', 'right'); };
  Rh.forEach((r, i) => { const a = K.filter(k => k.r === r), sp = r === 'ya' ? [0,2,4] : r === 'wa' ? [0,4] : [0,1,2,3,4]; sp.forEach((c, j) => z(a[j], i, c)); });
  z(K.find(k => k.ro === 'n')!, 10, 0);
  s.text('Strichdaten: KanjiVG (CC BY-SA 3.0)', 198, 290, 6.5, '#999', 'right'); return [s];
}
export function blattKarten(ks: Karte[]) {
  const seiten: Seite[] = [], b = 93, h = 54;
  for (let p = 0; p < ks.length; p += 10) {
    const v = new Seite(), r = new Seite(), teil = ks.slice(p, p+10);
    for (const s of [v, r]) { for (let i = 0; i <= 2; i++) s.linie(R+i*b, 8, R+i*b, 289, '#b5bcba', .15, [2,2]); for (let i = 0; i <= 5; i++) s.linie(6, 13.5+i*h, 204, 13.5+i*h, '#b5bcba', .15, [2,2]); }
    teil.forEach((k, i) => {
      const x = R + (i%2)*b, y = 13.5 + Math.floor(i/2)*h, rx = R + (1-i%2)*b, t = k.ja, g = Math.min(32, 80/t.length);
      v.wort(t, x + (b-g*t.length)/2, y + (h-g)/2, g, {w:3.4});
      r.text(k.de, rx+b/2, y+h/2 - (k.typ === 'kana' ? -2 : 5), k.typ === 'kana' ? 28 : Math.min(17, 330/k.de.length), '#111', 'center', true);
      if (k.typ !== 'kana') { const kg = Math.min(9, 78/k.l.length); r.wort(k.l, rx+(b-kg*k.l.length)/2, y+h/2+1, kg, {w:3.6, f:'#333'}); r.text(roma(k.l) + (k.typ === 'kanji' ? ' = ' + k.bsp!.de : ''), rx+b/2, y+h/2+17, 10, '#666', 'center'); }
    });
    seiten.push(v, r);
  }
  return seiten;
}
export function blattKalli(cs: string[], o: Optionen) {
  const jeSeite = o.kalli, seiten: Seite[] = []; const L: number[] = { 1: [1,1,170], 2: [1,2,132], 4: [2,2,88], 6: [2,3,88] }[jeSeite]!;
  for (let p = 0; p < cs.length; p += jeSeite) {
    const s = new Seite(), [sp, ze, g] = L, x0 = H0 + (HB-sp*g)/2, y0 = 12 + (270-ze*g)/2;
    cs.slice(p, p+jeSeite).forEach((c, i) => { const sx = sp-1-Math.floor(i/ze), x = x0+sx*g, y = y0+(i%ze)*g; s.zelle(x, y, g, o.gitter === 'leer' ? '' : o.gitter);
      if (o.umriss) s.pinsel(c, x+g*.05, y+g*.05, g*.9, {f:null, rand:grau(Math.min(o.hell, 90)), w:.25}); else s.pinsel(c, x+g*.05, y+g*.05, g*.9, {f:grau(o.hell)}); });
    seiten.push(s);
  }
  return seiten;
}
export function blattManuskript(text: string, o: Optionen) { /* Genkō yōshi: senkrecht, von rechts nach links */
  const g = 13, ab = 4.5, sp = 10, ze = 20, x0 = H0 + (HB - sp*(g+ab))/2, y0 = 20, cs = [...text.replace(/[ \n]/g,'')], seiten: Seite[] = [];
  for (let p = 0; p < Math.max(1, Math.ceil(cs.length/200)); p++) { const s = new Seite(); s.kopf('Manuskriptpapier', !p);
    for (let c = 0; c < sp; c++) for (let r = 0; r < ze; r++) { const x = x0+(sp-1-c)*(g+ab), y = y0+r*g; s.kasten(x,y,g,g,'#c9a59d',.15); if (!r) s.kasten(x+g,y0,ab,g*ze,'#e3cbc5',.12); const z = cs[p*200+c*ze+r]; if (z) { const k = 'ゃゅょっャュョッ。、'.includes(z); s.zeichen(z, x+g*(k ? .2 : .08), y+g*(k ? -.02 : .06), g*.86, {f:grau(o.hell), w:o.dick}); } }
    seiten.push(s); }
  return seiten;
}

/* ---------- Ordner: Registerblätter, Kontrollblatt, Jahresblatt. Links bleiben 22 mm frei zum Lochen. ---------- */
const TINTE = '#1b1917', KARMIN = '#a3142d', LINKS = 22, RECHTS = 190;
export interface Register { z: string; t: string; info: string; liste: string[]; spalten?: string[] }
/** Reiter am rechten Rand, von Blatt zu Blatt tiefer. Dazu eine Liste zum Abhaken mit Platz für Daten. */
export function blattRegister(rs: Register[]) {
  return rs.map((r, i) => { const s = new Seite(), h = 40, y = 18 + i * 44;
    s.flaeche(196, y, 14, h, KARMIN); [...r.z].forEach((c, k) => s.zeichen(c, 198.5, y + h / 2 - r.z.length * 4.5 + k * 9, 9, { f: '#ffffff', w: 6 }));
    s.zeichen([...r.z][0], LINKS - 2, 20, 46, { f: TINTE, w: 5 }); s.text(`${i + 1}  ${r.t}`, 72, 42, 26, TINTE, 'left', true); s.text(r.info, 72, 52, 10.5, '#625d56');
    const sa = r.spalten ?? ['Erstes Blatt', 'Bestes Blatt'], zwei = r.liste.length > 24, sp = zwei ? 2 : 1, b = zwei ? 82 : RECHTS - LINKS, je = Math.ceil(r.liste.length / sp), zh = Math.min(8.4, 192 / Math.max(je, 1)), y0 = 86;
    for (let k = 0; k < sp; k++) { const x = LINKS + k * (b + 6); sa.forEach((t, n) => s.text(t, x + b - 12 - (sa.length - 1 - n) * 24, y0 - 3, 8, '#625d56', 'center')); s.linie(x, y0, x + b, y0, TINTE, .3); }
    r.liste.forEach((t, k) => { const x = LINKS + Math.floor(k / je) * (b + 6), yy = y0 + (k % je + 1) * zh; s.kasten(x, yy - zh / 2 - 2, 4, 4, '#8d877e', .25); s.text(t, x + 7, yy - zh / 2 + 1.3, zwei ? 8.5 : 10.5, TINTE); sa.forEach((_, n) => s.linie(x + b - 23 - n * 24, yy - 1.4, x + b - 2 - n * 24, yy - 1.4, '#8d877e')); });
    return s; });
}
/** Einmal im Monat dieselben Zeichen aus dem Kopf schreiben. Die Vorlage ist klein und lässt sich nach hinten falten. */
export function blattKontrolle(cs: string[], gitter: string) {
  const s = new Seite(), g = 42; cs = cs.slice(0, 4); s.text('Kontrollblatt', LINKS, 22, 20, TINTE, 'left', true); s.text('Datum', 140, 22, 9, '#625d56'); s.linie(152, 22.6, RECHTS, 22.6, '#8d877e');
  s.text('Schau die kleine Vorlage kurz an. Decke sie zu und schreibe jedes Zeichen dreimal aus dem Kopf.', LINKS, 30, 9.5, '#625d56');
  cs.forEach((c, i) => { const y = 38 + i * (g + 6); s.zeichen(c, LINKS, y + 8, 22, { w: 3.6 }); for (let k = 0; k < 3; k++) s.zelle(RECHTS - (3 - k) * (g + 3) + 3, y, g, gitter); });
  const y = 38 + cs.length * (g + 6) + 6; s.text('Das ist gelungen', LINKS, y, 10, TINTE, 'left', true); s.text('Darauf achte ich im nächsten Monat', 109, y, 10, TINTE, 'left', true); for (let k = 1; k <= 3; k++) { s.linie(LINKS, y + k * 9, 101, y + k * 9, '#c3bcb0'); s.linie(109, y + k * 9, RECHTS, y + k * 9, '#c3bcb0'); } return [s];
}
/** Zwölf Monate auf einem Blatt: pro Monat jedes Zeichen einmal. */
export function blattJahr(cs: string[], gitter: string) {
  const s = new Seite(); cs = cs.slice(0, 4); const M = ['Jan.', 'Feb.', 'März', 'April', 'Mai', 'Juni', 'Juli', 'Aug.', 'Sept.', 'Okt.', 'Nov.', 'Dez.'], g = Math.min(19, 160 / (cs.length * 2)); s.text('Mein Schreibjahr', LINKS, 22, 20, TINTE, 'left', true); s.text('Jahr', 152, 22, 9, '#625d56'); s.linie(161, 22.6, RECHTS, 22.6, '#8d877e'); s.text('Jeden Monat ein Mal, ohne Radieren. Im Dezember siehst du, was sich verändert hat.', LINKS, 30, 9.5, '#625d56');
  for (let h = 0; h < 2; h++) { const x0 = LINKS + h * 90; cs.forEach((c, i) => s.zeichen(c, x0 + i * (g + .6) + g * .2, 37, g * .6, { w: 4, f: KARMIN })); for (let m = 0; m < 6; m++) { const y = 56 + m * 38; s.text(M[h * 6 + m], x0, y - 2, 10, TINTE, 'left', true); s.linie(x0 + 14, y - 1.6, x0 + 40, y - 1.6, '#c3bcb0'); cs.forEach((_, i) => s.zelle(x0 + i * (g + .6), y, g, gitter)); } } return [s];
}

/** Kleine Seitenzahl unten in der Mitte, zum Beispiel «2 / 5». Einzelblätter bleiben ohne Zahl. */
export function nummeriere(seiten: Seite[]) { if (seiten.length > 1) seiten.forEach((s, i) => s.text(`${i + 1} / ${seiten.length}`, 105, 291.8, 7, '#8d877e', 'center')); return seiten; }
/** Beidseitiger Druck: Jede zweite Seite ist eine Rückseite, dort wandert der Heftrand nach rechts. */
export function heften(seiten: Seite[]) { const dx = 2 * H0 + HB - 210; seiten.forEach((s, i) => { if (i % 2) for (const q of s.o) if (q.a === 'l') { q.x1 -= dx; q.x2 -= dx; } else q.x -= dx; }); return seiten; }
/** Registerblätter tragen den Reiter am Rand und brauchen eine leere Rückseite. */
export const leereRuecken = (seiten: Seite[]) => seiten.flatMap(s => [s, new Seite()]);

/* Ausgabe */
const n2 = (v: number) => +v.toFixed(2);
export function alsSVG(s: Seite) {
  return `<svg viewBox="0 0 210 297" class="a4" role="img" aria-label="Vorschau A4">` + s.o.map(q => {
    const d = q.dash ? ` stroke-dasharray="${q.dash}"` : '';
    if (q.a === 'l') return `<path d="M${n2(q.x1)} ${n2(q.y1)}L${n2(q.x2)} ${n2(q.y2)}" stroke="${q.f}" stroke-width="${q.w}"${d}/>`;
    if (q.a === 'f') return `<rect x="${n2(q.x)}" y="${n2(q.y)}" width="${n2(q.b)}" height="${n2(q.h)}" fill="${q.f}"/>`;
    if (q.a === 'r') return `<rect x="${n2(q.x)}" y="${n2(q.y)}" width="${n2(q.b)}" height="${n2(q.h)}" fill="none" stroke="${q.f}" stroke-width="${q.w}"${d}/>`;
    if (q.a === 't') return `<text x="${n2(q.x)}" y="${n2(q.y)}" font-size="${n2(q.pt*.3528)}" fill="${q.f}" text-anchor="${({ left: 'start', center: 'middle', right: 'end' } as Record<string, string>)[q.al]}"${q.fett ? ' font-weight="700"' : ''}>${esc(q.t)}</text>`;
    if (q.a === 'z') return `<path transform="translate(${n2(q.x)} ${n2(q.y)}) scale(${q.k.toFixed(4)})" d="${(q.s as Pfad[]).map(pfad).join('')}" fill="none" stroke="${q.f}" stroke-width="${q.w}" stroke-linecap="round" stroke-linejoin="round"/>`;
    return `<path transform="translate(${n2(q.x)} ${n2(q.y)}) scale(${q.k.toFixed(4)})" d="${PINSEL[q.c as string].map(p => p[0]+p.slice(1).join(' ')).join('')}" fill="${q.f || 'none'}"${q.rand ? ` stroke="${q.rand}" stroke-width="${q.w/q.k}"` : ''}/>`;
  }).join('') + '</svg>';
}
/** Legt die Seiten für den Browserdruck bereit. Auf dem Bildschirm bleibt der Bogen unsichtbar. */
export function legeBogen(seiten: Seite[] | null) { document.querySelector('.druckbogen')?.remove(); if (!seiten?.length) return; const d = document.createElement('div'); d.className = 'druckbogen'; d.setAttribute('aria-hidden', 'true'); d.innerHTML = seiten.map(alsSVG).join(''); document.body.append(d); }
/** Öffnet den Druckdialog. false = dieser Rahmen lässt ihn nicht zu (so in Claude). */
export async function drucke(seiten: Seite[]): Promise<boolean> {
  legeBogen(seiten); await document.fonts?.ready; let ging = false; const ja = () => { ging = true; }; addEventListener('beforeprint', ja);
  try { print(); } catch { /* gesperrt */ } for (let i = 0; i < 8 && !ging; i++) await new Promise(r => setTimeout(r, 100)); removeEventListener('beforeprint', ja); return ging;
}
/** auto = Das PDF bittet beim Öffnen gleich um den Druckdialog. Chrome und Acrobat tun das, die Vorschau auf dem Mac nicht. */
export async function alsPDF(seiten: Seite[], titel: string, auto = false): Promise<Blob> {
  const { jsPDF } = await import('jspdf'); const D = new jsPDF({ unit: 'mm', format: 'a4', compress: true }); D.setProperties({title:titel}); D.setLineCap('round'); D.setLineJoin('round');
  seiten.forEach((s, i) => { if (i) { D.addPage(); D.setLineCap('round'); D.setLineJoin('round'); }
    for (const q of s.o) {
      if (q.a === 'l' || q.a === 'r') { D.setDrawColor(q.f); D.setLineWidth(q.w); D.setLineDashPattern(q.dash || [], 0); q.a === 'l' ? D.line(q.x1,q.y1,q.x2,q.y2) : D.rect(q.x,q.y,q.b,q.h); }
      else if (q.a === 'f') { D.setFillColor(q.f); D.rect(q.x, q.y, q.b, q.h, 'F'); }
      else if (q.a === 't') { D.setTextColor(q.f); D.setFontSize(q.pt); D.setFont('helvetica', q.fett ? 'bold' : 'normal'); D.text(q.t.replace(/[–—]/g,'-'), q.x, q.y, {align:q.al}); }
      else if (q.a === 'z') { D.setDrawColor(q.f); D.setLineWidth(q.w*q.k); D.setLineDashPattern([], 0); const X = (v: number) => q.x+v*q.k, Y = (v: number) => q.y+v*q.k;
        for (const t of q.s) { D.moveTo(X(t[0]),Y(t[1])); for (let j = 2; j < t.length; j += 6) D.curveTo(X(t[j]),Y(t[j+1]),X(t[j+2]),Y(t[j+3]),X(t[j+4]),Y(t[j+5])); D.stroke(); } }
      else { const X = (v: number) => q.x+v*q.k, Y = (v: number) => q.y+v*q.k; D.setLineDashPattern([], 0);
        for (const p of PINSEL[q.c] as any[][]) p[0] === 'M' ? D.moveTo(X(p[1]),Y(p[2])) : p[0] === 'L' ? D.lineTo(X(p[1]),Y(p[2])) : p[0] === 'C' ? D.curveTo(X(p[1]),Y(p[2]),X(p[3]),Y(p[4]),X(p[5]),Y(p[6])) : D.close();
        if (q.f) { D.setFillColor(q.f); D.fill(); } else { D.setDrawColor(q.rand); D.setLineWidth(q.w); D.stroke(); } }
    } });
  if (auto) D.autoPrint({ variant: 'non-conform' });
  return D.output('blob');
}
