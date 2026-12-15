"""Sinh seed.sql (dữ liệu phả đồ + tài khoản mật khẩu mặc định 123456) và danh sách tài khoản."""
import json, os, hashlib, datetime
here = os.path.dirname(os.path.abspath(__file__))
D = json.load(open(os.path.join(here, 'data.json')))
acc = json.load(open(os.path.join(here, 'accounts.json')))
ADMIN = 'dungpt'
q = lambda s: "'" + str(s).replace("'", "''") + "'"
now = datetime.datetime.utcnow().strftime('%Y-%m-%dT%H:%M:%SZ')
out = []
for pid, p in D['people'].items():
    d = {k: v for k, v in p.items() if k != 'id'}
    out.append(f"INSERT OR REPLACE INTO docs(col,id,data,at) VALUES('people',{q(pid)},{q(json.dumps(d, ensure_ascii=False))},{q(now)});")
out.append(f"INSERT OR REPLACE INTO docs(col,id,data,at) VALUES('meta','info',{q(json.dumps(D['meta'], ensure_ascii=False))},{q(now)});")
for pid, name, uid, g in acc:
    salt = os.urandom(16).hex()
    h = hashlib.pbkdf2_hmac('sha256', b'123456', bytes.fromhex(salt), 100000).hex()
    role = 'admin' if uid == ADMIN else 'member'
    out.append(f"INSERT OR IGNORE INTO users(uid,name,pid,salt,hash,must,fails,lock_until,last) VALUES({q(uid)},{q(name)},{q(pid)},{q(salt)},{q(h)},1,0,0,NULL);")
    out.append(f"INSERT OR IGNORE INTO docs(col,id,data,at) VALUES('roles',{q(uid)},{q(json.dumps({'role': role, 'at': now, 'by': ADMIN}))},{q(now)});")
    out.append(f"INSERT OR IGNORE INTO docs(col,id,data,at) VALUES('members',{q(uid)},{q(json.dumps({'name': name, 'pid': pid, 'at': now}, ensure_ascii=False))},{q(now)});")
open(os.path.join(here, 'seed.sql'), 'w').write('\n'.join(out) + '\n')
print(len(out), 'statements')
