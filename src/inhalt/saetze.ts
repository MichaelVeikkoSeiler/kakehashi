import { zeilen } from './zeilen';
/* Sätze: Muster und Beispiele. Leerzeichen trennt Bausteine, in beiden Schreibweisen gleich ---------- */
export const MUSTER = [
{t:'Sich vorstellen', m:'A は B です', e:'«A ist B.» Das は (gesprochen «wa») markiert das Thema. です am Schluss macht den Satz höflich.', s:zeilen(`
はじめまして 。|はじめまして 。|Freut mich, Sie kennenzulernen.
わたし は マルコ です 。|私 は マルコ です 。|Ich bin Marco. (Setze deinen Namen ein.)
スイス から きました 。|スイス から 来ました 。|Ich komme aus der Schweiz.
おなまえ は なん です か 。|お名前 は 何 です か 。|Wie heissen Sie?
よろしく おねがいします 。|よろしく お願いします 。|Auf gute Bekanntschaft.`)},
{t:'Fragen', m:'… です か', e:'か am Satzende macht aus einer Aussage eine Frage. Die Wortstellung bleibt gleich.', s:zeilen(`
これ は なん です か 。|これ は 何 です か 。|Was ist das?
おげんき です か 。|お元気 です か 。|Wie geht es Ihnen?
いくら です か 。|いくら です か 。|Wie viel kostet es?
いま なんじ です か 。|今 何時 です か 。|Wie spät ist es?`)},
{t:'Bestellen', m:'… を ください', e:'«… bitte.» を (gesprochen «o») markiert, was du haben möchtest.', s:zeilen(`
みず を ください 。|水 を ください 。|Wasser, bitte.
おちゃ を ふたつ ください 。|お茶 を 二つ ください 。|Zwei Tee, bitte.
おすすめ は なん です か 。|おすすめ は 何 です か 。|Was empfehlen Sie?
おかいけい を おねがいします 。|お会計 を お願いします 。|Die Rechnung, bitte.
いただきます 。|いただきます 。|Guten Appetit. (vor dem Essen)
ごちそうさまでした 。|ごちそうさまでした 。|Danke für das Essen. (danach)`)},
{t:'Den Weg finden', m:'… は どこ です か', e:'どこ heisst «wo». Setze davor, was du suchst.', s:zeilen(`
えき は どこ です か 。|駅 は どこ です か 。|Wo ist der Bahnhof?
トイレ は どこ です か 。|トイレ は どこ です か 。|Wo ist die Toilette?
みぎ に まがって ください 。|右 に 曲がって ください 。|Bitte biegen Sie rechts ab.
きょうと まで いちまい ください 。|京都 まで 一枚 ください 。|Einmal bis Kyoto, bitte.`)},
{t:'Wohin und womit', m:'… に いきます', e:'に zeigt das Ziel, で das Mittel. Das Verb steht immer am Schluss.', s:zeilen(`
きょうと に いきます 。|京都 に 行きます 。|Ich fahre nach Kyoto.
でんしゃ で いきます 。|電車 で 行きます 。|Ich fahre mit dem Zug.
あした おてら に いきます 。|明日 お寺 に 行きます 。|Morgen gehe ich zum Tempel.`)},
{t:'Es gibt', m:'… が あります / います', e:'あります für Dinge und Pflanzen, います für Menschen und Tiere. Der Ort steht mit に davor.', s:zeilen(`
にわ に いし が あります 。|庭 に 石 が あります 。|Im Garten gibt es Steine.
いけ に こい が います 。|池 に 鯉 が います 。|Im Teich hat es Koi.
ちかく に おてら が あります か 。|近く に お寺 が あります か 。|Gibt es in der Nähe einen Tempel?`)},
{t:'Beschreiben', m:'A い + Nomen', e:'Eigenschaftswörter auf い stehen direkt vor dem Nomen. Wörter wie きれい brauchen な.', s:zeilen(`
おおきい はし です 。|大きい 橋 です 。|Das ist eine grosse Brücke.
きれいな にわ です ね 。|きれいな 庭 です ね 。|Ein schöner Garten, nicht wahr?
この ラーメン は おいしい です 。|この ラーメン は おいしい です 。|Diese Ramen sind lecker.`)},
{t:'Mögen und möchten', m:'… が すき です / たい です', e:'が zeigt, was du magst. Die Endung たい am Verb heisst «ich möchte».', s:zeilen(`
にほん の にわ が すき です 。|日本 の 庭 が 好き です 。|Ich mag japanische Gärten.
すし が たべたい です 。|寿司 が 食べたい です 。|Ich möchte Sushi essen.
にほんご を べんきょう して います 。|日本語 を 勉強 して います 。|Ich lerne Japanisch.`)},
{t:'Vergangenheit', m:'… ました', e:'Aus ます wird ました: So erzählst du, was du gemacht hast.', s:zeilen(`
きのう おちゃ を のみました 。|昨日 お茶 を 飲みました 。|Gestern habe ich Tee getrunken.
おてら を みました 。|お寺 を 見ました 。|Ich habe einen Tempel gesehen.
とても おいしかった です 。|とても おいしかった です 。|Es war sehr lecker.`)},
{t:'Wenn du nicht mitkommst', m:'… ください', e:'Diese Sätze retten jedes Gespräch. Lerne sie früh.', s:zeilen(`
もう いちど おねがいします 。|もう 一度 お願いします 。|Noch einmal, bitte.
ゆっくり はなして ください 。|ゆっくり 話して ください 。|Bitte sprechen Sie langsam.
わかりません 。|分かりません 。|Ich verstehe nicht.
にほんご が すこし わかります 。|日本語 が 少し 分かります 。|Ich verstehe ein wenig Japanisch.`)}
];
