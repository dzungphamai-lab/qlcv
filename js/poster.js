/* Tranh phả đồ: vẽ toàn bộ cây thành một bức tranh nền đỏ, hoa văn vàng (SVG tự vẽ) */
(function () {
  const E = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const BW = 82, CG = 8, UG = 24, VG0 = 66, SIDE = 210, TOP = 330, FOOT = 150;
  const FONT = '"Noto Serif",Georgia,"Times New Roman",serif';
  const up = (s) => String(s || '').toLocaleUpperCase('vi');

  /* mây cuộn (tường vân) tự vẽ */
  function lobe(x, y, r) {
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#pgL)" stroke="#8a5a12" stroke-width="2"/>` +
      `<path d="M${x + r * 0.62} ${y}A${r * 0.62} ${r * 0.62} 0 1 1 ${x} ${y - r * 0.62}A${r * 0.4} ${r * 0.4} 0 1 1 ${x - r * 0.3} ${y + r * 0.1}" fill="none" stroke="#9c6a18" stroke-width="2.2" stroke-linecap="round"/>` +
      `<circle cx="${x - r * 0.08}" cy="${y - r * 0.12}" r="${r * 0.12}" fill="#9c6a18"/>`;
  }
  function cloud(s) {
    return `<g opacity=".96">` +
      `<path d="M-150 60C-100 30-40 70 10 40S110 -10 170 30" fill="none" stroke="url(#pgV)" stroke-width="9" stroke-linecap="round"/>` +
      `<path d="M-130 92C-80 70-20 100 40 76S130 50 190 70" fill="none" stroke="url(#pgV)" stroke-width="5" stroke-linecap="round" opacity=".8"/>` +
      lobe(-70, 10, 46) + lobe(0, -18, 58) + lobe(72, 6, 44) + lobe(128, 34, 30) + lobe(-118, 38, 30) + `</g>`;
  }
  /* góc hồi văn */
  const corner = (s) => `<path d="M0 ${s}V0H${s}M10 ${s}V10H${s}M20 ${s * 0.72}V20h${s * 0.52}v${s * 0.3}h-${s * 0.28}v-${s * 0.14}" fill="none" stroke="url(#pgV)" stroke-width="3.2"/>`;

  function svg(o) {
    const { roots, kids, spouses, meta, sel, hits, today } = o;
    const units = [];
    const unit = (p) => [p, ...spouses(p.id)];
    const uw = (p) => unit(p).length * BW + (unit(p).length - 1) * CG;
    /* số dòng chữ lớn nhất để mọi khung cao bằng nhau */
    let maxW = 2, depth = 0;
    const W = new Map();
    const measure = (p, d) => {
      depth = Math.max(depth, d);
      for (const q of unit(p)) maxW = Math.max(maxW, String(q.name || '').trim().split(/\s+/).length);
      const ks = kids(p.id);
      const cw = ks.reduce((s, k) => s + measure(k, d + 1), 0) + Math.max(0, ks.length - 1) * UG;
      const w = Math.max(uw(p), cw); W.set(p.id, w); return w;
    };
    const treeW = roots.reduce((s, r) => s + measure(r, 0), 0) + Math.max(0, roots.length - 1) * UG * 3;
    const BH = 46 + maxW * 23 + 34;
    const PW = Math.max(1500, Math.round(treeW + SIDE * 2 + 120));
    /* giãn khoảng cách giữa các đời để tranh có tỉ lệ gần với khổ treo tường */
    const VG = depth ? Math.min(170, Math.max(VG0, (PW / 1.7 - TOP - FOOT - 40 - (depth + 1) * BH) / depth)) : VG0;
    const rowY = (d) => TOP + d * (BH + VG);
    const PH = rowY(depth + 1) - VG + FOOT + 40;
    const x0 = (PW - treeW) / 2;
    const lines = [];
    const place = (p, x, d) => {
      const ks = kids(p.id), w = W.get(p.id);
      let cx;
      if (ks.length) {
        const cw = ks.reduce((s, k) => s + W.get(k.id), 0) + (ks.length - 1) * UG;
        let cx0 = x + (w - cw) / 2; const cs = [];
        for (const k of ks) { cs.push(place(k, cx0, d + 1)); cx0 += W.get(k.id) + UG; }
        cx = x + w / 2;
        const yb = rowY(d) + BH, ym = yb + VG / 2, yt = rowY(d + 1);
        lines.push(`M${cx} ${yb}V${ym}`, `M${Math.min(cs[0], cx)} ${ym}H${Math.max(cs[cs.length - 1], cx)}`, ...cs.map((c) => `M${c} ${ym}V${yt}`));
      } else cx = x + w / 2;
      units.push({ p, cx, y: rowY(d) });
      return cx;
    };
    let rx = x0; for (const r of roots) { place(r, rx, 0); rx += W.get(r.id) + UG * 3; }

    const box = (q, x, y) => {
      const ws = String(q.name || '').trim().split(/\s+/);
      const elder = q.dead || kids(q.spouseOf || q.id).length;
      const lab = !elder ? '' : q.gender === 'f' ? (q.dead ? 'CỤ BÀ' : 'BÀ') : (q.dead ? 'CỤ ÔNG' : 'ÔNG');
      const g = /(\d{1,2})\D+(\d{1,2})/.exec(q.gio || '');
      const ty = y + 46 + (maxW - ws.length) * 11.5;
      const on = sel === q.id, hit = hits.includes(q.id);
      return `<g class="pb" data-id="${E(q.id)}" role="button" aria-label="${E(q.name)}">` +
        `<title>${E(q.name)}</title>` +
        (on || hit ? `<rect x="${x - 7}" y="${y - 5}" width="${BW + 14}" height="${BH + 10}" rx="6" fill="none" stroke="${on ? '#fff' : '#7ff0ff'}" stroke-width="3"/>` : '') +
        `<rect x="${x}" y="${y + 5}" width="${BW}" height="${BH - 10}" fill="url(#pgB)" stroke="url(#pgV)" stroke-width="1.6"/>` +
        `<rect x="${x + 4}" y="${y + 12}" width="${BW - 8}" height="${BH - 24}" fill="none" stroke="#f3c96a" stroke-width=".8" opacity=".8"/>` +
        `<rect x="${x - 5}" y="${y}" width="${BW + 10}" height="9" rx="4.5" fill="url(#pgV)" stroke="#7a4d0e" stroke-width=".8"/>` +
        `<rect x="${x - 5}" y="${y + BH - 9}" width="${BW + 10}" height="9" rx="4.5" fill="url(#pgV)" stroke="#7a4d0e" stroke-width=".8"/>` +
        `<text x="${x + BW / 2}" y="${y + 31}" font-size="11.5" fill="#f6d27a" text-anchor="middle" letter-spacing=".6">${lab}</text>` +
        ws.map((w, i) => { const t = up(w); return `<text x="${x + BW / 2}" y="${ty + i * 23 + 17}" font-size="17" font-weight="700" fill="#fff0c2" text-anchor="middle"${t.length > 7 ? ` textLength="${BW - 12}" lengthAdjust="spacingAndGlyphs"` : ''}>${E(t)}</text>`; }).join('') +
        (q.dead && g ? `<text x="${x + BW / 2}" y="${y + BH - 20}" font-size="12.5" fill="#f6d27a" text-anchor="middle" font-style="italic">Giỗ ${+g[1]}/${+g[2]}</text>` : '') +
        `</g>`;
    };
    const boxes = units.map(({ p, cx, y }) => { const u = unit(p); let x = cx - uw(p) / 2; return u.map((q) => { const s = box(q, x, y); x += BW + CG; return s; }).join(''); }).join('');

    /* câu đối hai bên */
    const cd = String(meta.intro || '').split(/\n/).map((s) => s.trim()).filter(Boolean);
    const col = (txt, x) => { const ws = txt.split(/\s+/); const y0 = TOP + 40, st = Math.min(110, Math.max(58, (PH - TOP - FOOT - 120) / ws.length)); return ws.map((w, i) => `<text x="${x}" y="${y0 + i * st}" font-size="${Math.round(Math.min(56, st * 0.62))}" font-style="italic" font-weight="700" fill="#ffd977" text-anchor="middle" stroke="#7a1a0c" stroke-width=".6">${E(w)}</text>`).join(''); };
    const couplet = (cd[0] ? col(cd[0], 60 + SIDE / 2) : '') + (cd[1] ? col(cd[1], PW - 60 - SIDE / 2) : '');

    const cx = PW / 2, fam = up(meta.family || ''), br = up(meta.branch || '');
    const bw = Math.max(520, fam.length * 40 + 120);
    const banner = `<g>
      <circle cx="${cx}" cy="60" r="58" fill="url(#pgL)" stroke="#8a5a12" stroke-width="3"/>
      <circle cx="${cx}" cy="60" r="40" fill="#b3170f" stroke="url(#pgV)" stroke-width="4"/>
      <path d="M${cx} 30A15 15 0 0 1 ${cx} 60A15 15 0 0 0 ${cx} 90A30 30 0 0 1 ${cx} 30Z" fill="url(#pgV)"/>
      <circle cx="${cx}" cy="45" r="5" fill="#b3170f"/><circle cx="${cx}" cy="75" r="5" fill="url(#pgV)" stroke="#b3170f" stroke-width="2"/>
      <rect x="${cx - bw / 2}" y="96" width="${bw}" height="150" rx="10" fill="#6e0c09" stroke="url(#pgV)" stroke-width="5"/>
      <rect x="${cx - bw / 2 + 12}" y="108" width="${bw - 24}" height="126" rx="4" fill="none" stroke="#e9b94a" stroke-width="1.4"/>
      ${[-1, 1].map((s) => `<g><rect x="${cx + s * (bw / 2 + 4) - 18}" y="82" width="36" height="178" rx="8" fill="url(#pgV)" stroke="#7a4d0e" stroke-width="1.5"/><rect x="${cx + s * (bw / 2 + 4) - 10}" y="66" width="20" height="210" rx="10" fill="url(#pgV)" stroke="#7a4d0e" stroke-width="1.5"/><line x1="${cx + s * (bw / 2 + 4) - 18}" x2="${cx + s * (bw / 2 + 4) + 18}" y1="110" y2="110" stroke="#7a4d0e"/><line x1="${cx + s * (bw / 2 + 4) - 18}" x2="${cx + s * (bw / 2 + 4) + 18}" y1="232" y2="232" stroke="#7a4d0e"/></g>`).join('')}
      <text x="${cx}" y="136" font-size="16" fill="#f3cf72" text-anchor="middle" letter-spacing="4">PHẢ HỆ DÒNG HỌ</text>
      <text x="${cx}" y="190" font-size="50" font-weight="700" fill="url(#pgT)" stroke="#4a0805" stroke-width="1" text-anchor="middle" letter-spacing="2">${E(fam)}</text>
      <text x="${cx}" y="220" font-size="17" fill="#f3cf72" text-anchor="middle" letter-spacing="2">${E(br)}</text>
      ${meta.origin ? `<text x="${cx}" y="268" font-size="14" fill="#ffe7a6" text-anchor="middle" font-style="italic">${E(meta.origin)}</text>` : ''}
      <path d="M${cx - 160} 290H${cx - 20}M${cx + 20} 290H${cx + 160}" stroke="url(#pgV)" stroke-width="2"/><rect x="${cx - 8}" y="282" width="16" height="16" transform="rotate(45 ${cx} 290)" fill="url(#pgV)"/>
    </g>`;

    const fy = PH - 70;
    return `<svg class="poster" xmlns="http://www.w3.org/2000/svg" width="${PW}" height="${PH}" viewBox="0 0 ${PW} ${PH}" font-family='${FONT}' role="img" aria-label="Tranh phả đồ họ ${E(meta.family)}">
<defs>
  <radialGradient id="pgR" cx="50%" cy="42%" r="75%"><stop offset="0" stop-color="#e3311f"/><stop offset=".6" stop-color="#c41d14"/><stop offset="1" stop-color="#8e120c"/></radialGradient>
  <linearGradient id="pgV" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a8741c"/><stop offset=".3" stop-color="#ffe9a6"/><stop offset=".55" stop-color="#d9a33a"/><stop offset=".8" stop-color="#fff0b8"/><stop offset="1" stop-color="#a8741c"/></linearGradient>
  <linearGradient id="pgT" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset=".55" stop-color="#f0c35a"/><stop offset="1" stop-color="#b8801f"/></linearGradient>
  <radialGradient id="pgL" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#fff2c0"/><stop offset=".7" stop-color="#eec062"/><stop offset="1" stop-color="#c38b26"/></radialGradient>
  <linearGradient id="pgB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e3301f"/><stop offset="1" stop-color="#a8150e"/></linearGradient>
  <pattern id="pgP" width="120" height="80" patternUnits="userSpaceOnUse"><path d="M10 50a16 16 0 1 1 24-6a10 10 0 1 1 14 8M70 20a14 14 0 1 1 20 6a8 8 0 1 1 12 6" fill="none" stroke="#ffcf6b" stroke-width="1.4" opacity=".14"/></pattern>
</defs>
<rect width="${PW}" height="${PH}" fill="#c9a24a"/>
<rect x="10" y="10" width="${PW - 20}" height="${PH - 20}" fill="url(#pgR)" stroke="url(#pgV)" stroke-width="12"/>
<rect x="10" y="10" width="${PW - 20}" height="${PH - 20}" fill="url(#pgP)"/>
<rect x="34" y="34" width="${PW - 68}" height="${PH - 68}" fill="none" stroke="url(#pgV)" stroke-width="2.5"/>
<rect x="42" y="42" width="${PW - 84}" height="${PH - 84}" fill="none" stroke="#f2c75c" stroke-width="1" opacity=".7"/>
<g transform="translate(48 48)">${corner(70)}</g><g transform="translate(${PW - 48} 48) scale(-1 1)">${corner(70)}</g>
<g transform="translate(48 ${PH - 48}) scale(1 -1)">${corner(70)}</g><g transform="translate(${PW - 48} ${PH - 48}) scale(-1 -1)">${corner(70)}</g>
<g transform="translate(280 150) scale(1.35)">${cloud()}</g><g transform="translate(${PW - 280} 150) scale(-1.35 1.35)">${cloud()}</g>
<g transform="translate(240 ${PH - 130}) scale(.95)">${cloud()}</g><g transform="translate(${PW - 240} ${PH - 130}) scale(-.95 .95)">${cloud()}</g>
${banner}
${couplet}
<path d="${lines.join('')}" fill="none" stroke="#f6cf68" stroke-width="2.2"/>
${boxes}
<text x="${cx}" y="${fy}" font-size="16" fill="#ffe3a0" text-anchor="middle" font-style="italic">Con cháu họ ${E(meta.family)} kính lập · ${E(today)}</text>
</svg>`;
  }
  window.Poster = { svg };
})();
