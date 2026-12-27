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
let stimmen: SpeechSynthesisVoice[] = []; const synth = globalThis.speechSynthesis;
if (synth) { const l = () => { stimmen = synth.getVoices().filter(v => /^ja/i.test(v.lang)); }; l(); synth.addEventListener?.('voiceschanged', l); }
export const ruhe = () => synth?.cancel();
/** Liest Japanisch vor. Liefert false, wenn es keine Stimme gibt. */
export function sag(text: string, tempo: number): boolean {
  const t = text.replace(/ /g, '');
  if (synth && (stimmen.length || !ctts)) { synth.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'ja-JP'; u.rate = tempo; if (stimmen[0]) u.voice = stimmen[0]; synth.speak(u); return true; }
  if (ctts) { ctts.speak(t, { language: 'ja', rate: Math.max(.7, tempo) }).catch(() => {}); return true; }
  return false;
}
