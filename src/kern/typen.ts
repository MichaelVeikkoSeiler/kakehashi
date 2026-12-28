import type { Artikel } from '../inhalt/kultur';
export type Koennen = 'lesen' | 'verstehen' | 'schreiben';
export const KOENNEN: Koennen[] = ['lesen', 'verstehen', 'schreiben'];
/** b = Fach 0–7, d = fällig am (JJJJ-MM-TT), t = letzte Änderung */
export interface Lernstand { b: number; d: string; ok: number; no: number; t: number }
export type Kartenstand = Partial<Record<Koennen, Lernstand>>;
export interface Karte {
  id: string; typ: 'kana' | 'kanji' | 'wort'; ja: string; l: string; de: string;
  m?: string; art?: 'h' | 'k'; r?: string; on?: string; kun?: string; bsp?: { k: string; l: string; de: string }; g?: string; t?: string; satz?: { l: string; k: string; de: string }; etappe?: number;
}
export interface EigenesWort { l: string; k: string; de: string; t: number; weg?: boolean }
export type Bereich = 'kultur' | 'geschichte' | 'bahn';
/** Von Claude geschriebenes Thema. links = Quellen mit Adresse, zeit = entstanden am. */
export interface Thema extends Artikel { bereich: Bereich; links: { t: string; u: string }[]; zeit: number; weg?: boolean }
export type Stimme = 'referenz' | 'claude' | 'geraet';
export interface Einstellungen { umschrift: boolean; tempo: number; ziel: number; thema: 'auto' | 'hell' | 'dunkel'; spracheErlaubt: boolean; links: boolean; nurStift: boolean; neigung: boolean; druck: Record<string, unknown>; quiz: Record<string, string>; sicherung: number; stimme: Stimme; nachschub: boolean; klaenge: 'aus' | 'leise' | 'normal'; t: number }
export interface Stand { version: 1; karten: Record<string, Kartenstand>; tage: Record<string, number>; eigene: Record<string, EigenesWort>; ein: Einstellungen; kurse: Record<string, number>; wegWerke: Record<string, number>; themen: Record<string, Thema>; orte: Record<string, Lernstand> }
/** p: x, y (Anteil der Blattbreite), Druck 0–1, Zeit in ms, Neigung 0–1 */
export type Punkt = [number, number, number, number, number];
export interface Strich { w: 'pinsel' | 'fude' | 'stift' | 'radierer'; g: number; f: number; tr: number; n: number; p: Punkt[] }
export type Format = 'quadrat' | 'vier' | 'hanshi';
/** Digitales Blatt oder gescanntes Papier. Bei Papier bleibt die unveränderte Aufnahme in «original». t = letzte Änderung. */
export interface Werk { id: string; datum: number; zeichen: string; notiz: string; format: Format; striche: Strich[]; bild: Blob; quelle?: 'digital' | 'papier'; original?: Blob; sammlung?: string; material?: string; favorit?: boolean; t?: number }
