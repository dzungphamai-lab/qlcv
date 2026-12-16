/* Máy chủ gia phả trên Cloudflare: phục vụ trang tĩnh và API dữ liệu, đăng nhập bằng tên + mật khẩu */
import SITE from './site.js';
import Lunar from './lunar.mjs';
import { remindFor, vnToday } from './remind.js';
import { sendPush, pubFromJwk, okEndpoint } from './push.js';
const PUSH_SUB = 'https://giapha.dzungpt.id.vn';
const COLS = ['people', 'posts', 'funds', 'acts', 'tx', 'pledges', 'contacts', 'roles', 'members', 'config', 'articles', 'comments', 'votes'];
const MEMBER_READ = ['funds', 'acts', 'tx', 'pledges', 'contacts', 'roles'];
const WRITE = {
  people: ['admin', 'bientap'], contacts: ['admin', 'bientap'],
  funds: ['admin', 'thuquy'], acts: ['admin', 'thuquy'], tx: ['admin', 'thuquy'],
  posts: ['admin', 'bientap', 'thuquy', 'member'], pledges: ['admin', 'bientap', 'thuquy', 'member'],
  roles: ['admin'], config: ['admin'], members: ['admin']
};
const ROLES = ['admin', 'thuquy', 'bientap', 'member', 'guest'];
const ITER = 100000, DAY = 86400;
/* quyền với bài viết: mặc định theo vai trò, trưởng họ đổi được trong bảng phân quyền (config/roles.perms) */
const DEFA = {
  seeArt: { thuquy: 1, bientap: 1, member: 1, guest: 1 },
  comment: { thuquy: 1, bientap: 1, member: 1, guest: 0 },
  article: { thuquy: 0, bientap: 1, member: 0, guest: 0 },
  pin: { thuquy: 0, bientap: 1, member: 0, guest: 0 }
};
/* ngày hôm nay theo giờ Việt Nam, dạng YYYY-MM-DD */
const vnDay = () => new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);
async function permTable(env) { const r = await env.DB.prepare("SELECT data FROM docs WHERE col='config' AND id='roles'").first(); try { return (r && JSON.parse(r.data).perms) || {}; } catch { return {}; } }
function can(s, PT, k) {
  const role = active(s) ? s.role : 'guest';
  if (role === 'admin') return true;
  if (role === 'guest' && k !== 'seeArt') return false;
  const o = PT[role] || {};
  return k in o ? !!o[k] : !!(DEFA[k] || {})[role];
}
/* ai xem được một bài: người viết, người có quyền viết bài, hoặc đúng đối tượng bài chọn khi đăng */
function seeArt(a, s, PT) {
  if (can(s, PT, 'article') || (active(s) && a.by === s.uid)) return true;
  if (a.st !== 'pub' || !can(s, PT, 'seeArt')) return false;
  const aud = a.aud || 'all';
  if (aud === 'all') return true;
  if (!active(s)) return false;
  return aud === 'member' || (Array.isArray(a.roles) && a.roles.includes(s.role));
}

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
  /* bài viết theo đối tượng; bình luận chỉ thành viên đã đăng nhập xem được, khách chỉ thấy số bình luận */
  const PT = await permTable(env), cms = out.comments; out.comments = {};
  for (const [id, a] of Object.entries(out.articles)) if (!seeArt(a, s, PT)) delete out.articles[id];
  for (const c of Object.values(cms)) {
    const a = (c.on === 'posts' ? out.posts : out.articles)[c.aid]; if (!a) continue;
    a.ncm = (a.ncm || 0) + 1;
    if (active(s)) out.comments[c.id] = c;
  }
  /* xin ý kiến: ai cũng thấy số phiếu; tên người chọn chỉ thành viên đã đăng nhập thấy */
  const vs = out.votes; out.votes = {};
  for (const v of Object.values(vs)) {
    const p = out.posts[v.pid]; if (!p) continue;
    p.nv = (p.nv || 0) + 1; p.vt = p.vt || {};
    for (const o of v.opts || []) p.vt[o] = (p.vt[o] || 0) + 1;
    if (active(s)) out.votes[v.id] = v;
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
const IMGT = 'CREATE TABLE IF NOT EXISTS imgs (id TEXT PRIMARY KEY, type TEXT NOT NULL, data TEXT NOT NULL, by TEXT, at TEXT)';
async function body(req) { try { return await req.json(); } catch { return {}; } }
const okId = (s) => typeof s === 'string' && /^[A-Za-z0-9_.:-]{1,80}$/.test(s);

async function api(req, env, url, ctx) {
  const p = url.pathname.slice(4), M = req.method;
  if (M !== 'GET' && M !== 'HEAD') {
    const o = req.headers.get('origin');
    if (o && new URL(o).host !== url.host) return err(403, 'forbidden', 'Sai nguồn gửi');
  }
  const s = await session(env, req);

  if (p === '/me') return json(me(s));
  /* ảnh trong bài viết: mã ngẫu nhiên, lưu lâu trong bộ nhớ đệm */
  if (p.startsWith('/img/') && M === 'GET') {
    const id = p.slice(5); if (!/^[0-9a-f]{24}$/.test(id)) return err(404, 'not_found', 'Không có');
    let r = null; try { r = await env.DB.prepare('SELECT type,data FROM imgs WHERE id=?').bind(id).first(); } catch {}
    if (!r) return err(404, 'not_found', 'Không có ảnh');
    return new Response(Uint8Array.from(atob(r.data), (c) => c.charCodeAt(0)), { headers: { 'content-type': r.type, 'cache-control': 'public, max-age=31536000, immutable', 'x-content-type-options': 'nosniff' } });
  }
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
    else if (!COLS.includes(col) || col === 'comments' || col === 'votes') return err(400, 'bad_request', 'Mục không hợp lệ');
    else if (col === 'articles') { if (!can(s, await permTable(env), 'article')) return err(403, 'invalid_argument', 'Không có quyền viết bài'); }
    else if (!(WRITE[col] || []).includes(s.role) && !(col === 'members' && id === s.uid)) return err(403, 'invalid_argument', 'Không có quyền');
    if (M === 'DELETE') {
      await env.DB.prepare('DELETE FROM docs WHERE col=? AND id=?').bind(col, id).run();
      if (col === 'articles' || col === 'posts') await env.DB.prepare("DELETE FROM docs WHERE col='comments' AND json_extract(data,'$.aid')=?").bind(id).run();
      if (col === 'posts') await env.DB.prepare("DELETE FROM docs WHERE col='votes' AND json_extract(data,'$.pid')=?").bind(id).run();
    }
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

  /* bình luận: máy chủ ghi người viết, giờ viết; gửi thông báo cho người viết bài và những người đã bình luận */
  if (p === '/cmt' && M === 'POST') {
    const b = await body(req), PT = await permTable(env), on = b.on === 'posts' ? 'posts' : 'articles';
    const ar = await env.DB.prepare("SELECT data FROM docs WHERE col=? AND id=?").bind(on, String(b.aid || '')).first();
    if (!ar) return err(404, 'not_found', on === 'posts' ? 'Tin không còn' : 'Bài viết không còn');
    const a = { ...JSON.parse(ar.data), id: String(b.aid) };
    if ((on === 'articles' && !seeArt(a, s, PT)) || !can(s, PT, 'comment')) return err(403, 'invalid_argument', 'Không có quyền bình luận');
    if (a.cmt === false) return err(403, 'invalid_argument', 'Mục này đã tắt bình luận');
    const text = String(b.text || '').trim().slice(0, 2000); if (!text) return err(400, 'bad_request', 'Chưa có nội dung');
    const at = new Date().toISOString(), re = okId(b.re) ? b.re : '';
    /* chống trùng: cùng người, cùng chỗ, cùng nội dung trong 2 phút chỉ ghi một lần (bấm gửi nhiều lần khi mạng chậm) */
    const dup = await env.DB.prepare("SELECT id FROM docs WHERE col='comments' AND json_extract(data,'$.aid')=? AND json_extract(data,'$.uid')=? AND json_extract(data,'$.text')=? AND at>?").bind(a.id, s.uid, text, new Date(Date.now() - 120e3).toISOString()).first();
    if (dup) return json({ ok: true, id: dup.id, dup: true });
    const h = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode([s.uid, on, a.id, re, text, Math.floor(Date.now() / 120e3)].join('|'))));
    const id = 'c' + [...h.slice(0, 8)].map((x) => x.toString(16).padStart(2, '0')).join('');
    const ins = await env.DB.prepare("INSERT OR IGNORE INTO docs(col,id,data,at) VALUES('comments',?,?,?)").bind(id, JSON.stringify({ aid: a.id, ...(on === 'posts' ? { on } : {}), uid: s.uid, name: s.name, pid: s.pid || '', text, re, at }), at).run();
    if (!ins.meta || !ins.meta.changes) return json({ ok: true, id, dup: true });
    const others = new Set([a.by]);
    for (const r of (await env.DB.prepare("SELECT data FROM docs WHERE col='comments' AND json_extract(data,'$.aid')=?").bind(a.id).all()).results) others.add(JSON.parse(r.data).uid);
    others.delete(s.uid);
    if (others.size && ctx) ctx.waitUntil(pushArt(env, a, [...others], { title: `${s.name} bình luận: ${a.title}`.slice(0, 120), body: text.slice(0, 160), url: (on === 'posts' ? '/#tin-' : '/#bai-') + a.id, tag: 'gp-c-' + a.id }, on));
    return json({ ok: true, id });
  }
  if (p === '/cmt' && M === 'DELETE') {
    const id = url.searchParams.get('id') || '', r = await env.DB.prepare("SELECT data FROM docs WHERE col='comments' AND id=?").bind(id).first();
    if (!r) return json({ ok: true });
    const c = JSON.parse(r.data), PT = await permTable(env);
    if (c.uid !== s.uid && !can(s, PT, c.on === 'posts' ? 'pin' : 'article')) return err(403, 'invalid_argument', 'Chỉ xóa được bình luận của mình');
    await env.DB.prepare("DELETE FROM docs WHERE col='comments' AND (id=? OR json_extract(data,'$.re')=?)").bind(id, id).run();
    return json({ ok: true });
  }
  if (p === '/img' && M === 'POST') {
    if (!can(s, await permTable(env), 'article')) return err(403, 'invalid_argument', 'Không có quyền');
    const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(String((await body(req)).data || ''));
    if (!m) return err(400, 'bad_request', 'Ảnh không hợp lệ');
    if (m[2].length > 1400000) return err(413, 'quota_exceeded', 'Ảnh quá lớn');
    const id = rand(12);
    await env.DB.prepare(IMGT).run();
    await env.DB.prepare('INSERT INTO imgs(id,type,data,by,at) VALUES(?,?,?,?,?)').bind(id, m[1], m[2], s.uid, new Date().toISOString()).run();
    return json({ ok: true, id });
  }
  /* xin ý kiến: mỗi người một phiếu, chọn lại thì thay phiếu cũ, bỏ chọn hết thì rút phiếu */
  if (p === '/vote' && M === 'POST') {
    const b = await body(req), PT = await permTable(env);
    const r = await env.DB.prepare("SELECT data FROM docs WHERE col='posts' AND id=?").bind(String(b.id || '')).first();
    if (!r) return err(404, 'not_found', 'Không còn mục xin ý kiến này');
    const q = JSON.parse(r.data), ids = (q.opts || []).map((o) => o.id);
    if (q.kind !== 'yk') return err(400, 'bad_request', 'Không phải mục xin ý kiến');
    if (!can(s, PT, 'comment')) return err(403, 'invalid_argument', 'Nhóm của bạn chưa được góp ý');
    if (q.closed || (q.until && q.until < vnDay())) return err(403, 'invalid_argument', 'Đã hết hạn góp ý');
    let opts = [...new Set((Array.isArray(b.opts) ? b.opts : []).map(String))].filter((o) => ids.includes(o));
    if (!q.multi) opts = opts.slice(0, 1);
    const vid = String(b.id) + '.' + s.uid;
    if (!opts.length) await env.DB.prepare("DELETE FROM docs WHERE col='votes' AND id=?").bind(vid).run();
    else await env.DB.prepare("INSERT INTO docs(col,id,data,at) VALUES('votes',?,?,?) ON CONFLICT(col,id) DO UPDATE SET data=excluded.data,at=excluded.at").bind(vid, JSON.stringify({ pid: String(b.id), uid: s.uid, name: s.name, opts, at: new Date().toISOString() }), new Date().toISOString()).run();
    return json({ ok: true });
  }
  /* gửi thông báo tin, xin ý kiến tới mọi thành viên (người được ghim, sửa tin của người khác) */
  if (p === '/post/push' && M === 'POST') {
    const b = await body(req), PT = await permTable(env);
    if (!can(s, PT, 'pin')) return err(403, 'invalid_argument', 'Không có quyền');
    const r = await env.DB.prepare("SELECT data FROM docs WHERE col='posts' AND id=?").bind(String(b.id || '')).first();
    if (!r) return err(404, 'not_found', 'Không có tin này');
    const q = { ...JSON.parse(r.data), id: String(b.id) };
    const subs = await artSubs(env, q, null, PT, s.uid, 'posts'), from = Math.max(0, +b.from || 0);
    const sent = await pushTo(env, subs.slice(from, from + 40), { title: (q.kind === 'yk' ? 'Xin ý kiến: ' : 'Thông báo: ') + String(q.title || '').slice(0, 100), body: String(q.body || q.place || '').replace(/\s+/g, ' ').slice(0, 160), url: '/#tin-' + q.id, tag: 'gp-p-' + q.id });
    if (from === 0) { q.pushed = new Date().toISOString(); const d = { ...q }; delete d.id; await env.DB.prepare("UPDATE docs SET data=? WHERE col='posts' AND id=?").bind(JSON.stringify(d), q.id).run(); }
    return json({ ok: true, sent, total: subs.length, next: from + 40 < subs.length ? from + 40 : null });
  }
  /* gửi thông báo bài viết tới người xem được bài; mỗi lần gửi tối đa 40 máy, trang gọi tiếp với from cho tới hết */
  if (p === '/art/push' && M === 'POST') {
    const b = await body(req), PT = await permTable(env);
    if (!can(s, PT, 'article')) return err(403, 'invalid_argument', 'Không có quyền');
    const ar = await env.DB.prepare("SELECT data FROM docs WHERE col='articles' AND id=?").bind(String(b.id || '')).first();
    if (!ar) return err(404, 'not_found', 'Không có bài viết');
    const a = { ...JSON.parse(ar.data), id: String(b.id) };
    if (a.st !== 'pub') return err(400, 'bad_request', 'Bài chưa đăng');
    const subs = await artSubs(env, a, null, PT, s.uid), from = Math.max(0, +b.from || 0);
    const plain = String(a.body || '').replace(/\[ảnh:[^\]]*\]/g, '').replace(/[#*_>-]+/g, ' ').replace(/\s+/g, ' ').trim();
    const sent = await pushTo(env, subs.slice(from, from + 40), { title: 'Bài viết mới: ' + a.title.slice(0, 100), body: plain.slice(0, 160), url: '/#bai-' + a.id, tag: 'gp-a-' + a.id });
    if (from === 0) { a.pushed = new Date().toISOString(); const d = { ...a }; delete d.id; await env.DB.prepare("UPDATE docs SET data=? WHERE col='articles' AND id=?").bind(JSON.stringify(d), a.id).run(); }
    return json({ ok: true, sent, total: subs.length, next: from + 40 < subs.length ? from + 40 : null });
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

/* máy nhận thông báo của những người xem được bài a (uids: chỉ trong nhóm này), trừ người gửi, bỏ ai tắt thông báo bài viết */
async function artSubs(env, a, uids, PT, skip, on) {
  const subs = (await env.DB.prepare('SELECT p.*,u.must FROM push p JOIN users u ON u.uid=p.uid').all()).results;
  const roles = {}, off = new Set();
  for (const r of (await env.DB.prepare("SELECT id,data FROM docs WHERE col='roles'").all()).results) roles[r.id] = JSON.parse(r.data).role || 'member';
  for (const r of (await env.DB.prepare("SELECT uid,data FROM mine WHERE id='prefs'").all()).results) { try { if (JSON.parse(r.data).art === false) off.add(r.uid); } catch {} }
  return subs.filter((x) => x.uid !== skip && !off.has(x.uid) && (!uids || uids.includes(x.uid)) &&
    (on === 'posts' ? active({ must: !!x.must, role: roles[x.uid] || 'member' }) : seeArt(a, { uid: x.uid, must: !!x.must, role: ROLES.includes(roles[x.uid]) ? roles[x.uid] : 'member' }, PT)));
}
async function pushArt(env, a, uids, msg, on) {
  const subs = await artSubs(env, a, uids, await permTable(env), null, on);
  return pushTo(env, subs.slice(0, 40), msg);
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
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    if (url.pathname.startsWith('/api/')) {
      try { return await api(req, env, url, ctx); } catch (e) { return err(500, 'server', 'Lỗi máy chủ'); }
    }
    const f = SITE[url.pathname === '/' ? '/index.html' : url.pathname];
    if (!f) return new Response('Không tìm thấy trang', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' } });
    const etag = '"' + f.e + '"';
    const h = { 'content-type': f.t, etag, 'cache-control': /html|manifest/.test(f.t) || url.pathname === '/sw.js' ? 'no-cache' : 'public, max-age=300', 'x-content-type-options': 'nosniff', 'referrer-policy': 'same-origin', 'x-frame-options': 'DENY' };
    if (req.headers.get('if-none-match') === etag) return new Response(null, { status: 304, headers: h });
    return new Response(req.method === 'HEAD' ? null : Uint8Array.from(atob(f.b), (c) => c.charCodeAt(0)), { headers: h });
  }
};
