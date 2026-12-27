import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { EBENEN, rundgang, ORTE, R_ORTE, S_ORTE, SCHRITTE, type Ebene, type Ort } from '../inhalt/orte';
import { effekt, nachKlang } from '../kern/effekte';
import { abfrage, auffrischen, faelligeOrte, km, kurs, NAH_KM, type Frage } from '../kern/orte';
import { mische } from '../kern/lernsystem';
import { basis } from '../kern/plattform';
import { useStand, werteOrt } from '../kern/speicher';
import { roma } from '../kern/umschrift';
import { Ja, Ton, vorlesen } from '../ui/teile';

const KANSAI = SCHRITTE[2], merk = (e?: Ebene): Ebene => { try { if (e) localStorage.setItem('kakehashi-ebene', e); const x = localStorage.getItem('kakehashi-ebene'); return x && x in EBENEN ? x as Ebene : e ?? 'regionen'; } catch { return e ?? 'regionen'; } };
type Lauf = { t: string; f: Frage[]; i: number; gut: number; von: number; schritt: number; tour?: boolean; antwort: { ok: boolean; t: string; bei?: [number, number]; id?: string } | null };
/** Kartenkurs: Regionen und Städte kennenlernen, abfragen, mit Abstand wiederholen. */
export function Karte() {
  const s = useStand(), [k, setK] = useState<{ vb: string; p: Record<string, string> } | null | false>(null), [wahl, setWahl] = useState<Ort | null>(null), [l, setL] = useState<Lauf | null>(null), kopf = useRef<HTMLDivElement>(null), [eb, setEb] = useState<Ebene>(merk);
  useEffect(() => { fetch(basis('data/karte.json')).then(x => x.json()).then(setK).catch(() => setK(false)); }, []);
  const f = l?.f[l.i], sch = l && l.schritt >= 0 ? SCHRITTE[l.schritt] : null, offen = !!f && f.art !== 'zeig' && !l!.antwort, bereit = faelligeOrte(s).filter(o => EBENEN[eb].orte.includes(o)), da = SCHRITTE.map(x => x.orte.filter(o => s.orte[o.id]).length), dran = EBENEN[eb].schritte.find(i => da[i] < SCHRITTE[i].orte.length);
  useEffect(() => { if (f?.art === 'zeig') vorlesen(f.o.k); if (l && !f && !l.tour) effekt('fertig'); }, [l?.i, l?.t, !!l]);
  const los = (t: string, x: Frage[], schritt: number) => { setWahl(null); setL({ t, f: x, i: 0, gut: 0, von: x.filter(y => y.art !== 'zeig').length, schritt, antwort: null }); requestAnimationFrame(() => kopf.current?.scrollIntoView({ block: 'start' })); };
  const tour = () => { setWahl(null); setL({ t: 'Rundgang', f: rundgang(eb).map(o => ({ art: 'zeig', o })), i: 0, gut: 0, von: 0, schritt: -1, tour: true, antwort: null }); requestAnimationFrame(() => kopf.current?.scrollIntoView({ block: 'start' })); };
  const zurueck = () => setL(x => x && { ...x, i: Math.max(0, x.i - 1) });
  const weiter = () => setL(x => x && { ...x, i: x.i + 1, antwort: null });
  const antworte = (ok: boolean, t: string, bei?: [number, number], id?: string) => {
    if (!offen || !f || !l) return; if (!f.nochmals) werteOrt(f.o.id, ok, f.art === 'was' ? 'wahl' : 'frei');
    effekt(ok ? 'richtig' : 'falsch'); if (f.art === 'was') nachKlang(() => vorlesen(f.o.k));
    setL({ ...l, gut: l.gut + (ok && !f.nochmals ? 1 : 0), antwort: { ok, t, bei, id }, f: ok ? l.f : [...l.f.slice(0, l.i + 3), { ...f, nochmals: true, ...(f.wahl ? { wahl: mische(f.wahl) } : {}) }, ...l.f.slice(l.i + 3)] });
  };
  const triff = (o: Ort) => { if (!f) { setWahl(o); return; } if (offen && f.art === 'wo') { if (!!o.xy !== !!f.o.xy) return; antworte(o.id === f.o.id, o.id === f.o.id ? 'Richtig.' : `Das ist ${o.de}. ${f.o.de} liegt hier.`, undefined, o.id); } };
  const punkt = (e: MouseEvent<SVGSVGElement>): [number, number] => { const m = e.currentTarget.getScreenCTM()!.inverse(), p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m); return [p.x, p.y]; };
  const stadtfrage = !!f?.o.xy, nah = !!f && KANSAI.orte.includes(f.o) && (sch === KANSAI || (!sch && f.art !== 'blind')), orte = nah ? KANSAI.orte : sch?.orte ?? S_ORTE.filter(o => !KANSAI.orte.includes(o) || o === ORTE['s:osaka']);
  const aufKarte = (e: MouseEvent<SVGSVGElement>) => {
    if (!offen || !stadtfrage || f!.art === 'was') return; const p = punkt(e);
    if (f!.art === 'blind') { const d = km(p, f!.o.xy!), ok = d <= NAH_KM; antworte(ok, ok ? d < 20 ? 'Genau getroffen.' : `Gut, nur rund ${d} km daneben.` : `Rund ${d} km daneben. ${f!.o.de} liegt hier.`, p); return; }
    const n = [...orte].sort((a, b) => km(p, a.xy!) - km(p, b.xy!))[0], w = nah ? 5 : 26; if (Math.hypot(p[0] - n.xy![0], p[1] - n.xy![1]) <= w) triff(n);
  };
  const zeigt = f ? f.art === 'zeig' || f.art === 'was' || l!.antwort ? f.o : null : wahl, r = nah ? .16 : 1, sicht = nah ? KANSAI.sicht! : k ? k.vb : '';
  const punkte = !f ? eb === 'regionen' ? [] : S_ORTE : !stadtfrage || (f.art === 'blind' && offen) ? [] : (f.art === 'blind' || f.art === 'was') && !nah ? [f.o] : orte;
  const name = (o: Ort) => <><h2><Ja>{o.k}</Ja> {o.de}</h2><div className="reihe"><Ton t={o.k} /><span><Ja>{o.l}</Ja> <span className="leise">{roma(o.l)}</span></span></div></>;
  const ende = l && !f;
  return <div className="kartenkurs" ref={kopf}><div className="stapel frage" role="status">
    {f ? <><p className="leise">{l!.t}, {l!.i + 1} von {l!.f.length}</p>
      {f.art === 'zeig' ? <>{name(f.o)}<p>{f.o.text} {f.o.mehr}</p></> : f.art === 'was' ? <><h2>{stadtfrage ? 'Welche Stadt ist das?' : 'Welche Region ist das?'}</h2><div className="wahl3">{f.wahl!.map(o => <button key={o.id} disabled={!offen} className={l!.antwort ? o.id === f.o.id ? 'richtig' : o.id === l!.antwort.id ? 'falsch' : '' : ''} onClick={() => antworte(o.id === f.o.id, o.id === f.o.id ? 'Richtig.' : `Das ist ${f.o.de}.`, undefined, o.id)}>{o.de} <Ja>{o.k}</Ja></button>)}</div></> : <><p>{f.art === 'blind' ? 'Tippe ohne Hilfe auf die Stelle:' : 'Jetzt du. Tippe auf der Karte an:'}</p>{name(f.o)}</>}
      {l!.antwort && <p><b>{l!.antwort.t}</b>{!l!.antwort.ok && ` ${f.o.text}`}</p>}
      <div className="reihe">{l!.tour && <button disabled={!l!.i} onClick={zurueck}>Zurück</button>}{f.art === 'zeig' || l!.antwort ? <button className="haupt" onClick={weiter}>Weiter</button> : <button onClick={() => antworte(false, f.art === 'was' ? `Das ist ${f.o.de}.` : `${f.o.de} liegt hier.`)}>Zeig es mir</button>}<button onClick={() => setL(null)}>Beenden</button></div></>
      : ende && l!.tour ? <><h2>Alle {l!.f.length} Orte angesehen</h2><p>Möchtest du prüfen, was hängen geblieben ist?</p><div className="reihe"><button className="haupt" onClick={() => los('Abfrage ' + EBENEN[eb].t, abfrage(EBENEN[eb].orte, 12), -1)}>Frag mich ab</button><button onClick={() => setL(null)}>Zur Übersicht</button></div></>
      : ende ? <><h2>{l!.gut} von {l!.von} richtig</h2><p>{l!.gut === l!.von ? 'Alles sass auf Anhieb.' : 'Was nicht sass, kommt bald wieder.'} Die Karte fragt dich ab morgen erneut, mit wachsendem Abstand.</p><div className="reihe"><button className="haupt" onClick={() => setL(null)}>Zur Übersicht</button></div></>
      : <><h2>Japan im Kopf</h2><div className="reihe" role="group" aria-label="Was möchtest du lernen?">{(Object.keys(EBENEN) as Ebene[]).map(e => <button key={e} aria-pressed={eb === e} onClick={() => { setWahl(null); setEb(merk(e)); }}>{EBENEN[e].t}</button>)}</div><div className="reihe"><button onClick={tour}>Alle ansehen</button><button onClick={() => los('Abfrage ' + EBENEN[eb].t, abfrage(EBENEN[eb].orte, 12), -1)}>Frag mich ab</button>{bereit.length > 0 && <button className="haupt" onClick={() => los('Auffrischen', auffrischen(s, bereit.slice(0, 12)), -1)}>{Math.min(12, bereit.length)} {bereit.length === 1 ? 'Ort' : 'Orte'} auffrischen</button>}</div>
        <ol className="lernschritte">{EBENEN[eb].schritte.map(i => ({ x: SCHRITTE[i], i })).map(({ x, i }) => <li key={x.t}><div><b>{x.t}</b><span className="leise">{da[i] ? `${da[i]} von ${x.orte.length} gelernt` : x.text}</span></div><button className={i === dran && !bereit.length ? 'haupt' : ''} aria-label={`${x.t} ${da[i] === x.orte.length ? 'wiederholen' : 'lernen'}`} onClick={() => los(x.t, kurs(x.orte), i)}>{da[i] === x.orte.length ? 'Nochmals' : 'Lernen'}</button></li>)}</ol>
        {wahl ? <div className="stapel">{name(wahl)}<p>{wahl.text} {wahl.mehr}</p></div> : <p className="leise">{eb === 'regionen' ? 'Oder tippe eine Region auf der Karte an.' : 'Oder tippe eine Stadt oder Region auf der Karte an.'}</p>}</>}</div>
    {k ? <svg className={'karte' + (nah ? ' ausschnitt' : '') + (offen && stadtfrage ? ' zielt' : '')} viewBox={sicht} aria-label="Karte von Japan" onClick={aufKarte}>{R_ORTE.map((o, i) => { const tippbar = !f || (offen && f.art === 'wo' && !stadtfrage); return <g key={o.id} tabIndex={tippbar ? 0 : -1} role={tippbar ? 'button' : undefined} aria-label={f ? 'Region ' + (i + 1) : o.de} className={'t' + [0, 1, 0, 2, 1, 0, 2, 1][i] + ' ' + (zeigt === o ? 'an' : l?.antwort?.id === o.id && !l.antwort.ok ? 'daneben-r' : '') + (tippbar ? '' : ' ruht')} onClick={() => tippbar && triff(o)} onKeyDown={e => { if (tippbar && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); triff(o); } }}>{o.praef!.split(' ').map(p => <path key={p} d={k.p[p]} />)}</g>; })}
      {punkte.map((o, i) => { const an = zeigt === o, mit = an && f?.art !== 'was' || an && !!l?.antwort || (!!l?.antwort && l.antwort.id === o.id), tippbar = !f || (offen && f.art === 'wo'), [x, y] = o.xy!, links = x > 300; return <g key={o.id} className={'stadt' + (an ? ' an' : '')} tabIndex={tippbar ? 0 : -1} role={tippbar ? 'button' : undefined} aria-label={f ? 'Stadt ' + (i + 1) : o.de} onClick={e => { if (!f) { e.stopPropagation(); setWahl(o); } }} onKeyDown={e => { if (tippbar && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); triff(o); } }}><circle className="flaeche" cx={x} cy={y} r={f ? 12 * r : 4.5} /><circle cx={x} cy={y} r={(an ? 6 : f ? 4.4 : 2.8) * r} />{mit && <text x={x + (links ? -10 : 10) * r} y={y + 5 * r} textAnchor={links ? 'end' : 'start'} fontSize={17 * r} strokeWidth={4 * r}>{o.de}</text>}</g>; })}
      {nah && <><rect className="rahmen" x="205" y="245" width="62" height="62" /><svg className="lage" x="250.6" y="288.2" width="15.4" height="17.8" viewBox={k.vb} role="img" aria-label="Lage des Ausschnitts in Japan"><rect className="grund" width="100%" height="100%" />{R_ORTE.flatMap(o => o.praef!.split(' ')).map(p => <path key={p} d={k.p[p]} />)}<rect className="fenster" x="205" y="245" width="62" height="62" /></svg></>}
      {l?.antwort?.bei && <g className="tippstelle"><line x1={l.antwort.bei[0]} y1={l.antwort.bei[1]} x2={f!.o.xy![0]} y2={f!.o.xy![1]} /><circle cx={l.antwort.bei[0]} cy={l.antwort.bei[1]} r={4} /></g>}</svg> : <p>{k === false ? 'Die Karte konnte nicht geladen werden.' : 'Karte wird geladen …'}</p>}</div>;
}
