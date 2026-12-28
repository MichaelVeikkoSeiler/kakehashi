import { effekt, pinselKlang } from '../kern/effekte';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ART } from '../kern/karten';
import { sichereWerk, stelle, useStand, zaehle } from '../kern/speicher';
import { inVorschau, speichereDatei } from '../kern/plattform';
import { pinselVorlagen, useStriche, type Pinselpfad } from '../kern/striche';
import { pfad, pruefeZeichen, type Ort } from '../kern/strichpruefung';
import type { Format, Strich } from '../kern/typen';
import { Icon, Schalter, korrektur, melde } from '../ui/teile';
import { fingerFrage } from '../ui/finger';
import { holeEntwurf, merkeEntwurf } from './entwurf';
import { verbinde } from './eingabe';
import { alsPNG, FARBEN, maleAlle, Maler, VERHAELTNIS } from './pinsel';

type Vorlage = 'pinsel' | 'linie' | 'keine';
const WERKZEUG: [Strich['w'], string, number][] = [['pinsel', 'Pinsel', .085], ['fude', 'Pinselstift', .035], ['stift', 'Stift', .012], ['radierer', 'Radierer', .07]];
const GITTER = [['kreuz', 'Kreuz'], ['stern', 'Kreuz und Diagonalen'], ['neun', 'Neun Felder'], ['leer', 'Keine']];
const RAND = .07;

