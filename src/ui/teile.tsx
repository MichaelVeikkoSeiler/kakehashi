import { useEffect, useRef, useState, type ReactNode } from 'react';
import { sag } from '../kern/plattform';
import { holeStand } from '../kern/speicher';

const I: Record<string, string> = {
  start: 'M3 11 12 4l9 7M6 10v10h12V10', schrift: 'M4 7h16M12 3v4M7 11c2 5 6 8 11 10M17 11c-2 5-6 8-11 10', sprache: 'M4 5h16v11H10l-5 4v-4H4z', atelier: 'M19 3c-6 3-10 8-11 12l2 2c4-1 8-6 9-14zM8 15c-3 0-3 4-5 5 3 1 7 0 7-3', japan: 'M3 6c6 2 12 2 18 0M5 11h14M7 7v14M17 7v14', drucken: 'M7 8V3h10v5M7 17H4V8h16v9h-3M7 14h10v7H7z', einstellungen: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4',
  ton: 'M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 0 1 0 7M19 6a9 9 0 0 1 0 12', zu: 'M5 5l14 14M19 5 5 19', mikro: 'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3', zurueck: 'M9 6 4 11l5 5M4 11h10a6 6 0 0 1 0 12', vor: 'm15 6 5 5-5 5M20 11H10a6 6 0 0 0 0 12', blatt: 'M6 3h9l4 4v14H6zM15 3v4h4M12.500 10v6M9.500 13h6', voll: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5', regler: 'M4 8h10M18 8h2M4 16h2M10 16h10M16 6v4M8 14v4',
  pinsel: 'M12 2v9M9 11h6l-1 5c0 2-2 3-2 6-1-3-2-4-2-6z', fude: 'M10 2h4v13l-2 7-2-7zM10 15h4', stift: 'M14 4l6 6L9 21H3v-6z', radierer: 'M9 20l-5-5L14 5l6 6-9 9zM9 10l6 6M8 20h12',
};
export const Icon = ({ n }: { n: string }) => <svg viewBox="0 0 24 24" className="ic" aria-hidden="true"><path d={I[n]} /></svg>;
export const Ja = ({ children, k }: { children: ReactNode; k?: string }) => <span lang="ja" className={k}>{children}</span>;

let setzMeldung: (t: string) => void = () => {};
export const melde = (t: string) => setzMeldung(t);
export function Meldung() { const [t, set] = useState(''), uhr = useRef<ReturnType<typeof setTimeout>>(undefined); useEffect(() => { setzMeldung = x => { set(x); clearTimeout(uhr.current); uhr.current = setTimeout(() => set(''), 4500); }; }, []); return <div className={'melde' + (t ? ' an' : '')} role="status">{t}</div>; }
export const vorlesen = (t: string, langsam = false) => { if (!sag(t, langsam ? .6 : holeStand().ein.tempo)) melde('Auf diesem Gerät gibt es keine japanische Stimme.'); };
export const Ton = ({ t }: { t: string }) => <button type="button" className="icon" onClick={() => vorlesen(t)} aria-label="Anhören"><Icon n="ton" /></button>;
export const Schalter = ({ an, setze, children }: { an: boolean; setze: (x: boolean) => void; children: ReactNode }) => <label className="schalter"><input type="checkbox" role="switch" checked={an} onChange={e => setze(e.target.checked)} /><span>{children}</span></label>;
export const Balken = ({ w, t }: { w: number; t: string }) => <div className="balken" role="progressbar" aria-label={t} aria-valuenow={Math.round(w * 100)} aria-valuemax={100}><i style={{ width: w * 100 + '%' }} /></div>;
export function Blatt({ kopf, zu, children, name }: { kopf: ReactNode; zu: () => void; children: ReactNode; name: string }) {
  const r = useRef<HTMLDialogElement>(null); useEffect(() => { const d = r.current!; if (!d.open) d.showModal(); return () => d.close(); }, []);
  return <dialog ref={r} aria-label={name} onCancel={e => { e.preventDefault(); zu(); }}><div className="d-kopf">{kopf}<button type="button" className="icon" onClick={zu} aria-label="Schliessen"><Icon n="zu" /></button></div><div className="d-body">{children}</div></dialog>;
}
export type Auswahl = [string, string | [string, string][]][];
export const Waehler = ({ opt, ...p }: { opt: Auswahl } & React.SelectHTMLAttributes<HTMLSelectElement>) => <select {...p}>{opt.map(([k, t]) => Array.isArray(t) ? <optgroup key={k} label={k}>{t.map(([a, b]) => <option key={a} value={a}>{b}</option>)}</optgroup> : <option key={k} value={k}>{t}</option>)}</select>;
