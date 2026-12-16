/* Tranh phả đồ: vẽ toàn bộ cây thành một bức tranh treo tường (SVG).
   Khung nền dựng từ họa tiết vector tách ở ảnh mẫu (js/poster-art.js, tải khi cần): nền rồng mây chìm,
   lưỡng long chầu hai bên băng rôn, bảng câu đối đỏ. Khung tên theo từng đời như mẫu: hai đời đầu là
   bảng ngang nền vàng viền đỏ, đời thứ ba khung dọc viền đỏ đậm, các đời sau khung dọc nền kem nhỏ gọn. */
(function () {
  const E = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const CG = 10, UG = 28, VG0 = 70, M = 64;
  const FONT = '"Noto Serif",Georgia,"Times New Roman",serif';
  const up = (s) => String(s || '').toLocaleUpperCase('vi');
  /* kiểu khung tên theo đời */
  const KIND = (d) => (d < 2 ? 'h' : d === 2 ? 'v1' : 'v2');
  const BWD = (d) => (d === 0 ? 250 : d === 1 ? 214 : d === 2 ? 92 : 82);

  /* dải hồi văn chạy dọc một cạnh dài L */
  const key = (L) => { let d = ''; for (let x = 0; x + 22 <= L; x += 22) d += `M${x} 20V2h18v14h-10v-6h4`; return `<path d="${d}" fill="none" stroke="#f6d27a" stroke-width="2.2"/>`; };
  /* khung góc khuyết (như bảng tên mẫu) */
  const notch = (a, b, w, h, c) => `M${a + c} ${b}H${a + w - c}V${b + c}H${a + w}V${b + h - c}H${a + w - c}V${b + h}H${a + c}V${b + h - c}H${a}V${b + c}H${a + c}Z`;

  function svg(o) {
    const { roots, kids, spouses, meta, sel, hits, today } = o;
    const A = window.PosterArt;
    const units = [];
    const unit = (p) => [p, ...spouses(p.id)];
    let maxW = 2, depth = 0;
    const W = new Map();
    const uw = (p, d) => unit(p).length * BWD(d) + (unit(p).length - 1) * CG;
    const measure = (p, d) => {
      depth = Math.max(depth, d);
      if (d >= 2) for (const q of unit(p)) maxW = Math.max(maxW, String(q.name || '').trim().split(/\s+/).length);
      const ks = kids(p.id);
      const cw = ks.reduce((s, k) => s + measure(k, d + 1), 0) + Math.max(0, ks.length - 1) * UG;
      const w = Math.max(uw(p, d), cw); W.set(p.id, w); return w;
    };
    const treeW = roots.reduce((s, r) => s + measure(r, 0), 0) + Math.max(0, roots.length - 1) * UG * 3;
    const BHV = 46 + maxW * 23 + 34;
    const BHD = (d) => (d === 0 ? 118 : d === 1 ? 104 : d === 2 ? BHV + 8 : BHV);
    /* họa tiết phóng theo độ rộng cây để cân với tranh */
    const k = Math.min(2.4, Math.max(1, (treeW + 600) / 2000));
    const SIDE = 200 * k, TOP = 420 * k, FOOT = 150 * k, LAB = 90 * Math.min(1.6, k);
    const PW = Math.max(1800, Math.round(treeW + (SIDE + M + LAB) * 2 + 80));
    let rowsH = 0; for (let d = 0; d <= depth; d++) rowsH += BHD(d);
    const VG = depth ? Math.min(190, Math.max(VG0, (PW / 1.5 - TOP - FOOT - rowsH) / depth)) : VG0;
    const RY = []; { let y = TOP; for (let d = 0; d <= depth; d++) { RY[d] = y; y += BHD(d) + VG; } }
    const PH = Math.round(RY[depth] + BHD(depth) + FOOT);
    const x0 = (PW - treeW) / 2;
    const lines = [];
    const place = (p, x, d) => {
      const ks = kids(p.id), w = W.get(p.id);
      let cx;
      if (ks.length) {
        const cw = ks.reduce((s, kk) => s + W.get(kk.id), 0) + (ks.length - 1) * UG;
        let cx0 = x + (w - cw) / 2; const cs = [];
        for (const kk of ks) { cs.push(place(kk, cx0, d + 1)); cx0 += W.get(kk.id) + UG; }
        cx = x + w / 2;
        const yb = RY[d] + BHD(d), ym = yb + VG / 2, yt = RY[d + 1];
        lines.push(`M${cx} ${yb}V${ym}`, `M${Math.min(cs[0], cx)} ${ym}H${Math.max(cs[cs.length - 1], cx)}`, ...cs.map((c) => `M${c} ${ym}V${yt}`));
      } else cx = x + w / 2;
      units.push({ p, cx, d });
      return cx;
    };
    let rx = x0; for (const r of roots) { place(r, rx, 0); rx += W.get(r.id) + UG * 3; }

    const box = (q, x, d) => {
      const y = RY[d], bw = BWD(d), bh = BHD(d), kd = KIND(d);
      const elder = q.dead || kids(q.spouseOf || q.id).length;
      const lab = !elder ? '' : q.gender === 'f' ? (q.dead ? 'CỤ BÀ' : 'BÀ') : (q.dead ? 'CỤ ÔNG' : 'ÔNG');
      const g = /(\d{1,2})\D+(\d{1,2})/.exec(q.gio || '');
      const gio = q.dead && g ? `Giỗ ${+g[1]}/${+g[2]} âm lịch` : '';
      const on = sel === q.id, hit = hits.includes(q.id);
      let s = `<g class="pb" data-id="${E(q.id)}" role="button" aria-label="${E(q.name)}"><title>${E(q.name)}</title>`;
      if (on || hit) s += `<rect x="${x - 9}" y="${y - 9}" width="${bw + 18}" height="${bh + 18}" rx="8" fill="none" stroke="${on ? '#1d7563' : '#e0453a'}" stroke-width="4"/>`;
      if (kd === 'h') {
        s += `<path d="${notch(x, y, bw, bh, 12)}" fill="#8e2a1a"/>` +
          `<path d="${notch(x + 5, y + 5, bw - 10, bh - 10, 9)}" fill="url(#pgG)" stroke="#fff3c4" stroke-width="1.2"/>` +
          `<path d="${notch(x + 11, y + 11, bw - 22, bh - 22, 6)}" fill="none" stroke="#b8801f" stroke-width="1.2"/>` +
          `<text x="${x + bw / 2}" y="${y + 32}" font-size="13" fill="#8e2a1a" text-anchor="middle" letter-spacing="1.5" font-weight="700">${lab}</text>`;
        const nm = up(q.name), fs = d === 0 ? 24 : 21, fit = nm.length * fs * 0.62 > bw - 30;
        s += `<text x="${x + bw / 2}" y="${y + bh / 2 + 10}" font-size="${fs}" font-weight="700" fill="#6e0c09" text-anchor="middle"${fit ? ` textLength="${bw - 30}" lengthAdjust="spacingAndGlyphs"` : ''}>${E(nm)}</text>`;
        if (gio) s += `<text x="${x + bw / 2}" y="${y + bh - 18}" font-size="13" fill="#8e2a1a" text-anchor="middle" font-style="italic">${gio}</text>`;
      } else {
        const ws = String(q.name || '').trim().split(/\s+/);
        const ty = y + 44 + (maxW - ws.length) * 11.5 + (kd === 'v1' ? 4 : 0);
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
    const boxes = units.map(({ p, cx, d }) => { const u = unit(p), bw = BWD(d); let x = cx - uw(p, d) / 2; return u.map((q) => { const s = box(q, x, d); x += bw + CG; return s; }).join(''); }).join('');

    /* nhãn đời ở lề trái vùng cây */
    const gk = Math.min(1.6, k);
    const genLab = RY.map((y, d) => `<g transform="translate(${M + SIDE + LAB / 2 + 20 * k} ${y + BHD(d) / 2}) scale(${gk})"><rect x="-30" y="-16" width="60" height="32" rx="16" fill="#9c1f12" stroke="url(#pgV)" stroke-width="2"/><text y="6" font-size="15" font-weight="700" fill="#ffe7a6" text-anchor="middle">Đời ${d + 1}</text></g>`).join('');

    /* bảng câu đối (vector từ ảnh mẫu): mũ trên, thân giãn theo chiều cao, mũ dưới */
    const cd = String(meta.intro || '').split(/\n/).map((s) => s.trim()).filter(Boolean);
    const P = A && A.panel;
    const panel = (txt, x) => {
      const w = 150 * k, y0 = TOP - 60 * k, h = PH - y0 - FOOT;
      const sc = w / (P ? P.w : 328), capT = 250, capB = 240, ht = capT * sc, hb = capB * sc, hm = Math.max(10, h - ht - hb);
      const ws = String(txt || '').split(/\s+/).filter(Boolean);
      const body0 = y0 + ht - 10 * k, bodyH = hm + 20 * k;
      const st = ws.length ? Math.min(118 * k, bodyH / ws.length) : 0;
      const art = P ? `<svg x="${x - w / 2}" y="${y0}" width="${w}" height="${ht}" viewBox="0 0 ${P.w} ${capT}" preserveAspectRatio="none"><use href="#pgPanel"/></svg>` +
        `<svg x="${x - w / 2}" y="${y0 + ht - 1}" width="${w}" height="${hm + 2}" viewBox="0 ${capT} ${P.w} ${P.h - capT - capB}" preserveAspectRatio="none"><use href="#pgPanel"/></svg>` +
        `<svg x="${x - w / 2}" y="${y0 + ht + hm}" width="${w}" height="${hb}" viewBox="0 ${P.h - capB} ${P.w} ${capB}" preserveAspectRatio="none"><use href="#pgPanel"/></svg>`
        : `<rect x="${x - w / 2}" y="${y0}" width="${w}" height="${h}" fill="#b3261a" stroke="#f2c75c" stroke-width="4"/>`;
      return art + ws.map((w2, i) => `<text x="${x}" y="${body0 + i * st + st * .62}" font-size="${Math.round(Math.min(46 * k, st * .6, (w * .62) / (w2.length * .56)))}" font-weight="700" fill="#ffe08a" text-anchor="middle" stroke="#6e0c09" stroke-width=".8">${E(w2)}</text>`).join('');
    };
    const couplet = panel(cd[0] || 'Cây có cội nước có nguồn', M + SIDE / 2) + panel(cd[1] || 'Con cháu nhớ ơn tổ tiên', PW - M - SIDE / 2);

    /* băng rôn đỏ cuộn hai đầu, ghi tên họ; hai rồng (vector từ ảnh mẫu) chầu hai bên */
    const cx = PW / 2, fam = up(meta.family || ''), br = up(meta.branch || '');
    const bw = Math.max(640, fam.length * 46 + 200), by = 110;
    const banner = `<g>
      <path d="M${-bw / 2} ${by + 20}Q0 ${by - 30} ${bw / 2} ${by + 20}V${by + 200}Q0 ${by + 150} ${-bw / 2} ${by + 200}Z" fill="url(#pgD)" stroke="url(#pgV)" stroke-width="8"/>
      <path d="M${-bw / 2 + 16} ${by + 32}Q0 ${by - 12} ${bw / 2 - 16} ${by + 32}V${by + 186}Q0 ${by + 142} ${-bw / 2 + 16} ${by + 186}Z" fill="none" stroke="#f2c75c" stroke-width="1.6"/>
      ${[-1, 1].map((s) => { const ex = s * bw / 2; return `<g><path d="M${ex} ${by + 20}C${ex + s * 40} ${by + 10} ${ex + s * 70} ${by + 40} ${ex + s * 58} ${by + 80}C${ex + s * 46} ${by + 120} ${ex + s * 70} ${by + 190} ${ex} ${by + 200}Z" fill="#8e120c" stroke="url(#pgV)" stroke-width="6"/><ellipse cx="${ex + s * 50}" cy="${by + 195}" rx="18" ry="30" fill="url(#pgV)" stroke="#7a4d0e" stroke-width="2"/><ellipse cx="${ex + s * 50}" cy="${by + 195}" rx="7" ry="14" fill="#8e120c"/></g>`; }).join('')}
      <g transform="translate(0 ${by - 22})"><path d="M-130 20C-86 -6-44 -10 0 -42C44 -10 86 -6 130 20Z" fill="url(#pgV)" stroke="#7a4d0e" stroke-width="2"/><circle cy="-6" r="25" fill="#c41d14" stroke="url(#pgV)" stroke-width="5"/><path d="M0 -25A9.5 9.5 0 0 1 0 -6A9.5 9.5 0 0 0 0 13A19 19 0 0 1 0 -25Z" fill="url(#pgV)"/></g>
      <text y="${by + 58}" font-size="18" fill="#f3cf72" text-anchor="middle" letter-spacing="5">PHẢ ĐỒ DÒNG HỌ</text>
      <text y="${by + 114}" font-size="58" font-weight="700" fill="url(#pgT)" stroke="#4a0805" stroke-width="1.2" text-anchor="middle" letter-spacing="3">${E(fam)}</text>
      <text y="${by + 146}" font-size="19" fill="#f3cf72" text-anchor="middle" letter-spacing="3">${E(br)}</text>
      ${meta.origin ? `<text y="${by + 238}" font-size="16" fill="#7a1a0c" text-anchor="middle" font-style="italic">${E(meta.origin)}</text>` : ''}
    </g>`;
    const L = A && A.ll, dh = 250, dw = L ? L.w / 2 * dh / L.h : 0;
    const dragons = L ? `<svg x="${-bw / 2 - 70 - dw}" y="${by - 30}" width="${dw}" height="${dh}" viewBox="0 0 ${L.w / 2} ${L.h}"><use href="#pgLL"/></svg>` +
      `<svg x="${bw / 2 + 70}" y="${by - 30}" width="${dw}" height="${dh}" viewBox="${L.w / 2} 0 ${L.w / 2} ${L.h}"><use href="#pgLL"/></svg>` : '';

    /* nền: vàng kem + hoa văn rồng mây chìm (vector từ ảnh mẫu) */
    const T = A && A.pat;
    const bgArt = T ? `<svg x="${M}" y="${M}" width="${PW - 2 * M}" height="${PH - 2 * M}" viewBox="0 0 ${T.w} ${T.h}" preserveAspectRatio="xMidYMid slice"><path d="${T.d}" fill="#c9a24a" opacity=".2"/></svg>` : '';

    const footer = `<g>
      <path d="M${M} ${PH - M}V${PH - M - 46 * k}C${M + 300} ${PH - M - 90 * k} ${cx - 500} ${PH - M - 20 * k} ${cx} ${PH - M - 56 * k}S${PW - M - 300} ${PH - M - 14 * k} ${PW - M} ${PH - M - 70 * k}V${PH - M}Z" fill="#e9bd5a" opacity=".45"/>
      <text x="${cx}" y="${PH - M - 24 * k}" font-size="${Math.round(18 * k)}" fill="#7a1a0c" text-anchor="middle" font-style="italic">Con cháu họ ${E(meta.family)} kính lập · ${E(today)}</text>
    </g>`;

    return `<svg class="poster" xmlns="http://www.w3.org/2000/svg" width="${PW}" height="${PH}" viewBox="0 0 ${PW} ${PH}" font-family='${FONT}' role="img" aria-label="Tranh phả đồ họ ${E(meta.family)}">
<defs>
  <radialGradient id="pgBg" cx="50%" cy="40%" r="75%"><stop offset="0" stop-color="#fff7dc"/><stop offset=".55" stop-color="#f9e7ad"/><stop offset="1" stop-color="#efc970"/></radialGradient>
  <linearGradient id="pgV" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a8741c"/><stop offset=".3" stop-color="#ffe9a6"/><stop offset=".55" stop-color="#d9a33a"/><stop offset=".8" stop-color="#fff0b8"/><stop offset="1" stop-color="#a8741c"/></linearGradient>
  <linearGradient id="pgT" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset=".55" stop-color="#f0c35a"/><stop offset="1" stop-color="#c8902a"/></linearGradient>
  <linearGradient id="pgG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbe9b0"/><stop offset=".5" stop-color="#ecc86e"/><stop offset="1" stop-color="#d7a849"/></linearGradient>
  <linearGradient id="pgD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d52a1a"/><stop offset="1" stop-color="#9c150d"/></linearGradient>
  ${L ? `<g id="pgLL"><path d="${L.d}" fill="url(#pgV)" stroke="#7a4d0e" stroke-width="4"/></g>` : ''}
  ${P ? `<g id="pgPanel">${P.g}</g>` : ''}
</defs>
<rect width="${PW}" height="${PH}" fill="#8e120c"/>
<rect x="6" y="6" width="${PW - 12}" height="${PH - 12}" fill="#b3170f" stroke="#f2c75c" stroke-width="2"/>
<g transform="translate(10 10)">${key(PW - 20)}</g><g transform="translate(10 ${PH - 10}) scale(1 -1)">${key(PW - 20)}</g>
<g transform="translate(10 ${PH - 10}) rotate(-90)">${key(PH - 20)}</g><g transform="translate(${PW - 10} 10) rotate(90)">${key(PH - 20)}</g>
<rect x="34" y="34" width="${PW - 68}" height="${PH - 68}" fill="url(#pgV)"/>
<rect x="${M - 18}" y="${M - 18}" width="${PW - 2 * M + 36}" height="${PH - 2 * M + 36}" fill="url(#pgBg)" stroke="#9c6a18" stroke-width="2"/>
<rect x="${M - 6}" y="${M - 6}" width="${PW - 2 * M + 12}" height="${PH - 2 * M + 12}" fill="none" stroke="#c8902a" stroke-width="1.4"/>
${bgArt}
<g transform="translate(${cx} 0) scale(${k})">${dragons}${banner}</g>
${couplet}
${genLab}
<path d="${lines.join('')}" fill="none" stroke="#9c1f12" stroke-width="2.4"/>
${boxes}
${footer}
</svg>`;
  }
  window.Poster = { svg };
})();
