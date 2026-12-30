"""Erzeugt die Referenz-Tonspuren und Tonhöhen mit Open JTalk (Stimme «Mei», CC BY 3.0). Braucht: pip install pyopenjtalk-plus, ffmpeg, node.
Pro Paket liegen viele kleine MP3 hintereinander in einer Datei. ton.json nennt Paket, Anfang, Länge und Tonhöhe pro Mora."""
import json, subprocess, re, numpy as np, pyopenjtalk, concurrent.futures as cf
Z = '/home/claude/kakehashi/'
T = json.loads(subprocess.run(['npx', 'vite-node', 'tools/texte.ts'], cwd=Z, capture_output=True, text=True, check=True).stdout)
kata = lambda s: ''.join(chr(ord(c) + 96) if 'ぁ' <= c <= 'ゖ' else c for c in s)
def norm(s):
    s = re.sub(r'[^ァ-ヶー]', '', kata(s)).replace('ヲ', 'オ').replace('ヅ', 'ズ').replace('ヂ', 'ジ'); o = ''
    V = dict(zip('アカサタナハマヤラワガザダバパャァ', 'ア' * 17)) | dict(zip('イキシチニヒミリギジビピィ', 'イ' * 13)) | dict(zip('ウクスツヌフムユルグズブプュゥ', 'ウ' * 15)) | dict(zip('エケセテネヘメレゲゼデベペェ', 'エ' * 14)) | dict(zip('オコソトノホモヨロゴゾドボポョォ', 'オ' * 16)); v = ''
    for c in s:
        if c in 'アイウエオ' and v and (c == v or (v == 'オ' and c == 'ウ') or (v == 'エ' and c == 'イ')): o += 'ー'; continue
        o += c
        if c != 'ー': v = V.get(c, '')
    return o
def hoehe(text):
    """H oder T pro Mora aus den Akzentangaben. | trennt Akzentphrasen."""
    o, alt = [], None
    for l in pyopenjtalk.extract_fullcontext(text):
        p = re.search(r'-(.+?)\+', l).group(1)
        if p in ('sil', 'pau'): alt = None; continue
        a = re.search(r'/A:(-?\d+)\+(\d+)\+(\d+)', l); f = re.search(r'/F:(\d+)_(\d+)', l); acc, n = int(f.group(2)), int(f.group(1)); m = int(a.group(2)); s = (re.search(r'/I:.*', l).group(0), re.search(r'/F:[^/]*', l).group(0), m)
        if s == alt: continue
        if m == 1 and o: o.append('|')
        alt = s; hoch = (m == 1) if acc == 1 else (m > 1 and (acc == 0 or m <= acc)); o.append('H' if hoch else 'T')
    return ''.join(o)
abw = []
# Lerntempo: etwa fünf bis sechs Silben pro Sekunde statt acht. 1 wäre Alltagstempo.
TEMPO = {'kana': .55}
def kuerze(w, sr):
    """Lange Stille am Anfang und Ende weg, damit der Ton sofort nach dem Tippen kommt."""
    l = np.flatnonzero(np.abs(w) > 250); a, b = (max(0, l[0] - int(.09 * sr)), min(len(w), l[-1] + int(.22 * sr))) if len(l) else (0, len(w)); return w[a:b]
def mach(x):
    k, l, art = x['k'], x['l'], x['p']; text = kata(k) if art == 'kana' else k.replace(' ', '')
    try:
        if art != 'kana':
            g = norm(pyopenjtalk.g2p(text, kana=True)); s = norm(' '.join({'は': 'ワ', 'へ': 'エ'}.get(q, q) if ' ' in l else q for q in l.split(' ')).replace('こんにちは', 'コンニチワ').replace('こんばんは', 'コンバンワ'))
            if g != s: abw.append((k, g, s)); text = l.replace(' ', '') if ' ' not in l else ''.join({'は': 'ワ', 'へ': 'エ'}.get(q, q) for q in l.split(' '))
        w, sr = pyopenjtalk.tts(text, speed=TEMPO.get(art, .6)); h = hoehe(text)
    except Exception as e: return None
    w = kuerze(w, sr); w = np.clip(w * .85, -32768, 32767).astype(np.int16)
    m = subprocess.run(['ffmpeg', '-v', 'error', '-f', 's16le', '-ar', str(sr), '-ac', '1', '-i', '-', '-ar', '24000', '-b:a', '40k', '-write_xing', '0', '-id3v2_version', '0', '-f', 'mp3', '-'], input=w.tobytes(), capture_output=True, check=True).stdout
    return x, m, h
import sys
NUR = sys.argv[1:]; P, I = {}, {}
if NUR: # Nur einzelne Pakete neu bauen, zum Beispiel: python3 tools/ton.py suche
    I = {k: v for k, v in json.load(open(Z + 'public/ton/ton.json')).items() if v[0] not in NUR}; T = [x for x in T if x['p'] in NUR and x['k'].replace(' ', '') not in I]
E = [mach(x) for x in T]
for e in E:
    if not e: continue
    x, m, h = e; b = P.setdefault(x['p'], bytearray()); v = [x['p'], len(b), len(m), h]; b += m
    I.setdefault(x['k'].replace(' ', ''), v); I.setdefault(x['l'].replace(' ', ''), v)
for n, b in P.items(): open(Z + f'public/ton/{n}.mp3', 'wb').write(b)
open(Z + 'public/ton/ton.json', 'w').write('{\n' + ',\n'.join(json.dumps(k, ensure_ascii=False) + ':' + json.dumps(v) for k, v in I.items()) + '\n}')
print(len(T), 'Texte,', len(I), 'Schlüssel,', {n: len(b) // 1024 for n, b in P.items()}, 'KB; Lesung angepasst:', len(abw))
for a in abw: print('  ', *a)
