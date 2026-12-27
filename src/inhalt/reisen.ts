/* Reisetraining. Jede Szene wechselt ab: > Gegenüber, + passende Antwort, - unpassende Antwort mit Grund.
   Zeilenaufbau: Zeichen|Kana|Kanji|Deutsch|Grund (nur bei -) */
export type Zeile = { l: string; k: string; de: string };
export interface Zug { er: Zeile; ich: (Zeile & { ok: boolean; grund?: string })[] }
export interface Szene { id: string; t: string; j: string; wer: string; info: string; z: Zug[] }
const R: [string, string, string, string, string, string][] = [
['flughafen', 'Am Flughafen', '空', 'Beamtin bei der Einreise', 'Halte Pass und Einreisedaten bereit. Kurze, klare Antworten genügen.', `
>|パスポート を おねがいします 。|パスポート を お願いします 。|Den Pass, bitte.
+|はい 、 どうぞ 。|はい 、 どうぞ 。|Ja, bitte sehr.
-|いただきます 。|いただきます 。|Guten Appetit.|Das sagst du nur vor dem Essen.
-|いくら です か 。|いくら です か 。|Wie viel kostet das?|Hier wird nichts verkauft.
>|りょこう の もくてき は なん です か 。|旅行 の 目的 は 何 です か 。|Was ist der Zweck Ihrer Reise?
+|かんこう です 。|観光 です 。|Tourismus.
-|げんき です 。|元気 です 。|Mir geht es gut.|Gefragt war der Grund der Reise, nicht das Befinden.
-|みず です 。|水 です 。|Es ist Wasser.|Das passt nicht zur Frage.
>|どのくらい います か 。|どのくらい います か 。|Wie lange bleiben Sie?
+|にしゅうかん です 。|二週間 です 。|Zwei Wochen.
-|ふたつ です 。|二つ です 。|Zwei Stück.|つ zählt Gegenstände, keine Zeit.
-|ひだり です 。|左 です 。|Links.|Gefragt war eine Dauer.`],
['hotel', 'Im Hotel', '宿', 'Person am Empfang', 'In einem Ryokan ziehst du beim Eingang die Schuhe aus.', `
>|いらっしゃいませ 。|いらっしゃいませ 。|Willkommen.
+|チェックイン を おねがいします 。|チェックイン を お願いします 。|Ich möchte einchecken.
-|さようなら 。|さようなら 。|Auf Wiedersehen.|Du bist gerade erst angekommen.
-|ごちそうさまでした 。|ごちそうさまでした 。|Danke für das Essen.|Das sagst du nach einer Mahlzeit.
>|おなまえ を おねがいします 。|お名前 を お願いします 。|Ihren Namen, bitte.
+|マルコ です 。 よやく が あります 。|マルコ です 。 予約 が あります 。|Marco. Ich habe eine Reservation.
-|マルコさん です 。|マルコさん です 。|Ich bin Herr Marco.|さん hängst du nie an deinen eigenen Namen.
-|わかりません 。|分かりません 。|Ich verstehe nicht.|Deinen Namen weisst du bestimmt.
>|あさごはん は しちじ から です 。|朝ご飯 は 七時 から です 。|Frühstück gibt es ab sieben Uhr.
+|わかりました 。 ありがとう ございます 。|分かりました 。 ありがとう ございます 。|Verstanden. Vielen Dank.
-|いいえ 、 ちがいます 。|いいえ 、 違います 。|Nein, das stimmt nicht.|Die Person kennt die Zeiten wohl besser.
-|おやすみ なさい 。|おやすみ なさい 。|Gute Nacht.|Zuerst solltest du zeigen, dass du verstanden hast.`],
['restaurant', 'Im Restaurant', '食', 'Kellner in einem Izakaya', 'Trinkgeld ist nicht üblich. Bezahlt wird meist an der Kasse.', `
>|なんめいさま です か 。|何名様 です か 。|Für wie viele Personen?
+|ふたり です 。|二人 です 。|Zwei.
-|にまい です 。|二枚 です 。|Zwei Blatt.|枚 zählt flache Dinge. Für Menschen: ふたり.
-|にじ です 。|二時 です 。|Es ist zwei Uhr.|Gefragt war die Zahl der Personen.
>|おのみもの は 。|お飲み物 は 。|Und zu trinken?
+|おちゃ を ふたつ おねがいします 。|お茶 を 二つ お願いします 。|Zwei Tee, bitte.
-|おちゃ は どこ です か 。|お茶 は どこ です か 。|Wo ist der Tee?|So bestellst du nicht, du suchst ihn.
-|のみません でした 。|飲みません でした 。|Ich habe nicht getrunken.|Das ist Vergangenheit.
>|ごちゅうもん は おきまり です か 。|ご注文 は お決まり です か 。|Haben Sie gewählt?
+|おすすめ は なん です か 。|おすすめ は 何 です か 。|Was empfehlen Sie?
-|おかいけい を おねがいします 。|お会計 を お願いします 。|Die Rechnung, bitte.|Du hast noch gar nichts gegessen.
-|ごちそうさまでした 。|ごちそうさまでした 。|Danke für das Essen.|Das sagst du erst am Schluss.`],
['bahnhof', 'Am Bahnhof', '駅', 'Bahnmitarbeiterin am Schalter', 'Reservierte Plätze heissen 指定席, freie 自由席.', `
>|どちら まで です か 。|どちら まで です か 。|Wohin möchten Sie?
+|きょうと まで おねがいします 。|京都 まで お願いします 。|Nach Kyoto, bitte.
-|きょうと から きました 。|京都 から 来ました 。|Ich komme aus Kyoto.|から heisst «von», まで heisst «bis».
-|きょうと が すき です 。|京都 が 好き です 。|Ich mag Kyoto.|Schön, aber die Frage war das Reiseziel.
>|していせき です か 、 じゆうせき です か 。|指定席 です か 、 自由席 です か 。|Reservierter oder freier Platz?
+|していせき を いちまい おねがいします 。|指定席 を 一枚 お願いします 。|Einen reservierten Platz, bitte.
-|はい 、 そう です 。|はい 、 そう です 。|Ja, genau.|Bei einer Entweder-oder-Frage hilft Ja nicht weiter.
-|せき は たべません 。|席 は 食べません 。|Sitze esse ich nicht.|Das hoffen wir.
>|じゅうよんばんせん から でます 。|十四番線 から 出ます 。|Er fährt ab Gleis 14.
+|なんじ に でます か 。|何時 に 出ます か 。|Um wie viel Uhr fährt er?
-|だれ が でます か 。|誰 が 出ます か 。|Wer fährt ab?|誰 heisst «wer». Für die Uhrzeit: 何時.
-|どうして です か 。|どうして です か 。|Warum?|Das würde die Mitarbeiterin verwirren.`],
['imzug', 'Im Zug', '車', 'Mitreisender', 'Telefoniere nicht im Zug und stelle das Handy lautlos. Das heisst マナーモード.', `
>|すみません 、 ここ は あいて います か 。|すみません 、 ここ は 空いて います か 。|Entschuldigung, ist hier frei?
+|はい 、 どうぞ 。|はい 、 どうぞ 。|Ja, bitte.
-|はい 、 たべます 。|はい 、 食べます 。|Ja, ich esse.|Gefragt war, ob der Platz frei ist.
-|いただきます 。|いただきます 。|Guten Appetit.|Das passt nur vor dem Essen.
>|どこ から きました か 。|どこ から 来ました か 。|Woher kommen Sie?
+|スイス から きました 。|スイス から 来ました 。|Ich komme aus der Schweiz.
-|スイス に いきます 。|スイス に 行きます 。|Ich gehe in die Schweiz.|に zeigt das Ziel, から die Herkunft.
-|きのう きました 。|昨日 来ました 。|Ich kam gestern.|Gefragt war woher, nicht wann.
>|にほん は どう です か 。|日本 は どう です か 。|Wie gefällt Ihnen Japan?
+|とても たのしい です 。|とても 楽しい です 。|Es macht grosse Freude.
-|にほん は どこ です か 。|日本 は どこ です か 。|Wo ist Japan?|Du bist schon da.
-|にひゃくえん です 。|二百円 です 。|200 Yen.|Das ist ein Preis.`],
['einkaufen', 'Beim Einkaufen', '店', 'Verkäuferin in einem Papierladen', 'Geld legst du auf das kleine Tablett an der Kasse.', `
>|なに を おさがし です か 。|何 を お探し です か 。|Was suchen Sie?
+|ふで を さがして います 。|筆 を 探して います 。|Ich suche einen Pinsel.
-|ふで が います 。|筆 が います 。|Da ist ein Pinsel.|います gilt nur für Lebewesen.
-|みぎ です 。|右 です 。|Rechts.|Gefragt war, was du suchst.
>|こちら は いかが です か 。|こちら は いかが です か 。|Wie wäre dieser hier?
+|いい です ね 。 いくら です か 。|いい です ね 。 いくら です か 。|Schön. Wie viel kostet er?
-|いい です ね 。 だれ です か 。|いい です ね 。 誰 です か 。|Schön. Wer ist das?|Für den Preis: いくら.
-|よじ です 。|四時 です 。|Vier Uhr.|Niemand hat nach der Zeit gefragt.
>|せんにひゃくえん です 。|千二百円 です 。|1200 Yen.
+|カード で はらえます か 。|カード で 払えます か 。|Kann ich mit Karte zahlen?
-|カード を のみます か 。|カード を 飲みます か 。|Trinken Sie die Karte?|飲む heisst trinken.
-|ごめんなさい 、 たべられません 。|ごめんなさい 、 食べられません 。|Tut mir leid, das kann ich nicht essen.|Es geht um einen Pinsel.`],
['weg', 'Nach dem Weg fragen', '道', 'Passantin', 'Mit すみません sprichst du Fremde höflich an.', `
>|どう しました か 。|どう しました か 。|Kann ich helfen?
+|すみません 、 おてら は どこ です か 。|すみません 、 お寺 は どこ です か 。|Entschuldigung, wo ist der Tempel?
-|おてら を ください 。|お寺 を ください 。|Den Tempel, bitte.|ください brauchst du, wenn du etwas bekommen möchtest.
-|おてら は おいしい です 。|お寺 は おいしい です 。|Der Tempel ist lecker.|おいしい sagt man nur über Essen.
>|この みち を まっすぐ いって 、 みぎ です 。|この 道 を まっすぐ 行って 、 右 です 。|Diese Strasse geradeaus, dann rechts.
+|もう いちど おねがいします 。|もう 一度 お願いします 。|Noch einmal, bitte.
-|もう けっこう です 。|もう 結構 です 。|Danke, das reicht.|Das klingt hier abweisend.
-|いちど も いきません 。|一度 も 行きません 。|Ich gehe kein einziges Mal.|Das heisst etwas ganz anderes.
>|まっすぐ 、 それから みぎ です 。|まっすぐ 、 それから 右 です 。|Geradeaus, danach rechts.
+|あるいて なんぷん です か 。|歩いて 何分 です か 。|Wie viele Minuten zu Fuss?
-|あるいて なんまい です か 。|歩いて 何枚 です か 。|Wie viele Blatt zu Fuss?|枚 zählt Flaches, 分 zählt Minuten.
-|みぎ は だれ です か 。|右 は 誰 です か 。|Wer ist rechts?|Das ergibt hier keinen Sinn.`],
['vorstellen', 'Sich vorstellen', '名', 'Kalligrafielehrerin', 'Eine leichte Verbeugung gehört dazu. Visitenkarten nimmst du mit beiden Händen.', `
>|はじめまして 。 さとう です 。|はじめまして 。 佐藤 です 。|Freut mich. Ich heisse Satō.
+|はじめまして 。 マルコ です 。 よろしく おねがいします 。|はじめまして 。 マルコ です 。 よろしく お願いします 。|Freut mich. Ich bin Marco. Auf gute Bekanntschaft.
-|おひさしぶり です 。|お久しぶり です 。|Lange nicht gesehen.|Ihr trefft euch zum ersten Mal.
-|さとう を ください 。|砂糖 を ください 。|Zucker, bitte.|Satō ist hier der Name, nicht der Zucker.
>|しょどう が すき です か 。|書道 が 好き です か 。|Mögen Sie Kalligrafie?
+|はい 、 だいすき です 。|はい 、 大好き です 。|Ja, sehr.
-|はい 、 おてら です 。|はい 、 お寺 です 。|Ja, es ist ein Tempel.|Das beantwortet die Frage nicht.
-|いいえ 、 すき です 。|いいえ 、 好き です 。|Nein, ich mag es.|いいえ und 好き widersprechen sich.
>|にほんご が じょうず です ね 。|日本語 が 上手 です ね 。|Sie sprechen gut Japanisch.
+|いいえ 、 まだまだ です 。|いいえ 、 まだまだ です 。|Nein, noch lange nicht.
-|はい 、 とても じょうず です 。|はい 、 とても 上手 です 。|Ja, ich bin sehr gut.|Grammatisch richtig, wirkt aber eingebildet.
-|ごちそうさまでした 。|ごちそうさまでした 。|Danke für das Essen.|Das sagst du nach dem Essen.`],
['zutaten', 'Zutaten und Unverträgliches', '菜', 'Köchin', 'Bei schweren Allergien zeige eine schriftliche Karte auf Japanisch. Brühe (だし) enthält oft Fisch.', `
>|たべられない もの は あります か 。|食べられない もの は あります か 。|Gibt es etwas, das Sie nicht essen können?
+|えび が たべられません 。|えび が 食べられません 。|Crevetten kann ich nicht essen.
-|えび を おねがいします 。|えび を お願いします 。|Crevetten, bitte.|Damit bestellst du sie.
-|えび が すき です 。|えび が 好き です 。|Ich mag Crevetten.|Das wäre hier gefährlich missverständlich.
>|アレルギー です か 。|アレルギー です か 。|Ist es eine Allergie?
+|はい 、 アレルギー です 。|はい 、 アレルギー です 。|Ja, es ist eine Allergie.
-|はい 、 おいしい です 。|はい 、 おいしい です 。|Ja, es ist lecker.|Hier geht es um deine Sicherheit, antworte klar.
-|だいじょうぶ です 。|大丈夫 です 。|Das ist in Ordnung.|Das klingt, als könntest du es doch essen.
>|この スープ は だいじょうぶ です 。|この スープ は 大丈夫 です 。|Diese Suppe ist in Ordnung.
+|にく は はいって います か 。|肉 は 入って います か 。|Ist Fleisch drin?
-|にく は どこ に いきます か 。|肉 は どこ に 行きます か 。|Wohin geht das Fleisch?|入っています fragt, ob etwas enthalten ist.
-|スープ は なんじ です か 。|スープ は 何時 です か 。|Wie spät ist die Suppe?|何時 fragt nach der Uhrzeit.`],
['notfall', 'Notfall', '急', 'Person auf der Strasse', 'Polizei 110, Ambulanz und Feuerwehr 119, Küstenwache 118. Die Hotline der Tourismusorganisation JNTO hilft rund um die Uhr auf Englisch: 050-3816-2787. Viele Reise-eSIM können nicht telefonieren.', `
>|だいじょうぶ です か 。|大丈夫 です か 。|Sind Sie in Ordnung?
+|たすけて ください 。|助けて ください 。|Helfen Sie mir bitte.
-|はい 、 げんき です 。|はい 、 元気 です 。|Ja, mir geht es gut.|Dann bekommst du keine Hilfe.
-|いただきます 。|いただきます 。|Guten Appetit.|Das passt hier nicht.
>|どう しました か 。|どう しました か 。|Was ist passiert?
+|きゅうきゅうしゃ を よんで ください 。|救急車 を 呼んで ください 。|Rufen Sie bitte die Ambulanz.
-|きゅうきゅうしゃ を よんで います 。|救急車 を 読んで います 。|Ich lese die Ambulanz.|呼んで heisst rufen, 読んで lesen. Beides klingt gleich, die Endung entscheidet.
-|でんしゃ を ください 。|電車 を ください 。|Den Zug, bitte.|Du brauchst eine Ambulanz.
>|どこ が いたい です か 。|どこ が 痛い です か 。|Wo tut es weh?
+|ここ が いたい です 。|ここ が 痛い です 。|Hier tut es weh.
-|ここ が たかい です 。|ここ が 高い です 。|Hier ist es teuer.|痛い heisst schmerzhaft, 高い teuer.
-|えき が いたい です 。|駅 が 痛い です 。|Der Bahnhof tut weh.|Zeige auf die Stelle und sag ここ.`],
['umgang', 'Umgangsformen im Tempel', '礼', 'Mönch am Eingang', 'Schuhe ausziehen, leise sprechen, nicht ungefragt fotografieren.', `
>|くつ を ぬいで ください 。|靴 を 脱いで ください 。|Bitte ziehen Sie die Schuhe aus.
+|はい 、 わかりました 。|はい 、 分かりました 。|Ja, verstanden.
-|くつ を かいます 。|靴 を 買います 。|Ich kaufe Schuhe.|脱いで heisst ausziehen.
-|いいえ 、 けっこう です 。|いいえ 、 結構 です 。|Nein, danke.|Das ist keine Einladung, sondern eine Regel.
>|どうぞ おはいり ください 。|どうぞ お入り ください 。|Treten Sie bitte ein.
+|しつれい します 。|失礼 します 。|Ich störe. (beim Eintreten)
-|おかえり なさい 。|おかえり なさい 。|Willkommen zurück.|Das sagt, wer zu Hause ist.
-|おやすみ なさい 。|おやすみ なさい 。|Gute Nacht.|Es ist Zeit einzutreten, nicht zu schlafen.
>|ごゆっくり どうぞ 。|ごゆっくり どうぞ 。|Lassen Sie sich Zeit.
+|しゃしん を とって も いい です か 。|写真 を 撮って も いい です か 。|Darf ich fotografieren?
-|しゃしん を たべて も いい です か 。|写真 を 食べて も いい です か 。|Darf ich das Foto essen?|撮って heisst aufnehmen.
-|しゃしん が います か 。|写真 が います か 。|Ist ein Foto da?|います gilt nur für Lebewesen.`],
['bahnfans', 'Mit Bahnfans reden', '鉄', 'Fotografin am Bahnsteigende', 'Bleib hinter der gelben Linie und verzichte auf Blitz.', `
>|こんにちは 。 てつどう が すき です か 。|こんにちは 。 鉄道 が 好き です か 。|Guten Tag. Mögen Sie Eisenbahnen?
+|はい 、 だいすき です 。 スイス の てつどう も すき です 。|はい 、 大好き です 。 スイス の 鉄道 も 好き です 。|Ja, sehr. Ich mag auch die Schweizer Bahnen.
-|はい 、 てつどう を たべます 。|はい 、 鉄道 を 食べます 。|Ja, ich esse Eisenbahnen.|食べる heisst essen.
-|いいえ 、 トイレ です 。|いいえ 、 トイレ です 。|Nein, eine Toilette.|Das passt nicht.
>|どの でんしゃ が いちばん すき です か 。|どの 電車 が 一番 好き です か 。|Welchen Zug mögen Sie am liebsten?
+|しんかんせん が いちばん すき です 。|新幹線 が 一番 好き です 。|Am liebsten den Shinkansen.
-|いちばんせん です 。|一番線 です 。|Es ist Gleis 1.|一番 heisst «am meisten», 一番線 ist Gleis 1.
-|しんかんせん は たかい です か 。|新幹線 は 高い です か 。|Ist der Shinkansen teuer?|Das ist eine Gegenfrage, keine Antwort.
>|もうすぐ かもつれっしゃ が きます よ 。|もうすぐ 貨物列車 が 来ます よ 。|Gleich kommt ein Güterzug.
+|ほんとう です か 。 たのしみ です 。|本当 です か 。 楽しみ です 。|Wirklich? Darauf freue ich mich.
-|ほんとう です か 。 さようなら 。|本当 です か 。 さようなら 。|Wirklich? Auf Wiedersehen.|Schade, du verpasst den Zug.
-|ごちそうさまでした 。|ごちそうさまでした 。|Danke für das Essen.|Das sagst du nach dem Essen.`]];
export const SZENEN: Szene[] = R.map(([id, t, j, wer, info, text]) => { const z: Zug[] = []; for (const l of text.trim().split('\n')) { const [a, kl, kk, de, grund] = l.split('|'); if (a === '>') z.push({ er: { l: kl, k: kk, de }, ich: [] }); else z[z.length - 1].ich.push({ l: kl, k: kk, de, ok: a === '+', ...(grund ? { grund } : {}) }); } return { id, t, j, wer, info, z }; });
