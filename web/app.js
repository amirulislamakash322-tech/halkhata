(function () {
'use strict';
const C = window.Core, Vault = window.Vault, R = window.Report, HK = window.HK || null;
const { bn, en, money, cnt, num, iso, dt, addD, addM, dim, mName, dName, r2 } = C;
const VER = { name: '1.1', code: 2 }, REPO = 'amirulislamakash322-tech/halkhata';
const LOG = [
  { v: '1.1', d: '২৭ ডিসেম্বর ২০২৬', n: ['নতুন আপডেট এলে এখন হোমেই নিজে থেকে খবর দেখাবে, ঠিকানা বসাতে হবে না'] },
  { v: '1.0', d: '২৭ ডিসেম্বর ২০২৬', n: ['প্রথম ভার্সন। হালখাতা চালু হলো', 'বেতন থেকে ধাপে ধাপে কত কমল তার খাতা', 'থালায় ট্যাপ করে সকাল, দুপুর, রাতের মিল', 'মিলের হিসাব আর মাসের হিসাব PDF ও ছবিতে শেয়ার', 'কার কাছে পাবেন, কাকে দেবেন, তারিখসহ', 'পিন ও আঙুলের ছাপে বন্ধ পাসওয়ার্ডের ঘর', 'লিখে বা বলে হিসাব যোগ, আর মুন্সিকে প্রশ্ন', 'বাজেট, মাসিক বিল, রোজ রাতের মনে করানো, ব্যাকআপ'] }
];
const I = {
  book: '<path d="M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2z"/><path d="M9 4v16M12 9h4M12 13h4"/>', plate: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/>', users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 4.800a3.500 3.500 0 0 1 0 6.400M18 14.500c2.300.800 3.500 2.700 3.500 5.500"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.500 3.500-7 8-7s8 2.500 8 7"/>',
  key: '<circle cx="8" cy="15" r="4.500"/><path d="M11.500 12L20 3.500M16 7.500l3 3"/>', add: '<path d="M12 5v14M5 12h14"/>', plus: '<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>', minus: '<path d="M5 12h14"/>', chart: '<path d="M4 20V10M10 20V4M16 20v-8M21 20H3"/>', gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3M5.300 5.300l2.100 2.100M16.600 16.600l2.100 2.100M5.300 18.700l2.100-2.100M16.600 7.400l2.100-2.100"/>',
  pen: '<path d="M4 20l1-4L16.500 4.500a2.100 2.100 0 0 1 3 3L8 19z"/><path d="M14 7l3 3"/>', mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/>', go: '<path d="M5 12h14M13 6l6 6-6 6"/>', back: '<path d="M15 5l-7 7 7 7"/>', next: '<path d="M9 5l7 7-7 7"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
  cup: '<path d="M5 9h11v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM16 10h2a2.500 2.500 0 0 1 0 5h-2M8 3v3M12 3v3"/>', house: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>', bus: '<rect x="4" y="4" width="16" height="13" rx="2"/><path d="M4 11h16M8 20v-3M16 20v-3"/>', phone: '<rect x="7" y="2.500" width="10" height="19" rx="2"/><path d="M11 18h2"/>', bag: '<path d="M5 8h14l1 13H4zM9 8V6a3 3 0 0 1 6 0v2"/>', dots: '<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3.500"/>', cash: '<rect x="3" y="6" width="18" height="12" rx="1.500"/><circle cx="12" cy="12" r="2.500"/>',
  eye: '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="2.800"/>', copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>', lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7.500a4 4 0 0 1 8 0V11"/>', finger: '<path d="M6 10a6 6 0 0 1 12 0v3M9 20c1-2 1-5 1-9a2 2 0 0 1 4 0c0 4 0 7-1 10M6 14c0 2 0 3-.500 4.500M17.500 17l-.500 3"/>', del: '<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14"/>', bs: '<path d="M9 5h11v14H9l-6-7zM12 9l5 6M17 9l-5 6"/>', share: '<path d="M12 15V3M8 7l4-4 4 4M5 12v8h14v-8"/>', file: '<path d="M6 3h8l4 4v14H6zM14 3v4h4"/>', bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/>', bot: '<path d="M4 5h16v11H11l-5 4v-4H4z"/><path d="M8 9h8M8 12h5"/>', up: '<path d="M12 20V6M6 11l6-6 6 6"/>', cal: '<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>', find: '<circle cx="11" cy="11" r="6.500"/><path d="M16 16l5 5"/>'
};
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${I[n] || I.dots}</svg>`;
const h = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = q => document.querySelector(q);
const today = () => iso(new Date());
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const btn = (a, html, cls, x) => `<button data-a="${a}" class="${cls || ''}" ${x || ''}>${html}</button>`;
const ib = (a, i, l, x) => `<button class="ib" data-a="${a}" aria-label="${l}" ${x || ''}>${ic(i)}</button>`;

/* ---------- জমা রাখা ---------- */
let S;
function load() {
  let j = null; try { j = JSON.parse((HK ? HK.load() : localStorage.getItem('halkhata')) || 'null'); } catch (e) {}
  const b = C.blank(); S = j ? { ...b, ...j, set: { ...b.set, ...j.set } } : b; if (!S.set.upd) S.set.upd = REPO;
}
function save() { const s = JSON.stringify(S); let ok = true; try { if (HK) ok = HK.store(s); else localStorage.setItem('halkhata', s); } catch (e) { ok = false; } if (!ok) toast('ফোনে জায়গা নেই, হিসাবটা জমা হয়নি'); return ok; }
let tt; function toast(m, undo) { const t = $('#toast'); t.innerHTML = h(m) + (undo ? '<button data-a="undo">ফিরিয়ে আনুন</button>' : ''); undoFn = undo || null; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), undo ? 5000 : 2600); }
let undoFn = null;

/* ---------- অবস্থা ---------- */
let V = { tab: 'home', ym: today().slice(0, 7), stack: [] }, sh = null, pin = '', pinMode = null, pinFirst = '', busy = false, shown = {}, rep = null, tip = '';
const TABS = ['home', 'meal', 'people', 'vault'];
function go(tab) { if (tab === V.tab) return; if (V.tab === 'vault') leaveVault(); if (TABS.includes(tab)) V.stack = []; else V.stack.push(V.tab); V.tab = tab; tip = ''; if (tab !== 'report' && tab !== 'list') V.ym = today().slice(0, 7); render(); scrollTo(0, 0); }
function leaveVault() { Vault.lock(); shown = {}; pin = ''; pinMode = null; pinFirst = ''; if (HK) HK.secure(false); }
function back() { if (sh) { closeS(); return true; } if (V.stack.length) { const t = V.stack.pop(); if (V.tab === 'vault') leaveVault(); V.tab = t; render(); scrollTo(0, 0); return true; } if (V.tab !== 'home') { go('home'); return true; } return false; }
window.hkBack = back;
const cover = (t, right, sub, small) => `<header class="cover ${small ? 's' : ''}"><div class="ch">${small && !TABS.includes(V.tab) ? ib('back', 'back', 'ফিরে যান') : ''}<h1>${t}</h1>${right || ''}</div>${sub ? `<p>${sub}</p>` : ''}</header>`;
const monBar = () => `<div class="mon">${ib('ym:-1', 'back', 'আগের মাস')}<span>${mName(V.ym)}</span>${ib('ym:1', 'next', 'পরের মাস', V.ym >= today().slice(0, 7) ? 'disabled' : '')}</div>`;

/* ---------- হোম ---------- */
const upNew = () => S.latest && S.latest.code > VER.code ? S.latest : null;
const plate = (n, name, k) => { const big = n >= 2; return `<button class="pl" data-a="plate:${k}" aria-label="${name}, ${cnt(n)} মিল"><svg viewBox="0 0 100 100"><circle cx="50" cy="52" r="45" fill="var(--rim)"/><circle cx="50" cy="49" r="45" fill="var(--paper)" stroke="var(--rim)" stroke-width="2"/><circle cx="50" cy="49" r="33" fill="var(--soft)" stroke="var(--rim)" stroke-width="1.500"/><g class="rice ${n ? '' : 'z'}"><path d="M22 56c0-14 12-${big ? 32 : 24} 28-${big ? 32 : 24}s28 ${big ? 18 : 10} 28 ${big ? 32 : 24}c0 9-12 14-28 14s-28-5-28-14z" fill="${'var(--rice)'}" stroke="var(--rim)"/><path d="M62 62c2-8 10-10 16-7 1 8-5 14-14 13z" fill="var(--khero)"/><path d="M30 63l9-3M34 67l10-2" stroke="#4E9A5B" stroke-width="3.500" stroke-linecap="round"/></g><text x="50" y="${n ? 57 : 58}" text-anchor="middle" font-size="${n ? 25 : 24}" font-weight="800" fill="${n ? '#1A2550' : 'var(--ink2)'}" font-family="Anek">${n ? cnt(n) : '+'}</text></svg>${name}</button>`; };
function notices() {
  const o = [], u = upNew(), t = today(), ym = t.slice(0, 7), M = C.month(S, ym);
  if (u) o.push(`<button class="nt" data-a="go:update">${ic('up')}<span><b>নতুন ভার্সন ${bn(h(u.version))} এসেছে</b>${h((u.notes || [])[0] || '')}</span><em>আপডেট</em></button>`);
  if (S.seen && S.seen < VER.code) o.push(`<button class="nt q" data-a="seen">${ic('book')}<span><b>ভার্সন ${bn(VER.name)} চালু হয়েছে</b>কী কী বদলেছে দেখুন</span><em>দেখুন</em></button>`);
  if (!M.salary) o.push(`<button class="nt" data-a="add:inc">${ic('cash')}<span><b>এ মাসের বেতন লেখা হয়নি</b>লিখলে কত কমছে দেখা যাবে</span><em>লিখুন</em></button>`);
  C.people(S).filter(p => p.due && p.due <= addD(t, 1)).slice(0, 2).forEach(p => o.push(`<button class="nt q" data-a="person:${h(p.who)}">${ic('bell')}<span><b>${h(p.who)}: ৳${money(Math.abs(p.net))} ${p.net > 0 ? 'পাওয়ার' : 'দেওয়ার'} তারিখ ${p.due < t ? 'পার হয়েছে' : p.due === t ? 'আজ' : 'কাল'}</b></span><em>দেখুন</em></button>`));
  S.bills.filter(b => !C.billPaid(S, b, ym) && b.day - +t.slice(8) <= 3).slice(0, 2).forEach(b => o.push(`<div class="nt q">${ic('cal')}<span><b>${h(b.n)}: ৳${money(b.a)}</b>${bn(b.day)} তারিখে দেওয়ার কথা</span><button data-a="paybill:${b.id}"><em>দিয়েছি</em></button></div>`));
  for (const id in S.budgets) if (S.budgets[id] && (M.by[id] || 0) > S.budgets[id]) o.push(`<button class="nt q" data-a="go:report">${ic('chart')}<span><b>${h(C.cat(S, id).n)}: বাজেট পার</b>৳${money(S.budgets[id])} ধরা ছিল, গেছে ৳${money(M.by[id])}</span></button>`);
  if (S.tx.length > 25 && (!S.lastBackup || S.lastBackup < addD(t, -14))) o.push(`<button class="nt q" data-a="backup">${ic('file')}<span><b>হিসাবের ব্যাকআপ রাখুন</b>ফোন হারালে এটাই ফেরত আনার উপায়</span><em>রাখুন</em></button>`);
  return o.slice(0, 4).join('');
}
const LI = { salary: 'cash', inc: 'add', back: 'add', take: 'add', meal: 'plate', home: 'house', people: 'users', self: 'user' };
function ledger(m, full) {
  const L = R.lines(m);
  return L.map(l => `<button class="lr" data-a="line:${l.k}">${ic(LI[l.k])}<span class="n">${l.n}</span><span class="a ${l.v < 0 ? 'out' : l.v > 0 ? 'in' : 'mut'}">${l.v < 0 ? '−' : ''}${money(Math.abs(l.v))}${full ? `<small>হাতে ${money(l.b)}</small>` : ''}</span></button>`).join('') +
    `<div class="tot"><b>${m.ym === today().slice(0, 7) ? 'হাতে আছে' : 'মাস শেষে হাতে'}</b><strong class="${m.left < 0 ? 'out' : ''}">৳${money(m.left)}</strong></div>`;
}
const quick = (ph, id) => `<div class="qk"><input id="${id}" placeholder="${ph}" autocomplete="off" enterkeyhint="send" aria-label="হিসাব লিখুন">${HK ? ib('voice:' + id, 'mic', 'বলে লিখুন') : ''}<button class="ib go" data-a="quick:${id}" aria-label="যোগ করুন">${ic('go')}</button></div>`;
function txRow(t) {
  const inn = ['inc', 'back', 'take'].includes(t.t), icn = t.t === 'exp' ? C.cat(S, t.cat).i || 'dots' : t.t === 'mess' ? 'plate' : t.t === 'inc' ? 'cash' : 'users';
  return `<button class="lr" data-a="edit:${t.id}">${ic(icn)}<span class="n">${h(R.label(S, t))}${t.who || t.note ? `<small>${h([t.who, t.note].filter(Boolean).join(', '))}</small>` : ''}</span><span class="a ${inn ? 'in' : 'out'}">${inn ? '+' : '−'}${money(t.a)}</span></button>`;
}
function home() {
  const t = today(), m = C.month(S, t.slice(0, 7)), md = S.meals[t] || {}, sd = C.safeDay(S, t), tx = m.list.filter(x => x.d === t), x = m.days[t] || { exp: 0, meal: 0 };
  return cover('হালখাতা', ib('go:munshi', 'bot', 'মুন্সিকে জিজ্ঞাসা') + ib('go:report', 'chart', 'মাসের রিপোর্ট') + ib('go:more', 'gear', 'সেটিংস'), `${S.set.name ? h(S.set.name) + ', আজ ' : 'আজ '}${C.DAY[new Date().getDay()]}বার, ${dName(t)}`) +
    `<section class="leaf" aria-label="এ মাসের খাতা">${ledger(m)}</section>` +
    (sd && m.left > 0 ? `<p class="sec sm mut" style="padding-top:10px">মাসের বাকি ${bn(sd.days)} দিন দিনে <b style="color:var(--ink)">৳${money(sd.per)}</b> করে খরচ করলে চলবে${sd.bills ? `, বিলের ৳${money(sd.bills)} আলাদা রেখে` : ''}।</p>` : '') + notices() +
    `<section class="sec"><h2 style="margin-bottom:8px">লিখুন, বাকিটা খাতা বুঝে নেবে</h2>${quick('রিকশা ৫০, দুপুরে ১ মিল', 'q')}</section>` +
    `<section class="sec"><div class="hd"><h2>আজ কয় মিল খেলেন?</h2>${btn('day:' + t, 'বদলান', 'lk')}</div><div class="plates">${plate(+md.s || 0, 'সকাল', 's')}${plate(+md.d || 0, 'দুপুর', 'd')}${plate(+md.r || 0, 'রাত', 'r')}</div></section>` +
    `<section class="sec"><div class="hd"><h2>আজকের খরচ ৳${money(x.exp + x.meal)}</h2>${btn('go:list', 'সব লেনদেন', 'lk')}</div>${tx.length ? `<div class="list">${tx.map(txRow).join('')}</div>` : '<p class="empty">আজ কোনো লেনদেন লেখা হয়নি। নিচের লাল + চাপুন।</p>'}</section>`;
}

/* ---------- লেনদেনের তালিকা ---------- */
function listV() {
  const m = C.month(S, V.ym), q = C.N(V.q || '').trim().toLowerCase(), f = V.f || '';
  let L = m.list; if (f) L = L.filter(t => f === 'in' ? ['inc', 'back', 'take'].includes(t.t) : f === 'people' ? t.who || t.cat === 'people' : f === 'self' ? t.t === 'exp' && !['home', 'people'].includes(t.cat) : t.t === 'exp' && t.cat === f);
  if (q) L = L.filter(t => (R.label(S, t) + ' ' + (t.who || '') + ' ' + (t.note || '') + ' ' + t.a + ' ' + bn(t.a)).toLowerCase().includes(q));
  let out = '', d = '';
  for (const t of L) { if (t.d !== d) { d = t.d; const s = L.filter(x => x.d === d && !['inc', 'back', 'take', 'mess'].includes(x.t)).reduce((a, x) => a + x.a, 0); out += `<div class="dh">${dName(d)}<span>${s ? '৳' + money(s) + ' গেছে' : ''}</span></div>`; } out += txRow(t); }
  const F = [['', 'সব'], ['in', 'টাকা এসেছে'], ['people', 'মানুষ'], ['self', 'নিজের ও অন্য']].concat(Object.keys(m.by).filter(c => c !== 'people').map(c => [c, C.cat(S, c).n]));
  return cover('সব লেনদেন', '', '', 1) + `<section class="leaf f" style="border-radius:8px">${monBar()}</section><section class="sec"><div class="qk"><input id="fq" value="${h(V.q || '')}" placeholder="নাম, খাত বা টাকা দিয়ে খুঁজুন" aria-label="খুঁজুন"><span class="ib">${ic('find')}</span></div><div class="chips">${F.map(x => btn('flt:' + x[0], h(x[1]), f === x[0] ? 'on' : '')).join('')}</div><div id="lst">${out || '<p class="empty">এখানে কিছু নেই।</p>'}</div></section>`;
}

/* ---------- মিল ---------- */
function mealV() {
  const m = C.month(S, V.ym), t = today(), n = dim(V.ym), f = dt(V.ym + '-01').getDay(), due = C.messTotal(S);
  let c = C.DAY.map(d => `<div class="h">${d}</div>`).join('') + '<div class="e"></div>'.repeat(f);
  for (let i = 1; i <= n; i++) { const d = V.ym + '-' + String(i).padStart(2, '0'), q = S.meals[d], k = C.mealN(q); c += `<button data-a="day:${d}" class="${d === t ? 'td' : ''}" ${d > t ? 'disabled' : ''} aria-label="${dName(d)}, ${cnt(k)} মিল">${bn(i)}<b>${k ? cnt(k) : ''}</b><i>${['s', 'd', 'r'].map(s => `<u class="${q && +q[s] ? 'y' : ''}"></u>`).join('')}</i></button>`; }
  c += '<div class="e"></div>'.repeat((7 - (f + n) % 7) % 7);
  const pays = m.list.filter(x => x.t === 'mess');
  return cover('মেসের মিল', ib('rate', 'pen', 'মিলের রেট বদলান'), `প্রতি মিল ৳${money(S.set.rate)}`, 1) +
    `<section class="leaf f">${monBar()}<div class="lr">${ic('plate')}<span class="n">মোট মিল<small>সকাল ${cnt(m.slots.s)}, দুপুর ${cnt(m.slots.d)}, রাত ${cnt(m.slots.r)}</small></span><span class="a">${cnt(m.meals)}টি</span></div><div class="lr">${ic('cash')}<span class="n">মিলের খরচ</span><span class="a out">${money(m.mealCost)}</span></div><div class="lr">${ic('add')}<span class="n">মেসে জমা দিয়েছি</span><span class="a in">${money(m.mess)}</span></div><div class="tot"><b>${m.messDue < 0 ? 'বেশি দেওয়া আছে' : 'এ মাসের বাকি'}</b><strong class="${m.messDue > 0 ? 'out' : 'in'}">৳${money(Math.abs(m.messDue))}</strong></div></section>` +
    (due !== m.messDue ? `<p class="sec sm mut" style="padding-top:10px">আগের মাস মিলিয়ে ${due > 0 ? 'মোট বাকি' : 'মোট অগ্রিম'} ৳${money(Math.abs(due))}।</p>` : '') +
    `<section class="sec" style="padding-top:0"><div class="row">${btn('add:mess', 'মেসে জমা দিলাম', 'bt l')}${btn('rep:meals', ic('share') + 'হিসাব পাঠান', 'bt')}</div></section>` +
    `<section class="sec"><h2>কোন দিন কয় মিল</h2><p class="mut sm">দিনে ট্যাপ করে বদলান। তিনটা ফোঁটা মানে সকাল, দুপুর, রাত।</p><div class="cal">${c}</div></section>` +
    (pays.length ? `<section class="sec"><h2>মেসে জমার তালিকা</h2><div class="list">${pays.map(x => txRow({ ...x, note: dName(x.d) + (x.note ? ', ' + x.note : '') })).join('')}</div></section>` : '');
}

/* ---------- মানুষ ---------- */
function peopleV() {
  const P = C.people(S), g = r2(P.filter(p => p.net > 0).reduce((a, p) => a + p.net, 0)), o = r2(-P.filter(p => p.net < 0).reduce((a, p) => a + p.net, 0));
  const row = p => `<button class="lr" data-a="person:${h(p.who)}">${ic('user')}<span class="n">${h(p.who)}<small>${p.net > 0 ? 'আমি পাব' : p.net < 0 ? 'আমাকে দিতে হবে' : p.gift ? 'এমনি দিয়েছি ৳' + money(p.gift) : 'সব শোধ'}${p.due ? `, ${dName(p.due)}` : ''}</small></span><span class="a ${p.net > 0 ? 'in' : p.net < 0 ? 'out' : 'mut'}">${money(Math.abs(p.net))}</span></button>`;
  return cover('দেনা-পাওনা', '', 'কাকে দিলেন, কার থেকে নিলেন', 1) + `<section class="leaf f"><div class="lr">${ic('add')}<span class="n">মানুষের কাছে পাব</span><span class="a in">${money(g)}</span></div><div class="lr" style="border:0">${ic('minus')}<span class="n">মানুষকে দিতে হবে</span><span class="a out">${money(o)}</span></div></section><section class="sec" style="padding-top:0"><div class="row">${btn('add:give', 'টাকা দিলাম', 'bt')}${btn('add:take', 'টাকা নিলাম', 'bt l')}</div></section><section class="sec"><h2>নামের তালিকা</h2>${P.length ? `<div class="list">${P.map(row).join('')}</div>` : '<p class="empty">এখনো কারো নাম নেই। কাউকে টাকা দিলে বা নিলে এখানে তার খাতা খুলবে।</p>'}</section>`;
}

/* ---------- রিপোর্ট ---------- */
function reportV() {
  const m = C.month(S, V.ym), l = C.month(S, addM(V.ym, -1));
  const B = Object.entries({ ...m.by, _m: m.mealCost }).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]), mx = B.length ? B[0][1] : 1;
  const n = dim(V.ym), D = []; for (let i = 1; i <= n; i++) { const x = m.days[V.ym + '-' + String(i).padStart(2, '0')]; D.push(x ? r2(x.exp + x.meal) : 0); }
  const dm = Math.max(...D, 1), bw = 340 / n;
  const days = `<svg class="ct" viewBox="0 0 340 132" role="img" aria-label="দিনে দিনে খরচ"><line x1="0" x2="340" y1="112" y2="112" stroke="var(--rule)"/>${D.map((v, i) => `${v ? `<path d="M${(i * bw + 1).toFixed(1)} 112V${(112 - 96 * v / dm + 2).toFixed(1)}q0-2 2-2h${(bw - 6).toFixed(1)}q2 0 2 2V112z" fill="var(--bar)"/>` : ''}<rect data-a="tip:${i}" x="${i * bw}" y="0" width="${bw}" height="114" fill="transparent"/>`).join('')}${[1, 10, 20, n].map(i => `<text x="${(i - .5) * bw}" y="128" text-anchor="middle">${bn(i)}</text>`).join('')}</svg>`;
  const T = []; for (let i = 5; i >= 0; i--) T.push(C.month(S, addM(V.ym, -i)));
  const tm = Math.max(...T.map(x => Math.max(x.income, x.spent + x.lent + x.repaid)), 1);
  const trend = `<svg class="ct" viewBox="0 0 340 150" role="img" aria-label="ছয় মাসের আয় ও খরচ"><line x1="0" x2="340" y1="124" y2="124" stroke="var(--rule)"/>${T.map((x, i) => { const X = i * 57 + 9, b = (v, dx, c) => v > 0 ? `<rect x="${X + dx}" y="${124 - 108 * v / tm}" width="17" height="${108 * v / tm}" rx="3" fill="${c}"/>` : ''; return b(x.income, 0, 'var(--blue)') + b(r2(x.spent + x.lent + x.repaid), 19, 'var(--bar)') + `<rect data-a="tipm:${i}" x="${i * 57}" y="0" width="57" height="126" fill="transparent"/><text x="${X + 18}" y="142" text-anchor="middle">${['জানু','ফেব্রু','মার্চ','এপ্রি','মে','জুন','জুলা','আগ','সেপ্টে','অক্টো','নভে','ডিসে'][+x.ym.slice(5) - 1]}</text>`; }).join('')}</svg>`;
  const diff = r2(m.spent - l.spent);
  return cover('মাসের রিপোর্ট', '', '', 1) + `<section class="leaf f">${monBar()}${ledger(m, 1)}</section>` +
    `<section class="sec" style="padding-top:0"><div class="row">${btn('rep:full', ic('share') + 'পুরো হিসাব', 'bt')}${btn('rep:meals', ic('plate') + 'মিলের হিসাব', 'bt l')}</div></section>` +
    `<section class="sec"><h2>কোন খাতে কত</h2><p class="mut sm">মোট খরচ ৳${money(m.spent)}, এর মধ্যে খাবারে ৳${money(m.foodAll)}${l.spent && m.spent ? `। গত মাসের চেয়ে ৳${money(Math.abs(diff))} ${diff > 0 ? 'বেশি' : 'কম'}` : ''}।</p>${B.map(([id, v]) => { const b = S.budgets[id]; return `<button class="hb" data-a="${id === '_m' ? 'go:meal' : 'cat:' + id}"><div><span>${id === '_m' ? 'মেসের মিল' : h(C.cat(S, id).n)}${b ? ` <small class="${v > b ? 'out' : 'mut'}">বাজেট ${money(b)}</small>` : ''}</span><b>৳${money(v)}</b></div><u><i style="width:${(100 * v / mx).toFixed(1)}%"></i></u></button>`; }).join('') || '<p class="empty">এ মাসে কোনো খরচ লেখা নেই।</p>'}${btn('budgets', 'খাতের বাজেট ঠিক করুন', 'lk')}</section>` +
    `<section class="sec"><h2>দিনে দিনে খরচ</h2><p class="tip sm" id="tipd">${B.length ? `সবচেয়ে বেশি ${bn(D.indexOf(dm) + 1)} তারিখে, ৳${money(dm)}` : ''}</p>${days}</section>` +
    `<section class="sec"><h2>ছয় মাসের তুলনা</h2><div class="lg"><span><i style="background:var(--blue)"></i>আয়</span><span><i style="background:var(--bar)"></i>যা বেরিয়েছে</span></div><p class="tip sm" id="tipm">মাসে ট্যাপ করলে টাকা দেখাবে</p>${trend}</section>`;
}

/* ---------- পাসওয়ার্ড ---------- */
const VS = [['fb', 'Facebook', '#1F6FE5'], ['gm', 'Gmail', '#D0392B'], ['ig', 'Instagram', '#B5359C'], ['wa', 'WhatsApp', '#1E9E57'], ['tg', 'Telegram', '#2492C9'], ['tt', 'TikTok', '#2B2B33'], ['yt', 'YouTube', '#C4161C'], ['web', 'ওয়েবসাইট', '#5B61A8'], ['wifi', 'WiFi', '#B07A12'], ['oth', 'অন্যান্য', '#6A7390']];
const secs = () => VS.concat([...new Set(Vault.items.map(i => i.s))].filter(s => !VS.some(v => v[0] === s)).map(s => [s, s, '#7A5230']));
function keypad(title, sub) {
  const v = S.vault;
  return `<div class="sec c"><h2>${title}</h2><p class="mut">${sub}</p><div class="pin" aria-label="${bn(pin.length)} সংখ্যা দেওয়া হয়েছে">${[0, 1, 2, 3, 4, 5].map(i => `<i class="${i < pin.length ? 'y' : ''}"></i>`).join('')}</div><div class="kp">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => btn('k:' + k, bn(k))).join('')}${v && v.bio && !pinMode && HK ? btn('bio', ic('finger'), 'x', 'aria-label="আঙুলের ছাপ দিয়ে খুলুন"') : '<span></span>'}${btn('k:0', bn(0))}${btn('k:x', ic('bs'), 'x', 'aria-label="মুছুন"')}</div></div>`;
}
function vaultV() {
  const v = S.vault;
  if (!Vault.open) {
    if (!v || pinMode === 'new' || pinMode === 'new2') return cover('পাসওয়ার্ড', '', '', 1) + keypad(pinMode === 'new2' ? 'পিনটা আবার দিন' : 'ছয় সংখ্যার পিন বানান', pinMode === 'new2' ? 'দুবার একই হতে হবে' : 'এই পিন ছাড়া পাসওয়ার্ডের ঘর খুলবে না') + `<div class="sec"><p class="warn">পিনটা কাগজে লিখে নিরাপদ জায়গায় রাখুন। পাসওয়ার্ড শুধু এই ফোনে তালাবদ্ধ থাকে, তাই পিন ভুলে গেলে আর কেউ খুলে দিতে পারবে না।</p></div>`;
    return cover('পাসওয়ার্ড', '', '', 1) + keypad(busy ? 'খোলা হচ্ছে' : 'পিন দিন', v.msg || (v.bio && HK ? 'অথবা আঙুলের ছাপ বা ফোনের লক দিয়ে খুলুন' : 'তালা খুলতে ছয় সংখ্যা')) + `<div class="sec c">${btn('forgot', 'পিন ভুলে গেছি', 'lk')}</div>`;
  }
  if (pinMode) return cover('পিন বদলান', '', '', 1) + keypad(pinMode === 'chg2' ? 'নতুন পিন আবার দিন' : 'নতুন পিন দিন', 'ছয় সংখ্যা');
  const it = Vault.items, sec = V.sec && secs().find(s => s[0] === V.sec), q = C.N(V.vq || '').toLowerCase().trim();
  const weak = it.filter(i => i.p && Vault.strength(i.p) < 2).length, seen = {}, dup = it.filter(i => i.p && (seen[i.p] = (seen[i.p] || 0) + 1)).filter(i => seen[i.p] > 1).length;
  const right = ib('vmenu', 'gear', 'পিন ও তালার সেটিংস') + ib('vlock', 'lock', 'তালা দিন');
  if (sec || q) { const L = it.filter(i => q ? (i.n + ' ' + i.u + ' ' + (secs().find(s => s[0] === i.s) || [])[1]).toLowerCase().includes(q) : i.s === sec[0]);
    return cover(q ? 'খোঁজার ফল' : h(sec[1]), right, '', 1) + `<section class="sec">${btn('vsec:', 'সব সেকশন', 'lk')}${L.map(vItem).join('') || '<p class="empty">এখানে কোনো অ্যাকাউন্ট নেই।</p>'}${sec ? btn('vadd:' + h(sec[0]), ic('add') + h(sec[1]) + ' অ্যাকাউন্ট যোগ করুন', 'bt') : ''}</section>`; }
  return cover('পাসওয়ার্ড', right, `${bn(it.length)}টি অ্যাকাউন্ট তালাবদ্ধ আছে`, 1) + `<section class="sec"><div class="qk"><input id="vq" placeholder="অ্যাকাউন্ট খুঁজুন" aria-label="অ্যাকাউন্ট খুঁজুন" autocomplete="off" enterkeyhint="search"><button class="ib go" data-a="vfind" aria-label="খুঁজুন">${ic('find')}</button></div>${weak || dup ? `<p class="warn">${[weak ? `${bn(weak)}টি পাসওয়ার্ড দুর্বল` : '', dup ? `${bn(dup)}টি একই পাসওয়ার্ড একাধিক জায়গায়` : ''].filter(Boolean).join('। ')}। বদলে নিলে নিরাপদ থাকবেন।</p>` : ''}<div class="vs">${secs().map(s => { const n = it.filter(i => i.s === s[0]).length; return `<div class="vb" style="--c:${s[2]}"><button data-a="vsec:${h(s[0])}">${h(s[1])}<small>${n ? bn(n) + 'টি' : 'খালি'}</small></button><button class="p" data-a="vadd:${h(s[0])}" aria-label="${h(s[1])} পাসওয়ার্ড যোগ করুন">${ic('add')}</button></div>`; }).join('')}</div></section>`;
}
const vItem = i => `<div class="vi"><div class="t"><b>${h(i.n || i.u || 'নামহীন')}</b>${ib('vedit:' + i.id, 'pen', 'বদলান')}</div>${i.u ? `<div class="vl"><span>${h(i.u)}</span>${ib('vcu:' + i.id, 'copy', 'ইউজার আইডি কপি')}</div>` : ''}${i.p ? `<div class="vl"><span class="pw">${shown[i.id] ? h(i.p) : '••••••••••'}</span>${ib('vshow:' + i.id, 'eye', 'পাসওয়ার্ড দেখুন')}${ib('vcp:' + i.id, 'copy', 'পাসওয়ার্ড কপি')}</div>` : ''}${i.o ? `<p class="mut sm" style="white-space:pre-wrap">${shown[i.id] ? h(i.o) : 'নোট আছে, দেখতে চোখে চাপুন'}</p>${!i.p ? btn('vshow:' + i.id, 'নোট দেখুন', 'lk') : ''}` : ''}</div>`;

/* ---------- মুন্সি ---------- */
function munshiV() {
  const c = S.chat;
  return cover('মুন্সি', c.length ? ib('clrchat', 'del', 'কথা মুছুন') : '', S.set.ai ? 'AI যুক্ত আছে' : 'ইন্টারনেট ছাড়াই উত্তর দেয়', 1) + `<section class="sec" style="padding-bottom:20px"><div class="msg a">হিসাব নিয়ে যা জানতে চান লিখুন। খরচ লিখলে খাতায় তুলে দেব।</div>${c.map(m => `<div class="msg ${m.r}">${h(m.x)}</div>`).join('')}${busy ? '<div class="msg a">ভাবছি…</div>' : ''}<div class="chips" style="margin-top:14px">${['এ মাসে কোথায় বেশি খরচ?', 'কয়টা মিল খেলাম?', 'কার কাছে কত পাব?', 'টাকা বাঁচানোর পরামর্শ দাও'].map(q => btn('say:' + q, q)).join('')}</div></section><div class="bar">${quick('প্রশ্ন বা খরচ লিখুন', 'mq')}</div>`;
}
async function say(q) {
  q = q.trim(); if (!q || busy) return; const put = (r, x) => { S.chat.push({ r, x }); S.chat = S.chat.slice(-60); };
  put('u', q);
  const a = C.ask(q, S, today()); if (a) { put('a', a); save(); return chatR(); }
  const p = C.parse(q, S, today(), new Date().getHours());
  if (p.tx.length || p.meal) { put('a', 'এগুলো বুঝেছি। মিলিয়ে দেখে খাতায় তুলুন।'); save(); chatR(); return confirmS(p); }
  if (!S.set.ai) { put('a', 'এটা বুঝতে পারিনি। খরচ, মিল, দেনা-পাওনা বা হাতে কত আছে, এসব জিজ্ঞাসা করতে পারেন।'); save(); return chatR(); }
  busy = true; chatR();
  try {
    const m = C.month(S, today().slice(0, 7)), by = {}; for (const k in m.by) by[C.cat(S, k).n] = m.by[k];
    const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 30000);
    const r = await fetch(S.set.ai, { method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + S.set.aiKey }, body: JSON.stringify({ q: q.slice(0, 600), data: { today: today(), income: m.income, salary: m.salary, left: m.left, meals: m.meals, mealRate: S.set.rate, mealCost: m.mealCost, messDue: m.messDue, givenToPeople: m.toPeople, expenses: by } }) });
    clearTimeout(to); const j = await r.json(); if (!r.ok) throw new Error(r.status === 401 ? 'key' : r.status === 429 ? 'limit' : 'x');
    put('a', String(j.reply || '').slice(0, 3000) || 'উত্তর আসেনি, আবার জিজ্ঞাসা করুন।');
  } catch (e) { put('a', e.message === 'key' ? 'AI-এর চাবি মিলছে না। সেটিংসে গিয়ে চাবিটা দেখুন।' : e.message === 'limit' ? 'আজকের ফ্রি AI শেষ। কাল আবার চালু হবে; বাকি সব কাজ আগের মতোই চলবে।' : 'AI-এর সাথে যোগাযোগ হয়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।'); }
  busy = false; save(); chatR();
}
function chatR() { if (V.tab !== 'munshi') return; render(); scrollTo(0, document.body.scrollHeight); }

/* ---------- সেটিংস ---------- */
const opt = (a, i, n, s, v, sw) => `<button class="lr" data-a="${a}" ${sw !== undefined ? `role="switch" aria-checked="${!!sw}"` : ''}>${ic(i)}<span class="n">${n}${s ? `<small>${s}</small>` : ''}</span><span class="a">${sw !== undefined ? '<i class="sw" style="display:block"></i>' : v || ''}</span></button>`;
function moreV() {
  const s = S.set, th = { auto: 'ফোনের মতো', light: 'দিন', dark: 'রাত' }, u = upNew();
  return cover('সেটিংস', '', '', 1) + `<section class="sec"><h2>হিসাব</h2><div class="list">${opt('prof', 'user', 'নাম ও সাধারণ বেতন', h(s.name) || 'নাম দেওয়া হয়নি', '৳' + money(s.salary))}${opt('rate', 'plate', 'প্রতি মিলের রেট', '', '৳' + money(s.rate))}${opt('budgets', 'chart', 'খাতের বাজেট', '', Object.values(S.budgets).filter(Boolean).length ? bn(Object.values(S.budgets).filter(Boolean).length) + 'টি' : 'নেই')}${opt('bills', 'cal', 'মাসিক বিল', 'ভাড়া, ওয়াইফাই, কিস্তি', S.bills.length ? bn(S.bills.length) + 'টি' : 'নেই')}</div></section>
  <section class="sec"><h2>অ্যাপ</h2><div class="list">${opt('theme', 'eye', 'রং', '', th[s.theme])}${HK ? opt('rem', 'bell', 'রোজ রাতে মনে করাবে', 'মিল ও খরচ লেখার জন্য, ' + bn(s.remT.replace(/^0/, '')) + ' মিনিটে', '', s.rem) + (s.rem ? opt('remt', 'cal', 'মনে করানোর সময়', '', bn(s.remT)) : '') : ''}${opt('go:update', 'up', 'আপডেট ও ভার্সন', u ? 'নতুন ভার্সন আছে' : '', bn(VER.name))}${opt('ai', 'bot', 'মুন্সির AI', s.ai ? 'যুক্ত আছে' : 'এখনো যুক্ত হয়নি')}</div></section>
  <section class="sec"><h2>নিরাপত্তা</h2><div class="list">${opt('backup', 'file', 'ব্যাকআপ রাখুন', S.lastBackup ? 'শেষ ব্যাকআপ ' + dName(S.lastBackup) : 'এখনো রাখা হয়নি')}${opt('restore', 'share', 'ব্যাকআপ থেকে ফেরত আনুন')}${opt('wipe', 'del', 'সব হিসাব মুছুন')}</div><p class="mut sm" style="padding-top:12px">সব তথ্য শুধু এই ফোনে থাকে, কোনো সার্ভারে যায় না। AI যুক্ত করলে শুধু আপনার প্রশ্ন আর মাসের মোট হিসাব যায়; মানুষের খাতা বা পাসওয়ার্ড কখনো যায় না।</p></section>`;
}
function updV() {
  const u = upNew();
  return cover('আপডেট ও ভার্সন', '', `এখন চলছে ভার্সন ${bn(VER.name)}`, 1) + `<section class="sec">${u ? `<div class="ver"><h3>ভার্সন ${bn(h(u.version))} এসেছে</h3><ul>${(u.notes || []).slice(0, 20).map(n => `<li>${h(n)}</li>`).join('')}</ul>${btn('getup', ic('up') + 'ডাউনলোড করে আপডেট দিন', 'bt')}<p class="mut sm" style="margin-top:8px">ডাউনলোড শেষে ফাইলটা খুলে "Update" চাপুন। পুরোনো হিসাব থেকে যাবে।</p></div>` : `<p>${S.set.upd ? 'নতুন কিছু এলে হোমে খবর দেখাবে।' : 'আপডেটের ঠিকানা এখনো দেওয়া হয়নি। GitHub রিপোজিটরি তৈরি হলে নিচে বসান।'}</p>`}<div class="row">${btn('chk', 'এখন দেখুন', 'bt l', S.set.upd ? '' : 'disabled')}${btn('updsrc', S.set.upd ? 'ঠিকানা বদলান' : 'ঠিকানা দিন', 'bt l')}</div></section><section class="sec"><h2 style="margin-bottom:12px">কোন ভার্সনে কী বদলেছে</h2>${LOG.map(l => `<div class="ver"><h3>ভার্সন ${bn(l.v)}</h3><p class="mut sm">${l.d}</p><ul>${l.n.map(n => `<li>${n}</li>`).join('')}</ul></div>`).join('')}</section>`;
}
const repoOk = s => /^[\w.-]+\/[\w.-]+$/.test(s);
async function check(loud) {
  const r = S.set.upd; if (!repoOk(r)) return;
  try {
    const q = await fetch(`https://raw.githubusercontent.com/${r}/main/version.json?t=${Date.now()}`, { cache: 'no-store' }); if (!q.ok) throw 0; const j = await q.json();
    if (!(Number.isInteger(j.code) && typeof j.version === 'string' && [`https://github.com/${r}/raw/main/apk/`, `https://github.com/${r}/releases/download/`].some(x => String(j.apk).startsWith(x)))) throw 0;
    S.latest = { code: j.code, version: j.version.slice(0, 12), apk: j.apk, notes: (Array.isArray(j.notes) ? j.notes : []).map(n => String(n).slice(0, 300)) }; save();
    if (loud) toast(upNew() ? 'নতুন ভার্সন পাওয়া গেছে' : 'আপনার অ্যাপ সবচেয়ে নতুন'); if (!sh && (V.tab === 'home' || V.tab === 'update')) render();
  } catch (e) { if (loud) toast('আপডেটের খবর আনা যায়নি। ইন্টারনেট আর ঠিকানা দেখুন'); }
}

