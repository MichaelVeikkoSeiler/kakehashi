/* Die wichtigsten Verben, jedes in einem kurzen Satz. Das japanische Verb bleibt für alle Personen gleich, nur das Deutsche ändert sich. */
import { zeilen } from './zeilen';
export type Form = 0 | 1 | 2 | 3;
export const FORMEN = ['Gegenwart', 'Verneint', 'Vergangen', 'Vergangen verneint'];
/** de = Satzanfang auf Deutsch, p = Spalte der deutschen Beugung */
export interface Person { k: string; l: string; de: string; name: string; p: number; hinweis: string }
export const PERSONEN: Person[] = [
  { k: '私', l: 'わたし', de: 'Ich', name: 'ich', p: 0, hinweis: 'Passt immer, für Frauen und Männer. Im Alltag lässt man es meist weg.' },
  { k: 'あなた', l: 'あなた', de: 'Du', name: 'du', p: 1, hinweis: 'Klingt oft zu direkt. Sag lieber den Namen mit さん oder lass die Anrede weg.' },
  { k: '彼', l: 'かれ', de: 'Er', name: 'er', p: 2, hinweis: 'Heisst auch «mein Freund» im Sinn von Partner.' },
  { k: '彼女', l: 'かのじょ', de: 'Sie', name: 'sie (eine Frau)', p: 2, hinweis: 'Heisst auch «meine Freundin» im Sinn von Partnerin.' },
  { k: '山田さん', l: 'やまださん', de: 'Yamada-san', name: 'Yamada-san', p: 2, hinweis: 'So sprichst du über andere und auch mit ihnen: Name plus さん. Das ist der natürlichste Weg.' },
  { k: '私たち', l: 'わたしたち', de: 'Wir', name: 'wir', p: 3, hinweis: '私 plus たち für die Mehrzahl.' },
  { k: 'みなさん', l: 'みなさん', de: 'Ihr', name: 'ihr', p: 4, hinweis: 'Wörtlich «alle zusammen», höfliche Anrede für eine Gruppe.' },
  { k: '彼ら', l: 'かれら', de: 'Sie', name: 'sie (mehrere)', p: 5, hinweis: 'Für mehrere Personen, eher in geschriebenen Texten.' },
];
export interface Verb { g: string; id: string; inf: string; l: string; k: string; wl: string; wk: string; b: string; pr: string[]; ve: string; o: string; n: string; r: string; formen?: string[][]; nur?: number[]; tipp?: string }
/* Gruppe|id|Deutsch|Satz ohne Endung (Kana)|(Kanji)|Wörterbuchform Kana|Kanji|Beugung: 1 u-Verb, 2 ru-Verb, 3 unregelmässig, - kein Verb|Gegenwart ich,du,er,wir,ihr,sie|Vergangen: h:/s: Partizip oder =Formen|Ergänzung|verneint|Rest am Satzende */
const ROH = zeilen(`
Sein und haben|desu|sein|げんき|元気|です|です|-|bin,bist,ist,sind,seid,sind|=war,warst,war,waren,wart,waren|munter|nicht munter|
Sein und haben|imasuort|sein (an einem Ort)|うち に い|うち に い|いる|いる|2|bin,bist,ist,sind,seid,sind|=war,warst,war,waren,wart,waren|zu Hause|nicht zu Hause|
Sein und haben|iimasu|heissen|たなか と いい|田中 と いい|いう|いう|1|heisse,heisst,heisst,heissen,heisst,heissen|=hiess,hiessest,hiess,hiessen,hiesst,hiessen|Tanaka|nicht Tanaka|
Sein und haben|arimasu|haben (Dinge, Zeit)|じかん が あり|時間 が あり|ある|ある|1|habe,hast,hat,haben,habt,haben|=hatte,hattest,hatte,hatten,hattet,hatten|Zeit|keine Zeit|
Sein und haben|imasu|haben (Familie, Tiere)|こども が い|子供 が い|いる|いる|2|habe,hast,hat,haben,habt,haben|=hatte,hattest,hatte,hatten,hattet,hatten|Kinder|keine Kinder|
Sein und haben|motteimasu|besitzen, dabeihaben|くるま を もってい|車 を 持ってい|もつ|持つ|1|habe,hast,hat,haben,habt,haben|=hatte,hattest,hatte,hatten,hattet,hatten|ein Auto|kein Auto|
Sein und haben|sundeimasu|wohnen|ベルン に すんでい|ベルン に 住んでい|すむ|住む|1|wohne,wohnst,wohnt,wohnen,wohnt,wohnen|h:gewohnt|in Bern|nicht in Bern|
Alltag|nomimasu|trinken|おちゃ を のみ|お茶 を 飲み|のむ|飲む|1|trinke,trinkst,trinkt,trinken,trinkt,trinken|h:getrunken|Tee|keinen Tee|
Alltag|tabemasu|essen|パン を たべ|パン を 食べ|たべる|食べる|2|esse,isst,isst,essen,esst,essen|h:gegessen|Brot|kein Brot|
Alltag|shimasu|machen, tun|しゅくだい を し|宿題 を し|する|する|3|mache,machst,macht,machen,macht,machen|h:gemacht|Hausaufgaben|keine Hausaufgaben|
Alltag|hatarakimasu|arbeiten|ここ で はたらき|ここ で 働き|はたらく|働く|1|arbeite,arbeitest,arbeitet,arbeiten,arbeitet,arbeiten|h:gearbeitet|hier|nicht hier|
Alltag|okimasu|aufstehen|はやく おき|早く 起き|おきる|起きる|2|stehe,stehst,steht,stehen,steht,stehen|s:aufgestanden|früh|nicht früh|auf
Alltag|nemasu|schlafen gehen|はやく ね|早く 寝|ねる|寝る|2|gehe,gehst,geht,gehen,geht,gehen|s:schlafen gegangen|früh|nicht früh|schlafen
Alltag|kaimasu|kaufen|きっぷ を かい|切符 を 買い|かう|買う|1|kaufe,kaufst,kauft,kaufen,kauft,kaufen|h:gekauft|eine Fahrkarte|keine Fahrkarte|
Alltag|tsukurimasu|zubereiten, herstellen|べんとう を つくり|弁当 を 作り|つくる|作る|1|mache,machst,macht,machen,macht,machen|h:gemacht|ein Bentō|kein Bentō|
Alltag|tsukaimasu|benutzen|はし を つかい|箸 を 使い|つかう|使う|1|benutze,benutzt,benutzt,benutzen,benutzt,benutzen|h:benutzt|Stäbchen|keine Stäbchen|
Unterwegs|ikimasu|gehen, fahren|きょうと に いき|京都 に 行き|いく|行く|1|fahre,fährst,fährt,fahren,fahrt,fahren|s:gefahren|nach Kyoto|nicht nach Kyoto|
Unterwegs|kimasu|kommen|にほん に き|日本 に 来|くる|来る|3|komme,kommst,kommt,kommen,kommt,kommen|s:gekommen|nach Japan|nicht nach Japan|
Unterwegs|kaerimasu|heimkehren|うち に かえり|うち に 帰り|かえる|帰る|1|gehe,gehst,geht,gehen,geht,gehen|s:gegangen|nach Hause|nicht nach Hause|
Unterwegs|norimasu|einsteigen, nehmen|でんしゃ に のり|電車 に 乗り|のる|乗る|1|nehme,nimmst,nimmt,nehmen,nehmt,nehmen|h:genommen|den Zug|nicht den Zug|
Unterwegs|machimasu|warten|でんしゃ を まち|電車 を 待ち|まつ|待つ|1|warte,wartest,wartet,warten,wartet,warten|h:gewartet|auf den Zug|nicht auf den Zug|
Unterwegs|aimasu|treffen|ともだち に あい|友達 に 会い|あう|会う|1|treffe,triffst,trifft,treffen,trefft,treffen|h:getroffen|Freunde|keine Freunde|
Sprache und Sinne|mimasu|sehen, schauen|えいが を み|映画 を 見|みる|見る|2|sehe,siehst,sieht,sehen,seht,sehen|h:gesehen|einen Film|keinen Film|
Sprache und Sinne|kikimasu|hören, fragen|おんがく を きき|音楽 を 聞き|きく|聞く|1|höre,hörst,hört,hören,hört,hören|h:gehört|Musik|keine Musik|
Sprache und Sinne|hanashimasu|sprechen|にほんご を はなし|日本語 を 話し|はなす|話す|1|spreche,sprichst,spricht,sprechen,sprecht,sprechen|h:gesprochen|Japanisch|kein Japanisch|
Sprache und Sinne|yomimasu|lesen|ほん を よみ|本 を 読み|よむ|読む|1|lese,liest,liest,lesen,lest,lesen|h:gelesen|ein Buch|kein Buch|
Sprache und Sinne|kakimasu|schreiben|てがみ を かき|手紙 を 書き|かく|書く|1|schreibe,schreibst,schreibt,schreiben,schreibt,schreiben|h:geschrieben|einen Brief|keinen Brief|
Sprache und Sinne|benkyoushimasu|lernen|にほんご を べんきょうし|日本語 を 勉強し|べんきょうする|勉強する|3|lerne,lernst,lernt,lernen,lernt,lernen|h:gelernt|Japanisch|kein Japanisch|
Können, wissen, wollen|wakarimasu|verstehen|にほんご が わかり|日本語 が わかり|わかる|わかる|1|verstehe,verstehst,versteht,verstehen,versteht,verstehen|h:verstanden|Japanisch|kein Japanisch|
Können, wissen, wollen|shitteimasu|kennen, wissen|この ひと を しってい|この 人 を 知ってい|しる|知る|1|kenne,kennst,kennt,kennen,kennt,kennen|h:gekannt|diese Person|diese Person nicht|
Können, wissen, wollen|dekimasu|können|りょうり が でき|料理 が でき|できる|できる|2|kann,kannst,kann,können,könnt,können|=konnte,konntest,konnte,konnten,konntet,konnten|kochen|nicht kochen|
Können, wissen, wollen|suki|mögen|おちゃ が すき|お茶 が 好き|すき|好き|-|mag,magst,mag,mögen,mögt,mögen|=mochte,mochtest,mochte,mochten,mochtet,mochten|Tee|keinen Tee|
Können, wissen, wollen|tai|etwas tun wollen|ラーメン を たべた|ラーメン を 食べた|たべたい|食べたい|-|möchte,möchtest,möchte,möchten,möchtet,möchten|=wollte,wolltest,wollte,wollten,wolltet,wollten|Ramen|keine Ramen|essen
Können, wissen, wollen|hoshii|etwas haben wollen|あたらしい ほん が ほし|新しい 本 が ほし|ほしい|ほしい|-|möchte,möchtest,möchte,möchten,möchtet,möchten|=wollte,wolltest,wollte,wollten,wolltet,wollten|ein neues Buch|kein neues Buch|haben
`);
const gleich = (a: string[]) => a.map(x => [x, x]), DESU = gleich([' です', ' じゃありません', ' でした', ' じゃありませんでした']), TAI = gleich(['い です', 'くない です', 'かった です', 'くなかった です']), MASU = gleich(['ます', 'ません', 'ました', 'ませんでした']);
const ANDERS: Record<string, Partial<Verb>> = {
  desu: { formen: DESU, tipp: 'です ist kein richtiges Verb. Es steht nach Nomen und Eigenschaften, 元気 heisst gesund und munter.' },
  imasuort: { tipp: 'います für Menschen und Tiere, あります für Dinge und Orte.' },
  iimasu: { tipp: 'Wörtlich: «Man sagt Tanaka.» Setze statt 田中 deinen Namen ein.' },
  arimasu: { tipp: 'Wörtlich: «Zeit ist vorhanden.» Was man hat, steht mit が.' },
  imasu: { tipp: 'Bei Menschen und Tieren steht います statt あります.' },
  motteimasu: { tipp: 'Für Dinge, die dir gehören oder die du bei dir trägst.' },
  sundeimasu: { tipp: 'ています beschreibt einen Zustand, der andauert.' },
  aimasu: { tipp: 'Wen du triffst, steht mit に, nicht mit を.' }, norimasu: { tipp: 'Worin du fährst, steht mit に.' },
  kikimasu: { tipp: 'Dasselbe Verb heisst auch «fragen».' }, benkyoushimasu: { tipp: 'Viele Nomen werden mit します zum Verb.' },
  shitteimasu: { formen: [['しっています', '知っています'], ['しりません', '知りません'], ['しっていました', '知っていました'], ['しりませんでした', '知りませんでした']], tipp: 'Ausnahme: Verneint heisst es 知りません, nicht 知っていません.' },
  dekimasu: { tipp: 'Was du kannst, steht mit が.' },
  suki: { formen: DESU, tipp: '好き ist im Japanischen eine Eigenschaft, darum です statt ます. Was du magst, steht mit が.' },
  tai: { formen: TAI, nur: [0, 5], tipp: 'Aus 食べます wird 食べたい. Nur für dich selbst: Wünsche anderer drückt man anders aus.' },
  hoshii: { formen: TAI, nur: [0, 5], tipp: 'Für Dinge, die du haben möchtest. Nur für dich selbst oder als Frage.' },
};
export const VERBEN: Verb[] = ROH.map(([g, id, inf, l, k, wl, wk, b, pr, ve, o, n, r]) => ({ g, id, inf, l, k, wl, wk, b, pr: pr.split(','), ve, o, n, r: r ?? '', ...ANDERS[id] }));
export const VGRUPPEN = [...new Set(VERBEN.map(v => v.g))];
export const BEUGUNG: Record<string, string> = { 1: 'u-Verb', 2: 'ru-Verb', 3: 'unregelmässig', '-': 'kein Verb im engeren Sinn' };
/** Aussage ohne Person: [Kana, Kanji], mit Leerzeichen zwischen den Bausteinen. */
export function aussage(v: Verb, f: Form): [string, string] { const e = (v.formen ?? MASU)[f]; if (v.id === 'shitteimasu') return [v.l.replace(/しってい$/, e[0]), v.k.replace(/知ってい$/, e[1])]; return [v.l + e[0], v.k + e[1]]; }
const GRUND: Record<string, string> = { motteimasu: 'ein Auto haben', nemasu: 'früh schlafen gehen', tsukurimasu: 'ein Bentō machen', ikimasu: 'nach Kyoto fahren', kaerimasu: 'nach Hause gehen', norimasu: 'den Zug nehmen', dekimasu: 'kochen können', tai: 'Ramen essen wollen', hoshii: 'ein neues Buch wollen' };
const HABEN = ['habe', 'hast', 'hat', 'haben', 'habt', 'haben'], SEIN = ['bin', 'bist', 'ist', 'sind', 'seid', 'sind'];
export function deutsch(v: Verb, p: Person, f: Form): string {
  const o = f % 2 ? v.n : v.o, i = p.p; let t: string[];
  if (f < 2) t = [v.pr[i], o, v.r]; else if (v.ve[0] === '=') t = [v.ve.slice(1).split(',')[i], o, v.r]; else t = [(v.ve[0] === 's' ? SEIN : HABEN)[i], o, v.ve.slice(2)];
  return [p.de, ...t].filter(Boolean).join(' ') + '.';
}
/** Grundform für Lernkarten, zum Beispiel «Tee trinken». */
export const grund = (v: Verb) => GRUND[v.id] ?? `${v.o} ${v.inf.split(/,| \(/)[0]}`;
/** Kann dieses Verb mit dieser Person stehen? */
export const geht = (v: Verb, p: Person) => !v.nur || v.nur.includes(PERSONEN.indexOf(p));
