"""Laptop ohne Stift, Kartenkurs, neue Themen, Archiv, Klänge: python3 tests/laptop.py (vorher npm run build)"""
import asyncio, os, subprocess, sys, time
from playwright.async_api import async_playwright
O = os.environ.get('BILDER', '/tmp/'); U = 'http://localhost:4177/'; F = []
def gut(b, t): print(('ok   ' if b else 'FEHLER ') + t); b or F.append(t)
SRV = subprocess.Popen([sys.executable, '-m', 'http.server', '4177', '-d', 'dist'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
MOCK = """window.__n = 0; window.__p = []; window.__s = []; const N = { sample: { limits: async () => ({ webSearch: true }), json: async p => { window.__p.push(p); await new Promise(r => setTimeout(r, 150)); const n = ++window.__n; return { titel: 'Moosgarten ' + n, kanji: '苔', absaetze: ['Moos wächst langsam und braucht Schatten. '.repeat(6), 'Zweiter Absatz.', 'Dritter Absatz.'], tipp: 'Besuche ihn nach dem Regen.', fragen: [1, 2, 3].map(k => ({ frage: 'Frage ' + k + '?', richtig: 'Ja, das stimmt', falsch: ['Nein, gar nicht', 'Nur im Winter'] })), quellen: [{ titel: 'Testquelle', url: 'https://example.org/' }] }; } }, tts: { speak: async (t, o) => { window.__s.push(t); }, stop: async () => {} } };
window.claude = { use: async k => N[k] ?? null };"""
KLANG = "window.__k = 0; const st = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function (...a) { window.__k++; return st.apply(this, a); };"
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    async def seite(mock, **k):
      c = await b.new_context(**k); c.set_default_timeout(6000); await c.add_init_script(KLANG); mock and await c.add_init_script(MOCK); g = await c.new_page(); g.on('pageerror', lambda e: gut(False, 'Skriptfehler ' + str(e))); return g
    async def auf(g, h): await g.goto(U + '#' + h); await g.wait_for_timeout(350)
    g = await seite(True, viewport={'width': 1366, 'height': 768})
    await auf(g, 'start'); gut(await g.locator('button:has-text("Schreiben")').count() == 0, 'Laptop: Start ohne Schreiben')
    await auf(g, 'atelier'); gut('Schreiben' not in await g.inner_text('main') or await g.locator('text=Leeres Blatt').count() == 0, 'Laptop: Atelier beginnt mit Werken'); await g.screenshot(path=O + 'l-atelier.png')
    await auf(g, 'atelier-scan'); gut(await g.locator('text=Fotografieren geht am einfachsten').count() == 1, 'Laptop: Scan mit Bildauswahl')
    await auf(g, 'schrift'); await g.click('.kana button:nth-child(3)'); gut(await g.locator('dialog button:has-text("Nachzeichnen")').count() == 0 and await g.locator('dialog button:has-text("Nochmals vormachen")').count() == 1, 'Laptop: Zeichen wird nur gezeigt'); await g.screenshot(path=O + 'l-zeichen.png')
    await auf(g, 'start'); await g.reload(); await g.click('.taten button:has-text("Neue Lektion")'); schau = feld = 0
    for _ in range(80):
      if not await g.query_selector('dialog'): break
      schau += await g.locator('text=Zum Üben vorgemerkt').count(); feld += await g.locator('text=Schreibe auswendig').count()
      if await g.query_selector('dialog .antworten button:not([disabled])'): await g.click('.antworten button')
      elif await g.query_selector('dialog input:not([disabled])'): await g.fill('dialog input', 'a'); await g.press('dialog input', 'Enter')
      k = await g.query_selector('dialog .aufgabe > .haupt, dialog .reihe .haupt, dialog .d-body > .haupt'); k and await k.click(); await g.wait_for_timeout(30)
    gut(schau == 5 and feld == 0 and not await g.query_selector('dialog'), f'Laptop: Lektion ohne Zeichnen ({schau} gezeigt)'); gut('5 Schreibübungen warten' in await g.inner_text('main'), 'Laptop: Schreibübungen warten aufs iPad'); await g.screenshot(path=O + 'l-start.png')
    gut(await g.evaluate('__k') > 5, 'Klänge spielen')
    await auf(g, 'einstellungen'); await g.screenshot(path=O + 'l-ein.png', full_page=True); await g.select_option('label:has-text("Zeichnen auf diesem") select', 'ja'); await auf(g, 'atelier'); gut(await g.locator('text=Leeres Blatt').count() == 1, 'Laptop: Zeichnen lässt sich einblenden')
    await auf(g, 'einstellungen'); await g.locator('li:has-text("Claude-Stimme") button').last.click(); await g.locator('li:has-text("Claude-Stimme") button').first.click(); await g.wait_for_timeout(200); gut(await g.evaluate('__s.length') > 0, 'Claude-Stimme spricht')
    await auf(g, 'schrift-lexikon'); await g.wait_for_selector('.kanji button'); await g.fill('input[type=search]', 'kranich'); await g.wait_for_timeout(200); gut('鶴' in await g.inner_text('.kanji'), 'Lexikon auf Deutsch durchsuchbar'); await g.fill('input[type=search]', ''); await g.wait_for_timeout(150); await g.screenshot(path=O + 'l-lexikon.png')
    # Themen
    await auf(g, 'japan-geschichte'); n = await g.locator('.kultur article').count(); await g.fill('[aria-label="Wunschthema"]', 'Moosgärten'); await g.click('.nachschub button.haupt'); await g.wait_for_selector('text=Neu: Moosgarten 1'); gut(await g.locator('.kultur article').count() == n + 1 and 'Moosgärten' in await g.evaluate('__p[0]'), 'Neues Thema nach Wunsch')
    await g.evaluate('scrollTo(0, 0)'); await g.locator('.kultur article').first.scroll_into_view_if_needed(); await g.screenshot(path=O + 'l-thema.png')
    async def abschluss(ok=True):
      await g.locator('.kultur article button').first.click()
      for _ in range(12):
        if await g.query_selector('dialog .antworten button:not([disabled])'): await g.locator('dialog .antworten button').first.click(); await g.wait_for_timeout(20); await g.click('dialog .aufgabe > .haupt')
        elif await g.query_selector('dialog .d-body > .haupt'): await g.click('dialog .d-body > .haupt'); break
      await g.wait_for_timeout(60)
    await g.wait_for_timeout(300); vor = await g.locator('.kultur article').count(); await abschluss(); await g.wait_for_timeout(100); gut(await g.locator('.kultur article').count() == vor - 1, 'Abgeschlossenes Thema verschwindet aus der Liste')
    for _ in range(vor - 4): await abschluss()
    await g.wait_for_timeout(500); gut(await g.locator('.kultur article').count() == 4 and await g.evaluate('__n') == 2, 'Unter vier offenen Themen kommt von selbst ein neues'); await g.screenshot(path=O + 'l-nachschub.png', full_page=True)
    await auf(g, 'japan-archiv'); gut(await g.locator('.archiv li').count() == vor - 3, 'Archiv enthält alle abgeschlossenen'); await g.screenshot(path=O + 'l-archiv.png'); await g.click('.archiv button'); gut(await g.locator('dialog article').count() == 1, 'Archiv lässt sich nachlesen'); await g.screenshot(path=O + 'l-archivblatt.png')
    await g.wait_for_timeout(500); await g.reload(); await g.wait_for_selector('.archiv li'); gut(await g.locator('.archiv li').count() == vor - 3, 'Archiv übersteht Neuladen')
    # Karte auf dem Handy
    h = await seite(False, viewport={'width': 412, 'height': 860}, has_touch=True, is_mobile=True, device_scale_factor=2); await auf(h, 'japan-karte'); await h.wait_for_selector('.karte g'); await h.screenshot(path=O + 'k-start.png')
    async def tipp(o): 
      xy = await h.evaluate("""([x, y]) => { const s = document.querySelector('.karte'), p = new DOMPoint(x, y).matrixTransform(s.getScreenCTM()); return [p.x, p.y]; }""", o); await h.mouse.click(*xy)
    ST = dict((x[0], (float(x[1]), float(x[2]))) for x in __import__('re').findall(r"S\('\w+', '(\w+)', '[^']+', '[^']+', ([\d.]+), ([\d.]+)", open('src/inhalt/orte.ts').read()))
    RE = ['Hokkaidō', 'Tōhoku', 'Kantō', 'Chūbu', 'Kinki (Kansai)', 'Chūgoku', 'Shikoku', 'Kyūshū und Okinawa']
    async def spiel(name):
      bild = set()
      for _ in range(250):
        if not await h.locator('.frage button:has-text("Beenden")').count(): break
        w = h.locator('.frage button:has-text("Weiter")')
        art = 'zeig' if await w.count() else 'was' if await h.locator('.wahl3').count() else 'wo'
        if art not in bild: bild.add(art); await h.wait_for_timeout(80); await h.screenshot(path=O + f'k-{name}-{art}.png')
        if art == 'zeig': await w.click(); continue
        if art == 'was':
          await h.locator('.wahl3 button').first.click(); await h.wait_for_timeout(20)
          if 'erg' not in bild: bild.add('erg'); await h.screenshot(path=O + f'k-{name}-erg.png')
        else:
          t = (await h.inner_text('.frage h2')).split(' ', 1)[1]
          if t in ST: await tipp(ST[t])
          else: await h.locator('.karte > g').nth(RE.index(t)).dispatch_event('click')
          await h.wait_for_timeout(20); r = await h.inner_text('.frage')
          if 'Richtig.' not in r and 'getroffen' not in r and 'Gut, nur' not in r: gut(False, f'{t} nicht getroffen: {r[-120:]}'); return
        await w.click()
      gut(await h.locator('.frage h2:has-text("richtig")').count() == 1, f'Karte: {name} bis zum Schluss'); await h.click('text=Zur Übersicht')
    await h.click('[aria-label^="Acht Regionen"]'); await spiel('Regionen')
    await h.click('.frage button:has-text("Städte")'); gut(await h.locator('.lernschritte li').count() == 3, 'Karte: nur Städte gewählt')
    b0 = await h.evaluate("document.querySelector('.karte').getBoundingClientRect().width"); await h.click('[aria-label="Karte vergrössern"]'); await h.click('[aria-label="Karte vergrössern"]'); await h.wait_for_timeout(100); b1 = await h.evaluate("document.querySelector('.karte').getBoundingClientRect().width"); gut(b1 > b0 * 2.2 and await h.evaluate('document.documentElement.scrollWidth') <= 412, 'Karte: Zoom'); await h.screenshot(path=O + 'k-zoom.png'); await h.click('[aria-label="Karte verkleinern"]'); await h.click('[aria-label="Karte verkleinern"]')
    await h.click('text=Alle ansehen'); namen = set()
    for i in range(19): namen.add(await h.inner_text('.frage h2')); (i == 8) and await h.screenshot(path=O + 'k-tour.png'); await h.click('.frage button:has-text("Weiter")')
    gut(len(namen) == 19 and await h.locator('text=Alle 19 Orte angesehen').count() == 1, 'Karte: Rundgang durch alle 19 Städte'); await h.click('text=Zur Übersicht')
    await h.click('[aria-label^="Acht grosse"]')
    for i in range(4): await h.click('.frage button:has-text("Weiter")')
    await h.click('text=Zeig es mir'); gut(await h.locator('.frage button:has-text("Weiter")').count() == 1, 'Karte: Frage lässt sich auflösen'); await h.click('text=Beenden'); await h.screenshot(path=O + 'k-frei.png')
    for x in ['Acht grosse', 'Rund um Kyoto', 'Acht weitere']: await h.click(f'[aria-label^="{x}"]'); await spiel(x)
    await h.click('.frage button:has-text("Mix")'); gut(await h.locator('.lernschritte li').count() == 4, 'Karte: Mix'); await h.click('text=Frag mich ab'); await spiel('Mix')
    # später: ohne Punkte
    await h.wait_for_timeout(600); await h.evaluate("""async () => { const d = new Date(Date.now() + 5 * 864e5), R = Date; window.__d = d; }""")
    await h.clock.install(time=time.time() + 3 * 86400); await h.reload(); await h.wait_for_selector('.karte g'); await h.click('.frage button:has-text("Städte")'); await h.click('.frage button:has-text("auffrischen")'); await spiel('Auffrischen')
    await h.clock.set_system_time(time.time() + 9 * 86400); await h.reload(); await h.wait_for_selector('.karte g'); await h.click('.frage button:has-text("Städte")'); await h.click('.frage button:has-text("auffrischen")'); 
    for _ in range(12):
      await h.wait_for_timeout(250)
      if 'ohne Hilfe' in await h.inner_text('.frage'): break
      await tipp(ST[(await h.inner_text('.frage h2')).split(' ', 1)[1]]); await h.locator('.frage button:has-text("Weiter")').click()
    gut('ohne Hilfe' in await h.inner_text('.frage'), 'Karte: später ohne Punkte'); await tipp((200, 60)); await h.wait_for_timeout(60); gut('daneben' in await h.inner_text('.frage'), 'Karte: Abstand in Kilometern'); await h.screenshot(path=O + 'k-blind.png')
    await b.close()
try: asyncio.run(main())
finally: SRV.terminate()
print('Fehler:', len(F)); sys.exit(1 if F else 0)
