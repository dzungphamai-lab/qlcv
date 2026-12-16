{
/* ================= helpers ================= */
const $ = (s) => document.getElementById(s);
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().trim();
const ascii = (s) => norm(s).replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').toUpperCase();
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const NF = new Intl.NumberFormat('vi-VN');
const money = (n) => NF.format(Math.round(+n || 0)) + ' đ';
const parseMoney = (s) => +String(s || '').replace(/[^\d]/g, '') || 0;
const pad = (n) => String(n).padStart(2, '0');
const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const pDate = (s) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; };
const dmy = (s) => { const d = pDate(s); return d ? `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}` : ''; };
const today0 = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const addD = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const lun = (d) => Lunar.toLunar(d.getDate(), d.getMonth() + 1, d.getFullYear());
const WD = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
const store = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };

const POSTK = [['tb', 'Thông báo'], ['hop', 'Họp họ'], ['le', 'Giỗ tổ, lễ tết'], ['hh', 'Hiếu hỷ'], ['kh', 'Khuyến học']];
/* ghim: biểu tượng đinh ghim thay cho chữ */
const PINSVG = (on) => `<svg viewBox="0 0 24 24" width="18" height="18" fill="${on ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 17v5M9 10.8a2 2 0 0 1-1.1 1.8l-1.8.9A2 2 0 0 0 5 15.2v.8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.8a2 2 0 0 0-1.1-1.8l-1.8-.9A2 2 0 0 1 15 10.8V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg>`;
const PIN = `<i class="pinI" role="img" aria-label="Đã ghim" title="Đã ghim">${PINSVG(1)}</i>`;
const PINB = `<i class="pinB" role="img" aria-label="Đã ghim" title="Đã ghim">${PINSVG(1)}</i>`; /* đinh ghim nổi trên góc ảnh bìa */
const pinBtn = (attr, id, on) => `<button class="b s ic${on ? ' pon' : ''}" type="button" ${attr}="${esc(id)}" aria-pressed="${!!on}" aria-label="Ghim lên đầu" title="${on ? 'Đang ghim, bấm để bỏ ghim' : 'Ghim lên đầu'}">${PINSVG(on)}</button>`;
const POSTK2 = [...POSTK, ['yk', 'Xin ý kiến']];
const FUNDK = [['khuyenhoc', 'Khuyến học'], ['huonghoa', 'Hương hỏa'], ['xaydung', 'Xây dựng, tu bổ'], ['hieuhy', 'Hiếu hỷ'], ['khac', 'Khác']];
const BANKS = [['970436', 'Vietcombank'], ['970415', 'VietinBank'], ['970418', 'BIDV'], ['970405', 'Agribank'], ['970407', 'Techcombank'], ['970422', 'MB Bank'], ['970416', 'ACB'], ['970432', 'VPBank'], ['970423', 'TPBank'], ['970403', 'Sacombank'], ['970441', 'VIB'], ['970443', 'SHB'], ['970437', 'HDBank'], ['970448', 'OCB'], ['970426', 'MSB'], ['970440', 'SeABank'], ['970449', 'LPBank'], ['970431', 'Eximbank'], ['970428', 'Nam A Bank'], ['970409', 'Bac A Bank']];
const SKINS = [['tuduong', 'Từ đường', ['#f3efe4', '#8f2316', '#d8261c']], ['sonmai', 'Sơn mài', ['#7c1d14', '#e9b93f', '#1d7563']], ['ngocbich', 'Ngọc bích', ['#0d5a4a', '#f6c453', '#b4441c']], ['muctau', 'Mực tàu', ['#1c1b1a', '#e0453a', '#f5f4f0']], ['sen', 'Sen hồng', ['#a3305c', '#ffd166', '#2e8b57']], ['lam', 'Lam men', ['#1d4fa0', '#ff8f7a', '#ffffff']]];
const lbl = (arr, k) => (arr.find((x) => x[0] === k) || [, ''])[1];
const VIEWS = ['home', 'cay', 'tin', 'bai', 'lich', 'quy', 'them', 'tk'];
const COLS = ['people', 'posts', 'funds', 'acts', 'tx', 'pledges', 'contacts', 'roles', 'members', 'config', 'articles', 'comments', 'votes'];
const ROLES = [['admin', 'Quản trị (trưởng họ)'], ['thuquy', 'Thủ quỹ'], ['bientap', 'Ban biên tập'], ['member', 'Thành viên'], ['guest', 'Khách']];
const PERMS = [['seeTree', 'Xem phả đồ'], ['seeNews', 'Xem bảng tin'], ['seeCal', 'Xem lịch'], ['seeFund', 'Xem quỹ họ, sổ thu chi'], ['seeContacts', 'Xem điện thoại, nơi ở'], ['seeLiving', 'Xem năm sinh người còn sống'], ['remind', 'Nhận nhắc lịch, ghi nhớ riêng'], ['editTree', 'Thêm, sửa phả đồ'], ['post', 'Đăng tin, xin ý kiến'], ['pin', 'Ghim, sửa tin của người khác'], ['seeArt', 'Xem bài viết'], ['comment', 'Bình luận, góp ý kiến'], ['article', 'Viết bài, sửa bài, gửi thông báo bài viết'], ['pledge', 'Báo đã đóng góp'], ['fund', 'Ghi sổ quỹ, tạo hoạt động'], ['users', 'Quản lý thành viên, cấu hình trang']];
const WRITE = ['remind', 'editTree', 'post', 'pin', 'pledge', 'fund', 'users', 'comment', 'article'];
const T = true, F = false;
const DEFP = {
  admin: Object.fromEntries(PERMS.map(([k]) => [k, T])),
  thuquy: { seeArt: T, comment: T, article: F, seeTree: T, seeNews: T, seeCal: T, seeFund: T, seeContacts: T, seeLiving: T, remind: T, editTree: F, post: T, pin: F, pledge: T, fund: T, users: F },
  bientap: { seeArt: T, comment: T, article: T, seeTree: T, seeNews: T, seeCal: T, seeFund: T, seeContacts: T, seeLiving: T, remind: T, editTree: T, post: T, pin: T, pledge: T, fund: F, users: F },
  member: { seeArt: T, comment: T, article: F, seeTree: T, seeNews: T, seeCal: T, seeFund: T, seeContacts: T, seeLiving: T, remind: T, editTree: F, post: T, pin: F, pledge: T, fund: F, users: F },
  guest: { seeArt: T, comment: F, article: F, seeTree: T, seeNews: T, seeCal: T, seeFund: T, seeContacts: F, seeLiving: F, remind: F, editTree: F, post: F, pin: F, pledge: F, fund: F, users: F }
};
const DEFREM = { alertDays: 3, upDays: 60, gio: T, ev: T, act: T, lead: '15' };
const DEFSITE = { allowReg: T, autoApprove: F, skin: '', layout: '', contactName: '', contactPhone: '', guestNote: '' };
const SUBS = [['gd', 'Giao diện, cỡ chữ'], ['xh', 'Tra cách xưng hô'], ['tke', 'Thống kê theo đời'], ['tv', 'Thành viên'], ['vt', 'Vai trò, phân quyền'], ['nl', 'Cấu hình nhắc lịch'], ['ch', 'Thông tin dòng họ, cấu hình trang']];
const ADMSUB = ['tv', 'vt', 'nl', 'ch'];

/* ================= state ================= */
const S = {
  d: Object.fromEntries(COLS.map((c) => [c, {}])), meta: {}, mine: {}, loaded: false,
  view: 'cay', sel: null, col: new Set(), q: '', hits: [], hi: -1, z: +store.get('gp-zv', 1) || 1, fs: +store.get('gp-fs', 1) || 1, md: store.get('gp-md', ''), focus: null,
  layout: store.get('gp-layout', ''), skin: store.get('gp-skin', ''), me: '', post: '', tkTab: 'in', sub: '', mf: 'pend', preview: '',
  who: { uid: '', owner: false, canW: false, canA: false, out: false }, role: 'guest', perm: {},
  can: { w: true, a: true }, uid: null, names: {}, pk: 'all', cal: null, calSel: ymd(today0()),
  alertOff: false, mode: 'local'
};
const P = () => S.d.people;
let api = null, mineApi = null, dl = null, userCap = null;

/* ================= storage ================= */
function localApi() {
  const K = 'giapha-v2';
  let d = store.get(K, null);
  if (!d) { const v1 = store.get('giapha-v1', null); d = { people: (v1 && v1.P) || {}, meta: (v1 && v1.meta) || {} }; }
  for (const c of COLS) S.d[c] = d[c] || {};
  S.meta = d.meta || {}; S.loaded = true;
  const save = () => store.set(K, { ...S.d, meta: S.meta });
  return {
    async put(c, o) { S.d[c] = { ...S.d[c], [o.id]: o }; save(); render(); },
    async del(c, id) { const x = { ...S.d[c] }; delete x[id]; S.d[c] = x; save(); render(); },
    async meta(m) { S.meta = m; save(); render(); }
  };
}
function localMine() {
  S.mine = store.get('gp-mine', {});
  return {
    async put(o) { S.mine = { ...S.mine, [o.id]: o }; store.set('gp-mine', S.mine); render(); },
    async del(id) { const x = { ...S.mine }; delete x[id]; S.mine = x; store.set('gp-mine', S.mine); render(); }
  };
}
function cloudApi(db) {
  let got = 0;
  const t = setTimeout(() => { if (!S.loaded) { $('mode').textContent = 'Chưa tải được dữ liệu. Kiểm tra kết nối mạng.'; toast('Chưa tải được dữ liệu, kiểm tra kết nối mạng'); } }, 10000);
  for (const c of COLS) {
    db.collection(c).onSnapshot((s) => {
      const o = {};
      for (const x of s.docs) { const v = x.data(); if (v) o[x.id] = { ...v, id: x.id }; }
      S.d[c] = o;
      if (c === 'people' && !s.metadata.fromCache) { S.loaded = true; clearTimeout(t); }
      got++; render();
    }, (e) => { clearTimeout(t); if (c === 'people') { S.loaded = true; $('mode').textContent = 'Lỗi tải dữ liệu: ' + (e && e.message || e); render(); } });
  }
  db.doc('meta/info').onSnapshot((s) => { S.meta = s.exists ? { ...s.data() } : {}; render(); }, () => {});
  return {
    put: (c, o) => db.collection(c).doc(o.id).set(o),
    del: (c, id) => db.collection(c).doc(id).delete(),
    meta: (m) => db.doc('meta/info').set(m)
  };
}
function cloudMine(db, id) {
  const col = db.collection('data/users/' + id);
  col.onSnapshot((s) => { const o = {}; for (const x of s.docs) { const v = x.data(); if (v) o[x.id] = { ...v, id: x.id }; } S.mine = o; render(); }, () => {});
  return { put: (o) => col.doc(o.id).set(o), del: (id2) => col.doc(id2).delete() };
}
/* ===== máy chủ riêng của dòng họ (Cloudflare): đăng nhập bằng tên + mật khẩu ===== */
async function srvFetch(path, opt = {}) {
  const r = await fetch('/api' + path, { credentials: 'same-origin', ...opt, headers: { 'content-type': 'application/json' } });
  let j = {}; try { j = await r.json(); } catch {}
  if (!r.ok) throw { code: j.code || 'server', message: j.message || 'Lỗi máy chủ (' + r.status + ')' };
  return j;
}
function srvWho(m) {
  m = m || {}; S.srvMe = m;
  const u = m.uid && !m.must ? m.uid : '';
  S.who = { uid: u, owner: !!u && m.role === 'admin', canW: !!u, canA: !!u, out: false }; S.uid = u;
  store.set('gp-login', u);
}
async function srvLoad() {
  try {
    const j = await srvFetch('/data');
    for (const c of COLS) S.d[c] = (j.data && j.data[c]) || {};
    S.meta = j.meta || {}; S.mine = j.mine || {}; S.srvUsers = j.users || {};
    for (const [u, x] of Object.entries(S.srvUsers)) S.names[u] = x.name || u;
    srvWho(j.me); S.loaded = true; render();
  } catch (e) { if (!S.loaded) { S.loaded = true; $('mode').textContent = 'Chưa tải được dữ liệu: ' + (e.message || 'lỗi mạng') + '. Trang sẽ tự thử lại.'; render(); } }
}
/* có máy chủ dòng họ không: 'srv' có, 'static' là trang tĩnh (chạy thử), 'down' là lỗi mạng.
   Lỗi mạng lúc mở app (4G chưa kịp kết nối) thì thử lại, và vẫn dùng máy chủ, không rơi sang chế độ lưu trên máy */
async function srvProbe() {
  if (!/^https?:$/.test(location.protocol)) return 'static';
  for (let i = 0; i < 3; i++) {
    try { const r = await fetch('/api/me', { credentials: 'same-origin', cache: 'no-store' }); return r.ok && /json/.test(r.headers.get('content-type') || '') ? 'srv' : 'static'; }
    catch { await new Promise((ok) => setTimeout(ok, 700 * (i + 1))); }
  }
  return 'down';
}
/* bản mới của trang: tải lại khi người dùng không đang gõ hay mở bảng, nếu không thì chờ lúc rời trang */
function swSetup() {
  if (!('serviceWorker' in navigator)) return;
  navigator.serviceWorker.register('/sw.js').then((reg) => addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); })).catch(() => {});
  let had = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!had) { had = true; return; }
    const a = document.activeElement, busy = document.querySelector('dialog[open]') || (a && /TEXTAREA|INPUT/.test(a.tagName) && a.value);
    if (!busy) location.reload();
    else addEventListener('visibilitychange', () => { if (document.hidden) location.reload(); }, { once: true });
  });
}
function srvApi() {
  const w = async (p, o) => { await srvFetch(p, o); await srvLoad(); };
  setInterval(() => { if (!document.hidden) srvLoad(); }, 30000);
  addEventListener('visibilitychange', () => { if (!document.hidden) srvLoad(); });
  return {
    put: (c, o) => w('/doc', { method: 'PUT', body: JSON.stringify({ col: c, id: o.id, data: o }) }),
    del: (c, id) => w(`/doc?col=${encodeURIComponent(c)}&id=${encodeURIComponent(id)}`, { method: 'DELETE' }),
    meta: (m) => w('/doc', { method: 'PUT', body: JSON.stringify({ col: 'meta', id: 'info', data: m }) })
  };
}
function srvMine() {
  const w = async (p, o) => { await srvFetch(p, o); await srvLoad(); };
  return { put: (o) => w('/mine', { method: 'PUT', body: JSON.stringify({ id: o.id, data: o }) }), del: (id) => w('/mine?id=' + encodeURIComponent(id), { method: 'DELETE' }) };
}
const srvUname = (name) => { const w = norm(name).replace(/[^a-z ]/g, '').split(/\s+/).filter(Boolean); return w.length ? w[w.length - 1] + w.slice(0, -1).map((x) => x[0]).join('') : ''; };
const pwForm = (first) => `<form class="frm" id="pwF"><h3 style="grid-column:1/-1;font-size:20px">${first ? 'Đổi mật khẩu lần đầu' : 'Đổi mật khẩu'}</h3>
  ${first ? '<p style="grid-column:1/-1;margin:0">Bạn đang dùng mật khẩu mặc định. Hãy đặt mật khẩu mới (ít nhất 6 ký tự) trước khi dùng các chức năng của thành viên.</p>' : ''}
  <label class="w">Mật khẩu hiện tại<input id="pw-o" type="password" autocomplete="current-password" required></label>
  <label>Mật khẩu mới<input id="pw-n" type="password" minlength="6" autocomplete="new-password" required></label>
  <label>Nhập lại mật khẩu mới<input id="pw-n2" type="password" minlength="6" autocomplete="new-password" required></label>
  <div class="row" style="grid-column:1/-1;justify-content:flex-end">${first ? '<button class="b" type="button" id="srvOut">Đăng xuất</button>' : ''}<button class="b p" type="submit">Lưu mật khẩu mới</button></div></form>`;
/* ===== cài ứng dụng lên máy (PWA) ===== */
let instEvt = null;
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const inApp = () => /zalo|fban|fbav|instagram|line\/|micromessenger/i.test(navigator.userAgent);
const canInstall = () => S.mode === 'srv' && !standalone();
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); instEvt = e; render(); });
addEventListener('appinstalled', () => { instEvt = null; toast('Đã cài ứng dụng gia phả'); render(); });
async function install() {
  if (instEvt) { instEvt.prompt(); const r = await instEvt.userChoice.catch(() => null); if (r && r.outcome === 'accepted') instEvt = null; render(); return; }
  const share = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M8 7l4-4 4 4M6 11H5v10h14V11h-1"/></svg>';
  let body;
  if (inApp()) body = `<p>Bạn đang mở trang trong ứng dụng khác (Zalo, Facebook...). Hãy mở bằng trình duyệt trước:</p><ol><li>Bấm nút <b>⋯</b> hoặc <b>⋮</b> ở góc trên.</li><li>Chọn <b>Mở bằng trình duyệt</b> (${isIOS() ? 'Safari' : 'Chrome'}).</li><li>Trong trình duyệt, bấm lại nút <b>Cài ứng dụng</b>.</li></ol>`;
  else if (isIOS()) body = `<p>Trên iPhone, iPad cài bằng Safari:</p><ol><li>Bấm nút <b>Chia sẻ</b> ${share} ở thanh dưới (hoặc trên) của Safari.</li><li>Kéo xuống, chọn <b>Thêm vào MH chính</b>.</li><li>Bấm <b>Thêm</b>. Biểu tượng gia phả sẽ nằm trên màn hình chính.</li></ol>`;
  else body = `<ol><li>Mở trang bằng <b>Chrome</b> (hoặc Edge, Cốc Cốc).</li><li>Bấm nút <b>⋮</b> ở góc trên bên phải.</li><li>Chọn <b>Cài đặt ứng dụng</b> hoặc <b>Thêm vào màn hình chính</b>, rồi bấm <b>Cài đặt</b>.</li></ol>`;
  sheet(`<div class="ios"><h3 style="font-size:22px">Cài gia phả lên máy</h3>${body}</div>`);
}
/* thông báo đẩy nhắc ngày giỗ (chỉ khi chạy trên máy chủ riêng) */
S.push = '';
const pushOk = () => S.mode === 'srv' && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
async function pushRefresh() {
  let st = 'unsupported';
  if (pushOk()) {
    try { const reg = await navigator.serviceWorker.ready; const sub = await reg.pushManager.getSubscription(); st = sub ? 'on' : Notification.permission === 'denied' ? 'denied' : 'off'; } catch { st = 'off'; }
  } else if (S.mode === 'srv' && isIOS() && !standalone()) st = 'ios';
  if (st !== S.push) { S.push = st; render(); }
}
function pushBox() {
  if (S.mode !== 'srv') return '';
  if (!S.push) pushRefresh();
  const st = S.push, msg = {
    on: '<p style="margin:0"><b>Đang bật.</b> Điện thoại sẽ báo lúc 7 giờ sáng hôm trước và trong ngày có giỗ hoặc việc họ, theo lựa chọn nhắc lịch ở trên.</p><div class="row" style="margin-top:10px"><button class="b" type="button" data-push="test">Gửi thử</button><button class="b d" type="button" data-push="off">Tắt thông báo</button></div>',
    off: '<p style="margin:0">Nhận thông báo trên máy này lúc 7 giờ sáng hôm trước và trong ngày có giỗ hoặc việc họ, kể cả khi không mở trang.</p><div class="row" style="margin-top:10px"><button class="b p" type="button" data-push="on">Bật thông báo</button></div>',
    denied: '<p style="margin:0">Bạn đã chặn thông báo của trang này. Mở cài đặt của trình duyệt (biểu tượng ổ khóa cạnh địa chỉ trang) và cho phép thông báo, rồi tải lại trang.</p>',
    ios: '<p style="margin:0">Trên iPhone, iPad (iOS 16.4 trở lên), cần cài gia phả lên màn hình chính, rồi mở từ biểu tượng đó để bật thông báo.</p><div class="row" style="margin-top:10px"><button class="b p" type="button" data-inst="1">Hướng dẫn cài</button></div>',
    unsupported: '<p style="margin:0">Trình duyệt này chưa hỗ trợ thông báo. Hãy dùng Chrome trên Android, hoặc cài app trên iPhone.</p>'
  }[st] || '<p class="mute" style="margin:0">Đang kiểm tra…</p>';
  return `<div class="h2"><h2>Thông báo trên điện thoại</h2></div><div class="card" id="pushC">${msg}</div>`;
}
async function pushSet(on) {
  try {
    const reg = await navigator.serviceWorker.ready;
    if (on) {
      const perm = await Notification.requestPermission();
      if (perm !== 'granted') { await pushRefresh(); return toast('Chưa được phép gửi thông báo'); }
      const { key } = await srvFetch('/push/key');
      const raw = Uint8Array.from(atob(key.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((key.length + 3) % 4)), (c) => c.charCodeAt(0));
      const sub = (await reg.pushManager.getSubscription()) || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: raw });
      await srvFetch('/push/sub', { method: 'POST', body: JSON.stringify(sub.toJSON()) });
      toast('Đã bật thông báo');
    } else {
      const sub = await reg.pushManager.getSubscription();
      if (sub) { await srvFetch('/push/unsub', { method: 'POST', body: JSON.stringify({ endpoint: sub.endpoint }) }).catch(() => {}); await sub.unsubscribe(); }
      toast('Đã tắt thông báo');
    }
  } catch (e) { toast('Không bật được thông báo: ' + (e.message || e)); }
  await pushRefresh();
}
document.addEventListener('click', (e) => {
  const x = e.target.closest('[data-push]'); if (!x) return;
  const k = x.dataset.push;
  if (k === 'test') srvFetch('/push/test', { method: 'POST' }).then((r) => toast(r.sent ? 'Đã gửi thử, kiểm tra thông báo trên máy' : 'Chưa gửi được, thử tắt rồi bật lại thông báo')).catch((er) => toast(er.message));
  else pushSet(k === 'on');
});
function drawInstall() {
  const ok = canInstall();
  $('inst').hidden = !ok || store.get('gp-inst-x', 0) > Date.now();
  $('instC').hidden = !ok;
}
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-inst]')) { install(); return; }
  if (e.target.id === 'instX') { store.set('gp-inst-x', Date.now() + 30 * 864e5); drawInstall(); }
});
async function act(fn, okMsg) {
  try { await fn(); if (okMsg) toast(okMsg); return true; }
  catch (e) {
    const c = e && e.code;
    toast(c === 'invalid_argument' ? 'Bạn chưa có quyền ghi mục này. Nhờ người quản lý gia phả cấp quyền.' : c === 'quota_exceeded' ? 'Kho dữ liệu đã đầy.' : 'Không lưu được: ' + (e && e.message || 'lỗi mạng'));
    return false;
  }
}

/* ================= dòng họ ================= */
const fam = () => (S.meta && S.meta.family) || 'Phạm Khang';
const br = () => (S.meta && S.meta.branch != null && S.meta.branch !== '' ? S.meta.branch : 'Chi II - Ngành 2');

/* ================= roles & permissions ================= */
const cfg = (id) => (S.d.config[id] || {});
const remCfg = () => ({ ...DEFREM, ...cfg('remind') });
const siteCfg = () => ({ ...DEFSITE, ...cfg('site') });
const myMember = () => S.who.uid ? S.d.members[S.who.uid] : null;
function approved() {
  if (!S.who.uid || S.who.out) return false;
  if (S.who.owner) return true;
  const r = S.d.roles[S.who.uid] && S.d.roles[S.who.uid].role;
  if (r) return r !== 'guest' && ROLES.some((x) => x[0] === r);
  return !!(myMember() && siteCfg().autoApprove && S.who.canW);
}
const logged = () => approved() && store.get('gp-login', '') === S.who.uid;
function baseRole() {
  if (!S.in) return 'guest';
  if (S.who.owner) return 'admin';
  const r = S.who.uid && S.d.roles[S.who.uid] && S.d.roles[S.who.uid].role;
  if (ROLES.some((x) => x[0] === r)) return r;
  return myMember() && siteCfg().autoApprove && S.who.canW ? 'member' : 'guest';
}
function computePerms() {
  S.in = logged();
  const real = baseRole();
  const role = S.preview && real === 'admin' ? S.preview : real;
  const over = (cfg('roles').perms || {})[role] || {};
  const p = {};
  for (const [k] of PERMS) {
    let v = role === 'admin' ? T : (k in over ? !!over[k] : DEFP[role][k]);
    if (role === 'guest' && (WRITE.includes(k) || k === 'seeContacts' || k === 'seeFund')) v = F;
    if (WRITE.includes(k) && k !== 'remind' && !S.who.canW) v = F;
    if ((k === 'fund' || k === 'users') && !S.who.canA) v = F;
    if (k === 'remind' && S.who.out) v = F;
    p[k] = v;
  }
  S.role = role; S.realRole = real; S.perm = p;
  S.can = { w: p.editTree, a: p.fund, post: p.post, pin: p.pin, pledge: p.pledge, remind: p.remind, users: p.users, art: p.article, cmt: p.comment };
  const mm = myMember();
  S.me = S.in && mm && mm.pid && P()[mm.pid] ? mm.pid : '';
}
const roleName = (r) => lbl(ROLES, r) || 'Khách';

/* ================= people model ================= */
const byOrder = (a, b) => (+a.order || 99) - (+b.order || 99) || String(a.born || '').localeCompare(String(b.born || '')) || a.name.localeCompare(b.name, 'vi');
const kids = (id) => Object.values(P()).filter((p) => p.parent === id && !p.spouseOf).sort(byOrder);
const spouses = (id) => Object.values(P()).filter((p) => p.spouseOf === id).sort(byOrder);
const roots = () => Object.values(P()).filter((p) => !p.spouseOf && (!p.parent || !P()[p.parent])).sort((a, b) => String(a.born || '').localeCompare(String(b.born || '')));
function gen(p) { let g = 1, c = p && p.spouseOf ? P()[p.spouseOf] : p, n = 0; while (c && c.parent && P()[c.parent] && n++ < 300) { g++; c = P()[c.parent]; } return g; }
const desc = (id) => kids(id).reduce((n, k) => n + 1 + desc(k.id), 0);
const years = (p) => p.dead ? `${p.born || '?'} – ${p.died || '?'}` : (p.born && S.perm.seeLiving ? 'Sinh ' + p.born : '');
const ini = (n) => { const w = String(n || '').trim().split(/\s+/); return esc((w[w.length - 1] || '?')[0].toUpperCase()); };
const ct = (p) => ({ phone: p.phone || '', place: p.place || '', ...(S.d.contacts[p.id] || {}) });
const photoOk = (s) => typeof s === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(s);
const av = (p) => photoOk(p.photo) ? `<img alt="" src="${p.photo}">` : ini(p.name);
function chain(id) { const r = []; let c = P()[id], n = 0; while (c && n++ < 300) { r.push(c.id); c = P()[c.parent]; } return r; }
function parseGio(s) { const m = /(\d{1,2})\D+(\d{1,2})/.exec(s || ''); if (!m) return null; const d = +m[1], mo = +m[2]; return d >= 1 && d <= 30 && mo >= 1 && mo <= 12 ? { d, m: mo } : null; }

