/** Eine Zeile ist ein Eintrag, Felder sind mit | getrennt. */
export const zeilen = (s: string): string[][] => s.trim().split('\n').map(z => z.split('|').map(x => x.trim()));
