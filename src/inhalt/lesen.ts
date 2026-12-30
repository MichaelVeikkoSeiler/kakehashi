/* Lesetexte, nach Kana-Reihen gestaffelt. Jeder Satz: Kana mit Lücken | dieselben Wörter mit Kanji (für den Ton) | Bedeutung Wort für Wort, getrennt mit / | Deutsch.
   Ein Text benutzt nur Zeichen bis und mit seiner Reihe r. Kleine Zeichen kommen nicht vor. */
export interface Satzzeile { l: string[]; k: string[]; w: string[]; de: string }
export interface Lesetext { id: string; t: string; z: string; r: string; s: Satzzeile[] }
const PARTIKEL: Record<string, string> = { は: 'Partikel: worüber man spricht', の: 'von, gehört zu', に: 'in, an, auf', と: 'und, mit', も: 'auch', を: 'Partikel: das Objekt', が: 'Partikel: wer oder was', で: 'in, an, mit', へ: 'nach, zu', から: 'von, aus', です: 'ist, sind', でも: 'aber' };
const t = (id: string, titel: string, z: string, r: string, s: string): Lesetext => ({ id: 'le-' + id, t: titel, z, r, s: s.trim().split('\n').map(x => { const [l, k, w, de] = x.split('|').map(y => y.trim()); const a = l.split(' '), g = w.split('/').map(y => y.trim()); let i = 0; return { l: a, k: k.split(' '), w: a.map(y => PARTIKEL[y] ?? g[i++] ?? ''), de }; }) });
export const LESETEXTE: Lesetext[] = [
t('teich', 'Der Teich', '池', 'ka', `
おおきい いけ|大きい 池|gross / Teich|Ein grosser Teich.
あおい いけ|青い 池|blau / Teich|Ein blauer Teich.
あかい こい|赤い 鯉|rot / Karpfen|Ein roter Koi.`),
t('herbst', 'Herbst', '秋', 'ka', `
あき|秋|Herbst|Es ist Herbst.
あかい かき|赤い 柿|rot / Kaki|Eine rote Kaki.
おおきい かき|大きい 柿|gross / Kaki|Eine grosse Kaki.
いい あき|いい 秋|gut, schön / Herbst|Ein schöner Herbst.`),
t('schirm', 'Der Schirm', '傘', 'sa', `
あさ|朝|Morgen|Es ist Morgen.
おおきい えき|大きい 駅|gross / Bahnhof|Ein grosser Bahnhof.
あかい かさ|赤い 傘|rot / Schirm|Ein roter Schirm.
あおい かさ|青い 傘|blau / Schirm|Ein blauer Schirm.`),
t('sushi', 'Lecker!', '鮨', 'sa', `
おいしい すし|おいしい 寿司|lecker / Sushi|Leckeres Sushi.
おいしい おかし|おいしい お菓子|lecker / Süssigkeiten|Leckere Süssigkeiten.
あかい すいか|赤い スイカ|rot / Wassermelone|Eine rote Wassermelone.
すし すき|寿司 好き|Sushi / mögen|Sushi mag ich.`),
t('zimmer', 'Tisch und Stuhl', '机', 'ta', `
ちいさい つくえ|小さい 机|klein / Schreibtisch|Ein kleiner Schreibtisch.
あおい いす|青い 椅子|blau / Stuhl|Ein blauer Stuhl.
つくえ と いす|机 と 椅子|Schreibtisch / Stuhl|Ein Schreibtisch und ein Stuhl.
おおきい とけい|大きい 時計|gross / Uhr|Eine grosse Uhr.`),
t('abend', 'Der Mond', '月', 'ta', `
ちいさい いけ|小さい 池|klein / Teich|Ein kleiner Teich.
おおきい つき|大きい 月|gross / Mond|Ein grosser Mond.
いけ と つき|池 と 月|Teich / Mond|Teich und Mond.
いい おと|いい 音|gut, schön / Klang|Ein schöner Klang.`),
t('katze', 'Hund und Katze', '猫', 'na', `
おおきい いぬ|大きい 犬|gross / Hund|Ein grosser Hund.
ちいさい ねこ|小さい 猫|klein / Katze|Eine kleine Katze.
いぬ の いす に ねこ|犬 の 椅子 に 猫|Hund / Stuhl / Katze|Auf dem Stuhl des Hundes: die Katze.`),
t('sommer', 'Sommer auf dem Land', '夏', 'na', `
あつい なつ|暑い 夏|heiss / Sommer|Ein heisser Sommer.
いなか の いえ|田舎 の 家|Land, ländliche Gegend / Haus|Ein Haus auf dem Land.
いけ に さかな|池 に 魚|Teich / Fisch|Im Teich Fische.
そと に いぬ と ねこ|外 に 犬 と 猫|draussen / Hund / Katze|Draussen Hund und Katze.`),
t('bruecke', 'Die rote Brücke', '橋', 'ha', `
あかい はし|赤い 橋|rot / Brücke|Eine rote Brücke.
はし の した に いけ|橋 の 下 に 池|Brücke / unten / Teich|Unter der Brücke ein Teich.
いけ に こい|池 に 鯉|Teich / Karpfen|Im Teich ein Koi.
はし の うえ に ひと|橋 の 上 に 人|Brücke / oben / Mensch|Auf der Brücke ein Mensch.`),
t('schachtel', 'Was ist in der Schachtel?', '箱', 'ha', `
おおきい はこ|大きい 箱|gross / Schachtel|Eine grosse Schachtel.
はこ の なか は なに|箱 の 中 は 何|Schachtel / innen / was|Was ist in der Schachtel?
はな|花|Blume|Blumen?
いいえ ねこ|いいえ 猫|nein / Katze|Nein, die Katze.`),
t('meer', 'Ans Meer', '海', 'ma', `
なつ に うみ へ いきます|夏 に 海 へ 行きます|Sommer / Meer / gehen, fahren|Im Sommer fahre ich ans Meer.
うみ は あおい|海 は 青い|Meer / blau|Das Meer ist blau.
あめ の あさ も すき|雨 の 朝 も 好き|Regen / Morgen / mögen|Auch Regenmorgen mag ich.`),
t('stadt', 'Die kleine Stadt', '町', 'ma', `
ちいさい まち|小さい 町|klein / Stadt|Eine kleine Stadt.
まち の なか に みせ|町 の 中 に 店|Stadt / innen, Mitte / Laden|Mitten in der Stadt ein Laden.
みせ の もち は おいしい|店 の 餅 は おいしい|Laden / Reiskuchen / lecker|Die Reiskuchen des Ladens sind lecker.
おかし も おいしい|お菓子 も おいしい|Süssigkeiten / lecker|Die Süssigkeiten sind auch lecker.`),
t('winter', 'Winter in den Bergen', '雪', 'ya', `
ふゆ の やま|冬 の 山|Winter / Berg|Berge im Winter.
そと は さむい|外 は 寒い|draussen / kalt|Draussen ist es kalt.
へや の なか は あたたかい|部屋 の 中 は 暖かい|Zimmer / innen / warm|Im Zimmer ist es warm.
やま の うえ に ゆき|山 の 上 に 雪|Berg / oben / Schnee|Auf den Bergen liegt Schnee.`),
t('kirsche', 'Kirschblüten', '桜', 'ra', `
はる の もり|春 の 森|Frühling / Wald|Ein Wald im Frühling.
とり の こえ|鳥 の 声|Vogel / Stimme|Vogelstimmen.
さくら の した に ひと|桜 の 下 に 人|Kirschblüte / unten / Mensch|Unter den Kirschblüten Menschen.
そら は あおい|空 は 青い|Himmel / blau|Der Himmel ist blau.
はる は たのしい|春 は 楽しい|Frühling / macht Freude|Der Frühling macht Freude.`),
t('zug', 'Im Shinkansen', '鉄', 'wa', `
わたし は しんかんせん に のります|私 は 新幹線 に 乗ります|ich / Shinkansen / einsteigen, fahren mit|Ich fahre mit dem Shinkansen.
ほん を よみます|本 を 読みます|Buch / lesen|Ich lese ein Buch.
うみ と やま を みます|海 と 山 を 見ます|Meer / Berg / sehen, anschauen|Ich schaue aufs Meer und auf die Berge.
おんせん の まち へ いきます|温泉 の 町 へ 行きます|heisse Quelle / Stadt / gehen, fahren|Ich fahre in eine Stadt mit heissen Quellen.`),
t('garten', 'Mein Garten', '庭', 'wa', `
わたし の にわ は ちいさい|私 の 庭 は 小さい|ich / Garten / klein|Mein Garten ist klein.
にわ に さくら の き|庭 に 桜 の 木|Garten / Kirsche / Baum|Im Garten ein Kirschbaum.
き の した に いわ|木 の 下 に 岩|Baum / unten / Fels|Unter dem Baum ein Fels.
わたし は はな を みます|私 は 花 を 見ます|ich / Blume / sehen, anschauen|Ich schaue die Blumen an.`),
t('fuji', 'Der Fuji im Fenster', '窓', 'da', `
あさ えき で おかし を かいます|朝 駅 で お菓子 を 買います|Morgen / Bahnhof / Süssigkeiten / kaufen|Am Morgen kaufe ich am Bahnhof Süssigkeiten.
しんかんせん は はやい です|新幹線 は 速い です|Shinkansen / schnell|Der Shinkansen ist schnell.
まど から ふじさん が みえます|窓 から 富士山 が 見えます|Fenster / Fuji / zu sehen sein|Vom Fenster aus sieht man den Fuji.
とても おおきい です|とても 大きい です|sehr / gross|Er ist sehr gross.
わたし は うれしい です|私 は 嬉しい です|ich / glücklich, froh|Ich freue mich.`),
t('tusche', 'Schwarze Hände', '墨', 'da', `
わたし は ふで で かきます|私 は 筆 で 書きます|ich / Pinsel / schreiben|Ich schreibe mit dem Pinsel.
すみ は くろい です|墨 は 黒い です|Tusche / schwarz|Die Tusche ist schwarz.
わたし の て も くろい です|私 の 手 も 黒い です|ich / Hand / schwarz|Meine Hände sind auch schwarz.
でも たのしい です|でも 楽しい です|macht Freude|Aber es macht Freude.`),
t('zoo', 'Sonntag im Zoo', '象', 'ba', `
にちようび に どうぶつえん へ いきます|日曜日 に 動物園 へ 行きます|Sonntag / Zoo / gehen|Am Sonntag gehe ich in den Zoo.
ぞう は おおきい です|象 は 大きい です|Elefant / gross|Der Elefant ist gross.
さる は みかん を たべます|猿 は みかん を 食べます|Affe / Mandarine / essen|Der Affe isst eine Mandarine.
わたし も たべます|私 も 食べます|ich / essen|Ich esse auch eine.`),
t('spaziergang', 'Spaziergang mit Hund', '犬', 'pa', `
ともだち と さんぽ を します|友達 と 散歩 を します|Freundin, Freund / Spaziergang / machen|Ich mache mit einem Freund einen Spaziergang.
いぬ は はやい です|犬 は 速い です|Hund / schnell|Der Hund ist schnell.
みず を のみます|水 を 飲みます|Wasser / trinken|Er trinkt Wasser.
それから うち へ かえります|それから うち へ 帰ります|danach / Zuhause / heimgehen|Danach gehen wir nach Hause.`),
];
