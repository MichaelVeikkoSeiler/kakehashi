import type { Frage } from './kultur';
import { zeilen } from './zeilen';
/** Ein Stück Satz: Text, Lesung, Schrift, Umschrift, Aufgabe im Satz */
export type Stueck = [string, string, 'Kanji' | 'Hiragana' | 'Katakana', string, string];
/** Kapitel des Grammatikkurses. b = Beispiele: Kana|Kanji|Deutsch. mix = erstes Beispiel nach Schriften zerlegt */
export interface Kapitel { id: string; t: string; j: string; p: string[]; b: string[][]; q: Frage[]; mix?: Stueck[] }
const k = (id: string, t: string, j: string, p: string[], b: string, q: Frage[], mix?: Stueck[]): Kapitel => ({ id, t, j, p, b: b.trim() ? zeilen(b) : [], q, mix });
export const GRAMMATIK: Kapitel[] = [
k('schrift', 'Drei Schriften in einem Satz', '字', ['Japanisch mischt drei Schriften. Kanji tragen die Bedeutung, Hiragana die Endungen und Partikel, Katakana schreibt Fremdwörter und viele Klangwörter.', 'Zwischen den Wörtern steht keine Lücke. Kommt nach Hiragana wieder ein Kanji, beginnt meist ein neues Wort. Im Beispiel siehst du es bei を飲: Nach を fängt «trinken» an.', 'Einem Kanji siehst du die Bedeutung an, aber nicht die Aussprache. Darum stehen manchmal kleine Hiragana darüber, die Furigana. Über 私 steht わたし, also sagst du «watashi». Du findest sie in Kinderbüchern und Lehrmitteln.'], `
わたし は コーヒー を のみます 。|私 は コーヒー を 飲みます 。|Ich trinke Kaffee.`, [['Womit schreibt man Fremdwörter?', 'Katakana', 'Hiragana', 'Kanji'], ['Was sind Furigana?', 'Kleine Lesehilfen über Kanji', 'Eine vierte Schrift', 'Satzzeichen'], ['In welcher Schrift steht die Endung みます?', 'Hiragana', 'Katakana', 'Kanji']], [['私', 'わたし', 'Kanji', 'watashi', 'ich'], ['は', '', 'Hiragana', 'wa', 'Partikel, zeigt das Thema'], ['コーヒー', '', 'Katakana', 'kōhī', 'Kaffee, ein Fremdwort'], ['を', '', 'Hiragana', 'o', 'Partikel, zeigt das Objekt'], ['飲', 'の', 'Kanji', 'no', 'Wortkern «trinken»'], ['みます', '', 'Hiragana', 'mimasu', 'Endung, höflich']]),
k('laute', 'Aussprache', '音', ['Fünf Vokale: a, i, u, e, o. Sie klingen immer gleich, kurz und klar. Das u ist flach, die Lippen bleiben locker.', 'Das r liegt zwischen r und l: Die Zungenspitze tippt kurz an den Gaumen. In です und ます ist das u am Ende fast stumm.', 'Das を liest man heute wie o. は als Partikel liest man wa, へ als Partikel e.'], `
すき です 。|好き です 。|Ich mag es. (fast: s’ki dess)
ラーメン を たべます 。|ラーメン を 食べます 。|Ich esse Ramen.`, [['Wie klingt です am Satzende?', 'Fast wie «dess»', 'Wie «desuu»', 'Wie «deschu»'], ['Wie liest man は als Partikel?', 'wa', 'ha', 'ba']]),
k('rhythmus', 'Lange Vokale und Rhythmus', '拍', ['Japanisch zählt in Moren: Jedes Kana dauert etwa gleich lang. に-ほ-ん hat drei, と-う-きょ-う vier. Auch ん, kleines っ und der Dehnungsstrich ー zählen je einen Schlag.', 'Die Länge entscheidet über die Bedeutung. おばさん ist die Tante, おばあさん die Grossmutter. Klatsche beim Üben mit.', 'Das kleine っ ist eine kurze Pause vor dem nächsten Konsonanten.'], `
おばさん です 。|おばさん です 。|Das ist meine Tante.
おばあさん です 。|おばあさん です 。|Das ist meine Grossmutter.
きって を かいます 。|切手 を 買います 。|Ich kaufe Briefmarken.`, [['Wie viele Moren hat にほん?', 'Drei', 'Zwei', 'Vier'], ['Was bewirkt ein kleines っ?', 'Eine kurze Pause vor dem Konsonanten', 'Einen langen Vokal', 'Eine Frage']]),
k('tonhoehe', 'Tonhöhenakzent', '高', ['Deutsch betont mit Kraft, Japanisch mit Tonhöhe. Jede Silbe ist hoch oder tief. Im Tokioter Standard fällt die Tonhöhe pro Wort höchstens einmal.', 'Das bekannteste Beispiel: はし mit hohem Anfang sind Essstäbchen (箸), mit tiefem Anfang ist es die Brücke (橋). In Kansai ist das Muster anders.', 'Aus dem Zusammenhang wird fast immer klar, was du meinst. Höre genau hin und ahme die Melodie nach, statt einzelne Silben zu drücken.'], `
はし で たべます 。|箸 で 食べます 。|Ich esse mit Stäbchen.
はし を わたります 。|橋 を 渡ります 。|Ich gehe über die Brücke.`, [['Womit betont Japanisch?', 'Mit der Tonhöhe', 'Mit der Lautstärke', 'Mit der Länge'], ['はし mit hohem Anfang heisst in Tokio …', 'Essstäbchen', 'Brücke', 'Säule']]),
k('satz', 'Satzstellung', '文', ['Das Verb steht am Schluss. Davor kommen Thema, Zeit, Ort und Objekt. Die Reihenfolge davor ist recht frei, weil Partikel die Rollen anzeigen.', 'Was klar ist, lässt man weg. «Ich» und «du» hörst du selten.', 'Beschreibungen stehen immer vor dem, was sie beschreiben.'], `
わたし は きょうと で おちゃ を のみます 。|私 は 京都 で お茶 を 飲みます 。|Ich trinke in Kyoto Tee.
あした いきます 。|明日 行きます 。|Ich gehe morgen. (ohne «ich»)`, [['Wo steht das Verb?', 'Am Satzende', 'An zweiter Stelle', 'Am Satzanfang'], ['Was lässt man oft weg?', 'Das Wort für «ich»', 'Das Verb', 'Die Partikel を']]),
k('partikel', 'Die wichtigsten Partikel', '助', ['Partikel stehen hinter dem Wort. は nennt das Thema, が das Subjekt, を das direkte Objekt.', 'に zeigt Ziel, Zeitpunkt oder wo etwas ist. で zeigt, wo etwas geschieht und womit. と heisst «und» oder «zusammen mit». の verbindet wie «von». も heisst «auch».', 'は und が unterscheiden sich fein: は spricht über etwas Bekanntes, が hebt etwas Neues hervor.'], `
でんしゃ で きょうと に いきます 。|電車 で 京都 に 行きます 。|Ich fahre mit dem Zug nach Kyoto.
ともだち と おちゃ を のみます 。|友達 と お茶 を 飲みます 。|Ich trinke mit einem Freund Tee.
わたし の ほん です 。|私 の 本 です 。|Das ist mein Buch.
わたし も いきます 。|私 も 行きます 。|Ich gehe auch.`, [['Welche Partikel zeigt das direkte Objekt?', 'を', 'に', 'は'], ['«Mit dem Zug» heisst …', '電車で', '電車に', '電車を'], ['Was heisst も?', 'auch', 'aber', 'oder']]),
k('desumasu', 'Desu und masu', '丁', ['です macht Nomen und Eigenschaftswörter höflich, ます die Verben. Mit dieser Form liegst du bei Fremden immer richtig.', 'Es gibt nur zwei Zeiten: ます für Gegenwart und Zukunft, ました für Vergangenheit. Aus です wird でした.'], `
がくせい です 。|学生 です 。|Ich bin Student.
がくせい でした 。|学生 でした 。|Ich war Student.
ほん を よみました 。|本 を 読みました 。|Ich habe ein Buch gelesen.`, [['Wie heisst «ich habe gegessen»?', '食べました', '食べます', '食べません'], ['Welche Zeiten deckt ます ab?', 'Gegenwart und Zukunft', 'Nur Gegenwart', 'Nur Vergangenheit']]),
k('fragen', 'Fragen bilden', '問', ['Hänge か ans Satzende. Die Wortstellung bleibt, die Stimme geht leicht nach oben. In formellen Texten steht ein Punkt statt eines Fragezeichens.', 'Fragewörter stehen dort, wo die Antwort stünde: 何 was, 誰 wer, どこ wo, いつ wann, いくら wie viel Geld, どうして warum.'], `
これ は なん です か 。|これ は 何 です か 。|Was ist das?
いつ いきます か 。|いつ 行きます か 。|Wann gehen Sie?`, [['Was macht aus einer Aussage eine Frage?', 'か am Ende', 'か am Anfang', 'Eine andere Wortstellung'], ['Was heisst どこ?', 'wo', 'wer', 'wann']]),
k('nein', 'Verneinen', '否', ['Verben: ます wird zu ません, in der Vergangenheit zu ませんでした.', 'Nomen und な-Adjektive: です wird zu じゃありません oder förmlicher ではありません.', 'い-Adjektive: das い wird zu くない, dann です. いい «gut» ist eine Ausnahme: よくない.'], `
にく は たべません 。|肉 は 食べません 。|Fleisch esse ich nicht.
がくせい じゃありません 。|学生 じゃありません 。|Ich bin kein Student.
たかくない です 。|高くない です 。|Es ist nicht teuer.`, [['«Ich trinke nicht» heisst …', '飲みません', '飲みました', '飲みますか'], ['Verneinung von 高いです?', '高くないです', '高いじゃないです', '高いません']]),
k('hoeflich', 'Höflichkeitsformen', '敬', ['Drei Ebenen: vertraut unter Freunden, höflich mit です und ます, sowie Keigo im Dienst am Kunden. Du brauchst die mittlere und verstehst Keigo mit der Zeit.', 'Hänge さん an Namen anderer, nie an deinen eigenen. Ein お oder ご vor Nomen wirkt höflich: お茶, ご飯.', 'In Läden hörst du いらっしゃいませ (willkommen). Darauf musst du nichts antworten, ein Nicken genügt.'], `
たなかさん です か 。|田中さん です か 。|Sind Sie Frau Tanaka?
いらっしゃいませ 。|いらっしゃいませ 。|Willkommen. (im Laden)`, [['Wo steht さん nie?', 'Am eigenen Namen', 'An Nachnamen', 'An Vornamen von anderen'], ['Was sagst du auf いらっしゃいませ?', 'Nichts, ein Nicken genügt', 'ありがとうございます', 'さようなら']]),
k('zaehlen', 'Zahlen und Zählwörter', '数', ['Ab elf baust du zusammen: 十一 ist 11, 二十 ist 20, 二十五 ist 25. Grosse Zahlen zählen in Zehntausendern: 一万 ist 10’000.', 'Beim Zählen kommt ein Zählwort dazu, je nach Form: 枚 für Flaches, 本 für Langes, 人 für Menschen, 台 für Fahrzeuge und Maschinen.', 'Wenn du unsicher bist, zähle mit 一つ, 二つ, 三つ bis 九つ. Das passt für viele Dinge. Ausnahmen: 一人 ひとり, 二人 ふたり.'], `
きっぷ を にまい ください 。|切符 を 二枚 ください 。|Zwei Fahrkarten, bitte.
ふたり です 。|二人 です 。|Wir sind zu zweit.
おちゃ を ひとつ ください 。|お茶 を 一つ ください 。|Einen Tee, bitte.`, [['Welches Zählwort passt zu Fahrkarten?', '枚', '本', '台'], ['Was ist 一万?', '10’000', '1000', '100’000'], ['Wie liest man 二人?', 'futari', 'ninin', 'nijin']]),
k('verben', 'Verben', '動', ['Verben kennen keine Personen: 行きます heisst ich gehe, du gehst, sie gehen.', 'Im Wörterbuch enden sie auf u: 行く, 食べる, 飲む. Drei Gruppen: u-Verben (飲む wird 飲みます), ru-Verben (食べる wird 食べます) und zwei unregelmässige: する «tun» wird します, 来る «kommen» wird 来ます.', 'Mit der て-Form bittest du: 待ってください «bitte warten Sie».'], `
のむ と のみます 。|飲む と 飲みます 。|trinken: Wörterbuchform und höfliche Form
ちょっと まって ください 。|ちょっと 待って ください 。|Bitte warten Sie kurz.`, [['Höfliche Form von 食べる?', '食べます', '食べります', '食べるます'], ['Welche zwei Verben sind unregelmässig?', 'する und 来る', '行く und 見る', '飲む und 食べる']]),
k('adjektive', 'Adjektive', '形', ['い-Adjektive enden auf い und beugen sich selbst: 高い, 高くない, 高かった.', 'な-Adjektive verhalten sich wie Nomen. Vor einem Nomen brauchen sie な: 静かな庭, きれいな花. きれい endet zwar auf い, gehört aber hierher.'], `
おもしろい ほん です 。|面白い 本 です 。|Das ist ein interessantes Buch.
しずかな まち です 。|静かな 町 です 。|Das ist ein ruhiges Städtchen.
たのしかった です 。|楽しかった です 。|Es war schön.`, [['«Ein stiller Garten» heisst …', '静かな庭', '静かい庭', '静か庭'], ['Zu welcher Gruppe gehört きれい?', 'な-Adjektive', 'い-Adjektive', 'Verben']]),
k('dialog', 'Ein kleiner Dialog', '話', ['Hier kommt alles zusammen. Lies zuerst laut, dann höre zu und sprich nach. Achte auf は, を, か und die Satzenden.', 'ね am Ende sucht Zustimmung («nicht wahr?»), よ betont etwas Neues («weisst du»).'], `
はじめまして 。 マルコ です 。|はじめまして 。 マルコ です 。|Freut mich. Ich bin Marco.
おしごと は なん です か 。|お仕事 は 何 です か 。|Was arbeiten Sie?
デザイナー です 。|デザイナー です 。|Ich bin Designer.
にほんご が じょうず です ね 。|日本語 が 上手 です ね 。|Sie können gut Japanisch.
いいえ 、 まだまだ です 。|いいえ 、 まだまだ です 。|Nein, noch lange nicht.`, [['Was macht ね am Satzende?', 'Es sucht Zustimmung', 'Es verneint', 'Es macht eine Vergangenheit'], ['Wie reagiert man bescheiden auf ein Lob?', 'いいえ、まだまだです', 'はい、上手です', 'さようなら']])];
