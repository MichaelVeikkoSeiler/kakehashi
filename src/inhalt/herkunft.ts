/** Aus welchem Kanji jedes Kana entstand (Man’yōgana). Bei マ, ニ, ツ und ン ist die Herkunft umstritten. */
const H = 'あ安い以う宇え衣お於か加き幾く久け計こ己さ左し之す寸せ世そ曽た太ち知つ川て天と止な奈に仁ぬ奴ね祢の乃は波ひ比ふ不へ部ほ保ま末み美む武め女も毛や也ゆ由よ与ら良り利る留れ礼ろ呂わ和を遠ん无', K = 'ア阿イ伊ウ宇エ江オ於カ加キ幾ク久ケ介コ己サ散シ之ス須セ世ソ曽タ多チ千ツ川テ天ト止ナ奈ニ仁ヌ奴ネ祢ノ乃ハ八ヒ比フ不ヘ部ホ保マ末ミ三ム牟メ女モ毛ヤ也ユ由ヨ與ラ良リ利ル流レ礼ロ呂ワ和ヲ乎ン尓';
export const HERKUNFT: Record<string, string> = {}; for (const s of [H, K]) { const z = [...s]; for (let i = 0; i < z.length; i += 2) HERKUNFT[z[i]] = z[i + 1]; }
export const UMSTRITTEN = 'マニツンつ';
