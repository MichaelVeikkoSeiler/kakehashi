import { zeilen } from './zeilen';
/* Die ersten 100 Wörter in zehn Etappen.
   Kana|Kanji|Deutsch|Beispielsatz in Kana|Beispielsatz mit Kanji|Übersetzung. Leerzeichen trennt Bausteine. */
const R: [string, string, string][] = [
['Begrüssung und Höflichkeit', 'Alltag', `
こんにちは||guten Tag|こんにちは 、 マルコ さん 。|こんにちは 、 マルコ さん 。|Guten Tag, Marco.
おはよう||guten Morgen|おはよう ございます 。|おはよう ございます 。|Guten Morgen. (höflich)
こんばんは||guten Abend|こんばんは 、 いい よる です ね 。|こんばんは 、 いい 夜 です ね 。|Guten Abend, eine schöne Nacht, nicht wahr?
おやすみ||gute Nacht|おやすみ なさい 。|おやすみ なさい 。|Gute Nacht. (höflich)
ありがとう||danke|どうも ありがとう ございます 。|どうも ありがとう ございます 。|Vielen herzlichen Dank.
すみません||Entschuldigung|すみません 、 えき は どこ です か 。|すみません 、 駅 は どこ です か 。|Entschuldigung, wo ist der Bahnhof?
はい||ja|はい 、 そう です 。|はい 、 そう です 。|Ja, so ist es.
いいえ||nein|いいえ 、 ちがいます 。|いいえ 、 違います 。|Nein, das stimmt nicht.
おねがいします|お願いします|bitte (Bitte um etwas)|みず を おねがいします 。|水 を お願いします 。|Wasser, bitte.
さようなら||auf Wiedersehen|せんせい 、 さようなら 。|先生 、 さようなら 。|Auf Wiedersehen, Herr Lehrer.`],
['Zahlen von 1 bis 10', 'Zahlen', `
いち|一|1|いち から はじめます 。|一 から 始めます 。|Wir beginnen bei eins.
に|二|2|に ばんせん です 。|二 番線 です 。|Es ist Gleis 2.
さん|三|3|さん にん です 。|三 人 です 。|Wir sind drei Personen.
よん|四|4|よん かい です 。|四 階 です 。|Es ist im vierten Stock.
ご|五|5|ご ふん まって ください 。|五 分 待って ください 。|Bitte warten Sie fünf Minuten.
ろく|六|6|ろく じ に おきます 。|六 時 に 起きます 。|Ich stehe um sechs Uhr auf.
なな|七|7|なな ごうしゃ は どこ です か 。|七 号車 は どこ です か 。|Wo ist Wagen 7?
はち|八|8|はち じ の でんしゃ です 。|八 時 の 電車 です 。|Es ist der Zug um acht Uhr.
きゅう|九|9|きゅう まい あります 。|九 枚 あります 。|Es gibt neun Blatt.
じゅう|十|10|じゅう えん です 。|十 円 です 。|Das kostet zehn Yen.`],
['Essen und Trinken', 'Essen', `
みず|水|Wasser|つめたい みず を ください 。|冷たい 水 を ください 。|Kaltes Wasser, bitte.
おちゃ|お茶|grüner Tee|おちゃ を のみます か 。|お茶 を 飲みます か 。|Trinken Sie Tee?
ごはん|ご飯|gekochter Reis, Mahlzeit|ごはん を たべます 。|ご飯 を 食べます 。|Ich esse Reis.
にく|肉|Fleisch|にく は たべません 。|肉 は 食べません 。|Fleisch esse ich nicht.
さかな|魚|Fisch|さかな が すき です 。|魚 が 好き です 。|Ich mag Fisch.
やさい|野菜|Gemüse|やさい を かいます 。|野菜 を 買います 。|Ich kaufe Gemüse.
とりにく|鶏肉|Pouletfleisch|これ は とりにく です か 。|これ は 鶏肉 です か 。|Ist das Poulet?
ぎゅうにく|牛肉|Rindfleisch|ぎゅうにく は たかい です 。|牛肉 は 高い です 。|Rindfleisch ist teuer.
ぶたにく|豚肉|Schweinefleisch|ぶたにく の ラーメン です 。|豚肉 の ラーメン です 。|Das sind Ramen mit Schweinefleisch.
おいしい||lecker|とても おいしい です 。|とても おいしい です 。|Es ist sehr lecker.`],
['Menschen und Familie', 'Menschen', `
わたし|私|ich|わたし は スイスじん です 。|私 は スイス人 です 。|Ich komme aus der Schweiz.
ひと|人|Mensch|あの ひと は だれ です か 。|あの 人 は 誰 です か 。|Wer ist dieser Mensch dort?
ともだち|友達|Freund, Freundin|ともだち と いきます 。|友達 と 行きます 。|Ich gehe mit einem Freund.
かぞく|家族|Familie|かぞく は よにん です 。|家族 は 四人 です 。|Wir sind eine vierköpfige Familie.
ちち|父|mein Vater|ちち は うんてんし です 。|父 は 運転士 です 。|Mein Vater ist Lokführer.
はは|母|meine Mutter|はは は げんき です 。|母 は 元気 です 。|Meiner Mutter geht es gut.
こども|子供|Kind|こども が ふたり います 。|子供 が 二人 います 。|Ich habe zwei Kinder.
せんせい|先生|Lehrperson|せんせい に ききます 。|先生 に 聞きます 。|Ich frage die Lehrerin.
おとこのひと|男の人|Mann|おとこのひと が います 。|男の人 が います 。|Da ist ein Mann.
おんなのひと|女の人|Frau|おんなのひと が まって います 。|女の人 が 待って います 。|Eine Frau wartet.`],
['Reisen und Orientierung', 'Unterwegs', `
みぎ|右|rechts|みぎ に あります 。|右 に あります 。|Es ist rechts.
ひだり|左|links|ひだり に まがります 。|左 に 曲がります 。|Ich biege links ab.
まっすぐ||geradeaus|まっすぐ いって ください 。|まっすぐ 行って ください 。|Gehen Sie bitte geradeaus.
いりぐち|入口|Eingang|いりぐち は あそこ です 。|入口 は あそこ です 。|Der Eingang ist dort drüben.
でぐち|出口|Ausgang|きた でぐち は どこ です か 。|北 出口 は どこ です か 。|Wo ist der Nordausgang?
トイレ||Toilette|トイレ は どこ です か 。|トイレ は どこ です か 。|Wo ist die Toilette?
ホテル||Hotel|ホテル は えき の ちかく です 。|ホテル は 駅 の 近く です 。|Das Hotel ist in der Nähe des Bahnhofs.
ちず|地図|Karte, Plan|ちず を みせて ください 。|地図 を 見せて ください 。|Zeigen Sie mir bitte die Karte.
みち|道|Weg, Strasse|みち が わかりません 。|道 が 分かりません 。|Ich kenne den Weg nicht.
ここ||hier|ここ で まちます 。|ここ で 待ちます 。|Ich warte hier.`],
['Eisenbahn und Verkehr', 'Eisenbahn', `
えき|駅|Bahnhof|つぎ の えき で おります 。|次 の 駅 で 降ります 。|Ich steige am nächsten Bahnhof aus.
でんしゃ|電車|Zug|でんしゃ が きました 。|電車 が 来ました 。|Der Zug ist gekommen.
しんかんせん|新幹線|Shinkansen|しんかんせん に のります 。|新幹線 に 乗ります 。|Ich fahre mit dem Shinkansen.
きっぷ|切符|Fahrkarte|きっぷ を かいました 。|切符 を 買いました 。|Ich habe eine Fahrkarte gekauft.
ちかてつ|地下鉄|U-Bahn|ちかてつ は べんり です 。|地下鉄 は 便利 です 。|Die U-Bahn ist praktisch.
ホーム||Bahnsteig|ホーム で まって います 。|ホーム で 待って います 。|Ich warte auf dem Bahnsteig.
のりかえ|乗り換え|Umsteigen|きょうと で のりかえ です 。|京都 で 乗り換え です 。|In Kyoto muss man umsteigen.
かいさつ|改札|Billettsperre|かいさつ で あいましょう 。|改札 で 会いましょう 。|Treffen wir uns an der Sperre.
うんてんし|運転士|Lokführer, Lokführerin|うんてんし に なりたい です 。|運転士 に なりたい です 。|Ich möchte Lokführer werden.
バス||Bus|バス で いきます 。|バス で 行きます 。|Ich fahre mit dem Bus.`],
['Zeit und Wochentage', 'Zeit', `
いま|今|jetzt|いま なんじ です か 。|今 何時 です か 。|Wie spät ist es jetzt?
きょう|今日|heute|きょう は あめ です 。|今日 は 雨 です 。|Heute regnet es.
あした|明日|morgen|あした いきます 。|明日 行きます 。|Ich gehe morgen.
げつようび|月曜日|Montag|げつようび は やすみ です 。|月曜日 は 休み です 。|Am Montag ist geschlossen.
かようび|火曜日|Dienstag|かようび に あいます 。|火曜日 に 会います 。|Wir treffen uns am Dienstag.
すいようび|水曜日|Mittwoch|すいようび は いそがしい です 。|水曜日 は 忙しい です 。|Am Mittwoch bin ich beschäftigt.
もくようび|木曜日|Donnerstag|もくようび に かえります 。|木曜日 に 帰ります 。|Ich kehre am Donnerstag zurück.
きんようび|金曜日|Freitag|きんようび の よる です 。|金曜日 の 夜 です 。|Es ist Freitagabend.
どようび|土曜日|Samstag|どようび に しょどう を します 。|土曜日 に 書道 を します 。|Am Samstag mache ich Kalligrafie.
にちようび|日曜日|Sonntag|にちようび は ひま です 。|日曜日 は 暇 です 。|Am Sonntag habe ich Zeit.`],
['Wichtige Verben', 'Verben', `
いく|行く|gehen|えき に いきます 。|駅 に 行きます 。|Ich gehe zum Bahnhof.
くる|来る|kommen|ともだち が きます 。|友達 が 来ます 。|Ein Freund kommt.
みる|見る|sehen|うみ を みます 。|海 を 見ます 。|Ich schaue aufs Meer.
たべる|食べる|essen|すし を たべます 。|寿司 を 食べます 。|Ich esse Sushi.
のむ|飲む|trinken|コーヒー を のみます 。|コーヒー を 飲みます 。|Ich trinke Kaffee.
かく|書く|schreiben|ふで で かきます 。|筆 で 書きます 。|Ich schreibe mit dem Pinsel.
よむ|読む|lesen|ほん を よみます 。|本 を 読みます 。|Ich lese ein Buch.
きく|聞く|hören, fragen|おんがく を ききます 。|音楽 を 聞きます 。|Ich höre Musik.
はなす|話す|sprechen|にほんご を はなします 。|日本語 を 話します 。|Ich spreche Japanisch.
かう|買う|kaufen|きっぷ を かいます 。|切符 を 買います 。|Ich kaufe eine Fahrkarte.`],
['Eigenschaften und Gefühle', 'Eigenschaften', `
おおきい|大きい|gross|おおきい えき です 。|大きい 駅 です 。|Das ist ein grosser Bahnhof.
ちいさい|小さい|klein|ちいさい にわ が あります 。|小さい 庭 が あります 。|Es gibt einen kleinen Garten.
たかい|高い|hoch, teuer|ふじさん は たかい です 。|富士山 は 高い です 。|Der Fuji ist hoch.
やすい|安い|billig|この べんとう は やすい です 。|この 弁当 は 安い です 。|Diese Lunchbox ist günstig.
あたらしい|新しい|neu|あたらしい でんしゃ です 。|新しい 電車 です 。|Das ist ein neuer Zug.
ふるい|古い|alt (Dinge)|ふるい おてら を みました 。|古い お寺 を 見ました 。|Ich habe einen alten Tempel gesehen.
きれい||schön, sauber|さくら が きれい です 。|桜 が きれい です 。|Die Kirschblüten sind schön.
しずか|静か|ruhig, still|しずかな にわ です 。|静かな 庭 です 。|Das ist ein stiller Garten.
うれしい|嬉しい|froh|とても うれしい です 。|とても 嬉しい です 。|Ich freue mich sehr.
たのしい|楽しい|vergnüglich|りょこう は たのしい です 。|旅行 は 楽しい です 。|Reisen macht Spass.`],
['Fragewörter und Alltag', 'Fragen', `
なに|何|was|なに を たべます か 。|何 を 食べます か 。|Was essen Sie?
だれ|誰|wer|だれ が きます か 。|誰 が 来ます か 。|Wer kommt?
どこ||wo|ホーム は どこ です か 。|ホーム は どこ です か 。|Wo ist der Bahnsteig?
いつ||wann|いつ いきます か 。|いつ 行きます か 。|Wann gehen Sie?
いくら||wie viel kostet|これ は いくら です か 。|これ は いくら です か 。|Wie viel kostet das?
どうして||warum|どうして です か 。|どうして です か 。|Warum?
どれ||welches|どれ が いい です か 。|どれ が いい です か 。|Welches ist gut?
どう||wie|にほん は どう です か 。|日本 は どう です か 。|Wie gefällt Ihnen Japan?
これ||das hier|これ を ください 。|これ を ください 。|Dieses hier, bitte.
それ||das dort (bei dir)|それ は なん です か 。|それ は 何 です か 。|Was ist das da?`]];
export const ETAPPEN = R.map(([titel, thema, t], n) => ({ titel, thema, n: n + 1, w: zeilen(t).map(([l, k, de, sl, sk, sd]) => ({ l, k: k || l, de, id: 'w:' + l + (k ? '/' + k : ''), satz: { l: sl, k: sk, de: sd } })) }));
