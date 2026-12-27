"""Zwei Geräte an einem nachgebauten Claude-Konto: python3 tests/konto.py (nach npm run build)"""
import asyncio, base64, json, os, subprocess, sys, time
from playwright.async_api import async_playwright
U, O, F = 'http://localhost:4175/', os.environ.get('BILDER', '/tmp/'), []
def gut(b, t): print(('ok   ' if b else 'FEHLER ') + t); b or F.append(t)
MOCK = """(() => { const tief = o => JSON.parse(JSON.stringify(o)); const snap = (id, d) => ({ id, exists: d !== undefined, data: () => d, metadata: { fromCache: false, hasPendingWrites: false } });
 const abf = (p, o, n) => ({ path: p, orderBy: (f, r) => abf(p, [f, r], n), limit: k => abf(p, o, k), get: async () => { const l = await __liste(p); if (o) l.sort((a, b) => (a[1][o[0]] - b[1][o[0]]) * (o[1] === 'desc' ? -1 : 1)); return { docs: l.map(([i, d]) => snap(i, d)), metadata: { fromCache: false } }; }, onSnapshot(f) { let alt = ''; const h = setInterval(async () => { const s = await this.get(), j = JSON.stringify(s.docs.map(d => [d.id, d.data()])); if (j !== alt) { alt = j; f(s); } }, 200); return () => clearInterval(h); }, doc: i => dok(p + '/' + i), add: async d => dok(p + '/' + Math.random().toString(36).slice(2)).set(d) });
 const dok = p => { if (p.split('/').length % 2 || !/^[A-Za-z0-9_.~:@+\\/-]+$/.test(p)) throw new TypeError(p); return { get: async () => { const d = await __hol(p); return snap(p, d ?? undefined); }, set: async d => { if (JSON.stringify(d).length > 262144) throw { code: 'invalid_argument' }; await __setz(p, tief(d)); }, delete: async () => __setz(p, null) }; };
 const n = { db: { doc: dok, collection: p => { if (p.split('/').length % 2 === 0) throw new TypeError(p); return abf(p); } }, user: { id: async () => 'u1' }, assets: { upload: async (b, o) => ({ id: await __lade(btoa(String.fromCharCode(...new Uint8Array(await b.arrayBuffer()).subarray(0, 60000))).slice(0, 80000) && await new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result.split(',')[1]); f.readAsDataURL(b); }), o?.type || b.type) }), delete: async i => { await __weg(i); return { deleted: true }; } } };
 window.claude = { use: async k => n[k] ?? null }; })()"""
