import { createPortal } from 'react-dom';
import { kompakt } from '../kern/geraet';
import { effekt, stelleGarten, useGarten } from '../kern/effekte';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { sag, sagFolge, tonhoehe } from '../kern/plattform';
import { silben } from '../kern/umschrift';
import { holeStand } from '../kern/speicher';

const I: Record<string, string> = {
  start: 'M3 11 12 4l9 7M6 10v10h12V10', schrift: 'M4 7h16M12 3v4M7 11c2 5 6 8 11 10M17 11c-2 5-6 8-11 10', sprache: 'M4 5h16v11H10l-5 4v-4H4z', atelier: 'M19 3c-6 3-10 8-11 12l2 2c4-1 8-6 9-14zM8 15c-3 0-3 4-5 5 3 1 7 0 7-3', japan: 'M3 6c6 2 12 2 18 0M5 11h14M7 7v14M17 7v14', drucken: 'M7 8V3h10v5M7 17H4V8h16v9h-3M7 14h10v7H7z', einstellungen: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4',
  ton: 'M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 0 1 0 7M19 6a9 9 0 0 1 0 12', zu: 'M5 5l14 14M19 5 5 19', mikro: 'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3', zurueck: 'M9 6 4 11l5 5M4 11h10a6 6 0 0 1 0 12', vor: 'm15 6 5 5-5 5M20 11H10a6 6 0 0 0 0 12', blatt: 'M6 3h9l4 4v14H6zM15 3v4h4M12.500 10v6M9.500 13h6', voll: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5', regler: 'M4 8h10M18 8h2M4 16h2M10 16h10M16 6v4M8 14v4',
  teilen: 'M12 15V3M7.500 7.500 12 3l4.500 4.500M6 11H5v10h14V11h-1', fahne: 'M5 21V4M5 5c5-3 8 3 14 0v9c-6 3-9-3-14 0', kamera: 'M4 8h3l2-3h6l2 3h3v11H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', stern: 'm12 3 2.700 5.800 6.300.7-4.700 4.300 1.300 6.200-5.600-3.200L6.400 20l1.300-6.200L3 9.500l6.300-.7z', drehen: 'M20 12a8 8 0 1 1-3-6.200M20 3v5h-5',
  pinsel: 'M12 2v9M9 11h6l-1 5c0 2-2 3-2 6-1-3-2-4-2-6z', fude: 'M10 2h4v13l-2 7-2-7zM10 15h4', stift: 'M14 4l6 6L9 21H3v-6z', radierer: 'M9 20l-5-5L14 5l6 6-9 9zM9 10l6 6M8 20h12',
};
export const Icon = ({ n }: { n: string }) => <svg viewBox="0 0 24 24" className="ic" aria-hidden="true"><path d={I[n]} /></svg>;
export const Ja = ({ children, k }: { children: ReactNode; k?: string }) => <span lang="ja" className={k}>{children}</span>;