/* xưng hô: B gọi A là gì */
function older(x, y) {
  const X = P()[x], Y = P()[y]; if (!X || !Y) return false;
  if (X.parent && X.parent === Y.parent && X.order && Y.order && +X.order !== +Y.order) return +X.order < +Y.order;
  const bx = parseInt(X.born), by = parseInt(Y.born);
  if (bx && by && bx !== by) return bx < by;
  if (X.order && Y.order) return +X.order < +Y.order;
  return false;
}
const SPM = { 'ông nội': 'bà nội', 'bà nội': 'ông nội', 'ông ngoại': 'bà ngoại', 'bà ngoại': 'ông ngoại', 'cha': 'mẹ', 'mẹ': 'cha', 'bác': 'bác', 'chú': 'thím', 'cô': 'chú (dượng)', 'cậu': 'mợ', 'dì': 'chú (dượng)', 'anh': 'chị dâu', 'chị': 'anh rể', 'em trai': 'em dâu', 'em gái': 'em rể', 'con trai': 'con dâu', 'con gái': 'con rể', 'cụ ông': 'cụ bà', 'cụ bà': 'cụ ông', 'anh họ': 'chị dâu họ', 'chị họ': 'anh rể họ', 'em họ': 'em dâu/rể họ' };
function kin(a, b, depth = 0) {
  const A = P()[a], B = P()[b]; if (!A || !B || depth > 2) return '';
  if (a === b) return 'chính mình';
  if (A.spouseOf === b || B.spouseOf === a) return A.gender === 'f' ? 'vợ' : 'chồng';
  if (B.spouseOf) { const t = kin(a, B.spouseOf, depth + 1); return t ? t + ' (theo ' + (B.gender === 'f' ? 'chồng' : 'vợ') + ')' : ''; }
  if (A.spouseOf) {
    const t = kin(A.spouseOf, b, depth + 1); if (!t) return '';
    if (t === 'bác') return A.gender === 'f' ? 'bác gái' : 'bác trai';
    return SPM[t] || (A.gender === 'f' ? 'vợ của ' : 'chồng của ') + t;
  }
  const ca = chain(a), cb = chain(b), l = ca.find((x) => cb.includes(x));
  if (!l) return '';
  const da = ca.indexOf(l), db = cb.indexOf(l), m = A.gender !== 'f';
  const fem = (id) => P()[id] && P()[id].gender === 'f';
  if (da === 0) {
    if (db === 1) return m ? 'cha' : 'mẹ';
    if (db === 2) return (m ? 'ông' : 'bà') + (fem(cb[1]) ? ' ngoại' : ' nội');
    if (db === 3) return m ? 'cụ ông' : 'cụ bà';
    if (db === 4) return m ? 'kỵ ông' : 'kỵ bà';
    return 'tổ tiên ' + db + ' đời';
  }
  if (db === 0) {
    if (da === 1) return m ? 'con trai' : 'con gái';
    if (da === 2) return 'cháu' + (fem(ca[1]) ? ' ngoại' : ' nội');
    return ['', '', '', 'chắt', 'chút', 'chít'][da] || 'hậu duệ đời thứ ' + da;
  }
  if (da === 1 && db === 1) return older(a, b) ? (m ? 'anh' : 'chị') : (m ? 'em trai' : 'em gái');
  if (da === 1 && db === 2) { const o = older(a, cb[1]); return fem(cb[1]) ? (o ? 'bác' : (m ? 'cậu' : 'dì')) : (o ? 'bác' : (m ? 'chú' : 'cô')); }
  if (da === 1 && db === 3) return m ? (older(a, cb[2]) ? 'ông bác' : 'ông chú') : 'bà cô';
  if (da === 1) return m ? 'cụ ông' : 'cụ bà';
  if (db === 1) return da === 2 ? 'cháu' : da === 3 ? 'chắt' : 'hậu duệ';
  const senior = older(ca[da - 1], cb[db - 1]);
  if (da === db) return senior ? (m ? 'anh họ' : 'chị họ') : 'em họ';
  if (da > db) return da - db === 1 ? 'cháu họ' : da - db === 2 ? 'chắt họ' : 'hậu duệ trong họ';
  const g = db - da;
  if (g === 1) return senior ? 'bác họ' : (m ? 'chú họ' : 'cô họ');
  if (g === 2) return m ? 'ông họ' : 'bà họ';
  return m ? 'cụ ông (họ)' : 'cụ bà (họ)';
}

/* ================= calendar engine ================= */
function occ(from, days) {
  const out = [], people = Object.values(P());
  const gio = people.filter((p) => p.dead && parseGio(p.gio)).map((p) => ({ p, g: parseGio(p.gio) }));
  const posts = Object.values(S.d.posts).filter((p) => p.date);
  const acts = S.perm.seeFund ? Object.values(S.d.acts).filter((a) => a.status !== 'closed') : [];
  const mine = S.in ? Object.values(S.mine).filter((r) => r.kind !== 'prefs' && r.date && !r.done) : [];
  for (let i = 0; i < days; i++) {
    const d = addD(from, i), k = ymd(d), L = lun(d), mmdd = k.slice(5);
    const Ln = L.d >= 29 ? lun(addD(d, 1)) : null, lastDay = Ln && Ln.d === 1;
    const lm = (gd, gm) => !L.leap && L.m === gm && (L.d === gd || (gd === 30 && L.d === 29 && lastDay));
    for (const { p, g } of gio) if (lm(g.d, g.m)) out.push({ k, d, kind: 'gio', title: 'Giỗ ' + p.name, sub: `Ngày ${g.d}/${g.m} âm lịch` + (p.died ? ` · mất năm ${p.died}` : ''), pid: p.id });
    for (const p of posts) if (p.date === k) out.push({ k, d, kind: 'ev', title: p.title, sub: [lbl(POSTK, p.kind), p.place].filter(Boolean).join(' · '), post: p.id });
    for (const a of acts) {
      if (a.start === k) out.push({ k, d, kind: 'ev', title: a.name, sub: 'Hoạt động của họ' + (a.place ? ' · ' + a.place : ''), act: a.id });
      if (a.end && a.end === k && a.end !== a.start) out.push({ k, d, kind: 'ev', title: 'Hạn đóng góp: ' + a.name, sub: 'Hoạt động của họ', act: a.id });
    }
    for (const r of mine) {
      const hit = r.rep === 'y' ? r.date.slice(5) === mmdd && r.date <= k
        : r.rep === 'yl' ? lm(r.ld, r.lm) && r.date <= k
        : r.rep === 'ml' ? !L.leap && (L.d === r.ld || (r.ld === 30 && L.d === 29 && lastDay)) && r.date <= k
        : r.date === k;
      if (hit) out.push({ k, d, kind: 'mine', title: r.title, sub: repLbl(r), rem: r.id });
    }
  }
  return out;
}
const prefs = () => ({ gio: 'all', ev: T, act: T, ...(S.in && S.mine.prefs || {}) });
function directSet() { const s2 = new Set(); if (!S.me || !P()[S.me]) return s2; for (const id of chain(S.me)) { s2.add(id); spouses(id).forEach((x) => s2.add(x.id)); } return s2; }
function remindOcc(from, days) {
  const rc = remCfg(), pf = prefs(), ds = pf.gio === 'direct' ? directSet() : null;
  return occ(from, days).filter((o) => o.kind === 'mine' || (o.kind === 'gio' ? rc.gio && pf.gio !== 'off' && (!ds || ds.has(o.pid)) : o.act ? rc.act && pf.act : rc.ev && pf.ev));
}
const repLbl = (r) => ({ none: 'Ghi nhớ của tôi', y: 'Hằng năm theo dương lịch', yl: `Hằng năm ngày ${r.ld}/${r.lm} âm lịch`, ml: `Hằng tháng ngày ${r.ld} âm lịch` }[r.rep || 'none']);
function rel(d) {
  const n = Math.round((d - today0()) / 864e5);
  return n === 0 ? 'Hôm nay' : n === 1 ? 'Ngày mai' : n === 2 ? 'Ngày kia' : n > 0 ? `Còn ${n} ngày` : `${-n} ngày trước`;
}

/* ================= rendering ================= */
let raf = 0;
function render() { if (!raf) raf = requestAnimationFrame(() => { raf = 0; draw(); }); }
function draw() {
  computePerms();
  const site = siteCfg();
  document.documentElement.dataset.skin = curSkin();
  if (S.in && !S.fsSynced && (S.mine.prefs)) { S.fsSynced = 1; const pf = prefs(); if (pf.fs && pf.fs !== S.fs) { S.fs = pf.fs; store.set('gp-fs', S.fs); applyFs(); } if (pf.md != null && pf.md !== S.md) { S.md = pf.md; store.set('gp-md', S.md); applyMd(); } }
  if (!S.layout) S.layout = site.layout || (innerWidth <= 600 ? 'h' : 'v');
  const seeMap = { cay: 'seeTree', bai: 'seeArt', lich: 'seeCal', quy: 'seeFund' };
  const no = (v) => v === 'tin' ? !(S.perm.seeNews || S.perm.seeArt) : !!(seeMap[v] && !S.perm[seeMap[v]]);
  if (no(S.view)) S.view = 'home';
  for (const a of document.querySelectorAll('#tabs a')) a.hidden = no(a.dataset.v);
  drawAcct(); drawInstall();
  const m = S.meta || {};
  $('ttl').innerHTML = esc(fam()) + (br() ? `<span class="tb"> - ${esc(br())}</span>` : '');
  $('sub').innerHTML = (br() ? `<span class="sb">${esc(br())}</span>` : '') + `<span class="so">${esc(m.origin || 'Gia phả dòng họ')}</span>`;
  document.title = 'Gia phả họ ' + fam() + (br() ? ' - ' + br() : '');
  const t = today0(), L = lun(t);
  $('today').innerHTML = `<b>${L.d}/${L.m} âm lịch</b><span>Năm ${esc(Lunar.canChi(L.y))} · ${WD[t.getDay()]} ${dmy(ymd(t))}</span>`;
  for (const a of document.querySelectorAll('#tabs a')) a.classList.toggle('on', a.dataset.v === S.view || (S.view === 'bai' && a.dataset.v === 'tin') || (S.view === 'quy' && a.dataset.v === 'them'));
  for (const v of VIEWS) $('v-' + v).hidden = v !== S.view;
  for (const e of document.querySelectorAll('.adm')) e.hidden = !S.can.a;
  $('addPost').hidden = !S.can.post || !S.perm.seeNews; $('addArt').hidden = !S.can.art; $('addRoot').hidden = !S.can.w; $('addRoot2').hidden = !S.can.w;
  const soon = S.perm.remind ? remindOcc(t, remCfg().alertDays + 1) : [];
  $('badge').hidden = !soon.length; $('badge').textContent = soon.length;
  const al = $('al');
  al.hidden = S.alertOff || !soon.length || S.view === 'home';
  if (!al.hidden) al.innerHTML = `<div><b>Sắp tới:</b> ${soon.slice(0, 3).map((o) => `${esc(o.title)} (${rel(o.d).toLowerCase()})`).join(' · ')}${soon.length > 3 ? ` và ${soon.length - 3} việc khác` : ''}</div><a class="b s" href="#lich">Xem lịch</a><button class="b s" type="button" id="alx" aria-label="Ẩn nhắc">✕</button>`;
  ({ tk: drawAcctPage, home: drawHome, cay: drawTree, tin: drawNews, bai: drawArts, lich: drawCal, quy: drawFund, them: drawMore })[S.view]();
}

/* ---------- home ---------- */
const curSkin = () => (S.in && prefs().skin) || S.skin || siteCfg().skin || 'tuduong';
const MON = ['Giêng', 'Hai', 'Ba', 'Tư', 'Năm', 'Sáu', 'Bảy', 'Tám', 'Chín', 'Mười', 'Một', 'Chạp'];
const WDF = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
function drawHome() {
  const m = S.meta || {}, t = today0(), L = lun(t), st = stats();
  $('plq').textContent = 'Họ ' + fam(); $('plqS').textContent = br() ? 'Từ đường · ' + br() : 'Từ đường';
  const who = S.in ? myName() : '';
  $('cap').innerHTML = (who ? `<b class="hi">Kính chào ${esc(who)}${S.me && P()[S.me] ? ` · đời thứ ${gen(P()[S.me])}` : ''}</b><br>` : '') + (m.origin ? `<b>Quê quán:</b> ${esc(m.origin)}` : 'Nơi con cháu cùng xem phả đồ, nhớ ngày giỗ và theo dõi việc họ.');
  const up = S.perm.remind ? remindOcc(t, 30) : [], nx = up[0];
  $('hRem').parentElement.hidden = !S.perm.remind; $('hNews').parentElement.hidden = !S.perm.seeNews; $('hFund').parentElement.hidden = !S.perm.seeFund;
  for (const a of document.querySelectorAll('.tiles a')) { const h = a.getAttribute('href'); a.hidden = (h === '#lich' && !S.perm.remind) || (h === '#quy' && !S.perm.seeFund) || (h === '#cay' && !S.perm.seeTree); }
  $('hcal').innerHTML = `<div class="top"><span>Tháng ${t.getMonth() + 1} · ${t.getFullYear()}</span><span>Hôm nay</span></div>
  <div class="mid"><div class="day">${t.getDate()}</div><div class="wd2">${WDF[t.getDay()]}</div>
  <div class="lu"><div>Ngày<b>${L.d}</b></div><div>Tháng<b>${MON[L.m - 1]}${L.leap ? ' nhuận' : ''}</b></div><div>Năm<b>${esc(Lunar.canChi(L.y))}</b></div></div></div>
  <div class="hd2">${(() => { const x = dinfo(t); return `Ngày ${esc(x.day)} · <b>${x.hoang ? 'Hoàng đạo' : 'Hắc đạo'}</b> · ${x.verdict.replace('Ngày ', '')}<br><span class="mute">Giờ tốt: ${x.hours.map((h) => esc(h.chi)).join(', ')}</span>${x.nen.length ? `<br><span class="mute">Nên: ${x.nen.slice(0, 3).map(esc).join(', ')}</span>` : ''}<br><span class="mute">Kiêng: ${x.kieng.slice(0, 3).map(esc).join(', ')}</span>`; })()}</div>
  <div class="nx">${!S.perm.remind ? (S.who.out ? 'Đăng nhập để xem gia phả.' : S.in ? 'Bạn đã tắt nhắc lịch.' : '<a href="#tk">Đăng nhập</a> để nhận nhắc ngày giỗ và việc họ của riêng bạn.') : nx ? `Sắp tới: <b>${esc(nx.title)}</b> · ${rel(nx.d).toLowerCase()}${nx.kind === 'gio' ? ` (${esc(nx.sub.split(' · ')[0].toLowerCase())})` : ''}` : 'Không có ngày giỗ hay việc họ nào trong 30 ngày tới.'}</div>
  <div class="st3"><div><b>${st.n}</b><span>thành viên</span></div><div><b>${st.g}</b><span>đời</span></div><div><b>${st.alive}</b><span>còn sống</span></div></div>`;
  $('hRem').innerHTML = up.length ? up.slice(0, 6).map((o) => `<a href="#lich"><span class="w">${o.k === ymd(t) ? 'Hôm nay' : `${pad(o.d.getDate())}/${pad(o.d.getMonth() + 1)}`}</span><span class="t">${esc(o.title)}<small>${esc(o.kind === 'mine' ? 'Ghi nhớ của bạn' : o.sub)}</small></span></a>`).join('') : '<div class="mute">Chưa có việc gì trong 30 ngày tới.</div>';
  const ps = Object.values(S.d.posts).sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || String(b.at).localeCompare(String(a.at))).slice(0, 5);
  homeArts();
  $('hNews').innerHTML = (ps.length ? ps.map((p) => `<a href="#tin-${esc(p.id)}"><span class="w">${esc(p.date ? dmy(p.date).slice(0, 5) : 'Tin')}</span><span class="t">${p.pinned ? PIN : ''}${esc(p.title)}<small>${esc([p.date ? '' : '', p.place].filter(Boolean).join(' · ') || lbl(POSTK, p.kind))}</small></span></a>`).join('') : '<div class="mute">Chưa có thông báo nào.</div>');
  const acts = Object.values(S.d.acts).filter((a) => a.status !== 'closed');
  const fs = fundSum();
  $('hFund').innerHTML = (acts.length ? acts.slice(0, 3).map((a) => { const s = actSum(a.id), pc = a.target ? Math.min(100, Math.round(s.v / a.target * 100)) : 0; return `<a href="#quy" data-act="${esc(a.id)}"><span class="t">${esc(a.name)}<small>${money(s.v)}${a.target ? ' / ' + money(a.target) : ''}${a.end ? ' · hạn ' + esc(dmy(a.end)) : ''}</small>${a.target ? `<span class="bar" style="display:block;margin-top:4px;height:8px"><i style="width:${pc}%"></i></span>` : ''}</span></a>`; }).join('') : '<div class="mute">Hiện không có đợt đóng góp nào.</div>') +
    `<div><span class="t">Tổng số dư các quỹ<small>Thu ${money(fs.i)} · chi ${money(fs.o)}</small></span><b>${money(fs.b)}</b></div>`;
  $('gh').hidden = !m.intro; $('ghp').textContent = m.intro || '';
}

/* ---------- tree ---------- */
const HG = '<i class="hg" title="Đã khuất" role="img" aria-label="đã khuất"></i>';
const gioTxt = (p) => p.dead && parseGio(p.gio) ? `Giỗ ${parseGio(p.gio).d}/${parseGio(p.gio).m} âm lịch` : '';
function card(p, sp) {
  const cls = ['nd', p.gender === 'f' ? 'f' : '', p.dead ? 'x' : '', S.sel === p.id ? 'on' : '', S.hits.includes(p.id) ? 'hit' : '', S.me === p.id ? 'me' : ''].join(' ');
  const sub = gioTxt(p);
  return `<button type="button" class="${cls}" data-id="${esc(p.id)}" data-g="${gen(p)}" id="n-${esc(p.id)}"><span class="av">${av(p)}${p.dead ? '<i class="hgb" title="Đã khuất" role="img" aria-label="đã khuất"></i>' : ''}</span><span><b>${esc(p.name)}</b>${sub ? `<span>${esc(sub)}</span>` : ''}</span></button>`;
}
function node(p) {
  const sp = spouses(p.id), ks = kids(p.id), c = S.col.has(p.id);
  return `<li><div class="cp">${card(p)}${sp.map((s) => '<i class="lk"></i>' + card(s, 1)).join('')}</div>` +
    (ks.length ? `<button type="button" class="tg" data-t="${esc(p.id)}" aria-label="${c ? 'Mở' : 'Thu gọn'} nhánh">${c ? '+' + desc(p.id) : '−'}</button>` : '') +
    (ks.length && !c ? `<ul>${ks.map(node).join('')}</ul>` : '') + '</li>';
}
function pkItem(p) {
  const sp = spouses(p.id), ks = kids(p.id), c = S.col.has(p.id), par = P()[p.parent];
  const ord = p.order ? (p.order == 1 ? 'con trưởng' : 'con thứ ' + p.order) : 'con';
  const bits = [par ? `${ord} của ${par.name}` : 'thủy tổ', gioTxt(p).toLowerCase(), p.burial ? 'táng tại ' + p.burial : ''].filter(Boolean).join(', ');
  const spl = sp.length ? `${p.gender === 'f' ? 'Chồng' : 'Vợ'}: ${sp.map((s) => s.name + (gioTxt(s) ? ` (${gioTxt(s).toLowerCase()})` : '')).join('; ')}.` : '';
  const kl = ks.length ? `Sinh ${ks.length} người con: ${ks.map((k) => k.name).join(', ')}.` : '';
  return `<div class="it"><div class="hd"><span class="gn">Đời ${gen(p)}</span><div style="flex:1"><button type="button" class="nm${S.hits.includes(p.id) ? ' hit' : ''}" data-id="${esc(p.id)}" id="n-${esc(p.id)}">${esc(p.name)}${p.alias ? ' · ' + esc(p.alias) : ''}${p.dead ? HG : ''}</button><p>${esc(bits)}</p>${spl || kl ? `<p>${esc(spl + ' ' + kl)}</p>` : ''}</div>${ks.length ? `<button type="button" class="tg" data-t="${esc(p.id)}">${c ? '+' + desc(p.id) : '−'}</button>` : ''}</div>${ks.length && !c ? ks.map(pkItem).join('') : ''}</div>`;
}
function drawTree() {
  for (const b of document.querySelectorAll('#lay button')) b.classList.toggle('on', b.dataset.l === S.layout);
  const all = Object.values(P());
  let rs = roots();
  const f = S.focus && P()[S.focus];
  if (f) rs = [f];
  const cr = $('crumb');
  cr.hidden = !f;
  if (f) { const ch = chain(f.id).reverse(); cr.innerHTML = `<button type="button" data-f="">Toàn bộ cây</button> › ` + ch.map((id) => `<button type="button" data-f="${esc(id)}">${esc(P()[id].name)}</button>`).join(' › '); }
  $('empty').hidden = !(S.loaded && !all.length);
  const tr = $('tree'), L = S.layout;
  tr.className = 'tree ' + (L === 'h' ? 'h' : L === 'v' ? 'v' : L === 't' ? 't' : '');
  $('dlPoster').hidden = L !== 't';
  if (!rs.length) tr.innerHTML = S.loaded ? '' : '<p class="mute" style="text-align:center">Đang tải gia phả…</p>';
  else if (L === 't' && !window.PosterArt) { tr.innerHTML = '<p class="mute" style="text-align:center">Đang tải tranh phả đồ…</p>'; loadArt(); }
  else if (L === 't') { tr.innerHTML = window.Poster ? Poster.svg({ roots: rs, kids, spouses, meta: { ...(S.meta || {}), family: fam(), branch: br() }, sel: S.sel, hits: S.hits, today: new Date().toLocaleDateString('vi-VN'), cfg: pcfg() }) : ''; if (window.Poster) Poster.fitWhenReady(tr, pcfg().font); }
  else if (L === 'pk') tr.innerHTML = `<div class="pk">${rs.map(pkItem).join('')}</div>`;
  else if (L === 'g') {
    const set = new Set(); const walk = (p) => { set.add(p.id); kids(p.id).forEach(walk); }; rs.forEach(walk);
    const by = {}; for (const id of set) { const p = P()[id], g = gen(p); (by[g] = by[g] || []).push(p); }
    tr.innerHTML = Object.keys(by).sort((a, b) => a - b).map((g) => `<div class="gen"><h3>Đời ${g}<small>${by[g].length} người</small></h3><div class="ws">${by[g].sort((a, b) => chain(a.id).reverse().join().localeCompare(chain(b.id).reverse().join()) || byOrder(a, b)).map((p) => `<div class="cp">${card(p)}${spouses(p.id).map((s) => '<i class="lk"></i>' + card(s, 1)).join('')}</div>`).join('')}</div></div>`).join('');
  } else tr.innerHTML = `<ul>${rs.map(node).join('')}</ul>`;
  tr.style.zoom = S.z * S.fs;
  $('zr').textContent = Math.round(S.z * 100) + '%';
  $('hits').textContent = S.q ? (S.hits.length ? `${S.hi >= 0 ? S.hi + 1 + '/' : ''}${S.hits.length} kết quả` : 'Không thấy') : '';
  panel();
  equalize();
  if (rs.length && !S.centered && L === 't' && $('vp').clientHeight) { S.centered = true; requestAnimationFrame(fitZoom); }
  if (rs.length && !S.centered && (L === 'v' || L === 'h')) centerRoot();
}
/* họa tiết tranh phả đồ (khá nặng) chỉ tải khi mở kiểu xem Tranh */
let artP = null;
function loadArt() {
  artP = artP || new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = 'js/poster-art.js'; sc.onload = ok; sc.onerror = no; document.head.append(sc); })
    .then(() => { S.centered = false; render(); }, () => { window.PosterArt = {}; S.centered = false; render(); });
  return artP;
}
/* đưa cặp thủy tổ vào giữa khung nhìn, để mở phả đồ không gặp vùng trống */
function centerRoot() {
  const v = $('vp'), li = $('tree').querySelector('li'); if (!li || !v.clientHeight) return;
  const ns = [...li.firstElementChild.querySelectorAll('.nd')]; if (!ns.length) return;
  let l = Infinity, r = -Infinity, t = Infinity, b = -Infinity;
  for (const n of ns) { const c = n.getBoundingClientRect(); l = Math.min(l, c.left); r = Math.max(r, c.right); t = Math.min(t, c.top); b = Math.max(b, c.bottom); }
  const o = v.getBoundingClientRect();
  if (S.layout === 'v') { v.scrollLeft += (l + r) / 2 - o.left - v.clientWidth / 2; v.scrollTop = 0; }
  else { v.scrollLeft = 0; v.scrollTop += (t + b) / 2 - o.top - v.clientHeight / 3; }
  S.centered = true;
}
/* các khung tên cùng đời (cùng hàng) cao bằng nhau */
function equalize() {
  const tr = $('tree'); if (!tr.getClientRects().length || (!/\b(v|h)\b/.test(tr.className) && S.layout !== 'g')) return;
  const ns = [...tr.querySelectorAll('.nd[data-g]')], by = {}, z = S.z * S.fs || 1;
  for (const n of ns) { n.style.height = ''; (by[n.dataset.g] = by[n.dataset.g] || []).push(n); }
  for (const g in by) { const h = Math.max(...by[g].map((n) => n.getBoundingClientRect().height)) / z; for (const n of by[g]) n.style.height = h + 'px'; }
}
if (document.fonts && document.fonts.ready) document.fonts.ready.then(equalize);
function panel() {
  const pn = $('pn'), p = P()[S.sel];
  if (!p) { pn.hidden = true; return; }
  pn.hidden = false;
  const par = P()[p.parent], sp = P()[p.spouseOf], w = P()[p.with];
  const ks = p.spouseOf ? kids(p.spouseOf).filter((k) => k.with === p.id) : kids(p.id), ss = spouses(p.id);
  const lk = (q) => `<a data-go="${esc(q.id)}">${esc(q.name)}</a>`;
  const rows = [
    ['Đời', esc(p.spouseOf ? `dâu/rể đời ${gen(p)}` : 'thứ ' + gen(p))], ['Giới tính', p.gender === 'f' ? 'Nữ' : 'Nam'],
    ['Năm sinh', p.dead || S.perm.seeLiving ? esc(p.born) : ''], ['Năm mất', p.dead ? esc(p.died || 'Không rõ') : ''], ['Ngày giỗ', p.dead && p.gio ? esc(p.gio) + ' âm lịch' : ''],
    ['An táng', esc(p.burial)], ['Con thứ', esc(p.order)], ['Nghề nghiệp', esc(p.job)], ['Nơi ở', S.perm.seeContacts ? esc(ct(p).place) : ''], ['Điện thoại', S.perm.seeContacts ? esc(ct(p).phone) : ''],
    ['Cha/mẹ', par ? lk(par) + (w ? ' và ' + lk(w) : '') : ''], [p.gender === 'f' ? 'Chồng' : 'Vợ', sp ? lk(sp) : ss.map(lk).join(', ')], ['Con', ks.map(lk).join(', ')]
  ].filter((r) => r[1]);
  const me = P()[S.me], k1 = me && me.id !== p.id ? kin(p.id, me.id) : '', k2 = me && me.id !== p.id ? kin(me.id, p.id) : '';
  pn.innerHTML = `<div class="top">${photoOk(p.photo) ? `<img class="ph" alt="" src="${p.photo}">` : `<div class="ph ini">${ini(p.name)}</div>`}<div style="flex:1"><h2>${esc(p.name)}${p.dead ? HG : ''}</h2><div class="mute">${esc([p.alias ? 'Tên khác: ' + p.alias : '', p.dead ? 'Đã khuất' : ''].filter(Boolean).join(' · '))}</div></div><button class="b" type="button" data-a="close" aria-label="Đóng">✕</button></div>
  ${k1 ? `<div class="kin">Bạn gọi người này là <b>${esc(k1)}</b>${k2 ? `; người này gọi bạn là <b>${esc(k2)}</b>` : ''}.</div>` : ''}
  <dl>${rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>
  ${p.note ? `<p class="note">${esc(p.note)}</p>` : ''}
  <div class="row">${S.can.w ? `<button class="b" type="button" data-a="edit">Sửa</button>${p.spouseOf ? '' : `<button class="b p" type="button" data-a="child">Thêm con</button><button class="b" type="button" data-a="spouse">Thêm ${p.gender === 'f' ? 'chồng' : 'vợ'}</button>`}` : ''}
  ${p.spouseOf ? '' : `<button class="b" type="button" data-a="focus">${S.focus === p.id ? 'Bỏ xem nhánh' : 'Xem nhánh này'}</button>`}
  ${S.can.w ? '<button class="b d" type="button" data-a="del">Xóa</button>' : ''}</div>`;
}

