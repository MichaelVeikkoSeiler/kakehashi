/* Orte für den Kartenkurs. Lage aus geografischen Koordinaten, eingepasst in die Karte von svg-maps (siehe docs/ENTSCHEIDE.md). */
import { REGIONEN } from './regionen';
export interface Ort { id: string; de: string; k: string; l: string; text: string; praef?: string; xy?: [number, number] }
const R_ID = ['hokkaido', 'tohoku', 'kanto', 'chubu', 'kinki', 'chugoku', 'shikoku', 'kyushu'];
export const R_ORTE: Ort[] = REGIONEN.map((r, i) => ({ id: 'r:' + R_ID[i], de: r[0], k: r[1], l: r[2], text: r[4], praef: r[3] }));
const S = (id: string, de: string, k: string, l: string, x: number, y: number, text: string): Ort => ({ id: 's:' + id, de, k, l, text, xy: [x, y] });
export const S_ORTE: Ort[] = [
  S('sapporo', 'Sapporo', '札幌', 'さっぽろ', 349.1, 68.1, 'Hauptort von Hokkaidō ganz im Norden, bekannt für das Schneefestival im Februar.'),
  S('sendai', 'Sendai', '仙台', 'せんだい', 339.5, 192, 'Grösste Stadt der Region Tōhoku, nahe der Pazifikküste.'),
  S('tokio', 'Tokio', '東京', 'とうきょう', 317.8, 255.5, 'Hauptstadt in der Kantō-Ebene, an einer weiten Bucht.'),
  S('nagoya', 'Nagoya', '名古屋', 'なごや', 261.4, 267.5, 'Zwischen Tokio und Osaka, Halt aller Züge des Tōkaidō-Shinkansen.'),
  S('osaka', 'Osaka', '大阪', 'おおさか', 233.7, 279.2, 'Alte Handelsstadt an der Bucht im Westen, bekannt für gutes Essen.'),
  S('hiroshima', 'Hiroshima', '広島', 'ひろしま', 173.7, 286.3, 'Im Westen Honshūs an der Seto-Inlandsee, mit einem grossen Tramnetz.'),
  S('fukuoka', 'Fukuoka', '福岡', 'ふくおか', 133.2, 305.3, 'Ganz im Norden von Kyūshū. Der Bahnhof heisst Hakata.'),
  S('naha', 'Naha', '那覇', 'なは', 79.5, 472.3, 'Hauptort von Okinawa, weit im Südwesten.'),
  S('kyoto', 'Kyoto', '京都', 'きょうと', 238.9, 271.6, 'Über tausend Jahre lang Kaiserstadt, im Landesinnern nordöstlich von Osaka.'),
  S('kobe', 'Kobe', '神戸', 'こうべ', 227.4, 279.3, 'Hafenstadt westlich von Osaka, schmal zwischen Bergen und Meer.'),
  S('nara', 'Nara', '奈良', 'なら', 239.7, 279.4, 'Hauptstadt im 8. Jahrhundert, östlich von Osaka und südlich von Kyoto.'),
  S('hakodate', 'Hakodate', '函館', 'はこだて', 337.2, 101.9, 'Hafenstadt an der Südspitze von Hokkaidō.'),
  S('niigata', 'Niigata', '新潟', 'にいがた', 303.4, 200.8, 'Am Japanischen Meer, Endpunkt des Jōetsu-Shinkansen.'),
  S('kanazawa', 'Kanazawa', '金沢', 'かなざわ', 256.5, 234.2, 'Am Japanischen Meer, mit dem Garten Kenroku-en.'),
  S('yokohama', 'Yokohama', '横浜', 'よこはま', 315.1, 261.1, 'Direkt südlich von Tokio. Hierhin fuhr 1872 die erste Bahnlinie Japans.'),
  S('takamatsu', 'Takamatsu', '高松', 'たかまつ', 204.9, 287.6, 'Im Norden von Shikoku, mit dem Garten Ritsurin.'),
  S('matsuyama', 'Matsuyama', '松山', 'まつやま', 179.7, 299.5, 'Im Westen von Shikoku, mit dem alten Bad Dōgo Onsen.'),
  S('nagasaki', 'Nagasaki', '長崎', 'ながさき', 122.8, 325.1, 'Im Westen von Kyūshū, lange das Tor für den Handel mit den Niederlanden.'),
  S('kagoshima', 'Kagoshima', '鹿児島', 'かごしま', 136.2, 351.7, 'Im Süden von Kyūshū, gegenüber dem Vulkan Sakurajima.'),
];
const nimm = (s: string) => s.split(' ').map(i => S_ORTE.find(o => o.id === 's:' + i)!);
/** Vier Schritte, vom Groben zum Feinen. sicht = Ausschnitt für dicht beieinander liegende Städte. */
export const SCHRITTE: { t: string; text: string; orte: Ort[]; sicht?: string }[] = [
  { t: 'Acht Regionen', text: 'Das Grundgerüst. Von Norden nach Süden.', orte: R_ORTE },
  { t: 'Acht grosse Städte', text: 'Fast in jeder Region eine.', orte: nimm('sapporo sendai tokio nagoya osaka hiroshima fukuoka naha') },
  { t: 'Rund um Kyoto', text: 'Vier Städte dicht beieinander, darum vergrössert.', orte: nimm('kyoto osaka kobe nara'), sicht: '205 245 62 62' },
  { t: 'Acht weitere Städte', text: 'Häfen, Gärten und Endbahnhöfe.', orte: nimm('hakodate niigata kanazawa yokohama takamatsu matsuyama nagasaki kagoshima') },
];
export type Ebene = 'regionen' | 'staedte' | 'mix';
export const EBENEN: Record<Ebene, { t: string; orte: Ort[]; schritte: number[] }> = { regionen: { t: 'Regionen', orte: R_ORTE, schritte: [0] }, staedte: { t: 'Städte', orte: S_ORTE, schritte: [1, 2, 3] }, mix: { t: 'Mix', orte: [...R_ORTE, ...S_ORTE], schritte: [0, 1, 2, 3] } };
export const ORTE: Record<string, Ort> = Object.fromEntries([...R_ORTE, ...S_ORTE].map(o => [o.id, o]));
