"""Erzeugt public/data/lexikon.json: [Zeichen, Striche, Schulstufe, On, Kun, Englisch, Bestandteile, Radikal] für alle Jōyō-Kanji."""
import json, xml.etree.ElementTree as E, re
D = '/home/claude/dl/'; Z = '/home/claude/kakehashi/public/data/lexikon.json'; N = '{http://kanjivg.tagaini.net}'; N2 = '{https://kanjivg.tagaini.net/}'
j = json.load(open(D + 'kd/kanji-jouyou.json')); L = []
for z, v in j.items():
    s = re.sub(r'<!DOCTYPE.*?\]>', '', open(D + 'kvg/kanji/%05x.svg' % ord(z)).read(), flags=re.S); w = E.fromstring(s.encode())
    g = lambda e, a: e.get(N + a) or e.get(N2 + a) or e.get('kvg:' + a)
    k = next((e for e in w.iter() if e.tag.endswith('}g') and g(e, 'element') == z), None); teile = []
    if k is None: k = [e for e in w.iter() if e.tag.endswith('}g')][1]
    def lauf(e):
        for c in e:
            if not c.tag.endswith('}g'): continue
            t = g(c, 'element')
            if t: 
                if g(c, 'part') in (None, '1'): teile.append(t)
            else: lauf(c)
    lauf(k); rad = [g(e, 'element') for e in w.iter() if g(e, 'radical') in ('general', 'tradit')]; n = sum(e.tag.endswith('}path') for e in w.iter())
    kata = lambda x: ''.join(chr(ord(c) + 96) if 'ぁ' <= c <= 'ゖ' else c for c in x)
    L.append([z, n, v['grade'], '、'.join(map(kata, v['readings_on'])), '、'.join(v['readings_kun']), ', '.join(v['meanings'][:4]), ''.join(teile), (rad or [''])[0]])
L.sort(key=lambda x: (x[2] or 9, x[1])); open(Z, 'w').write('[\n' + ',\n'.join(json.dumps(x, ensure_ascii=False, separators=(',', ':')) for x in L) + '\n]'); print(len(L), [x for x in L if x[0] in '庭桜書鉄'])
