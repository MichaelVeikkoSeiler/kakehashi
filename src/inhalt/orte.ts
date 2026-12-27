/* Orte für den Kartenkurs. Lage aus geografischen Koordinaten, eingepasst in die Karte von svg-maps (siehe docs/ENTSCHEIDE.md). */
import { REGIONEN } from './regionen';
export interface Ort { id: string; de: string; k: string; l: string; text: string; mehr?: string; praef?: string; xy?: [number, number] }
const R_ID = ['hokkaido', 'tohoku', 'kanto', 'chubu', 'kinki', 'chugoku', 'shikoku', 'kyushu'];
export const R_ORTE: Ort[] = REGIONEN.map((r, i) => ({ id: 'r:' + R_ID[i], de: r[0], k: r[1], l: r[2], text: r[4], praef: r[3] }));
const S = (id: string, de: string, k: string, l: string, x: number, y: number, text: string, mehr: string): Ort => ({ id: 's:' + id, de, k, l, text, mehr, xy: [x, y] });
export const S_ORTE: Ort[] = [
  S('sapporo', 'Sapporo', '札幌', 'さっぽろ', 349.1, 68.1, 'Hauptort von Hokkaidō ganz im Norden, bekannt für das Schneefestival im Februar.', 'Die Strassen bilden ein Schachbrett, weil die Stadt ab 1869 am Reissbrett geplant wurde. 1972 fanden hier die Olympischen Winterspiele statt.'),
  S('sendai', 'Sendai', '仙台', 'せんだい', 339.5, 192, 'Grösste Stadt der Region Tōhoku, nahe der Pazifikküste.', 'Der Fürst Date Masamune gründete die Stadt um 1600 mit seiner Burg. Im August schmücken riesige Papiergirlanden die Strassen für das Tanabata-Fest.'),
  S('tokio', 'Tokio', '東京', 'とうきょう', 317.8, 255.5, 'Hauptstadt in der Kantō-Ebene, an einer weiten Bucht.', 'Bis 1868 hiess die Stadt Edo und war Sitz der Shōgune. Der rote Backsteinbau des Hauptbahnhofs stammt von 1914.'),
  S('nagoya', 'Nagoya', '名古屋', 'なごや', 261.4, 267.5, 'Zwischen Tokio und Osaka, Halt aller Züge des Tōkaidō-Shinkansen.', 'Auf dem Dach der Burg sitzen zwei goldene Fabelwesen mit Tigerkopf und Fischkörper. Ein grosses Bahnmuseum zeigt Shinkansen und Magnetschwebezüge.'),
  S('osaka', 'Osaka', '大阪', 'おおさか', 233.7, 279.2, 'Alte Handelsstadt an der Bucht im Westen, bekannt für gutes Essen.', 'In der Edo-Zeit lief hier der Reishandel zusammen, darum nannte man sie die Küche des Landes. Typisch sind Takoyaki, heisse Teigkugeln mit Tintenfisch.'),
  S('hiroshima', 'Hiroshima', '広島', 'ひろしま', 173.7, 286.3, 'Im Westen Honshūs an der Seto-Inlandsee, mit einem grossen Tramnetz.', 'Am 6. August 1945 zerstörte eine Atombombe die Stadt, die Kuppelruine erinnert als Welterbe daran. In der Nähe steht das rote Torii der Insel Miyajima im Meer.'),
  S('fukuoka', 'Fukuoka', '福岡', 'ふくおか', 133.2, 305.3, 'Ganz im Norden von Kyūshū, der Bahnhof heisst Hakata.', 'Abends öffnen am Fluss kleine Essensstände, die Yatai. Bekannt ist die Stadt für Hakata-Ramen mit kräftiger Schweineknochenbrühe.'),
  S('naha', 'Naha', '那覇', 'なは', 79.5, 472.3, 'Hauptort von Okinawa, weit im Südwesten.', 'Von der Burg Shuri aus regierten die Könige von Ryūkyū, ihre Haupthalle brannte 2019 ab. Durch die Stadt fährt seit 2003 eine Einschienenbahn.'),
  S('kyoto', 'Kyoto', '京都', 'きょうと', 238.9, 271.6, 'Im Landesinnern, nordöstlich von Osaka.', 'Von 794 bis 1868 war die Stadt Sitz des Kaisers. Zu den berühmten Gärten gehört der Steingarten des Ryōan-ji mit seinen fünfzehn Steinen.'),
  S('kobe', 'Kobe', '神戸', 'こうべ', 227.4, 279.3, 'Hafenstadt westlich von Osaka, schmal zwischen Bergen und Meer.', 'Der Hafen öffnete sich 1868 für den Handel mit dem Ausland, alte Kaufmannshäuser erinnern daran. 1995 traf ein schweres Erdbeben die Stadt, danach wurde sie wieder aufgebaut.'),
  S('nara', 'Nara', '奈良', 'なら', 239.7, 279.4, 'Hauptstadt im 8. Jahrhundert, östlich von Osaka und südlich von Kyoto.', 'Im Tempel Tōdai-ji sitzt ein rund 15 Meter hoher Buddha aus Bronze. Durch den Park laufen zahme Hirsche, die als Boten der Götter gelten.'),
  S('hakodate', 'Hakodate', '函館', 'はこだて', 337.2, 101.9, 'Hafenstadt an der Südspitze von Hokkaidō.', 'Die Festung Goryōkaku hat die Form eines fünfzackigen Sterns. Vom Hausberg aus sieht man nachts die Lichter zwischen zwei Buchten.'),
  S('niigata', 'Niigata', '新潟', 'にいがた', 303.4, 200.8, 'Am Japanischen Meer, Endpunkt des Jōetsu-Shinkansen.', 'Hier mündet der Shinano, der längste Fluss Japans, ins Meer. Die Gegend ist bekannt für Reis und Sake.'),
  S('kanazawa', 'Kanazawa', '金沢', 'かなざわ', 256.5, 234.2, 'Am Japanischen Meer, mit dem Garten Kenroku-en.', 'Der Garten zählt zu den drei berühmtesten des Landes. Fast das ganze Blattgold Japans kommt aus dieser Stadt.'),
  S('yokohama', 'Yokohama', '横浜', 'よこはま', 315.1, 261.1, 'Direkt südlich von Tokio. Hierhin fuhr 1872 die erste Bahnlinie Japans.', 'Der Hafen öffnete sich 1859 für den Aussenhandel und machte aus einem Dorf eine Grossstadt. Hier liegt das grösste Chinaviertel Japans.'),
  S('takamatsu', 'Takamatsu', '高松', 'たかまつ', 204.9, 287.6, 'Im Norden von Shikoku, mit dem Garten Ritsurin.', 'Die Gegend ist für Sanuki-Udon bekannt, dicke Weizennudeln mit festem Biss. Züge fahren seit 1988 über die Seto-Brücke zur Hauptinsel Honshū.'),
  S('matsuyama', 'Matsuyama', '松山', 'まつやま', 179.7, 299.5, 'Im Westen von Shikoku, mit dem alten Bad Dōgo Onsen.', 'Hier wurde der Haiku-Dichter Masaoka Shiki geboren. Über der Stadt steht eine Burg mit erhaltenem Hauptturm aus der Edo-Zeit.'),
  S('nagasaki', 'Nagasaki', '長崎', 'ながさき', 122.8, 325.1, 'Im Westen von Kyūshū, lange das Tor für den Handel mit den Niederlanden.', 'Auf der künstlichen Insel Dejima lebten die niederländischen Kaufleute. Am 9. August 1945 fiel hier die zweite Atombombe, ein Friedenspark erinnert an die Opfer.'),
  S('kagoshima', 'Kagoshima', '鹿児島', 'かごしま', 136.2, 351.7, 'Im Süden von Kyūshū, gegenüber dem Vulkan Sakurajima.', 'Der Vulkan ist aktiv und streut immer wieder Asche über die Stadt. Hier endet der Kyūshū-Shinkansen, der südlichste Punkt des Netzes.'),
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
/** Reihenfolge für den Rundgang: Regionen wie im Kurs, Städte von Norden nach Süden. */
export const rundgang = (e: Ebene): Ort[] => { const o = EBENEN[e].orte; return [...o.filter(x => !x.xy), ...o.filter(x => x.xy).sort((a, b) => a.xy![1] - b.xy![1])]; };
export const ORTE: Record<string, Ort> = Object.fromEntries([...R_ORTE, ...S_ORTE].map(o => [o.id, o]));
