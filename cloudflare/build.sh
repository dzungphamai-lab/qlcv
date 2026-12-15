#!/bin/sh
# đóng gói trang tĩnh (index.html, js, img) vào src/site.js để Worker tự phục vụ
set -e
cd "$(dirname "$0")"
python3 - <<'PY'
import base64, json, os, hashlib
root = os.path.abspath('..')
files = {'/index.html': 'index.html'}
for d in ('js', 'img'):
    for f in sorted(os.listdir(os.path.join(root, d))):
        files[f'/{d}/{f}'] = f'{d}/{f}'
types = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml'}
out = {}
for path, rel in files.items():
    b = open(os.path.join(root, rel), 'rb').read()
    out[path] = {'t': types.get(os.path.splitext(rel)[1], 'application/octet-stream'), 'b': base64.b64encode(b).decode(), 'e': hashlib.sha1(b).hexdigest()[:16]}
open('src/site.js', 'w').write('export default ' + json.dumps(out) + ';\n')
print('packed', len(out), 'files')
PY