type Tat = { t: string; f: () => void };
let setzMeldung: (t: string, k?: Tat) => void = () => {};
export const melde = (t: string, k?: Tat) => setzMeldung(t, k);
export function Meldung() { const [m, set] = useState<{ t: string; k?: Tat } | null>(null), [an, setAn] = useState(false), uhr = useRef<ReturnType<typeof setTimeout>>(undefined); useEffect(() => { setzMeldung = (t, k) => { set({ t, k }); setAn(true); clearTimeout(uhr.current); uhr.current = setTimeout(() => setAn(false), k ? 7000 : 4500); }; }, []); return <div className={'melde' + (an ? ' an' : '')} role="status">{m?.t}{m?.k && an && <button onClick={() => { m.k!.f(); setAn(false); }}>{m.k.t}</button>}</div>; }
export const vorlesen = (t: string, langsam = false) => { const e = holeStand().ein; sag(t, langsam ? .6 : e.tempo, e.stimme).then(ok => { if (!ok) melde('Dafür gibt es keine Tonspur und auf diesem Gerät keine japanische Stimme.'); }); };
export const vorlesenFolge = (t: string[]) => { const e = holeStand().ein; void sagFolge(t, e.tempo, e.stimme); };
export const Ton = ({ t }: { t: string }) => <button type="button" className="icon" onClick={() => vorlesen(t)} aria-label="Anhören"><Icon n="ton" /></button>;
/** Reiter als Noren: Stoffbahnen, wie sie am Eingang japanischer Läden hängen. */
export function Reiter({ seite, teile, jetzt }: { seite: string; teile: string[][]; jetzt: string }) {
  const r = useRef<HTMLElement>(null); useEffect(() => { r.current?.querySelector<HTMLElement>('[aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'center' }); }, [jetzt]);
  return <nav className="noren" aria-label="Bereiche dieser Seite" ref={r}>{teile.map(([k, z, t], i) => <a key={k} href={'#' + seite + (i ? '-' + k : '')} aria-current={jetzt === k ? 'page' : undefined}><span lang="ja" aria-hidden="true">{z}</span>{t}</a>)}</nav>;
}
/** Jede Silbe mit Umschrift zum Erlesen, darüber der Tonhöhenverlauf, falls er bekannt ist. Antippen spricht die Silbe. */
export function Melodie({ t, l }: { t: string; l: string }) {
  const { s: m, regeln } = silben(l), h = tonhoehe(t), z = h.replace(/\|/g, ''), da = z.length === m.length && z.length > 1; if (m.length < 2) return null;
  const b = 38, y = (c: string) => c === 'H' ? 8 : 24, o = da ? 0 : -30; let i = -1; const p: string[] = []; if (da) for (const c of h) { if (c === '|') { p.push('|'); continue; } i++; p.push(`${p.length && p[p.length - 1] !== '|' ? 'L' : 'M'}${i * b + b / 2} ${y(c)}`); }
  return <><svg className="melodie" viewBox={`0 0 ${m.length * b} ${72 + o}`} style={{ width: m.length * b }} role="img" aria-label={'Silben: ' + m.map(x => x.r).join(', ') + (da ? '. Tonhöhe: ' + [...z].map(c => c === 'H' ? 'hoch' : 'tief').join(', ') : '')}><path d={p.filter(x => x !== '|').join('')} />{da && [...z].map((c, k) => <circle key={k} cx={k * b + b / 2} cy={y(c)} r="3.6" />)}{m.map((x, k) => <g key={k} className={x.ton ? 'hoerbar' : undefined} onClick={x.ton ? () => vorlesen(x.ton!) : undefined}><rect x={k * b} y={32 + o} width={b} height="40" /><text x={k * b + b / 2} y={48 + o} lang="ja">{x.k}</text><text x={k * b + b / 2} y={66 + o} className={x.anders ? 'laut anders' : 'laut'}>{x.r}</text></g>)}</svg>{regeln.length > 0 && <ul className="regeln">{regeln.map(r => <li key={r}>{r}</li>)}</ul>}</>;
}
export const Schalter = ({ an, setze, children }: { an: boolean; setze: (x: boolean) => void; children: ReactNode }) => <label className="schalter"><input type="checkbox" role="switch" checked={an} onChange={e => setze(e.target.checked)} /><span>{children}</span></label>;
export const Balken = ({ w, t }: { w: number; t: string }) => <div className="balken" role="progressbar" aria-label={t} aria-valuenow={Math.round(w * 100)} aria-valuemax={100}><i style={{ width: w * 100 + '%' }} /></div>;
/** Öffnet die Korrekturmeldung, von jeder Stelle der App aus. */
export const korrektur = (zusammenhang: string) => dispatchEvent(new CustomEvent('korrektur', { detail: zusammenhang }));
export function Blatt({ kopf, zu, children, name, ohneFahne }: { kopf: ReactNode; zu: () => void; children: ReactNode; name: string; ohneFahne?: boolean }) {
  const r = useRef<HTMLDialogElement>(null); useEffect(() => { const d = r.current!; if (!d.open) { d.showModal(); effekt('blatt'); } return () => d.close(); }, []);
  return <dialog ref={r} aria-label={name} onCancel={e => { e.preventDefault(); zu(); }}><div className="d-kopf">{kopf}{!ohneFahne && <button type="button" className="icon" onClick={() => korrektur(`${name}: ${r.current?.querySelector('.d-body')?.textContent?.slice(0, 300) ?? ''}`)} aria-label="Korrektur melden"><Icon n="fahne" /></button>}<button type="button" className="icon" onClick={zu} aria-label="Schliessen"><Icon n="zu" /></button></div><div className="d-body">{children}</div></dialog>;
}
export type Auswahl = [string, string | [string, string][]][];
type Wahlfeld = { opt: Auswahl; value: string; onChange: (e: { target: { value: string } }) => void };
/** Auswahlfeld. Android öffnet dafür eine bildschirmfüllende Liste, deshalb kommt dort und auf Handys eine eigene, kompakte Auswahl. */
export const Waehler = (p: Wahlfeld) => kompakt() ? <Kurzwahl {...p} /> : <select value={p.value} onChange={p.onChange}>{p.opt.map(([k, t]) => Array.isArray(t) ? <optgroup key={k} label={k}>{t.map(([a, b]) => <option key={a} value={a}>{b}</option>)}</optgroup> : <option key={k} value={k}>{t}</option>)}</select>;
function Kurzwahl({ opt, value, onChange }: Wahlfeld) {
  const [titel, setTitel] = useState<string | null>(null), r = useRef<HTMLDialogElement>(null), k = useRef<HTMLButtonElement>(null); useEffect(() => { const d = r.current; if (titel === null || !d) return; d.showModal(); d.querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'center' }); return () => d.close(); }, [titel]);
  const lose = opt.filter((o): o is [string, string] => !Array.isArray(o[1])), gruppen: [string, [string, string][]][] = [...(lose.length ? [['', lose] as [string, [string, string][]]] : []), ...opt.filter((o): o is [string, [string, string][]] => Array.isArray(o[1]))];
  const zu = () => { setTitel(null); k.current?.focus(); }, name = gruppen.flatMap(g => g[1]).find(o => o[0] === value)?.[1] ?? '';
  return <><button type="button" className="kurzwahl" ref={k} aria-haspopup="dialog" onClick={() => setTitel(k.current?.closest('label')?.firstChild?.textContent ?? 'Auswahl')}>{name}</button>
    {titel !== null && createPortal(<dialog ref={r} className="auswahl" aria-label={titel} onCancel={e => { e.preventDefault(); e.stopPropagation(); zu(); }} onClick={e => { e.stopPropagation(); if (e.target === r.current) zu(); }}><div><div className="auswahl-kopf"><b>{titel}</b><button type="button" className="icon" onClick={zu} aria-label="Schliessen"><Icon n="zu" /></button></div>{gruppen.map(([g, l]) => <div key={g} role="group" aria-label={g || titel}>{g && <p>{g}</p>}<div>{l.map(([a, b]) => <button type="button" key={a} aria-pressed={a === value} onClick={() => { zu(); if (a !== value) onChange({ target: { value: a } }); }}>{g && b.startsWith(g + ': ') ? b.slice(g.length + 2) : b}</button>)}</div></div>)}</div></dialog>, document.body)}</>;
}

/** Schaltet den leisen Gartenklang im Hintergrund. */
export function Gartenklang() { const an = useGarten(); return <button type="button" aria-pressed={an} onClick={() => stelleGarten(!an)}><Icon n="ton" />Gartenklang</button>; }
