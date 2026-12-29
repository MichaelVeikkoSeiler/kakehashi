import { zeilen } from './zeilen';
/* Wörter für das Suchspiel: Lesung | Schreibweise für den Ton | Deutsch. Nur Wörter ohne kleine Zeichen, damit eine Silbe genau ein Feld ist. */
const ROH = `
あお|青|Blau
あい|愛|Liebe
いえ|家|Haus
うえ|上|oben
いい|いい|gut
あう|会う|treffen
いう|言う|sagen
おおい|多い|viele
えき|駅|Bahnhof
あか|赤|Rot
あき|秋|Herbst
いけ|池|Teich
かき|柿|Kaki
いか|イカ|Tintenfisch
こえ|声|Stimme
かお|顔|Gesicht
きく|聞く|hören
かく|書く|schreiben
いく|行く|gehen
あかい|赤い|rot
あおい|青い|blau
おおきい|大きい|gross
きかい|機械|Maschine
いき|息|Atem
かい|貝|Muschel
ここ|ここ|hier
こい|鯉|Karpfen
おか|丘|Hügel
けいこ|稽古|Übung, Training
かさ|傘|Schirm
あさ|朝|Morgen
いす|椅子|Stuhl
すし|寿司|Sushi
しお|塩|Salz
あし|足|Fuss, Bein
うし|牛|Rind
せかい|世界|Welt
すき|好き|mögen
おかし|お菓子|Süssigkeiten
かかし|かかし|Vogelscheuche
さけ|酒|Sake
しか|鹿|Hirsch
すいか|スイカ|Wassermelone
おいしい|おいしい|lecker
あそこ|あそこ|dort drüben
そこ|そこ|dort
うそ|嘘|Lüge
くち|口|Mund
つき|月|Mond
した|下|unten
うた|歌|Lied
たけ|竹|Bambus
いと|糸|Faden
ちち|父|mein Vater
とけい|時計|Uhr
ちかてつ|地下鉄|U-Bahn
てつ|鉄|Eisen
おと|音|Geräusch, Klang
そと|外|draussen
くつ|靴|Schuhe
つくえ|机|Schreibtisch
あした|明日|morgen
とき|時|Zeit
いち|一|eins
たかい|高い|hoch, teuer
ちいさい|小さい|klein
おとこ|男|Mann
かた|肩|Schulter
あつい|暑い|heiss
たこ|タコ|Krake
つち|土|Erde
いつ|いつ|wann
とし|年|Jahr
ねこ|猫|Katze
いぬ|犬|Hund
なつ|夏|Sommer
にし|西|Westen
なに|何|was
にく|肉|Fleisch
さかな|魚|Fisch
おかね|お金|Geld
いなか|田舎|auf dem Land
きのこ|キノコ|Pilz
あなた|あなた|du, Sie
かに|カニ|Krabbe
たぬき|狸|Marderhund
なな|七|sieben
くに|国|Land
きのう|昨日|gestern
おなか|お腹|Bauch
はな|花|Blume
はし|橋|Brücke
ひと|人|Mensch
ほし|星|Stern
ふね|船|Schiff
はこ|箱|Schachtel
はと|鳩|Taube
ひこうき|飛行機|Flugzeug
ふく|服|Kleider
はい|はい|ja
はは|母|meine Mutter
ほね|骨|Knochen
さいふ|財布|Portemonnaie
はち|蜂|Biene
うみ|海|Meer
みみ|耳|Ohr
みせ|店|Laden
まち|町|Stadt
いま|今|jetzt
あめ|雨|Regen
むし|虫|Insekt
もち|餅|Reiskuchen
くも|雲|Wolke
うま|馬|Pferd
みち|道|Weg
あたま|頭|Kopf
まえ|前|vorne
むすめ|娘|Tochter
むすこ|息子|Sohn
さむい|寒い|kalt
なまえ|名前|Name
のみもの|飲み物|Getränk
しま|島|Insel
こめ|米|Reis, ungekocht
かみ|紙|Papier
すみ|墨|Tusche
やま|山|Berg
ゆき|雪|Schnee
やすい|安い|billig
ゆめ|夢|Traum
へや|部屋|Zimmer
やさい|野菜|Gemüse
おやすみ|おやすみ|gute Nacht
つよい|強い|stark
よこ|横|Seite, neben
たいよう|太陽|Sonne
はやい|速い|schnell
ふゆ|冬|Winter
さくら|桜|Kirschblüte
とり|鳥|Vogel
さる|猿|Affe
もり|森|Wald
くるま|車|Auto
そら|空|Himmel
よる|夜|Nacht
はる|春|Frühling
いろ|色|Farbe
しろ|白|Weiss
くろ|黒|Schwarz
つる|鶴|Kranich
くすり|薬|Medikament
ひかり|光|Licht
のり|海苔|Nori-Alge
かえる|カエル|Frosch
これ|これ|dies hier
となり|隣|nebenan
むら|村|Dorf
れきし|歴史|Geschichte
ろく|六|sechs
まつり|祭り|Fest
あり|蟻|Ameise
りす|リス|Eichhörnchen
くり|栗|Kastanie
ひろい|広い|weit
わたし|私|ich
にわ|庭|Garten
かわ|川|Fluss
ほん|本|Buch
みかん|みかん|Mandarine
せんせい|先生|Lehrerin, Lehrer
えん|円|Yen
てんき|天気|Wetter
わに|ワニ|Krokodil
わかい|若い|jung
にほん|日本|Japan
さん|三|drei
いわ|岩|Fels
おんせん|温泉|heisse Quelle
きん|金|Gold
かんたん|簡単|einfach
にわとり|鶏|Huhn
かぎ|鍵|Schlüssel
みず|水|Wasser
かぜ|風|Wind
みぎ|右|rechts
ひだり|左|links
たまご|卵|Ei
ごはん|ご飯|Reis, Essen
どこ|どこ|wo
だれ|誰|wer
そば|蕎麦|Buchweizennudeln
ぶた|豚|Schwein
かばん|鞄|Tasche
ともだち|友達|Freundin, Freund
かぞく|家族|Familie
ひざ|膝|Knie
えび|エビ|Garnele
てがみ|手紙|Brief
でんわ|電話|Telefon
でぐち|出口|Ausgang
いりぐち|入口|Eingang
えんぴつ|鉛筆|Bleistift
さんぽ|散歩|Spaziergang
てんぷら|天ぷら|Tempura
しんぶん|新聞|Zeitung
うさぎ|兎|Hase
つばめ|ツバメ|Schwalbe
かがみ|鏡|Spiegel
まど|窓|Fenster
みどり|緑|Grün
たび|旅|Reise
ぞう|象|Elefant
くじら|鯨|Wal
じかん|時間|Zeit, Stunde
ことば|言葉|Wort, Sprache
ふで|筆|Pinsel
おにぎり|おにぎり|Reisball
かんぱい|乾杯|Prost`;
export interface Suchwort { l: string; k: string; de: string }
export const SUCHWOERTER: Suchwort[] = zeilen(ROH).map(([l, k, de]) => ({ l, k, de }));