/* ---------- শিট ---------- */
function openS(o) { sh = o; drawS(); const f = $('#sheet [autofocus]'); if (f) setTimeout(() => f.focus(), 60); }
function closeS() { sh = null; $('#sheet').innerHTML = ''; }
function drawS() { const o = $('#sheet .sh'), y = o ? o.scrollTop : 0; $('#sheet').innerHTML = `<div class="sh" role="dialog" aria-modal="true" aria-label="${h(sh.title)}" ${o ? 'style="animation:none"' : ''}><div class="hd"><h2>${h(sh.title)}</h2>${ib('close', 'x', 'বন্ধ করুন')}</div>${sh.body()}</div>`; if (o) $('#sheet .sh').scrollTop = y; }
const fld = (k, l, o) => { o = o || {}; const v = sh.f[k] == null ? '' : sh.f[k]; return `<label class="f">${l}${o.area ? `<textarea data-f="${k}" rows="3" placeholder="${o.ph || ''}">${h(v)}</textarea>` : `<input data-f="${k}" type="${o.type || 'text'}" value="${h(v)}" placeholder="${o.ph || ''}" ${o.num ? 'inputmode="decimal"' : ''} ${o.x || ''} autocomplete="off">`}</label>`; };
const amount = af => `<div class="amt">৳<input data-f="a" inputmode="decimal" aria-label="কত টাকা" placeholder="০" value="${h(sh.f.a || '')}" ${af ? 'autofocus' : ''} autocomplete="off"></div>`;
const MODES = { exp: 'খরচ', people: 'মানুষ', inc: 'আয়', mess: 'মেসে জমা' };
function addS(mode, pre, edit) {
  const f = { mode, t: mode === 'people' ? 'give' : mode, a: '', cat: mode === 'inc' ? 'salary' : 'self', who: '', note: '', d: today(), due: '', ...pre };
  if (mode === 'inc' && !pre && !C.month(S, today().slice(0, 7)).salary) f.a = bn(S.set.salary); else if (mode === 'inc' && !pre) f.cat = 'extra';
  openS({ title: edit ? 'লেনদেন বদলান' : 'নতুন লেনদেন', f, edit, body() {
    const f = this.f, ps = C.people(S).map(p => p.who).slice(0, 8);
    let b = `<div class="tabs">${Object.keys(MODES).map(k => btn('md:' + k, MODES[k], f.mode === k ? 'on' : '')).join('')}</div>${amount(!edit)}`;
    if (f.mode === 'exp') b += `<div class="chips">${C.cats(S).filter(c => c.id !== 'people').map(c => btn('fs:cat:' + c.id, ic(c.i || 'dots') + h(c.n), f.cat === c.id ? 'on' : '')).join('')}${btn('newcat', ic('add') + 'নতুন খাত')}</div>`;
    if (f.mode === 'inc') b += `<div class="chips">${btn('fs:cat:salary', 'বেতন', f.cat === 'salary' ? 'on' : '')}${btn('fs:cat:extra', 'অন্য আয়', f.cat !== 'salary' ? 'on' : '')}</div>`;
    if (f.mode === 'people') b += `<div class="chips">${[['give', 'ধার দিলাম'], ['gift', 'এমনি দিলাম'], ['back', 'ফেরত পেলাম'], ['take', 'ধার নিলাম'], ['repay', 'শোধ দিলাম']].map(x => btn('fs:t:' + x[0], x[1], f.t === x[0] ? 'on' : '')).join('')}</div>${fld('who', 'কার নাম', { ph: 'যেমন: রহিম' })}${ps.length ? `<div class="chips">${ps.map(p => btn('fs:who:' + h(p), h(p), f.who === p ? 'on' : '')).join('')}</div>` : ''}${f.t === 'give' || f.t === 'take' ? fld('due', f.t === 'give' ? 'কবে ফেরত পাবেন (ইচ্ছা হলে)' : 'কবে ফেরত দেবেন (ইচ্ছা হলে)', { type: 'date' }) : ''}`;
    if (f.mode === 'mess') b += '<p class="mut sm" style="margin-top:8px">এই টাকা মেসের বাকি থেকে কাটা যাবে। মিলের খরচ মিল গুনেই ধরা হয়, তাই দুবার কাটবে না।</p>';
    return b + `<div class="row">${fld('d', 'তারিখ', { type: 'date', x: `max="${today()}"` })}${fld('note', 'নোট', { ph: 'কী জন্য' })}</div>${btn('savetx', edit ? 'বদল জমা করুন' : 'খাতায় তুলুন', 'bt')}${edit ? btn('deltx:' + edit, 'লেনদেনটা মুছুন', 'bt d') : ''}`;
  } });
}
function saveTx() {
  const f = sh.f, a = num(f.a); if (!(a > 0)) return toast('কত টাকা, সেটা লিখুন'); if (a > 1e9) return toast('টাকার অঙ্কটা অনেক বড়, আবার দেখুন');
  if (!/^\d{4}-\d\d-\d\d$/.test(f.d) || f.d > today()) return toast('তারিখটা ঠিক করুন');
  const who = C.N(f.who).trim(); if (f.mode === 'people' && !who) return toast('কার সাথে লেনদেন, নাম লিখুন');
  const old = sh.edit && S.tx.find(t => t.id === sh.edit), t = { id: old ? old.id : uid(), ts: old ? old.ts : Date.now(), d: f.d, a, note: C.N(f.note).trim() };
  if (old && old.bill) t.bill = old.bill;
  if (f.mode === 'exp') { t.t = 'exp'; t.cat = f.cat; } else if (f.mode === 'inc') { t.t = 'inc'; t.cat = f.cat === 'salary' ? 'salary' : 'extra'; } else if (f.mode === 'mess') t.t = 'mess';
  else { t.who = who; if (f.t === 'gift') { t.t = 'exp'; t.cat = 'people'; } else { t.t = f.t; if (f.due && (f.t === 'give' || f.t === 'take')) t.due = f.due; } }
  if (old) S.tx[S.tx.indexOf(old)] = t; else S.tx.push(t); if (save()) toast(old ? 'বদল জমা হয়েছে' : 'খাতায় উঠেছে'); closeS(); render();
}
function editTx(id) {
  const t = S.tx.find(t => t.id === id); if (!t) return; const gift = t.t === 'exp' && t.cat === 'people', ppl = gift || ['give', 'back', 'take', 'repay'].includes(t.t);
  addS(ppl ? 'people' : t.t, { ...t, t: gift ? 'gift' : t.t, a: bn(t.a), who: t.who || '', due: t.due || '', cat: t.cat || 'self' }, id);
}
function dayS(d) {
  const q = S.meals[d] || {}; openS({ title: dName(d) + ', মিল', f: { s: +q.s || 0, d: +q.d || 0, r: +q.r || 0, rate: bn(q.rate || S.set.rate) }, day: d, body() { const f = this.f, n = f.s + f.d + f.r;
    return [['s', 'সকাল'], ['d', 'দুপুর'], ['r', 'রাত']].map(x => `<div class="st">${x[1]}<div>${btn('stp:' + x[0] + ':-0.5', ic('minus'), '', `aria-label="${x[1]} কমান"`)}<output>${cnt(f[x[0]])}</output>${btn('stp:' + x[0] + ':0.5', ic('add'), '', `aria-label="${x[1]} বাড়ান"`)}</div></div>`).join('') + `<div class="chips">${btn('stq:0,1,1', 'দুপুর ও রাত')}${btn('stq:1,1,1', 'তিন বেলা')}${btn('stq:0,0,0', 'খাইনি')}</div>${fld('rate', 'এই দিনের রেট', { num: 1 })}<p style="margin-top:12px">মোট ${cnt(n)} মিল, <b>৳${money(n * (num(f.rate) || 0))}</b></p>${btn('saveday', 'মিল জমা করুন', 'bt')}`; } });
}
function setMeal(d, o) { const q = { ...(S.meals[d] || { rate: S.set.rate }), ...o }; if (C.mealN(q)) S.meals[d] = q; else delete S.meals[d]; }
function personS(w) {
  const p = C.people(S).find(p => p.who === w); if (!p) return closeS();
  openS({ title: p.who, f: {}, person: w, body: () => `<p>${p.net > 0 ? 'আমি পাব' : p.net < 0 ? 'আমাকে দিতে হবে' : 'কোনো বাকি নেই'}</p>${p.net ? `<div class="amt ${p.net > 0 ? 'in' : 'out'}" style="width:max-content">৳${money(Math.abs(p.net))}</div>` : ''}<div class="row">${p.net > 0 ? btn('pt:back', 'ফেরত পেলাম', 'bt') : p.net < 0 ? btn('pt:repay', 'শোধ দিলাম', 'bt') : ''}${btn('pt:give', 'আবার দিলাম', 'bt l')}${p.net <= 0 ? btn('pt:take', 'নিলাম', 'bt l') : ''}</div>${p.net > 0 ? btn('remind', ic('share') + 'মনে করানোর মেসেজ পাঠান', 'bt l') : ''}<h2 style="font-size:18px;margin-top:20px">লেনদেন</h2><div class="list">${p.list.map(t => txRow({ ...t, who: '', note: dName(t.d) + (t.note ? ', ' + t.note : '') })).join('')}</div>` });
}
function confirmS(p) {
  openS({ title: 'ঠিক আছে তো?', f: {}, p, body: () => {
    const m = p.meal; return `<p class="mut">ভুল থাকলে লাইনে ট্যাপ করে বাদ দিন।</p><div class="list">${m ? `<button class="lr" data-a="cx:m">${ic('plate')}<span class="n">মিল: ${[['s', 'সকাল'], ['d', 'দুপুর'], ['r', 'রাত']].filter(x => m[x[0]]).map(x => x[1] + ' ' + cnt(m[x[0]])).join(', ')}<small>${dName(m.date)}</small></span><span class="a">${ic('x')}</span></button>` : ''}${p.tx.map((t, i) => `<button class="lr" data-a="cx:${i}">${ic(t.t === 'exp' ? C.cat(S, t.cat).i || 'dots' : 'cash')}<span class="n">${h(R.label(S, t))}${t.who ? ': ' + h(t.who) : ''}<small>${h([dName(t.d), t.note].filter(Boolean).join(', '))}</small></span><span class="a ${['inc', 'back', 'take'].includes(t.t) ? 'in' : 'out'}">৳${money(t.a)}</span><span style="padding-left:10px">${ic('x')}</span></button>${t.t === 'give' || t.gift ? `<div class="chips" style="margin:8px 0">${btn('cg:' + i + ':0', 'ধার, ফেরত পাব', t.t === 'give' ? 'on' : '')}${btn('cg:' + i + ':1', 'এমনি দিলাম', t.gift ? 'on' : '')}</div>` : t.t === 'exp' ? `<div class="chips" style="margin:8px 0">${C.cats(S).filter(c => c.id !== 'people' && (c.id === t.cat || t.pick)).map(c => btn('cc:' + i + ':' + c.id, h(c.n), c.id === t.cat ? 'on' : '')).join('')}</div>` : ''}`).join('')}</div>${btn('cok', 'খাতায় তুলুন', 'bt')}`; } });
}
function quickAdd(id) {
  const e = $('#' + id), q = e ? e.value.trim() : ''; if (!q) return toast('আগে কিছু লিখুন, যেমন: চা ২০'); if (id === 'mq') return say(q);
  const p = C.parse(q, S, today(), new Date().getHours()); if (p.tx.length || p.meal) { e.blur(); return confirmS(p); }
  go('munshi'); say(q);
}
const setS = (title, f, body, ok) => openS({ title, f, body, ok });
function rateS() { setS('প্রতি মিলের রেট', { r: bn(S.set.rate), all: false }, function () { return fld('r', 'এক মিল কত টাকা', { num: 1, x: 'autofocus' }) + `<div class="chips">${btn('fs:all:0', 'আজ থেকে', !this.f.all ? 'on' : '')}${btn('fs:all:1', 'এ মাসের শুরু থেকে', this.f.all ? 'on' : '')}</div>` + btn('ok', 'রেট জমা করুন', 'bt'); }, f => { const r = num(f.r); if (!(r > 0)) return toast('রেট কত টাকা, লিখুন'); S.set.rate = r; const fr = f.all ? today().slice(0, 7) + '-01' : today(); for (const d in S.meals) if (d >= fr) S.meals[d].rate = r; return 1; }); }
const REPN = { meals: 'মিলের হিসাব', full: 'মাসের হিসাব' };
async function repS(k) {
  toast('হিসাব তৈরি হচ্ছে'); const cs = await R[k](S, V.ym); rep = { k, cs, ym: V.ym }; $('#toast').classList.remove('on');
  openS({ title: REPN[k] + ', ' + mName(V.ym), f: {}, body: () => `<div class="row">${btn('rs:pdf', ic('share') + 'PDF পাঠান', 'bt')}${btn('rs:img', ic('share') + 'ছবি পাঠান', 'bt')}</div><div class="row">${btn('rd:pdf', 'PDF ফোনে রাখুন', 'bt l')}${btn('rd:img', 'ছবি ফোনে রাখুন', 'bt l')}</div>${cs.slice(0, 6).map(c => `<img class="pv" alt="হিসাবের পাতা" src="${c.toDataURL('image/jpeg', .8)}">`).join('')}` });
}
async function out(kind, share) {
  const pdf = kind === 'pdf', b = pdf ? R.pdf(rep.cs) : R.image(rep.cs), name = `halkhata-${rep.k === 'meals' ? 'meal' : 'month'}-${rep.ym}.${pdf ? 'pdf' : 'jpg'}`, mime = pdf ? 'application/pdf' : 'image/jpeg';
  await fileOut(name, mime, b, share, `${REPN[rep.k]}, ${mName(rep.ym)}`);
}
async function fileOut(name, mime, b, share, text) {
  if (HK) { if (share) { if (!HK.share(name, mime, b, text)) toast('শেয়ার করা যায়নি'); return true; } const ok = HK.save(name, mime, b); toast(ok ? 'Downloads ফোল্ডারে রাখা হয়েছে' : 'ফোনে রাখা যায়নি, শেয়ার করে রাখুন'); return ok; }
  const f = new File([Vault.un(b)], name, { type: mime }); if (share && navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], text }); } catch (e) {} return true; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); return true;
}
/* ---------- পাসওয়ার্ড কাজ ---------- */
async function vsave() { S.vault.box = await Vault.box(); return save(); }
function vaultS(id, sec) {
  const i = id && Vault.items.find(x => x.id === id), cust = i && !VS.some(v => v[0] === i.s) || sec && !VS.some(v => v[0] === sec);
  openS({ title: i ? 'অ্যাকাউন্ট বদলান' : 'নতুন পাসওয়ার্ড', f: { s: sec || (i && i.s) || 'oth', n: '', u: '', p: '', o: '', ...i }, vid: id, see: !i, body() { const f = this.f, st = Vault.strength(f.p);
    return `<div class="chips">${secs().map(s => btn('fs:s:' + h(s[0]), h(s[1]), f.s === s[0] ? 'on' : '')).join('')}${btn('newsec', ic('add') + 'নতুন সেকশন')}</div>${fld('n', 'অ্যাকাউন্টের নাম', { ph: 'যেমন: আমার মেইন আইডি' })}${fld('u', 'ইমেইল, নম্বর বা ইউজার আইডি', { x: 'autocapitalize="off" spellcheck="false"' })}${fld('p', 'পাসওয়ার্ড', { type: this.see ? 'text' : 'password', x: 'autocapitalize="off" spellcheck="false"' })}<div class="meter" id="mt"><i style="width:${st * 25}%;background:${st < 2 ? 'var(--bar)' : st < 3 ? 'var(--turm)' : 'var(--green)'}"></i></div><div class="row">${btn('vsee', this.see ? 'লুকান' : 'দেখুন', 'lk')}${btn('vgen', 'শক্ত পাসওয়ার্ড বানান', 'lk', 'style="text-align:right"')}</div>${fld('o', 'নোট', { area: 1, ph: 'রিকভারি নম্বর, ব্যাকআপ কোড' })}${btn('vsave', 'তালাবদ্ধ করে রাখুন', 'bt')}${i ? btn('vdel', 'অ্যাকাউন্টটা মুছুন', 'bt d') : ''}`; } });
}
async function pinKey(k) {
  if (busy) return; const v = S.vault; if (v && !Vault.open && !pinMode && v.until > Date.now()) { v.msg = `${bn(Math.ceil((v.until - Date.now()) / 1000))} সেকেন্ড পরে চেষ্টা করুন`; pin = ''; return render(); }
  if (k === 'x') pin = pin.slice(0, -1); else if (pin.length < 6) pin += k; render(); if (pin.length < 6) return;
  const p = pin; pin = '';
  if (!v || pinMode) {
    const second = pinMode === 'new2' || pinMode === 'chg2';
    if (!second) { if (/^(\d)\1+$/.test(p) || '01234567890'.includes(p) || '09876543210'.includes(p)) { toast('এই পিন সহজে ধরা যায়, অন্য একটা দিন'); return render(); } pinFirst = p; pinMode = pinMode === 'chg' ? 'chg2' : 'new2'; return render(); }
    if (p !== pinFirst) { pinMode = pinMode === 'chg2' ? 'chg' : 'new'; pinFirst = ''; toast('দুবার এক হয়নি, আবার দিন'); return render(); }
    busy = true; const chg = pinMode === 'chg2';
    if (chg) S.vault.pin = await Vault.wrapPin(p); else S.vault = await Vault.create(p, pendingItems || []);
    pendingItems = null; S.vault.fail = 0; S.vault.until = 0; S.vault.msg = ''; busy = false; pinMode = null; pinFirst = ''; save(); render(); toast(chg ? 'পিন বদলেছে' : 'পাসওয়ার্ডের ঘর তৈরি');
    if (HK && HK.bioAvailable() && !S.vault.bio) bioAsk(); return;
  }
  busy = true; render();
  try { await Vault.unlock(v, p); v.fail = 0; v.until = 0; v.msg = ''; }
  catch (e) { if (e.message === 'device') v.msg = 'এই ফোনের চাবি পাওয়া যাচ্ছে না। ব্যাকআপ থেকে ফেরত আনুন'; else { v.fail = (v.fail || 0) + 1; v.msg = 'পিন মেলেনি'; if (v.fail >= 5) { const s = Math.min(3600, 30 * Math.pow(2, v.fail - 5)); v.until = Date.now() + s * 1000; v.msg = `অনেকবার ভুল হয়েছে। ${bn(s)} সেকেন্ড পরে চেষ্টা করুন`; } } }
  busy = false; save(); if (V.tab !== 'vault') { Vault.lock(); return; } render(); idle();
}
let pendingItems = null, idT, bioWhy = '';
function idle() { clearTimeout(idT); if (Vault.open) idT = setTimeout(() => { if (Vault.open) { if (sh) closeS(); Vault.lock(); shown = {}; pinMode = null; render(); } }, 120000); }
function bioAsk() { openS({ title: 'আঙুলের ছাপ দিয়েও খুলবেন?', f: {}, body: () => `<p>পিন ছাড়াও ফোনের আঙুলের ছাপ বা স্ক্রিন লক দিয়ে পাসওয়ার্ডের ঘর খোলা যাবে। পিন ভুলে গেলে এটা দিয়েই নতুন পিন বানাতে পারবেন।</p>${btn('bioon', ic('finger') + 'চালু করুন', 'bt')}${btn('close', 'এখন না', 'bt l')}` }); }
async function doBackup() {
  const f = sh.f; if ((f.p || '').length < 8) return toast('পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের দিন'); if (f.p !== f.p2) return toast('দুই ঘরের পাসওয়ার্ড এক হয়নি');
  toast('ব্যাকআপ তৈরি হচ্ছে'); const d = JSON.parse(JSON.stringify(S)); delete d.vault; d.set.aiKey = ''; d.chat = []; if (Vault.open) d.vaultItems = Vault.items;
  const b = Vault.b64(new TextEncoder().encode(await Vault.backup(d, f.p))), share = sh.how === 'share';
  if (await fileOut(`halkhata-backup-${today()}.hkb`, 'application/octet-stream', b, share, 'হালখাতার ব্যাকআপ')) { S.lastBackup = today(); save(); closeS(); render(); }
}
function backupS() { openS({ title: 'ব্যাকআপ রাখুন', f: { p: '', p2: '' }, body: () => `<p>পুরো হিসাব একটা তালাবদ্ধ ফাইলে যাবে। ফাইলটা Google Drive-এ বা নিজের ইমেইলে রাখুন।</p>${S.vault ? `<p class="warn">${Vault.open ? 'পাসওয়ার্ডের ঘরও এই ব্যাকআপে থাকবে।' : 'পাসওয়ার্ডের ঘর এখন তালাবদ্ধ, তাই এই ব্যাকআপে থাকবে না। রাখতে চাইলে আগে ঘরটা খুলে সেখানকার সেটিংস থেকে ব্যাকআপ নিন।'}</p>` : ''}${fld('p', 'ব্যাকআপের পাসওয়ার্ড', { type: 'password' })}${fld('p2', 'আবার লিখুন', { type: 'password' })}<p class="mut sm" style="margin-top:8px">এটা মনে রাখুন। এটা ছাড়া ব্যাকআপ খুলবে না।</p><div class="row">${btn('bk:share', ic('share') + 'পাঠান', 'bt')}${btn('bk:save', 'ফোনে রাখুন', 'bt l')}</div>` }); }
$('#file').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return; if (f.size > 3e7) return toast('ফাইলটা হালখাতার ব্যাকআপ নয়'); const txt = await f.text();
  setS('ব্যাকআপ ফেরত আনুন', { p: '' }, () => `<p>ব্যাকআপ বানানোর সময় যে পাসওয়ার্ড দিয়েছিলেন সেটা লিখুন।</p>${fld('p', 'ব্যাকআপের পাসওয়ার্ড', { type: 'password' })}<p class="warn">এই ফোনের এখনকার হিসাব সরে গিয়ে ব্যাকআপের হিসাব বসবে।</p>${btn('ok', 'ফেরত আনুন', 'bt')}`, async q => {
    let d; try { d = await Vault.restore(txt, q.p); } catch (x) { toast(x.message === 'pass' ? 'পাসওয়ার্ড মেলেনি' : 'ফাইলটা হালখাতার ব্যাকআপ নয়'); return 0; }
    const b = C.blank(), keep = S.vault, it = d.vaultItems; delete d.vaultItems; delete d.vault; S = { ...b, ...d, set: { ...b.set, ...d.set, ai: S.set.ai, aiKey: S.set.aiKey, rem: S.set.rem, remT: S.set.remT }, latest: S.latest, seen: VER.code };
    S.vault = keep; if (Array.isArray(it)) { Vault.lock(); pendingItems = it; pinMode = 'new'; S.vault = keep; V.stack = []; V.tab = 'vault'; if (HK) HK.secure(true); setTimeout(() => toast('হিসাব ফিরেছে। পাসওয়ার্ডের জন্য এখন নতুন পিন দিন'), 100); } else setTimeout(() => toast('হিসাব ফিরে এসেছে'), 100); theme(); return 1; });
};
function sure(title, text, yes, fn) { openS({ title, f: {}, body: () => `<p>${text}</p>${btn('yes', yes, 'bt')}${btn('close', 'থাক', 'bt l')}`, yes: fn }); }
function copy(t, sec) { if (HK) HK.copy(t, !!sec); else if (navigator.clipboard) navigator.clipboard.writeText(t); toast(sec ? 'কপি হয়েছে, ৪৫ সেকেন্ড পর মুছে যাবে' : 'কপি হয়েছে'); if (sec && !HK) setTimeout(() => navigator.clipboard.writeText('').catch(() => {}), 45000); }

