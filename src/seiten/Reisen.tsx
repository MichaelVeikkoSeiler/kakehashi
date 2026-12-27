import { useEffect, useRef, useState } from 'react';
import { SZENEN, type Szene } from '../inhalt/reisen';
import { mische } from '../kern/lernsystem';
import { sag } from '../kern/plattform';
import { frageClaude, useServer, type Antwort } from '../kern/server';
import { FEHLER, hoer, kannHoeren } from '../kern/sprache';
import { holeStand, lerne, stelle, useStand, zaehle } from '../kern/speicher';
import { roma } from '../kern/umschrift';
import { Blatt, Icon, Ja, Ton, melde, vorlesen } from '../ui/teile';
import type { Ablauf } from '../App';

export function Reisen({ sprich }: Ablauf) {
  const s = useStand(), v = useServer(), [sz, setSz] = useState<Szene | null>(null);
  return <div className="stapel"><p>Alltagsszenen zum Durchspielen. Du hörst dein Gegenüber und wählst die passende Antwort. Danach sprichst du sie nach.</p><div className="szenen">{SZENEN.map(x => <button key={x.id} onClick={() => setSz(x)}><Ja>{x.j}</Ja><b>{x.t}</b><span className="leise">{s.kurse['sz-' + x.id] ? 'gespielt' : x.wer}</span></button>)}</div>
    <h2>Zutaten und Reisewörter</h2><p>Im Reiter «Wörter» findest du die Themen Zutaten, Reise und Eisenbahn, auch als Lernkarten zum Ausdrucken.</p>{v.dialog && <Gespraech />}
    {sz && <Spiel key={sz.id} s={sz} zu={() => setSz(null)} sprich={sprich} />}</div>;
}
function Spiel({ s, zu, sprich }: { s: Szene; zu: () => void; sprich: Ablauf['sprich'] }) {
  const [i, setI] = useState(0), [wahl, setWahl] = useState<number | null>(null), [gut, setGut] = useState(0), z = s.z[i], [folge] = useState(() => s.z.map(x => mische(x.ich.map((_, k) => k)))), ende = useRef<HTMLDivElement>(null);
  useEffect(() => { if (z) vorlesen(z.er.k); else lerne('sz-' + s.id); }, [i]); useEffect(() => { ende.current?.scrollIntoView({ block: 'nearest' }); }, [i, wahl]);
  const T = ({ x, du }: { x: { l: string; k: string; de: string }; du?: boolean }) => <div className={du ? 'du' : 'er'}><div><Ja>{x.k.replace(/ /g, '')}</Ja><span className="klein">{roma(x.l)}</span>{x.de}</div><Ton t={x.k} /></div>;
  const r = z?.ich.find(x => x.ok), g = wahl !== null ? z.ich[wahl] : null;
  return <Blatt name={s.t} zu={zu} kopf={<h2>{s.t}</h2>}><p className="leise links">{s.wer}. {s.info}</p><div className="chat">{s.z.slice(0, i).map((x, k) => <div key={k} className="paar"><T x={x.er} /><T x={x.ich.find(y => y.ok)!} du /></div>)}{z && <><T x={z.er} />{g?.ok && <T x={g} du />}</>}</div>
    {z ? g?.ok ? <div className="reihe mitte"><button onClick={() => sprich({ l: r!.l, k: r!.k, de: r!.de })}><Icon n="mikro" />Nachsprechen</button><button className="haupt" autoFocus onClick={() => { setI(i + 1); setWahl(null); }}>Weiter</button></div> : <div className="antworten">{folge[i].map(k => { const x = z.ich[k]; return <button key={k} className={wahl === k ? 'no' : ''} onClick={() => { zaehle(); if (x.ok) { if (wahl === null) setGut(gut + 1); vorlesen(x.k); } setWahl(k); }}><span><Ja>{x.k.replace(/ /g, '')}</Ja><span className="klein">{roma(x.l)}</span></span></button>; })}</div> : <><h2>{gut} von {s.z.length} auf Anhieb</h2><p>Spiel die Szene morgen nochmals, dann ohne auf die Umschrift zu schauen.</p><button className="haupt" onClick={zu}>Zurück</button></>}
    {g && !g.ok && <div className="loesung" role="status"><b>{g.de}</b><p>{g.grund}</p></div>}<div ref={ende} /></Blatt>;
}
type Zeile = { du: string } | { f: string } | Antwort;
function Gespraech() {
  const [s, setS] = useState(-1), [v, setV] = useState<Zeile[]>([]), [w, setW] = useState(false), [t, setT] = useState(''), [an, setAn] = useState(false), lauf = useRef(0), stopp = useRef<(() => void) | null>(null);
  useEffect(() => () => { stopp.current?.(); lauf.current++; }, []);
  const rede = async (n: number, bis: Zeile[]) => { const l = ++lauf.current; setV(bis); setW(true); let a: Zeile; try { a = await frageClaude(SZENEN[n].wer + ', ' + SZENEN[n].t, bis.map(x => 'du' in x ? 'Lernende Person: ' + x.du : 'ja' in x ? 'Du: ' + x.ja : '').filter(Boolean).join('\n')); const e = holeStand().ein; sag(a.ja, e.tempo, 'geraet'); } catch (e: any) { a = { f: e.status === 429 || e.code === 'rate_limited' ? 'Für den Moment sind genug Dialoge geführt. Versuche es später.' : 'Keine Antwort erhalten. Sende nochmals.' }; } if (l !== lauf.current) return; setW(false); setV([...bis, a]); };
  const mik = () => { if (stopp.current) { stopp.current(); return; } if (!holeStand().ein.spracheErlaubt) { melde('Der Browser schickt die Aufnahme meist an seinen Hersteller.', { t: 'Erlauben', f: () => stelle({ spracheErlaubt: true }) }); return; } const aus = () => { stopp.current = null; setAn(false); }; setAn(true); try { stopp.current = hoer({ zwischen: setT, fertig: a => { aus(); setT(a[0]); }, fehler: f => { aus(); melde(FEHLER[f] ?? 'Das hat nicht geklappt.'); } }); } catch { aus(); } };
  return <section className="stapel"><h2>Freies Gespräch mit Claude</h2><p>Wähle eine Szene und schreib oder sprich frei. Claude spielt dein Gegenüber und korrigiert dich. Dein Text geht dafür an Anthropic.</p><div className="reihe">{SZENEN.slice(1, 8).concat(SZENEN[11]).map(x => { const n = SZENEN.indexOf(x); return <button key={x.id} aria-pressed={s === n} onClick={() => { setS(n); rede(n, []); }}>{x.t}</button>; })}</div>
    {s >= 0 && <><div className="chat" aria-live="polite">{v.map((x, i) => 'du' in x ? <div key={i} className="du"><div>{x.du}</div></div> : 'f' in x ? <div key={i} className="er"><div>{x.f}</div></div> : <div key={i} className="er"><div><Ja>{x.ja}</Ja><span className="klein">{x.romaji}</span>{x.de}{x.korrektur && <p className="korr"><b>Zu deinem Satz:</b> {x.korrektur}</p>}{x.idee && <p className="korr">Mögliche Antwort: {x.idee}</p>}</div><button className="icon" aria-label="Anhören" onClick={() => sag(x.ja, holeStand().ein.tempo, 'geraet')}><Icon n="ton" /></button></div>)}{w && <div className="er"><div>schreibt …</div></div>}</div>
      <form className="reihe" onSubmit={e => { e.preventDefault(); if (!t.trim() || w) return; zaehle(); rede(s, [...v, { du: t.trim() }]); setT(''); }}><input style={{ flex: 1 }} value={t} maxLength={300} onChange={e => setT(e.target.value)} placeholder="Japanisch, Umschrift oder Deutsch" aria-label="Deine Antwort" autoComplete="off" />{kannHoeren && <button type="button" className={'icon' + (an ? ' haupt' : '')} onClick={mik} aria-label="Antwort sprechen"><Icon n="mikro" /></button>}<button className="haupt">Senden</button></form></>}</section>;
}
