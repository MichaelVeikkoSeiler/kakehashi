import { stelle } from '../kern/speicher';
import { melde } from './teile';
/** Wer den Stift weggelegt hat, kann mit einem Tipp wieder mit dem Finger schreiben. */
export const fingerFrage = () => melde('Gerade schreibt nur der Stift.', { t: 'Finger erlauben', f: () => stelle({ nurStift: false }) });
