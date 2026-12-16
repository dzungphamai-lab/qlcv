/* Tranh phả đồ: vẽ cả cây thành một bức tranh treo tường (SVG).
   Cây xếp theo hàng đời: mỗi đời một hàng cân giữa, các khung tên rải đều, hàng sau rộng dần như hình tháp
   (không hẹp lại đột ngột ở các đời trẻ), dây nối cong từ cha mẹ xuống từng người con.
   Khung tranh dựng theo một khổ danh nghĩa rộng 1000, cao 1000/tỉ lệ, rồi phóng cả khung theo độ lớn của cây.
   Bốn kiểu nền:
     long – rồng mây chìm (vector tách từ mẫu 1), viền đỏ hồi văn
     kim  – hoàng kim (mẫu 3): nét phượng mây vector, rồng vàng, cuốn thư, hạc sen cắt từ ảnh mẫu
     gam  – gấm vàng (mẫu 2): viền hoa văn vàng, rồng chầu, dải rồng chân tranh cắt từ ảnh mẫu
     tron – giấy trơn, viền chỉ đỏ */
(function () {
  const E = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const FONT = '"Noto Serif",Georgia,"Times New Roman",serif';
  /* phông miễn phí (SIL OFL, thư mục fonts/): chữ thư pháp cho tên họ, câu đối; chữ in trang trọng cho dòng phụ */
  const LATIN = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';
  const VIET = 'U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB';
  /* [tên phông, tệp, độ đậm, bảng mã, tên hiển thị]; tệp một phần tử = phông thư pháp Việt (fonts/vn, đã lọc chữ Việt) */
  const FONTS = {
    ongdo: ['PG TMC Ong Do', ['fonts/vn/tmc-ongdo.woff2'], 400, 'vni', 'TMC Ông Đồ'],
    xuan: ['PG Thu Phap Xuan', ['fonts/vn/thuphap-xuan.woff2'], 400, '', 'Thư pháp Xuân'],
    thanhcong: ['PG Thanh Cong', ['fonts/vn/thanh-cong.woff2'], 400, '', 'Thư pháp Thành Công'],
    odgia: ['PG UTM Ong Do Gia', ['fonts/vn/utm-ongdo-gia.woff2'], 400, '', 'UTM Ông Đồ Già'],
    odtre: ['PG UTM Ong Do Tre', ['fonts/vn/utm-ongdo-tre.woff2'], 400, '', 'UTM Ông Đồ Trẻ'],
    thienan: ['PG UTM Thien An', ['fonts/vn/utm-thien-an.woff2'], 400, '', 'UTM Thư pháp Thiên Ân'],
    butlong1: ['PG UVN But Long 1', ['fonts/vn/uvn-butlong1.woff2'], 400, '', 'UVN Bút Lông 1'],
    butlong2: ['PG UVN But Long 2', ['fonts/vn/uvn-butlong2.woff2'], 400, '', 'UVN Bút Lông 2'],
    mucham: ['PG UVN Muc Cham', ['fonts/vn/uvn-mucham.woff2'], 400, '', 'UVN Mực Chấm'],
    benxuan: ['PG UVN Ben Xuan', ['fonts/vn/uvn-benxuan.woff2'], 400, '', 'UVN Bến Xuân'],
    codien: ['PG UVN Co Dien', ['fonts/vn/uvn-codien.woff2'], 400, '', 'UVN Cổ Điển'],
    charm: ['PG Charm', 'charm', 700, '', 'Charm'], pattaya: ['PG Pattaya', 'pattaya', 400, '', 'Pattaya'],
    dancing: ['PG Dancing', 'dancing-script', 700, '', 'Dancing Script'], playball: ['PG Playball', 'playball', 400, '', 'Playball'],
    display: ['PG Display', 'noto-serif-display', 700, '', ''],
  };
  const ffiles = (k) => { const [, f, w] = FONTS[k]; return Array.isArray(f) ? f : [`fonts/${f}-latin-${w}-normal.woff2`, `fonts/${f}-vietnamese-${w}-normal.woff2`]; };
  /* url(u) trả về đường dẫn tệp; khi xuất ảnh thay bằng data: để phông đi theo ảnh */
  const fontCss = (keys, url = (u) => u) => keys.map((k) => {
    const [fam, , w] = FONTS[k], fs = ffiles(k), ff = (u, r) => `@font-face{font-family:'${fam}';font-weight:${w};font-display:block;src:url(${url(u)}) format('woff2')${r ? ';unicode-range:' + r : ''}}`;
    return fs.length === 1 ? ff(fs[0]) : ff(fs[0], LATIN) + ff(fs[1], VIET);
  }).join('');
  /* phông thư pháp cũ (TMC, VNI-…) dùng bảng mã VNI: đổi chữ Unicode sang mã VNI khi vẽ */
  const TN = { '\u0301': 'ù', '\u0300': 'ø', '\u0309': 'û', '\u0303': 'õ', '\u0323': 'ï' }, TC = { '\u0301': 'á', '\u0300': 'à', '\u0309': 'å', '\u0303': 'ã', '\u0323': 'ä' };
  const TB = { '\u0301': 'é', '\u0300': 'è', '\u0309': 'ú', '\u0303': 'ü', '\u0323': 'ë' }, TI = { '\u0301': 'í', '\u0300': 'ì', '\u0309': 'æ', '\u0303': 'ó', '\u0323': 'ò' };
  const toVNI = (s) => {
    let o = '';
    for (const ch of String(s)) {
      if (ch === 'đ') { o += 'ñ'; continue; } if (ch === 'Đ') { o += 'Ñ'; continue; }
      const d = ch.normalize('NFD'), b = d[0]; if (d.length === 1) { o += ch; continue; }
      const ms = [...d.slice(1)], up = b !== b.toLowerCase(), U = (x) => (up ? x.toUpperCase() : x);
      const tone = ms.find((m) => TN[m]), mod = ms.find((m) => !TN[m]);
      if (/[iI]/.test(b) && !mod) o += U(TI[tone]);
      else if (/[yY]/.test(b) && tone === '\u0323' && !mod) o += U('î');
      else if (mod === '\u031B') o += U(b.toLowerCase() === 'o' ? 'ô' : 'ö') + (tone ? U(TN[tone]) : '');
      else if (mod === '\u0302') o += b + U(tone ? TC[tone] : 'â');
      else if (mod === '\u0306') o += b + U(tone ? TB[tone] : 'ê');
      else o += b + (tone ? U(TN[tone]) : '');
    }
    return o;
  };
  let loaded = false;
  const loadFonts = () => { if (loaded || typeof document === 'undefined') return; loaded = true; const st = document.createElement('style'); st.textContent = fontCss(Object.keys(FONTS)); document.head.append(st); };
  const up = (s) => String(s || '').toLocaleUpperCase('vi');
  const CG = 10, UG = 26, LS = 14, LABW = 118, IMG = 'img/pg-';
  const KIND = (d) => (d < 2 ? 'h' : d === 2 ? 'v1' : 'v2');
  const BWD = (d) => (d === 0 ? 250 : d === 1 ? 214 : d === 2 ? 92 : 82);
  const RATIOS = { '16:9': 16 / 9, '3:2': 1.5, a: Math.SQRT2, '4:3': 4 / 3, '1:1': 1, '3:4': 0.75, ap: 1 / Math.SQRT2, '2:3': 2 / 3 };
  const DEF = { font: 'ongdo', bg: 'long', ratio: 'auto', l1: 'PHẢ ĐỒ DÒNG HỌ', fam: '', br: '', sub: '', cl: '', cr: '', foot: '' };

  const key = (L) => { let d = ''; for (let x = 0; x + 22 <= L; x += 22) d += `M${x} 20V2h18v14h-10v-6h4`; return `<path d="${d}" fill="none" stroke="#f6d27a" stroke-width="2.2"/>`; };
  const notch = (a, b, w, h, c) => `M${a + c} ${b}H${a + w - c}V${b + c}H${a + w}V${b + h - c}H${a + w - c}V${b + h}H${a + c}V${b + h - c}H${a}V${b + c}H${a + c}Z`;
  const img = (n, x, y, w, h, par) => `<image href="${IMG}${n}.webp" x="${x}" y="${y}" width="${w}" height="${h}"${par ? ` preserveAspectRatio="${par}"` : ''}/>`;

  /* chữ chạy theo cung (cuốn thư, băng rôn uốn vồng lên ở giữa): đầu mút thấp hơn giữa h đơn vị */
  const arc = (id, y, hw, h, txt, attrs) => `<path id="${id}" d="M${-hw} ${y + h}Q0 ${y - h} ${hw} ${y + h}" fill="none"/><text ${attrs}><textPath href="#${id}" startOffset="50%" text-anchor="middle">${txt}</textPath></text>`;

  /* thông số khung của từng kiểu nền, theo khổ danh nghĩa W=1000 */
  const FRAME = {
    long: { B: 24, cx: 66, cw: 56, SX: 112, TY: 192, FY: 52 },
    kim: { B: 38, cx: 82, cw: 58, SX: 124, TY: 214, FY: 62 },
    gam: { B: 26, cx: 70, cw: 56, SX: 114, TY: 192, FY: 96 },
    tron: { B: 18, cx: 60, cw: 54, SX: 104, TY: 176, FY: 44 },
  };

  function layout(o) {
    const { roots, kids, spouses } = o;
    const gens = [];
    const walk = (p, d, par) => {
      const u = { p, m: [p, ...spouses(p.id)], d, par, root: !par };
      (gens[d] = gens[d] || []).push(u);
      for (const k of kids(p.id)) walk(k, d + 1, u);
    };
    for (const r of roots) walk(r, 0, null);
    let maxW = 2;
    for (const row of gens.slice(2)) for (const u of row) for (const q of u.m) maxW = Math.max(maxW, String(q.name || '').trim().split(/\s+/).length);
    const BHV = 46 + maxW * 23 + 34;
    const BHD = (d) => (d === 0 ? 118 : d === 1 ? 104 : d === 2 ? BHV + 8 : BHV);
    const uw = (u) => u.m.length * BWD(u.d) + (u.m.length - 1) * CG;
    /* khe giữa hai khung: anh em ruột sát nhau, khác nhà cách xa hơn */
    const gw = (a, b) => (a.par === b.par ? (a.root ? 3 : 1) : 2.4);
    const N = gens.map((row) => row.reduce((s, u, i) => s + uw(u) + (i ? UG * gw(row[i - 1], u) : 0), 0));
    /* độ rộng hàng: không hẹp hơn hàng trên (nở dần), nhưng không giãn quá 2,2 lần tự nhiên */
    const T = []; let pm = 0;
    N.forEach((n, d) => { T[d] = Math.max(n, Math.min(pm, n * 1.8)); pm = Math.max(pm, T[d]); });
    const TW = Math.max(...T, 300);
    gens.forEach((row, d) => {
      const ws = row.map((u, i) => (i ? gw(row[i - 1], u) : 0));
      const wsum = ws.reduce((a, b) => a + b, 0) + (row.length > 1 ? 2 : 0);
      const ex = T[d] - N[d];
      let x = (TW - T[d]) / 2 + (row.length > 1 ? ex / wsum : ex / 2);
      row.forEach((u, i) => {
        if (i) x += UG * ws[i] + ex * ws[i] / wsum;
        u.x = x; u.w = uw(u); u.cx = x + u.w / 2; u.bx = x + BWD(d) / 2; x += u.w;
      });
    });
    let sumBH = 0; for (let d = 0; d < gens.length; d++) sumBH += BHD(d);
    /* dây nối vuông góc không cắt nhau:
       mỗi nhà: cuống từ cha mẹ xuống làn chuyển (nếu cha mẹ không đứng trên đàn con) → sang ngang tới điểm t trong khoảng đàn con
       → xuống thanh ngang chung của đàn con → thả dây xuống từng con. Thứ tự nhà ở hàng trên và hàng dưới như nhau nên
       chỉ cần: các đoạn chuyển cùng hướng mà chồng nhau thì đoạn ở phía "đuôi" nằm làn sâu hơn → không có giao cắt. */
    const fams = [], NL = [0], M = 20;
    for (let d = 1; d < gens.length; d++) {
      const fs = [];
      for (const u of gens[d - 1]) {
        const ks = gens[d].filter((k) => k.par === u); if (!ks.length) continue;
        const px = u.m.length > 1 ? u.x + BWD(d - 1) + CG / 2 : u.cx, xs = ks.map((k) => k.bx);
        const a = Math.min(...xs), b = Math.max(...xs), t = Math.min(b, Math.max(a, px));
        fs.push({ px, xs, a, b, t, lane: -1 });
      }
      const sh = fs.filter((f) => Math.abs(f.t - f.px) > .5);
      /* sang phải: xếp từ phải sang trái; sang trái: từ trái sang phải; mỗi đoạn nằm dưới mọi đoạn đã xếp mà nó chồng lên */
      const order = [...sh.filter((f) => f.t > f.px).sort((p, q) => q.px - p.px), ...sh.filter((f) => f.t < f.px).sort((p, q) => p.px - q.px)];
      const placed = [];
      for (const f of order) {
        const lo = Math.min(f.px, f.t), hi = Math.max(f.px, f.t);
        let l = 0; for (const g of placed) if (g.lo - M < hi && lo < g.hi + M) l = Math.max(l, g.lane + 1);
        f.lane = l; placed.push({ lo, hi, lane: l });
      }
      fams[d] = fs; NL[d] = placed.length ? Math.max(...placed.map((g) => g.lane)) + 1 : 0;
    }
    const GAP = (d) => 18 + NL[d] * LS + 26;
    let sumG = 0; for (let d = 1; d < gens.length; d++) sumG += GAP(d);
    return { gens, BHD, maxW, TW, sumBH, sumG, GAP, fams, NL, depth: gens.length - 1 };
  }

  /* chọn khoảng cách hàng và độ phóng khung cho vừa tỉ lệ */
  function fit(L, F, R) {
    const H = 1000 / R, cwN = 1000 - 2 * F.SX, chN = H - F.TY - F.FY;
    const TCW = L.TW + 2 * LABW;
    /* các đời đứng gần nhau: chỉ nới thêm tối đa 40 mỗi khoảng để vừa khổ */
    const VG = L.depth ? Math.min(40, Math.max(0, ((chN / cwN) * TCW - L.sumBH - L.sumG) / L.depth)) : 0;
    const TCH = L.sumBH + L.sumG + L.depth * VG;
    const Z = Math.max(TCW / cwN, TCH / chN, 1.5);
    return { R, H, VG, TCW, TCH, Z, cwN, chN };
  }

  /* đo chữ thật sau khi phông tải xong, thu nhỏ chữ nào tràn khung; chữ cùng nhóm (một vế câu đối) thu đều nhau */
  function fitText(root) {
    const gs = {};
    for (const t of root.querySelectorAll('text[data-fit]')) {
      const fs = +(t.dataset.fs || (t.dataset.fs = t.getAttribute('font-size'))); t.setAttribute('font-size', fs);
      const r = Math.min(1, +t.dataset.fit / (t.getComputedTextLength() || 1)), g = t.dataset.fg || Math.random();
      gs[g] = gs[g] || { r: 1, ts: [] }; gs[g].r = Math.min(gs[g].r, r); gs[g].ts.push(t);
    }
    for (const { r, ts } of Object.values(gs)) if (r < 1) for (const t of ts) t.setAttribute('font-size', (+t.dataset.fs * r).toFixed(2));
  }
  /* tải phông đang chọn rồi căn chữ */
  function fitWhenReady(root, key) {
    const k = FONTS[key] ? key : 'ongdo';
    Promise.all([k, 'display'].map((x) => document.fonts.load(`${FONTS[x][2]} 40px '${FONTS[x][0]}'`, 'ẠÂ').catch(() => {}))).then(() => fitText(root));
  }
  function svg(o) {
    const { kids, sel, hits, today } = o;
    const c = { ...DEF, ...(o.cfg || {}) };
    loadFonts();
    const fk = FONTS[c.font] && c.font !== 'display' ? c.font : 'ongdo';
    const V = FONTS[fk][3] === 'vni' ? toVNI : (x) => x; /* chữ viết bằng phông thư pháp */
    const FQ = FONT.replace(/"/g, "'"), SF = `'${FONTS[fk][0]}',${FQ}`, TF = `'PG Display',${FQ}`, SW = FONTS[fk][2];
    const meta = o.meta || {};
    const A = window.PosterArt || {};
    const bg = FRAME[c.bg] ? c.bg : 'long', F = FRAME[bg];
    const L = layout(o);
    let G;
    if (RATIOS[c.ratio]) G = fit(L, F, RATIOS[c.ratio]);
    else { /* tự động: khổ nào ít khoảng trống nhất */
      for (const r of [16 / 9, 1.5, Math.SQRT2, 4 / 3]) { const g = fit(L, F, r); if (!G || g.Z * g.Z * g.H < G.Z * G.Z * G.H) G = g; }
    }
    const { H, VG, Z } = G, W = 1000;
    const PW = Math.round(W * Z), PH = Math.round(H * Z);
    const RY = []; { let y = 0; for (let d = 0; d <= L.depth; d++) { RY[d] = y; y += L.BHD(d) + (d < L.depth ? L.GAP(d + 1) + VG : 0); } }
    const ox = Z * F.SX + (Z * G.cwN - G.TCW) / 2 + LABW, oy = Z * F.TY + (Z * G.chN - G.TCH) * 0.42;

    /* ---------- khung tên ---------- */
    const box = (q, x, d) => {
      const y = RY[d], bw = BWD(d), bh = L.BHD(d), kd = KIND(d);
      const elder = q.dead || kids(q.spouseOf || q.id).length;
      const lab = !elder ? '' : q.gender === 'f' ? (q.dead ? 'CỤ BÀ' : 'BÀ') : (q.dead ? 'CỤ ÔNG' : 'ÔNG');
      const g = /(\d{1,2})\D+(\d{1,2})/.exec(q.gio || '');
      const gio = q.dead && g ? `Giỗ ${+g[1]}/${+g[2]} âm lịch` : '';
      const on = sel === q.id, hit = (hits || []).includes(q.id);
      let s = `<g class="pb" data-id="${E(q.id)}" role="button" aria-label="${E(q.name)}"><title>${E(q.name)}</title>`;
      if (on || hit) s += `<rect x="${x - 9}" y="${y - 9}" width="${bw + 18}" height="${bh + 18}" rx="8" fill="none" stroke="${on ? '#1d7563' : '#e0453a'}" stroke-width="4"/>`;
      if (kd === 'h') {
        s += `<path d="${notch(x, y, bw, bh, 12)}" fill="#8e2a1a"/>` +
          `<path d="${notch(x + 5, y + 5, bw - 10, bh - 10, 9)}" fill="url(#pgG)" stroke="#fff3c4" stroke-width="1.2"/>` +
          `<path d="${notch(x + 11, y + 11, bw - 22, bh - 22, 6)}" fill="none" stroke="#b8801f" stroke-width="1.2"/>` +
          `<text x="${x + bw / 2}" y="${y + 32}" font-size="13" fill="#8e2a1a" text-anchor="middle" letter-spacing="1.5" font-weight="700">${lab}</text>`;
        const nm = up(q.name), fs = d === 0 ? 24 : 21, fitT = nm.length * fs * 0.62 > bw - 30;
        s += `<text x="${x + bw / 2}" y="${y + bh / 2 + 10}" font-size="${fs}" font-weight="700" fill="#6e0c09" text-anchor="middle"${fitT ? ` textLength="${bw - 30}" lengthAdjust="spacingAndGlyphs"` : ''}>${E(nm)}</text>`;
        if (gio) s += `<text x="${x + bw / 2}" y="${y + bh - 18}" font-size="13" fill="#8e2a1a" text-anchor="middle" font-style="italic">${gio}</text>`;
      } else {
        const ws = String(q.name || '').trim().split(/\s+/);
        const ty = y + 44 + (L.maxW - ws.length) * 11.5 + (kd === 'v1' ? 4 : 0);
        if (kd === 'v1') {
          s += `<path d="${notch(x, y, bw, bh, 9)}" fill="#9c2a17"/>` +
            `<rect x="${x + 6}" y="${y + 6}" width="${bw - 12}" height="${bh - 12}" rx="${(bw - 12) / 2.4}" fill="#fff8e1" stroke="#e0b25a" stroke-width="1.4"/>`;
        } else {
          s += `<path d="${notch(x, y, bw, bh, 7)}" fill="#fffaf0" stroke="#c9432a" stroke-width="2.4"/>` +
            `<path d="${notch(x + 4, y + 4, bw - 8, bh - 8, 5)}" fill="none" stroke="#e9a35a" stroke-width="1"/>`;
        }
        s += `<text x="${x + bw / 2}" y="${y + 30}" font-size="11.5" fill="#9c1f12" text-anchor="middle" letter-spacing=".6" font-weight="700">${lab}</text>` +
          ws.map((w, i) => { const t = up(w); return `<text x="${x + bw / 2}" y="${ty + i * 23 + 17}" font-size="17" font-weight="700" fill="#6e0c09" text-anchor="middle"${t.length > 7 ? ` textLength="${bw - 18}" lengthAdjust="spacingAndGlyphs"` : ''}>${E(t)}</text>`; }).join('') +
          (gio ? `<text x="${x + bw / 2}" y="${y + bh - 17}" font-size="12.5" fill="#9c1f12" text-anchor="middle" font-style="italic">${gio.replace(' âm lịch', '')}</text>` : '');
      }
      return s + '</g>';
    };
    let boxes = '', lines = '';
    L.gens.forEach((row, d) => row.forEach((u) => {
      let x = u.x; for (const q of u.m) { boxes += box(q, x, d); x += BWD(d) + CG; }
    }));
    for (let d = 1; d <= L.depth; d++) {
      const y1 = RY[d - 1] + L.BHD(d - 1), y2 = RY[d];
      for (const f of L.fams[d]) {
        const y0 = y1 + 18 + VG / 2, yb = y0 + L.NL[d] * LS;
        const yl = f.lane >= 0 ? y0 + f.lane * LS : yb;
        const p = `M${f.px} ${y1}V${yl}H${f.t}V${yb}` + (f.b > f.a ? `M${f.a} ${yb}H${f.b}` : '') + f.xs.map((x) => `M${x} ${yb}V${y2}`).join('');
        lines += `<path d="${p}" stroke="#fff6dc" stroke-width="7" opacity=".9"/><path d="${p}" stroke="#9c1f12" stroke-width="2.6"/>` + (f.xs.length > 1 || f.lane >= 0 ? `<circle cx="${f.t}" cy="${yb}" r="4.5" fill="#9c1f12"/>` : '');
      }
    }
    const genLab = RY.map((y, d) => `<g transform="translate(${-LABW / 2 - 6} ${y + L.BHD(d) / 2})"><rect x="-48" y="-22" width="96" height="44" rx="22" fill="#9c1f12" stroke="url(#pgV)" stroke-width="2.5"/><text y="8" font-size="22" font-weight="700" fill="#ffe7a6" text-anchor="middle" font-family="${TF}">Đời ${d + 1}</text></g>`).join('');
    const tree = `<g transform="translate(${ox} ${oy})">${genLab}<g fill="none" stroke-linecap="square">${lines}</g>${boxes}</g>`;

    /* ---------- khung tranh (tọa độ danh nghĩa, phóng Z) ---------- */
    const B = F.B, cx = W / 2;
    const famS = String(c.fam || meta.family || '').trim(), fam = up(famS), br = up(c.br || meta.branch || ''), l1 = up(c.l1 || '');
    const intro = String(meta.intro || '').split(/\n/).map((s) => s.trim()).filter(Boolean);
    const cl = c.cl || intro[0] || 'Cây có cội nước có nguồn', cr = c.cr || intro[1] || 'Con cháu nhớ ơn tổ tiên';
    const sub = c.sub || meta.origin || '';
    const foot = c.foot || `Con cháu họ ${meta.family || ''} kính lập · ${today || ''}`;

    /* nền + viền */
    let back = '';
    if (bg === 'long') {
      const T = A.pat;
      back = `<rect width="${W}" height="${H}" fill="#8e120c"/><rect x="2" y="2" width="${W - 4}" height="${H - 4}" fill="#b3170f" stroke="#f2c75c" stroke-width=".6"/>
<g transform="translate(3 3) scale(.6)">${key((W - 6) / .6)}</g><g transform="translate(3 ${H - 3}) scale(.6 -.6)">${key((W - 6) / .6)}</g>
<g transform="translate(3 ${H - 3}) rotate(-90) scale(.6)">${key((H - 6) / .6)}</g><g transform="translate(${W - 3} 3) rotate(90) scale(.6)">${key((H - 6) / .6)}</g>
<rect x="16" y="16" width="${W - 32}" height="${H - 32}" fill="url(#pgV)"/>
<rect x="${B - 4}" y="${B - 4}" width="${W - 2 * B + 8}" height="${H - 2 * B + 8}" fill="url(#pgBg)" stroke="#9c6a18" stroke-width=".8"/>
<rect x="${B}" y="${B}" width="${W - 2 * B}" height="${H - 2 * B}" fill="none" stroke="#c8902a" stroke-width=".5"/>
${T ? `<svg x="${B}" y="${B}" width="${W - 2 * B}" height="${H - 2 * B}" viewBox="0 0 ${T.w} ${T.h}" preserveAspectRatio="xMidYMid slice"><path d="${T.d}" fill="#c9a24a" opacity=".2"/></svg>` : ''}`;
    } else if (bg === 'kim') {
      const K = A.kim;
      back = `<rect width="${W}" height="${H}" fill="#d8392a"/>
<rect width="${W}" height="20" fill="url(#pgKb)"/><rect y="${H - 20}" width="${W}" height="20" fill="url(#pgKb)"/>
<rect width="20" height="${H}" fill="url(#pgKbv)"/><rect x="${W - 20}" width="20" height="${H}" fill="url(#pgKbv)"/>
${[[0, 0], [W - 20, 0], [0, H - 20], [W - 20, H - 20]].map(([x, y]) => `<rect x="${x + 1}" y="${y + 1}" width="18" height="18" fill="url(#pgV)" stroke="#a8741c" stroke-width=".6"/><path d="M${x + 5} ${y + 5}h10v10h-10zM${x + 8} ${y + 8}h4v4h-4z" fill="none" stroke="#b3170f" stroke-width=".9"/>`).join('')}
<rect x="20" y="20" width="${W - 40}" height="${H - 40}" fill="url(#pgV)"/>
<rect x="23" y="23" width="${W - 46}" height="${H - 46}" fill="none" stroke="#fff3b0" stroke-width="1.2" stroke-dasharray="2 2"/>
<rect x="${B - 4}" y="${B - 4}" width="${W - 2 * B + 8}" height="${H - 2 * B + 8}" fill="#c98a1a"/>
<rect x="${B}" y="${B}" width="${W - 2 * B}" height="${H - 2 * B}" fill="url(#pgK)"/>
<rect x="${B}" y="${B}" width="${W - 2 * B}" height="${H - 2 * B}" fill="url(#pgKs)"/>
${K ? `<svg x="${B}" y="${B}" width="${W - 2 * B}" height="${H - 2 * B}" viewBox="0 0 ${K.w} ${K.h}" preserveAspectRatio="xMidYMid slice"><path d="${K.d}" fill="#e2852b" opacity=".32"/></svg>` : ''}`;
    } else if (bg === 'gam') {
      const T = A.pat;
      back = `<rect width="${W}" height="${H}" fill="#e9c66a"/>
<rect x="${B}" y="${B}" width="${W - 2 * B}" height="${H - 2 * B}" fill="url(#pgGm)"/>
${T ? `<svg x="${B}" y="${B}" width="${W - 2 * B}" height="${H - 2 * B}" viewBox="0 0 ${T.w} ${T.h}" preserveAspectRatio="xMidYMid slice"><path d="${T.d}" fill="#c4902c" opacity=".16"/></svg>` : ''}
<rect x="3" y="3" width="${W - 6}" height="${B - 6}" fill="url(#pgGb)"/><rect x="3" y="${H - B + 3}" width="${W - 6}" height="${B - 6}" fill="url(#pgGb)"/>
<rect x="3" y="3" width="${B - 6}" height="${H - 6}" fill="url(#pgGbv)"/><rect x="${W - B + 3}" y="3" width="${B - 6}" height="${H - 6}" fill="url(#pgGbv)"/>
<rect x="3" y="3" width="${W - 6}" height="${H - 6}" fill="none" stroke="#8a5a12" stroke-width=".8"/><rect x="${B - 3}" y="${B - 3}" width="${W - 2 * B + 6}" height="${H - 2 * B + 6}" fill="none" stroke="#8a5a12" stroke-width=".8"/>`;
    } else {
      back = `<rect width="${W}" height="${H}" fill="#fffaf0"/><rect x="6" y="6" width="${W - 12}" height="${H - 12}" fill="none" stroke="#9c1f12" stroke-width="2.4"/><rect x="11" y="11" width="${W - 22}" height="${H - 22}" fill="none" stroke="#c9432a" stroke-width=".8"/>`;
    }

    /* trang trí góc, chân tranh (vẽ dưới cây) */
    let under = '';
    if (bg === 'kim') {
      const s = 0.7, wl = 336 * s, wr = 330 * s, hc = 260 * s;
      under = img('kim-bl', B, H - B - hc, wl, hc) + img('kim-br', W - B - wr, H - B - hc, wr, hc);
    } else if (bg === 'gam') {
      const bw = W - 2 * B, hb = Math.min(130, bw * 92 / 700 * 0.85);
      under = img('gam-bot', B, H - B - hb, bw, hb, 'none');
    }

    /* câu đối */
    const P = A.panel;
    const panel = (txt, x, y0, y1, w) => {
      const h = y1 - y0, sc = w / (P ? P.w : 328), capT = 250, capB = 240, ht = capT * sc, hb = capB * sc, hm = Math.max(4, h - ht - hb);
      const ws = String(txt || '').split(/\s+/).filter(Boolean);
      const body0 = y0 + ht - 4, bodyH = hm + 8;
      const st = ws.length ? Math.min(w * .8, bodyH / ws.length) : 0;
      const art = P ? `<svg x="${x - w / 2}" y="${y0}" width="${w}" height="${ht}" viewBox="0 0 ${P.w} ${capT}" preserveAspectRatio="none"><use href="#pgPanel"/></svg>` +
        `<svg x="${x - w / 2}" y="${y0 + ht - .5}" width="${w}" height="${hm + 1}" viewBox="0 ${capT} ${P.w} ${P.h - capT - capB}" preserveAspectRatio="none"><use href="#pgPanel"/></svg>` +
        `<svg x="${x - w / 2}" y="${y0 + ht + hm}" width="${w}" height="${hb}" viewBox="0 ${P.h - capB} ${P.w} ${capB}" preserveAspectRatio="none"><use href="#pgPanel"/></svg>`
        : `<rect x="${x - w / 2}" y="${y0}" width="${w}" height="${h}" fill="#b3261a" stroke="#f2c75c" stroke-width="2"/>`;
      const fs = Math.min(w * .5, st * .7).toFixed(1);
      return art + ws.map((w2, i) => `<text x="${x}" y="${body0 + i * st + st * .64}" font-size="${fs}" font-weight="${SW}" font-family="${SF}" fill="#ffe08a" text-anchor="middle" stroke="#ffe08a" stroke-width=".5" data-fit="${(w * .74).toFixed(1)}" data-fg="${E(txt)}">${E(V(w2))}</text>`).join('');
    };
    const py0 = F.TY - 26, py1 = bg === 'kim' ? H - B - 150 : bg === 'gam' ? H - B - 70 : H - F.FY - 6;
    const couplet = panel(cl, F.cx, py0, py1, F.cw) + panel(cr, W - F.cx, py0, py1, F.cw);

    /* bình phong: băng rôn, tên họ, rồng chầu */
    let top;
    if (bg === 'kim') {
      const s = 1.06, X = (sx) => cx + (sx - 520) * s, Y = (sy) => B - 4 + (sy - 15) * s;
      const ffs = Math.min(24, 190 / (fam.length * .66)) * s;
      top = img('kim-dl', X(165), Y(28), 205 * s, 144 * s) + img('kim-dr', X(665), Y(28), 205 * s, 144 * s) + img('kim-scroll', X(372), Y(15), 296 * s, 145 * s) +
        `<g transform="translate(${cx} 0)">` +
        arc('pgA1', Y(70), 92 * s, 11 * s, E(l1), `font-size="${8.5 * s}" font-family="${TF}" font-weight="700" fill="#f6d27a" letter-spacing="2"`) +
        arc('pgA2', Y(100), 112 * s, 12 * s, E(V(fam)), `data-fit="${(200 * s).toFixed(1)}" font-size="${ffs.toFixed(1)}" font-family="${SF}" font-weight="${SW}" fill="url(#pgT)" stroke="#4a0805" stroke-width=".45"`) +
        arc('pgA3', Y(114), 92 * s, 8 * s, E(br), `font-size="${7.5 * s}" font-family="${TF}" font-weight="700" fill="#f6d27a" letter-spacing="1.5"`) + '</g>' +
        (sub ? `<text x="${cx}" y="${Y(172)}" font-size="11" fill="#7a1a0c" text-anchor="middle" font-style="italic" stroke="#fff3b0" stroke-width="2.4" paint-order="stroke">${E(sub)}</text>` : '');
    } else {
      const bw = Math.max(640, fam.length * 46 + 220), by = 110;
      const banner = `<path d="M${-bw / 2} ${by + 20}Q0 ${by - 30} ${bw / 2} ${by + 20}V${by + 200}Q0 ${by + 150} ${-bw / 2} ${by + 200}Z" fill="url(#pgD)" stroke="url(#pgV)" stroke-width="8"/>
      <path d="M${-bw / 2 + 16} ${by + 32}Q0 ${by - 12} ${bw / 2 - 16} ${by + 32}V${by + 186}Q0 ${by + 142} ${-bw / 2 + 16} ${by + 186}Z" fill="none" stroke="#f2c75c" stroke-width="1.6"/>
      ${[-1, 1].map((s) => { const ex = s * bw / 2; return `<path d="M${ex} ${by + 20}C${ex + s * 40} ${by + 10} ${ex + s * 70} ${by + 40} ${ex + s * 58} ${by + 80}C${ex + s * 46} ${by + 120} ${ex + s * 70} ${by + 190} ${ex} ${by + 200}Z" fill="#8e120c" stroke="url(#pgV)" stroke-width="6"/><ellipse cx="${ex + s * 50}" cy="${by + 195}" rx="18" ry="30" fill="url(#pgV)" stroke="#7a4d0e" stroke-width="2"/><ellipse cx="${ex + s * 50}" cy="${by + 195}" rx="7" ry="14" fill="#8e120c"/>`; }).join('')}
      <g transform="translate(0 ${by - 22})"><path d="M-130 20C-86 -6-44 -10 0 -42C44 -10 86 -6 130 20Z" fill="url(#pgV)" stroke="#7a4d0e" stroke-width="2"/><circle cy="-6" r="25" fill="#c41d14" stroke="url(#pgV)" stroke-width="5"/><path d="M0 -25A9.5 9.5 0 0 1 0 -6A9.5 9.5 0 0 0 0 13A19 19 0 0 1 0 -25Z" fill="url(#pgV)"/></g>
      ${arc('pgA1', by + 48, bw / 2 - 70, 25 * ((bw / 2 - 70) / (bw / 2)) ** 2, E(l1), `font-size="19" font-family="${TF}" font-weight="700" fill="#f3cf72" letter-spacing="5"`)}
      ${arc('pgA2', by + 108, bw / 2 - 50, 25 * ((bw / 2 - 50) / (bw / 2)) ** 2, E(V(fam)), `data-fit="${bw - 190}" font-size="${Math.min(52, (bw - 170) / (fam.length * .6)).toFixed(1)}" font-family="${SF}" font-weight="${SW}" fill="url(#pgT)" stroke="#4a0805" stroke-width="1.2"`)}
      ${arc('pgA3', by + 152, bw / 2 - 80, 25 * ((bw / 2 - 80) / (bw / 2)) ** 2, E(br), `font-size="15" font-family="${TF}" font-weight="700" fill="#f3cf72" letter-spacing="3"`)}
      ${sub ? `<text y="${by + 240}" font-size="17" fill="#7a1a0c" text-anchor="middle" font-style="italic" stroke="#fff6dc" stroke-width="4" paint-order="stroke">${E(sub)}</text>` : ''}`;
      let dr = '';
      if (bg === 'long' && A.ll) {
        const LL = A.ll, dh = 250, dw = LL.w / 2 * dh / LL.h;
        dr = `<svg x="${-bw / 2 - 70 - dw}" y="${by - 30}" width="${dw}" height="${dh}" viewBox="0 0 ${LL.w / 2} ${LL.h}"><use href="#pgLL"/></svg><svg x="${bw / 2 + 70}" y="${by - 30}" width="${dw}" height="${dh}" viewBox="${LL.w / 2} 0 ${LL.w / 2} ${LL.h}"><use href="#pgLL"/></svg>`;
      } else if (bg === 'gam') {
        const dh = 230, dw = dh * 174 / 90;
        dr = img('gam-dl', -bw / 2 - 60 - dw, by - 10, dw, dh) + img('gam-dr', bw / 2 + 60, by - 10, dw, dh);
      }
      const span = bw + (dr ? 2 * (70 + 390) : 120), q = Math.min(0.5, (bg === 'tron' ? 430 : 720) / span);
      top = `<g transform="translate(${cx} ${B + 8 - 40 * q}) scale(${q})">${dr}${banner}</g>`;
    }
    const fp = String(foot).split(/\s+·\s+/);
    const footer = `<text x="${cx}" y="${H - B - (bg === 'gam' ? 10 : 14)}" font-size="13" font-family="${SF}" font-weight="${SW}" fill="#7a1a0c" text-anchor="middle" stroke="#fff6dc" stroke-width="2.6" paint-order="stroke" data-fit="${W - 2 * F.SX}">${E(V(fp[0]))}${fp.length > 1 ? `<tspan font-family="${TF}" font-weight="700" font-size="11"> · ${E(fp.slice(1).join(' · '))}</tspan>` : ''}</text>`;

    const tile = (id, n, tw, th, rot) => `<pattern id="${id}" patternUnits="userSpaceOnUse" width="${tw}" height="${th}"${rot ? ` patternTransform="rotate(90)"` : ''}>${img(n, 0, 0, tw, th, 'none')}</pattern>`;
    return `<svg class="poster" xmlns="http://www.w3.org/2000/svg" width="${PW}" height="${PH}" viewBox="0 0 ${PW} ${PH}" font-family='${FONT}' role="img" aria-label="Tranh phả đồ họ ${E(meta.family)}">
<defs>
  <radialGradient id="pgBg" cx="50%" cy="40%" r="75%"><stop offset="0" stop-color="#fff7dc"/><stop offset=".55" stop-color="#f9e7ad"/><stop offset="1" stop-color="#efc970"/></radialGradient>
  <linearGradient id="pgK" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff59a"/><stop offset=".25" stop-color="#fbe16a"/><stop offset=".55" stop-color="#f6c14c"/><stop offset=".8" stop-color="#f2ae42"/><stop offset="1" stop-color="#ee9a3a"/></linearGradient>
  <radialGradient id="pgKs" cx="85%" cy="8%" r="55%"><stop offset="0" stop-color="#fffbe0" stop-opacity=".9"/><stop offset="1" stop-color="#fffbe0" stop-opacity="0"/></radialGradient>
  <radialGradient id="pgGm" cx="50%" cy="45%" r="70%"><stop offset="0" stop-color="#fffbea"/><stop offset=".5" stop-color="#fbeab4"/><stop offset="1" stop-color="#ecc568"/></radialGradient>
  <linearGradient id="pgV" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a8741c"/><stop offset=".3" stop-color="#ffe9a6"/><stop offset=".55" stop-color="#d9a33a"/><stop offset=".8" stop-color="#fff0b8"/><stop offset="1" stop-color="#a8741c"/></linearGradient>
  <linearGradient id="pgT" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset=".55" stop-color="#f0c35a"/><stop offset="1" stop-color="#c8902a"/></linearGradient>
  <linearGradient id="pgG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbe9b0"/><stop offset=".5" stop-color="#ecc86e"/><stop offset="1" stop-color="#d7a849"/></linearGradient>
  <linearGradient id="pgD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d52a1a"/><stop offset="1" stop-color="#9c150d"/></linearGradient>
  ${bg === 'kim' ? tile('pgKb', 'kim-band', 20 * 720 / 63, 20) + tile('pgKbv', 'kim-band', 20 * 720 / 63, 20, 1) : ''}
  ${bg === 'gam' ? tile('pgGb', 'gam-band', (B - 6) * 540 / 63, B - 6) + tile('pgGbv', 'gam-band', (B - 6) * 540 / 63, B - 6, 1) : ''}
  ${A.ll ? `<g id="pgLL"><path d="${A.ll.d}" fill="url(#pgV)" stroke="#7a4d0e" stroke-width="4"/></g>` : ''}
  ${P ? `<g id="pgPanel">${P.g}</g>` : ''}
</defs>
<g transform="scale(${Z})">${back}${under}${couplet}${top}${footer}</g>
${tree}
</svg>`;
  }
  window.Poster = { svg, DEF, RATIOS, FONTS, fontCss, ffiles, fit: fitText, fitWhenReady, toVNI };
})();
