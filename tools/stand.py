"""Übernimmt dist/ nach app/ und schreibt stand.json mit Version und Prüfsummen. Vor jedem Commit laufen lassen: npm run build && python3 tools/stand.py"""
import hashlib, json, pathlib, shutil
D = pathlib.Path(__file__).parent.parent; A = D / 'app'; name = json.loads((D / 'package.json').read_text())['version']; a, b, c = map(int, name.split('.'))
shutil.rmtree(A, ignore_errors=True); shutil.copytree(D / 'dist', A)
d = {p.relative_to(A).as_posix(): hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted(A.rglob('*')) if p.is_file()}
(D / 'stand.json').write_text(json.dumps({'version': a * 1000000 + b * 1000 + c, 'name': name, 'dateien': d}, indent=1) + '\n'); print(f'Version {name}, {len(d)} Dateien')
