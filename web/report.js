/* রিপোর্ট আঁকা: একই ক্যানভাস থেকে ছবি (PNG) আর PDF দুটোই */
(function () {
'use strict';
const C = window.Core, { bn, money, cnt } = C, W = 1240, H = 1754, L = 90, R = W - 90;
const INK = '#0F2B28', MUT = '#55706B', RED = '#B8432A', RULE = '#DCE6E3', GRN = '#0F7A5A', PINE = '#0B3D38';
async function fonts() { await Promise.all(['400 20px Anek', '600 20px Anek', '800 20px Anek'].map(f => document.fonts.load(f, 'হিসাব৳ 12'))); }
function page(title, sub, S) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.fillStyle = PINE; x.fillRect(0, 0, W, 190); x.strokeStyle = 'rgba(255,255,255,.13)'; x.lineWidth = 1.5; x.save(); x.beginPath(); x.rect(0, 0, W, 190); x.clip();
  for (let j = 0; j < 7; j++) { x.beginPath(); for (let i = 0; i <= 180; i++) { const a = i / 90 * Math.PI, q = 170 * (1 + .3 * Math.cos(12 * a + j * .9)), X = W - 330 + q * Math.cos(a), Y = 95 + q * Math.sin(a); i ? x.lineTo(X, Y) : x.moveTo(X, Y); } x.stroke(); } x.restore(); x.fillStyle = '#E2A92E'; x.fillRect(0, 190, W, 6);
  const p = { c, x, y: 250, t(s, X, Y, o) { o = o || {}; x.font = `${o.w || 400} ${o.s || 26}px ${o.f || 'Anek'}`; x.fillStyle = o.c || INK; x.textAlign = o.a || 'left'; if (o.m) { let q = String(s); if (x.measureText(q).width > o.m) { while (q && x.measureText(q + '…').width > o.m) q = q.slice(0, -1); s = q + '…'; } } x.fillText(s, X, Y); },
    line(Y, col, w) { x.strokeStyle = col || RULE; x.lineWidth = w || 1.5; x.beginPath(); x.moveTo(L, Y); x.lineTo(R, Y); x.stroke(); } };
  p.t(title, L, 82, { s: 48, w: 800, c: '#fff' }); p.t(sub, L, 135, { s: 30, c: '#DDEDE9' }); p.t('Personal Expense', R, 82, { s: 38, w: 800, c: '#fff', a: 'right' });
  if (S.set.name) p.t(S.set.name, R, 137, { s: 28, c: '#DDEDE9', a: 'right', m: 500 });
  p.t('তৈরি: ' + C.dName(C.iso(new Date())) + ' ' + bn(new Date().getFullYear()), L, H - 40, { s: 21, c: MUT });
  return p;
}
async function meals(S, ym) {
  await fonts(); const m = C.month(S, ym), p = page('মেসের মিলের হিসাব', C.mName(ym), S), X = [L + 12, 430, 580, 730, 890, 1010, R - 12];
  const rates = new Set(); for (const d in S.meals) if (d.startsWith(ym) && C.mealN(S.meals[d])) rates.add(S.meals[d].rate || S.set.rate);
  let y = 232; const head = ['তারিখ', 'সকাল', 'দুপুর', 'রাত', 'মোট মিল', 'রেট', 'টাকা'];
  p.x.fillStyle = '#E3ECE9'; p.x.fillRect(L, y, R - L, 46); head.forEach((h, i) => p.t(h, X[i], y + 32, { w: 800, s: 25, a: i ? (i === 6 ? 'right' : 'center') : 'left' })); y += 46;
  const n = C.dim(ym);
  for (let i = 1; i <= n; i++) { const d = ym + '-' + String(i).padStart(2, '0'), q = S.meals[d], k = C.mealN(q), r = q && q.rate || S.set.rate, dd = C.dt(d).getDay();
    const col = k ? INK : '#9DB0AB', v = z => z ? cnt(z) : '–';
    [bn(i) + ' ' + C.DAY[dd], v(q && q.s), v(q && q.d), v(q && q.r), v(k), k ? money(r) : '–', k ? money(k * r) : '–'].forEach((s, j) => p.t(s, X[j], y + 27, { s: 24, c: col, w: j === 4 && k ? 800 : 400, a: j ? (j === 6 ? 'right' : 'center') : 'left' }));
    y += 36; p.line(y); }
  y += 8; p.line(y, INK, 3); y += 44;
  const row = (a, b, o) => { p.t(a, L + 12, y, { s: 31, w: 600, ...o }); p.t(b, R - 12, y, { s: 33, w: 800, a: 'right', ...o }); y += 49; };
  p.t(`সকাল ${cnt(m.slots.s)}, দুপুর ${cnt(m.slots.d)}, রাত ${cnt(m.slots.r)}`, L + 12, y - 4, { s: 26, c: MUT }); y += 40;
  row('মোট মিল', cnt(m.meals) + 'টি'); row(rates.size > 1 ? 'মোট খরচ' : `মোট খরচ (প্রতি মিল ৳${money([...rates][0] || S.set.rate)})`, '৳' + money(m.mealCost)); row('মেসে জমা দিয়েছি', '৳' + money(m.mess), { c: GRN });
  row(m.messDue < 0 ? 'বেশি দেওয়া আছে' : 'বাকি', '৳' + money(Math.abs(m.messDue)), { c: m.messDue > 0 ? RED : GRN, w: 800 });
  return [p.c];
}
function lines(m) {
  const a = []; let b = 0; const add = (n, v, k) => { b = C.r2(b + v); a.push({ n, v, b, k }); };
  add('বেতন', m.salary, 'salary'); if (m.otherInc) add('অন্য আয়', m.otherInc, 'inc'); if (m.back) add('ফেরত পেয়েছি', m.back, 'back'); if (m.took) add('ধার নিয়েছি', m.took, 'take'); if (m.shopIn) add('দোকানের ক্যাশ থেকে', m.shopIn, 'shop'); if (m.unsaved) add('সঞ্চয় থেকে তুলেছি', m.unsaved, 'unsave');
  add(`মেসের মিল (${cnt(m.meals)}টি)`, -m.mealCost, 'meal'); add('বাড়িতে', -m.homeX, 'home'); add('মানুষকে দিয়েছি', -m.toPeople, 'people'); add('নিজের ও অন্য খরচ', -m.selfX, 'self'); if (m.shopOut) add('দোকানকে মিটিয়েছি', -m.shopOut, 'shopout'); if (m.saved) add('সঞ্চয়ে রেখেছি', -m.saved, 'save'); return a;
}
const TN = { inc: 'আয়', give: 'ধার দিলাম', back: 'ফেরত পেলাম', take: 'ধার নিলাম', repay: 'শোধ দিলাম', mess: 'মেসে জমা', sadv: 'দোকান থেকে নগদ', sret: 'দোকানকে মেটালাম', save: 'সঞ্চয়ে রাখলাম', unsave: 'সঞ্চয় থেকে তুললাম' };
const label = (S, t) => t.t === 'exp' ? C.cat(S, t.cat).n : t.t === 'inc' ? C.inc(t.cat).n : TN[t.t];
async function full(S, ym) {
  await fonts(); const m = C.month(S, ym), sub = C.mName(ym); let p = page('মাসের পুরো হিসাব', sub, S), y = 250; const pg = [p];
  const D = C.dues(S), cw = (R - L) / 3; [['মোট আয়', m.income, GRN], ['মোট খরচ', m.spent, RED], [m.net < 0 ? 'অতিরিক্ত খরচ' : 'বাঁচল', Math.abs(m.net), m.net < 0 ? RED : GRN]].forEach((k, i) => { p.x.fillStyle = '#EDF3F1'; p.x.fillRect(L + i * cw + (i ? 8 : 0), y - 20, cw - (i === 1 ? 16 : 8), 118); p.t(k[0], L + i * cw + 28, y + 20, { s: 26, c: MUT }); p.t('৳' + money(k[1]), L + i * cw + 28, y + 72, { s: 42, w: 800, c: k[2] }); }); y += 142;
  if (D.owe || D.recv) { p.t(`আজ পর্যন্ত দিতে হবে ৳${money(D.owe)} (দোকান ৳${money(D.shop)}, মানুষ ৳${money(D.people)}, মেস ৳${money(D.mess)})। পাব ৳${money(D.recv)}।`, L, y, { s: 26, m: R - L }); y += 56; }
  p.t('হাতের টাকা কীভাবে বদলাল', L, y, { s: 34, w: 800 }); y += 26;
  p.t('টাকা', 860, y + 26, { s: 24, c: MUT, a: 'right' }); p.t('এরপর হাতে', R - 12, y + 26, { s: 24, c: MUT, a: 'right' }); y += 42; p.line(y);
  for (const l of lines(m)) { p.t(l.n, L + 12, y + 37, { s: 29 }); p.t((l.v < 0 ? '−' : '') + money(Math.abs(l.v)), 860, y + 37, { s: 29, w: 600, a: 'right', c: l.v < 0 ? RED : GRN }); p.t(money(l.b), R - 12, y + 37, { s: 29, a: 'right' }); y += 54; p.line(y); }
  y += 56; p.t('মাস শেষে হাতে', L + 12, y, { s: 36, w: 800 }); p.t('৳' + money(m.left), R - 12, y, { s: 44, w: 800, a: 'right', c: m.left < 0 ? RED : GRN }); y += 22; p.line(y, INK, 3); p.line(y + 7, INK, 3); y += 76;
  p.t('কোন খাতে কত', L, y, { s: 34, w: 800 }); y += 24; const B = Object.entries({ ...m.by, _m: m.mealCost }).filter(z => z[1] > 0).sort((a, b) => b[1] - a[1]), mx = B.length ? B[0][1] : 1;
  if (!B.length) { p.t('এ মাসে কোনো খরচ লেখা নেই।', L + 12, y + 36, { c: MUT }); y += 60; }
  for (const [id, v] of B) { if (y > H - 130) { p = page('মাসের পুরো হিসাব', sub, S); pg.push(p); y = 240; }
    p.t(id === '_m' ? 'মেসের মিল' : C.cat(S, id).n, L + 12, y + 34, { s: 27, m: 300 }); p.x.fillStyle = '#1B8F7B'; p.x.fillRect(430, y + 14, Math.max(3, 480 * v / mx), 24); p.t('৳' + money(v), R - 12, y + 34, { s: 27, w: 600, a: 'right' }); y += 48; }
  const T = m.list; if (T.length) { const start = () => { p.t('সব লেনদেন', L, y, { s: 34, w: 800 }); y += 20; p.line(y); }; y += 56; if (y > H - 260) { p = page('মাসের পুরো হিসাব', sub, S); pg.push(p); y = 250; } start();
    for (const t of T.slice().reverse()) { if (y > H - 120) { p = page('মাসের পুরো হিসাব', sub, S); pg.push(p); y = 250; start(); }
      const inn = ['inc', 'back', 'take', 'sadv', 'unsave'].includes(t.t); p.t(C.dName(t.d), L + 12, y + 30, { s: 24, c: MUT }); p.t(label(S, t), 300, y + 30, { s: 24, w: 600, m: 240 }); p.t([t.src === 'shop' ? 'দোকানের ক্যাশ' : '', t.sub, t.who, t.note].filter(Boolean).join(', '), 560, y + 30, { s: 24, m: 380 });
      p.t((inn ? '' : '−') + money(t.a), R - 12, y + 30, { s: 25, w: 600, a: 'right', c: inn ? GRN : RED }); y += 42; p.line(y); } }
  pg.forEach((q, i) => q.t(`পাতা ${bn(i + 1)}/${bn(pg.length)}`, R, H - 40, { s: 21, c: MUT, a: 'right' })); return pg.map(q => q.c);
}
function image(cs) { if (cs.length > 1) { const n = Math.min(cs.length, 6), c = document.createElement('canvas'); c.width = W; c.height = H * n; const x = c.getContext('2d'); cs.slice(0, n).forEach((q, i) => x.drawImage(q, 0, i * H)); return c.toDataURL('image/jpeg', .9).split(',')[1]; } return cs[0].toDataURL('image/jpeg', .93).split(',')[1]; }
function pdf(cs) {
  const parts = [], off = []; let len = 0; const put = s => { parts.push(s); len += s.length; }, n = cs.length;
  const obj = (i, s) => { off[i] = len; put(`${i} 0 obj\n${s}\nendobj\n`); };
  put('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n'); obj(1, '<</Type/Catalog/Pages 2 0 R>>'); obj(2, `<</Type/Pages/Count ${n}/Kids[${cs.map((_, i) => 3 + i * 3 + ' 0 R').join(' ')}]>>`);
  cs.forEach((c, i) => { const a = 3 + i * 3, j = atob(c.toDataURL('image/jpeg', .92).split(',')[1]), s = 'q 595.28 0 0 841.89 0 0 cm /I Do Q';
    obj(a, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</XObject<</I ${a + 1} 0 R>>>>/Contents ${a + 2} 0 R>>`);
    obj(a + 1, `<</Type/XObject/Subtype/Image/Width ${W}/Height ${H}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${j.length}>>\nstream\n${j}\nendstream`); obj(a + 2, `<</Length ${s.length}>>\nstream\n${s}\nendstream`); });
  const x = len, k = 3 + n * 3; put(`xref\n0 ${k}\n0000000000 65535 f \n`); for (let i = 1; i < k; i++) put(String(off[i]).padStart(10, '0') + ' 00000 n \n'); put(`trailer\n<</Size ${k}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
  return btoa(parts.join(''));
}
window.Report = { meals, full, image, pdf, lines, label };
})();
