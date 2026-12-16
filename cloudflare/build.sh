#!/bin/sh
# đóng gói trang tĩnh (index.html, js, img) vào src/site.js để Worker tự phục vụ
set -e
cd "$(dirname "$0")"
python3 - <<'PY'
import base64, json, os, hashlib
root = os.path.abspath('..')
files = {'/index.html': 'index.html', '/sw.js': 'sw.js', '/manifest.webmanifest': 'manifest.webmanifest', '/favicon.ico': 'icons/favicon-32.png'}
for d in ('js', 'img', 'icons', 'fonts', 'fonts/vn'):
    if not os.path.isdir(os.path.join(root, d)): continue  # phông thư pháp Việt không nằm trong kho mã công khai
    for f in sorted(os.listdir(os.path.join(root, d))):
        if os.path.isfile(os.path.join(root, d, f)): files[f'/{d}/{f}'] = f'{d}/{f}'
types = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8'}
src = {}
for path, rel in files.items():
    src[path] = open(os.path.join(root, rel), 'rb').read()
# đổi tên bộ nhớ đệm của app theo nội dung, để máy người dùng tự cập nhật bản mới
ver = hashlib.sha1(b''.join(v for k, v in sorted(src.items()) if k != '/sw.js')).hexdigest()[:10]
src['/sw.js'] = src['/sw.js'].replace(b"'gp-v1'", ("'gp-" + ver + "'").encode())
out = {}
for path, rel in files.items():
    b = src[path]
    out[path] = {'t': types.get(os.path.splitext(rel)[1], 'application/octet-stream'), 'b': base64.b64encode(b).decode(), 'e': hashlib.sha1(b).hexdigest()[:16]}
open('src/site.js', 'w').write('export default ' + json.dumps(out) + ';\n')
print('packed', len(out), 'files, version', ver)
# âm lịch dùng chung với trang, đóng thành module cho Worker
lu = open(os.path.join(root, 'js/lunar.js')).read()
assert lu.rstrip().endswith('})(window);')
open('src/lunar.mjs', 'w').write('const W = {};\n' + lu.rstrip()[:-len('(window);')] + '(W);\nexport default W.Lunar;\n')
PY
