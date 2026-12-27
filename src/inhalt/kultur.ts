export type Frage = string[];
export interface Artikel { id: string; t: string; j: string; thema: string; p: string[]; tipp: string; q: Frage[]; quellen?: string[] }
/* Kultur: kurze Lesestücke ---------- */
export const KULTUR: Artikel[] = [
{id:'garten', t:'Japanische Gärten', j:'庭', thema:'Garten', p:[
'Ein japanischer Garten zeigt Landschaft im Kleinen. Ein Stein kann ein Berg sein, geharkter Kies ein Meer. Vieles ist bewusst unregelmässig gesetzt, denn Symmetrie wirkt hier schnell fertig und leblos.',
'Drei Formen triffst du oft: den Trockengarten 枯山水 (karesansui) aus Stein und Kies, den Teegarten 露地 (roji) mit Trittsteinen zum Teehaus und den Wandelgarten 回遊式庭園 (kaiyūshiki teien), der sich beim Gehen Bild um Bild öffnet.',
'借景 (shakkei) heisst «geborgte Landschaft»: Ein Berg weit hinter der Mauer wird Teil der Komposition.'],
tipp:'Im Steingarten des Ryōan-ji in Kyoto liegen 15 Steine. Von der Veranda aus siehst du nie alle zugleich.',
q:[['Was stellt geharkter Kies in einem 枯山水 oft dar?','Wasser','Schnee','Reisfelder'],['Was ist 借景?','Eine geborgte Landschaft','Ein Steinweg','Ein Gartenwerkzeug'],['Welcher Garten gehört zum Teehaus?','露地 (roji)','枯山水 (karesansui)','盆栽 (bonsai)']]},
{id:'architektur', t:'Architektur', j:'家', thema:'Architektur', p:[
'Das traditionelle Haus ist ein Holzskelett. Die Pfosten tragen, die Wände nicht. Deshalb lassen sich 障子 (Papierschiebewände) und 襖 (bemalte Schiebetüren) öffnen, und der Raum fliesst in den Garten.',
'Räume misst man in 畳 (tatami). Ein klassischer Teeraum hat viereinhalb Matten, rund 7 bis 8 Quadratmeter. Die Matten liegen so, dass nie vier Ecken zusammentreffen, denn das gilt als unglückliches Muster.',
'Verbindungen aus gesteckten Hölzern, 木組み (kigumi), kommen oft ohne Nägel aus und geben bei Erdbeben etwas nach. Der Hauptschrein von Ise wird alle 20 Jahre neu gebaut. So bleibt das Handwerk lebendig.'],
tipp:'Schrein oder Tempel? Steht ein 鳥居 (torii) am Eingang, ist es ein Shinto-Schrein. Buddhistische Tempel haben meist ein Tor mit Dach.',
q:[['Was trägt das Dach eines traditionellen Hauses?','Holzpfosten','Papierwände','Steinmauern'],['Woran erkennst du einen Shinto-Schrein?','Am 鳥居','Am 畳','An der 襖'],['Wie oft wird der Schrein von Ise neu gebaut?','Alle 20 Jahre','Alle 100 Jahre','Jedes Jahr']]},
{id:'kalligrafie', t:'Kalligrafie', j:'書', thema:'Kalligrafie', p:[
'書道 (shodō) ist der «Weg des Schreibens». Man braucht vier Dinge, die «vier Schätze»: 筆 Pinsel, 墨 Tusche, 硯 Reibstein und 紙 Papier. Das Anreiben der Tusche gehört dazu, dabei wird man ruhig.',
'Drei Stile solltest du kennen: 楷書 (kaisho) ist klar und jeder Strich steht für sich. 行書 (gyōsho) verbindet die Striche halbkursiv. 草書 (sōsho) ist so flüssig, dass man es kaum lesen kann. Beginne mit 楷書.',
'Jeder Strich endet auf eine von drei Arten: 止め (tome) anhalten, 跳ね (hane) mit Haken abspringen, 払い (harai) auslaufen lassen. Das Zeichen 永 «ewig» enthält acht Grundstriche und ist deshalb die klassische Übung.'],
tipp:'Ein geschriebener Strich wird nicht nachgebessert. Schreib das Zeichen lieber neu.',
q:[['Mit welchem Stil beginnt man?','楷書 (kaisho)','草書 (sōsho)','行書 (gyōsho)'],['Welcher Strich läuft am Ende aus?','払い (harai)','止め (tome)','跳ね (hane)'],['Warum übt man 永?','Es enthält acht Grundstriche','Es ist das kürzeste Zeichen','Es steht auf jedem Stempel']]},
{id:'geografie', t:'Geografie', j:'国', thema:'Geografie', p:[
'Japan besteht aus vier Hauptinseln: 北海道 Hokkaidō, 本州 Honshū, 四国 Shikoku und 九州 Kyūshū. Dazu kommen Tausende kleinere Inseln bis hinunter nach 沖縄 Okinawa.',
'Rund drei Viertel des Landes sind bergig, darum drängen sich die Städte an den Küsten. Der 富士山 ist mit 3776 Metern der höchste Berg, gut 850 Meter tiefer als die Dufourspitze.',
'Das Land hat 47 Präfekturen, meist in acht Regionen gruppiert. Im Norden liegt meterhoch Schnee, im Süden wachsen Mangroven.'],
tipp:'Im Reiter «Karte» kannst du die acht Regionen antippen und dich danach abfragen lassen.',
q:[['Welche ist die grösste Insel?','Honshū','Kyūshū','Shikoku'],['Wie hoch ist der Fuji?','3776 m','2962 m','4634 m'],['Wie viele Präfekturen gibt es?','47','26','12']]},
{id:'essen', t:'Essen', j:'食', thema:'Essen', p:[
'Die klassische Mahlzeit heisst 一汁三菜 (ichijū sansai): eine Suppe, drei Beilagen, dazu Reis. 和食 (washoku) gehört seit 2013 zum immateriellen Kulturerbe der Unesco.',
'Die Grundlage vieler Gerichte ist 出汁 (dashi), eine Brühe aus Kombu-Alge und Bonitoflocken. Sie bringt 旨味 (umami), den fünften Geschmack.',
'Vor dem Essen sagst du いただきます, danach ごちそうさまでした. Nudeln darfst du hörbar schlürfen.'],
tipp:'Stecke Stäbchen nie senkrecht in den Reis und reiche kein Essen von Stäbchen zu Stäbchen. Beides erinnert an Bestattungsrituale.',
q:[['Was sagst du vor dem Essen?','いただきます','ごちそうさまでした','おやすみ'],['Woraus besteht klassische 出汁?','Kombu und Bonito','Miso und Reis','Sojasauce und Zucker'],['Was gehört zu 一汁三菜?','Eine Suppe, drei Beilagen','Drei Suppen, eine Beilage','Ein Fisch, drei Tees']]},
{id:'jahr', t:'Feste und Jahreslauf', j:'祭', thema:'Kultur', p:[
'Das wichtigste Fest ist Neujahr, お正月 (oshōgatsu). Man besucht den ersten Schrein des Jahres (初詣 hatsumōde) und isst おせち (osechi), kunstvoll gepackte Speisen in Lackboxen.',
'Im Frühling folgt 花見 (hanami), das Picknick unter Kirschbäumen. Im Sommer gibt es Feuerwerk und お盆 (obon), das Fest für die Ahnen. Im Herbst reist man zu den roten Ahornen, 紅葉狩り (momijigari).',
'Das alte Jahr kennt 72 Kleinjahreszeiten zu je etwa fünf Tagen. Eine heisst sinngemäss: «Der Ostwind taut das Eis».'],
tipp:'In der Silvesternacht schlagen buddhistische Tempel die Glocke 108 Mal, einmal für jede menschliche Leidenschaft.',
q:[['Was macht man bei 花見?','Kirschblüten anschauen','Den ersten Schrein besuchen','Ahorn sammeln'],['Wie oft schlägt die Glocke an Silvester?','108 Mal','12 Mal','72 Mal'],['Wem gilt お盆?','Den Ahnen','Den Kindern','Der Reisernte']]}
];