export default function Schreibansicht({ start, zu }: { start: string; zu: () => void }) {
  const { ein } = useStand(); const [alt] = useState(() => { const e = holeEntwurf(); return e?.z === start ? e : null; }), [z, setZ] = useState(start); const S = useStriche(z || 'あ');
  const [w, setW] = useState<Strich['w']>('pinsel'), [gr, setGr] = useState<Record<string, number>>({}), [farbe, setFarbe] = useState(0), [tr, setTr] = useState(.25);
  const [format, setFormat] = useState<Format>(alt?.format ?? 'quadrat'), [gitter, setGitter] = useState('kreuz'), [vor, setVor] = useState<Vorlage>(start ? 'pinsel' : 'keine'), [nr, setNr] = useState(false), [lauf, setLauf] = useState(0);
  const [optionen, setOptionen] = useState(false), [urteil, setUrteil] = useState<string[] | null>(null), [stand, setStand] = useState({ n: alt?.s.length ?? 0, r: 0 }), [frage, setFrage] = useState(false);
  const [P, setP] = useState<Record<string, Pinselpfad> | null>(null);
  const wurzel = useRef<HTMLDivElement>(null), platz = useRef<HTMLDivElement>(null), blatt = useRef<HTMLDivElement>(null), lein = useRef<HTMLCanvasElement>(null);
  const striche = useRef<Strich[]>(alt?.s ?? []), weg = useRef<Strich[]>([]), gesichert = useRef(0);
  const g = gr[w] ?? WERKZEUG.find(x => x[0] === w)![2];
  const jetzt = useRef({ w, g, farbe, tr, ein }); jetzt.current = { w, g, farbe, tr, ein };
  const ort = useRef({ z, format }); ort.current = { z, format };
  const sync = () => { merkeEntwurf({ ...ort.current, s: striche.current }); setStand({ n: striche.current.length, r: weg.current.length }); };
  const neu = useCallback(() => { const c = lein.current; if (!c) return; const x = c.getContext('2d')!; x.clearRect(0, 0, c.width, c.height); maleAlle(x, striche.current, c.width); }, []);

  useEffect(() => { pinselVorlagen().then(setP).catch(() => {}); }, []);
  /* Blatt so gross wie möglich, scharf auf hochauflösenden Displays */
  useEffect(() => {
    const passe = () => { const p = platz.current!, b = blatt.current!, c = lein.current!, v = VERHAELTNIS[format], W = Math.floor(Math.min(p.clientWidth - 16, (p.clientHeight - 16) / v)); b.style.width = W + 'px'; b.style.height = Math.round(W * v) + 'px'; const d = Math.min(devicePixelRatio || 1, 2.5); c.width = Math.round(W * d); c.height = Math.round(W * v * d); neu(); };
    const ro = new ResizeObserver(passe); ro.observe(platz.current!); passe(); return () => ro.disconnect();
  }, [format, neu]);
  /* Seite dahinter ruht, solange geschrieben wird */
  useEffect(() => { const a = document.documentElement; a.classList.add('schreibt'); wurzel.current?.focus(); return () => { a.classList.remove('schreibt'); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); }; }, []);
  useEffect(() => {
    let s: Strich | null = null, m: Maler | null = null, k: ReturnType<typeof pinselKlang> = null; const c = lein.current!, x = c.getContext('2d')!;
    return verbinde(c, () => ({ nurStift: jetzt.current.ein.nurStift, neigung: jetzt.current.ein.neigung }), {
      beginn(p, radier) { const j = jetzt.current; setUrteil(null); s = { w: radier ? 'radierer' : j.w, g: j.g, f: j.farbe, tr: j.tr, n: Math.floor(Math.random() * 1e9), p: [p] }; m = new Maler(x, s, c.width); m.punkt(p); k?.ende(); k = pinselKlang(); k?.zieh(p); },
      weiter(p) { if (s && m) { k?.zieh(p); s.p.push(p); m.punkt(p); } },
      ende() { k?.ende(); k = null; if (s && m) { m.ende(); striche.current.push(s); weg.current = []; sync(); } s = m = null; },
      abbruch() { k?.ende(); k = null; s = m = null; neu(); },
      stiftErkannt() { if (!jetzt.current.ein.nurStift) { stelle({ nurStift: true }); melde('Stift erkannt. Finger und Handballen werden ignoriert.'); } }, fingerIgnoriert: fingerFrage,
    });
  }, [neu]);
  const zurueck = () => { const s = striche.current.pop(); if (s) weg.current.push(s); neu(); sync(); setUrteil(null); };
  const vorwaerts = () => { const s = weg.current.pop(); if (s) striche.current.push(s); neu(); sync(); };
  const leeren = () => { if (!striche.current.length) return; weg.current = [...striche.current].reverse(); striche.current = []; neu(); sync(); setUrteil(null); };
  const schliesse = () => { if (striche.current.length && gesichert.current !== striche.current.length) setFrage(true); else zu(); };
  const sichern = async () => { if (!striche.current.length) return false; try { const s = structuredClone(striche.current); await sichereWerk({ id: crypto.randomUUID?.() ?? String(Date.now() + Math.random()), datum: Date.now(), zeichen: z, notiz: '', format, striche: s, quelle: 'digital', bild: await alsPNG(s, format, 1400) }); gesichert.current = s.length; merkeEntwurf(null); zaehle(); effekt('stempel'); melde('In deinen Werken gesichert.'); return true; } catch { melde('Sichern ging nicht. Speichere das Blatt als PNG.'); return false; } };
  const png = async () => { if (!striche.current.length) return; const ok = await speichereDatei(await alsPNG(striche.current, format, 2400), `Kakehashi ${ART['j:' + z]?.de.split(',')[0] ?? 'Blatt'} ${new Date().toISOString().slice(0, 10)}.png`.replace(/[^\wäöüÄÖÜ .-]/g, '')); melde(ok ? 'PNG gespeichert.' : 'Speichern ging nicht.'); };
  const pruefe = () => { if (S) setUrteil(pruefeZeichen(striche.current.filter(s => s.w !== 'radierer').map(s => s.p.map(p => [(p[0] - RAND) / (1 - 2 * RAND) * 109, (p[1] - RAND) / (1 - 2 * RAND) * 109] as Ort)), S)); };
  const taste = (e: React.KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? vorwaerts() : zurueck(); } else if (e.key === 'Escape') { if (optionen) setOptionen(false); else schliesse(); } };
  const voll = () => { if (document.fullscreenElement) document.exitFullscreen(); else wurzel.current?.requestFullscreen?.().catch(() => melde('Vollbild geht in diesem Browser nicht.')); };
  const pfadP = z && P?.[z]?.map(p => p[0] + p.slice(1).join(' ')).join('');
  const felder = format === 'vier' ? [[0, 0], [.5, 0], [0, .5], [.5, .5]] : format === 'hanshi' ? [[0, .18]] : [[0, 0]], fg = format === 'vier' ? .5 : 1;
  const v = VERHAELTNIS[format];

  return <div className={'schreib' + (ein.links ? ' links' : '')} ref={wurzel} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Schreibansicht" onKeyDown={taste}>
    <div className="s-kopf"><button className="icon" onClick={schliesse} aria-label="Schliessen"><Icon n="zu" /></button>
      <div className="s-titel">{z && <><span lang="ja">{z}</span> <span>{ART['j:' + z]?.de ?? ART['k:' + z]?.de ?? ''}</span></>}</div>
      <button className="icon" onClick={zurueck} disabled={!stand.n} aria-label="Rückgängig"><Icon n="zurueck" /></button><button className="icon" onClick={vorwaerts} disabled={!stand.r} aria-label="Wiederholen"><Icon n="vor" /></button>
      <button className="icon" onClick={leeren} disabled={!stand.n} aria-label="Neues Blatt"><Icon n="blatt" /></button><button className="icon nur-gross" onClick={voll} aria-label="Vollbild"><Icon n="voll" /></button></div>
    <div className="s-werk" role="toolbar" aria-label="Werkzeuge">{WERKZEUG.map(([k, t]) => <button key={k} className="werkzeug" aria-pressed={w === k} onClick={() => setW(k)}><Icon n={k} /><span>{t}</span></button>)}<button className="werkzeug" aria-expanded={optionen} onClick={() => setOptionen(!optionen)}><Icon n="regler" /><span>Mehr</span></button></div>
    <div className="s-platz" ref={platz}><div className="s-blatt" ref={blatt}>
      <svg viewBox={`0 0 100 ${100 * v}`} aria-hidden="true">{felder.map(([x, y], i) => <g key={i} transform={`translate(${x * 100} ${y * 100}) scale(${fg})`}>
        {gitter !== 'leer' && <g className="s-gitter"><rect width="100" height="100" />{gitter === 'neun' ? <path d="M33.3 0V100M66.7 0V100M0 33.3H100M0 66.7H100" /> : <path d={'M50 0V100M0 50H100' + (gitter === 'stern' ? 'M0 0L100 100M100 0L0 100' : '')} />}</g>}
        {vor === 'pinsel' && pfadP && <path className="s-pinsel" d={pfadP} transform={`translate(${RAND * 100} ${RAND * 100}) scale(${(1 - 2 * RAND) / 10})`} />}
        {z && S && (vor === 'linie' || (vor === 'pinsel' && P && !pfadP)) && <g className="s-linie" transform={`translate(${RAND * 100} ${RAND * 100}) scale(${(1 - 2 * RAND) * 100 / 109})`}>{S.map((s, k) => <path key={k} d={pfad(s)} />)}</g>}
        {z && S && lauf > 0 && <g key={lauf} className="s-lauf" transform={`translate(${RAND * 100} ${RAND * 100}) scale(${(1 - 2 * RAND) * 100 / 109})`}>{S.map((s, k) => <path key={k} d={pfad(s)} pathLength={1} style={{ animationDelay: k * .75 + 's, ' + (S.length * .75 + 1) + 's' }} />)}</g>}
        {z && S && nr && <g className="s-nr" transform={`translate(${RAND * 100} ${RAND * 100}) scale(${(1 - 2 * RAND) * 100 / 109})`}>{S.map((s, k) => <g key={k}><circle cx={s[0]} cy={s[1]} r="3.4" /><text x={s[0]} y={s[1] + 1.7}>{k + 1}</text></g>)}</g>}
      </g>)}</svg><canvas ref={lein} aria-label="Schreibfläche" /></div></div>
    {optionen && <div className="s-mehr"><div className="kopfzeile"><h2>Blatt und Werkzeug</h2><button className="icon" onClick={() => setOptionen(false)} aria-label="Optionen schliessen"><Icon n="zu" /></button></div>
      <label>Strichstärke<input type="range" min={.006} max={.16} step={.002} value={g} onChange={e => setGr({ ...gr, [w]: +e.target.value })} /></label>
      {w === 'pinsel' && <label>Pinsel, von nass bis trocken<input type="range" min={0} max={1} step={.05} value={tr} onChange={e => setTr(+e.target.value)} /></label>}
      <div className="reihe" role="group" aria-label="Tusche">{['Tusche', 'Helle Tusche', 'Karminrot'].map((t, i) => <button key={t} className="farbe" aria-pressed={farbe === i} onClick={() => setFarbe(i)}><i style={{ background: FARBEN[i] }} />{t}</button>)}</div>
      <label>Zeichen<input value={z} lang="ja" maxLength={2} placeholder="Ein Zeichen" onChange={e => { const n = [...e.target.value].at(-1) ?? ''; setZ(n); setUrteil(null); setLauf(0); if (n && vor === 'keine') setVor('pinsel'); }} /></label>
      <label>Vorlage<select value={vor} onChange={e => setVor(e.target.value as Vorlage)}><option value="pinsel">Pinselschrift, wo vorhanden</option><option value="linie">Feine Linie</option><option value="keine">Keine, auswendig oder frei</option></select></label>
      <label>Blatt<select value={format} onChange={e => { if (striche.current.length) { melde('Sichere oder leere zuerst das Blatt.'); return; } setFormat(e.target.value as Format); }}><option value="quadrat">Ein grosses Feld</option><option value="vier">Vier Felder</option><option value="hanshi">Hochformat, wie Hanshi-Papier</option></select></label>
      <label>Hilfslinien<select value={gitter} onChange={e => setGitter(e.target.value)}>{GITTER.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></label>
      <Schalter an={nr} setze={setNr}>Strichanfänge nummerieren</Schalter><Schalter an={ein.nurStift} setze={x => stelle({ nurStift: x })}>Nur Stift, Hand darf aufliegen</Schalter><Schalter an={ein.neigung} setze={x => stelle({ neigung: x })}>Stiftneigung nutzen</Schalter><Schalter an={ein.links} setze={x => stelle({ links: x })}>Linkshändig</Schalter>{inVorschau && <button onClick={() => korrektur(`Atelier, Zeichen ${z || 'frei'}, Werkzeug ${w}, Stärke ${g.toFixed(3)}, trocken ${tr}`)}><Icon n="fahne" />Pinsel oder Stift korrigieren</button>}</div>}
    {urteil && <div className="s-urteil" role="status"><b>Einschätzung</b><ul>{urteil.map(u => <li key={u}>{u}</li>)}</ul><p className="leise">Verglichen mit der Regelschrift. Freie Kalligrafie darf abweichen.</p></div>}
    {frage && <div className="s-urteil" role="alertdialog" aria-label="Blatt sichern?"><b>Dieses Blatt ist noch nicht gesichert.</b><div className="reihe"><button className="haupt" onClick={async () => { if (await sichern()) zu(); else setFrage(false); }}>Sichern</button><button onClick={() => { merkeEntwurf(null); zu(); }}>Verwerfen</button><button onClick={() => setFrage(false)}>Weiterschreiben</button></div></div>}
    <div className="s-fuss">{z && S && <><button onClick={() => { setLauf(lauf + 1); }}>Vormachen</button>{format === 'quadrat' && <button onClick={pruefe} disabled={!stand.n}>Prüfen</button>}</>}<button onClick={png} disabled={!stand.n}>PNG</button><button className="haupt" onClick={sichern} disabled={!stand.n}>Sichern</button></div>
  </div>;
}
