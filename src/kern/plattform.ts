import type { Stimme } from './typen';
/* Alles, was je nach Umgebung anders geht. Die Vorschau in Claude darf Dateien nur über window.claude speichern. */
type Claude = { use: (n: string) => Promise<any> };
const claude = (globalThis as { claude?: Claude }).claude;
export const inVorschau = !!claude?.use;
export const basis = (p: string) => new URL(p, document.baseURI).href;
export async function speichereDatei(b: Blob, name: string): Promise<boolean> {
  if (inVorschau) { try { const d = await claude!.use('downloads'); if (!d) return false; await d.save({ filename: name, data: b }); return true; } catch { return false; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 10000); return true;
}
let ctts: any = null; if (inVorschau) claude!.use('tts').then(t => { ctts = t; }).catch(() => {});
export const hol = async (n: string) => inVorschau ? await claude!.use(n).catch(() => null) as any : null;
export const klaudeAnfrage = async () => inVorschau ? await claude!.use('sample').catch(() => null) as any : null;
let stimmen: SpeechSynthesisVoice[] = []; const synth = globalThis.speechSynthesis;
if (synth) { const l = () => { stimmen = synth.getVoices().filter(v => /^ja/i.test(v.lang)); }; l(); synth.addEventListener?.('voiceschanged', l); }

/* ---------- Referenz-Tonspuren: ein Paket enthält viele MP3, ton.json nennt Paket, Anfang, Länge, Tonhöhe ---------- */
type Spur = [string, number, number, string];
let liste: Record<string, Spur> = {}, listeP: Promise<void> | null = null; const pakete: Record<string, Promise<ArrayBuffer>> = {}; let adresse = '', lauf = 0;
const spieler = typeof Audio !== 'undefined' ? new Audio() : null;
export const ladeTonliste = () => listeP ??= fetch(basis('ton/ton.json')).then(r => r.json()).then(j => { liste = j; }).catch(() => { listeP = null; });
const paket = (n: string) => pakete[n] ??= fetch(basis(`ton/${n}.mp3`)).then(r => { if (!r.ok) throw new Error(n); return r.arrayBuffer(); }).catch(e => { delete pakete[n]; throw e; });
export const hatSpur = (t: string) => !!liste[t.replace(/ /g, '')];
/** Tonhöhe pro Mora: H hoch, T tief, | trennt Akzentphrasen. */
export const tonhoehe = (t: string) => liste[t.replace(/ /g, '')]?.[3] ?? '';
export const ruhe = () => { lauf++; synth?.cancel(); spieler?.pause(); try { ctts?.stop?.()?.catch?.(() => {}); } catch { /* sprach gerade nicht */ } };
/** Welche Stimmen gibt es auf diesem Gerät? */
export const stimmenDa = () => ({ referenz: true, claude: !!ctts, geraet: stimmen.length > 0 });
/* iOS spielt nur ab, was nach einem Fingertipp freigegeben wurde. Der erste Tipp gibt den Spieler frei. */
if (spieler) addEventListener('pointerdown', () => { spieler.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA='; spieler.play().catch(() => {}); ladeTonliste(); }, { once: true });
export function spieleBlob(b: Blob, tempo = 1): Promise<void> { return new Promise(ja => { if (!spieler) { ja(); return; } ruhe(); if (adresse) URL.revokeObjectURL(adresse); adresse = URL.createObjectURL(b); spieler.src = adresse; spieler.playbackRate = tempo; spieler.onended = () => ja(); spieler.onpause = () => ja(); spieler.onerror = () => ja(); spieler.play().catch(() => ja()); }); }
/** Liest Japanisch vor: zuerst die Referenzspur, sonst die Stimme des Geräts. Liefert false, wenn beides fehlt. */
export async function sag(text: string, tempo: number, stimme: Stimme = 'referenz'): Promise<boolean> {
  const t = text.replace(/ /g, ''); ruhe(); const n = lauf; await ladeTonliste(); if (n !== lauf) return true; const s = liste[t];
  if (stimme === 'claude' && ctts) try { await ctts.speak(t, { language: 'ja', rate: Math.min(1.2, Math.max(.7, tempo + .1)) }); return true; } catch (e: any) { if (n !== lauf || ['viewer_stopped', 'stopped', 'replaced'].includes(e?.code)) return true; /* sonst Referenzspur */ }
  if (s && (stimme !== 'geraet' || (!stimmen.length && !ctts))) try { const p = await paket(s[0]); if (n !== lauf) return true; await spieleBlob(new Blob([p.slice(s[1], s[1] + s[2])], { type: 'audio/mpeg' }), Math.min(1.25, tempo / .85)); return true; } catch { /* unten Gerätestimme */ }
  if (synth && (stimmen.length || !ctts)) { const u = new SpeechSynthesisUtterance(t); u.lang = 'ja-JP'; u.rate = tempo; if (stimmen[0]) u.voice = stimmen[0]; synth.speak(u); return true; }
  if (ctts) { ctts.speak(t, { language: 'ja', rate: Math.max(.7, tempo) }).catch(() => {}); return true; }
  return false;
}
/** Setzt einen Satz aus mehreren Referenzspuren zusammen. Andere Stimmen lesen ihn am Stück. */
export async function sagFolge(teile: string[], tempo: number, stimme: Stimme = 'referenz'): Promise<boolean> {
  const g = teile.map(t => t.replace(/ /g, '')); if (g.length < 2 || stimme !== 'referenz') return sag(g.join(''), tempo, stimme); await ladeTonliste(); const s = g.map(t => liste[t]); if (s.some(x => !x)) return sag(g.join(''), tempo, stimme);
  ruhe(); const n = lauf; try { const p = await Promise.all(s.map(x => paket(x[0]))); if (n !== lauf) return true; await spieleBlob(new Blob(s.map((x, i) => p[i].slice(x[1], x[1] + x[2])), { type: 'audio/mpeg' }), Math.min(1.25, tempo / .85)); return true; } catch { return sag(g.join(''), tempo, stimme); }
}
/** Nimmt die eigene Stimme auf. Die Aufnahme bleibt im Arbeitsspeicher und wird nirgends gesichert. */
export const kannAufnehmen = typeof MediaRecorder !== 'undefined' && !!globalThis.navigator?.mediaDevices;
export async function nimmAuf(): Promise<() => Promise<Blob>> {
  dispatchEvent(new Event('aufnahme'));
  ruhe(); const s = await navigator.mediaDevices.getUserMedia({ audio: true }), r = new MediaRecorder(s), d: Blob[] = []; r.ondataavailable = e => { if (e.data.size) d.push(e.data); }; r.start();
  return () => new Promise(ja => { r.onstop = () => { s.getTracks().forEach(t => t.stop()); ja(new Blob(d, { type: r.mimeType })); }; r.stop(); });
}
