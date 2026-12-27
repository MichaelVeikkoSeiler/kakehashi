"""Ersetzt die Referenzspuren durch eine Stimme von ElevenLabs. Tonhöhen in ton.json bleiben erhalten.
Zuerst hören:  ELEVENLABS_API_KEY=... python3 tools/ton_elevenlabs.py --stimme STIMMEN_ID --probe
Dann alles:    ELEVENLABS_API_KEY=... python3 tools/ton_elevenlabs.py --stimme STIMMEN_ID
Schon erzeugte Spuren liegen in ton-cache/ und kosten beim zweiten Lauf nichts. Danach npm test und npm run build.
Der Schlüssel gehört nie in eine Datei des Projekts."""
import argparse, hashlib, json, os, pathlib, subprocess, sys, time, urllib.error, urllib.request
W = pathlib.Path(__file__).resolve().parent.parent; T = W / 'public/ton'; C = W / 'ton-cache'
a = argparse.ArgumentParser(); a.add_argument('--stimme', required=True); a.add_argument('--modell', default='eleven_v3'); a.add_argument('--probe', action='store_true'); a.add_argument('--ohne-kana', action='store_true', help='Einzelne Kana mit der bisherigen Stimme lassen'); a = a.parse_args()
KEY = os.environ.get('ELEVENLABS_API_KEY') or sys.exit('ELEVENLABS_API_KEY fehlt.'); URL = os.environ.get('ELEVENLABS_URL', 'https://api.elevenlabs.io')
texte = json.loads(subprocess.run(['npx', 'vite-node', 'tools/texte.ts'], cwd=W, capture_output=True, text=True, check=True).stdout); alt = json.loads((T / 'ton.json').read_text()); pakete = {n: (T / f'{n}.mp3').read_bytes() for n in {v[0] for v in alt.values()}}
if a.probe: texte = [x for x in texte if x['k'].replace(' ', '') in ('箸', '橋', 'おはよう', '水をください。', 'すみません、駅はどこですか。')]
def hol(t):
    f = C / (hashlib.sha256(f'{a.stimme}|{a.modell}|{t}'.encode()).hexdigest()[:24] + '.mp3')
    if f.exists(): return f.read_bytes()
    for n in range(6):
        try: b = urllib.request.urlopen(urllib.request.Request(f'{URL}/v1/text-to-speech/{a.stimme}?output_format=mp3_44100_64', data=json.dumps({'text': t, 'model_id': a.modell, 'language_code': 'ja'}).encode(), headers={'xi-api-key': KEY, 'Content-Type': 'application/json'}), timeout=90).read(); break
        except urllib.error.HTTPError as e:
            if e.code in (429, 500, 502, 503) and n < 5: time.sleep(2 ** n); continue
            sys.exit(f'ElevenLabs meldet {e.code}: {e.read().decode()[:300]}')
    C.mkdir(exist_ok=True); f.write_bytes(b); return b
neu, index, zeichen = {}, {}, 0
for i, x in enumerate(texte):
    k = x['k'].replace(' ', ''); v = alt.get(k)
    if a.ohne_kana and x['p'] == 'kana': b = pakete[v[0]][v[1]:v[1] + v[2]]
    else: b = hol(k); zeichen += len(k)
    p = neu.setdefault(x['p'], bytearray()); e = [x['p'], len(p), len(b), v[3] if v else '']; p += b; index.setdefault(k, e); index.setdefault(x['l'].replace(' ', ''), e)
    if a.probe: (W / f'probe-{i + 1}.mp3').write_bytes(b); print(f'probe-{i + 1}.mp3  {k}')
print(f'{len(texte)} Texte, {zeichen} Zeichen')
if not a.probe:
    for n, b in neu.items(): (T / f'{n}.mp3').write_bytes(b)
    (T / 'ton.json').write_text('{\n' + ',\n'.join(json.dumps(k, ensure_ascii=False) + ':' + json.dumps(v) for k, v in index.items()) + '\n}'); print('Neue Pakete liegen in public/ton.')