async def main():
  D, A, W = {}, {}, [0]
  async def geraet(b, **k):
    c = await b.new_context(**k); c.set_default_timeout(8000)
    async def setz(p, d): W[0] += 1; D.pop(p, None) if d is None else D.__setitem__(p, d)
    async def lade(s, t): i = 'a%031d' % len(A); A[i] = (base64.b64decode(s), t); return i
    async def weg(i): A.pop(i, None)
    await c.expose_function('__setz', setz); await c.expose_function('__hol', lambda p: D.get(p)); await c.expose_function('__liste', lambda p: [[q.rsplit('/', 1)[1], d] for q, d in sorted(D.items()) if q.rsplit('/', 1)[0] == p]); await c.expose_function('__lade', lade); await c.expose_function('__weg', weg)
    async def blob(r): i = r.request.url.rsplit('/', 1)[1]; await (r.fulfill(body=A[i][0], content_type=A[i][1]) if i in A else r.fulfill(status=404))
    await c.route('**/_blob/*', blob); await c.add_init_script(MOCK); g = await c.new_page(); g.on('pageerror', lambda e: gut(False, 'Skriptfehler ' + str(e))); return g
  async with async_playwright() as p:
    b = await p.chromium.launch(); g = await geraet(b, viewport={'width': 412, 'height': 915}, has_touch=True, is_mobile=True); i = await geraet(b, viewport={'width': 1194, 'height': 834})
    await g.goto(U); await i.goto(U); await i.wait_for_timeout(1500)
    # Gerät 1: eigenes Wort und ein Blatt
    await g.goto(U + '#sprache-woerter'); await g.fill('.raster input >> nth=0', 'ねこ'); await g.fill('.raster input >> nth=1', '猫'); await g.fill('.raster input >> nth=2', 'Katze'); await g.click('.raster .haupt')
    await g.goto(U + '#atelier'); await g.click('.vorlagen button'); await g.wait_for_timeout(500); r = await (await g.query_selector('.s-blatt canvas')).bounding_box(); await g.mouse.move(r['x'] + 60, r['y'] + 60); await g.mouse.down(); [await g.mouse.move(r['x'] + 60 + k * 8, r['y'] + 60 + k * 6) for k in range(25)]; await g.mouse.up()
    await g.reload(); await g.click('text=Weiterschreiben'); await g.wait_for_timeout(600); gut(await g.is_enabled('.s-fuss .haupt'), 'ungesichertes Blatt übersteht eine neue Version'); await g.click('.s-fuss .haupt'); await g.wait_for_timeout(600); await g.click('[aria-label="Schliessen"]')
    await i.goto(U + '#sprache-woerter'); await i.wait_for_timeout(5500); await i.click('text=Eigene >> nth=0'); gut('Katze' in await i.inner_text('.liste'), 'Wort erscheint von selbst auf dem iPad')
    await i.goto(U + '#atelier-werke'); await i.wait_for_selector('.galerie button'); gut(await i.evaluate("document.querySelector('.galerie img').naturalWidth > 300"), 'Werk erscheint mit Bild auf dem iPad')
    # Notiz auf Gerät 2, dann zurück auf Gerät 1
    n = len(A); await i.click('.galerie button'); await i.fill('dialog textarea', 'Schöner Schwung'); await i.click('[aria-label="Favorit"]'); await i.click('dialog [aria-label="Schliessen"]'); await g.goto(U + '#atelier-werke'); await g.wait_for_timeout(6000); await g.click('.galerie button'); gut(await g.input_value('dialog textarea') == 'Schöner Schwung', 'Notiz wandert zurück'); gut(len(A) == n, 'Bilder werden nicht doppelt gesichert'); await g.click('dialog [aria-label="Schliessen"]')
    # Ruhe: ohne Änderung wird nichts geschrieben
    w = W[0]; await g.wait_for_timeout(5000); gut(W[0] - w == 0, f'Geräte kommen zur Ruhe ({W[0] - w} Schreibvorgänge)')
    # Gleichzeitig lernen
    for x, s in ((g, 1), (i, 2)): await x.goto(U + '#schrift'); await x.click(f'.kana button:nth-child({s})'); await x.wait_for_timeout(300); await x.click('dialog [aria-label="Schliessen"]')
    # Korrektur aus einer Übung
    await g.goto(U + '#start'); await g.click('.start .haupt'); await g.wait_for_timeout(300); await g.click('dialog [aria-label="Korrektur melden"]'); await g.fill('#korrektur-text', 'Das <b>a</b> klingt zu kurz'); await g.click('text=Senden'); await g.wait_for_timeout(900); k = [d for q, d in D.items() if q.startswith('korrekturen/')]; gut(len(k) == 1 and 'fünf Vokale' in k[0]['zusammenhang'] and k[0]['status'] == 'offen', 'Korrektur kommt mit Zusammenhang an'); print('     ', json.dumps(k[0], ensure_ascii=False)); gut('<b>a</b>' in await g.inner_text('dialog >> nth=1'), 'Meldung als reiner Text in der Liste'); await g.screenshot(path=O + 'korr.png'); await i.screenshot(path=O + 'korr-i.png')
    # Löschen
    await i.goto(U + '#atelier-werke'); await i.click('.galerie button'); await i.click('dialog >> text=Löschen'); await i.click('dialog .haupt:has-text("Löschen")'); await g.wait_for_timeout(7000); await g.goto(U + '#atelier-werke'); await g.reload(); await g.wait_for_timeout(1200); gut(not await g.query_selector('.galerie'), 'Löschen wirkt auf beiden'); gut(not any('lists/werke' in q for q in D) and not A, 'Konto ist aufgeräumt')
    c = max(len(json.dumps(d)) for d in D.values()); gut(c < 200000, f'grösstes Dokument {c} Zeichen'); await i.goto(U + '#einstellungen'); await i.wait_for_timeout(500); gut('Abgeglichen' in await i.inner_text('main'), 'Status sichtbar'); await b.close()
S = subprocess.Popen(['php', '-S', 'localhost:4175', 'tests/router.php'], env={**os.environ, 'PHP_CLI_SERVER_WORKERS': '4'}, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
try: asyncio.run(main())
finally: S.terminate()
print('Fehler:', len(F)); sys.exit(bool(F))
