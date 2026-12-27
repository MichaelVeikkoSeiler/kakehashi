"""Erzeugt public/data/linien.json: Bahnhöfe und Streckenverlauf der Shinkansen-Linien, eingepasst in karte.json.
Quelle: github.com/Seo-4d696b75/station_database, CC BY-SA 4.0. Aufruf: python3 tools/linien.py PFAD/station_database-main"""
import json, math, sys
D = sys.argv[1] + '/out/main/'; Z = '/home/claude/kakehashi/public/data/linien.json'
m = lambda la: math.degrees(math.log(math.tan(math.pi / 4 + math.radians(la) / 2)))
xy = lambda lo, la: (19.71427679 * lo - 2437.62097049, -19.59939911 * m(la) + 1004.99477618)
R = {
 1002: 'Tokio|Shinagawa|Shin-Yokohama|Odawara|Atami|Mishima|Shin-Fuji|Shizuoka|Kakegawa|Hamamatsu|Toyohashi|Mikawa-Anjō|Nagoya|Gifu-Hashima|Maibara|Kyoto|Shin-Ōsaka',
 1003: 'Shin-Ōsaka|Shin-Kōbe|Nishi-Akashi|Himeji|Aioi|Okayama|Shin-Kurashiki|Fukuyama|Shin-Onomichi|Mihara|Higashi-Hiroshima|Hiroshima|Shin-Iwakuni|Tokuyama|Shin-Yamaguchi|Asa|Shin-Shimonoseki|Kokura|Hakata',
 1004: 'Tokio|Ueno|Ōmiya|Oyama|Utsunomiya|Nasu-Shiobara|Shin-Shirakawa|Kōriyama|Fukushima|Shiroishi-Zaō|Sendai|Furukawa|Kurikoma-Kōgen|Ichinoseki|Mizusawa-Esashi|Kitakami|Shin-Hanamaki|Morioka|Iwate-Numakunai|Ninohe|Hachinohe|Shichinohe-Towada|Shin-Aomori',
 1005: 'Tokio|Ueno|Ōmiya|Kumagaya|Honjō-Waseda|Takasaki|Jōmō-Kōgen|Echigo-Yuzawa|Urasa|Nagaoka|Tsubame-Sanjō|Niigata',
 1009: 'Takasaki|Annaka-Haruna|Karuizawa|Sakudaira|Ueda|Nagano|Iiyama|Jōetsumyōkō|Itoigawa|Kurobe-Unazukionsen|Toyama|Shin-Takaoka|Kanazawa|Komatsu|Kagaonsen|Awaraonsen|Fukui|Echizen-Takefu|Tsuruga',
 1010: 'Hakata|Shin-Tosu|Kurume|Chikugo-Funagoya|Shin-Ōmuta|Shin-Tamana|Kumamoto|Shin-Yatsushiro|Shin-Minamata|Izumi|Sendai (Kagoshima)|Kagoshima-Chūō',
 1011: 'Shin-Aomori|Okutsugaru-Imabetsu|Kikonai|Shin-Hakodate-Hokuto',
 1012: 'Takeo-Onsen|Ureshino-Onsen|Shin-Ōmura|Isahaya|Nagasaki'}
MINI = {'yamagata': ('福島(福島) 米沢 高畠 赤湯 かみのやま温泉 山形 天童 さくらんぼ東根 村山(山形) 大石田 新庄', 'Fukushima|Yonezawa|Takahata|Akayu|Kaminoyama-Onsen|Yamagata|Tendō|Sakuranbo-Higashine|Murayama|Ōishida|Shinjō', ['JR奥羽本線']),
 'akita': ('盛岡 雫石 田沢湖 角館 大曲(秋田) 秋田', 'Morioka|Shizukuishi|Tazawako|Kakunodate|Ōmagari|Akita', ['JR田沢湖線', 'JR奥羽本線'])}
ST = {s['name']: s for s in json.load(open(D + 'station.json'))}; LI = json.load(open(D + 'line.json'))
def zuege(code):
    try: return [[xy(*c[:2]) for c in f['geometry']['coordinates']] for f in json.load(open(f'{D}polyline/{code}.json'))['features']]
    except FileNotFoundError: return []
def d2(a, b): return math.dist(a, b)
def nah(p, z): return min(range(len(z)), key=lambda i: d2(p, z[i]))
def duenn(p, e=.1):
    if len(p) < 3: return p
    a, b = p[0], p[-1]; L = d2(a, b) or 1e-9; w, i = max((abs((b[0]-a[0])*(a[1]-q[1])-(a[0]-q[0])*(b[1]-a[1])) / L if d2(a, b) > 1e-6 else d2(a, q), k) for k, q in enumerate(p[1:-1], 1))
    return [a, b] if w < e else duenn(p[:i+1], e)[:-1] + duenn(p[i:], e)
def stueck(a, b, Z):
    """Kürzestes Stück eines Streckenverlaufs, das beide Bahnhöfe berührt; sonst über das Ende zweier Teilstücke."""
    best = None
    for z in Z:
        i, j = nah(a, z), nah(b, z); f = d2(a, z[i]) + d2(b, z[j])
        if f < .8 and (best is None or f < best[0]): best = (f, z[i:j+1] if i <= j else z[j:i+1][::-1])
    if best: return [a] + best[1] + [b]
    print('   gerade Linie:', a, b); return [a, b]
P = lambda p: 'M' + 'L'.join(f'{x:.1f} {y:.1f}' for x, y in duenn(p))
def bau(ss, rom, Z):
    Q = [xy(s['lng'], s['lat']) for s in ss]; assert len(rom) == len(ss), (len(rom), len(ss))
    return {'st': [[s['original_name'], s['name_kana'], r, round(q[0], 1), round(q[1], 1)] for s, r, q in zip(ss, rom, Q)], 'w': [P(stueck(a, b, Z)) for a, b in zip(Q, Q[1:])]}
O = {}; N = {1002: 'tokaido', 1003: 'sanyo', 1004: 'tohoku', 1005: 'joetsu', 1009: 'hokuriku', 1010: 'kyushu', 1011: 'hokkaido', 1012: 'nishikyushu'}
for c, k in N.items(): O[k] = bau(json.load(open(f'{D}line/{c}.json'))['station_list'], R[c].split('|'), zuege(c))
for k, (n, r, ln) in MINI.items(): O[k] = bau([ST[x] for x in n.split()], r.split('|'), [z for l in LI if any(l['name'].startswith(q) for q in ln) for z in zuege(l['code'])])
# Hokuriku-Züge fahren ab Tokio über die Gleise von Tōhoku und Jōetsu
O['hokuriku']['st'] = O['joetsu']['st'][:5] + O['hokuriku']['st']; O['hokuriku']['w'] = O['joetsu']['w'][:5] + O['hokuriku']['w']
open(Z, 'w').write('{\n' + ',\n'.join(json.dumps(k) + ':' + json.dumps(v, ensure_ascii=False, separators=(',', ':')) for k, v in O.items()) + '\n}')
import os; print({k: len(v['st']) for k, v in O.items()}, os.path.getsize(Z) // 1024, 'KB')
