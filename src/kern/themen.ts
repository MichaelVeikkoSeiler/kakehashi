/* Neue Themen für «Japan»: Claude schreibt sie mit Websuche und Quellen. Abgeschlossene bleiben im Archiv. */
import { useSyncExternalStore } from 'react';
import { BAHN } from '../inhalt/eisenbahn';
import { GESCHICHTE } from '../inhalt/geschichte';
import { KULTUR, type Artikel } from '../inhalt/kultur';
import { hol, inVorschau } from './plattform';
import { holeStand, setzeThema } from './speicher';
import type { Bereich, Stand, Thema } from './typen';

export const BEREICHE: Record<Bereich, string> = { kultur: 'Kultur', geschichte: 'Geschichte', bahn: 'Eisenbahn' };
const FEST: Record<Bereich, Artikel[]> = { kultur: KULTUR, geschichte: GESCHICHTE, bahn: BAHN };
/** So viele offene Themen sollen pro Bereich immer bereitliegen. */
export const VORRAT = 4;
const eigene = (s: Stand, b: Bereich) => Object.values(s.themen).filter(t => !t.weg && t.bereich === b).sort((x, y) => y.zeit - x.zeit);
/** Neue Themen zuerst, danach die festen. */
export const alleThemen = (s: Stand, b: Bereich): Artikel[] => [...eigene(s, b), ...FEST[b]];
export const offene = (s: Stand, b: Bereich) => alleThemen(s, b).filter(a => !s.kurse[a.id]);
export const archiv = (s: Stand) => (Object.keys(BEREICHE) as Bereich[]).flatMap(b => alleThemen(s, b).filter(a => s.kurse[a.id]).map(a => ({ a, b, t: s.kurse[a.id] }))).sort((x, y) => y.t - x.t);

const IDEEN: Record<Bereich, string> = { kultur: 'Gärten, Architektur, Kalligrafie, Gestaltung, Handwerk, Essen, Feste, Alltag, Geografie, Literatur, Musik', geschichte: 'Epochen, Personen, Städte, Handel, Kunst, Alltag früher, Beziehungen zu den Nachbarn', bahn: 'Strecken, Fahrzeuge, Bahnhöfe, Technik, Betrieb, Lokalbahnen, Güterverkehr, Gestaltung, Bahnkultur' };
export const auftragThema = (b: Bereich, wunsch: string, schon: string[]) => `Schreibe ein kurzes Lesestück auf Deutsch für eine Lern-App über Japan. Bereich: ${BEREICHE[b]} (zum Beispiel ${IDEEN[b]}).
${wunsch ? `Gewünschtes Thema der lesenden Person: «${wunsch}». Bleib bei Japan.` : 'Wähle selbst ein konkretes, überraschendes Thema, kein Überblicksthema.'}
Diese Themen gibt es schon, wiederhole keines davon: ${schon.join('; ')}.
Recherchiere im Web und stütze jede Tatsache auf verlässliche Quellen (Museen, Behörden, Universitäten, Fachverlage, grosse Medien). Lass weg, was du nicht belegen kannst. Schreibe sachlich und differenziert, ohne Klischees, und benenne umstrittene Punkte als umstritten.
Stil: Schweizer Rechtschreibung ohne Eszett, einfache klare Sätze, du-Form, keine Werbesprache. Japanische Begriffe mit Kanji und Hepburn-Umschrift in Klammern beim ersten Mal. Formuliere eigenständig, kopiere keine Sätze.
Antworte nur mit JSON: {"titel":"höchstens 40 Zeichen","kanji":"genau ein passendes Kanji","absaetze":["drei Absätze mit je 200 bis 420 Zeichen"],"tipp":"ein praktischer oder überraschender Hinweis, ein bis zwei Sätze","fragen":[{"frage":"…","richtig":"…","falsch":["…","…"]}],"quellen":[{"titel":"Name der Quelle","url":"https://…"}]}
Genau drei Fragen, die der Text beantwortet. Die drei Antworten einer Frage sind ähnlich lang und verschieden. Zwei bis vier Quellen, die du wirklich geöffnet oder gefunden hast.`;

const text = (x: unknown, max: number) => typeof x === 'string' ? x.replace(/ß/g, 'ss').replace(/\s+/g, ' ').trim().slice(0, max) : '';
/** Nimmt nur vollständige Themen mit Quellen an. */
export function liesThema(x: any, b: Bereich, id: string, t: number): Thema | null {
  const p = Array.isArray(x?.absaetze) ? x.absaetze.map((y: unknown) => text(y, 900)).filter(Boolean).slice(0, 4) : [], titel = text(x?.titel, 70), j = [...text(x?.kanji, 8)].find(c => /[一-龯]/.test(c)) ?? '和';
  const q = (Array.isArray(x?.fragen) ? x.fragen : []).map((f: any) => [text(f?.frage, 220), text(f?.richtig, 140), text(f?.falsch?.[0], 140), text(f?.falsch?.[1], 140)]).filter((f: string[]) => f.every(Boolean) && new Set(f.slice(1)).size === 3).slice(0, 3);
  const links = (Array.isArray(x?.quellen) ? x.quellen : []).map((l: any) => ({ t: text(l?.titel, 90), u: typeof l?.url === 'string' && /^https:\/\/[^\s"<>]+$/.test(l.url) ? l.url.slice(0, 400) : '' })).filter((l: { t: string; u: string }) => l.t && l.u).slice(0, 5);
  return titel && p.length >= 2 && q.length === 3 && links.length ? { id, t: titel, j, thema: 'Kultur', p, tipp: text(x?.tipp, 400), q, bereich: b, links, zeit: t } : null;
}

export interface Schreibt { bereich: Bereich | null; t: string } let lage: Schreibt = { bereich: null, t: '' }; const H = new Set<() => void>(), setze = (x: Schreibt) => { lage = x; H.forEach(h => h()); };
export const useSchreibt = () => useSyncExternalStore(h => { H.add(h); return () => { H.delete(h); }; }, () => lage);
export const kannSchreiben = inVorschau;
export async function schreibeThema(b: Bereich, wunsch = ''): Promise<boolean> {
  if (!inVorschau || lage.bereich) return false; setze({ bereich: b, t: '' });
  try {
    const s = await hol('sample'); if (!s) throw { code: 'not_granted' }; if (!(await s.limits?.().catch(() => null))?.webSearch) { setze({ bereich: null, t: 'Ohne Websuche schreibe ich keine neuen Themen, denn sie brauchen Belege. Versuche es im Browser.' }); return false; }
    const x = await s.json(auftragThema(b, wunsch.slice(0, 120), (Object.keys(BEREICHE) as Bereich[]).flatMap(k => alleThemen(holeStand(), k).map(a => a.t))), { webSearch: true }), jetzt = Date.now(), th = liesThema(x, b, 'n-' + jetzt.toString(36) + Math.random().toString(36).slice(2, 6), jetzt); if (!th) throw { code: 'format' };
    setzeThema(th); setze({ bereich: null, t: `Neu: ${th.t}` }); return true;
  } catch (e: any) { setze({ bereich: null, t: e?.code === 'rate_limited' ? 'Gerade zu viele Anfragen. Versuche es später nochmals.' : e?.code === 'not_granted' ? 'Du hast Claude für diese App nicht erlaubt.' : 'Das Thema wurde nicht fertig. Versuche es nochmals.' }); return false; }
}
/** Füllt nach einem Abschluss auf, wenn zu wenig Offenes bereitliegt. */
export const fuelleAuf = (b: Bereich) => { const s = holeStand(); if (s.ein.nachschub && offene(s, b).length < VORRAT) void schreibeThema(b); };