/* ---------- news ---------- */
function stats() {
  const all = Object.values(P());
  return { n: all.length, g: all.reduce((x, p) => Math.max(x, gen(p)), 0), alive: all.filter((p) => !p.dead).length, blood: all.filter((p) => !p.spouseOf).length };
}
async function names(ids) {
  ids = [...new Set(ids.filter((i) => i && !(i in S.names)))];
  if (!ids.length || !userCap || !userCap.profiles) return;
  ids.forEach((i) => (S.names[i] = ''));
  try { const ps = await userCap.profiles(ids); for (const i of ids) S.names[i] = (ps[i] && ps[i].name) || ''; render(); } catch {}
}
function actCard(a) {
  const sum = actSum(a.id), pct = a.target ? Math.min(100, Math.round(sum.v / a.target * 100)) : 0;
  return `<div class="card act" style="border-color:var(--ac)"><div class="row" style="justify-content:space-between"><span class="tag">${esc(lbl(FUNDK, a.kind) || 'Hoạt động')}</span><span class="mute" style="font-size:14px">${esc([dmy(a.start), a.end ? 'hạn ' + dmy(a.end) : ''].filter(Boolean).join(' · '))}</span></div>
  <h3>${esc(a.name)}</h3>${a.place ? `<div class="mute">${esc(a.place)}</div>` : ''}
  <div><b style="font-size:22px">${money(sum.v)}</b> <span class="mute">${a.target ? 'trên ' + money(a.target) : ''} · ${sum.n} lượt đóng góp</span></div>
  ${a.target ? `<div class="bar"><i style="width:${pct}%"></i></div>` : ''}
  <div class="row"><button class="b p s" type="button" data-act="${esc(a.id)}">Xem và đóng góp</button>${a.quota ? `<span class="mute" style="font-size:14px">Mức đề xuất ${money(a.quota)}/suất</span>` : ''}</div></div>`;
}
/* ---------- bảng tin: tin, xin ý kiến, bài viết chung một luồng; mỗi tin có trang riêng để bình luận ---------- */
const bare = (o) => { const x = { ...o }; delete x.ncm; delete x.nv; delete x.vt; return x; };
const ykOpen = (p) => !p.closed && !(p.until && p.until < ymd(today0()));
const myVote = (p) => ((S.d.votes || {})[p.id + '.' + S.uid] || {}).opts || [];
function tally(p) {
  if (S.mode === 'srv') return { vt: p.vt || {}, nv: p.nv || 0 };
  const vt = {}; let nv = 0;
  for (const v of Object.values(S.d.votes || {})) if (v.pid === p.id) { nv++; for (const o of v.opts || []) vt[o] = (vt[o] || 0) + 1; }
  return { vt, nv };
}
function pollHtml(p, full) {
  const { vt, nv } = tally(p), mine = myVote(p), open = ykOpen(p), can = S.in && S.perm.comment && open;
  const who = full && S.in ? (o) => Object.values(S.d.votes || {}).filter((v) => v.pid === p.id && (v.opts || []).includes(o)).map((v) => v.name) : () => [];
  const max = Math.max(1, nv);
  return `<div class="poll${p.multi ? ' m' : ''}">${(p.opts || []).map((o) => { const n = vt[o.id] || 0, w = who(o.id);
    return `<button type="button" class="po${mine.includes(o.id) ? ' on' : ''}" data-vote="${esc(p.id)}" data-o="${esc(o.id)}"${can ? '' : ' disabled'} aria-pressed="${mine.includes(o.id)}"><span class="pb" style="width:${Math.round(n / max * 100)}%"></span><span class="pt"><i class="ck"></i>${esc(o.t)}</span><b>${n}</b></button>${w.length ? `<small class="pv">${esc(w.join(', '))}</small>` : ''}`; }).join('')}
  <div class="pm">${[nv ? nv + ' người đã góp ý' : 'Chưa có ai góp ý', p.multi ? 'chọn được nhiều ý' : 'chọn một ý', !open ? 'đã kết thúc' : p.until ? 'hạn đến ' + dmy(p.until) : ''].filter(Boolean).join(' · ')}${!S.in && open ? ' · <a href="#tk">Đăng nhập</a> để góp ý' : S.in && open && !S.perm.comment ? ' · nhóm của bạn chưa được góp ý' : can ? (mine.length ? ' · bấm lại để đổi ý' : ' · bấm để chọn') : ''}</div></div>`;
}
function postCard(p, full) {
  const mineP = S.uid && p.by === S.uid, d = pDate(p.date), fut = d && d >= today0(), yk = p.kind === 'yk', n = nCmt(p), t = full ? esc(p.title) : `<a href="#tin-${esc(p.id)}">${esc(p.title)}</a>`;
  const tg = `<div class="ptg"><button type="button" class="tag k-${esc(p.kind || 'tb')}" data-pk="${esc(p.kind || 'tb')}" title="Xem các tin loại này">${esc(lbl(POSTK2, p.kind) || 'Tin')}</button></div>`;
  return `<article class="card post${p.pinned ? ' pin' : ''}">${p.pinned ? PINB : ''}
    ${d ? `<div class="ev"><div class="dt"><b>${d.getDate()}</b><span>Th ${d.getMonth() + 1}</span></div><div><h3>${t}</h3>${tg}<div class="mute" style="font-size:14px">${esc([WD[d.getDay()] + ' ' + dmy(p.date), (() => { const l = lun(d); return `${l.d}/${l.m} âm lịch`; })(), p.place].filter(Boolean).join(' · '))}</div></div></div>` : `<h3>${t}</h3>${tg}`}
    ${p.body ? `<p class="body">${esc(full || p.body.length < 400 ? p.body : cut(p.body, 380))}</p>` : ''}
    ${yk ? pollHtml(p, full) : ''}
    <div class="meta"><span>${esc(S.names[p.by] || 'Thành viên')}</span><span>${esc(p.at ? dmy(p.at.slice(0, 10)) : '')}</span></div>
    <div class="row">${fut && S.can.remind ? `<button class="b s" type="button" data-remind="${esc(p.id)}">Nhắc tôi</button>` : ''}${S.can.pin ? `${pinBtn('data-pin', p.id, p.pinned)}` : ''}${S.can.pin || (mineP && S.can.post) ? `${yk ? `<button class="b s" type="button" data-ykc="${esc(p.id)}">${p.closed ? 'Mở lại' : 'Kết thúc'}</button>` : ''}<button class="b s" type="button" data-pe="${esc(p.id)}">Sửa</button><button class="b s d" type="button" data-pd="${esc(p.id)}">Xóa</button>` : ''}${full && S.can.pin && S.mode === 'srv' ? `<button class="b s" type="button" data-pp="${esc(p.id)}">${p.pushed ? 'Gửi lại thông báo' : 'Gửi thông báo'}</button>` : ''}${!full && p.cmt !== false ? `<a class="b s cl" href="#tin-${esc(p.id)}">${n ? `Bình luận (${n})` : 'Bình luận'}</a>` : ''}</div></article>`;
}
function drawPost() {
  const p = S.d.posts[S.post], box = $('tinD');
  const old = $('cm-t'), keep = old ? { v: old.value, f: document.activeElement === old, s: old.selectionStart } : null;
  if (!p || !S.perm.seeNews) { box.innerHTML = '<a class="back" href="#tin">‹ Bảng tin</a><p class="lock" style="display:block">Tin này không còn, hoặc bạn chưa có quyền xem.</p>'; return; }
  names([p.by]);
  box.innerHTML = `<a class="back" href="#tin">‹ Bảng tin</a><div class="rdp">${postCard(p, 1)}</div>${p.cmt === false ? '' : cmtSec(p, 'posts')}`;
  const t = $('cm-t');
  if (t && keep) { t.value = keep.v; if (keep.f) { t.focus(); try { t.setSelectionRange(keep.s, keep.s); } catch {} } }
}
const voteApi = (pid, opts) => S.mode === 'srv' ? srvFetch('/vote', { method: 'POST', body: JSON.stringify({ id: pid, opts }) }).then(srvLoad)
  : opts.length ? api.put('votes', { id: pid + '.' + S.uid, pid, uid: S.uid, name: myName() || 'Thành viên', opts, at: new Date().toISOString() }) : api.del('votes', pid + '.' + S.uid);
