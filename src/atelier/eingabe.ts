import type { Punkt } from '../kern/typen';

export interface Eingabe { beginn(p: Punkt, radierer: boolean): void; weiter(p: Punkt): void; ende(): void; abbruch(): void; stiftErkannt(): void; fingerIgnoriert?(): void }
export interface Regeln { nurStift: boolean; neigung: boolean }

/**
 * Verbindet eine Zeichenfläche mit Stift, Finger und Maus.
 * - touch-action: none (CSS) und aktive Touch-Listener verhindern, dass Striche als Scrollen gelten.
 * - Pointer Capture hält den Strich, auch wenn der Stift den Rand verlässt.
 * - Handballen: Solange ein Stift schreibt, zählt nur er. Nach dem ersten Stiftkontakt wird Touch ignoriert (nurStift).
 */
export function verbinde(el: HTMLElement, regeln: () => Regeln, e: Eingabe): () => void {
  let stiftZeit = 0, id: number | null = null, art = '', t0 = 0, konstant = true, letzter = 0, lx = 0, ly = 0, lt = 0, v = 0;
  const lies = (q: PointerEvent, rand: DOMRect): Punkt => {
    const x = (q.clientX - rand.left) / rand.width, y = (q.clientY - rand.top) / rand.width, t = q.timeStamp - t0, dt = Math.max(1, t - lt);
    v += (Math.hypot(x - lx, y - ly) / dt * 1000 - v) * .3; lx = x; ly = y; lt = t;
    if (q.pressure > 0 && Math.abs(q.pressure - .5) > .001) konstant = false; if (q.pressure > 0) letzter = q.pressure;
    const echt = art === 'pen' && !konstant; const d = echt ? (q.pressure || letzter) : Math.min(.72, Math.max(.22, .72 - v * .24));
    let n = 0; if (regeln().neigung && art === 'pen') { const a = (q as any).altitudeAngle; n = typeof a === 'number' && a > 0 ? 1 - a / (Math.PI / 2) : Math.min(1, Math.hypot(q.tiltX || 0, q.tiltY || 0) / 90); n = Math.max(0, (n - .35) / .65); }
    return [+x.toFixed(4), +y.toFixed(4), +d.toFixed(3), Math.round(t), +n.toFixed(2)];
  };
  const down = (q: PointerEvent) => {
    if (q.pointerType === 'mouse' && q.button !== 0) return; q.preventDefault();
    if (id !== null) { if (q.pointerType === 'pen' && art !== 'pen') { e.abbruch(); id = null; } else { if (art === 'touch' && q.pointerType === 'touch') { e.abbruch(); id = null; } return; } }
    if (q.pointerType === 'pen') { stiftZeit = q.timeStamp; e.stiftErkannt(); } else if (q.pointerType === 'touch' && (regeln().nurStift || Math.max(q.width, q.height) > 60)) { if (regeln().nurStift && q.timeStamp - stiftZeit > 8000) e.fingerIgnoriert?.(); return; }
    id = q.pointerId; art = q.pointerType; t0 = q.timeStamp; konstant = true; v = 0; lt = 0; letzter = 0; try { el.setPointerCapture(id); } catch { /* ohne Capture weiter */ }
    const r = el.getBoundingClientRect(); lx = (q.clientX - r.left) / r.width; ly = (q.clientY - r.top) / r.width; e.beginn(lies(q, r), (q.buttons & 32) > 0);
  };
  const move = (q: PointerEvent) => { if (q.pointerId !== id) return; q.preventDefault(); const r = el.getBoundingClientRect(), c = q.getCoalescedEvents?.() ?? []; for (const k of c.length ? c : [q]) e.weiter(lies(k, r)); };
  const up = (q: PointerEvent) => { if (q.pointerId !== id) return; id = null; e.ende(); };
  const cancel = (q: PointerEvent) => { if (q.pointerId !== id) return; id = null; art === 'pen' ? e.ende() : e.abbruch(); };
  const halt = (q: Event) => { if (q.cancelable) q.preventDefault(); };
  el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', cancel);
  for (const n of ['touchstart', 'touchmove', 'touchend', 'gesturestart']) el.addEventListener(n, halt, { passive: false }); el.addEventListener('contextmenu', halt);
  return () => { el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', cancel); for (const n of ['touchstart', 'touchmove', 'touchend', 'gesturestart']) el.removeEventListener(n, halt); el.removeEventListener('contextmenu', halt); };
}
