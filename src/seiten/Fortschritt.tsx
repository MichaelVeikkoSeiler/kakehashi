import { ETAPPEN } from '../inhalt/etappen';
import { GRAMMATIK } from '../inhalt/grammatik';
import { ART, NAMEN } from '../kern/karten';
import { FEST_AB, inTagen, serie, sitztFest, tag } from '../kern/lernsystem';
import { stelle, useStand, useWerke } from '../kern/speicher';
import { KOENNEN } from '../kern/typen';
import { Balken, Waehler } from '../ui/teile';
export function Fortschritt() {
  const s = useStand(), w = useWerke(), ids = Object.keys(s.karten).filter(i => ART[i]), jetzt = new Date(), mo = (jetzt.getDay() + 6) % 7, summe = (n: number) => Array.from({ length: n }, (_, i) => s.tage[inTagen(-i)] ?? 0).reduce((a, b) => a + b, 0), wochen = 18;
  const vor = Array.from({ length: 7 }, (_, i) => { const d = inTagen(i); let n = 0; for (const id of ids) for (const f of KOENNEN) { const k = s.karten[id][f]; if (k && (i ? k.d === d : k.d <= d)) n++; } return [i ? new Date(d + 'T12:00').toLocaleDateString('de-CH', { weekday: 'short' }) : 'heute', n] as const; }), m = Math.max(1, ...vor.map(x => x[1]));
  return <div className="stapel weit"><dl className="zahlen">{[['Heute', s.tage[tag()] ?? 0], ['7 Tage', summe(7)], ['30 Tage', summe(30)], ['Serie', serie(s.tage)]].map(([t, n]) => <div key={t}><dt>{t}</dt><dd>{n}</dd></div>)}</dl>
    <section><h2>Deine letzten {wochen} Wochen</h2><div className="kalender" role="img" aria-label={`Aufgaben pro Tag, insgesamt ${summe(wochen * 7)}`}>{Array.from({ length: wochen * 7 }, (_, i) => { const d = i - (wochen - 1) * 7 - mo, n = d > 0 ? -1 : s.tage[inTagen(d)] ?? 0; return <i key={i} title={d > 0 ? '' : `${new Date(inTagen(d) + 'T12:00').toLocaleDateString('de-CH')}: ${n} Aufgaben`} data-n={n < 0 ? 'x' : n === 0 ? 0 : n < s.ein.ziel / 2 ? 1 : n < s.ein.ziel ? 2 : 3} />; })}</div><p className="leise">Dunkler heisst mehr geübt. Lücken sind erlaubt.</p></section>
    <section><h2>Was sitzt</h2><dl className="koennen breit">{KOENNEN.map(f => { const n = ids.filter(i => (s.karten[i][f]?.b ?? 0) >= FEST_AB).length; return <div key={f}><dt>{NAMEN[f]}</dt><dd><i style={{ width: ids.length ? n / ids.length * 100 + '%' : 0 }} /></dd><span className="leise">{n} von {ids.length}</span></div>; })}</dl><p>{ids.filter(i => sitztFest(s.karten[i])).length} Karten sitzen in allen drei Bereichen. Dazu {GRAMMATIK.filter(g => s.kurse['gr-' + g.id]).length} Grammatikkapitel und {w.length} {w.length === 1 ? 'Werk' : 'Werke'}.</p></section>
    <section><h2>Das kommt auf dich zu</h2><div className="saeulen">{vor.map(([t, n]) => <div key={t}><b>{n || ''}</b><i style={{ height: n / m * 90 + 'px' }} />{t}</div>)}</div></section>
    <section><h2>100 Wörter</h2><ul className="etappenliste">{ETAPPEN.map(e => { const n = e.w.filter(x => s.karten[x.id]).length; return <li key={e.n}><span>{e.titel}</span><span className="leise">{n}/10</span><Balken w={n / 10} t={e.titel} /></li>; })}</ul></section>
    <section><h2>Dein Ziel</h2><label style={{ maxWidth: 280 }}>Aufgaben pro Tag<Waehler opt={[['10', '10, wenig Zeit'], ['20', '20, gemütlich'], ['40', '40, zügig'], ['60', '60, vor der Reise']]} value={String(s.ein.ziel)} onChange={e => stelle({ ziel: +e.target.value })} /></label></section></div>;
}