/* ---------- সব বোতাম ---------- */
const A = {
  go: x => { closeS(); if (x === 'list') { V.f = ''; V.q = ''; } go(x); }, back, close: closeS, undo: () => { if (undoFn) { undoFn(); undoFn = null; save(); render(); $('#toast').classList.remove('on'); } },
  ym: n => { const y = addM(V.ym, +n); if (y <= today().slice(0, 7)) { V.ym = y; render(); } },
  add: k => k === 'give' ? addS('people', { t: 'give' }) : k === 'take' ? addS('people', { t: 'take' }) : addS(k),
  plate: k => { const t = today(), v = +((S.meals[t] || {})[k]) || 0; setMeal(t, { [k]: v < 1 ? 1 : v < 2 ? 2 : 0 }); save(); render(); },
  quick: quickAdd, voice: id => HK.voice(id), say, edit: editTx, person: personS, day: dayS, rate: rateS, savetx: saveTx,
  line: k => { if (k === 'meal') return go('meal'); if (k === 'salary') { const t = C.month(S, V.tab === 'home' ? today().slice(0, 7) : V.ym).list.find(t => t.t === 'inc' && t.cat === 'salary'); return t ? editTx(t.id) : addS('inc'); } V.f = k === 'inc' || k === 'back' || k === 'take' ? 'in' : k; V.q = ''; go('list'); },
  cat: c => { V.f = c; V.q = ''; go('list'); }, flt: c => { V.f = c; render(); },
  md: m => { const f = sh.f; f.mode = m; if (m === 'people') f.t = 'give'; if (m === 'inc' && f.cat !== 'salary') f.cat = 'extra'; if (m === 'exp' && (f.cat === 'salary' || f.cat === 'extra')) f.cat = 'self'; drawS(); },
  fs: x => { const i = x.indexOf(':'), k = x.slice(0, i), v = x.slice(i + 1); sh.f[k] = k === 'all' ? v === '1' : v; drawS(); },
  deltx: id => { const t = S.tx.find(t => t.id === id); S.tx = S.tx.filter(t => t.id !== id); save(); closeS(); render(); toast('মুছে গেছে', () => S.tx.push(t)); },
  newcat: () => { const f = sh.f, e = sh.edit; setS('নতুন খাত', { n: '' }, () => fld('n', 'খাতের নাম', { ph: 'যেমন: পোষা প্রাণী', x: 'autofocus' }) + btn('ok', 'খাত যোগ করুন', 'bt'), q => { const n = C.N(q.n).trim().slice(0, 30); if (!n) return toast('খাতের নাম লিখুন'); const c = C.cats(S).find(c => c.n === n) || { id: 'c' + uid(), n, i: 'dots' }; if (!C.cats(S).includes(c)) S.cats.push(c); save(); addS('exp', { ...f, cat: c.id }, e); return 0; }); },
  stp: x => { const [k, d] = x.split(':'); sh.f[k] = Math.min(20, Math.max(0, sh.f[k] + +d)); drawS(); }, stq: x => { [sh.f.s, sh.f.d, sh.f.r] = x.split(',').map(Number); drawS(); },
  saveday: () => { const f = sh.f, r = num(f.rate); if (!(r > 0)) return toast('রেট কত টাকা, লিখুন'); setMeal(sh.day, { s: f.s, d: f.d, r: f.r, rate: r }); if (save()) toast('মিল জমা হয়েছে'); closeS(); render(); },
  pt: t => { const w = sh.person, p = C.people(S).find(p => p.who === w); addS('people', { t, who: w, a: t === 'back' || t === 'repay' ? bn(Math.abs(p.net)) : '' }); },
  remind: () => { const p = C.people(S).find(p => p.who === sh.person), m = `${p.who}, আশা করি ভালো আছেন। আপনার কাছে আমার ৳${money(p.net)} পাওনা আছে${p.due ? `, ${dName(p.due)} দেওয়ার কথা ছিল` : ''}। সুবিধামতো দিয়ে দিলে উপকার হয়।`; if (HK) HK.shareText(m); else if (navigator.share) navigator.share({ text: m }).catch(() => {}); else copy(m); },
  cx: i => { const p = sh.p; if (i === 'm') p.meal = null; else p.tx.splice(+i, 1); if (!p.meal && !p.tx.length) closeS(); else drawS(); },
  cg: x => { const [i, g] = x.split(':'), t = sh.p.tx[i]; if (g === '1') { t.gift = 1; t.t = 'exp'; t.cat = 'people'; } else { delete t.gift; t.t = 'give'; t.cat = ''; } drawS(); },
  cc: x => { const [i, c] = x.split(':'), t = sh.p.tx[i]; if (t.pick) { t.cat = c; t.pick = 0; } else t.pick = 1; drawS(); },
  cok: () => { const p = sh.p; if (p.meal) { const { date, ...m } = p.meal; setMeal(date, m); } p.tx.forEach(t => { const { pick, gift, ...q } = t; S.tx.push({ ...q, id: uid(), ts: Date.now() }); }); if (save()) toast('খাতায় উঠেছে'); closeS(); render(); },
  ok: async () => { const o = sh, r = await o.ok(o.f); if (r) { save(); if (sh === o) closeS(); render(); } }, yes: () => { const f = sh.yes; closeS(); f(); },
  budgets: () => setS('খাতের বাজেট', Object.fromEntries(Object.entries(S.budgets).map(([k, v]) => [k, v ? bn(v) : ''])), () => '<p class="mut">মাসে সর্বোচ্চ কত খরচ করতে চান। ফাঁকা রাখলে বাজেট নেই।</p>' + C.cats(S).map(c => fld(c.id, h(c.n), { num: 1, ph: 'বাজেট নেই' })).join('') + btn('ok', 'বাজেট জমা করুন', 'bt'), f => { const b = {}; for (const k in f) { if (!String(f[k]).trim()) continue; const v = num(f[k]); if (!(v >= 0)) return toast('বাজেটে শুধু সংখ্যা লিখুন'); if (v) b[k] = v; } S.budgets = b; return 1; }),
  bills: () => openS({ title: 'মাসিক বিল', f: {}, body: () => `<div class="list">${S.bills.map(b => `<div class="lr">${ic(C.cat(S, b.cat).i || 'cal')}<span class="n">${h(b.n)}<small>মাসের ${bn(b.day)} তারিখ${C.billPaid(S, b, today().slice(0, 7)) ? ', দেওয়া হয়েছে' : ''}</small></span><span class="a">৳${money(b.a)}</span>${ib('delbill:' + b.id, 'del', 'বিল মুছুন')}</div>`).join('') || '<p class="empty">কোনো বিল নেই। বাসা ভাড়া বা ওয়াইফাই যোগ করলে সময়মতো মনে করাব।</p>'}</div>${btn('newbill', ic('add') + 'বিল যোগ করুন', 'bt')}` }),
  newbill: () => setS('নতুন মাসিক বিল', { n: '', a: '', day: '', cat: 'rent' }, function () { return fld('n', 'কীসের বিল', { ph: 'যেমন: বাসা ভাড়া' }) + `<div class="row">${fld('a', 'কত টাকা', { num: 1 })}${fld('day', 'মাসের কত তারিখ', { num: 1, ph: '৫' })}</div><div class="chips">${C.cats(S).filter(c => c.id !== 'people').map(c => btn('fs:cat:' + c.id, h(c.n), this.f.cat === c.id ? 'on' : '')).join('')}</div>` + btn('ok', 'বিল যোগ করুন', 'bt'); }, f => { const a = num(f.a), d = num(f.day), n = C.N(f.n).trim(); if (!n || !(a > 0) || !(d >= 1 && d <= 31 && d % 1 === 0)) return toast('নাম, টাকা আর তারিখ (১ থেকে ৩১) ঠিক করে লিখুন'); S.bills.push({ id: uid(), n, a, day: d, cat: f.cat }); save(); A.bills(); render(); return 0; }),
  delbill: id => { S.bills = S.bills.filter(b => b.id !== id); save(); drawS(); render(); },
  paybill: id => { const b = S.bills.find(b => b.id === id), t = { id: uid(), ts: Date.now(), d: today(), a: b.a, t: 'exp', cat: b.cat, note: b.n, bill: id }; S.tx.push(t); save(); render(); toast('খরচে উঠেছে', () => S.tx = S.tx.filter(x => x !== t)); },
  tip: i => { const v = C.month(S, V.ym).days[V.ym + '-' + String(+i + 1).padStart(2, '0')]; $('#tipd').textContent = `${bn(+i + 1)} তারিখে ৳${money(v ? v.exp + v.meal : 0)}${v && v.meal ? ` (মিল ৳${money(v.meal)})` : ''}`; },
  tipm: i => { const x = C.month(S, addM(V.ym, +i - 5)); $('#tipm').textContent = `${mName(x.ym)}: আয় ৳${money(x.income)}, বেরিয়েছে ৳${money(x.spent + x.lent + x.repaid)}`; },
  rep: repS, rs: k => out(k, true), rd: k => out(k, false),
  prof: () => setS('নাম ও সাধারণ বেতন', { n: S.set.name, s: bn(S.set.salary) }, () => fld('n', 'আপনার নাম', { ph: 'রিপোর্টে এই নাম থাকবে' }) + fld('s', 'সাধারণত মাসে কত বেতন', { num: 1 }) + '<p class="mut sm" style="margin-top:8px">এটা শুধু ঘর আগে থেকে ভরে রাখে। আসল বেতন প্রতি মাসে আলাদা লিখবেন।</p>' + btn('ok', 'জমা করুন', 'bt'), f => { const s = num(f.s); if (!(s >= 0)) return toast('বেতন সংখ্যায় লিখুন'); S.set.name = C.N(f.n).trim().slice(0, 40); S.set.salary = s; return 1; }),
  theme: () => { const o = ['auto', 'light', 'dark']; S.set.theme = o[(o.indexOf(S.set.theme) + 1) % 3]; theme(); save(); render(); },
  rem: () => { S.set.rem = !S.set.rem; const [H, M] = S.set.remT.split(':'); HK.reminder(S.set.rem, +H, +M); save(); render(); if (S.set.rem) toast('রোজ রাতে মনে করাবে'); },
  remt: () => setS('মনে করানোর সময়', { t: S.set.remT }, () => fld('t', 'কখন', { type: 'time' }) + btn('ok', 'সময় জমা করুন', 'bt'), f => { if (!/^\d\d:\d\d/.test(f.t)) return toast('সময় দিন'); S.set.remT = f.t.slice(0, 5); const [H, M] = S.set.remT.split(':'); HK.reminder(true, +H, +M); return 1; }),
  seen: () => { S.seen = VER.code; save(); go('update'); }, chk: () => check(true), getup: () => { const u = upNew(); if (HK) HK.open(u.apk); else window.open(u.apk, '_blank', 'noopener'); },
  updsrc: () => setS('আপডেটের ঠিকানা', { u: S.set.upd }, () => fld('u', 'GitHub রিপোজিটরি', { ph: 'username/halkhata', x: 'autocapitalize="off"' }) + btn('ok', 'ঠিকানা জমা করুন', 'bt'), f => { const u = en(f.u).trim().replace(/^https:\/\/github\.com\//, '').replace(/\/$/, ''); if (u && !repoOk(u)) return toast('এভাবে লিখুন: username/halkhata'); S.set.upd = u; S.latest = null; setTimeout(() => check(true), 200); return 1; }),
  ai: () => setS('মুন্সির AI', { u: S.set.ai, k: S.set.aiKey }, () => '<p>Cloudflare-এ বসানো AI-এর ঠিকানা আর চাবি দিলে মুন্সি যেকোনো প্রশ্নের উত্তর দেবে। না দিলেও সাধারণ প্রশ্ন আর খরচ লেখা চলবে।</p>' + fld('u', 'ঠিকানা', { ph: 'https://', x: 'autocapitalize="off"' }) + fld('k', 'চাবি', { type: 'password' }) + btn('ok', 'জমা করুন', 'bt'), f => { const u = f.u.trim(); if (u && !/^https:\/\/[^\s]+$/.test(u)) return toast('ঠিকানা https:// দিয়ে শুরু হবে'); S.set.ai = u; S.set.aiKey = f.k.trim(); return 1; }),
  backup: backupS, bk: x => { sh.how = x; return doBackup(); }, restore: () => $('#file').click(),
  wipe: () => sure('সব হিসাব মুছবেন?', 'লেনদেন, মিল, দেনা-পাওনা আর পাসওয়ার্ড সব মুছে যাবে। ব্যাকআপ না থাকলে ফেরত আসবে না।', 'সব মুছুন', () => { const t = S.set; S = C.blank(); S.set.theme = t.theme; S.seen = VER.code; if (HK) HK.reminder(false, 21, 30); save(); go('home'); toast('সব মুছে গেছে'); }),
  clrchat: () => { S.chat = []; save(); render(); },
  k: pinKey, bio: () => { bioWhy = ''; HK.bioUnlock(S.vault.bio); }, bioon: () => { closeS(); HK.bioEnroll(Vault.rawB64); },
  forgot: () => S.vault.bio && HK ? sure('আঙুলের ছাপ দিয়ে খুলুন', 'ফোনের আঙুলের ছাপ বা স্ক্রিন লক দিয়ে ঢুকে নতুন পিন বানাতে পারবেন।', 'খুলুন', () => { bioWhy = 'reset'; HK.bioUnlock(S.vault.bio); }) : sure('পিন ছাড়া খোলা যাবে না', 'পাসওয়ার্ডের ঘর পিন দিয়েই তালাবদ্ধ, তাই অন্য কোনো উপায় নেই। ব্যাকআপ থাকলে সেটিংস থেকে ফেরত আনুন। না থাকলে ঘরটা মুছে নতুন করে শুরু করতে হবে। টাকার হিসাব ঠিক থাকবে।', 'মুছে নতুন শুরু করুন', () => { S.vault = null; pinMode = null; pin = ''; save(); render(); }),
  vsec: s => { V.sec = s; V.vq = ''; render(); scrollTo(0, 0); }, vfind: () => { V.vq = $('#vq').value; render(); }, vlock: () => { Vault.lock(); shown = {}; V.sec = ''; V.vq = ''; render(); },
  vadd: s => vaultS('', s), vedit: id => vaultS(id), vshow: id => { shown[id] = !shown[id]; render(); if (shown[id]) setTimeout(() => { if (shown[id]) { shown[id] = false; if (V.tab === 'vault' && !sh) render(); } }, 20000); },
  vcu: id => copy(Vault.items.find(i => i.id === id).u), vcp: id => copy(Vault.items.find(i => i.id === id).p, 1),
  vsee: () => { sh.see = !sh.see; drawS(); }, vgen: () => { sh.f.p = Vault.gen(16); sh.see = true; drawS(); },
  newsec: () => { const f = sh.f, id = sh.vid; setS('নতুন সেকশন', { n: '' }, () => fld('n', 'সেকশনের নাম', { ph: 'যেমন: অফিস', x: 'autofocus' }) + btn('ok', 'সেকশন যোগ করুন', 'bt'), q => { const n = C.N(q.n).trim().replace(/:/g, ' ').slice(0, 30); if (!n) return toast('সেকশনের নাম লিখুন'); vaultS(id, n); Object.assign(sh.f, f, { s: n }); drawS(); return 0; }); },
  vsave: async () => { const f = sh.f; if (!f.p && !f.o && !f.u) return toast('পাসওয়ার্ড বা আইডি লিখুন'); const i = { id: sh.vid || uid(), s: f.s, n: C.N(f.n).trim(), u: f.u.trim(), p: f.p, o: f.o.trim(), ts: Date.now() }; const k = Vault.items.findIndex(x => x.id === i.id); if (k < 0) Vault.items.push(i); else Vault.items[k] = i; const ok = await vsave(); V.sec = i.s; V.vq = ''; closeS(); render(); if (ok) toast('তালাবদ্ধ হয়েছে'); },
  vdel: () => { const id = sh.vid; sure('অ্যাকাউন্টটা মুছবেন?', 'এই পাসওয়ার্ড আর ফেরত আসবে না।', 'মুছুন', async () => { Vault.items.splice(Vault.items.findIndex(i => i.id === id), 1); await vsave(); render(); }); },
  vmenu: () => openS({ title: 'তালার সেটিংস', f: {}, body: () => `<div class="list">${opt('vchg', 'key', 'পিন বদলান')}${HK && HK.bioAvailable() ? opt('biotg', 'finger', 'আঙুলের ছাপ বা ফোনের লক', '', '', !!S.vault.bio) : ''}${opt('backup', 'file', 'পাসওয়ার্ডসহ ব্যাকআপ')}</div><p class="mut sm" style="padding-top:12px">২ মিনিট কিছু না করলে বা অ্যাপ থেকে বের হলে নিজে থেকে তালা পড়ে।</p>` }),
  vchg: () => { closeS(); pinMode = 'chg'; pin = ''; render(); }, biotg: () => { if (S.vault.bio) { S.vault.bio = ''; save(); drawS(); } else { closeS(); HK.bioEnroll(Vault.rawB64); } }
};
document.addEventListener('click', e => { if (e.target.id === 'sheet') return closeS(); const b = e.target.closest('[data-a]'); idle(); if (!b || b.disabled) return; const s = b.dataset.a, i = s.indexOf(':'); const f = A[i < 0 ? s : s.slice(0, i)]; if (f) f(i < 0 ? '' : s.slice(i + 1)); });
document.addEventListener('input', e => { idle(); const k = e.target.dataset && e.target.dataset.f; if (k && sh) { sh.f[k] = e.target.value; if (k === 'p' && $('#mt')) { const s = Vault.strength(sh.f.p), m = $('#mt i'); m.style.width = s * 25 + '%'; m.style.background = s < 2 ? 'var(--bar)' : s < 3 ? 'var(--turm)' : 'var(--green)'; } } if (e.target.id === 'fq') { V.q = e.target.value; const y = scrollY, d = document.createElement('div'); d.innerHTML = listV(); $('#lst').replaceWith(d.querySelector('#lst')); scrollTo(0, y); } });
document.addEventListener('keydown', e => { if (e.key === 'Escape') back(); if (e.key !== 'Enter' || e.isComposing) return; if (e.target.id === 'q' || e.target.id === 'mq') quickAdd(e.target.id); else if (e.target.id === 'vq') A.vfind(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (Vault.open) { if (sh) closeS(); Vault.lock(); shown = {}; pinMode = null; render(); } } else { if (V.tab === 'home' && !sh) render(); if (!S.latestT || Date.now() - S.latestT > 6 * 36e5) { S.latestT = Date.now(); check(); } } });
/* ফোনের দিক থেকে আসা খবর */
window.hkCb = async (k, d) => {
  if (k === 'voice') { const e = $('#' + d.id); if (e && d.text) { e.value = d.text; quickAdd(d.id); } else if (!d.text) toast(d.err || 'কিছু শোনা যায়নি, আবার বলুন'); }
  if (k === 'enrolled') { if (d) { S.vault.bio = d; save(); toast('আঙুলের ছাপ চালু হয়েছে'); if (V.tab === 'vault') render(); } else toast('চালু করা যায়নি'); }
  if (k === 'bio') { if (!d) return toast('খোলা যায়নি, পিন দিয়ে চেষ্টা করুন'); if (V.tab !== 'vault') return; try { await Vault.withRaw(S.vault, Vault.un(d)); S.vault.fail = 0; S.vault.until = 0; S.vault.msg = ''; save(); pin = ''; if (bioWhy === 'reset') pinMode = 'chg'; render(); idle(); } catch (e) { toast('খোলা যায়নি, পিন দিয়ে চেষ্টা করুন'); } }
};
function theme() { const d = S.set.theme === 'dark' || S.set.theme === 'auto' && matchMedia('(prefers-color-scheme:dark)').matches; document.documentElement.dataset.t = d ? 'dark' : 'light'; if (HK) HK.bars(d); }
const VIEWS = { home, list: listV, meal: mealV, people: peopleV, report: reportV, vault: vaultV, munshi: munshiV, more: moreV, update: updV };
function render() {
  if (HK) HK.secure(V.tab === 'vault');
  const n = [['home', 'book', 'খাতা'], ['meal', 'plate', 'মিল'], 0, ['people', 'users', 'মানুষ'], ['vault', 'key', 'পাসওয়ার্ড']];
  const keep = ['q', 'mq'].map(i => $('#' + i)).filter(Boolean).map(e => [e.id, e.value]);
  $('#app').innerHTML = VIEWS[V.tab]() + (V.tab === 'munshi' ? '' : `<nav aria-label="মূল মেনু"><div>${n.map(x => x ? btn('go:' + x[0], ic(x[1]) + x[2], V.tab === x[0] ? 'on' : '', V.tab === x[0] ? 'aria-current="page"' : '') : `<button class="add" data-a="add:exp"><i>${ic('add')}</i>লিখুন</button>`).join('')}</div></nav>`);
  if (V.tab === 'home') keep.forEach(([i, v]) => { if ($('#' + i)) $('#' + i).value = v; });
}
matchMedia('(prefers-color-scheme:dark)').addEventListener('change', () => { if (S.set.theme === 'auto') theme(); });
load(); if (!S.seen) S.seen = VER.code; theme(); render(); setTimeout(() => check(), 1500);
})();
