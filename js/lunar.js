/* Âm lịch Việt Nam (múi giờ +7), theo thuật toán của Hồ Ngọc Đức. */
(function (g) {
  const INT = Math.floor, PI = Math.PI, TZ = 7;
  function jdFromDate(dd, mm, yy) {
    const a = INT((14 - mm) / 12), y = yy + 4800 - a, m = mm + 12 * a - 3;
    let jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - INT(y / 100) + INT(y / 400) - 32045;
    if (jd < 2299161) jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - 32083;
    return jd;
  }
  function jdToDate(jd) {
    let a, b, c;
    if (jd > 2299160) { a = jd + 32044; b = INT((4 * a + 3) / 146097); c = a - INT((b * 146097) / 4); }
    else { b = 0; c = jd + 32082; }
    const d = INT((4 * c + 3) / 1461), e = c - INT((1461 * d) / 4), m = INT((5 * e + 2) / 153);
    return [e - INT((153 * m + 2) / 5) + 1, m + 3 - 12 * INT(m / 10), b * 100 + d - 4800 + INT(m / 10)];
  }
  function newMoon(k) {
    const T = k / 1236.85, T2 = T * T, T3 = T2 * T, dr = PI / 180;
    let Jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
    Jd1 += 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
    const M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
    const Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
    const F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
    let C1 = (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M);
    C1 = C1 - 0.4068 * Math.sin(Mpr * dr) + 0.0161 * Math.sin(dr * 2 * Mpr);
    C1 = C1 - 0.0004 * Math.sin(dr * 3 * Mpr);
    C1 = C1 + 0.0104 * Math.sin(dr * 2 * F) - 0.0051 * Math.sin(dr * (M + Mpr));
    C1 = C1 - 0.0074 * Math.sin(dr * (M - Mpr)) + 0.0004 * Math.sin(dr * (2 * F + M));
    C1 = C1 - 0.0004 * Math.sin(dr * (2 * F - M)) - 0.0006 * Math.sin(dr * (2 * F + Mpr));
    C1 = C1 + 0.0010 * Math.sin(dr * (2 * F - Mpr)) + 0.0005 * Math.sin(dr * (2 * Mpr + M));
    const deltat = T < -11
      ? 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3
      : -0.000278 + 0.000265 * T + 0.000262 * T2;
    return Jd1 + C1 - deltat;
  }
  function sunLongitude(jdn) {
    const T = (jdn - 2451545.0) / 36525, T2 = T * T, dr = PI / 180;
    const M = 357.52910 + 35999.05030 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
    const L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
    let DL = (1.914600 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M);
    DL += (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) + 0.000290 * Math.sin(dr * 3 * M);
    let L = (L0 + DL) * dr;
    return L - PI * 2 * INT(L / (PI * 2));
  }
  const sunLong = (d) => INT(sunLongitude(d - 0.5 - TZ / 24) / PI * 6);
  const nmDay = (k) => INT(newMoon(k) + 0.5 + TZ / 24);
  function month11(yy) {
    const off = jdFromDate(31, 12, yy) - 2415021, k = INT(off / 29.530588853);
    let nm = nmDay(k);
    if (sunLong(nm) >= 9) nm = nmDay(k - 1);
    return nm;
  }
  function leapOffset(a11) {
    const k = INT((a11 - 2415021.076998695) / 29.530588853 + 0.5);
    let last, i = 1, arc = sunLong(nmDay(k + i));
    do { last = arc; i++; arc = sunLong(nmDay(k + i)); } while (arc != last && i < 14);
    return i - 1;
  }
  const cache = new Map();
  /* Dương -> âm: trả {d, m, y, leap} */
  function toLunar(dd, mm, yy) {
    const dn = jdFromDate(dd, mm, yy);
    if (cache.has(dn)) return cache.get(dn);
    const k = INT((dn - 2415021.076998695) / 29.530588853);
    let ms = nmDay(k + 1);
    if (ms > dn) ms = nmDay(k);
    let a11 = month11(yy), b11 = a11, ly;
    if (a11 >= ms) { ly = yy; a11 = month11(yy - 1); } else { ly = yy + 1; b11 = month11(yy + 1); }
    const ld = dn - ms + 1, diff = INT((ms - a11) / 29);
    let leap = 0, lm = diff + 11;
    if (b11 - a11 > 365) {
      const lo = leapOffset(a11);
      if (diff >= lo) { lm = diff + 10; if (diff == lo) leap = 1; }
    }
    if (lm > 12) lm -= 12;
    if (lm >= 11 && diff < 4) ly -= 1;
    const r = { d: ld, m: lm, y: ly, leap };
    cache.set(dn, r);
    return r;
  }
  /* Âm -> dương: trả [d, m, y] hoặc null */
  function toSolar(ld, lm, ly, leap) {
    let a11, b11;
    if (lm < 11) { a11 = month11(ly - 1); b11 = month11(ly); }
    else { a11 = month11(ly); b11 = month11(ly + 1); }
    const k = INT(0.5 + (a11 - 2415021.076998695) / 29.530588853);
    let off = lm - 11;
    if (off < 0) off += 12;
    if (b11 - a11 > 365) {
      const lo = leapOffset(a11);
      let lmo = lo - 2;
      if (lmo < 0) lmo += 12;
      if (leap && lm != lmo) return null;
      if (leap || off >= lo) off += 1;
    }
    return jdToDate(nmDay(k + off) + ld - 1);
  }
  const CAN = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
  const CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
  const canChi = (y) => CAN[(y + 6) % 10] + ' ' + CHI[(y + 8) % 12];
  /* Ngày tốt xấu theo lịch vạn niên dân gian */
  const THAN = [['Thanh Long', 1], ['Minh Đường', 1], ['Thiên Hình', 0], ['Chu Tước', 0], ['Kim Quỹ', 1], ['Thiên Đức', 1], ['Bạch Hổ', 0], ['Ngọc Đường', 1], ['Thiên Lao', 0], ['Huyền Vũ', 0], ['Tư Mệnh', 1], ['Câu Trần', 0]];
  const TRUC = [['Kiến', 0], ['Trừ', 1], ['Mãn', 0], ['Bình', 0], ['Định', 1], ['Chấp', 0], ['Phá', -1], ['Nguy', -1], ['Thành', 1], ['Thu', 0], ['Khai', 1], ['Bế', -1]];
  const VIEC = {
    'Kiến': [['xuất hành', 'nhậm chức', 'gặp gỡ đối tác', 'cầu tài'], ['động thổ', 'đào giếng', 'lợp mái', 'an táng']],
    'Trừ': [['cúng giải hạn', 'chữa bệnh', 'tẩy uế nhà cửa', 'cắt tóc'], ['cưới hỏi', 'xuất hành xa', 'nhậm chức', 'ký kết']],
    'Mãn': [['cúng tế', 'cầu tài', 'mở kho', 'may mặc'], ['nhậm chức', 'kiện tụng', 'uống thuốc', 'an táng']],
    'Bình': [['sửa nhà', 'làm đường', 'trát tường', 'giao dịch nhỏ'], ['đào ao giếng', 'khai trương lớn', 'trồng cây']],
    'Định': [['cưới hỏi', 'nhập trạch', 'ký kết', 'mua gia súc', 'họp họ'], ['kiện tụng', 'xuất hành xa', 'chữa bệnh']],
    'Chấp': [['xây dựng', 'trồng cây', 'thuê người', 'tu sửa'], ['xuất hành', 'chuyển nhà', 'xuất tiền lớn']],
    'Phá': [['phá dỡ nhà cũ', 'chữa bệnh', 'dọn dẹp'], ['cưới hỏi', 'khai trương', 'ký kết', 'nhập trạch', 'xuất hành']],
    'Nguy': [['cúng tế', 'lễ bái'], ['leo cao', 'đi thuyền', 'khởi công', 'xuất hành', 'cưới hỏi']],
    'Thành': [['cưới hỏi', 'khai trương', 'nhập học', 'nhập trạch', 'khởi công', 'họp họ'], ['kiện tụng', 'tranh chấp']],
    'Thu': [['thu hoạch', 'thu nợ', 'nhập kho', 'mua sắm'], ['an táng', 'chữa bệnh', 'khai trương', 'xuất hành']],
    'Khai': [['khai trương', 'động thổ', 'nhập học', 'cưới hỏi', 'xuất hành', 'tu sửa từ đường'], ['an táng', 'đào mồ mả']],
    'Bế': [['lấp hố', 'xây tường', 'an táng'], ['khai trương', 'cưới hỏi', 'nhậm chức', 'xuất hành', 'chữa mắt']]
  };
  const GIO = ['23–1h', '1–3h', '3–5h', '5–7h', '7–9h', '9–11h', '11–13h', '13–15h', '15–17h', '17–19h', '19–21h', '21–23h'];
  function dayInfo(dd, mm, yy) {
    const jd = jdFromDate(dd, mm, yy), L = toLunar(dd, mm, yy);
    const dc = (jd + 9) % 10, dz = (jd + 1) % 12, mz = (L.m + 1) % 12;
    const than = THAN[(dz - [0, 2, 4, 6, 8, 10][(L.m - 1) % 6] + 12) % 12];
    const hs = [8, 10, 0, 2, 4, 6][dz % 6];
    const hours = []; for (let h = 0; h < 12; h++) { const t = THAN[(h - hs + 12) % 12]; if (t[1]) hours.push({ chi: CHI[h], time: GIO[h] }); }
    const truc = TRUC[(dz - mz + 12) % 12];
    const warn = [];
    if ([3, 7, 13, 18, 22, 27].includes(L.d)) warn.push('Ngày Tam nương');
    if ([5, 14, 23].includes(L.d)) warn.push('Ngày Nguyệt kỵ');
    const score = (than[1] ? 1 : -1) + truc[1] - warn.length;
    const kieng = [...VIEC[truc[0]][1]];
    if (warn.length) kieng.push('cưới hỏi', 'xuất hành', 'khởi công', 'động thổ', 'khai trương');
    if (!than[1]) kieng.push('khởi sự việc lớn');
    const ks = [...new Set(kieng)], nen = VIEC[truc[0]][0].filter((v) => !ks.includes(v));
    if (score >= 2) nen.push('cúng lễ tổ tiên');
    return {
      lunar: L, day: CAN[dc] + ' ' + CHI[dz], month: CAN[(L.y * 12 + L.m + 3) % 10] + ' ' + CHI[mz], year: canChi(L.y),
      than: than[0], hoang: !!than[1], truc: truc[0], trucQ: truc[1], hours, nen, kieng: ks, xung: [CHI[(dz + 6) % 12], CHI[(dz + 3) % 12], CHI[(dz + 9) % 12]], warn,
      score, verdict: score >= 2 ? 'Ngày tốt' : score === 1 ? 'Ngày khá tốt' : score === 0 ? 'Ngày bình thường' : 'Ngày xấu'
    };
  }
  g.Lunar = { toLunar, toSolar, canChi, dayInfo };
})(window);
