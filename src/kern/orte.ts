import { ORTE, type Ort } from '../inhalt/orte';
import { mische, tag } from './lernsystem';
import type { Stand } from './typen';
/** zeig = kennenlernen, wo = antippen, blind = antippen ohne Punkte, was = benennen */
export interface Frage { art: 'zeig' | 'wo' | 'blind' | 'was'; o: Ort; wahl?: Ort[]; nochmals?: boolean }
export const drei = (o: Ort, aus: Ort[]) => mische([o, ...mische(aus.filter(x => x.id !== o.id)).slice(0, 2)]);
/** Immer vier Orte zeigen und gleich abfragen, am Schluss alle gemischt. */
export function kurs(orte: Ort[]): Frage[] {
  const o: Frage[] = []; for (let i = 0; i < orte.length; i += 4) { const g = orte.slice(i, i + 4); o.push(...g.map(x => ({ art: 'zeig' as const, o: x })), ...mische(g).map(x => ({ art: 'wo' as const, o: x }))); }
  return [...o, ...mische(orte).map(x => ({ art: 'was' as const, o: x, wahl: drei(x, orte) })), ...(orte.length > 4 ? mische(orte).map(x => ({ art: 'wo' as const, o: x })) : [])];
}
/** Freie Abfrage: antippen und benennen gemischt. Drei Antworten immer aus derselben Art. */
export const abfrage = (orte: Ort[], n: number): Frage[] => mische(orte).slice(0, n).map((o, i) => i % 3 === 2 ? { art: 'was', o, wahl: drei(o, orte.filter(x => !x.xy === !o.xy)) } : { art: 'wo', o });
export const faelligeOrte = (s: Stand, jetzt = new Date()) => Object.entries(s.orte).filter(([id, l]) => ORTE[id] && l.d <= tag(jetzt)).sort((a, b) => a[1].b - b[1].b).map(([id]) => ORTE[id]);
/** Wer eine Stadt schon ein paarmal traf, bekommt keine Punkte mehr zu sehen. */
export const auffrischen = (s: Stand, orte: Ort[]): Frage[] => orte.map(o => ({ art: o.xy && (s.orte[o.id]?.b ?? 0) >= 2 ? 'blind' as const : 'wo' as const, o }));
/** Ein Kartenpunkt entspricht in der Mitte Japans rund 4,6 Kilometern. */
export const km = (a: [number, number], b: [number, number]) => Math.round(Math.hypot(a[0] - b[0], a[1] - b[1]) * 4.6 / 10) * 10;
export const NAH_KM = 80;
