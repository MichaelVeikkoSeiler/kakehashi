import { useEffect, useState } from 'react';
import { basis } from './plattform';
import type { Pfad } from './strichpruefung';

export const STR: Record<string, Pfad[]> = {};
const lade = async (f: string) => { const r = await fetch(basis('data/' + f)); if (!r.ok) throw new Error(f); for (const [c, s] of await r.json() as [string, Pfad[]][]) STR[c] = s; };
let grund: Promise<void> | null = null, mehr: Promise<void> | null = null;
export const grundStriche = () => grund ??= lade('striche.json').catch(e => { grund = null; throw e; });
export const mehrStriche = () => mehr ??= lade('striche-mehr.json').catch(e => { mehr = null; throw e; });
/** Lädt die Striche eines Zeichens. undefined = lädt, null = nicht vorhanden. */
export function useStriche(z: string): Pfad[] | null | undefined {
  const [s, set] = useState<{ z: string; p: Pfad[] | null }>();
  useEffect(() => { let da = true; (async () => { try { await grundStriche(); if (!STR[z] && /[一-龯]/.test(z)) await mehrStriche(); } catch { /* unten null */ } if (da) set({ z, p: STR[z] ?? null }); })(); return () => { da = false; }; }, [z]);
  return s?.z === z ? s.p : STR[z];
}
export type Pinselpfad = (string | number)[][];
let pinsel: Promise<Record<string, Pinselpfad>> | null = null;
export const pinselVorlagen = () => pinsel ??= fetch(basis('data/pinsel.json')).then(r => r.json()).catch(e => { pinsel = null; throw e; });