/* đăng tin: một khung chung cho mọi loại tin; chọn loại "Xin ý kiến" thì hiện thêm các phương án để mọi người chọn */
let YK = null;
function postForm(id, preset) {
  const p = id ? bare(S.d.posts[id]) : { kind: preset || 'tb', cmt: true };
  YK = { id, opts: (p.opts && p.opts.length ? p.opts : [{ id: 'o1', t: '' }, { id: 'o2', t: '' }]).map((o) => ({ ...o })) };
  const srv = S.mode === 'srv', yk = p.kind === 'yk';
  sheet(`<h3 style="margin:0 0 12px">${id ? 'Sửa tin' : 'Đăng tin mới'}</h3><form id="ykF" class="aef" onsubmit="return false">
  <label>Loại tin<select id="pe-k">${POSTK2.map(([k, l]) => `<option value="${k}"${p.kind === k ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
  <label><span id="pe-tl">${yk ? 'Câu hỏi' : 'Tiêu đề'}</span><input id="yk-t" maxlength="200" value="${esc(p.title || '')}" placeholder="${yk ? 'vd. Chọn ngày họp họ cuối năm' : 'vd. Họp họ cuối năm tại nhà thờ'}"></label>
  <div class="row" id="pe-ev"${yk ? ' hidden' : ''}><label style="flex:1 1 160px">Ngày diễn ra (nếu có)<input type="date" id="pe-d" value="${esc(p.date || '')}"></label><label style="flex:2 1 200px">Địa điểm<input id="pe-pl" maxlength="200" value="${esc(p.place || '')}"></label></div>
  <label><span id="pe-bl">${yk ? 'Giải thích thêm (nếu cần)' : 'Nội dung'}</span><textarea id="yk-b" rows="${yk ? 3 : 6}" maxlength="6000">${esc(p.body || '')}</textarea></label>
  <fieldset id="pe-yk"${yk ? '' : ' hidden'}><legend>Các phương án để mọi người chọn</legend><div id="yk-os"></div><button class="b s" type="button" id="yk-add">Thêm phương án</button>
  <label class="c"><input type="checkbox" id="yk-m"${p.multi ? ' checked' : ''}> Cho chọn nhiều phương án</label>
  <label>Hạn góp ý (bỏ trống nếu không hạn)<input type="date" id="yk-u" value="${esc(p.until || '')}"></label>
  ${id && yk && tally(p).nv ? '<p class="mute" style="margin:0;font-size:14px">Đã có người góp ý: xóa một phương án sẽ bỏ các phiếu đã chọn phương án đó.</p>' : ''}</fieldset>
  <label class="c"><input type="checkbox" id="yk-c"${p.cmt !== false ? ' checked' : ''}> Cho phép bình luận</label>
  ${S.can.pin ? `<label class="c"><input type="checkbox" id="yk-pin"${p.pinned ? ' checked' : ''}> Ghim lên đầu bảng tin</label>` : ''}
  ${srv && S.can.pin ? `<label class="c"><input type="checkbox" id="yk-push"${id ? '' : ' checked'}> Gửi thông báo tới điện thoại mọi thành viên</label>` : ''}
  <div class="row" style="justify-content:flex-end">${id ? `<button class="b d sp" type="button" data-pd="${esc(id)}">Xóa</button>` : ''}<button class="b p" type="button" id="yk-save">${id ? 'Lưu' : 'Đăng tin'}</button></div></form>`);
  ykOpts();
}
function peKind() {
  const yk = $('pe-k').value === 'yk';
  $('pe-yk').hidden = !yk; $('pe-ev').hidden = yk;
  $('pe-tl').textContent = yk ? 'Câu hỏi' : 'Tiêu đề'; $('pe-bl').textContent = yk ? 'Giải thích thêm (nếu cần)' : 'Nội dung';
}
function ykOpts() {
  $('yk-os').innerHTML = YK.opts.map((o, i) => `<div class="yk-o"><input data-yo="${i}" maxlength="120" value="${esc(o.t)}" placeholder="Phương án ${i + 1}" aria-label="Phương án ${i + 1}">${YK.opts.length > 2 ? `<button class="b s" type="button" data-yx="${i}" aria-label="Bỏ phương án ${i + 1}">✕</button>` : ''}</div>`).join('');
  $('yk-add').hidden = YK.opts.length >= 10;
}
async function ykSave() {
  const kind = $('pe-k').value, yk = kind === 'yk', title = $('yk-t').value.trim(), opts = YK.opts.map((o) => ({ ...o, t: o.t.trim() })).filter((o) => o.t);
  if (!title) { toast(yk ? 'Cần có câu hỏi' : 'Tin cần có tiêu đề'); $('yk-t').focus(); return; }
  if (yk && opts.length < 2) { toast('Cần ít nhất hai phương án'); return; }
  const old = YK.id ? bare(S.d.posts[YK.id]) : { id: uid(), at: new Date().toISOString(), by: S.uid || '' };
  const o = { ...old, kind, title, body: $('yk-b').value.trim(), cmt: $('yk-c').checked, ...($('yk-pin') ? { pinned: $('yk-pin').checked } : {}) };
  if (yk) { Object.assign(o, { opts, multi: $('yk-m').checked, until: $('yk-u').value || '' }); delete o.date; delete o.place; }
  else { Object.assign(o, { date: $('pe-d').value || '', place: $('pe-pl').value.trim() }); for (const k of ['opts', 'multi', 'until', 'closed']) delete o[k]; }
  const push = $('yk-push') && $('yk-push').checked;
  if (!(await act(() => api.put('posts', o), YK.id ? 'Đã lưu tin' : yk ? 'Đã đăng mục xin ý kiến' : 'Đã đăng tin'))) return;
  $('sheet').close(); location.hash = 'tin-' + o.id;
  if (push) postPush(o.id);
}
async function postPush(id) {
  let from = 0, sent = 0, total = 0;
  try {
    do { const r = await srvFetch('/post/push', { method: 'POST', body: JSON.stringify({ id, from }) }); sent += r.sent; total = r.total; from = r.next; } while (from != null);
    toast(total ? `Đã gửi thông báo tới ${sent}/${total} máy` : 'Chưa có thành viên nào bật nhận thông báo');
    srvLoad();
  } catch (e) { toast('Không gửi được thông báo: ' + (e.message || 'lỗi mạng')); }
}
document.addEventListener('click', async (e) => {
  const g = (q) => e.target.closest(q); let x;
  if ((x = g('#shc [data-pd]'))) return delPost(x.dataset.pd);
  if (e.target.id === 'yk-add') { YK.opts.push({ id: 'o' + Date.now().toString(36), t: '' }); ykOpts(); $('yk-os').lastElementChild.querySelector('input').focus(); return; }
  if (e.target.id === 'yk-save') return ykSave();
  if ((x = g('[data-yx]'))) { YK.opts.splice(+x.dataset.yx, 1); ykOpts(); return; }
  if ((x = g('[data-vote]'))) {
    const p = S.d.posts[x.dataset.vote]; if (!p) return;
    const o = x.dataset.o, mine = myVote(p), on = mine.includes(o);
    const opts = p.multi ? (on ? mine.filter((k) => k !== o) : [...mine, o]) : (on ? [] : [o]);
    act(() => voteApi(p.id, opts), opts.length ? 'Đã ghi nhận ý kiến' : 'Đã rút ý kiến'); return;
  }
  if ((x = g('[data-ykc]'))) { const p = S.d.posts[x.dataset.ykc]; if (p) act(() => api.put('posts', { ...bare(p), closed: !p.closed }), p.closed ? 'Đã mở lại góp ý' : 'Đã kết thúc góp ý'); return; }
  if ((x = g('[data-pp]'))) { if (await ask('Gửi thông báo tin này tới điện thoại của mọi thành viên?', 'Gửi thông báo?', 'Gửi')) postPush(x.dataset.pp); }
});
document.addEventListener('change', (e) => { if (e.target.id === 'pe-k') peKind(); });
document.addEventListener('input', (e) => { const x = e.target.closest('[data-yo]'); if (x) YK.opts[+x.dataset.yo].t = x.value; });
function drawNews() {
  $('tinL').hidden = !!S.post; $('tinD').hidden = !S.post;
  if (S.post) return drawPost();
  const open = Object.values(S.d.acts).filter((a) => a.status !== 'closed').sort((a, b) => String(b.start).localeCompare(String(a.start)));
  $('openActs').innerHTML = open.length && S.perm.seeFund ? `<div class="h2"><h2>Đang vận động đóng góp</h2><a class="b s" href="#quy">Xem quỹ họ</a></div><div class="grid">${open.slice(0, 3).map(actCard).join('')}</div>` : '';
  /* phân loại chính: Tất cả, Bài viết, Thông báo; loại chi tiết (Hiếu hỷ, Xin ý kiến…) là nhãn trên từng tin, bấm nhãn để lọc */
  const both = S.perm.seeArt && S.perm.seeNews, kinds = [...(S.perm.seeArt ? [['bai', 'Bài viết']] : []), ...(S.perm.seeNews ? [['tin', 'Thông báo'], ...POSTK2] : [])];
  if (!kinds.some(([k]) => k === S.pk)) S.pk = 'all';
  const main = S.pk === 'all' || S.pk === 'bai' ? S.pk : 'tin', sub = !['all', 'bai', 'tin'].includes(S.pk);
  $('pk').hidden = !both && !sub;
  $('pk').innerHTML = (both ? `<div class="chips">${[['all', 'Tất cả'], ['bai', 'Bài viết'], ['tin', 'Thông báo']].map(([k, l]) => `<button type="button" data-pk="${k}" class="${main === k ? 'on' : ''}" aria-pressed="${main === k}">${l}</button>`).join('')}</div>` : '') +
    (sub ? `<div class="fsub"><span>Chỉ xem: <b>${esc(lbl(kinds, S.pk))}</b></span><button class="b s" type="button" data-pk="${both ? 'tin' : 'all'}">Bỏ lọc</button></div>` : '');
  const feed = [
    ...(S.perm.seeNews && S.pk !== 'bai' ? Object.values(S.d.posts).filter((p) => S.pk === 'all' || S.pk === 'tin' || p.kind === S.pk).map((p) => ({ p, pin: p.pinned, at: p.at })) : []),
    ...(S.perm.seeArt && (S.pk === 'all' || S.pk === 'bai') ? arts().map((a) => ({ a, pin: a.pin, at: a.pubAt || a.at })) : [])
  ].sort((x, y) => (y.pin ? 1 : 0) - (x.pin ? 1 : 0) || String(y.at).localeCompare(String(x.at)));
  names(feed.filter((x) => x.p).map((x) => x.p.by));
  $('posts').innerHTML = feed.length ? feed.map((x) => x.a ? artCard(x.a) : postCard(x.p)).join('') : `<div class="empty" style="grid-column:1/-1">Chưa có tin nào${S.pk !== 'all' ? ' ở mục này' : ''}. Hãy đăng thông báo họp họ, lịch giỗ tổ hay tin vui trong họ.</div>`;
}

/* ---------- calendar ---------- */
function itemLi(o, showDate) {
  return `<div class="li"><span class="k ${o.kind}"></span><div><b>${esc(o.title)}</b><small>${esc(o.sub || '')}${showDate ? ` · ${WD[o.d.getDay()]} ${dmy(o.k)}` : ''}</small></div>${showDate ? `<span class="when">${rel(o.d)}</span>` : ''}${o.rem ? `<button class="b s" type="button" data-re="${esc(o.rem)}">Sửa</button>` : ''}</div>`;
}
const dinfo = (d) => Lunar.dayInfo(d.getDate(), d.getMonth() + 1, d.getFullYear());
function goodBox(d) {
  const x = dinfo(d), cls = x.score >= 1 ? 'g' : x.score < 0 ? 'x' : '';
  return `<div class="tx"><div class="vd"><b>${x.verdict}</b><span class="tag ${x.hoang ? 'g' : 'x'}">${x.hoang ? 'Hoàng đạo' : 'Hắc đạo'} · ${esc(x.than)}</span><span class="tag ${x.trucQ > 0 ? 'g' : x.trucQ < 0 ? 'x' : ''}">Trực ${esc(x.truc)}</span></div>
  <dl><dt>Ngày</dt><dd>${esc(x.day)}, tháng ${esc(x.month)}, năm ${esc(x.year)}</dd>
  <dt>Giờ tốt</dt><dd class="hrs">${x.hours.map((h) => `<span>${esc(h.chi)} ${esc(h.time)}</span>`).join('')}</dd>
  <dt>Nên làm</dt><dd class="ok">${x.nen.length ? x.nen.map(esc).join(', ') : 'Không có việc lớn nên làm, chỉ làm việc thường ngày'}</dd>
  <dt>Kiêng làm</dt><dd class="no">${x.kieng.map(esc).join(', ')}</dd>
  <dt>Tuổi xung</dt><dd>${x.xung.map(esc).join(', ')}</dd>
  ${x.warn.length ? `<dt>Lưu ý</dt><dd class="warn">${x.warn.map(esc).join(', ')}: kiêng khởi sự việc lớn</dd>` : ''}</dl>
  <p class="mute" style="margin:8px 0 0;font-size:13px">Theo lịch vạn niên dân gian, chỉ để tham khảo.</p></div>`;
}
/* ================= bài viết: đọc, bình luận, viết bài, gửi thông báo ================= */
const AUD = [['all', 'Mọi người, kể cả khách'], ['member', 'Thành viên đã đăng nhập'], ['roles', 'Chỉ một số nhóm']];
const imgUrl = (id) => /^[0-9a-f]{24}$/.test(id || '') ? '/api/img/' + id : '';
/* nội dung bài: đoạn cách nhau dòng trống, "## " tiêu đề nhỏ, "- " gạch đầu dòng, "> " trích dẫn, **chữ đậm**, [ảnh:mã], đường link tự nhận */
function artHtml(txt) {
  const inl = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(https?:\/\/[^\s<]+[^\s<.,;:!?)])/g, '<a href="$1" target="_blank" rel="noopener">$1</a>');
  let out = '', cur = '', buf = [];
  const flush = () => { if (buf.length) out += cur === 'ul' ? `<ul>${buf.map((l) => `<li>${l}</li>`).join('')}</ul>` : cur === 'q' ? `<blockquote>${buf.join('<br>')}</blockquote>` : `<p>${buf.join('<br>')}</p>`; buf = []; cur = ''; };
  const add = (k, h) => { if (cur !== k) flush(); cur = k; buf.push(h); };
  for (const l of String(txt || '').replace(/\r/g, '').split('\n')) {
    let m;
    if (!l.trim()) flush();
    else if ((m = /^\s*\[ảnh:([0-9a-f]{24})\]\s*$/.exec(l))) { flush(); out += `<figure><img src="${imgUrl(m[1])}" alt="" loading="lazy"></figure>`; }
    else if ((m = /^\s*#{1,3}\s+(.*)$/.exec(l))) { flush(); out += `<h3>${inl(m[1])}</h3>`; }
    else if ((m = /^\s*[-•*]\s+(.*)$/.exec(l))) add('ul', inl(m[1]));
    else if ((m = /^\s*>\s?(.*)$/.exec(l))) add('q', inl(m[1]));
    else add('p', inl(l));
  }
  flush();
  return out;
}
const artPlain = (a) => String(a.body || '').replace(/\[ảnh:[^\]]*\]/g, ' ').replace(/\*\*|^#+\s|^\s*[-•>]\s?/gm, '').replace(/\s+/g, ' ').trim();
const cut = (t, n) => t.length > n ? t.slice(0, n).replace(/\s+\S*$/, '') + '…' : t;
/* ảnh bìa; bài không chọn ảnh bìa thì lấy ảnh đầu tiên trong bài */
const artCv = (a) => imgUrl(a.cover) || imgUrl((/\[ảnh:([0-9a-f]{24})\]/.exec(a.body || '') || [])[1]);
const artDate = (a) => dmy(String(a.pubAt || a.at || '').slice(0, 10));
/* chế độ không có máy chủ: tự lọc theo đối tượng như máy chủ */
function seeA(a) {
  if (S.can.art || (S.uid && a.by === S.uid)) return true;
  if (a.st !== 'pub' || !S.perm.seeArt) return false;
  const aud = a.aud || 'all';
  return aud === 'all' || (S.in && (aud === 'member' || (a.roles || []).includes(S.role)));
}
const arts = () => Object.values(S.d.articles || {}).filter(seeA).sort((a, b) => (b.pin ? 1 : 0) - (a.pin ? 1 : 0) || String(b.pubAt || b.at).localeCompare(String(a.pubAt || a.at)));
const cmtsOf = (aid, on = 'articles') => Object.values(S.d.comments || {}).filter((c) => c.aid === aid && (c.on || 'articles') === on).sort((a, b) => String(a.at).localeCompare(String(b.at)));
const nCmt = (a) => S.mode === 'srv' ? (a.ncm || 0) : cmtsOf(a.id, a.kind ? 'posts' : 'articles').length;
const audTag = (a) => a.aud === 'member' ? 'Thành viên' : a.aud === 'roles' ? (a.roles || []).map((r) => roleName(r)).join(', ') || 'Nhóm riêng' : '';
function artCard(a, big) {
  const cv = artCv(a), n = nCmt(a), at = audTag(a);
  return `<a class="card art${big ? ' big' : ''}" href="#bai-${esc(a.id)}">${a.pin ? PINB : ''}${cv ? `<img class="cv" src="${cv}" alt="" loading="lazy">` : '<span class="cv ph" aria-hidden="true"></span>'}
  <span class="ab"><b>${esc(a.title || 'Bài chưa có tiêu đề')}</b><span class="tg"><i class="k-bai">Bài viết</i>${a.st !== 'pub' ? '<i class="dr">Bản nháp</i>' : ''}${at ? `<i>${esc(at)}</i>` : ''}</span><span class="ex">${esc(cut(artPlain(a), big ? 260 : 160))}</span>
  <small>${esc([a.byName || 'Ban liên lạc', artDate(a), n ? n + ' bình luận' : ''].filter(Boolean).join(' · '))}</small></span></a>`;
}
/* trang chủ: dải bài viết vuốt ngang, tối đa 3 bài, "Xem thêm" mở mục Bài viết */
function homeArts() {
  const as = S.perm.seeArt ? arts().filter((a) => a.st === 'pub').slice(0, 3) : [], box = $('hArt');
  box.hidden = !as.length;
  if (!as.length) { box.innerHTML = ''; return; }
  box.innerHTML = `<div class="hh"><h3>Bài viết mới</h3><a href="#bai">Xem thêm ›</a></div>
  <div class="hsc" id="hsc">${as.map((a) => `<a href="#bai-${esc(a.id)}">${a.pin ? PINB : ''}${artCv(a) ? `<img src="${artCv(a)}" alt="" loading="lazy">` : '<img class="nc" src="img/logo.webp" alt="">'}<span><b>${esc(a.title)}</b><small>${esc([a.byName, artDate(a)].filter(Boolean).join(' · '))}</small></span></a>`).join('')}</div>
  ${as.length > 1 ? `<div class="dots" aria-hidden="true">${as.map((_, i) => `<i${i ? '' : ' class="on"'}></i>`).join('')}</div>` : ''}`;
  const sc = $('hsc');
  sc.onscroll = () => { const w = sc.firstElementChild.offsetWidth + 14, k = Math.round(sc.scrollLeft / w); box.querySelectorAll('.dots i').forEach((d, i) => d.classList.toggle('on', i === k)); };
}
function drawArts() {
  const box = $('artBox'), a = S.art && S.d.articles[S.art];
  /* giữ chữ đang gõ trong ô bình luận khi trang tự làm mới */
  const old = $('cm-t'), keep = old ? { v: old.value, f: document.activeElement === old, s: old.selectionStart } : null;
  if (!a || !seeA(a)) { box.innerHTML = '<a class="back" href="#tin">‹ Bảng tin</a><p class="lock" style="display:block">Bài viết này không còn, hoặc bạn chưa có quyền xem. <a href="#tk">Đăng nhập</a> để xem bài dành cho thành viên.</p>'; return; }
  const cv = imgUrl(a.cover), at = audTag(a), mod = S.can.art;
  box.innerHTML = `<a class="back" href="#tin">‹ Bảng tin</a><article class="rd">
    ${cv ? `<div class="hw"><img class="hero" src="${cv}" alt="">${a.pin ? PINB : ''}</div>` : ''}
    <h1>${esc(a.title)}</h1>
    <div class="tg">${a.st !== 'pub' ? '<i class="dr">Bản nháp, chỉ người viết bài thấy</i>' : ''}${a.pin && !cv ? PIN : ''}${at ? `<i>Dành cho: ${esc(at)}</i>` : ''}</div>
    <div class="by">${esc([a.byName || 'Ban liên lạc', artDate(a), a.upAt && a.upAt.slice(0, 10) !== String(a.pubAt || '').slice(0, 10) ? 'sửa ' + dmy(a.upAt.slice(0, 10)) : ''].filter(Boolean).join(' · '))}</div>
    ${mod ? `<div class="row adm2"><button class="b s" type="button" data-ae="${esc(a.id)}">Sửa bài</button>${a.st === 'pub' && S.mode === 'srv' ? `<button class="b s" type="button" data-ap="${esc(a.id)}">${a.pushed ? 'Gửi lại thông báo' : 'Gửi thông báo'}</button>` : ''}${pinBtn('data-apin', a.id, a.pin)}<button class="b s d" type="button" data-ad="${esc(a.id)}">Xóa</button>${a.pushed ? `<span class="mute" style="font-size:14px">Đã gửi thông báo ${esc(dmy(a.pushed.slice(0, 10)))}</span>` : ''}</div>` : ''}
    <div class="body">${artHtml(a.body)}</div></article>
    ${cmtSec(a, 'articles')}`;
  const t = $('cm-t');
  if (t && keep) { t.value = keep.v; if (keep.f) { t.focus(); try { t.setSelectionRange(keep.s, keep.s); } catch {} } }
}
const canCmt = (a, on) => S.in && S.perm.comment && a.cmt !== false && (on === 'posts' || a.st === 'pub');
/* khối trao đổi dùng chung cho bài viết và tin trên bảng tin */
function cmtSec(a, on) {
  const mod = on === 'posts' ? S.can.pin : S.can.art, cs = cmtsOf(a.id, on), byId = Object.fromEntries(cs.map((c) => [c.id, c]));
  const top = cs.filter((c) => !c.re || !byId[c.re]), rep = (id) => cs.filter((c) => c.re === id), ok = canCmt(a, on);
  const cm = (c, sub) => `<div class="cm${sub ? ' sub' : ''}" id="cm-${esc(c.id)}"><span class="av">${esc((c.name || '?').trim().split(/\s+/).pop().slice(0, 1).toUpperCase())}</span><div><div class="ch"><b>${c.pid && P()[c.pid] ? `<button type="button" class="lnk" data-show="${esc(c.pid)}">${esc(c.name)}</button>` : esc(c.name || 'Thành viên')}</b><small>${esc(ago(c.at))}</small></div>
    <p>${esc(c.text)}</p><div class="ca">${!sub && ok ? `<button type="button" class="lnk" data-cr="${esc(c.id)}">Trả lời</button>` : ''}${(S.uid && c.uid === S.uid) || mod ? `<button type="button" class="lnk" data-cd="${esc(c.id)}">Xóa</button>` : ''}</div></div></div>${sub ? '' : rep(c.id).map((r) => cm(r, 1)).join('')}`;
  const n = S.mode === 'srv' ? (a.ncm || 0) : cs.length, what = on === 'posts' ? 'Tin' : 'Bài';
  let body;
  if (!S.in) body = `<div class="lock" style="display:block">${n ? `${what} có ${n} bình luận. ` : ''}<a href="#tk">Đăng nhập</a> để xem và tham gia trao đổi.</div>`;
  else {
    const re = S.reTo && byId[S.reTo];
    body = (cs.length ? top.map((c) => cm(c)).join('') : '<p class="mute">Chưa có bình luận nào.</p>') +
      (a.cmt === false ? `<p class="mute">${what} này đã tắt bình luận.</p>` : !ok ? '<p class="mute">Nhóm của bạn chưa được phép bình luận.</p>' :
        `<form class="cf" id="cmF" data-on="${on}" data-aid="${esc(a.id)}">${re ? `<div class="rt">Đang trả lời <b>${esc(re.name)}</b> <button type="button" class="lnk" data-cr="">Hủy</button></div>` : ''}<textarea id="cm-t" rows="3" maxlength="2000" placeholder="Viết bình luận, góp ý hoặc chia sẻ…"></textarea><div class="row" style="justify-content:flex-end"><button class="b p" type="submit"${S.cmBusy ? ' disabled' : ''}>${S.cmBusy ? 'Đang gửi…' : 'Gửi bình luận'}</button></div></form>`);
  }
  return `<section class="cms" id="cms"><h2>Trao đổi${n ? ` (${n})` : ''}</h2>${body}</section>`;
}
function ago(iso) {
  const t = Date.parse(iso); if (!t) return '';
  const m = Math.round((Date.now() - t) / 60000);
  return m < 1 ? 'vừa xong' : m < 60 ? m + ' phút trước' : m < 1440 ? Math.round(m / 60) + ' giờ trước' : m < 10080 ? Math.round(m / 1440) + ' ngày trước' : dmy(iso.slice(0, 10));
}
/* bình luận: máy chủ ghi tên và giờ; chế độ không máy chủ ghi thẳng vào dữ liệu */
const cmtApi = {
  add: (o, sent) => S.mode === 'srv' ? srvFetch('/cmt', { method: 'POST', body: JSON.stringify(o) }).then(() => { if (sent) sent(); return srvLoad(); }) : api.put('comments', { id: uid(), uid: S.uid, name: myName() || 'Thành viên', pid: S.me || '', at: new Date().toISOString(), ...o }),
  del: (id) => S.mode === 'srv' ? srvFetch('/cmt?id=' + encodeURIComponent(id), { method: 'DELETE' }).then(srvLoad) : Promise.all(Object.values(S.d.comments).filter((c) => c.id === id || c.re === id).map((c) => api.del('comments', c.id)))
};
/* ảnh: thu về cạnh dài 1600 px, JPEG, rồi tải lên máy chủ */
async function upImg(file) {
  const bm = await createImageBitmap(file), k = Math.min(1, 1600 / Math.max(bm.width, bm.height)), c = document.createElement('canvas');
  c.width = Math.round(bm.width * k); c.height = Math.round(bm.height * k);
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(bm, 0, 0, c.width, c.height);
  let q = 0.85, data = c.toDataURL('image/jpeg', q);
  while (data.length > 1300000 && q > 0.4) { q -= 0.15; data = c.toDataURL('image/jpeg', q); }
  return (await srvFetch('/img', { method: 'POST', body: JSON.stringify({ data }) })).id;
}
let AE = null;
function artEditor(id) {
  const a = id ? { ...S.d.articles[id] } : { aud: 'all', roles: [], cmt: true, st: 'draft' };
  AE = { id, cover: a.cover || '' };
  const srv = S.mode === 'srv', rs = ROLES.filter(([r]) => r !== 'admin' && r !== 'guest');
  sheet(`<h3 style="margin:0 0 12px">${id ? 'Sửa bài viết' : 'Viết bài mới'}</h3><form id="aeF" class="aef" onsubmit="return false">
  <label>Tiêu đề<input id="ae-title" maxlength="160" value="${esc(a.title || '')}" placeholder="vd. Thư mời dự lễ giỗ tổ năm Bính Ngọ"></label>
  ${srv ? `<div class="cvx"><img id="ae-cvi" alt=""${AE.cover ? ` src="${imgUrl(AE.cover)}"` : ' hidden'}><div><b>Ảnh bìa</b><div class="row"><label class="b s">Chọn ảnh<input id="ae-cover" type="file" accept="image/*" hidden></label><button class="b s" type="button" id="ae-cvx"${AE.cover ? '' : ' hidden'}>Bỏ ảnh</button></div></div></div>` : ''}
  <label>Nội dung<textarea id="ae-body" rows="12" maxlength="60000" placeholder="Viết nội dung bài. Để một dòng trống giữa các đoạn.">${esc(a.body || '')}</textarea></label>
  <div class="row tb2">${srv ? '<label class="b s">Chèn ảnh vào bài<input id="ae-img" type="file" accept="image/*" hidden></label>' : ''}<button class="b s" type="button" data-fmt="## ">Tiêu đề nhỏ</button><button class="b s" type="button" data-fmt="**">Chữ đậm</button><button class="b s" type="button" data-fmt="- ">Gạch đầu dòng</button><label class="b s">Nhập từ file Word, MD<input id="ae-imp" type="file" accept=".docx,.md,.markdown,.txt,.doc,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/markdown,text/plain" hidden></label><span class="mute" id="ae-st"></span></div>
  <fieldset><legend>Phân quyền bài viết</legend>
  <label>Ai được xem<select id="ae-aud">${AUD.map(([k, l]) => `<option value="${k}"${a.aud === k ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
  <div class="row" id="ae-rs"${a.aud === 'roles' ? '' : ' hidden'}>${rs.map(([r, l]) => `<label class="c"><input type="checkbox" data-ar="${r}"${(a.roles || []).includes(r) ? ' checked' : ''}> ${esc(l)}</label>`).join('')}</div>
  <label class="c"><input type="checkbox" id="ae-cmt"${a.cmt !== false ? ' checked' : ''}> Cho phép bình luận, trao đổi</label>
  <label class="c"><input type="checkbox" id="ae-pin"${a.pin ? ' checked' : ''}> Ghim lên đầu</label>
  ${srv ? `<label class="c"><input type="checkbox" id="ae-push"${!a.pushed ? ' checked' : ''}> Gửi thông báo tới điện thoại của người được xem khi đăng</label>` : ''}
  <p class="mute" style="margin:0;font-size:14px">Người có quyền viết bài luôn thấy mọi bài. Nhóm nào được bình luận, được viết bài do trưởng họ đặt ở Tiện ích › Vai trò, phân quyền.</p></fieldset>
  <div class="row" style="justify-content:flex-end">${id ? '<button class="b d sp" type="button" data-ad="' + esc(id) + '">Xóa</button>' : ''}${a.st !== 'pub' ? '<button class="b" type="button" data-as="draft">Lưu nháp</button>' : '<button class="b" type="button" data-as="draft">Chuyển về nháp</button>'}<button class="b p" type="button" data-as="pub">${a.st === 'pub' ? 'Lưu thay đổi' : 'Đăng bài'}</button></div></form>`);
}
function aeRead() {
  const aud = $('ae-aud').value;
  return { title: $('ae-title').value.trim(), body: $('ae-body').value.replace(/\s+$/, ''), cover: AE.cover || '', aud, roles: aud === 'roles' ? [...document.querySelectorAll('[data-ar]:checked')].map((x) => x.dataset.ar) : [], cmt: $('ae-cmt').checked, pin: $('ae-pin').checked };
}
async function aeSave(st) {
  const v = aeRead();
  if (!v.title) { toast('Bài viết cần có tiêu đề'); $('ae-title').focus(); return; }
  if (v.aud === 'roles' && !v.roles.length) { toast('Chọn ít nhất một nhóm được xem'); return; }
  const old = AE.id ? S.d.articles[AE.id] || {} : {}, now = new Date().toISOString();
  const o = { ...old, ...v, id: AE.id || uid(), st, by: old.by || S.uid || '', byName: old.byName || myName() || 'Ban liên lạc', at: old.at || now, upAt: now };
  delete o.ncm;
  if (st === 'pub' && !old.pubAt) o.pubAt = now;
  const push = st === 'pub' && $('ae-push') && $('ae-push').checked;
  const ok = await act(() => api.put('articles', o), st === 'pub' ? (old.st === 'pub' ? 'Đã lưu bài viết' : 'Đã đăng bài') : 'Đã lưu bản nháp');
  if (!ok) return;
  $('sheet').close(); location.hash = 'bai-' + o.id;
  if (push) artPush(o.id);
}
async function artPush(id) {
  let from = 0, sent = 0, total = 0;
  try {
    do { const r = await srvFetch('/art/push', { method: 'POST', body: JSON.stringify({ id, from }) }); sent += r.sent; total = r.total; from = r.next; } while (from != null);
    toast(total ? `Đã gửi thông báo tới ${sent}/${total} máy` : 'Chưa có ai trong đối tượng bài bật nhận thông báo');
    srvLoad();
  } catch (e) { toast('Không gửi được thông báo: ' + (e.message || 'lỗi mạng')); }
}
async function delArt(id) {
  const a = S.d.articles[id]; if (!a || !(await ask(`Xóa bài "${a.title}" cùng các bình luận?`, 'Xóa bài viết?'))) return;
  if ($('sheet').open) $('sheet').close();
  if (await act(() => api.del('articles', id), 'Đã xóa bài viết')) location.hash = 'tin';
}
/* ---------- nhập bài từ file Word (.docx) hoặc Markdown (.md) sang cách viết của bài ---------- */
/* đọc file nén .docx không cần thư viện: tìm danh mục cuối file rồi giải nén từng mục cần dùng */
async function unzip(buf) {
  const v = new DataView(buf), u8 = new Uint8Array(buf), td = new TextDecoder();
  let e = buf.byteLength - 22; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error('File không phải dạng .docx');
  const n = v.getUint16(e + 10, true); let o = v.getUint32(e + 16, true); const files = {};
  for (let i = 0; i < n; i++) {
    const m = v.getUint16(o + 10, true), cs = v.getUint32(o + 20, true), nl = v.getUint16(o + 28, true), xl = v.getUint16(o + 30, true), cl = v.getUint16(o + 32, true), lo = v.getUint32(o + 42, true);
    const name = td.decode(u8.subarray(o + 46, o + 46 + nl));
    files[name] = async () => {
      const st = lo + 30 + v.getUint16(lo + 26, true) + v.getUint16(lo + 28, true), raw = u8.slice(st, st + cs);
      if (m === 0) return raw;
      if (m !== 8) throw new Error('Kiểu nén chưa hỗ trợ');
      return new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
    };
    o += 46 + nl + xl + cl;
  }
  return files;
}
async function docxToText(file, onImg) {
  const z = await unzip(await file.arrayBuffer()), td = new TextDecoder();
  if (!z['word/document.xml']) throw new Error('Không thấy nội dung trong file Word');
  const xml = (s) => new DOMParser().parseFromString(s, 'application/xml');
  const doc = xml(td.decode(await z['word/document.xml']()));
  const rels = {};
  if (z['word/_rels/document.xml.rels']) for (const r of xml(td.decode(await z['word/_rels/document.xml.rels']())).getElementsByTagName('Relationship')) rels[r.getAttribute('Id')] = { t: r.getAttribute('Target'), ext: r.getAttribute('TargetMode') === 'External' };
  const kids = (el, ln) => [...el.children].filter((c) => c.localName === ln);
  const kid = (el, ln) => el && kids(el, ln)[0];
  const att = (el, ln) => { if (!el) return null; for (const a of el.attributes) if (a.localName === ln) return a.value; return null; };
  const on = (el) => el && !/^(0|false|off|none)$/.test(att(el, 'val') || '');
  let title = '', imgs = 0, skipped = 0;
  const out = [];
  async function runs(p) {
    const seg = [];
    const walk = async (el) => {
      for (const c of el.children) {
        if (c.localName === 'r') {
          const rp = kid(c, 'rPr'), b = !!on(kid(rp, 'b'));
          for (const t of c.children) {
            if (t.localName === 't') seg.push({ t: t.textContent, b });
            else if (t.localName === 'tab') seg.push({ t: ' ', b });
            else if (t.localName === 'br' && att(t, 'type') !== 'page') seg.push({ t: ' ', b });
            else if (t.localName === 'drawing' || t.localName === 'pict') {
              const bl = t.getElementsByTagNameNS('*', 'blip')[0] || t.getElementsByTagNameNS('*', 'imagedata')[0];
              const rid = bl && (att(bl, 'embed') || att(bl, 'id')), r = rid && rels[rid];
              if (r && !r.ext) { const path = ('word/' + r.t).replace(/word\/\.\.\//, ''), f = z[path] || z[r.t.replace(/^\//, '')]; const id = f && onImg ? await onImg(await f(), path) : null; if (id) { seg.push({ img: id }); imgs++; } else skipped++; }
            }
          }
        } else if (c.localName === 'hyperlink') {
          const before = seg.length; await walk(c);
          const r = rels[att(c, 'id')], txt = seg.slice(before).map((x) => x.t || '').join('');
          if (r && r.ext && /^https?:/.test(r.t) && !txt.includes(r.t)) seg.push({ t: ` (${r.t})`, b: false });
        } else if (['smartTag', 'ins', 'sdt', 'sdtContent', 'fldSimple'].includes(c.localName)) await walk(c);
      }
    };
    await walk(p);
    /* gộp các đoạn liền nhau cùng kiểu, rồi bọc phần đậm bằng ** (dấu cách để ngoài) */
    const gs = [], im = [];
    for (const x of seg) {
      if (x.img) { im.push(x.img); continue; }
      const k = x.b && x.t.trim() ? 1 : x.t.trim() ? 0 : -1, l = gs[gs.length - 1];
      if (l && (k === -1 || l.b === k)) l.t += x.t; else gs.push({ b: k === -1 ? 0 : k, t: x.t });
    }
    const s = gs.map((g) => { if (!g.b) return g.t; const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(g.t); return `${m[1]}**${m[2]}**${m[3]}`; }).join('');
    return { s: s.replace(/[ \t]+/g, ' ').trim(), im };
  }
  async function para(p, inList) {
    const pp = kid(p, 'pPr'), st = (att(kid(pp, 'pStyle'), 'val') || '').toLowerCase(), lvl = att(kid(pp, 'outlineLvl'), 'val');
    const { s: t, im } = await runs(p);
    for (const id of im) out.push({ k: 'img', t: `[ảnh:${id}]` });
    if (!t) return;
    if (st === 'title' && !title) { title = t.replace(/\*\*/g, ''); return; }
    if (/heading|^tieude|^u\d|^h\d/.test(st) || lvl != null) { if (!title && /1$/.test(st)) { title = t.replace(/\*\*/g, ''); return; } out.push({ k: 'h', t: '## ' + t.replace(/\*\*/g, '') }); return; }
    if (kid(pp, 'numPr') || /list/.test(st) || inList) { out.push({ k: 'li', t: '- ' + t }); return; }
    if (/quote/.test(st)) { out.push({ k: 'q', t: '> ' + t }); return; }
    out.push({ k: 'p', t });
  }
  const body = doc.getElementsByTagNameNS('*', 'body')[0];
  for (const el of body.children) {
    if (el.localName === 'p') await para(el);
    else if (el.localName === 'tbl') for (const tr of el.getElementsByTagNameNS('*', 'tr')) {
      const cells = [];
      for (const tc of kids(tr, 'tc')) { const ps = []; for (const p of tc.getElementsByTagNameNS('*', 'p')) { const r = await runs(p); if (r.s) ps.push(r.s); } cells.push(ps.join(' ')); }
      if (cells.some(Boolean)) out.push({ k: 'li', t: '- ' + cells.filter(Boolean).join(' · ') });
    }
    else if (el.localName === 'sdt') for (const p of el.getElementsByTagNameNS('*', 'p')) await para(p);
  }
  return { title, text: joinBlocks(out), imgs, skipped };
}
/* các khối liền nhau cùng là gạch đầu dòng hoặc trích dẫn thì không cách dòng */
const joinBlocks = (bs) => bs.map((b, i) => (i && !(b.k === bs[i - 1].k && (b.k === 'li' || b.k === 'q')) ? '\n' : '') + b.t).join('\n');
function mdToText(md) {
  let title = ''; const out = [];
  let lines = String(md).replace(/\r/g, '').replace(/^---\n[\s\S]*?\n---\n/, '').split('\n'), para = [], fence = false;
  const inl = (s) => s.replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\[([^\]]+)\]\(([^)\s]+)[^)]*\)/g, (m, t, u) => t === u ? u : `${t} (${u})`).replace(/__(.+?)__/g, '**$1**').replace(/(^|[^*])\*([^*\s][^*]*?)\*(?!\*)/g, '$1$2').replace(/(^|\W)_([^_]+)_(?=\W|$)/g, '$1$2').replace(/`([^`]+)`/g, '$1').replace(/<[^>]+>/g, '').trim();
  const flush = () => { if (para.length) out.push({ k: 'p', t: inl(para.join(' ')) }); para = []; };
  for (const l of lines) {
    let m;
    if (/^\s*(```|~~~)/.test(l)) { flush(); fence = !fence; continue; }
    if (fence) { if (l.trim()) out.push({ k: 'q', t: '> ' + l.trim() }); continue; }
    if (!l.trim()) { flush(); continue; }
    if (/^\s*([-*_])\s*(\1\s*){2,}$/.test(l)) { flush(); continue; }
    if ((m = /^\s*(#{1,6})\s+(.*?)\s*#*\s*$/.exec(l))) { flush(); if (m[1] === '#' && !title) title = inl(m[2]).replace(/\*\*/g, ''); else out.push({ k: 'h', t: '## ' + inl(m[2]).replace(/\*\*/g, '') }); continue; }
    if ((m = /^\s*(?:[-*+]|\d+[.)])\s+(?:\[[ xX]\]\s+)?(.*)$/.exec(l))) { flush(); out.push({ k: 'li', t: '- ' + inl(m[1]) }); continue; }
    if ((m = /^\s*>\s?(.*)$/.exec(l))) { flush(); if (m[1].trim()) out.push({ k: 'q', t: '> ' + inl(m[1]) }); continue; }
    if (/^\s*\|.*\|\s*$/.test(l)) { flush(); if (!/^\s*\|[\s:|-]+\|\s*$/.test(l)) out.push({ k: 'li', t: '- ' + l.trim().replace(/^\||\|$/g, '').split('|').map((c) => inl(c)).filter(Boolean).join(' · ') }); continue; }
    if (/^\s*(=+|-+)\s*$/.test(l) && para.length) { const h = inl(para.join(' ')); para = []; if (l.includes('=') && !title) title = h.replace(/\*\*/g, ''); else out.push({ k: 'h', t: '## ' + h.replace(/\*\*/g, '') }); continue; }
    para.push(l.trim());
  }
  flush();
  return { title, text: joinBlocks(out.filter((b) => b.t.replace(/^(- |> |## )/, ''))) };
}
async function aeImport(file) {
  const st = $('ae-st'), name = file.name.replace(/\.[^.]+$/, ''), ext = (/\.([^.]+)$/.exec(file.name) || [])[1] || '';
  if (/^doc$/i.test(ext)) { toast('File .doc đời cũ chưa đọc được. Mở bằng Word, chọn Lưu thành (Save As) dạng .docx rồi nhập lại.'); return; }
  st.textContent = 'Đang đọc file…';
  try {
    let r;
    if (/^docx$/i.test(ext)) {
      const srv = S.mode === 'srv';
      r = await docxToText(file, srv ? async (u8, path) => {
        const type = /\.png$/i.test(path) ? 'image/png' : /\.jpe?g$/i.test(path) ? 'image/jpeg' : /\.gif$/i.test(path) ? 'image/gif' : /\.webp$/i.test(path) ? 'image/webp' : /\.bmp$/i.test(path) ? 'image/bmp' : '';
        if (!type) return null;
        st.textContent = 'Đang tải ảnh trong file…';
        try { return await upImg(new Blob([u8], { type })); } catch { return null; }
      } : null);
    } else r = mdToText(await file.text());
    if (!r.text.trim() && !r.title) { st.textContent = ''; toast('File không có nội dung chữ'); return; }
    const t = $('ae-title'), b = $('ae-body');
    if (!t.value.trim()) t.value = (r.title || name).slice(0, 160);
    else if (r.title && r.title !== t.value.trim()) r.text = '## ' + r.title + '\n\n' + r.text;
    b.value = b.value.trim() ? b.value.replace(/\s+$/, '') + '\n\n' + r.text : r.text;
    st.textContent = '';
    toast(`Đã nhập nội dung từ ${file.name}${r.imgs ? `, ${r.imgs} ảnh` : ''}${r.skipped ? `; ${r.skipped} ảnh không đưa vào được` : ''}. Xem lại trước khi đăng.`);
  } catch (er) { st.textContent = ''; toast('Không đọc được file: ' + (er.message || 'lỗi')); }
}
function insAt(t, before, after = '') {
  const s = t.selectionStart, e = t.selectionEnd, v = t.value;
  t.value = v.slice(0, s) + before + v.slice(s, e) + after + v.slice(e); t.focus();
  t.setSelectionRange(s + before.length, e + before.length);
}
document.addEventListener('click', async (e) => {
  const g = (q) => e.target.closest(q); let x;
  if (g('[data-an]')) return artEditor(null);
  if ((x = g('[data-ae]'))) return artEditor(x.dataset.ae);
  if ((x = g('[data-ad]'))) return delArt(x.dataset.ad);
  if ((x = g('[data-ap]'))) { if (await ask('Gửi thông báo bài này tới điện thoại của mọi người được xem bài?', 'Gửi thông báo?', 'Gửi')) artPush(x.dataset.ap); return; }
  if ((x = g('[data-apin]'))) { const a = S.d.articles[x.dataset.apin]; if (a) { const o = { ...a, pin: !a.pin }; delete o.ncm; act(() => api.put('articles', o), o.pin ? 'Đã ghim bài' : 'Đã bỏ ghim'); } return; }
  if ((x = g('[data-as]'))) return aeSave(x.dataset.as);
  if ((x = g('[data-fmt]'))) { const t = $('ae-body'), f = x.dataset.fmt; if (f === '**') insAt(t, '**', '**'); else { const s = t.value.lastIndexOf('\n', t.selectionStart - 1) + 1; t.setSelectionRange(s, s); insAt(t, f); } return; }
  if (e.target.id === 'ae-cvx') { AE.cover = ''; $('ae-cvi').hidden = true; e.target.hidden = true; return; }
  if ((x = g('[data-cr]'))) { S.reTo = x.dataset.cr; render(); requestAnimationFrame(() => { const t = $('cm-t'); if (t) { t.focus(); t.scrollIntoView({ block: 'center' }); } }); return; }
  if ((x = g('[data-cd]'))) { if (await ask('Xóa bình luận này?', 'Xóa bình luận?')) act(() => cmtApi.del(x.dataset.cd), 'Đã xóa bình luận'); }
});
document.addEventListener('change', async (e) => {
  if (e.target.id === 'ae-aud') { $('ae-rs').hidden = e.target.value !== 'roles'; return; }
  if (e.target.id === 'ae-imp' && e.target.files[0]) { await aeImport(e.target.files[0]); e.target.value = ''; return; }
  if ((e.target.id === 'ae-cover' || e.target.id === 'ae-img') && e.target.files[0]) {
    const st = $('ae-st'); st.textContent = 'Đang tải ảnh…';
    try {
      const id = await upImg(e.target.files[0]);
      if (e.target.id === 'ae-cover') { AE.cover = id; const im = $('ae-cvi'); im.src = imgUrl(id); im.hidden = false; $('ae-cvx').hidden = false; }
      else insAt($('ae-body'), `\n\n[ảnh:${id}]\n\n`);
      st.textContent = 'Đã tải ảnh';
    } catch (er) { st.textContent = ''; toast('Không tải được ảnh: ' + (er.message || 'lỗi')); }
    e.target.value = '';
  }
});
/* gửi bình luận: khóa nút trong lúc gửi để bấm nhiều lần (mạng chậm) không tạo bình luận trùng */
const cmBusy = (on) => { S.cmBusy = on; const b = document.querySelector('#cmF button[type=submit]'); if (b) { b.disabled = on; b.textContent = on ? 'Đang gửi…' : 'Gửi bình luận'; } };
document.addEventListener('submit', async (e) => {
  if (e.target.id !== 'cmF') return;
  e.preventDefault();
  if (S.cmBusy) return;
  const t = $('cm-t'), text = t.value.trim(), f = e.target; if (!text || !f.dataset.aid) return;
  const re = S.reTo || '', clear = () => { const t2 = $('cm-t'); if (t2) t2.value = ''; };
  cmBusy(true);
  const ok = await act(() => cmtApi.add({ aid: f.dataset.aid, ...(f.dataset.on === 'posts' ? { on: 'posts' } : {}), text, re }, clear), 'Đã gửi bình luận');
  cmBusy(false);
  if (ok) { S.reTo = ''; clear(); render(); }
});

function drawCal() {
  const t = today0();
  if (!S.cal) S.cal = { y: t.getFullYear(), m: t.getMonth() };
  const { y, m } = S.cal, first = new Date(y, m, 1), start = addD(first, -((first.getDay() + 6) % 7));
  const L1 = lun(first);
  $('mTitle').innerHTML = `Tháng ${m + 1}/${y}<div class="mute" style="font:14px 'Be Vietnam Pro'">Tháng ${L1.m} năm ${esc(Lunar.canChi(L1.y))}</div>`;
  const items = occ(start, 42), by = {};
  for (const o of items) (by[o.k] = by[o.k] || []).push(o);
  let h = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((d) => `<div class="wd">${d}</div>`).join('');
  for (let i = 0; i < 42; i++) {
    const d = addD(start, i), k = ymd(d), L = lun(d), its = by[k] || [];
    const kinds = [...new Set(its.map((o) => o.kind))], sc = dinfo(d).score;
    h += `<button type="button" data-day="${k}" class="${d.getMonth() !== m ? 'o' : ''} ${k === ymd(t) ? 't' : ''} ${k === S.calSel ? 's' : ''} ${L.d === 1 || L.d === 15 ? 'r' : ''}" aria-label="${dmy(k)}, ${L.d}/${L.m} âm lịch${its.length ? ', ' + its.length + ' việc' : ''}"><b>${d.getDate()}</b><span>${L.d === 1 ? L.d + '/' + L.m : L.d}</span>${sc >= 2 ? '<em class="g"></em>' : sc < 0 ? '<em class="x"></em>' : ''}${kinds.length ? `<i>${kinds.map((x) => `<u class="${x}"></u>`).join('')}</i>` : ''}</button>`;
  }
  $('mon').innerHTML = h;
  const sd = pDate(S.calSel), SL = lun(sd);
  $('dTitle').textContent = `${WD[sd.getDay()]} ${dmy(S.calSel)} · ${SL.d}/${SL.m}${SL.leap ? ' nhuận' : ''} âm lịch`;
  $('dGood').innerHTML = goodBox(sd);
  const di = occ(sd, 1);
  $('dayList').innerHTML = di.length ? di.map((o) => itemLi(o)).join('') : '<div class="empty">Không có việc gì trong ngày này.</div>';
  for (const id of ['upc', 'mine', 'mineNote', 'ics', 'addRemDay']) $(id).hidden = !S.can.remind;
  $('lichIn').hidden = S.in || S.who.out;
  for (const e of document.querySelectorAll('#v-lich .h2 h2')) if (/Sắp tới|Ghi nhớ/.test(e.textContent)) e.parentElement.hidden = !S.can.remind;
  const up = remindOcc(t, remCfg().upDays);
  $('upc').innerHTML = up.length ? up.map((o) => itemLi(o, 1)).join('') : '<div class="empty">Chưa có ngày giỗ, sự kiện hay nhắc việc nào trong 60 ngày tới. Ngày giỗ tự hiện khi phả đồ có người đã mất kèm ngày giỗ.</div>';
  $('mineNote').textContent = S.mode === 'cloud' && S.uid ? 'Chỉ mình bạn thấy các ghi nhớ này.' : 'Ghi nhớ đang lưu trên trình duyệt này.';
  const mine = Object.values(S.mine).filter((r) => r.kind !== 'prefs').sort((a, b) => (a.done ? 1 : 0) - (b.done ? 1 : 0) || String(a.date || '9').localeCompare(String(b.date || '9')));
  $('mine').innerHTML = mine.length ? mine.map((r) => `<div class="li${r.done ? ' done' : ''}"><input type="checkbox" data-done="${esc(r.id)}" ${r.done ? 'checked' : ''} aria-label="Đã xong" style="width:22px;height:22px;accent-color:var(--sel)"><div><b>${esc(r.title)}</b><small>${esc([r.date ? dmy(r.date) : '', r.date ? repLbl(r) : '', r.body].filter(Boolean).join(' · '))}</small></div><button class="b s" type="button" data-re="${esc(r.id)}">Sửa</button></div>`).join('') : '<div class="empty">Ghi lại việc cần nhớ: cúng rằm, mùng một, sinh nhật ông bà, hẹn đóng góp…</div>';
}

/* ---------- finance ---------- */
const txs = () => Object.values(S.d.tx).sort((a, b) => String(b.date).localeCompare(String(a.date)) || String(b.at).localeCompare(String(a.at)));
function fundSum(fid) { let i = 0, o = 0; for (const t of Object.values(S.d.tx)) if (!fid || t.fund === fid) { if (t.type === 'out') o += +t.amount || 0; else i += +t.amount || 0; } return { i, o, b: i - o }; }
function actSum(aid) { let v = 0, n = 0; for (const t of Object.values(S.d.tx)) if (t.act === aid && t.type !== 'out') { v += +t.amount || 0; n++; } return { v, n }; }
function crc16(s) { let c = 0xffff; for (let i = 0; i < s.length; i++) { c ^= s.charCodeAt(i) << 8; for (let j = 0; j < 8; j++) c = c & 0x8000 ? (c << 1) ^ 0x1021 : c << 1; c &= 0xffff; } return c.toString(16).toUpperCase().padStart(4, '0'); }
function vietqr(bin, acct, amount, memo) {
  const t = (id, v) => id + String(v.length).padStart(2, '0') + v;
  const mai = t('00', 'A000000727') + t('01', t('00', bin) + t('01', acct)) + t('02', 'QRIBFTTA');
  const s = t('00', '01') + t('01', amount ? '12' : '11') + t('38', mai) + t('53', '704') + (amount ? t('54', String(amount)) : '') + t('58', 'VN') + (memo ? t('62', t('08', memo)) : '') + '6304';
  return s + crc16(s);
}
function qrSvg(text) { try { const q = window.qrcode(0, 'M'); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true, alt: 'Mã QR chuyển khoản' }); } catch { return ''; } }
function recvBox(o, amount, memoSrc) {
  if (!o || !(o.rName || o.rAcct)) return '<p class="mute">Chưa ghi thông tin người nhận tiền.</p>';
  const acct = String(o.rAcct || '').replace(/\s/g, ''), memo = ascii(o.rMemo || memoSrc || '').slice(0, 40);
  const qr = o.rBank && /^\d{6,19}$/.test(acct) && window.qrcode ? qrSvg(vietqr(o.rBank, acct, amount || 0, memo)) : '';
  const rows = [['Người nhận', esc(o.rName)], ['Điện thoại', esc(o.rPhone)], ['Ngân hàng', esc(lbl(BANKS, o.rBank) || o.rBankName)], ['Số tài khoản', acct ? `<b>${esc(acct)}</b> <button type="button" class="cp2" data-copy="${esc(acct)}">Sao chép</button>` : ''], ['Chủ tài khoản', esc(o.rAcctName)], ['Nội dung', memo ? `${esc(memo)} <button type="button" class="cp2" data-copy="${esc(memo)}">Sao chép</button>` : '']].filter((r) => r[1]);
  return `<div class="recv"><dl>${rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>${qr ? `<div><div class="qr">${qr}</div><div class="mute" style="font-size:13px;text-align:center;max-width:180px;margin:4px auto 0">Quét bằng ứng dụng ngân hàng</div></div>` : ''}</div>`;
}
function drawFund() {
  const all = fundSum(), funds = Object.values(S.d.funds).sort((a, b) => (+a.order || 99) - (+b.order || 99) || a.name.localeCompare(b.name, 'vi'));
  const yr = String(new Date().getFullYear());
  let yi = 0, yo = 0; for (const t of Object.values(S.d.tx)) if (String(t.date).startsWith(yr)) t.type === 'out' ? (yo += +t.amount || 0) : (yi += +t.amount || 0);
  $('fHero').innerHTML = `<div class="card"><p style="margin:0">Tổng số dư các quỹ</p><div class="big" style="color:#fff">${money(all.b)}</div><p style="margin:6px 0 0">Thu ${money(all.i)} · chi ${money(all.o)} từ khi lập sổ. Mọi khoản thu chi đều công khai để con cháu cùng theo dõi.</p></div>
  <div class="stats"><div><b class="pos">${money(yi)}</b><span>thu năm ${yr}</span></div><div><b class="neg">${money(yo)}</b><span>chi năm ${yr}</span></div><div><b>${Object.values(S.d.tx).length}</b><span>khoản đã ghi sổ</span></div><div><b>${Object.values(S.d.pledges).length}</b><span>báo đóng góp chờ xác nhận</span></div></div>`;
  $('funds').innerHTML = funds.length ? funds.map((f) => { const s = fundSum(f.id), mx = Math.max(s.i, s.o, 1); return `<div class="card fund"><div class="row" style="justify-content:space-between"><h3>${esc(f.name)}</h3><span class="tag">${esc(lbl(FUNDK, f.kind))}</span></div><div class="bal">${money(s.b)}</div>
    <div class="io"><span class="pos">Thu ${money(s.i)}</span><span class="neg">Chi ${money(s.o)}</span></div><div class="bar" style="margin-top:6px"><i style="width:${s.i / mx * 100}%"></i></div><div class="bar" style="margin-top:4px"><i style="width:${s.o / mx * 100}%;background:var(--out)"></i></div>
    ${f.note ? `<p class="mute" style="font-size:14px;margin:8px 0 0">${esc(f.note)}</p>` : ''}<div class="row" style="margin-top:10px"><button class="b s" type="button" data-fund="${esc(f.id)}">Nộp quỹ</button>${S.can.a ? `<button class="b s" type="button" data-fe="${esc(f.id)}">Sửa</button>` : ''}</div></div>`; }).join('')
    : `<div class="empty" style="grid-column:1/-1">Chưa có quỹ nào.${S.can.a ? ' <button class="b p s" type="button" id="seedFunds">Tạo quỹ khuyến học, hương hỏa và xây dựng</button>' : ''}</div>`;
  const acts = Object.values(S.d.acts).sort((a, b) => (a.status === 'closed') - (b.status === 'closed') || String(b.start).localeCompare(String(a.start)));
  $('acts').innerHTML = acts.length ? acts.map((a) => a.status === 'closed' ? actCard(a).replace('class="card act" style="border-color:var(--ac)"', 'class="card act" style="opacity:.75"').replace('Xem và đóng góp', 'Xem kết quả (đã kết thúc)') : actCard(a)).join('') : '<div class="empty" style="grid-column:1/-1">Chưa có hoạt động nào. Khi họ tổ chức giỗ tổ, trao thưởng khuyến học hay tu bổ nhà thờ, tạo một hoạt động để ghi người nhận tiền và theo dõi đóng góp.</div>';
  const pend = Object.values(S.d.pledges).sort((a, b) => String(b.at).localeCompare(String(a.at)));
  $('pend').innerHTML = pend.length ? `<div class="h2"><h2>Báo đóng góp chờ thủ quỹ xác nhận</h2></div><div class="lst">${pend.map((p) => `<div class="li"><span class="k"></span><div><b>${esc(p.name)} · ${money(p.amount)}</b><small>${esc([(S.d.acts[p.act] || S.d.funds[p.fund] || {}).name, p.method === 'tm' ? 'Tiền mặt' : 'Chuyển khoản', dmy(p.date), p.note].filter(Boolean).join(' · '))}</small></div>${S.can.a ? `<button class="b p s" type="button" data-ok="${esc(p.id)}">Xác nhận</button><button class="b s d" type="button" data-no="${esc(p.id)}">Bỏ</button>` : ''}</div>`).join('')}</div>` : '';
  const fs = $('lf'), fv = fs.value;
  fs.innerHTML = '<option value="">Tất cả quỹ</option>' + funds.map((f) => `<option value="${esc(f.id)}">${esc(f.name)}</option>`).join('');
  fs.value = funds.some((f) => f.id === fv) ? fv : '';
  const ys = [...new Set(Object.values(S.d.tx).map((t) => String(t.date).slice(0, 4)).filter((x) => /^\d{4}$/.test(x)))].sort().reverse(), yv = $('ly').value;
  $('ly').innerHTML = '<option value="">Mọi năm</option>' + ys.map((y) => `<option>${y}</option>`).join('');
  $('ly').value = ys.includes(yv) ? yv : '';
  drawLedger();
  const hon = {};
  for (const t of Object.values(S.d.tx)) if (t.type !== 'out' && t.who) { const k = norm(t.who); hon[k] = hon[k] || { n: t.who, v: 0, c: 0 }; hon[k].v += +t.amount || 0; hon[k].c++; }
  const hl = Object.values(hon).sort((a, b) => b.v - a.v).slice(0, 20);
  $('honor').innerHTML = hl.length ? hl.map((h) => `<li><span>${esc(h.n)} <small style="opacity:.8">(${h.c} lần)</small></span><b>${money(h.v)}</b></li>`).join('') : '<li>Chưa có khoản đóng góp nào.</li>';
  const khf = new Set(funds.filter((f) => f.kind === 'khuyenhoc').map((f) => f.id));
  const kh = txs().filter((t) => t.type === 'out' && khf.has(t.fund)).slice(0, 30);
  $('kh').innerHTML = kh.length ? kh.map((t) => `<div class="li"><span class="k"></span><div><b>${esc(t.who || 'Học sinh')}</b><small>${esc([t.purpose, t.note, dmy(t.date)].filter(Boolean).join(' · '))}</small></div><span class="when">${money(t.amount)}</span></div>`).join('') : '<div class="empty">Chưa có khoản trao thưởng nào.</div>';
}
function ledgerRows() {
  const f = $('lf').value, ty = $('lt').value, y = $('ly').value, q = norm($('lq').value);
  return txs().filter((t) => (!f || t.fund === f) && (!ty || (ty === 'out' ? t.type === 'out' : t.type !== 'out')) && (!y || String(t.date).startsWith(y)) && (!q || norm([t.who, t.purpose, t.note].join(' ')).includes(q)));
}
let ledN = 100;
function drawLedger() {
  const rs = ledgerRows();
  let i = 0, o = 0; for (const t of rs) t.type === 'out' ? (o += +t.amount || 0) : (i += +t.amount || 0);
  $('ledSum').innerHTML = `<span>Thu <b class="pos">${money(i)}</b></span><span>Chi <b class="neg">${money(o)}</b></span><span>Chênh lệch <b>${money(i - o)}</b></span><span class="mute">${rs.length} khoản</span>`;
  $('led').innerHTML = `<thead><tr><th>Ngày</th><th>Nội dung</th><th>Người nộp / nhận</th><th>Quỹ</th><th class="n">Số tiền</th></tr></thead><tbody>${rs.slice(0, ledN).map((t) => `<tr${S.can.a ? ` data-tx="${esc(t.id)}" style="cursor:pointer"` : ''}><td>${esc(dmy(t.date))}</td><td>${esc(t.purpose || (t.type === 'out' ? 'Chi' : 'Thu'))}${t.note ? `<div class="mute" style="font-size:14px">${esc(t.note)}</div>` : ''}</td><td>${esc(t.who)}</td><td>${esc((S.d.funds[t.fund] || {}).name || '')}</td><td class="n ${t.type === 'out' ? 'neg' : 'pos'}">${t.type === 'out' ? '−' : '+'}${money(t.amount)}</td></tr>`).join('')}${rs.length ? '' : '<tr><td colspan="5" class="mute">Chưa có khoản thu chi nào.</td></tr>'}${rs.length > ledN ? `<tr><td colspan="5"><button class="b s" type="button" id="more">Xem thêm ${rs.length - ledN} khoản</button></td></tr>` : ''}</tbody>`;
}

/* ---------- more ---------- */
function personOpts(sel, blank) {
  const ps = Object.values(P()).sort((a, b) => a.name.localeCompare(b.name, 'vi'));
  return `<option value="">${blank}</option>` + ps.map((p) => `<option value="${esc(p.id)}"${p.id === sel ? ' selected' : ''}>${esc(p.name)}${p.born ? ' (' + esc(p.born) + ')' : ''} · đời ${gen(p)}</option>`).join('');
}
function drawMore() {
  $('mdSeg').innerHTML = MD.map(([v, l]) => `<button type="button" data-md="${v}" class="${S.md === v ? 'on' : ''}">${ICO[v]}<span>${l}</span></button>`).join('');
  $('fsSeg').innerHTML = FS.map(([v, l]) => `<button type="button" data-fs="${v}" class="${S.fs === v ? 'on' : ''}" style="font-size:${Math.round(15 * v)}px">${l}</button>`).join('');
  $('skins').innerHTML = SKINS.map(([k, n, c]) => `<button type="button" data-skin="${k}" class="${curSkin() === k ? 'on' : ''}"><div class="sw" style="background:${c[0]}">${c.slice(1).map((x) => `<u style="background:${x}"></u>`).join('')}</div><span>${n}</span></button>`).join('');
  const ae = document.activeElement;
  if (ADMSUB.includes(S.sub) && !S.can.users) S.sub = '';
  if (S.sub && !SUBS.some(([k]) => k === S.sub)) S.sub = '';
  $('hub').hidden = !!S.sub; if (!S.sub) drawHub();
  $('subh').hidden = !S.sub; $('subt').textContent = ADMSUB.includes(S.sub) ? '' : lbl(SUBS, S.sub);
  for (const [k] of SUBS) $('s-' + k).hidden = k !== S.sub;
  if (S.sub === 'tv') drawMembers(); else if (S.sub === 'vt') drawMatrix(); else if (S.sub === 'nl') drawRemCfg(); else if (S.sub === 'ch') drawSiteCfg();
  const k1 = $('k1').value, k2 = $('k2').value;
  if (ae !== $('k1')) $('k1').innerHTML = personOpts(k1 || S.me, 'Người thứ nhất');
  if (ae !== $('k2')) $('k2').innerHTML = personOpts(k2, 'Người thứ hai');
  drawKin();
  const by = {}; for (const p of Object.values(P())) { const g = gen(p); by[g] = by[g] || { n: 0, m: 0, f: 0, a: 0 }; by[g].n++; p.gender === 'f' ? by[g].f++ : by[g].m++; if (!p.dead) by[g].a++; }
  const mx = Math.max(1, ...Object.values(by).map((x) => x.n));
  $('gstat').innerHTML = Object.keys(by).length ? Object.keys(by).sort((a, b) => a - b).map((g) => `<div class="gbar"><span>Đời ${g}</span><div class="bar" title="${by[g].m} nam, ${by[g].f} nữ"><i style="width:${by[g].n / mx * 100}%"></i></div><b>${by[g].n}</b></div>`).join('') + `<p class="mute" style="margin:10px 0 0;font-size:14px">Tính cả dâu, rể. ${Object.values(P()).filter((p) => p.gender === 'f').length} nữ, ${Object.values(P()).filter((p) => p.gender !== 'f').length} nam.</p>` : '<p class="mute" style="margin:0">Chưa có dữ liệu.</p>';
  const m = S.meta || {};
  $('metaBox').innerHTML = `<dl style="display:grid;grid-template-columns:auto minmax(0,1fr);gap:6px 14px;margin:0"><dt class="mute">Dòng họ</dt><dd style="margin:0">${esc(fam())}</dd><dt class="mute">Chi, ngành</dt><dd style="margin:0">${esc(br() || 'Chưa ghi')}</dd><dt class="mute">Quê quán</dt><dd style="margin:0">${esc(m.origin || 'Chưa ghi')}</dd><dt class="mute">Lời giới thiệu</dt><dd style="margin:0;white-space:pre-wrap">${esc(m.intro || 'Chưa ghi')}</dd></dl>`;
}
/* Tiện ích: các nhóm chức năng, chọn ô để mở trang tương ứng */
const HI = {
  lich: '<path d="M4 6h16v15H4zM4 10h16M8 3v4M16 3v4"/>', nho: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10 20a2 2 0 0 0 4 0"/>',
  quy: '<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>', qr: '<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4v-3"/>',
  xh: '<circle cx="8" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M2 20c0-3.3 2.7-6 6-6s6 2.7 6 6M14 15.5c.9-.6 1.9-1 3-1 2.8 0 5 2.2 5 5"/>', tk: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  tranh: '<rect x="3" y="4" width="18" height="16" rx="1"/><path d="M7 8h10M9 12h6M8 16h8"/>', tkh: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
  gd: '<path d="M4 20l5-14 5 14M6 15h6M15 20l3-8 3 8M16 17.5h4"/>', app: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
  tv: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c.8-3.5 3.6-5.5 7-5.5s6.2 2 7 5.5M16 4.5a3.5 3.5 0 0 1 0 7M18 14.8c2 .7 3.4 2.6 4 5.2"/>', vt: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  nl: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M5 3L2 6M19 3l3 3"/>', ch: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'
};
function drawHub() {
  const soon = S.perm.remind ? remindOcc(today0(), remCfg().alertDays + 1).length : 0, pc = S.can.users ? pendingCount() : 0;
  const t = (href, ic, b, sm, extra = '') => `<a href="${href}"${extra}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${HI[ic]}</svg><span><b>${b}</b><small>${sm}</small></span></a>`;
  const G = [
    ['Quỹ họ', [S.perm.seeFund && t('#quy', 'quy', 'Quỹ họ, sổ thu chi', 'Số dư các quỹ, thu chi công khai'), S.perm.seeFund && t('#quy', 'qr', 'Đóng góp, quét QR', 'Các đợt vận động, chuyển khoản')]],
    ['Dòng họ', [S.perm.seeTree && t('#cay', 'tranh', 'Tranh phả đồ', 'Xem và tải ảnh phả đồ để in', ' data-tranh="1"'), t('#them-xh', 'xh', 'Tra cách xưng hô', 'Hai người trong họ gọi nhau thế nào'), t('#them-tke', 'tk', 'Thống kê theo đời', 'Số người mỗi đời, nam nữ')]],
    ['Cá nhân', [t('#tk', 'tkh', 'Tài khoản', S.in ? 'Hồ sơ, mật khẩu, thông báo' : 'Đăng nhập thành viên'), S.perm.remind && t('#lich', 'nho', 'Ghi nhớ của tôi' + (soon ? `<em>${soon}</em>` : ''), 'Nhắc việc riêng, cúng rằm, sinh nhật'), t('#them-gd', 'gd', 'Giao diện, cỡ chữ', 'Sáng tối, chữ to, màu giao diện'), canInstall() && `<button type="button" data-inst="1"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${HI.app}</svg><span><b>Cài ứng dụng</b><small>Đưa gia phả lên màn hình chính</small></span></button>`]],
    ['Quản trị', S.can.users ? [t('#them-tv', 'tv', 'Thành viên' + (pc ? `<em>${pc}</em>` : ''), 'Cấp tài khoản, duyệt đăng ký'), t('#them-vt', 'vt', 'Vai trò, phân quyền', 'Nhóm nào được xem, được làm gì'), t('#them-nl', 'nl', 'Cấu hình nhắc lịch', 'Báo trước mấy ngày, nhắc những gì'), t('#them-ch', 'ch', 'Thông tin dòng họ', 'Lời giới thiệu, cấu hình trang, dữ liệu')] : []]
  ];
  $('hub').innerHTML = G.map(([h, xs]) => { xs = xs.filter(Boolean); return xs.length ? `<section class="hubg"><h3>${h}</h3><div class="hubt">${xs.join('')}</div></section>` : ''; }).join('');
}
function drawKin() {
  const a = $('k1').value, b = $('k2').value, A = P()[a], B = P()[b];
  if (!A || !B) { $('kOut').textContent = 'Chọn hai người để xem họ xưng hô với nhau thế nào.'; return; }
  const x = kin(a, b), y = kin(b, a);
  $('kOut').innerHTML = x ? `<b>${esc(B.name)}</b> gọi <b>${esc(A.name)}</b> là <b style="color:var(--sel)">${esc(x)}</b>.<br><b>${esc(A.name)}</b> gọi <b>${esc(B.name)}</b> là <b style="color:var(--sel)">${esc(y)}</b>.` : 'Hai người này chưa nối được với nhau trong phả đồ.';
}

/* ---------- account & admin ---------- */
const pendingCount = () => siteCfg().autoApprove ? 0 : Object.keys(S.d.members).filter((id) => !S.d.roles[id]).length;
function drawAcct() {
  const nm = myName();
  $('acI').textContent = S.in ? (nm || roleName(S.realRole)).trim().slice(0, 1).toUpperCase() : '?';
  $('acN').innerHTML = S.in ? `${esc(nm || 'Tài khoản')}<small>${esc(roleName(S.role))}${S.preview ? ' (xem thử)' : ''}</small>` : 'Đăng nhập<small>Khách</small>';
}
const myName = () => (myMember() || {}).name || S.names[S.who.uid] || (S.mode === 'local' ? 'Chế độ thử' : '');
function memberState() {
  const m = myMember(), r = S.d.roles[S.who.uid];
  if (approved()) return 'ok';
  if (r && r.role === 'guest') return 'denied';
  if (m) return 'pend';
  return 'none';
}
function regForm(m, title) {
  return `<form class="frm" id="regF"><h3 style="grid-column:1/-1;font-size:20px">${esc(title)}</h3>
  <label class="w">Họ và tên trong dòng họ<input id="r-name" maxlength="80" value="${esc(m.name || '')}" required></label>
  <label class="w">Bạn là ai trong phả đồ<select id="r-pid">${personOpts(m.pid || '', 'Chưa có trong phả đồ')}</select></label>
  <label>Chi, phái<input id="r-branch" maxlength="80" value="${esc(m.branch || '')}" placeholder="vd. Chi trưởng"></label>
  <label>Điện thoại<input id="r-phone" maxlength="30" value="${esc(m.phone || '')}"></label>
  <label class="w">Lời nhắn cho trưởng họ<textarea id="r-msg" rows="2" maxlength="500">${esc(m.msg || '')}</textarea></label>
  <div class="row" style="grid-column:1/-1;justify-content:flex-end"><button class="b p" type="submit">${m.name || S.in ? 'Lưu hồ sơ' : 'Gửi đăng ký'}</button></div></form>`;
}
const STEPS = ['Đăng ký', 'Trưởng họ duyệt', 'Đăng nhập'];
const steps = (n) => `<ol class="steps">${STEPS.map((t, i) => `<li class="${i < n ? 'done' : i === n ? 'now' : ''}"><b>${i + 1}</b>${t}</li>`).join('')}</ol>`;
function drawAcctPage() {
  const site = siteCfg(), m = myMember(), real = S.realRole, nm = myName();
  const contact = site.contactName || site.contactPhone ? `<p style="margin:8px 0 0">Liên hệ: <b>${esc(site.contactName)}</b>${site.contactPhone ? ' · ' + esc(site.contactPhone) : ''}</p>` : '';
  const guestLink = `<p style="margin:16px 0 0;text-align:center"><button class="lnk" type="button" id="asGuest">Tiếp tục xem với tư cách khách</button><br><small class="mute">Khách chỉ xem phả đồ và tin chung, không xem tài chính, không nhận nhắc lịch.</small></p>`;
  let h = '';
  if (S.who.out) {
    $('tkWho').innerHTML = `<div class="who"><div class="ai">?</div><div style="flex:1"><h3 style="font-size:24px">Chưa đăng nhập Claude</h3></div></div>`;
    h = `<div class="lock" style="margin-top:16px"><div><b>Bạn cần đăng nhập tài khoản Claude.</b><p style="margin:4px 0 0">Đăng nhập claude.ai rồi mở lại đường link gia phả để đăng ký, đăng nhập hoặc xem với tư cách khách.</p>${contact}</div></div>`;
  } else if (S.in) {
    $('tkWho').innerHTML = `<div class="who"><div class="ai">${esc((nm || roleName(real)).slice(0, 1).toUpperCase())}</div><div class="wi"><h3>${esc(nm || 'Tài khoản của bạn')}</h3>
    <div class="row"><span class="role">${esc(S.who.owner ? 'Chủ trang · Quản trị' : roleName(real))}</span>${S.mode === 'srv' && S.srvMe && S.srvMe.uid ? `<span class="mute">Tên đăng nhập: <b>${esc(S.srvMe.uid)}</b></span>` : ''}</div></div>
    <button class="b lo" type="button" id="logout" aria-label="Đăng xuất" title="Đăng xuất"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l-5-5 5-5M5 12h11"/></svg></button></div>`;
    h += `<div class="card" style="margin-top:16px">${regForm(m || {}, m ? 'Hồ sơ thành viên' : 'Liên kết bạn với phả đồ')}</div>`;
    if (S.can.remind) {
      const pf = prefs();
      h += `<div class="h2"><h2>Nhắc lịch của tôi</h2></div><div class="card"><form class="frm" id="pfF">
      <label class="w">Nhắc ngày giỗ<select id="p-gio"><option value="all">Tất cả ngày giỗ trong họ</option><option value="direct">Chỉ tổ tiên trực hệ của tôi</option><option value="off">Không nhắc</option></select></label>
      <label class="c w"><input type="checkbox" id="p-ev"${pf.ev ? ' checked' : ''}> Nhắc họp họ, lễ và sự kiện của họ</label>
      <label class="c w"><input type="checkbox" id="p-act"${pf.act ? ' checked' : ''}> Nhắc hạn đóng góp</label>
      <label class="c w"><input type="checkbox" id="p-art"${pf.art !== false ? ' checked' : ''}> Báo bài viết mới và bình luận trả lời tôi</label>
      <p class="mute" style="grid-column:1/-1;margin:0;font-size:14px">Trưởng họ đặt khung chung (báo trước ${remCfg().alertDays} ngày, danh sách ${remCfg().upDays} ngày). "Chỉ tổ tiên trực hệ" cần bạn đã chọn mình trong phả đồ. Giao diện bạn chọn ở mục Thêm cũng được nhớ theo tài khoản.</p>
      <div class="row" style="grid-column:1/-1;justify-content:flex-end"><button class="b p" type="submit">Lưu</button></div></form></div>`;
      h += pushBox();
    }
    if (S.mode === 'srv') h += `<div class="h2"><h2>Mật khẩu</h2></div><div class="card">${pwForm(false)}</div>`;
    if (real === 'admin') h += `<div class="h2"><h2>Xem thử trang như</h2></div><div class="card"><div class="row"><select class="q" id="pv">${ROLES.map(([k, l]) => `<option value="${k === 'admin' ? '' : k}"${(S.preview || '') === (k === 'admin' ? '' : k) ? ' selected' : ''}>${l}</option>`).join('')}</select><span class="mute">Chỉ đổi cách hiển thị trên máy bạn, để kiểm tra mỗi nhóm thấy gì.</span></div></div>`;
  } else if (S.mode === 'srv') {
    if (S.srvMe && S.srvMe.must) {
      $('tkWho').innerHTML = `<div class="who"><div class="ai">${esc((S.srvMe.name || '?').slice(0, 1).toUpperCase())}</div><div style="flex:1"><h3 style="font-size:24px">${esc(S.srvMe.name || S.srvMe.uid)}</h3><div class="mute">Tên đăng nhập: ${esc(S.srvMe.uid)}</div></div></div>`;
      h = `<div class="card" style="margin-top:16px">${pwForm(true)}</div>`;
    } else {
      $('tkWho').innerHTML = `<div class="tkh"><h3>Đăng nhập gia phả</h3><p class="mute">Thành viên đăng nhập để nhận nhắc lịch riêng, ghi nhớ, xưng hô với từng người và xem sổ quỹ.</p></div>`;
      h = `<div class="card tkc"><form class="frm" id="srvIn">
        <label class="w">Tên đăng nhập<input id="si-u" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="vd. dungpt" required></label>
        <label class="w">Mật khẩu<input id="si-p" type="password" autocomplete="current-password" required></label>
        <div style="grid-column:1/-1"><button class="b p wide" type="submit">Đăng nhập</button></div>
        <p class="mute" style="grid-column:1/-1;margin:0;font-size:14px">Tài khoản do trưởng họ cấp. Tên đăng nhập là tên gọi viết liền không dấu, thêm chữ cái đầu của họ và tên đệm. Ví dụ Phạm Tuấn Dũng là <b>dungpt</b>. Lần đầu đăng nhập bằng mật khẩu <b>123456</b>, sau đó đổi mật khẩu riêng.</p></form>${contact}</div>${guestLink}`;
    }
  } else {
    const st = memberState();
    $('tkWho').innerHTML = `<div class="tkh"><h3>Đăng nhập gia phả</h3><p class="mute">Thành viên đã được trưởng họ duyệt đăng nhập để nhận nhắc lịch riêng, ghi nhớ, xưng hô với từng người và xem sổ quỹ.</p>${steps(st === 'ok' ? 2 : st === 'pend' ? 1 : 0)}</div>`;
    const tab = S.tkTab;
    h = `<div class="seg tkt" role="tablist"><button type="button" data-tk="in" class="${tab === 'in' ? 'on' : ''}">Đăng nhập</button><button type="button" data-tk="reg" class="${tab === 'reg' ? 'on' : ''}">Đăng ký</button></div><div class="card tkc">`;
    const acc = `<div class="who" style="margin-bottom:12px;flex-wrap:nowrap"><div class="ai" style="width:48px;height:48px;font-size:22px">${esc((nm || '?').slice(0, 1).toUpperCase())}</div><div><b>${esc(nm || 'Tài khoản Claude của bạn')}</b><div class="mute" style="font-size:14px">Đăng nhập bằng tài khoản Claude, không cần mật khẩu riêng.</div></div></div>`;
    if (tab === 'in') {
      h += acc;
      if (st === 'ok') h += `<button class="b p wide" type="button" id="login">Đăng nhập</button>`;
      else if (st === 'pend') h += `<div class="lock"><div><b>Hồ sơ đăng ký của bạn đang chờ trưởng họ duyệt.</b><p style="margin:4px 0 0">Khi được duyệt, quay lại đây bấm Đăng nhập.</p>${contact}</div></div>`;
      else if (st === 'denied') h += `<div class="lock"><div><b>Tài khoản này chưa được cấp quyền thành viên.</b>${contact}</div></div>`;
      else h += `<p style="margin:0 0 12px">Tài khoản này chưa đăng ký thành viên dòng họ.</p><button class="b p wide" type="button" data-tk="reg">Đăng ký thành viên</button>`;
    } else {
      if (m) h += `${st === 'pend' ? '<p style="margin:0 0 12px"><b>Đã gửi đăng ký, đang chờ duyệt.</b> Bạn vẫn sửa được hồ sơ bên dưới.</p>' : ''}${regForm(m, 'Hồ sơ đăng ký')}`;
      else if (!S.who.canW) h += `<div class="lock"><div><b>Bạn chưa được mời vào trang gia phả.</b><p style="margin:4px 0 0">Nhờ trưởng họ mời tài khoản Claude của bạn với quyền đóng góp (Contributor), rồi quay lại đây để đăng ký.</p>${site.guestNote ? `<p style="margin:8px 0 0;white-space:pre-wrap">${esc(site.guestNote)}</p>` : ''}${contact}</div></div>`;
      else if (!site.allowReg) h += `<div class="lock"><div><b>Dòng họ đang tạm dừng nhận đăng ký.</b>${contact}</div></div>`;
      else h += `<p class="mute" style="margin:0 0 12px">${site.autoApprove ? 'Đăng ký xong là đăng nhập được ngay.' : 'Trưởng họ sẽ xem hồ sơ, duyệt và giao vai trò cho bạn.'}</p>${regForm({}, 'Tạo tài khoản thành viên')}`;
    }
    h += `</div>${guestLink}`;
  }
  const ae = document.activeElement;
  if (!(ae && $('tkBody').contains(ae) && ae.matches('input,textarea,select'))) {
    $('tkBody').innerHTML = h;
    const g = $('p-gio'); if (g) g.value = prefs().gio;
  }
}
function drawMembers() {
  $('addMem').textContent = S.mode === 'srv' ? 'Cấp tài khoản' : 'Thêm theo tài khoản';
  const ids = [...new Set([...Object.keys(S.d.members), ...Object.keys(S.d.roles)])];
  names(ids);
  const auto = siteCfg().autoApprove, q = norm($('mq').value);
  const rows = ids.map((id) => { const m = S.d.members[id] || {}, r = S.d.roles[id]; return { id, m, r, pend: !r && !auto }; })
    .filter((x) => (S.mf === 'all' || x.pend) && (!q || norm([S.names[x.id], x.m.name, x.m.branch, x.m.phone].join(' ')).includes(q)))
    .sort((a, b) => (b.pend - a.pend) || String(b.m.at || '').localeCompare(String(a.m.at || '')));
  $('mf').innerHTML = [['pend', `Chờ duyệt (${pendingCount()})`], ['all', `Tất cả (${ids.length})`]].map(([k, l]) => `<button type="button" data-mf="${k}" class="${S.mf === k ? 'on' : ''}">${l}</button>`).join('');
  $('mt').innerHTML = `<thead><tr><th>Tài khoản</th><th>Trong dòng họ</th><th>Điện thoại</th><th>Vai trò</th><th></th></tr></thead><tbody>${rows.map(({ id, m, r, pend }) => {
    const self = id === S.who.uid && S.who.owner, pp = P()[m.pid];
    const su = S.mode === 'srv' ? (S.srvUsers || {})[id] : null;
    return `<tr><td><b>${esc(S.names[id] || 'Tài khoản')}</b>${su ? `<div class="mute" style="font-size:13px">Tên đăng nhập: ${esc(id)}${su.must ? ' · chưa đổi mật khẩu' : ''}</div>` : ''}${m.at ? `<div class="mute" style="font-size:13px">Đăng ký ${esc(dmy(String(m.at).slice(0, 10)))}</div>` : ''}${m.last ? `<div class="mute" style="font-size:13px">Đăng nhập lần cuối ${esc(dmy(String(m.last).slice(0, 10)))}</div>` : ''}</td>
    <td>${esc(m.name || '')}${pp ? `<div class="mute" style="font-size:13px">${esc(pp.name)} · đời ${gen(pp)}</div>` : ''}${m.branch ? `<div class="mute" style="font-size:13px">${esc(m.branch)}</div>` : ''}${m.msg ? `<div style="font-size:14px;font-style:italic">“${esc(m.msg)}”</div>` : ''}</td>
    <td>${esc(m.phone || '')}</td>
    <td>${self ? '<span class="role">Chủ trang</span>' : `<select class="q" data-role="${esc(id)}" aria-label="Vai trò">${pend ? '<option value="">Chờ duyệt</option>' : ''}${ROLES.map(([k, l]) => `<option value="${k}"${r && r.role === k ? ' selected' : ''}${!r && !pend && k === 'member' ? ' selected' : ''}>${l}</option>`).join('')}</select>`}</td>
    <td>${self ? '' : `<div class="row">${pend ? `<button class="b p s" type="button" data-ok-m="${esc(id)}">Duyệt</button>` : ''}${su ? `<button class="b s" type="button" data-rs-m="${esc(id)}">Đặt lại mật khẩu</button>` : ''}<button class="b s d" type="button" data-del-m="${esc(id)}">Xóa</button></div>`}</td></tr>`;
  }).join('') || `<tr><td colspan="5" class="mute">${S.mf === 'pend' ? 'Không có ai đang chờ duyệt.' : 'Chưa có thành viên nào đăng ký.'}</td></tr>`}</tbody>`;
}
let mxDirty = false, remDirty = false, siteDirty = false;
function drawMatrix() {
  if (mxDirty) return;
  const over = cfg('roles').perms || {};
  $('mx').innerHTML = `<thead><tr><th>Quyền</th>${ROLES.map(([, l]) => `<th>${esc(l.replace(' (trưởng họ)', ''))}</th>`).join('')}</tr></thead><tbody>${PERMS.map(([k, l]) => `<tr><td>${esc(l)}</td>${ROLES.map(([r]) => {
    const lock = r === 'admin' || (r === 'guest' && (WRITE.includes(k) || k === 'seeContacts' || k === 'seeFund'));
    const v = r === 'admin' ? T : lock ? F : (over[r] && k in over[r] ? !!over[r][k] : DEFP[r][k]);
    return `<td><input type="checkbox" id="mx-${r}-${k}" aria-label="${esc(l)}: ${esc(r)}"${v ? ' checked' : ''}${lock ? ' disabled' : ''}></td>`;
  }).join('')}</tr>`).join('')}</tbody>`;
}
function drawRemCfg() {
  if (remDirty) return;
  const c = remCfg();
  $('remCfg').innerHTML = `<label>Báo trên thanh nhắc trước (ngày)<input id="c-alertDays" type="number" min="0" max="14" value="${esc(c.alertDays)}"></label>
  <label>Danh sách "Sắp tới" dài (ngày)<input id="c-upDays" type="number" min="7" max="365" value="${esc(c.upDays)}"></label>
  <label class="c w"><input type="checkbox" id="c-gio"${c.gio ? ' checked' : ''}> Nhắc ngày giỗ (lấy từ phả đồ, đổi âm sang dương)</label>
  <label class="c w"><input type="checkbox" id="c-ev"${c.ev ? ' checked' : ''}> Nhắc họp họ, lễ, sự kiện có ngày trên bảng tin</label>
  <label class="c w"><input type="checkbox" id="c-act"${c.act ? ' checked' : ''}> Nhắc ngày tổ chức và hạn đóng góp của hoạt động</label>
  <label class="w">Báo trước trong tệp lịch điện thoại<select id="c-lead"><option value="15">9 giờ sáng hôm trước</option><option value="39">9 giờ sáng trước 2 ngày</option><option value="-8">8 giờ sáng ngày diễn ra</option></select></label>
  <p class="mute" style="grid-column:1/-1;margin:0;font-size:14px">Áp dụng cho mọi thành viên; mỗi người có thể tắt bớt trong trang Tài khoản. Khách không bao giờ nhận nhắc lịch.</p>
  <div class="row" style="grid-column:1/-1;justify-content:flex-end"><button class="b p" type="submit">Lưu cấu hình nhắc lịch</button></div>`;
  $('c-lead').value = String(c.lead);
}
function drawSiteCfg() {
  const m = S.meta || {};
  $('metaBox').innerHTML = `<dl class="kv"><dt>Dòng họ</dt><dd>${esc(fam())}</dd><dt>Chi, ngành</dt><dd>${esc(br() || 'Chưa ghi')}</dd><dt>Quê quán</dt><dd>${esc(m.origin || 'Chưa ghi')}</dd><dt>Lời giới thiệu</dt><dd style="white-space:pre-wrap">${esc(m.intro || 'Chưa ghi')}</dd></dl>`;
  const legacy = Object.values(P()).filter((p) => p.phone || p.place).length;
  $('migC').hidden = !legacy; $('migC').textContent = `Bảo mật điện thoại, nơi ở của ${legacy} người`;
  if (siteDirty) return;
  const c = siteCfg();
  $('siteCfg').innerHTML = `<label class="c w"><input type="checkbox" id="g-allowReg"${c.allowReg ? ' checked' : ''}> Cho phép người được mời tự đăng ký thành viên</label>
  <label class="c w"><input type="checkbox" id="g-autoApprove"${c.autoApprove ? ' checked' : ''}> Tự duyệt người đăng ký thành Thành viên</label>
  <label>Giao diện mặc định<select id="g-skin"><option value="">Từ đường</option>${SKINS.slice(1).map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select></label>
  <label>Cách hiển thị phả đồ mặc định<select id="g-layout"><option value="">Cây dọc</option><option value="h">Cây ngang</option><option value="pk">Phả ký</option><option value="g">Theo đời</option><option value="t">Tranh phả đồ</option></select></label>
  <label>Người liên hệ (trưởng ban liên lạc)<input id="g-contactName" maxlength="80" value="${esc(c.contactName)}"></label>
  <label>Điện thoại liên hệ<input id="g-contactPhone" maxlength="30" value="${esc(c.contactPhone)}"></label>
  <label class="w">Lời nhắn hiện cho khách<textarea id="g-guestNote" rows="2" maxlength="600">${esc(c.guestNote)}</textarea></label>
  <div class="row" style="grid-column:1/-1;justify-content:flex-end"><button class="b p" type="submit">Lưu cấu hình trang</button></div>`;
  $('g-skin').value = c.skin || ''; $('g-layout').value = c.layout || '';
}
async function userSearch() {
  if (S.mode === 'srv') {
    sheet(`<form class="frm" id="nuF"><h3 style="grid-column:1/-1;font-size:22px">Cấp tài khoản mới</h3>
      <label class="w">Người trong phả đồ<select id="nu-pid">${personOpts('', 'Chưa có trong phả đồ')}</select></label>
      <label class="w">Họ và tên<input id="nu-name" maxlength="80" required></label>
      <label>Tên đăng nhập<input id="nu-uid" maxlength="40" pattern="[a-z0-9]{2,40}" autocapitalize="none" required></label>
      <label>Vai trò<select id="nu-role">${ROLES.filter(([k]) => k !== 'guest').map(([k, l]) => `<option value="${k}"${k === 'member' ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
      <p class="mute" style="grid-column:1/-1;margin:0;font-size:14px">Mật khẩu ban đầu là 123456. Người dùng phải đổi mật khẩu ở lần đăng nhập đầu tiên.</p>
      <div class="row" style="grid-column:1/-1;justify-content:flex-end"><button class="b p" type="submit">Tạo tài khoản</button></div></form>`);
    const fill = () => { const p = P()[$('nu-pid').value]; if (p) { $('nu-name').value = p.name; } $('nu-uid').value = srvUname($('nu-name').value); };
    $('nu-pid').addEventListener('change', fill); $('nu-name').addEventListener('input', () => { $('nu-uid').value = srvUname($('nu-name').value); });
    return;
  }
  if (!userCap || !userCap.search) return toast('Chỉ dùng được khi trang chạy trên claude.ai.');
  sheet(`<h3 style="font-size:22px;margin-bottom:10px">Thêm thành viên theo tài khoản</h3><input class="q" id="us" type="search" placeholder="Gõ tên người cần thêm" style="width:100%"><div class="lst" id="usr" style="margin-top:10px"></div><p class="mute" style="font-size:14px">Chỉ tìm được người đã được chia sẻ trang hoặc cùng tổ chức với bạn.</p>`);
  const run = async () => {
    let hits = [];
    try { const r = await userCap.search($('us').value.trim()); hits = Array.isArray(r) ? r : (r && (r.results || r.users)) || []; } catch {}
    $('usr').innerHTML = hits.length ? hits.map((h) => `<div class="li"><div><b>${esc(h.name || 'Không rõ tên')}</b>${S.d.roles[h.id] ? `<small>Đang là ${esc(roleName(S.d.roles[h.id].role))}</small>` : ''}</div><select class="q" id="ur-${esc(h.id)}">${ROLES.filter(([k]) => k !== 'guest').map(([k, l]) => `<option value="${k}"${k === 'member' ? ' selected' : ''}>${l}</option>`).join('')}</select><button class="b p s" type="button" data-ua="${esc(h.id)}">Thêm</button></div>`).join('') : '<div class="mute">Không tìm thấy.</div>';
  };
  $('us').addEventListener('input', run); $('us').addEventListener('focus', run, { once: true }); $('us').focus(); run();
}

/* ================= dialogs ================= */
let fState = null;
function form(title, fields, vals, onSave, opt = {}) {
  vals = vals || {};
  fState = { fields, onSave, photo: undefined };
  const inp = (f) => {
    const id = 'f-' + f.k, v = vals[f.k] ?? f.def ?? '';
    if (f.t === 'sel') return `<select id="${id}">${f.o.map(([k, l]) => `<option value="${esc(k)}"${String(v) === String(k) ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
    if (f.t === 'area') return `<textarea id="${id}" rows="3" maxlength="4000">${esc(v)}</textarea>`;
    if (f.t === 'chk') return `<input id="${id}" type="checkbox"${v ? ' checked' : ''}>`;
    if (f.t === 'photo') return `<span class="phx"><img id="f-phv" alt=""${photoOk(v) ? ` src="${v}"` : ' hidden'}><input id="${id}" type="file" accept="image/*"></span>`;
    const ty = f.t === 'date' ? 'date' : f.t === 'num' ? 'number' : 'text';
    const vv = f.t === 'money' ? (v ? NF.format(v) : '') : v;
    return `<input id="${id}" type="${ty}" value="${esc(vv)}"${f.ph ? ` placeholder="${esc(f.ph)}"` : ''}${f.t === 'money' ? ' inputmode="numeric"' : ''}${f.list ? ` list="${f.list}"` : ''} maxlength="200">`;
  };
  $('fm').innerHTML = `<h3>${esc(title)}</h3>${opt.intro || ''}` + fields.filter((f) => !f.hide).map((f) => f.t === 'hint' ? `<p class="hint">${esc(f.l)}</p>` : `<label class="${f.w ? 'w' : ''} ${f.t === 'chk' ? 'c w' : ''}" id="l-${f.k}">${f.t === 'chk' ? inp(f) + ' ' + esc(f.l) : esc(f.l) + inp(f)}</label>`).join('') +
    (opt.extra || '') + `<div class="ft">${opt.del ? '<button class="b d sp" type="button" id="fdel">Xóa</button>' : ''}<button class="b" type="button" id="fcan">Hủy</button><button class="b p" type="submit">${esc(opt.ok || 'Lưu')}</button></div>`;
  fState.del = opt.del; fState.change = opt.change;
  if (opt.change) opt.change();
  $('dlg').showModal();
  const first = $('fm').querySelector('input:not([type=checkbox]):not([type=file]),select,textarea');
  if (first && !matchMedia('(max-width:600px)').matches) first.focus();
}
$('fm').addEventListener('click', (e) => {
  if (e.target.id === 'fcan') $('dlg').close();
  if (e.target.id === 'fdel' && fState.del) { $('dlg').close(); fState.del(); }
});
$('fm').addEventListener('input', () => fState && fState.change && fState.change());
$('fm').addEventListener('change', async (e) => {
  if (fState && fState.change) fState.change();
  if (e.target.id === 'f-photo' && e.target.files[0]) {
    try {
      const bm = await createImageBitmap(e.target.files[0]), s = Math.min(bm.width, bm.height), c = document.createElement('canvas');
      c.width = c.height = 200;
      c.getContext('2d').drawImage(bm, (bm.width - s) / 2, (bm.height - s) / 2, s, s, 0, 0, 200, 200);
      fState.photo = c.toDataURL('image/jpeg', 0.82);
      $('f-phv').src = fState.photo; $('f-phv').hidden = false;
    } catch { toast('Không đọc được ảnh này'); }
  }
});
$('fm').addEventListener('submit', (e) => {
  e.preventDefault();
  const v = {};
  for (const f of fState.fields) {
    if (f.hide || f.t === 'hint') continue;
    const el = $('f-' + f.k); if (!el) continue;
    if (f.t === 'chk') v[f.k] = el.checked;
    else if (f.t === 'money') v[f.k] = parseMoney(el.value);
    else if (f.t === 'photo') { if (fState.photo !== undefined) v.photo = fState.photo; }
    else v[f.k] = el.value.trim();
    if (f.req && !v[f.k]) { el.focus(); toast('Vui lòng điền ' + f.l.toLowerCase()); return; }
  }
  $('dlg').close();
  fState.onSave(v);
});
function ask(text, title = 'Xóa?', ok = 'Xóa') {
  return new Promise((res) => {
    const d = $('cf'); $('cfh').textContent = title; $('cft').textContent = text; $('cfy').textContent = ok; d.returnValue = '';
    d.onclose = () => res(d.returnValue === 'yes'); d.showModal();
  });
}
function sheet(html) { $('shc').innerHTML = `<div class="row" style="justify-content:flex-end;margin:-6px -6px 0 0"><button class="b" type="button" data-shx aria-label="Đóng">✕</button></div>` + html; if (!$('sheet').open) $('sheet').showModal(); }
$('sheet').addEventListener('click', (e) => { if (e.target.closest('[data-shx]') || e.target === $('sheet')) $('sheet').close(); });
let tt, undo = null;
function toast(msg, u) { undo = u || null; $('tt').textContent = msg; $('tu').hidden = !u; $('toast').hidden = false; clearTimeout(tt); tt = setTimeout(() => ($('toast').hidden = true), 6000); }
$('tu').addEventListener('click', () => { const u = undo; undo = null; $('toast').hidden = true; if (u) u(); });

/* ================= people forms ================= */
function personForm(type, ref) {
  const p = type === 'edit' ? P()[ref] : {}, base = P()[ref];
  const parentId = type === 'child' ? ref : (type === 'edit' && p.parent && !p.spouseOf ? p.parent : null);
  const sp = parentId ? spouses(parentId) : [];
  const title = { root: 'Thêm thủy tổ', child: 'Thêm con của ' + (base && base.name), spouse: `Thêm ${base && base.gender === 'f' ? 'chồng' : 'vợ'} cho ${base && base.name}`, edit: 'Sửa thông tin ' + (p.name || '') }[type];
  const vals = { ...p, ...(type === 'edit' ? ct(p) : {}), gender: p.gender || (type === 'spouse' ? (base.gender === 'f' ? 'm' : 'f') : 'm'), with: p.with || (sp.length === 1 ? sp[0].id : '') };
  form(title, [
    { k: 'name', l: 'Họ và tên', w: 1, req: 1 }, { k: 'alias', l: 'Tên khác, tên tự, thụy hiệu' },
    { k: 'gender', l: 'Giới tính', t: 'sel', o: [['m', 'Nam'], ['f', 'Nữ']] },
    { k: 'born', l: 'Năm sinh', ph: 'vd. 1935' }, { k: 'order', l: 'Con thứ', t: 'num', ph: '1' },
    { k: 'dead', l: 'Đã mất', t: 'chk' }, { k: 'died', l: 'Năm mất', ph: 'vd. 2001' }, { k: 'gio', l: 'Ngày giỗ (ngày/tháng âm lịch)', ph: 'vd. 12/3' },
    { k: 'burial', l: 'Nơi an táng', w: 1 },
    { k: 'with', l: 'Là con của (mẹ/cha)', t: 'sel', w: 1, hide: !sp.length, o: [['', 'Không rõ'], ...sp.map((s) => [s.id, s.name])] },
    { k: 'job', l: 'Nghề nghiệp, học vị' }, { k: 'phone', l: 'Điện thoại' }, { k: 'place', l: 'Nơi ở hiện nay', w: 1 },
    { k: 'photo', l: 'Ảnh chân dung', t: 'photo', w: 1 }, { k: 'note', l: 'Tiểu sử, ghi chú', t: 'area', w: 1 }
  ], vals, (v) => {
    const o = type === 'edit' ? { ...p } : { id: uid(), created: new Date().toISOString() };
    Object.assign(o, v);
    if (!o.dead) { o.died = ''; o.gio = ''; }
    if (!sp.length) delete o.with;
    if (type === 'child') { o.parent = ref; if (!o.order) o.order = String(kids(ref).length + 1); }
    if (type === 'spouse') o.spouseOf = ref;
    const c = { id: o.id, phone: o.phone || '', place: o.place || '' };
    delete o.phone; delete o.place;
    S.sel = o.id; S.col.delete(ref);
    act(async () => { await api.put('people', o); if (c.phone || c.place || S.d.contacts[o.id]) await api.put('contacts', c); }).then(() => reveal(o.id));
  }, { change: () => { const d = $('f-dead').checked; $('f-died').disabled = !d; $('f-gio').disabled = !d; } });
}
async function delPerson(id) {
  const p = P()[id]; if (!p) return;
  if (!p.spouseOf && kids(id).length) { toast(`${p.name} còn con cháu trong phả đồ. Hãy xóa con cháu trước.`); return; }
  const sp = p.spouseOf ? [] : spouses(id);
  if (!(await ask(`Xóa ${p.name}${sp.length ? ' cùng ' + sp.map((s) => s.name).join(', ') : ''} khỏi phả đồ. Bạn có thể hoàn tác ngay sau đó.`, 'Xóa khỏi gia phả?'))) return;
  const gone = [p, ...sp];
  S.sel = null;
  if (await act(async () => { for (const x of gone) await api.del('people', x.id); })) toast('Đã xóa ' + p.name, () => act(async () => { for (const x of gone) await api.put('people', x); }));
}
function reveal(id) {
  let c = P()[id]; c = c && c.spouseOf ? P()[c.spouseOf] : c; let n = 0;
  while (c && c.parent && n++ < 300) { S.col.delete(c.parent); c = P()[c.parent]; }
  if (S.focus && !chain(c ? c.id : id).includes(S.focus)) S.focus = null;
  draw();
  const el = $('n-' + id);
  if (el) el.scrollIntoView({ block: 'center', inline: 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
}

/* ================= other forms ================= */
async function delPost(id) { const p = S.d.posts[id]; if (p && await ask(`Xóa tin "${p.title}"${p.kind === 'yk' ? ' cùng các ý kiến đã góp' : ''}?`, 'Xóa tin?')) { if ($('sheet').open) $('sheet').close(); act(() => api.del('posts', id)).then((ok) => { if (!ok) return; if (S.post === id) location.hash = 'tin'; toast('Đã xóa tin', p.kind === 'yk' ? null : () => act(() => api.put('posts', bare(p)))); }); } }
function remForm(id, preset) {
  const r = id ? S.mine[id] : { date: S.calSel, rep: 'none', ...preset };
  const lunTxt = () => { const d = pDate($('f-date') && $('f-date').value); if (!d) return ''; const l = lun(d); return `Ngày ${dmy(ymd(d))} là ${l.d}/${l.m}${l.leap ? ' nhuận' : ''} âm lịch.`; };
  form(id ? 'Sửa ghi nhớ' : 'Thêm ghi nhớ, nhắc việc', [
    { k: 'title', l: 'Việc cần nhớ', w: 1, req: 1, ph: 'vd. Cúng rằm, sinh nhật bà nội' }, { k: 'date', l: 'Ngày (dương lịch)', t: 'date' },
    { k: 'rep', l: 'Lặp lại', t: 'sel', o: [['none', 'Không lặp'], ['y', 'Hằng năm, theo dương lịch'], ['yl', 'Hằng năm, theo âm lịch'], ['ml', 'Hằng tháng, theo âm lịch']] },
    { k: 'body', l: 'Ghi chú', t: 'area', w: 1 }
  ], r, (v) => {
    const o = { ...(id ? r : { id: uid(), at: new Date().toISOString() }), ...v };
    const d = pDate(o.date);
    if (d) { const l = lun(d); o.ld = l.d; o.lm = l.m; } else o.rep = 'none';
    act(() => mineApi.put(o), 'Đã lưu ghi nhớ');
  }, { del: id ? async () => { if (await ask(`Xóa ghi nhớ "${r.title}"?`)) act(() => mineApi.del(id)); } : null, extra: '<p class="hint" id="lunHint"></p>', change: () => { const h = $('lunHint'); if (h) h.textContent = lunTxt(); } });
}
const recvFields = [
  { t: 'hint', k: 'h1', l: 'Người nhận tiền đóng góp (thủ quỹ). Có ngân hàng và số tài khoản thì trang tự tạo mã QR chuyển khoản.' },
  { k: 'rName', l: 'Người nhận tiền' }, { k: 'rPhone', l: 'Điện thoại' },
  { k: 'rBank', l: 'Ngân hàng', t: 'sel', o: [['', 'Chọn ngân hàng'], ...BANKS] }, { k: 'rAcct', l: 'Số tài khoản' },
  { k: 'rAcctName', l: 'Chủ tài khoản', ph: 'NGUYEN VAN A' }, { k: 'rMemo', l: 'Nội dung chuyển khoản gợi ý', ph: 'vd. Gop gio to' }
];
function fundForm(id) {
  const f = id ? S.d.funds[id] : { kind: 'khuyenhoc' };
  form(id ? 'Sửa quỹ' : 'Thêm quỹ', [{ k: 'name', l: 'Tên quỹ', w: 1, req: 1 }, { k: 'kind', l: 'Loại quỹ', t: 'sel', o: FUNDK }, { k: 'order', l: 'Thứ tự hiển thị', t: 'num' }, { k: 'note', l: 'Mục đích, quy chế quỹ', t: 'area', w: 1 }, ...recvFields], f,
    (v) => act(() => api.put('funds', { ...(id ? f : { id: uid(), at: new Date().toISOString() }), ...v }), 'Đã lưu quỹ'),
    { del: id ? async () => { if (Object.values(S.d.tx).some((t) => t.fund === id)) return toast('Quỹ đã có khoản thu chi, không xóa được.'); if (await ask(`Xóa ${f.name}?`)) act(() => api.del('funds', id)); } : null });
}
function actForm(id) {
  const a = id ? S.d.acts[id] : { status: 'open', kind: 'huonghoa', start: ymd(today0()) };
  const fo = Object.values(S.d.funds).map((f) => [f.id, f.name]);
  form(id ? 'Sửa hoạt động' : 'Tạo hoạt động của họ', [
    { k: 'name', l: 'Tên hoạt động', w: 1, req: 1, ph: 'vd. Giỗ tổ năm Bính Ngọ' }, { k: 'kind', l: 'Loại', t: 'sel', o: FUNDK },
    { k: 'fund', l: 'Tiền đóng góp vào quỹ', t: 'sel', o: [['', 'Chọn quỹ'], ...fo] },
    { k: 'start', l: 'Ngày tổ chức', t: 'date' }, { k: 'end', l: 'Hạn đóng góp', t: 'date' },
    { k: 'place', l: 'Địa điểm', w: 1 }, { k: 'quota', l: 'Mức góp đề xuất mỗi suất', t: 'money' }, { k: 'target', l: 'Mục tiêu cần huy động', t: 'money' },
    { k: 'desc', l: 'Nội dung, kế hoạch', t: 'area', w: 1 },
    { k: 'status', l: 'Trạng thái', t: 'sel', o: [['open', 'Đang vận động'], ['closed', 'Đã kết thúc']] }, ...recvFields
  ], a, (v) => {
    const o = { ...(id ? a : { id: uid(), at: new Date().toISOString() }), ...v };
    const f = S.d.funds[o.fund];
    if (!id && f && !o.rName && !o.rAcct) for (const k of ['rName', 'rPhone', 'rBank', 'rAcct', 'rAcctName']) o[k] = f[k] || '';
    act(() => api.put('acts', o), 'Đã lưu hoạt động');
  }, { del: id ? async () => { if (await ask(`Xóa hoạt động "${a.name}"? Các khoản thu chi đã ghi vẫn giữ trong sổ quỹ.`)) act(() => api.del('acts', id)); } : null });
}
function txForm(id, preset) {
  const t = id ? S.d.tx[id] : { type: 'in', date: ymd(today0()), ...preset };
  const fo = Object.values(S.d.funds).map((f) => [f.id, f.name]);
  if (!fo.length) return toast('Hãy tạo ít nhất một quỹ trước.');
  const ao = Object.values(S.d.acts).map((a) => [a.id, a.name]);
  form(id ? 'Sửa khoản thu chi' : 'Ghi khoản thu / chi', [
    { k: 'type', l: 'Loại', t: 'sel', o: [['in', 'Thu (đóng góp vào quỹ)'], ['out', 'Chi (trao thưởng, mua sắm…)']] }, { k: 'date', l: 'Ngày', t: 'date', req: 1 },
    { k: 'amount', l: 'Số tiền (đồng)', t: 'money', req: 1 }, { k: 'fund', l: 'Quỹ', t: 'sel', o: fo, def: fo[0][0] },
    { k: 'who', l: 'Người nộp / người nhận', w: 1, list: 'pl', ph: 'Họ tên' }, { k: 'purpose', l: 'Nội dung', w: 1, ph: 'vd. Góp giỗ tổ, Khen thưởng học sinh giỏi' },
    { k: 'act', l: 'Thuộc hoạt động', t: 'sel', w: 1, o: [['', 'Không'], ...ao] }, { k: 'note', l: 'Ghi chú (thành tích, chứng từ…)', t: 'area', w: 1 }
  ], t, (v) => {
    const o = { ...(id ? t : { id: uid(), at: new Date().toISOString(), by: S.uid || '' }), ...v };
    act(() => api.put('tx', o), 'Đã ghi sổ');
  }, { extra: `<datalist id="pl">${Object.values(P()).map((p) => `<option value="${esc(p.name)}">`).join('')}</datalist>`, del: id ? async () => { if (await ask('Xóa khoản này khỏi sổ quỹ?')) { const old = t; act(() => api.del('tx', id)).then((ok) => ok && toast('Đã xóa khoản thu chi', () => act(() => api.put('tx', old)))); } } : null });
}
function pledgeForm(a, f) {
  const me = P()[S.me], src = a || f;
  form('Báo đã đóng góp', [
    { t: 'hint', k: 'h', l: `Cho ${src.name}. Thủ quỹ xác nhận xong, khoản này vào sổ thu chi công khai.` },
    { k: 'name', l: 'Họ tên người góp', w: 1, req: 1, list: 'pl' }, { k: 'amount', l: 'Số tiền (đồng)', t: 'money', req: 1 },
    { k: 'method', l: 'Hình thức', t: 'sel', o: [['ck', 'Chuyển khoản'], ['tm', 'Tiền mặt']] }, { k: 'date', l: 'Ngày góp', t: 'date' }, { k: 'note', l: 'Ghi chú', w: 1 }
  ], { name: me ? me.name : '', amount: a && a.quota || '', date: ymd(today0()), method: 'ck' }, (v) => {
    act(() => api.put('pledges', { id: uid(), at: new Date().toISOString(), by: S.uid || '', act: a ? a.id : '', fund: a ? a.fund : f.id, pid: (Object.values(P()).find((p) => norm(p.name) === norm(v.name)) || {}).id || '', ...v }), 'Đã gửi, chờ thủ quỹ xác nhận');
  }, { ok: 'Gửi', extra: `<datalist id="pl">${Object.values(P()).map((p) => `<option value="${esc(p.name)}">`).join('')}</datalist>` });
}
function actSheet(id) {
  const a = S.d.acts[id]; if (!a) return;
  const sum = actSum(id), list = txs().filter((t) => t.act === id && t.type !== 'out'), outs = txs().filter((t) => t.act === id && t.type === 'out');
  const pct = a.target ? Math.min(100, Math.round(sum.v / a.target * 100)) : 0;
  sheet(`<span class="tag">${esc(lbl(FUNDK, a.kind) || 'Hoạt động')}</span><h3 style="font-size:26px;margin:8px 0 4px">${esc(a.name)}</h3>
  <p class="mute" style="margin:0">${esc([dmy(a.start), a.place, a.end ? 'Hạn đóng góp ' + dmy(a.end) : '', (S.d.funds[a.fund] || {}).name].filter(Boolean).join(' · '))}</p>
  ${a.desc ? `<p style="white-space:pre-wrap">${esc(a.desc)}</p>` : ''}
  <p style="margin:12px 0 6px"><b style="font-size:24px">${money(sum.v)}</b> <span class="mute">${a.target ? 'trên mục tiêu ' + money(a.target) + ` (${pct}%)` : ''} · ${sum.n} lượt</span></p>${a.target ? `<div class="bar"><i style="width:${pct}%"></i></div>` : ''}
  ${a.status !== 'closed' ? `<h3 style="font-size:18px;margin:18px 0 8px">Nộp tiền cho</h3>${recvBox(a, a.quota, a.rMemo || a.name)}<div class="row" style="margin-top:10px">${S.can.pledge ? '<button class="b p" type="button" data-pl="' + esc(id) + '">Báo đã đóng góp</button>' : ''}${S.can.a ? `<button class="b" type="button" data-addtx="${esc(id)}">Ghi khoản thu</button><button class="b" type="button" data-ae="${esc(id)}">Sửa hoạt động</button>` : ''}</div>` : S.can.a ? `<div class="row" style="margin-top:10px"><button class="b" type="button" data-ae="${esc(id)}">Sửa hoạt động</button></div>` : ''}
  <h3 style="font-size:18px;margin:20px 0 6px">Danh sách đóng góp</h3>
  <div class="scroll"><table class="stack"><thead><tr><th>Người góp</th><th>Ngày</th><th class="n">Số tiền</th></tr></thead><tbody>${list.map((t) => `<tr><td>${esc(t.who || 'Ẩn danh')}</td><td>${esc(dmy(t.date))}</td><td class="n pos">${money(t.amount)}</td></tr>`).join('') || '<tr><td colspan="3" class="mute">Chưa có khoản nào được ghi sổ.</td></tr>'}</tbody></table></div>
  ${outs.length ? `<h3 style="font-size:18px;margin:20px 0 6px">Đã chi cho hoạt động</h3><div class="scroll"><table class="stack"><thead><tr><th>Nội dung</th><th>Ngày</th><th class="n">Số tiền</th></tr></thead><tbody>${outs.map((t) => `<tr><td>${esc(t.purpose || t.who)}</td><td>${esc(dmy(t.date))}</td><td class="n neg">${money(t.amount)}</td></tr>`).join('')}</tbody></table></div>` : ''}`);
}
function fundSheet(id) {
  const f = S.d.funds[id]; if (!f) return; const s = fundSum(id);
  sheet(`<span class="tag">${esc(lbl(FUNDK, f.kind))}</span><h3 style="font-size:26px;margin:8px 0 4px">${esc(f.name)}</h3><p style="margin:0">Số dư <b>${money(s.b)}</b></p>${f.note ? `<p class="mute" style="white-space:pre-wrap">${esc(f.note)}</p>` : ''}<h3 style="font-size:18px;margin:16px 0 8px">Nộp quỹ cho</h3>${recvBox(f, 0, f.rMemo || f.name)}${S.can.pledge ? `<div class="row" style="margin-top:10px"><button class="b p" type="button" data-plf="${esc(id)}">Báo đã đóng góp</button></div>` : ''}`);
}

/* ================= downloads ================= */
async function saveFile(name, data) {
  if (dl) { try { await dl.save({ filename: name, data }); toast('Đã lưu ' + name); } catch (e) { if (e && e.code !== 'declined') toast('Không lưu được tệp: ' + (e.message || e.code)); } return; }
  if (window.claude) { toast('Chế độ xem này không cho tải tệp.'); return; }
  name = name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D'); /* một số trình duyệt bỏ tên tệp có dấu */
  const a = document.createElement('a'); a.href = URL.createObjectURL(data instanceof Blob ? data : new Blob([data])); a.download = name; (document.querySelector("dialog[open]") || document.body).append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
function icsText() {
  const e = (s) => String(s || '').replace(/[\\;,]/g, (c) => '\\' + c).replace(/\n/g, '\\n');
  const f = (d) => ymd(d).replace(/-/g, ''), now = new Date(), st = `${f(now)}T000000Z`;
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Gia pha online//VI', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:' + e('Gia phả họ ' + fam())];
  for (const o of occ(today0(), 730)) L.push('BEGIN:VEVENT', `UID:${o.k}-${o.kind}-${o.pid || o.post || o.act || o.rem}@giapha`, 'DTSTAMP:' + st, 'DTSTART;VALUE=DATE:' + f(o.d), 'DTEND;VALUE=DATE:' + f(addD(o.d, 1)), 'SUMMARY:' + e(o.title), 'DESCRIPTION:' + e(o.sub), 'BEGIN:VALARM', (() => { const n = +remCfg().lead || 0; return n >= 0 ? `TRIGGER:-PT${n}H` : `TRIGGER:PT${-n}H`; })(), 'ACTION:DISPLAY', 'DESCRIPTION:' + e(o.title), 'END:VALARM', 'END:VEVENT');
  L.push('END:VCALENDAR');
  return L.join('\r\n');
}
function csvText() {
  const q = (s) => '"' + String(s ?? '').replace(/"/g, '""') + '"';
  const rows = [['Ngày', 'Loại', 'Nội dung', 'Người nộp/nhận', 'Quỹ', 'Hoạt động', 'Số tiền', 'Ghi chú']];
  for (const t of ledgerRows()) rows.push([dmy(t.date), t.type === 'out' ? 'Chi' : 'Thu', t.purpose, t.who, (S.d.funds[t.fund] || {}).name, (S.d.acts[t.act] || {}).name, (t.type === 'out' ? -1 : 1) * (+t.amount || 0), t.note]);
  return '﻿' + rows.map((r) => r.map(q).join(',')).join('\r\n');
}

/* ================= events ================= */
document.addEventListener('click', async (e) => {
  const g = (s) => e.target.closest(s);
  let x;
  if ((x = g('[data-copy]'))) { try { await navigator.clipboard.writeText(x.dataset.copy); toast('Đã sao chép ' + x.dataset.copy); } catch { toast('Trình duyệt không cho sao chép'); } return; }
  if (g('#alx')) { S.alertOff = true; render(); return; }
  if ((x = g('[data-show]'))) { S.sel = x.dataset.show; S.focus = null; location.hash = 'cay'; setTimeout(() => reveal(S.sel), 50); return; }
  if ((x = g('[data-act]'))) return actSheet(x.dataset.act);
  if ((x = g('[data-fund]'))) return fundSheet(x.dataset.fund);
  if ((x = g('[data-pl]'))) { $('sheet').close(); return pledgeForm(S.d.acts[x.dataset.pl]); }
  if ((x = g('[data-plf]'))) { $('sheet').close(); return pledgeForm(null, S.d.funds[x.dataset.plf]); }
  if ((x = g('[data-addtx]'))) { $('sheet').close(); const a = S.d.acts[x.dataset.addtx]; return txForm(null, { act: a.id, fund: a.fund, purpose: a.name }); }
  if ((x = g('[data-ae]'))) { $('sheet').close(); return actForm(x.dataset.ae); }
});
$('v-cay').addEventListener('click', (e) => {
  const t = e.target.closest('[data-t]');
  if (t) { const id = t.dataset.t; S.col.has(id) ? S.col.delete(id) : S.col.add(id); render(); return; }
  const f = e.target.closest('[data-f]');
  if (f) { S.focus = f.dataset.f || null; render(); return; }
  const n = e.target.closest('#tree [data-id]');
  if (n) { S.sel = n.dataset.id; render(); return; }
  const l = e.target.closest('[data-l]');
  if (l) { S.layout = l.dataset.l; store.set('gp-layout', S.layout); S.z = +store.get(S.layout === 't' ? 'gp-zt' : 'gp-zv', 1) || 1; S.centered = false; $('vp').scrollLeft = 0; $('vp').scrollTop = 0; render(); return; }
  const z = e.target.closest('[data-z]');
  if (z) { const d = z.dataset.z; if (d === 'f') fitZoom(); else setZoom(+d ? S.z * (+d > 0 ? 1.2 : 1 / 1.2) : 1); return; }
  const go = e.target.closest('#pn [data-go]');
  if (go) { S.sel = go.dataset.go; reveal(S.sel); return; }
  const a = e.target.closest('#pn [data-a]');
  if (a) ({ close: () => { S.sel = null; render(); }, edit: () => personForm('edit', S.sel), child: () => personForm('child', S.sel), spouse: () => personForm('spouse', S.sel), del: () => delPerson(S.sel), focus: () => { S.focus = S.focus === S.sel ? null : S.sel; S.centered = false; render(); } })[a.dataset.a]();
});
$('addRoot').addEventListener('click', () => personForm('root'));
/* tranh phả đồ: tùy chỉnh nền, tỉ lệ, bình phong, câu đối; tải ảnh theo kích thước chọn */
const PKEYS = ['font', 'bg', 'ratio', 'l1', 'fam', 'br', 'sub', 'cl', 'cr', 'foot', 'size', 'fmt', 'side', 'm', 'dpi'];
function pcfg() { const { id, ...site } = cfg('poster'); return { font: 'ongdo', bg: 'long', ratio: 'auto', l1: 'PHẢ ĐỒ DÒNG HỌ', size: 'a3', fmt: 'jpg', side: 'w', m: '2', dpi: '150', ...site, ...store.get('gp-poster', {}) }; }
const PBG = [['long', 'Rồng mây', 'linear-gradient(135deg,#b3170f 0 18%,#f6e3a6 18% 82%,#b3170f 82%)'], ['kim', 'Hoàng kim', 'linear-gradient(180deg,#d8392a 0 14%,#fbe16a 14% 55%,#ee9a3a 55% 86%,#d8392a 86%)'], ['gam', 'Gấm vàng', 'linear-gradient(180deg,#b88a2a 0 12%,#fbeab4 12% 74%,#c9962f 74%)'], ['tron', 'Giấy trơn', 'linear-gradient(135deg,#fffaf0,#fff3dc)']];
const PRATIO = [['auto', 'Tự động (vừa cây)'], ['a', 'Ngang khổ A (A4, A3…)'], ['3:2', 'Ngang 3:2'], ['16:9', 'Ngang 16:9 (màn hình, TV)'], ['4:3', 'Ngang 4:3'], ['1:1', 'Vuông 1:1'], ['ap', 'Dọc khổ A'], ['3:4', 'Dọc 3:4'], ['2:3', 'Dọc 2:3']];
const PSIZE = [['hd', 'Xem trên màn hình · 2400 px', 2400], ['a4', 'In A4 · 300 dpi · 3508 px', 3508], ['a3', 'In A3 · 300 dpi · 4961 px', 4961], ['a2', 'In A2 · 300 dpi · 7016 px (máy tính)', 7016], ['a1', 'In A1 · 200 dpi · 6622 px (máy tính)', 6622], ['a0', 'In A0 · 150 dpi · 7022 px (máy tính)', 7022], ['p10', 'In khổ lớn · 10.000 px (máy tính)', 10000], ['p14', 'In khổ rất lớn · 14.000 px (máy tính)', 14000], ['m', 'Tự nhập kích thước theo mét…', 0]];
const PDPI = [['72', '72 dpi (bạt treo xa)'], ['100', '100 dpi (phông bạt)'], ['150', '150 dpi (khuyên dùng)'], ['200', '200 dpi (in đẹp)'], ['300', '300 dpi (in ảnh)']];
/* kích thước ảnh (px) theo lựa chọn; khổ theo mét: số mét × dpi / 0,0254 cho chiều đã chọn, chiều kia theo tỉ lệ tranh */
function psize(c, w, h) {
  if (c.size === 'm') { const m = Math.max(0.1, Math.min(20, parseFloat(String(c.m).replace(',', '.')) || 1)), px = m / 0.0254 * (+c.dpi || 150), k = px / (c.side === 'h' ? h : w); return { k, m }; }
  return { k: (PSIZE.find((x) => x[0] === c.size) || PSIZE[2])[2] / Math.max(w, h) };
}
function pinfo() {
  const sv = $('tree').querySelector('svg.poster'), el = $('pc-minfo'); if (!sv || !el) return;
  const c = { ...pcfg(), ...pread() }, w = +sv.getAttribute('width'), h = +sv.getAttribute('height'), { k } = psize(c, w, h), W = Math.round(w * k), H = Math.round(h * k), dpi = c.size === 'm' ? +c.dpi || 150 : 150;
  const mm = (px) => (px / dpi * 0.0254).toFixed(2).replace('.', ',');
  $('pc-mrow').hidden = c.size !== 'm';
  el.textContent = c.fmt === 'svg' ? 'SVG là ảnh vector: chữ và đường nối phóng to bao nhiêu cũng nét, hợp gửi xưởng in khổ lớn.' : `Ảnh ${W.toLocaleString('vi-VN')} × ${H.toLocaleString('vi-VN')} px (${(W * H / 1e6).toFixed(0)} triệu điểm ảnh) · in ở ${dpi} dpi được khoảng ${mm(W)} × ${mm(H)} m` + (W * H > 50e6 && navigator.maxTouchPoints > 0 ? ' · ảnh rất lớn, điện thoại có thể không tạo nổi: nên dùng máy tính hoặc chọn SVG' : '');
}
function posterSheet() {
  const c = pcfg(), m = S.meta || {}, intro = String(m.intro || '').split(/\n/).map((x) => x.trim()).filter(Boolean);
  const inp = (k, label, ph) => `<label>${label}<input id="pc-${k}" value="${esc(c[k] || '')}" placeholder="${esc(ph || '')}"></label>`;
  const sel = (k, label, opts) => `<label>${label}<select id="pc-${k}">${opts.map(([v, t]) => `<option value="${v}"${c[k] === v ? ' selected' : ''}>${t}</option>`).join('')}</select></label>`;
  sheet(`<h3 style="margin:0 0 12px">Tùy chỉnh tranh phả đồ</h3><form id="pcf" class="pcf" onsubmit="return false">
  <fieldset><legend>Nền tranh</legend><div class="pbg">${PBG.map(([v, t, g]) => `<label><input type="radio" name="pc-bg" value="${v}"${c.bg === v ? ' checked' : ''}><i style="background:${g}"></i>${t}</label>`).join('')}</div></fieldset>
  ${sel('ratio', 'Tỉ lệ khung tranh', PRATIO)}
  <label>Phông chữ thư pháp (tên họ, câu đối, chân tranh)<select id="pc-font">${Object.entries(Poster.FONTS).filter(([k]) => k !== 'display').map(([k, f]) => `<option value="${k}"${c.font === k ? ' selected' : ''}>${f[4]}</option>`).join('')}</select></label>
  <p class="fprev" id="pc-fprev" style="font-family:'${(Poster.FONTS[c.font] || Poster.FONTS.ongdo)[0]}'">${esc((Poster.FONTS[c.font] || Poster.FONTS.ongdo)[3] === 'vni' ? Poster.toVNI(fam().toLocaleUpperCase('vi')) : fam().toLocaleUpperCase('vi'))}</p>
  <fieldset><legend>Bình phong (băng rôn chính)</legend>
  ${inp('l1', 'Dòng trên', 'PHẢ ĐỒ DÒNG HỌ')}${inp('fam', 'Dòng chính', fam())}${inp('br', 'Dòng dưới', br())}${inp('sub', 'Dòng phụ dưới bình phong', m.origin || 'vd: Quê gốc …')}</fieldset>
  <fieldset><legend>Câu đối hai bên</legend>${inp('cl', 'Vế trái', intro[0] || 'Cây có cội nước có nguồn')}${inp('cr', 'Vế phải', intro[1] || 'Con cháu nhớ ơn tổ tiên')}</fieldset>
  ${inp('foot', 'Dòng chân tranh', `Con cháu họ ${fam()} kính lập · ${new Date().toLocaleDateString('vi-VN')}`)}
  <fieldset><legend>Ảnh tải về</legend>${sel('size', 'Kích thước', PSIZE)}<div id="pc-mrow" class="pcm"${c.size === 'm' ? '' : ' hidden'}>${sel('side', 'Chiều đã biết', [['w', 'Chiều ngang'], ['h', 'Chiều cao']])}<label>Dài (mét)<input id="pc-m" type="number" inputmode="decimal" min="0.1" max="20" step="0.05" value="${esc(c.m)}"></label>${sel('dpi', 'Độ phân giải', PDPI)}</div>${sel('fmt', 'Định dạng', [['jpg', 'JPG (nhẹ, gửi Zalo, in ấn)'], ['png', 'PNG (nét nhất, file nặng)'], ['svg', 'SVG vector (in khổ lớn không vỡ nét)']])}<p class="mute" id="pc-minfo" style="margin:0"></p></fieldset>
  <p class="mute" style="margin:0">Ô để trống sẽ dùng nội dung mặc định. Thay đổi hiện ngay trên tranh phía sau.</p>
  <div class="row"><button class="b p" type="button" data-pdl>Tải ảnh</button><button class="b" type="button" data-prs>Về mặc định</button>${S.realRole === 'admin' ? '<button class="b" type="button" data-psv>Lưu làm mặc định cho cả họ</button>' : ''}</div></form>`);
  pinfo();
}
function pread() {
  const o = {};
  for (const k of PKEYS) { if (k === 'bg') { const r = document.querySelector('[name="pc-bg"]:checked'); if (r) o.bg = r.value; } else { const el = $('pc-' + k); if (el) o[k] = el.value.trim(); } }
  return o;
}
$('sheet').addEventListener('input', (e) => {
  if (!e.target.closest('#pcf')) return; store.set('gp-poster', pread()); S.centered = false; render();
  const f = Poster.FONTS[$('pc-font').value], pv = $('pc-fprev'); if (f && pv) { pv.style.fontFamily = `'${f[0]}'`; pv.textContent = f[3] === 'vni' ? Poster.toVNI(fam().toLocaleUpperCase('vi')) : fam().toLocaleUpperCase('vi'); }
  pinfo();
});
$('sheet').addEventListener('click', (e) => {
  if (e.target.closest('[data-pdl]')) return dlPoster();
  if (e.target.closest('[data-prs]')) { store.set('gp-poster', {}); S.centered = false; render(); return posterSheet(); }
  if (e.target.closest('[data-psv]')) { const o = pread(); act(() => api.put('config', { id: 'poster', ...o }), 'Đã lưu mẫu tranh mặc định cho cả họ').then((ok) => { if (ok) store.set('gp-poster', {}); }); }
});
$('dlPoster').addEventListener('click', () => posterSheet());
const dataUrl = (u) => fetch(u).then((r) => r.blob()).then((b) => new Promise((res, rej) => { const f = new FileReader(); f.onload = () => res(f.result); f.onerror = rej; f.readAsDataURL(b); }));
async function dlPoster() {
  const sv = $('tree').querySelector('svg.poster'); if (!sv) return;
  const c = pcfg(), w = +sv.getAttribute('width'), h = +sv.getAttribute('height');
  let { k } = psize(c, w, h); const want = [Math.round(w * k), Math.round(h * k)];
  /* giới hạn vùng vẽ: iPhone/iPad ~16,7 triệu điểm ảnh, điện thoại khác ~50 triệu, máy tính ~250 triệu; mỗi cạnh tối đa 32.000 px */
  const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.userAgent));
  const maxA = ios ? 16.7e6 : /Android|Mobi/.test(navigator.userAgent) ? 50e6 : 250e6;
  if (w * h * k * k > maxA) k = Math.sqrt(maxA / (w * h));
  k = Math.min(k, 32000 / Math.max(w, h));
  const btn = document.querySelector('[data-pdl]'); if (btn) { btn.disabled = true; btn.textContent = 'Đang tạo ảnh…'; }
  const base = 'Pha-do-ho-' + fam().replace(/\s+/g, '-');
  let url;
  try {
    const cl = sv.cloneNode(true); cl.querySelectorAll('.pb > rect[stroke-width="4"]').forEach((r) => r.remove());
    const cache = {};
    /* nhúng phông vào ảnh (ảnh SVG không dùng được phông của trang) */
    Poster.fit(sv);
    const fk = Poster.FONTS[c.font] && c.font !== 'display' ? c.font : 'ongdo', fu = {};
    for (const u of [...Poster.ffiles(fk), ...Poster.ffiles('display')]) fu[u] = await dataUrl(u);
    const st = document.createElementNS('http://www.w3.org/2000/svg', 'style'); st.textContent = Poster.fontCss([fk, 'display'], (u) => fu[u]); cl.prepend(st);
    for (const im of cl.querySelectorAll('image')) { const u = im.getAttribute('href'); if (u && !u.startsWith('data:')) im.setAttribute('href', await (cache[u] = cache[u] || dataUrl(u))); }
    const xml = new XMLSerializer().serializeToString(cl);
    if (c.fmt === 'svg') {
      /* vector: khai báo kích thước in thật (mét → mm) nếu người dùng nhập theo mét */
      let out = xml;
      if (c.size === 'm') { const mm = (px) => (px / (+c.dpi || 150) * 25.4).toFixed(1) + 'mm'; out = out.replace(/^<svg([^>]*?) width="[^"]*" height="[^"]*"/, `<svg$1 width="${mm(want[0])}" height="${mm(want[1])}"`); }
      await saveFile(base + '.svg', new Blob([out], { type: 'image/svg+xml' })); return;
    }
    url = URL.createObjectURL(new Blob([xml], { type: 'image/svg+xml' }));
    const img = new Image(); img.src = url; await img.decode();
    const png = c.fmt === 'png';
    let blob = null, cv;
    /* máy hết bộ nhớ thì thử lại với ảnh nhỏ hơn */
    for (let t = 0; t < 4 && !blob; t++, k *= 0.75) {
      try {
        cv = document.createElement('canvas'); cv.width = Math.round(w * k); cv.height = Math.round(h * k);
        const g = cv.getContext('2d'); if (!g) continue;
        g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(img, 0, 0, cv.width, cv.height);
        await new Promise((r) => setTimeout(r, 350)); g.drawImage(img, 0, 0, cv.width, cv.height); /* Safari nạp phông trong ảnh chậm: vẽ lại lần nữa */
        blob = await new Promise((r) => cv.toBlob(r, png ? 'image/png' : 'image/jpeg', 0.92));
      } catch { blob = null; }
      if (!blob && cv) { cv.width = cv.height = 0; }
    }
    if (!blob) throw new Error('máy không đủ bộ nhớ, hãy chọn kích thước nhỏ hơn hoặc định dạng SVG');
    await saveFile(base + '-' + cv.width + 'x' + cv.height + (png ? '.png' : '.jpg'), blob);
    if (cv.width < want[0] - 2) toast(`Máy này chỉ tạo được ảnh tối đa ${cv.width}×${cv.height} px. Muốn lớn hơn hãy dùng máy tính hoặc chọn định dạng SVG.`);
  } catch (e) { toast('Không tạo được ảnh: ' + (e.message || e)); } finally { if (url) URL.revokeObjectURL(url); if (btn) { btn.disabled = false; btn.textContent = 'Tải ảnh'; } }
}
$('addRoot2').addEventListener('click', () => personForm('root'));
$('q').addEventListener('input', () => {
  S.q = $('q').value.trim(); const q = norm(S.q);
  S.hits = q ? Object.values(P()).filter((p) => norm(p.name + ' ' + (p.alias || '')).includes(q)).map((p) => p.id) : [];
  S.hi = -1; render();
});
$('q').addEventListener('keydown', (e) => { if (e.key === 'Enter' && S.hits.length) { e.preventDefault(); S.hi = (S.hi + 1) % S.hits.length; S.sel = S.hits[S.hi]; reveal(S.sel); } });
let dr = null; const vp = $('vp');
/* phóng to, thu nhỏ phả đồ: nút, Ctrl + lăn chuột, chụm hai ngón */
function setZoom(z, cx, cy) {
  const z0 = S.z * S.fs, r = vp.getBoundingClientRect();
  z = Math.min(3, Math.max(0.1, Math.round(z * 100) / 100));
  if (cx == null) { cx = r.width / 2; cy = r.height / 2; }
  const px = (vp.scrollLeft + cx) / z0, py = (vp.scrollTop + cy) / z0;
  S.z = z; store.set(S.layout === 't' ? 'gp-zt' : 'gp-zv', z); /* tranh có mức thu phóng riêng, không ảnh hưởng cây dọc/ngang */
  $('tree').style.zoom = z * S.fs; $('zr').textContent = Math.round(z * 100) + '%';
  vp.scrollLeft = px * z * S.fs - cx; vp.scrollTop = py * z * S.fs - cy;
}
function fitZoom() {
  const ns = [...$('tree').querySelectorAll('.nd, .pk, .gen, .poster')]; if (!ns.length) return;
  let l = Infinity, r = -Infinity; for (const n of ns) { const b = n.getBoundingClientRect(); l = Math.min(l, b.left); r = Math.max(r, b.right); }
  const cw = vp.clientWidth - 24, w = r - l;
  if (w > 0) setZoom(Math.min(1.5, S.z * cw / w));
  requestAnimationFrame(() => { let l2 = Infinity; for (const n of ns) l2 = Math.min(l2, n.getBoundingClientRect().left); vp.scrollLeft += l2 - vp.getBoundingClientRect().left - 12; vp.scrollTop = 0; });
}
vp.addEventListener('wheel', (e) => {
  if (!e.ctrlKey && !e.metaKey) return;
  e.preventDefault(); const r = vp.getBoundingClientRect();
  setZoom(S.z * Math.exp(-e.deltaY * 0.01), e.clientX - r.left, e.clientY - r.top);
}, { passive: false });
let pin = null;
const tdist = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
vp.addEventListener('touchstart', (e) => { if (e.touches.length === 2) { const r = vp.getBoundingClientRect(); pin = { d: tdist(e.touches), z: S.z, x: (e.touches[0].clientX + e.touches[1].clientX) / 2 - r.left, y: (e.touches[0].clientY + e.touches[1].clientY) / 2 - r.top }; } }, { passive: true });
vp.addEventListener('touchmove', (e) => { if (pin && e.touches.length === 2) { e.preventDefault(); setZoom(pin.z * tdist(e.touches) / pin.d, pin.x, pin.y); } }, { passive: false });
vp.addEventListener('touchend', (e) => { if (e.touches.length < 2) pin = null; });
vp.addEventListener('gesturestart', (e) => e.preventDefault());

/* cỡ chữ cho người lớn tuổi */
const FS = [[1, 'Vừa'], [1.15, 'Lớn'], [1.3, 'Rất lớn'], [1.5, 'Cực lớn']];
function applyFs() {
  document.documentElement.style.setProperty('--fs', S.fs);
  const lb = (FS.find((x) => x[0] === S.fs) || FS[0])[1];
  $('fsB').title = 'Cỡ chữ: ' + lb; $('fsB').setAttribute('aria-label', 'Cỡ chữ: ' + lb + '. Bấm để đổi');
}
function setFs(v, say) {
  S.fs = v; store.set('gp-fs', v); applyFs(); render();
  if (S.in) mineApi.put({ ...(S.mine.prefs || {}), id: 'prefs', kind: 'prefs', fs: v }).catch(() => {});
  if (say) toast('Cỡ chữ: ' + (FS.find((x) => x[0] === v) || FS[0])[1]);
}
/* chế độ sáng / tối */
const MD = [['', 'Tự động'], ['light', 'Sáng'], ['dark', 'Tối']];
const hostTheme = document.documentElement.dataset.theme || '';
const ICO = { '': '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/></svg>', light: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>', dark: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>' };
function applyMd() {
  const t = S.md || hostTheme;
  if (t) document.documentElement.dataset.theme = t; else delete document.documentElement.dataset.theme;
  const lb = (MD.find((x) => x[0] === S.md) || MD[0])[1];
  $('mdB').innerHTML = ICO[S.md] || ICO['']; $('mdB').title = 'Chế độ: ' + lb; $('mdB').setAttribute('aria-label', 'Chế độ hiển thị: ' + lb + '. Bấm để đổi');
}
function setMd(v, say) {
  S.md = v; store.set('gp-md', v); applyMd(); render();
  if (S.in) mineApi.put({ ...(S.mine.prefs || {}), id: 'prefs', kind: 'prefs', md: v }).catch(() => {});
  if (say) toast('Chế độ: ' + (MD.find((x) => x[0] === v) || MD[0])[1]);
}
$('mdB').addEventListener('click', () => { const i = MD.findIndex((x) => x[0] === S.md); setMd(MD[(i + 1) % MD.length][0], 1); });
applyMd();
$('fsB').addEventListener('click', () => { const i = FS.findIndex((x) => x[0] === S.fs); setFs(FS[(i + 1) % FS.length][0], 1); });
applyFs();
vp.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' || e.target.closest('button')) return; dr = { x: e.clientX, y: e.clientY, l: vp.scrollLeft, t: vp.scrollTop }; vp.classList.add('drag'); });
addEventListener('pointermove', (e) => { if (!dr) return; vp.scrollLeft = dr.l - (e.clientX - dr.x); vp.scrollTop = dr.t - (e.clientY - dr.y); });
addEventListener('pointerup', () => { dr = null; vp.classList.remove('drag'); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && S.sel && !document.querySelector('dialog[open]')) { S.sel = null; render(); } });

$('v-tin').addEventListener('click', async (e) => {
  let x;
  if ((x = e.target.closest('[data-pk]'))) { S.pk = x.dataset.pk; if (S.post) location.hash = 'tin'; else render(); $('main').scrollTop = 0; }
  else if ((x = e.target.closest('[data-pe]'))) postForm(x.dataset.pe);
  else if ((x = e.target.closest('[data-pd]'))) delPost(x.dataset.pd);
  else if ((x = e.target.closest('[data-pin]'))) { const p = S.d.posts[x.dataset.pin]; act(() => api.put('posts', { ...bare(p), pinned: !p.pinned })); }
  else if ((x = e.target.closest('[data-remind]'))) { const p = S.d.posts[x.dataset.remind]; remForm(null, { title: p.title, date: p.date, body: p.place || '' }); }
});
$('addPost').addEventListener('click', () => postForm(null, POSTK2.some(([k]) => k === S.pk) ? S.pk : 'tb'));

$('v-lich').addEventListener('click', (e) => {
  let x;
  if ((x = e.target.closest('[data-day]'))) { S.calSel = x.dataset.day; const d = pDate(S.calSel); S.cal = { y: d.getFullYear(), m: d.getMonth() }; render(); }
  else if ((x = e.target.closest('[data-re]'))) remForm(x.dataset.re);
});
$('v-lich').addEventListener('change', (e) => { const id = e.target.dataset.done; if (id) { const r = S.mine[id]; act(() => mineApi.put({ ...r, done: e.target.checked })); } });
$('mPrev').addEventListener('click', () => { const c = S.cal; S.cal = c.m ? { y: c.y, m: c.m - 1 } : { y: c.y - 1, m: 11 }; render(); });
$('mNext').addEventListener('click', () => { const c = S.cal; S.cal = c.m < 11 ? { y: c.y, m: c.m + 1 } : { y: c.y + 1, m: 0 }; render(); });
$('addRem').addEventListener('click', () => remForm(null, { date: '' }));
$('addRemDay').addEventListener('click', () => remForm(null, { date: S.calSel }));
$('ics').addEventListener('click', () => saveFile('lich-dong-ho.ics', icsText()));

$('v-quy').addEventListener('click', async (e) => {
  let x;
  if ((x = e.target.closest('[data-fe]'))) fundForm(x.dataset.fe);
  else if ((x = e.target.closest('[data-tx]'))) txForm(x.dataset.tx);
  else if ((x = e.target.closest('[data-ok]'))) {
    const p = S.d.pledges[x.dataset.ok], a = S.d.acts[p.act];
    if (!S.d.funds[p.fund]) return toast('Quỹ của khoản này không còn, hãy ghi thu thủ công.');
    const o = { id: uid(), at: new Date().toISOString(), by: S.uid || '', type: 'in', amount: +p.amount || 0, date: p.date || ymd(today0()), fund: p.fund, act: p.act || '', who: p.name, pid: p.pid || '', purpose: a ? a.name : 'Đóng góp ' + S.d.funds[p.fund].name, note: [p.method === 'tm' ? 'Tiền mặt' : 'Chuyển khoản', p.note].filter(Boolean).join(' · ') };
    if (await act(() => api.put('tx', o))) act(() => api.del('pledges', p.id), 'Đã xác nhận và ghi sổ');
  } else if ((x = e.target.closest('[data-no]'))) { const p = S.d.pledges[x.dataset.no]; if (await ask(`Bỏ báo đóng góp của ${p.name}?`, 'Bỏ báo đóng góp?', 'Bỏ')) act(() => api.del('pledges', p.id)); }
  else if (e.target.id === 'more') { ledN += 200; drawLedger(); }
  else if (e.target.id === 'seedFunds') {
    act(async () => { let i = 1; for (const [n, k] of [['Quỹ khuyến học', 'khuyenhoc'], ['Quỹ hương hỏa', 'huonghoa'], ['Quỹ xây dựng nhà thờ họ', 'xaydung']]) await api.put('funds', { id: uid(), name: n, kind: k, order: String(i++), at: new Date().toISOString() }); }, 'Đã tạo 3 quỹ');
  }
});
$('addFund').addEventListener('click', () => fundForm());
$('addAct').addEventListener('click', () => actForm());
$('addTx').addEventListener('click', () => txForm());
for (const id of ['lf', 'lt', 'ly']) $(id).addEventListener('change', drawLedger);
$('lq').addEventListener('input', drawLedger);
$('csv').addEventListener('click', () => saveFile('so-quy-dong-ho.csv', csvText()));

$('v-them').addEventListener('click', (e) => { const x = e.target.closest('[data-skin]'); if (x) { S.skin = x.dataset.skin; store.set('gp-skin', S.skin); if (S.in) mineApi.put({ ...(S.mine.prefs || {}), id: 'prefs', kind: 'prefs', skin: S.skin }).catch(() => {}); render(); } const fz = e.target.closest('[data-fs]'); if (fz) setFs(+fz.dataset.fs); const mz = e.target.closest('[data-md]'); if (mz) setMd(mz.dataset.md); const tp = e.target.closest('[data-tranh]'); if (tp) { S.layout = 't'; store.set('gp-layout', 't'); S.z = +store.get('gp-zt', 1) || 1; S.centered = false; } });
$('k1').addEventListener('change', drawKin); $('k2').addEventListener('change', drawKin);
$('editMeta').addEventListener('click', () => form('Thông tin dòng họ', [{ k: 'family', l: 'Tên dòng họ', w: 1, ph: 'vd. Phạm Khang' }, { k: 'branch', l: 'Chi, ngành', w: 1, ph: 'vd. Chi II - Ngành 2' }, { k: 'origin', l: 'Quê quán, nhà thờ họ', w: 1 }, { k: 'intro', l: 'Lời giới thiệu, gia huấn', t: 'area', w: 1 }], { ...S.meta, family: fam(), branch: br() }, (v) => act(() => api.meta(v), 'Đã lưu')));
$('copy').addEventListener('click', async () => { try { await navigator.clipboard.writeText(JSON.stringify({ meta: S.meta, ...Object.fromEntries(COLS.map((c) => [c, Object.values(S.d[c])])) }, null, 1)); toast('Đã sao chép toàn bộ dữ liệu'); } catch { toast('Trình duyệt không cho sao chép'); } });
$('imp').addEventListener('change', async () => {
  const f = $('imp').files[0]; $('imp').value = ''; if (!f) return;
  try {
    const d = JSON.parse(await f.text()); let n = 0;
    const plan = Array.isArray(d) ? { people: d } : d;
    await act(async () => {
      for (const c of COLS) {
        if (!Array.isArray(plan[c]) || !S.can.users) continue;
        for (const o of plan[c]) if (o && typeof o.id === 'string' && /^[A-Za-z0-9_\-.~:@+]{1,100}$/.test(o.id)) { await api.put(c, o); n++; }
      }
      if (plan.meta && S.can.users) await api.meta({ family: String(plan.meta.family || ''), branch: String(plan.meta.branch || ''), origin: String(plan.meta.origin || ''), intro: String(plan.meta.intro || '') });
    });
    toast(`Đã nhập ${n} mục`);
  } catch { toast('Tệp không đúng định dạng gia phả'); }
});

document.addEventListener('submit', (e) => {
  const f = e.target;
  if (f.id === 'srvIn') {
    e.preventDefault();
    const u = $('si-u').value.trim().toLowerCase(), pw = $('si-p').value;
    srvFetch('/login', { method: 'POST', body: JSON.stringify({ u, p: pw }) }).then(async (m) => {
      await srvLoad();
      if (m.must) { toast('Vui lòng đổi mật khẩu'); render(); return; }
      toast('Kính chào ' + (m.name || u)); location.hash = S.back && S.back !== 'tk' ? S.back : 'home'; render();
    }).catch((er) => toast(er.message || 'Không đăng nhập được'));
    return;
  }
  if (f.id === 'pwF') {
    e.preventDefault();
    if ($('pw-n').value !== $('pw-n2').value) return toast('Hai lần nhập mật khẩu mới không khớp');
    const first = !!(S.srvMe && S.srvMe.must);
    srvFetch('/password', { method: 'POST', body: JSON.stringify({ op: $('pw-o').value, np: $('pw-n').value }) }).then(async () => {
      await srvLoad(); f.reset(); toast('Đã đổi mật khẩu');
      if (first) { location.hash = S.back && S.back !== 'tk' ? S.back : 'home'; render(); }
    }).catch((er) => toast(er.message || 'Không đổi được mật khẩu'));
    return;
  }
  if (f.id === 'nuF') {
    e.preventDefault();
    const o = { uid: $('nu-uid').value.trim().toLowerCase(), name: $('nu-name').value.trim(), pid: $('nu-pid').value, role: $('nu-role').value };
    act(() => srvFetch('/users', { method: 'POST', body: JSON.stringify(o) }).then(srvLoad), `Đã tạo tài khoản ${o.uid}, mật khẩu 123456`).then((ok) => { if (ok) $('sheet').close(); });
    return;
  }
  if (f.id === 'regF') {
    e.preventDefault();
    const name = $('r-name').value.trim(); if (!name) return toast('Vui lòng điền họ tên');
    const old = myMember() || {};
    const o = { ...old, id: S.who.uid, name, pid: $('r-pid').value, branch: $('r-branch').value.trim(), phone: $('r-phone').value.trim(), msg: $('r-msg').value.trim(), at: old.at || new Date().toISOString() };
    document.activeElement.blur();
    const auto = !old.name && siteCfg().autoApprove;
    act(() => api.put('members', o), old.name ? 'Đã lưu hồ sơ' : auto ? 'Đã đăng ký' : 'Đã gửi đăng ký, chờ trưởng họ duyệt').then((ok) => { if (ok && !old.name) { S.tkTab = 'in'; render(); } });
  } else if (f.id === 'pfF') {
    e.preventDefault(); document.activeElement.blur();
    act(() => mineApi.put({ ...(S.mine.prefs || {}), id: 'prefs', kind: 'prefs', gio: $('p-gio').value, ev: $('p-ev').checked, act: $('p-act').checked, art: $('p-art').checked }), 'Đã lưu cách nhắc lịch');
  } else if (f.id === 'remCfg') {
    e.preventDefault();
    const o = { id: 'remind', alertDays: Math.max(0, Math.min(14, +$('c-alertDays').value || 0)), upDays: Math.max(7, Math.min(365, +$('c-upDays').value || 60)), gio: $('c-gio').checked, ev: $('c-ev').checked, act: $('c-act').checked, lead: $('c-lead').value };
    remDirty = false; act(() => api.put('config', o), 'Đã lưu cấu hình nhắc lịch');
  } else if (f.id === 'siteCfg') {
    e.preventDefault();
    const o = { id: 'site' }; for (const k of Object.keys(DEFSITE)) { const el = $('g-' + k); o[k] = el.type === 'checkbox' ? el.checked : el.value.trim(); }
    siteDirty = false; act(() => api.put('config', o), 'Đã lưu cấu hình trang');
  }
});
$('remCfg').addEventListener('input', () => (remDirty = true));
$('siteCfg').addEventListener('input', () => (siteDirty = true));
$('mx').addEventListener('change', () => (mxDirty = true));
$('saveRoles').addEventListener('click', () => {
  const perms = {};
  for (const [r] of ROLES) { if (r === 'admin') continue; perms[r] = {}; for (const [k] of PERMS) { const el = $(`mx-${r}-${k}`); if (el && !el.disabled) perms[r][k] = el.checked; } }
  mxDirty = false; act(() => api.put('config', { id: 'roles', perms }), 'Đã lưu phân quyền');
});
$('mq').addEventListener('input', drawMembers);
$('addMem').addEventListener('click', userSearch);
document.addEventListener('click', (e) => { if (e.target.id === 'srvOut') act(() => srvFetch('/logout', { method: 'POST' }).then(srvLoad), 'Đã đăng xuất'); });
$('v-them').addEventListener('change', (e) => {
  const id = e.target.dataset.role;
  if (id && e.target.value) act(() => api.put('roles', { id, role: e.target.value, at: new Date().toISOString(), by: S.who.uid }), 'Đã đổi vai trò');
});
$('v-them').addEventListener('click', async (e) => {
  let x;
  if ((x = e.target.closest('[data-mf]'))) { S.mf = x.dataset.mf; drawMembers(); }
  else if ((x = e.target.closest('[data-ok-m]'))) { const id = x.dataset.okM; act(() => api.put('roles', { id, role: 'member', at: new Date().toISOString(), by: S.who.uid }), 'Đã duyệt thành viên'); }
  else if ((x = e.target.closest('[data-rs-m]'))) { const id = x.dataset.rsM; if (await ask(`Đặt lại mật khẩu của ${S.names[id] || id} về 123456? Người này sẽ phải đổi mật khẩu khi đăng nhập lại.`)) act(() => srvFetch('/users/reset', { method: 'POST', body: JSON.stringify({ uid: id }) }).then(srvLoad), 'Đã đặt lại mật khẩu về 123456'); }
  else if ((x = e.target.closest('[data-del-m]')) && S.mode === 'srv') { const id = x.dataset.delM; if (await ask(`Xóa tài khoản ${id} (${S.names[id] || ''})? Người này không đăng nhập được nữa.`)) act(() => srvFetch('/users/delete', { method: 'POST', body: JSON.stringify({ uid: id }) }).then(srvLoad), 'Đã xóa tài khoản'); }
  else if ((x = e.target.closest('[data-del-m]'))) { const id = x.dataset.delM; if (await ask(`Xóa ${S.names[id] || (S.d.members[id] || {}).name || 'thành viên này'} khỏi danh sách? Người này trở thành khách.`)) act(async () => { if (S.d.members[id]) await api.del('members', id); if (S.d.roles[id]) await api.del('roles', id); }, 'Đã xóa thành viên'); }
  else if (e.target.id === 'migC') {
    const ps = Object.values(P()).filter((p) => p.phone || p.place);
    act(async () => { for (const p of ps) { const c = { ...(S.d.contacts[p.id] || {}), id: p.id, phone: p.phone || '', place: p.place || '' }; await api.put('contacts', c); const o = { ...p }; delete o.phone; delete o.place; await api.put('people', o); } }, 'Đã chuyển thông tin liên lạc');
  }
});
$('sheet').addEventListener('click', (e) => { const x = e.target.closest('[data-ua]'); if (x) { const id = x.dataset.ua; act(() => api.put('roles', { id, role: $('ur-' + id).value, at: new Date().toISOString(), by: S.who.uid }), 'Đã thêm thành viên').then(() => $('sheet').close()); } });
$('v-tk').addEventListener('click', (e) => {
  const x = e.target.closest('[data-tk]');
  if (x) { S.tkTab = x.dataset.tk; render(); return; }
  if (e.target.id === 'asGuest') { location.hash = 'home'; return; }
  if (e.target.id === 'login') {
    if (!approved()) return;
    store.set('gp-login', S.who.uid);
    const m = myMember(); if (m) api.put('members', { ...m, last: new Date().toISOString() }).catch(() => {});
    toast('Kính chào ' + (myName() || 'bạn')); location.hash = S.back && S.back !== 'tk' ? S.back : 'home'; render();
  } else if (e.target.id === 'logout' && S.mode === 'srv') {
    S.preview = ''; if (navigator.serviceWorker && navigator.serviceWorker.controller) navigator.serviceWorker.controller.postMessage('logout');
    act(async () => { if (S.push === 'on') await pushSet(false); await srvFetch('/logout', { method: 'POST' }); await srvLoad(); }, 'Đã đăng xuất');
  } else if (e.target.id === 'logout') {
    store.set('gp-login', ''); S.preview = ''; S.tkTab = 'in'; toast('Đã đăng xuất'); render();
  }
});
$('v-tk').addEventListener('change', (e) => { if (e.target.id === 'pv') { S.preview = e.target.value; render(); } });

function route() {
  let h = location.hash.slice(1); if (h === 'tk' && S.view && S.view !== 'tk') S.back = S.view;
  const ba = /^bai-(.+)$/.exec(h); if (ba) h = 'bai'; else if (h === 'bai') { h = 'tin'; S.pk = 'bai'; }
  const tn = /^tin-(.+)$/.exec(h); if (tn) { h = 'tin'; if (S.post !== tn[1]) { S.post = tn[1]; S.reTo = ''; } } else if (h === 'tin') S.post = '';
  const tm = /^them-(\w+)$/.exec(h); if (tm) { h = 'them'; S.sub = tm[1]; } else if (h === 'them') S.sub = '';
  if (ba && S.art !== ba[1]) { S.art = ba[1]; S.reTo = ''; }
  S.view = VIEWS.includes(h) ? h : 'home'; $('main').scrollTop = 0; render(); }
addEventListener('hashchange', route);

/* ================= boot ================= */
route();
(async () => {
  let db = null, probe = '';
  try { db = window.claude && window.claude.use ? await window.claude.use('db') : null; } catch {}
  if (db) {
    S.mode = 'cloud';
    api = cloudApi(db);
    try { userCap = await window.claude.use('user'); } catch {}
    try { dl = await window.claude.use('downloads'); } catch {}
    const w = { uid: '', owner: false, canW: false, canA: false, out: false };
    if (userCap) {
      try { w.uid = (await userCap.id()) || ''; } catch {}
      try { w.owner = !!(await userCap.isOwner()); } catch {}
      try { w.canW = (await userCap.can('data.write')) !== false; } catch { w.canW = true; }
      try { w.canA = !!(await userCap.canEdit()); } catch {}
    }
    if (w.owner) { w.canW = true; w.canA = true; }
    S.who = w; S.uid = w.uid;
    if (w.uid) names([w.uid]);
    mineApi = w.uid ? cloudMine(db, w.uid) : localMine();
    $('mode').textContent = 'Dữ liệu lưu chung trên claude.ai. Khách (Viewer) không đọc được tài chính, thông tin liên lạc và danh sách thành viên; các mục này cần mức Contributor trở lên. Sổ quỹ chỉ mức Editor ghi được.';
  } else if (window.claude) {
    S.mode = 'out'; S.who = { uid: '', owner: false, canW: false, canA: false, out: true }; S.loaded = true;
    const no = async () => { throw { code: 'invalid_argument' }; };
    api = { put: no, del: no, meta: no }; mineApi = { put: no, del: no };
    $('mode').textContent = 'Chưa đăng nhập: không đọc được dữ liệu dòng họ.';
  } else if ((probe = await srvProbe()) !== 'static') {
    S.mode = 'srv'; api = srvApi(); mineApi = srvMine();
    swSetup();
    if (probe === 'down') toast('Mạng đang chập chờn: tạm hiện dữ liệu đã lưu, sẽ tự cập nhật khi có mạng');
    $('mode').textContent = 'Dữ liệu lưu chung trên máy chủ của dòng họ. Khách chỉ xem phả đồ và tin chung.';
    await srvLoad();
  } else {
    S.mode = 'local'; S.who = { uid: 'local', owner: true, canW: true, canA: true, out: false }; S.uid = 'local';
    api = localApi(); mineApi = localMine();
    $('mode').textContent = 'Chế độ thử trên máy: dữ liệu chỉ lưu trên trình duyệt này.';
  }
  render();
})();
}
