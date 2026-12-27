/* Abgleich über das Claude-Konto: Lernstand in kleinen Dokumenten, Bilder als eigene Dateien. Alles liegt in deinem privaten Bereich.
   Jedes Gerät behält eine vollständige Kopie. Beim Abgleich wird zusammengeführt, nie blind ersetzt. */
import { hol } from './plattform';
import { abonniere, holeStand, holeWerke, sichereWerk, uebernimm } from './speicher';
import { leer, lies, vereine } from './stand';
import type { Stand, Werk } from './typen';

const TEILE = 8;
const fach = (id: string) => { let h = 0; for (const c of id) h = (h * 31 + c.codePointAt(0)!) >>> 0; return h % TEILE; };
/** Gleiche Inhalte ergeben auf jedem Gerät denselben Text. Sonst würden sich zwei Geräte endlos überschreiben. */
export const fest = (x: unknown): string => JSON.stringify(x, (_, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => a < b ? -1 : 1)) : v);
/** Zerlegt den Stand, weil ein Dokument höchstens 256 KB fasst. Einstellungen, die zum Gerät gehören, bleiben hier. */
export function zerlege(s: Stand): Record<string, string> {
  const k: Stand['karten'][] = Array.from({ length: TEILE }, () => ({})); for (const [id, v] of Object.entries(s.karten)) k[fach(id)][id] = v;
  const { nurStift: _a, links: _b, thema: _c, ...ein } = s.ein; void _a; void _b; void _c;
  const themen = Object.fromEntries(Object.values(s.themen).map(t => ['stand-' + t.id, fest({ version: 1, karten: {}, themen: { [t.id]: t } })]));
  return { ...themen, ...Object.fromEntries(k.map((karten, i) => ['stand-' + i, fest({ version: 1, karten })])), 'stand-rest': fest({ version: 1, karten: {}, tage: s.tage, eigene: s.eigene, kurse: s.kurse, wegWerke: s.wegWerke, orte: s.orte, ein }) };
}
export function fuege(t: Record<string, string>): Stand | null { let s: Stand | null = null; for (const j of Object.values(t)) { let x: Stand | null = null; try { x = lies(JSON.parse(j)); } catch { /* übergehen */ } if (x) s = vereine(s ?? leer(), x); } return s; }

export interface Korrektur { id: string; art: string; text: string; ort: string; zusammenhang: string; geraet: string; zeit: number; status: string; antwort: string; bild?: string }
type DB = any; let db: DB = null, dateien: any = null, ich = '', fern: Record<string, string> = {}, bereit = false;
let sage: (t: string, an: boolean) => void = () => {};
const pfadId = (id: string) => id.replace(/[^A-Za-z0-9_.~:@+-]/g, '_').slice(0, 180) || '_';
let reihe: Promise<void> = Promise.resolve(), uhr: ReturnType<typeof setTimeout> | undefined;
const nacheinander = (f: () => Promise<void>) => reihe = reihe.then(f).catch((e: any) => { sage(e?.code === 'quota_exceeded' ? 'Der Speicher im Konto ist voll. Lösche alte Werke oder sichere sie als ZIP.' : 'Gerade nicht erreichbar. Deine Daten sind hier gesichert und folgen später.', true); });
const zeit = () => 'Abgeglichen um ' + new Date().toLocaleTimeString('de-CH', { hour: '2-digit', minute: '2-digit' }) + '.';

async function schreibeStand() { if (!bereit) return; for (const [k, j] of Object.entries(zerlege(holeStand()))) if (fern[k] !== j) { await db.doc(`data/users/${ich}/${k}`).set({ json: j }); fern[k] = j; } }
const blob = async (id: string, typ: string) => { const r = await fetch('/_blob/' + id); if (!r.ok) throw new Error('Bild'); const b = await r.blob(); return b.type ? b : new Blob([b], { type: typ }); };
async function werkeAbgleichen() {
  const liste = db.collection(`data/users/${ich}/lists/werke`), s = await liste.limit(1000).get(); if (s.metadata?.fromCache) return;
  const weg = holeStand().wegWerke, hier = new Map(holeWerke().map(w => [w.id, w])), da = new Map<string, any>(s.docs.map((d: any) => [String(d.data().id), d.data()]));
  for (const [id, d] of da) {
    if (weg[id]) { await liste.doc(pfadId(id)).delete(); for (const k of ['bild', 'original', 'striche']) if (typeof d[k] === 'string' && dateien) await dateien.delete(d[k]).catch(() => {}); continue; }
    const w = hier.get(id); if (w && (w.t ?? 1) >= d.t) continue; const t = (x: unknown) => typeof x === 'string' ? x : '', meta = { id, datum: Number(d.datum) || Date.now(), zeichen: t(d.zeichen), notiz: t(d.notiz), sammlung: t(d.sammlung), material: t(d.material), favorit: !!d.favorit, quelle: d.quelle === 'papier' ? 'papier' as const : 'digital' as const, format: (['quadrat', 'vier', 'hanshi'].includes(d.format) ? d.format : 'quadrat') as Werk['format'], t: Number(d.t) || 1 };
    if (w) { await sichereWerk({ ...w, ...meta }); continue; }
    try { const striche = d.striche ? await (await fetch('/_blob/' + d.striche)).json() : []; await sichereWerk({ ...meta, bild: await blob(d.bild, 'image/png'), striche: Array.isArray(striche) ? striche : [], ...(d.original ? { original: await blob(d.original, 'image/jpeg') } : {}) }); } catch { /* beim nächsten Abgleich nochmals */ }
  }
  for (const w of holeWerke()) { const d = da.get(w.id); if (weg[w.id] || (d && d.t >= (w.t ?? 1)) || (!d && !dateien)) continue;
    const { bild, original, striche, ...meta } = w, lade = async (b: Blob, type: string) => (await dateien.upload(b, { type })).id as string;
    const ids = d ? { bild: d.bild, original: d.original ?? '', striche: d.striche ?? '' } : { bild: await lade(bild, bild.type || 'image/png'), original: original ? await lade(original, original.type || 'image/jpeg') : '', striche: striche.length ? await lade(new Blob([JSON.stringify(striche)]), 'application/json') : '' };
    await liste.doc(pfadId(w.id)).set({ ...meta, t: w.t ?? 1, ...ids }); }
}
export const gleicheKontoAb = () => nacheinander(async () => { if (!bereit) return; sage('Gleicht ab …', true); await schreibeStand(); await werkeAbgleichen(); sage(zeit(), true); });

