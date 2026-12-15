/* Máy chủ gia phả trên Cloudflare: phục vụ trang tĩnh và API dữ liệu, đăng nhập bằng tên + mật khẩu */
import SITE from './site.js';
import Lunar from './lunar.mjs';
import { remindFor, vnToday } from './remind.js';
import { sendPush, pubFromJwk, okEndpoint } from './push.js';
const PUSH_SUB = 'https://giapha.dzungpt.id.vn';
const COLS = ['people', 'posts', 'funds', 'acts', 'tx', 'pledges', 'contacts', 'roles', 'members', 'config'];
const MEMBER_READ = ['funds', 'acts', 'tx', 'pledges', 'contacts', 'roles'];
const WRITE = {
  people: ['admin', 'bientap'], contacts: ['admin', 'bientap'],
  funds: ['admin', 'thuquy'], acts: ['admin', 'thuquy'], tx: ['admin', 'thuquy'],
  posts: ['admin', 'bientap', 'thuquy', 'member'], pledges: ['admin', 'bientap', 'thuquy', 'member'],
  roles: ['admin'], config: ['admin'], members: ['admin']
};
const ROLES = ['admin', 'thuquy', 'bientap', 'member', 'guest'];
const ITER = 100000, DAY = 86400;

const json = (o, s = 200, h = {}) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...h } });
const err = (s, code, message) => json({ code, message }, s);
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
const unhex = (s) => new Uint8Array(s.match(/../g).map((x) => parseInt(x, 16)));
const rand = (n) => hex(crypto.getRandomValues(new Uint8Array(n)));
const now = () => Math.floor(Date.now() / 1000);

