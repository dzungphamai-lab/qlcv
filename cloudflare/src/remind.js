/* Tính các việc cần nhắc cho một thành viên vào một ngày (giờ Việt Nam): giỗ, sự kiện, hạn đóng góp, ghi nhớ riêng.
   Cùng quy tắc với phần nhắc lịch trong trang (js/app.js: occ, remindOcc). */
const pad = (n) => String(n).padStart(2, '0');
const ymd = (y, m, d) => `${y}-${pad(m)}-${pad(d)}`;
function parseGio(s) { const m = /(\d{1,2})\D+(\d{1,2})/.exec(s || ''); if (!m) return null; const d = +m[1], mo = +m[2]; return d >= 1 && d <= 30 && mo >= 1 && mo <= 12 ? { d, m: mo } : null; }
function addDay(y, m, d, n) { const t = new Date(Date.UTC(y, m - 1, d + n)); return [t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate()]; }

/* sự kiện của một ngày dương lịch [y, m, d] */
function dayEvents(L, D, uid, mine, [y, m, d]) {
  const k = ymd(y, m, d), lu = L.toLunar(d, m, y);
  const nx = addDay(y, m, d, 1), ln = lu.d >= 29 ? L.toLunar(nx[2], nx[1], nx[0]) : null, lastDay = !!(ln && ln.d === 1);
  const lm = (gd, gm) => !lu.leap && lu.m === gm && (lu.d === gd || (gd === 30 && lu.d === 29 && lastDay));
  const out = [];
  for (const p of Object.values(D.people)) { const g = p.dead && parseGio(p.gio); if (g && lm(g.d, g.m)) out.push({ kind: 'gio', pid: p.id, text: `Giỗ ${p.name} (${g.d}/${g.m} âm lịch)` }); }
  for (const p of Object.values(D.posts)) if (p.date === k) out.push({ kind: 'ev', text: p.title + (p.place ? ' · ' + p.place : '') });
  for (const a of Object.values(D.acts)) {
    if (a.status === 'closed') continue;
    if (a.start === k) out.push({ kind: 'act', text: a.name + (a.place ? ' · ' + a.place : '') });
    if (a.end && a.end === k && a.end !== a.start) out.push({ kind: 'act', text: 'Hạn đóng góp: ' + a.name });
  }
  for (const r of mine) {
    if (r.kind === 'prefs' || !r.date || r.done) continue;
    const hit = r.rep === 'y' ? r.date.slice(5) === k.slice(5) && r.date <= k
      : r.rep === 'yl' ? lm(r.ld, r.lm) && r.date <= k
      : r.rep === 'ml' ? !lu.leap && (lu.d === r.ld || (r.ld === 30 && lu.d === 29 && lastDay)) && r.date <= k
      : r.date === k;
    if (hit) out.push({ kind: 'mine', text: r.title });
  }
  return out;
}

/* tổ tiên trực hệ của người dùng (và vợ chồng của họ), cho lựa chọn "chỉ tổ tiên trực hệ" */
function directSet(D, pid) {
  const s = new Set(); let c = D.people[pid], n = 0;
  while (c && n++ < 300) { s.add(c.id); for (const p of Object.values(D.people)) if (p.spouseOf === c.id) s.add(p.id); c = D.people[c.parent]; }
  return s;
}

/* D: { people, posts, acts, config }, u: { uid, pid, prefs, mine }, today: [y, m, d] giờ Việt Nam */
export function remindFor(L, D, u, today) {
  const rc = { gio: true, ev: true, act: true, ...((D.config && D.config.remind) || {}) };
  const pf = { gio: 'all', ev: true, act: true, ...(u.prefs || {}) };
  const ds = pf.gio === 'direct' ? directSet(D, u.pid) : null;
  const keep = (o) => o.kind === 'mine' || (o.kind === 'gio' ? rc.gio && pf.gio !== 'off' && (!ds || ds.has(o.pid)) : o.kind === 'act' ? rc.act && pf.act : rc.ev && pf.ev);
  const t0 = dayEvents(L, D, u.uid, u.mine || [], today).filter(keep);
  const t1 = dayEvents(L, D, u.uid, u.mine || [], addDay(...today, 1)).filter(keep);
  const lines = [...t0.map((o) => 'Hôm nay · ' + o.text), ...t1.map((o) => 'Ngày mai · ' + o.text)];
  if (!lines.length) return null;
  const first = t0[0] || t1[0];
  return {
    title: (t0.length ? 'Hôm nay: ' : 'Ngày mai: ') + first.text.replace(/ \(\d+\/\d+ âm lịch\)$/, ''),
    body: lines.slice(0, 6).join('\n') + (lines.length > 6 ? `\n… và ${lines.length - 6} việc khác` : ''),
    url: '/#lich', tag: 'gp-' + ymd(...today)
  };
}
export const vnToday = (now = Date.now()) => { const t = new Date(now + 7 * 3600e3); return [t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate()]; };