/** Verbindet mit dem Konto und bleibt verbunden. Änderungen anderer Geräte treffen von selbst ein. */
export async function starteKonto(melde: typeof sage): Promise<void> {
  sage = melde; const [d, u, a] = await Promise.all([hol('db'), hol('user'), hol('assets')]); if (!d || !u) { sage('In dieser Ansicht ist kein Abgleich möglich. Öffne die App im Browser, angemeldet bei Claude.', false); return; }
  ich = await u.id().catch(() => '') ?? ''; if (!ich) { sage('Melde dich bei Claude an, dann wird abgeglichen.', false); return; } db = d; dateien = a; sage('Verbindet …', true); let eigen = false;
  db.collection('data/users/' + ich).onSnapshot((s: any) => { if (s.metadata?.fromCache || s.metadata?.hasPendingWrites) return; nacheinander(async () => {
    const neu: Record<string, string> = {}; for (const x of s.docs) if (/^stand-/.test(x.id)) neu[x.id] = String(x.data().json ?? ''); const erst = !bereit; if (!erst && Object.keys(neu).every(k => fern[k] === neu[k])) return;
    fern = neu; const f = fuege(neu); eigen = true; if (f) await uebernimm(f); eigen = false; bereit = true; await schreibeStand(); if (erst) await werkeAbgleichen(); sage(zeit(), true); }); },
    () => sage('Die Verbindung ist unterbrochen. Lade die Seite neu, deine Daten sind hier gesichert.', true));
  db.collection(`data/users/${ich}/lists/werke`).onSnapshot((s: any) => { if (bereit && !s.metadata?.fromCache && !s.metadata?.hasPendingWrites) nacheinander(werkeAbgleichen); }, () => {});
  abonniere(() => { if (eigen || !bereit) return; clearTimeout(uhr); uhr = setTimeout(gleicheKontoAb, 2500); });
  document.addEventListener('visibilitychange', () => { if (bereit) { clearTimeout(uhr); gleicheKontoAb(); } });
}

/* ---------- Korrekturen an Claude: ein Eintrag pro Meldung, nur für den Besitzer lesbar ---------- */
export const kannMelden = async () => !!(db ?? await hol('db'));
export async function meldeKorrektur(k: Omit<Korrektur, 'id' | 'zeit' | 'status' | 'antwort' | 'bild'>, bild?: File) { const d = db ?? await hol('db'); if (!d) throw new Error('kein Konto'); const a = bild ? dateien ?? await hol('assets') : null; const id = bild && a ? (await a.upload(bild, { type: bild.type })).id : ''; await d.collection('korrekturen').add({ ...k, zeit: Date.now(), status: 'offen', antwort: '', bild: id }); }
export function hoereKorrekturen(f: (k: Korrektur[]) => void): () => void { let aus = () => {}, weg = false; (async () => { const d = db ?? await hol('db'); if (!d || weg) return; aus = d.collection('korrekturen').orderBy('zeit', 'desc').limit(100).onSnapshot((s: any) => f(s.docs.map((x: any) => { const v = x.data(), t = (y: unknown) => typeof y === 'string' ? y : ''; return { id: x.id, art: t(v.art), text: t(v.text), ort: t(v.ort), zusammenhang: t(v.zusammenhang), geraet: t(v.geraet), zeit: Number(v.zeit) || 0, status: t(v.status), antwort: t(v.antwort), bild: t(v.bild) }; })), () => {}); })(); return () => { weg = true; aus(); }; }
export const loescheKorrektur = async (id: string) => { await (db ?? await hol('db'))?.doc('korrekturen/' + id).delete(); };