async function hashPw(pw, saltHex) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: unhex(saltHex), iterations: ITER }, k, 256));
}
function same(a, b) { if (a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; }
const cookie = (req, n) => { const m = new RegExp('(?:^|;\\s*)' + n + '=([^;]+)').exec(req.headers.get('cookie') || ''); return m ? m[1] : ''; };
const setCookie = (v, age) => `gp_s=${v}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${age}`;

async function session(env, req) {
  const t = cookie(req, 'gp_s'); if (!t || !/^[0-9a-f]{64}$/.test(t)) return null;
  const r = await env.DB.prepare('SELECT u.uid,u.name,u.pid,u.must,s.exp FROM sessions s JOIN users u ON u.uid=s.uid WHERE s.token=?').bind(t).first();
  if (!r || r.exp < now()) return null;
  const ro = await env.DB.prepare("SELECT data FROM docs WHERE col='roles' AND id=?").bind(r.uid).first();
  const role = ro ? (JSON.parse(ro.data).role || 'member') : 'member';
  return { uid: r.uid, name: r.name, pid: r.pid, must: !!r.must, role: ROLES.includes(role) ? role : 'member', token: t };
}
/* người đăng nhập nhưng chưa đổi mật khẩu mặc định chỉ được xem như khách */
const active = (s) => s && !s.must && s.role !== 'guest';

async function readAll(env, s) {
  const out = Object.fromEntries(COLS.map((c) => [c, {}])); let meta = {};
  const rs = await env.DB.prepare('SELECT col,id,data FROM docs').all();
  for (const { col, id, data } of rs.results) {
    if (col === 'meta') { if (id === 'info') meta = JSON.parse(data); continue; }
    if (!COLS.includes(col)) continue;
    if (MEMBER_READ.includes(col) && !active(s)) continue;
    if (col === 'members' && !(active(s) && (s.role === 'admin' || id === s.uid))) continue;
    out[col][id] = { ...JSON.parse(data), id };
  }
  let mine = {}, users = {};
  if (active(s)) {
    const m = await env.DB.prepare('SELECT id,data FROM mine WHERE uid=?').bind(s.uid).all();
    for (const { id, data } of m.results) mine[id] = { ...JSON.parse(data), id };
    const q = s.role === 'admin' ? env.DB.prepare('SELECT uid,name,pid,must,last FROM users') : env.DB.prepare('SELECT uid,name,pid,must,last FROM users WHERE uid=?').bind(s.uid);
    for (const u of (await q.all()).results) users[u.uid] = { name: u.name, pid: u.pid, must: !!u.must, last: u.last };
  }
  return { data: out, meta, mine, users };
}

const me = (s) => s ? { uid: s.uid, name: s.name, pid: s.pid, role: s.role, must: s.must } : { uid: '' };
async function body(req) { try { return await req.json(); } catch { return {}; } }
const okId = (s) => typeof s === 'string' && /^[A-Za-z0-9_.:-]{1,80}$/.test(s);

async function api(req, env, url) {
  const p = url.pathname.slice(4), M = req.method;
  if (M !== 'GET' && M !== 'HEAD') {
    const o = req.headers.get('origin');
    if (o && new URL(o).host !== url.host) return err(403, 'forbidden', 'Sai nguồn gửi');
  }
  const s = await session(env, req);

  if (p === '/me') return json(me(s));
  if (p === '/data' && M === 'GET') return json({ me: me(s), ...(await readAll(env, s)) });

  if (p === '/login' && M === 'POST') {
    const b = await body(req), u = String(b.u || '').trim().toLowerCase(), pw = String(b.p || '');
    const row = await env.DB.prepare('SELECT * FROM users WHERE uid=?').bind(u).first();
    if (row && row.lock_until > now()) return err(429, 'locked', 'Nhập sai nhiều lần. Thử lại sau 15 phút.');
    if (!row || !same(await hashPw(pw, row.salt), row.hash)) {
      if (row) await env.DB.prepare('UPDATE users SET fails=fails+1, lock_until=CASE WHEN fails+1>=8 THEN ? ELSE 0 END WHERE uid=?').bind(now() + 900, u).run();
      return err(401, 'bad_login', 'Sai tên đăng nhập hoặc mật khẩu.');
    }
    const t = rand(32);
    await env.DB.batch([
      env.DB.prepare('INSERT INTO sessions(token,uid,exp) VALUES(?,?,?)').bind(t, u, now() + 30 * DAY),
      env.DB.prepare('UPDATE users SET fails=0,lock_until=0,last=? WHERE uid=?').bind(new Date().toISOString(), u),
      env.DB.prepare('DELETE FROM sessions WHERE exp<?').bind(now())
    ]);
    const s2 = await session(env, new Request(url, { headers: { cookie: 'gp_s=' + t } }));
    return json(me(s2), 200, { 'set-cookie': setCookie(t, 30 * DAY) });
  }
  if (p === '/logout' && M === 'POST') {
    if (s) await env.DB.prepare('DELETE FROM sessions WHERE token=?').bind(s.token).run();
    return json({ ok: true }, 200, { 'set-cookie': setCookie('', 0) });
  }
  if (p === '/password' && M === 'POST') {
    if (!s) return err(401, 'login', 'Cần đăng nhập');
    const b = await body(req), np = String(b.np || '');
    const row = await env.DB.prepare('SELECT * FROM users WHERE uid=?').bind(s.uid).first();
    if (!same(await hashPw(String(b.op || ''), row.salt), row.hash)) return err(400, 'bad_old', 'Mật khẩu hiện tại không đúng.');
    if (np.length < 6 || np === '123456' || np === String(b.op)) return err(400, 'weak', 'Mật khẩu mới cần ít nhất 6 ký tự, khác mật khẩu mặc định và mật khẩu cũ.');
    const salt = rand(16);
    await env.DB.batch([
      env.DB.prepare('UPDATE users SET salt=?,hash=?,must=0 WHERE uid=?').bind(salt, await hashPw(np, salt), s.uid),
      env.DB.prepare('DELETE FROM sessions WHERE uid=? AND token<>?').bind(s.uid, s.token)
    ]);
    return json({ ok: true });
  }

  if (!active(s)) return err(403, 'invalid_argument', 'Cần đăng nhập');

  if (p === '/doc' && (M === 'PUT' || M === 'DELETE')) {
    const b = M === 'PUT' ? await body(req) : { col: url.searchParams.get('col'), id: url.searchParams.get('id') };
    const { col, id } = b;
    if (!okId(id)) return err(400, 'bad_request', 'Mã không hợp lệ');
    if (col === 'meta') { if (s.role !== 'admin' || id !== 'info') return err(403, 'invalid_argument', 'Không có quyền'); }
    else if (!COLS.includes(col)) return err(400, 'bad_request', 'Mục không hợp lệ');
    else if (!(WRITE[col] || []).includes(s.role) && !(col === 'members' && id === s.uid)) return err(403, 'invalid_argument', 'Không có quyền');
    if (M === 'DELETE') await env.DB.prepare('DELETE FROM docs WHERE col=? AND id=?').bind(col, id).run();
    else {
      const d = { ...(b.data || {}) }; delete d.id;
      const txt = JSON.stringify(d); if (txt.length > 900000) return err(413, 'quota_exceeded', 'Dữ liệu quá lớn');
      await env.DB.prepare('INSERT INTO docs(col,id,data,at) VALUES(?,?,?,?) ON CONFLICT(col,id) DO UPDATE SET data=excluded.data,at=excluded.at').bind(col, id, txt, new Date().toISOString()).run();
    }
    return json({ ok: true });
  }
  if (p === '/mine' && (M === 'PUT' || M === 'DELETE')) {
    const b = M === 'PUT' ? await body(req) : { id: url.searchParams.get('id') };
    if (!okId(b.id)) return err(400, 'bad_request', 'Mã không hợp lệ');
    if (M === 'DELETE') await env.DB.prepare('DELETE FROM mine WHERE uid=? AND id=?').bind(s.uid, b.id).run();
    else { const d = { ...(b.data || {}) }; delete d.id; await env.DB.prepare('INSERT INTO mine(uid,id,data) VALUES(?,?,?) ON CONFLICT(uid,id) DO UPDATE SET data=excluded.data').bind(s.uid, b.id, JSON.stringify(d)).run(); }
    return json({ ok: true });
  }

  /* thông báo đẩy */
  if (p === '/push/key' && M === 'GET') return env.VAPID_JWK ? json({ key: pubFromJwk(JSON.parse(env.VAPID_JWK)) }) : err(503, 'unavailable', 'Chưa cấu hình thông báo');
  if (p === '/push/sub' && M === 'POST') {
    const b = await body(req), k = b.keys || {};
    if (!okEndpoint(b.endpoint) || typeof k.p256dh !== 'string' || typeof k.auth !== 'string' || k.p256dh.length > 200 || k.auth.length > 100) return err(400, 'bad_request', 'Đăng ký thông báo không hợp lệ');
    await env.DB.prepare('INSERT INTO push(endpoint,uid,p256dh,auth,at) VALUES(?,?,?,?,?) ON CONFLICT(endpoint) DO UPDATE SET uid=excluded.uid,p256dh=excluded.p256dh,auth=excluded.auth').bind(b.endpoint, s.uid, k.p256dh, k.auth, new Date().toISOString()).run();
    return json({ ok: true });
  }
  if (p === '/push/unsub' && M === 'POST') { const b = await body(req); await env.DB.prepare('DELETE FROM push WHERE endpoint=? AND uid=?').bind(String(b.endpoint || ''), s.uid).run(); return json({ ok: true }); }
  if (p === '/push/test' && M === 'POST') {
    const subs = (await env.DB.prepare('SELECT * FROM push WHERE uid=?').bind(s.uid).all()).results;
    const msg = (await remindPayload(env, s.uid, vnToday())) || { title: 'Gia phả họ Phạm Khang', body: 'Thông báo đã bật. Bạn sẽ được nhắc ngày giỗ và việc họ lúc 7 giờ sáng hôm trước và trong ngày.', url: '/#lich', tag: 'gp-test' };
    const n = await pushTo(env, subs, msg);
    return json({ ok: true, sent: n, total: subs.length });
  }

  /* quản lý tài khoản: chỉ trưởng họ */
  if (p.startsWith('/users')) {
    if (s.role !== 'admin') return err(403, 'invalid_argument', 'Không có quyền');
    const b = M === 'GET' ? {} : await body(req);
    if (p === '/users' && M === 'POST') {
      const u = String(b.uid || '').trim().toLowerCase();
      if (!/^[a-z0-9]{2,40}$/.test(u)) return err(400, 'bad_request', 'Tên đăng nhập chỉ gồm chữ thường không dấu và số.');
      if (await env.DB.prepare('SELECT 1 FROM users WHERE uid=?').bind(u).first()) return err(409, 'exists', 'Tên đăng nhập đã có.');
      const salt = rand(16), role = ROLES.includes(b.role) ? b.role : 'member', at = new Date().toISOString();
      await env.DB.batch([
        env.DB.prepare('INSERT INTO users(uid,name,pid,salt,hash,must,fails,lock_until,last) VALUES(?,?,?,?,?,1,0,0,NULL)').bind(u, String(b.name || u).slice(0, 80), String(b.pid || ''), salt, await hashPw('123456', salt)),
        env.DB.prepare("INSERT INTO docs(col,id,data,at) VALUES('roles',?,?,?) ON CONFLICT(col,id) DO UPDATE SET data=excluded.data").bind(u, JSON.stringify({ role, at, by: s.uid }), at),
        env.DB.prepare("INSERT INTO docs(col,id,data,at) VALUES('members',?,?,?) ON CONFLICT(col,id) DO UPDATE SET data=excluded.data").bind(u, JSON.stringify({ name: String(b.name || u).slice(0, 80), pid: String(b.pid || ''), at }), at)
      ]);
      return json({ ok: true, uid: u });
    }
    if (p === '/users/reset' && M === 'POST') {
      const salt = rand(16);
      const r = await env.DB.prepare('UPDATE users SET salt=?,hash=?,must=1,fails=0,lock_until=0 WHERE uid=?').bind(salt, await hashPw('123456', salt), String(b.uid || '')).run();
      await env.DB.prepare('DELETE FROM sessions WHERE uid=?').bind(String(b.uid || '')).run();
      return r.meta.changes ? json({ ok: true }) : err(404, 'not_found', 'Không có tài khoản này');
    }
    if (p === '/users/delete' && M === 'POST') {
      const u = String(b.uid || ''); if (u === s.uid) return err(400, 'bad_request', 'Không tự xóa tài khoản của mình.');
      await env.DB.batch([
        env.DB.prepare('DELETE FROM users WHERE uid=?').bind(u), env.DB.prepare('DELETE FROM sessions WHERE uid=?').bind(u), env.DB.prepare('DELETE FROM mine WHERE uid=?').bind(u),
        env.DB.prepare("DELETE FROM docs WHERE col IN ('roles','members') AND id=?").bind(u)
      ]);
      return json({ ok: true });
    }
  }
  return err(404, 'not_found', 'Không có');
}

/* ===== nhắc lịch hằng ngày qua thông báo đẩy ===== */
async function pushTo(env, subs, msg) {
  if (!env.VAPID_JWK) return 0;
  const jwk = JSON.parse(env.VAPID_JWK); let n = 0;
  for (const sub of subs) {
    try {
      const st = await sendPush(sub, msg, jwk, PUSH_SUB);
      if (st === 404 || st === 410) await env.DB.prepare('DELETE FROM push WHERE endpoint=?').bind(sub.endpoint).run();
      else if (st >= 200 && st < 300) n++;
    } catch {}
  }
  return n;
}
async function loadDocs(env) {
  const D = { people: {}, posts: {}, acts: {}, config: {}, members: {}, roles: {} };
  for (const { col, id, data } of (await env.DB.prepare("SELECT col,id,data FROM docs WHERE col IN ('people','posts','acts','config','members','roles')").all()).results) D[col][id] = { ...JSON.parse(data), id };
  return D;
}
async function remindPayload(env, uid, today, D) {
  D = D || await loadDocs(env);
  const mine = (await env.DB.prepare('SELECT id,data FROM mine WHERE uid=?').bind(uid).all()).results.map((r) => ({ ...JSON.parse(r.data), id: r.id }));
  const u = { uid, pid: (D.members[uid] || {}).pid || '', prefs: (mine.find((x) => x.id === 'prefs') || {}), mine };
  if (D.roles[uid] && D.roles[uid].role === 'guest') return null;
  return remindFor(Lunar, D, u, today);
}
const dayKey = (t) => t[0] + '-' + String(t[1]).padStart(2, '0') + '-' + String(t[2]).padStart(2, '0');
async function daily(env) {
  const today = vnToday(), day = dayKey(today), D = await loadDocs(env);
  const subs = (await env.DB.prepare('SELECT * FROM push').all()).results, by = {};
  for (const s of subs) (by[s.uid] = by[s.uid] || []).push(s);
  for (const uid of Object.keys(by)) {
    const done = await env.DB.prepare('SELECT 1 FROM pushlog WHERE uid=? AND day=?').bind(uid, day).first();
    if (done) continue;
    const msg = await remindPayload(env, uid, today, D);
    if (msg) await pushTo(env, by[uid], msg);
    await env.DB.prepare('INSERT OR IGNORE INTO pushlog(uid,day) VALUES(?,?)').bind(uid, day).run();
  }
  await env.DB.prepare('DELETE FROM pushlog WHERE day < ?').bind(dayKey(vnToday(Date.now() - 40 * 864e5))).run();
}

export default {
  async scheduled(ev, env, ctx) { ctx.waitUntil(daily(env)); },
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname.startsWith('/api/')) {
      try { return await api(req, env, url); } catch (e) { return err(500, 'server', 'Lỗi máy chủ'); }
    }
    const f = SITE[url.pathname === '/' ? '/index.html' : url.pathname];
    if (!f) return new Response('Không tìm thấy trang', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' } });
    const etag = '"' + f.e + '"';
    const h = { 'content-type': f.t, etag, 'cache-control': /html|manifest/.test(f.t) || url.pathname === '/sw.js' ? 'no-cache' : 'public, max-age=300', 'x-content-type-options': 'nosniff', 'referrer-policy': 'same-origin', 'x-frame-options': 'DENY' };
    if (req.headers.get('if-none-match') === etag) return new Response(null, { status: 304, headers: h });
    return new Response(req.method === 'HEAD' ? null : Uint8Array.from(atob(f.b), (c) => c.charCodeAt(0)), { headers: h });
  }
};
