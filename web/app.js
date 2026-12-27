(function () {
'use strict';
const C = window.Core, Vault = window.Vault, R = window.Report, HK = window.HK || null, { ic, tile } = window.Icons;
const { bn, en, money, cnt, num, iso, dt, addD, addM, dim, mName, dName, r2 } = C;
const VER = { name: '1.2', code: 3 }, REPO = 'amirulislamakash322-tech/halkhata';
const LOG = [
  { v: '1.2', d: '২৮ ডিসেম্বর ২০২৬', n: ['অ্যাপের নতুন নাম Personal Expense, আর পুরো নতুন ডিজাইন, আইকন ও অ্যানিমেশন', 'দোকানের ক্যাশ: ক্যাশ থেকে কত নিলেন, কীসে গেল, কত বাকি, সব আলাদা খাতায়', 'বেতন ছাড়াও ওভারটাইম, বোনাস, কমিশন, বাড়তি কাজসহ আট রকম আয়', 'আয় থেকে কত বাঁচল বা কত অতিরিক্ত খরচ হলো, হোমেই দেখা যায়', 'দোকান, মানুষ আর মেসের সব দেনা-পাওনা এক জায়গায়', 'খরচে এখন ধরন, আইটেম, জায়গা আর কীভাবে দিলেন লেখা যায়', 'প্রতিটা খাতের নিজের পাতা: মোট, ভাগ, ছয় মাসের তুলনা, বাজেট', 'সঞ্চয়ের লক্ষ্য আর পুরো বছরের হিসাব', 'AI-এর আলাদা সেকশন: রসিদের ছবি বা এলোমেলো লেখা থেকে হিসাব, মাসের বিশ্লেষণ, বাজেট বানানো, মেসেজ লেখা, আর কিনব কি না', 'নতুন ভার্সন এলে নোটিফিকেশন, আর অ্যাপের ভেতর থেকেই ডাউনলোড ও ইনস্টল'] },
  { v: '1.1', d: '২৭ ডিসেম্বর ২০২৬', n: ['নতুন আপডেট এলে এখন হোমেই নিজে থেকে খবর দেখাবে, ঠিকানা বসাতে হবে না'] },
  { v: '1.0', d: '২৭ ডিসেম্বর ২০২৬', n: ['প্রথম ভার্সন, তখন নাম ছিল হালখাতা', 'মিল, দেনা-পাওনা, পাসওয়ার্ড, রিপোর্ট শেয়ার, বাজেট, বিল আর ব্যাকআপ'] }
];
const h = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = q => document.querySelector(q);
const today = () => iso(new Date());
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const btn = (a, html, cls, x) => `<button data-a="${a}" class="${cls || ''}" ${x || ''}>${html}</button>`;
const ib = (a, i, l, x) => `<button class="ib" data-a="${a}" aria-label="${l}" ${x || ''}>${ic(i)}</button>`;
const INN = ['inc', 'back', 'take', 'sadv', 'unsave'];

/* ---------- জমা রাখা ---------- */
let S;
function load() {
  let j = null; try { j = JSON.parse((HK ? HK.load() : localStorage.getItem('halkhata')) || 'null'); } catch (e) {}
  const b = C.blank(); S = j ? { ...b, ...j, set: { ...b.set, ...j.set } } : b; S.v = 2; if (!S.set.upd) S.set.upd = REPO; if (S.set.updN === undefined) S.set.updN = true;
}
function save() { const s = JSON.stringify(S); let ok = true; try { if (HK) ok = HK.store(s); else localStorage.setItem('halkhata', s); } catch (e) { ok = false; } if (!ok) toast('ফোনে জায়গা নেই, হিসাবটা জমা হয়নি'); return ok; }
let tt; function toast(m, undo) { const t = $('#toast'); t.innerHTML = h(m) + (undo ? '<button data-a="undo">ফিরিয়ে আনুন</button>' : ''); undoFn = undo || null; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), undo ? 5000 : 2800); }
let undoFn = null, fxT;
/* হিসাব উঠলে একটা মুদ্রা উড়ে গিয়ে নোটে বসে */
function coin(a, inn) { if (matchMedia('(prefers-reduced-motion:reduce)').matches || !a) return toast('হিসাবে উঠেছে'); $('#fx').innerHTML = `<div class="fxc ${inn ? '' : 'o'}">${ic('ok')}${inn ? '+' : '−'}৳${money(a)}</div>`; clearTimeout(fxT); fxT = setTimeout(() => $('#fx').innerHTML = '', 1200); }

/* ---------- অবস্থা ---------- */
let V = { tab: 'home', ym: today().slice(0, 7), stack: [] }, sh = null, pin = '', pinMode = null, pinFirst = '', busy = false, shown = {}, rep = null;
const TABS = ['home', 'stats', 'ai', 'hub'], KEEPYM = ['stats', 'list', 'cat', 'meal'];
function go(tab) { if (tab === V.tab) return; if (V.tab === 'vault') leaveVault(); const from = V.tab; if (TABS.includes(tab)) V.stack = []; else V.stack.push(V.tab); V.tab = tab; if (!(KEEPYM.includes(tab) && KEEPYM.includes(from))) V.ym = today().slice(0, 7); render(1); scrollTo(0, 0); }
function leaveVault() { Vault.lock(); shown = {}; pin = ''; pinMode = null; pinFirst = ''; if (HK) HK.secure(false); }
function back() { if (sh) { closeS(); return true; } if (V.stack.length) { const t = V.stack.pop(); if (V.tab === 'vault') leaveVault(); V.tab = t; render(1); scrollTo(0, 0); return true; } if (V.tab !== 'home') { go('home'); return true; } return false; }
window.hkBack = back;
const cover = (t, right, sub, small, more) => `<header class="cover ${small === 2 ? 'up' : small ? 's' : ''} ${V.tab === 'ai' || V.tab === 'munshi' ? 'iris' : ''}"><div class="ch">${!TABS.includes(V.tab) ? ib('back', 'back', 'ফিরে যান') : ''}<h1>${t}${sub ? `<small>${sub}</small>` : ''}</h1>${right || ''}</div>${more || ''}</header>`;
const monBar = () => `<div class="mon">${ib('ym:-1', 'back', 'আগের মাস')}<span>${mName(V.ym)}</span>${ib('ym:1', 'next', 'পরের মাস', V.ym >= today().slice(0, 7) ? 'disabled' : '')}</div>`;
const vSize = x => { const n = money(x).length; return n > 11 ? 'xs' : n > 8 ? 'm' : ''; };

/* ---------- হোম ---------- */
const upNew = () => S.latest && S.latest.code > VER.code ? S.latest : null;
const plate = (n, name, k) => { const big = n >= 2; return `<button class="pl" data-a="plate:${k}" aria-label="${name}, ${cnt(n)} মিল"><svg viewBox="0 0 100 100"><circle cx="50" cy="52" r="45" fill="var(--rim)"/><circle cx="50" cy="49" r="45" fill="var(--paper)"/><circle cx="50" cy="49" r="41" fill="none" stroke="var(--brass)" stroke-width="1.500"/><circle cx="50" cy="49" r="32" fill="var(--soft)"/><g class="rice ${n ? '' : 'z'}"><path d="M22 56c0-14 12-${big ? 32 : 24} 28-${big ? 32 : 24}s28 ${big ? 18 : 10} 28 ${big ? 32 : 24}c0 9-12 14-28 14s-28-5-28-14z" fill="var(--rice)" stroke="#D9D2BC"/><path d="M62 62c2-8 10-10 16-7 1 8-5 14-14 13z" fill="#D2643F"/><path d="M30 63l9-3M34 67l10-2" stroke="#4E9A5B" stroke-width="3.500" stroke-linecap="round"/></g><text x="50" y="${n ? 57 : 58}" text-anchor="middle" font-size="${n ? 25 : 24}" font-weight="800" fill="${n ? '#0F2B28' : 'var(--ink2)'}" font-family="Anek">${n ? cnt(n) : '+'}</text></svg>${name}</button>`; };
function notices() {
  const o = [], u = upNew(), t = today(), ym = t.slice(0, 7), M = C.month(S, ym);
  if (u) o.push(`<button class="nt" data-a="go:update">${tile('file', 's')}<span><b>নতুন ভার্সন ${bn(h(u.version))} এসেছে</b>${h((u.notes || [])[0] || '')}</span><em>আপডেট</em></button>`);
  if (S.seen && S.seen < VER.code) o.push(`<button class="nt" data-a="seen">${tile('gift', 's')}<span><b>ভার্সন ${bn(VER.name)} চালু হয়েছে</b>আপনার আগের সব হিসাব আছে</span><em>নতুন কী</em></button>`);
  if (!M.income) o.push(`<button class="nt" data-a="add:inc">${tile('cash', 's')}<span><b>এ মাসের আয় লেখা হয়নি</b>লিখলে কত বাঁচছে দেখা যাবে</span><em>লিখুন</em></button>`);
  C.people(S).filter(p => p.due && p.due <= addD(t, 1)).slice(0, 2).forEach(p => o.push(`<button class="nt q" data-a="person:${h(p.who)}">${tile('users', 's')}<span><b>${h(p.who)}: ৳${money(Math.abs(p.net))} ${p.net > 0 ? 'পাওয়ার' : 'দেওয়ার'} তারিখ ${p.due < t ? 'পার হয়েছে' : p.due === t ? 'আজ' : 'কাল'}</b></span><em>দেখুন</em></button>`));
  S.bills.filter(b => !C.billPaid(S, b, ym) && b.day - +t.slice(8) <= 3).slice(0, 2).forEach(b => o.push(`<div class="nt q">${tile('cal', 's')}<span><b>${h(b.n)}: ৳${money(b.a)}</b>${bn(b.day)} তারিখে দেওয়ার কথা</span><button data-a="paybill:${b.id}"><em>দিয়েছি</em></button></div>`));
  for (const id in S.budgets) if (S.budgets[id] && (M.by[id] || 0) > S.budgets[id]) o.push(`<button class="nt q" data-a="catv:${h(id)}">${tile(C.cat(S, id).i, 's')}<span><b>${h(C.cat(S, id).n)}: বাজেট পার</b>৳${money(S.budgets[id])} ধরা ছিল, গেছে ৳${money(M.by[id])}</span><em>দেখুন</em></button>`);
  if (S.tx.length > 25 && (!S.lastBackup || S.lastBackup < addD(t, -14))) o.push(`<button class="nt q" data-a="backup">${tile('file', 's')}<span><b>হিসাবের ব্যাকআপ রাখুন</b>ফোন হারালে এটাই ফেরত আনার উপায়</span><em>রাখুন</em></button>`);
  return o.slice(0, 3).join('');
}
/* নোট: হাতে কত, আয়-খরচ, বাঁচল না বেশি গেল */
function noteCard(m, now) {
  const p = m.income ? Math.min(100, 100 * m.spent / m.income) : m.spent ? 100 : 0, s = now && C.safeDay(S, today());
  const line = m.net < 0 ? `আয়ের চেয়ে ৳${money(-m.net)} বেশি খরচ হয়েছে` : m.income ? `আয় থেকে ৳${money(m.net)} বাঁচছে` : 'আয় লিখলে কত বাঁচছে দেখা যাবে';
  return `<section class="note ${m.left < 0 ? 'neg' : ''}" aria-label="${mName(m.ym)} মাসের হিসাব"><div class="k"><span>${now ? 'এখন হাতে আছে' : 'মাস শেষে হাতে ছিল'}</span><span>${mName(m.ym)}</span></div><span class="v ${vSize(m.left)}" ${now ? `data-cu="${m.left}"` : ''}>৳${money(m.left)}</span><span class="m">${s && m.left > 0 ? `দিনে ৳${money(s.per)} করে আরও ${bn(s.days)} দিন চলবে` : '&nbsp;'}</span><div class="g" role="img" aria-label="আয়ের ${bn(Math.round(p))} শতাংশ খরচ"><i style="width:${p.toFixed(1)}%"></i></div><div class="d"><span>মোট আয়<b>৳${money(m.income)}</b></span><span>মোট খরচ<b>৳${money(m.spent)}</b></span></div><span class="m" style="margin-top:8px;font-weight:600">${line}</span></section>`;
}
/* দোকান, মানুষ, মেস: সব দেনা-পাওনা এক পাল্লায় */
function duesP() {
  const D = C.dues(S), T = D.owe + D.recv, r = (a, i, n, s, v, c) => `<button class="lr" data-a="${a}">${tile(i, 's')}<span class="n">${n}<small>${s}</small></span><span class="a ${c}">৳${money(v)}</span></button>`;
  return `<section class="sec"><h2>দেনা ও পাওনা</h2><div class="pan"><div class="bal"><span>দিতে হবে<b class="${D.owe ? 'out' : ''}">৳${money(D.owe)}</b></span><span>আমি পাব<b class="${D.recv ? 'in' : ''}">৳${money(D.recv)}</b></span></div><div class="sc">${T ? `${D.owe ? `<i style="flex:${D.owe / T};background:var(--barout)"></i>` : ''}${D.recv ? `<i style="flex:${D.recv / T};background:var(--bar)"></i>` : ''}` : '<i style="flex:1;background:var(--soft)"></i>'}</div>` +
    r('go:shop', 'till', 'দোকানের ক্যাশ', D.shop ? 'ক্যাশ থেকে নেওয়া, এখনো বাকি' : D.shopAdv ? 'দোকানে বেশি দেওয়া আছে' : 'কোনো বাকি নেই', D.shop || D.shopAdv, D.shop ? 'out' : D.shopAdv ? 'in' : 'mut') +
    r('go:people', 'users', 'মানুষ', D.people && D.get ? `দেব ৳${money(D.people)}, পাব ৳${money(D.get)}` : D.people ? 'মানুষকে দিতে হবে' : D.get ? 'মানুষের কাছে পাব' : 'কোনো বাকি নেই', Math.abs(D.get - D.people), D.people > D.get ? 'out' : D.get > D.people ? 'in' : 'mut') +
    r('go:meal', 'plate', 'মেস', D.mess ? 'মিলের টাকা বাকি' : D.messAdv ? 'মেসে বেশি দেওয়া আছে' : 'কোনো বাকি নেই', D.mess || D.messAdv, D.mess ? 'out' : D.messAdv ? 'in' : 'mut') + '</div></section>';
}
const LI = { salary: 'cash', inc: 'cash', back: 'users', take: 'users', shop: 'till', unsave: 'goal', meal: 'plate', home: 'house', people: 'users', self: 'bag', shopout: 'till', save: 'goal' };
function ledger(m) {
  return R.lines(m).map(l => `<button class="lr" data-a="line:${l.k}">${tile(LI[l.k], 's')}<span class="n">${l.n}<small>এরপর হাতে ৳${money(l.b)}</small></span><span class="a ${l.v < 0 ? 'out' : l.v > 0 ? 'in' : 'mut'}">${l.v < 0 ? '−' : ''}৳${money(Math.abs(l.v))}</span></button>`).join('') +
    `<div class="tot"><b>${m.ym === today().slice(0, 7) ? 'হাতে আছে' : 'মাস শেষে হাতে'}</b><strong class="${m.left < 0 ? 'out' : 'in'}">৳${money(m.left)}</strong></div>`;
}
const quick = (ph, id) => `<div class="qk"><input id="${id}" placeholder="${ph}" autocomplete="off" enterkeyhint="send" aria-label="হিসাব লিখুন">${HK ? ib('voice:' + id, 'mic', 'বলে লিখুন') : ''}<button class="ib go" data-a="quick:${id}" aria-label="যোগ করুন">${ic('go')}</button></div>`;
const PAYN = Object.fromEntries(C.PAY);
const txIcon = t => t.t === 'exp' ? C.cat(S, t.cat).i || 'dots' : { mess: 'plate', inc: 'cash', sadv: 'till', sret: 'till', save: 'goal', unsave: 'goal' }[t.t] || 'users';
function txRow(t, extra) {
  const inn = INN.includes(t.t), g = t.g && S.goals.find(g => g.id === t.g), s = [typeof extra === 'string' ? extra : '', t.src === 'shop' ? 'দোকানের ক্যাশ থেকে' : '', t.sub, t.who, g && g.n, t.note, t.at, t.items && t.items.length ? t.items.map(i => i.n).join(' + ') : '', t.pay && t.pay !== 'cash' ? PAYN[t.pay] : ''].filter(Boolean).join(', ');
  return `<button class="lr" data-a="edit:${t.id}">${tile(txIcon(t))}<span class="n">${h(R.label(S, t))}${s ? `<small>${h(s)}</small>` : ''}</span><span class="a ${inn ? 'in' : 'out'}">${inn ? '+' : t.t === 'sret' && t.how === 'free' ? '' : '−'}৳${money(t.a)}</span></button>`;
}
const catBars = m => Object.entries({ ...m.by, _m: m.mealCost }).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]);
const SHORT = [['go:meal', 'plate', 'মিল'], ['go:shop', 'till', 'দোকান ক্যাশ'], ['go:people', 'users', 'দেনা-পাওনা'], ['go:vault', 'lockb', 'পাসওয়ার্ড'], ['go:goals', 'goal', 'সঞ্চয়'], ['bills', 'cal', 'মাসিক বিল'], ['go:list', 'list', 'সব লেনদেন'], ['tool:receipt', 'scan', 'রসিদ']];
function home() {
  const t = today(), m = C.month(S, t.slice(0, 7)), md = S.meals[t] || {}, tx = m.list.filter(x => x.d === t), x = m.days[t] || { exp: 0, meal: 0 }, B = catBars(m).slice(0, 6), H = new Date().getHours();
  return cover(S.set.name ? h(S.set.name) : 'Personal Expense', `<button class="ib" data-a="go:update" aria-label="আপডেট">${ic('up')}${upNew() ? '<i class="dot"></i>' : ''}</button>` + ib('go:more', 'gear', 'সেটিংস'), `${H < 5 ? 'শুভ রাত্রি' : H < 12 ? 'শুভ সকাল' : H < 16 ? 'শুভ দুপুর' : H < 19 ? 'শুভ সন্ধ্যা' : 'শুভ রাত্রি'}, আজ ${C.DAY[new Date().getDay()]}বার, ${dName(t)}`) + noteCard(m, 1) + notices() +
    `<section class="sec" style="padding-top:18px">${quick('চা ২০, ক্যাশ থেকে ৫০০ নিলাম', 'q')}</section>` +
    `<section class="sec"><div class="gr">${SHORT.map(s => btn(s[0], tile(s[1], 'l') + s[2])).join('')}</div></section>` + duesP() +
    `<section class="sec"><div class="hd"><h2>আজ কয় মিল খেলেন?</h2>${btn('day:' + t, 'বদলান', 'lk')}</div><div class="plates">${plate(+md.s || 0, 'সকাল', 's')}${plate(+md.d || 0, 'দুপুর', 'd')}${plate(+md.r || 0, 'রাত', 'r')}</div></section>` +
    (B.length ? `<section class="sec"><div class="hd"><h2>এ মাসে কোথায় গেল</h2>${btn('go:stats', 'রিপোর্ট', 'lk')}</div><div class="cs">${B.map(([id, v]) => btn(id === '_m' ? 'go:meal' : 'catv:' + h(id), `${tile(id === '_m' ? 'plate' : C.cat(S, id).i)}${id === '_m' ? 'মেসের মিল' : h(C.cat(S, id).n)}<b>৳${money(v)}</b>`)).join('')}</div></section>` : '') +
    `<section class="sec"><div class="hd"><h2>আজকের খরচ ৳${money(x.exp + x.meal)}</h2>${btn('go:list', 'সব লেনদেন', 'lk')}</div><div class="pan">${tx.length ? tx.map(t => txRow(t)).join('') : '<p class="empty">আজ কোনো লেনদেন লেখা হয়নি। নিচের + চাপুন।</p>'}</div></section>`;
}

/* ---------- লেনদেনের তালিকা ---------- */
function listV() {
  const m = C.month(S, V.ym), q = C.N(V.q || '').trim().toLowerCase(), f = V.f || '';
  let L = m.list; if (f) L = L.filter(t => f === 'in' ? INN.includes(t.t) : f === 'shop$' ? t.src === 'shop' || t.t === 'sadv' || t.t === 'sret' : f === 'people' ? t.who || t.cat === 'people' : f === 'self' ? t.t === 'exp' && !['home', 'people'].includes(t.cat) : f.startsWith('p:') ? t.t === 'exp' && t.src !== 'shop' && (t.pay || 'cash') === f.slice(2) : t.t === 'exp' && t.cat === f);
  if (q) L = L.filter(t => [R.label(S, t), t.who, t.note, t.sub, t.at, (t.items || []).map(i => i.n).join(' '), t.a, bn(t.a)].join(' ').toLowerCase().includes(q));
  let o = '', d = '', open = false;
  for (const t of L) { if (t.d !== d) { d = t.d; const s = L.filter(x => x.d === d && x.t === 'exp').reduce((a, x) => a + x.a, 0); o += `${open ? '</div>' : ''}<div class="dh">${dName(d)}<span>${s ? 'খরচ ৳' + money(s) : ''}</span></div><div class="pan">`; open = true; } o += txRow(t); }
  if (open) o += '</div>';
  const F = [['', 'সব'], ['in', 'টাকা এসেছে'], ['shop$', 'দোকানের ক্যাশ'], ['people', 'মানুষ'], ['self', 'নিজের ও অন্য']].concat(Object.keys(m.by).filter(c => c !== 'people').map(c => [c, C.cat(S, c).n]));
  if (f.startsWith('p:')) F.push([f, PAYN[f.slice(2)]]);
  return cover('সব লেনদেন', '', '', 1, monBar()) + `<section class="sec"><div class="qk"><input id="fq" value="${h(V.q || '')}" placeholder="নাম, খাত, আইটেম বা টাকা দিয়ে খুঁজুন" aria-label="খুঁজুন"><span class="ib">${ic('find')}</span></div><div class="chips">${F.map(x => btn('flt:' + h(x[0]), h(x[1]), f === x[0] ? 'on' : '')).join('')}</div><div id="lst">${o || '<p class="empty">এখানে কিছু নেই।</p>'}</div></section>`;
}

/* ---------- মিল ---------- */
function mealV() {
  const m = C.month(S, V.ym), t = today(), n = dim(V.ym), f = dt(V.ym + '-01').getDay(), due = C.messTotal(S);
  let c = C.DAY.map(d => `<div class="h">${d}</div>`).join('') + '<div class="e"></div>'.repeat(f);
  for (let i = 1; i <= n; i++) { const d = V.ym + '-' + String(i).padStart(2, '0'), q = S.meals[d], k = C.mealN(q); c += `<button data-a="day:${d}" class="${d === t ? 'td' : ''}" ${d > t ? 'disabled' : ''} aria-label="${dName(d)}, ${cnt(k)} মিল">${bn(i)}<b>${k ? cnt(k) : ''}</b><i>${['s', 'd', 'r'].map(s => `<u class="${q && +q[s] ? 'y' : ''}"></u>`).join('')}</i></button>`; }
  const pays = m.list.filter(x => x.t === 'mess');
  return cover('মেসের মিল', ib('rate', 'pen', 'মিলের রেট বদলান'), `প্রতি মিল ৳${money(S.set.rate)}`, 2, monBar()) +
    `<section class="note sm ${m.messDue > 0 ? 'gold' : ''}"><div class="k"><span>${m.messDue < 0 ? 'মেসে বেশি দেওয়া আছে' : 'এ মাসে মেসে বাকি'}</span><span>${cnt(m.meals)}টি মিল</span></div><span class="v">৳${money(Math.abs(m.messDue))}</span><div class="d" style="margin-top:10px"><span>মিলের খরচ<b>৳${money(m.mealCost)}</b></span><span>জমা দিয়েছি<b>৳${money(m.mess)}</b></span></div><span class="m" style="margin-top:6px">সকাল ${cnt(m.slots.s)}, দুপুর ${cnt(m.slots.d)}, রাত ${cnt(m.slots.r)}${due !== m.messDue ? `। আগের মাস মিলিয়ে ${due > 0 ? 'মোট বাকি' : 'মোট অগ্রিম'} ৳${money(Math.abs(due))}` : ''}</span></section>` +
    `<section class="sec" style="padding-top:0"><div class="row">${btn('add:mess', 'মেসে জমা দিলাম', 'bt l')}${btn('rep:meals', ic('share') + 'হিসাব পাঠান', 'bt')}</div></section>` +
    `<section class="sec"><h2>কোন দিন কয় মিল</h2><p class="mut sm">দিনে ট্যাপ করে বদলান। তিনটা ফোঁটা মানে সকাল, দুপুর, রাত।</p><div class="cal">${c}</div></section>` +
    (pays.length ? `<section class="sec"><h2>মেসে জমার তালিকা</h2><div class="pan">${pays.map(x => txRow(x, dName(x.d))).join('')}</div></section>` : '');
}

/* ---------- দোকানের ক্যাশ ---------- */
function shopV() {
  const s = C.shop(S), m = C.month(S, today().slice(0, 7)), B = Object.entries(s.by).sort((a, b) => b[1] - a[1]), mx = B.length ? B[0][1] : 1;
  let o = '', ym = ''; for (const t of s.list.slice(0, 120)) { if (t.d.slice(0, 7) !== ym) { o += (ym ? '</div>' : '') + `<div class="dh">${mName(t.d.slice(0, 7))}</div><div class="pan">`; ym = t.d.slice(0, 7); } o += txRow(t, dName(t.d)); } if (ym) o += '</div>';
  return cover('দোকানের ক্যাশ', '', 'বেতনের বাইরে দোকান থেকে যা নিলেন', 2) +
    `<section class="note sm ${s.due > 0 ? 'gold' : ''}"><div class="k"><span>${s.due < 0 ? 'দোকানে বেশি দেওয়া আছে' : 'দোকানে এখনো বাকি'}</span></div><span class="v ${vSize(s.due)}">৳${money(Math.abs(s.due))}</span><div class="d" style="margin-top:10px"><span>এ মাসে নিয়েছি<b>৳${money(m.shopIn)}</b></span><span>এ মাসে মিটিয়েছি<b>৳${money(m.shopOut + m.shopFree)}</b></span></div></section>` +
    `<section class="sec" style="padding-top:0"><div class="row">${btn('add:shopexp', 'ক্যাশ থেকে খরচ', 'bt')}${btn('add:shop', 'নগদ নিলাম', 'bt l')}</div><div class="row" style="margin-top:-6px">${btn('add:shopret', 'ফেরত দিলাম', 'bt l')}${btn('shopmsg', ic('share') + 'হিসাব পাঠান', 'bt l', s.list.length ? '' : 'disabled')}</div></section>` +
    `<section class="sec"><h2>ক্যাশের টাকা কীসে গেল</h2><div class="pan">${B.map(([id, v]) => `<div class="hb">${tile(id === '_adv' ? 'cash' : C.cat(S, id).i, 's')}<span><div><span>${id === '_adv' ? 'নগদ নিয়েছি' : h(C.cat(S, id).n)}</span><b>৳${money(v)}</b></div><u><i class="o" style="width:${(100 * v / mx).toFixed(1)}%"></i></u></span></div>`).join('') || '<p class="empty">ক্যাশ থেকে টাকা নিলে বা খরচ করলে এখানে লিখুন। খরচ মাসের হিসাবেও উঠবে, আর দোকানের বাকিও নিজে থেকে বাড়বে।</p>'}</div></section>` +
    (o ? `<section class="sec"><h2>ক্যাশের খাতা</h2>${o}</section>` : '') + `<section class="sec"><p class="warn">মাস শেষে মালিক বেতন থেকে কেটে রাখলে, বেতন লেখার সময় "কেটে রাখল" ঘরে টাকাটা লিখুন। বাকি নিজে থেকে কমে যাবে।</p></section>`;
}
function shopMsg() { const s = C.shop(S), ym = today().slice(0, 7), L = s.list.filter(t => t.d.slice(0, 7) === ym).slice().reverse(); shareT(`দোকানের ক্যাশের হিসাব, ${mName(ym)}\n\n${L.map(t => `${dName(t.d)}: ${t.t === 'sret' ? 'মেটালাম' : R.label(S, t) + (t.note ? ` (${t.note})` : '')} ৳${money(t.a)}`).join('\n') || 'এ মাসে কিছু নেই'}\n\nমোট বাকি: ৳${money(s.due)}`); }
function shareT(m) { if (HK) HK.shareText(m); else if (navigator.share) navigator.share({ text: m }).catch(() => {}); else copy(m); }

/* ---------- মানুষ ---------- */
function peopleV() {
  const P = C.people(S), D = C.dues(S), n = r2(D.get - D.people);
  const row = p => `<button class="lr" data-a="person:${h(p.who)}">${tile('user')}<span class="n">${h(p.who)}<small>${p.net > 0 ? 'আমি পাব' : p.net < 0 ? 'আমাকে দিতে হবে' : p.gift ? 'এমনি দিয়েছি ৳' + money(p.gift) : 'সব শোধ'}${p.due ? `, ${dName(p.due)}` : ''}</small></span><span class="a ${p.net > 0 ? 'in' : p.net < 0 ? 'out' : 'mut'}">৳${money(Math.abs(p.net))}</span></button>`;
  return cover('দেনা-পাওনা', '', 'কাকে দিলেন, কার থেকে নিলেন', 2) + `<section class="note sm ${n < 0 ? 'neg' : ''}"><div class="k"><span>${n < 0 ? 'সব মিলিয়ে দিতে হবে' : 'সব মিলিয়ে পাব'}</span></div><span class="v ${vSize(n)}">৳${money(Math.abs(n))}</span><div class="d" style="margin-top:10px"><span>মানুষের কাছে পাব<b>৳${money(D.get)}</b></span><span>মানুষকে দেব<b>৳${money(D.people)}</b></span></div></section><section class="sec" style="padding-top:0"><div class="row">${btn('add:give', 'টাকা দিলাম', 'bt')}${btn('add:take', 'টাকা নিলাম', 'bt l')}</div></section><section class="sec"><h2>নামের তালিকা</h2><div class="pan">${P.length ? P.map(row).join('') : '<p class="empty">এখনো কারো নাম নেই। কাউকে টাকা দিলে বা নিলে এখানে তার খাতা খুলবে।</p>'}</div></section>`;
}

/* ---------- রিপোর্ট ---------- */
const MS = ['জানু', 'ফেব্রু', 'মার্চ', 'এপ্রি', 'মে', 'জুন', 'জুলা', 'আগ', 'সেপ্টে', 'অক্টো', 'নভে', 'ডিসে'];
const colB = (x, y0, w, hh, c, i) => hh > 0 ? `<path class="b" style="animation-delay:${i * 25}ms" d="M${x.toFixed(1)} ${y0}v${(-Math.max(hh - 3, 0)).toFixed(1)}q0-3 3-3h${(w - 6).toFixed(1)}q3 0 3 3v${Math.max(hh - 3, 0).toFixed(1)}z" fill="${c}"/>` : '';
const eq = (a, b, n) => `<div class="eq"><span>আয়<b>৳${money(a)}</b></span><i>−</i><span>খরচ<b>৳${money(b)}</b></span><i>=</i><span>${n < 0 ? 'অতিরিক্ত গেল' : 'বাঁচল'}<b class="${n < 0 ? 'out' : 'in'}">৳${money(Math.abs(n))}</b></span></div>`;
const barRow = (id, v, mx, b) => `<button class="hb" data-a="${id === '_m' ? 'go:meal' : 'catv:' + h(id)}">${tile(id === '_m' ? 'plate' : C.cat(S, id).i, 's')}<span><div><span>${id === '_m' ? 'মেসের মিল' : h(C.cat(S, id).n)}</span><b>৳${money(v)}</b></div><u><i class="${b && v > b ? 'o' : ''}" style="width:${(100 * v / mx).toFixed(1)}%"></i></u>${b ? `<small class="${v > b ? 'out' : ''}">বাজেট ৳${money(b)}, ${v > b ? `৳${money(v - b)} বেশি` : `৳${money(b - v)} বাকি`}</small>` : ''}</span></button>`;
function statsV() {
  const sw = `<div class="tabs" style="background:rgba(255,255,255,.14)">${btn('stv:m', 'মাস', V.sv !== 'y' ? 'on' : '', V.sv === 'y' ? 'style="color:#fff"' : '')}${btn('stv:y', 'বছর', V.sv === 'y' ? 'on' : '', V.sv !== 'y' ? 'style="color:#fff"' : '')}</div>`;
  if (V.sv === 'y') return yearV(sw);
  const m = C.month(S, V.ym), l = C.month(S, addM(V.ym, -1)), B = catBars(m), mx = B.length ? B[0][1] : 1;
  const n = dim(V.ym), D = []; for (let i = 1; i <= n; i++) { const x = m.days[V.ym + '-' + String(i).padStart(2, '0')]; D.push(x ? r2(x.exp + x.meal) : 0); }
  const dm = Math.max(...D, 1), bw = 340 / n;
  const days = `<svg class="ct" viewBox="0 0 340 132" role="img" aria-label="দিনে দিনে খরচ"><line x1="0" x2="340" y1="112" y2="112" stroke="var(--rule)"/>${D.map((v, i) => colB(i * bw + 1, 112, bw - 2, 98 * v / dm, 'var(--bar)', i / 2) + `<rect data-a="tip:${i}" x="${i * bw}" y="0" width="${bw}" height="114" fill="transparent"/>`).join('')}${[1, 10, 20, n].map(i => `<text x="${(i - .5) * bw}" y="128" text-anchor="middle">${bn(i)}</text>`).join('')}</svg>`;
  const T = []; for (let i = 5; i >= 0; i--) T.push(C.month(S, addM(V.ym, -i)));
  const tm = Math.max(...T.map(x => Math.max(x.income, x.spent)), 1);
  const trend = `<svg class="ct" viewBox="0 0 340 150" role="img" aria-label="ছয় মাসের আয় ও খরচ"><line x1="0" x2="340" y1="124" y2="124" stroke="var(--rule)"/>${T.map((x, i) => { const X = i * 57 + 9; return colB(X, 124, 18, 108 * x.income / tm, 'var(--bar)', i) + colB(X + 20, 124, 18, 108 * x.spent / tm, 'var(--barout)', i) + `<rect data-a="tipm:${i}" x="${i * 57}" y="0" width="57" height="126" fill="transparent"/><text x="${X + 19}" y="142" text-anchor="middle">${MS[+x.ym.slice(5) - 1]}</text>`; }).join('')}</svg>`;
  const diff = r2(m.spent - l.spent), I = Object.entries(m.incBy).sort((a, b) => b[1] - a[1]), P = Object.entries(m.pay).sort((a, b) => b[1] - a[1]);
  return cover('রিপোর্ট', ib('rep:full', 'share', 'মাসের হিসাব পাঠান'), '', 1, sw + monBar()) + `<section class="sec" style="padding-top:14px"><div class="pan" style="margin-top:0">${eq(m.income, m.spent, m.net)}</div></section>` +
    `<section class="sec"><h2>কোন খাতে কত</h2><p class="mut sm">খাবারে মোট ৳${money(m.foodAll)} (মিল ও বাইরের খাবার)${l.spent && m.spent ? `। গত মাসের চেয়ে মোট খরচ ৳${money(Math.abs(diff))} ${diff > 0 ? 'বেশি' : 'কম'}` : ''}।</p><div class="pan">${B.map(([id, v]) => barRow(id, v, mx, S.budgets[id])).join('') || '<p class="empty">এ মাসে কোনো খরচ লেখা নেই।</p>'}</div>${btn('budgets', 'খাতের বাজেট ঠিক করুন', 'lk')}</section>` +
    (I.length ? `<section class="sec"><h2>আয় কোথা থেকে</h2><div class="pan">${I.map(([k, v]) => `<div class="lr t"><span class="n">${C.inc(k).n}</span><span class="a in">৳${money(v)}</span></div>`).join('')}</div></section>` : '') +
    `<section class="sec"><h2>হাতের টাকা কীভাবে বদলাল</h2><div class="pan">${ledger(m)}</div><div class="row">${btn('rep:full', ic('share') + 'পুরো হিসাব', 'bt')}${btn('rep:meals', 'মিলের হিসাব', 'bt l')}</div></section>` +
    `<section class="sec"><h2>দিনে দিনে খরচ</h2><div class="pan pd" style="padding:12px 14px"><p class="tip sm" id="tipd">${B.length ? `সবচেয়ে বেশি ${bn(D.indexOf(dm) + 1)} তারিখে, ৳${money(dm)}` : 'এ মাসে খরচ নেই'}</p>${days}</div></section>` +
    `<section class="sec"><h2>ছয় মাসের আয় ও খরচ</h2><div class="pan pd" style="padding:12px 14px"><div class="lg"><span><i style="background:var(--bar)"></i>আয়</span><span><i style="background:var(--barout)"></i>খরচ</span></div><p class="tip sm" id="tipm">মাসে ট্যাপ করলে টাকা দেখাবে</p>${trend}</div></section>` +
    (P.length ? `<section class="sec"><h2>কোথা থেকে খরচ দিলেন</h2><div class="pan">${P.map(([k, v]) => `<button class="lr t" data-a="payf:${k}"><span class="n">${k === 'shop' ? 'দোকানের ক্যাশ' : PAYN[k] || k}</span><span class="a">৳${money(v)}</span></button>`).join('')}</div></section>` : '');
}
function yearV(sw) {
  const y = V.yr || today().slice(0, 4), Y = C.year(S, y), B = Object.entries(Y.by).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]), mx = B.length ? B[0][1] : 1;
  const M = Y.mon.filter(m => m.income || m.spent).reverse();
  return cover('রিপোর্ট', '', '', 1, sw + `<div class="mon">${ib('yr:-1', 'back', 'আগের বছর')}<span>${bn(y)}</span>${ib('yr:1', 'next', 'পরের বছর', y >= today().slice(0, 4) ? 'disabled' : '')}</div>`) + `<section class="sec" style="padding-top:14px"><div class="pan" style="margin-top:0">${eq(Y.income, Y.spent, Y.net)}</div></section><section class="sec"><h2>সারা বছরে কোন খাতে কত</h2><div class="pan">${B.map(([id, v]) => barRow(id, v, mx)).join('') || '<p class="empty">এ বছরে কোনো খরচ লেখা নেই।</p>'}</div></section>` +
    (M.length ? `<section class="sec"><h2>মাস ধরে</h2><div class="pan">${M.map(m => `<button class="lr t" data-a="openm:${m.ym}"><span class="n"><b>${mName(m.ym)}</b><small>আয় ৳${money(m.income)}, খরচ ৳${money(m.spent)}</small></span><span class="a ${m.net < 0 ? 'out' : 'in'}">${m.net < 0 ? '−' : '+'}৳${money(Math.abs(m.net))}</span></button>`).join('')}</div></section>` : '');
}
/* একটা খাতের সব কিছু এক পাতায় */
function catV() {
  const id = V.cat, c = C.cat(S, id), o = C.catStat(S, id, V.ym), b = S.budgets[id], tot = r2(o.total + o.meal), tm = Math.max(...o.mon.map(x => x.v), 1), d = r2(o.total - o.prev);
  const SB = Object.entries(o.sub).sort((a, b) => b[1] - a[1]), sm = SB.length ? SB[0][1] : 1;
  return cover(h(c.n), ib('budget1', 'pen', 'এই খাতের বাজেট'), '', 2, monBar()) +
    `<section class="note sm"><div class="k"><span>${o.meal ? 'খাবারে মোট, মেসের মিলসহ' : 'এ মাসে মোট'}</span></div><div style="display:flex;align-items:center;gap:12px"><span class="v ${vSize(tot)}" style="flex:1">৳${money(tot)}</span>${tile(c.i, 'l')}</div><span class="m">${o.meal ? `বাইরের খাবার ৳${money(o.total)}, মেসের মিল ৳${money(o.meal)}` : o.prev || o.total ? `গত মাসের চেয়ে ৳${money(Math.abs(d))} ${d > 0 ? 'বেশি' : 'কম'}` : 'এখনো খরচ নেই'}</span>${b ? `<div class="g"><i style="width:${Math.min(100, 100 * o.total / b).toFixed(1)}%"></i></div><span class="m">বাজেট ৳${money(b)}, ${o.total > b ? `৳${money(o.total - b)} বেশি গেছে` : `৳${money(b - o.total)} বাকি`}</span>` : ''}</section>` +
    `<section class="sec" style="padding-top:0">${id === 'people' ? btn('add:give', 'মানুষকে টাকা দিলাম', 'bt') : btn('addcat:' + h(id), ic('add') + 'এই খাতে খরচ লিখুন', 'bt')}</section>` +
    (SB.length > 1 || (SB[0] && SB[0][0]) ? `<section class="sec"><h2>কীসে কত</h2><div class="pan">${SB.map(([k, v]) => `<div class="hb"><span><div><span>${h(k) || 'ধরন লেখা নেই'}</span><b>৳${money(v)}</b></div><u><i style="width:${(100 * v / sm).toFixed(1)}%"></i></u></span></div>`).join('')}</div></section>` : '') +
    `<section class="sec"><h2>ছয় মাসে এই খাত</h2><div class="pan pd" style="padding:12px 14px"><p class="tip sm">সব মিলিয়ে এ পর্যন্ত ৳${money(o.all)}</p><svg class="ct" viewBox="0 0 340 146" role="img" aria-label="ছয় মাসে ${h(c.n)}"><line x1="0" x2="340" y1="124" y2="124" stroke="var(--rule)"/>${o.mon.map((x, i) => colB(i * 57 + 16, 124, 24, 100 * x.v / tm, 'var(--bar)', i) + (x.v ? `<text x="${i * 57 + 28}" y="${(118 - 100 * x.v / tm).toFixed(1)}" text-anchor="middle" style="fill:var(--ink);font-weight:600">${money(Math.round(x.v))}</text>` : '') + `<text x="${i * 57 + 28}" y="142" text-anchor="middle">${MS[+x.ym.slice(5) - 1]}</text>`).join('')}</svg></div></section>` +
    `<section class="sec"><h2>লেনদেন</h2><div class="pan">${o.list.map(t => txRow(t, dName(t.d))).join('') || '<p class="empty">এ মাসে এই খাতে কিছু নেই।</p>'}</div></section>`;
}

/* ---------- সঞ্চয় ---------- */
function goalsV() {
  const T = r2(S.goals.reduce((a, g) => a + C.goalSum(S, g.id), 0));
  return cover('সঞ্চয়', '', 'লক্ষ্য ধরে টাকা জমান', 2) + `<section class="note sm"><div class="k"><span>মোট জমেছে</span></div><span class="v ${vSize(T)}">৳${money(T)}</span><span class="m">জমানো টাকা হাতের টাকা থেকে আলাদা থাকে</span></section><section class="sec" style="padding-top:0">${btn('newgoal', ic('add') + 'নতুন লক্ষ্য', 'bt')}</section><section class="sec">${S.goals.length ? `<div class="pan" style="margin-top:0">${S.goals.map(g => { const v = C.goalSum(S, g.id), p = Math.min(100, 100 * v / g.a); return `<button class="hb" data-a="goal:${g.id}">${tile('goal')}<span><div><span>${h(g.n)}</span><b>${bn(Math.floor(p))}%</b></div><u><i style="width:${p.toFixed(1)}%"></i></u><small>৳${money(v)} জমেছে, লক্ষ্য ৳${money(g.a)}</small></span></button>`; }).join('')}</div>` : '<p class="empty">ফোন কেনা, বাড়ি যাওয়া বা বিপদের টাকা, যেকোনো লক্ষ্য দিয়ে শুরু করুন।</p>'}</section>`;
}
function goalS(id) { const g = S.goals.find(g => g.id === id); if (!g) return; const v = C.goalSum(S, id), L = S.tx.filter(t => t.g === id).sort((a, b) => b.ts - a.ts); openS({ title: g.n, f: {}, body: () => `<p>৳${money(v)} জমেছে, আর লাগবে ৳${money(Math.max(0, g.a - v))}</p><div class="mt" style="height:12px"><i style="width:${Math.min(100, 100 * v / g.a)}%"></i></div><div class="row">${btn('gsave:' + id, 'টাকা জমালাম', 'bt')}${btn('gout:' + id, 'তুলে নিলাম', 'bt l', v > 0 ? '' : 'disabled')}</div><div class="pan">${L.map(t => txRow(t, dName(t.d))).join('') || '<p class="empty">এখনো কিছু জমা হয়নি।</p>'}</div><div class="row">${btn('editgoal:' + id, 'লক্ষ্য বদলান', 'bt l')}${btn('delgoal:' + id, 'মুছুন', 'bt d')}</div>` }); }
function goalEdit(id) { const g = S.goals.find(g => g.id === id); setS(g ? 'লক্ষ্য বদলান' : 'নতুন লক্ষ্য', { n: g ? g.n : '', a: g ? bn(g.a) : '' }, () => fld('n', 'কীসের জন্য', { ph: 'যেমন: নতুন ফোন' }) + fld('a', 'কত টাকা লাগবে', { num: 1 }) + btn('ok', 'লক্ষ্য জমা করুন', 'bt'), f => { const n = C.N(f.n).trim().slice(0, 40), a = num(f.a); if (!n || !(a > 0)) return toast('নাম আর টাকা দুটোই লিখুন'); if (g) { g.n = n; g.a = a; } else S.goals.push({ id: 'g' + uid(), n, a }); return 1; }); }
function budget1() { const id = V.cat, c = C.cat(S, id); setS(c.n + ', বাজেট', { a: S.budgets[id] ? bn(S.budgets[id]) : '' }, () => fld('a', 'মাসে সর্বোচ্চ কত টাকা', { num: 1, ph: 'ফাঁকা রাখলে বাজেট নেই', x: 'autofocus' }) + btn('ok', 'বাজেট জমা করুন', 'bt'), f => { if (!String(f.a).trim()) { delete S.budgets[id]; return 1; } const a = num(f.a); if (!(a >= 0)) return toast('বাজেটে শুধু সংখ্যা লিখুন'); if (a) S.budgets[id] = a; else delete S.budgets[id]; return 1; }); }

/* ---------- সব সেকশন ---------- */
function hubV() {
  const m = C.month(S, today().slice(0, 7)), D = C.dues(S), T = [['go:shop', 'till', 'দোকানের ক্যাশ', D.shop ? `৳${money(D.shop)} বাকি` : 'কোনো বাকি নেই'], ['go:people', 'users', 'দেনা-পাওনা', D.get || D.people ? `পাব ৳${money(D.get)}, দেব ৳${money(D.people)}` : 'সব শোধ'], ['go:meal', 'plate', 'মেসের মিল', `এ মাসে ${cnt(m.meals)}টি`], ['go:vault', 'lockb', 'পাসওয়ার্ড', 'পিন দিয়ে তালাবদ্ধ'], ['go:goals', 'goal', 'সঞ্চয়', S.goals.length ? bn(S.goals.length) + 'টি লক্ষ্য' : 'লক্ষ্য ঠিক করুন'], ['bills', 'cal', 'মাসিক বিল', S.bills.length ? bn(S.bills.length) + 'টি বিল' : 'ভাড়া, ওয়াইফাই, কিস্তি'], ['budgets', 'chart', 'বাজেট', 'কোন খাতে সর্বোচ্চ কত'], ['go:list', 'list', 'সব লেনদেন', `এ মাসে ${bn(m.list.length)}টি`]];
  return cover('সব সেকশন', ib('go:more', 'gear', 'সেটিংস'), '', 1) + `<section class="sec" style="padding-top:8px"><div class="hb2">${T.map(t => btn(t[0], `${tile(t[1], 'l')}${t[2]}<small>${t[3]}</small>`)).join('')}</div></section><section class="sec"><h2>খাত ধরে দেখুন</h2><div class="gr">${C.cats(S).map(c => btn('catv:' + h(c.id), tile(c.i, 'l') + h(c.n))).join('')}</div></section><section class="sec"><div class="pan">${opt('backup', 'file', 'ব্যাকআপ রাখুন', S.lastBackup ? 'শেষ ব্যাকআপ ' + dName(S.lastBackup) : 'এখনো রাখা হয়নি')}${opt('go:update', 'bell', 'আপডেট ও ভার্সন', upNew() ? 'নতুন ভার্সন আছে' : '', bn(VER.name))}${opt('go:more', 'gearb', 'সেটিংস')}</div></section>`;
}

/* ---------- পাসওয়ার্ড ---------- */
const VS = [['fb', 'Facebook', '#1F6FE5'], ['gm', 'Gmail', '#D0392B'], ['ig', 'Instagram', '#B5359C'], ['wa', 'WhatsApp', '#1E9E57'], ['tg', 'Telegram', '#2492C9'], ['tt', 'TikTok', '#2B2B33'], ['yt', 'YouTube', '#C4161C'], ['web', 'ওয়েবসাইট', '#5B61A8'], ['wifi', 'WiFi', '#B07A12'], ['oth', 'অন্যান্য', '#6A7390']];
const secs = () => VS.concat([...new Set(Vault.items.map(i => i.s))].filter(s => !VS.some(v => v[0] === s)).map(s => [s, s, '#7A5230']));
function keypad(title, sub) {
  const v = S.vault;
  return `<div class="sec c"><div style="display:grid;place-items:center;margin-bottom:8px">${tile('lockb', 'l')}</div><h2>${title}</h2><p class="mut">${sub}</p><div class="pin" aria-label="${bn(pin.length)} সংখ্যা দেওয়া হয়েছে">${[0, 1, 2, 3, 4, 5].map(i => `<i class="${i < pin.length ? 'y' : ''}"></i>`).join('')}</div><div class="kp">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => btn('k:' + k, bn(k))).join('')}${v && v.bio && !pinMode && HK ? btn('bio', ic('finger'), 'x', 'aria-label="আঙুলের ছাপ দিয়ে খুলুন"') : '<span></span>'}${btn('k:0', bn(0))}${btn('k:x', ic('bs'), 'x', 'aria-label="মুছুন"')}</div></div>`;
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

/* ---------- AI ---------- */
const aiOn = () => !!S.set.ai;
const AIT = [['receipt', 'scan', 'রসিদ থেকে খরচ', 'ছবি দিলে নিজে লিখে দেবে', 1], ['extract', 'wand', 'লেখা থেকে হিসাব', 'এলোমেলো লেখা বা SMS দিন', 1], ['report', 'chart', 'মাসের বিশ্লেষণ', 'কোথায় বেশি গেল, কী করবেন', 1], ['budget', 'goal', 'বাজেট বানিয়ে দাও', 'আয় আর খরচ দেখে', 1], ['buy', 'ask', 'এটা কিনব কি?', 'দাম লিখলেই উত্তর', 0], ['write', 'msg', 'মেসেজ লিখে দাও', 'পাওনা চাওয়া, অগ্রিম চাওয়া', 1]];
function aiV() {
  const T = C.tips(S, today()), ti = i => C.cats(S).some(c => c.id === i) ? C.cat(S, i).i : i;
  return cover('AI মুন্সি', ib('ai', 'gear', 'AI-এর ঠিকানা ও চাবি'), aiOn() ? 'AI যুক্ত আছে' : 'AI এখনো যুক্ত হয়নি', 1) +
    `<section class="sec" style="padding-top:16px"><button class="qk" data-a="go:munshi" style="width:100%"><span style="flex:1;padding:15px 16px" class="mut">হিসাব নিয়ে যেকোনো প্রশ্ন করুন</span><span class="ib go" style="background:var(--iris)">${ic('spark')}</span></button>${aiOn() ? '' : `<p class="warn">যেগুলোতে AI লেখা আছে সেগুলো চালাতে AI-এর ঠিকানা আর চাবি লাগবে। ${btn('ai', 'এখন যুক্ত করুন', 'lk')}</p>`}</section>` +
    `<section class="sec"><h2>AI দিয়ে কী করাবেন</h2><div class="hb2">${AIT.map(t => btn('tool:' + t[0], `${tile(t[1], 'l')}${t[4] ? '<em>AI</em>' : '<em>অফলাইন</em>'}${t[2]}<small>${t[3]}</small>`)).join('')}</div></section>` +
    `<section class="sec"><h2>আপনার জন্য পরামর্শ</h2><div class="pan">${T.map(t => `<button class="tipc" data-a="${h(t.go)}">${tile(ti(t.i), 's')}<span class="x">${h(t.x)}</span>${ic('next')}</button>`).join('') || '<p class="empty">হিসাব ঠিকঠাক চলছে। আরও কিছুদিন লিখলে এখানে পরামর্শ আসবে।</p>'}</div></section>`;
}
/* AI-কে শুধু মোট হিসাব যায়: মানুষের নাম, নোট বা পাসওয়ার্ড যায় না */
function aiData() {
  const ym = today().slice(0, 7), m = C.month(S, ym), l = C.month(S, addM(ym, -1)), D = C.dues(S), nm = o => Object.fromEntries(Object.entries(o).filter(x => x[1] > 0).map(([k, v]) => [C.cat(S, k).n, v]));
  return { today: today(), daysInMonth: dim(ym), income: Object.fromEntries(Object.entries(m.incBy).map(([k, v]) => [C.inc(k).n, v])), totalIncome: m.income, totalSpent: m.spent, saved: m.net, inHand: m.left, meals: m.meals, mealCost: m.mealCost, expenses: nm(m.by), lastMonth: { income: l.income, spent: l.spent, mealCost: l.mealCost, expenses: nm(l.by) }, shopCashDue: D.shop, shopCashTakenThisMonth: m.shopIn, oweToPeople: D.people, getFromPeople: D.get, messDue: D.mess, budgets: nm(S.budgets), bills: r2(S.bills.reduce((a, b) => a + b.a, 0)) };
}
async function aiCall(task, p) {
  if (!aiOn()) throw new Error('none'); const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 60000);
  try {
    const r = await fetch(S.set.ai, { method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + S.set.aiKey }, body: JSON.stringify({ task, ...p }) });
    let j = {}; try { j = await r.json(); } catch (e) {}
    if (r.status === 401) throw new Error('key'); if (r.status === 429) throw new Error('limit');
    if (['receipt', 'extract', 'budget'].includes(task) && !j.v && r.status !== 502) throw new Error('old'); if (!r.ok) throw new Error('x'); return j;
  } finally { clearTimeout(to); }
}
const aiErr = e => ({ none: 'আগে AI-এর ঠিকানা আর চাবি বসান', key: 'AI-এর চাবি মিলছে না। AI পাতার ওপরের চাকা থেকে চাবিটা দেখুন।', limit: 'আজকের ফ্রি AI শেষ। সকাল ৬টায় আবার চালু হবে; বাকি সব কাজ আগের মতোই চলবে।', old: 'Cloudflare-এ বসানো AI-টা পুরোনো ভার্সনের, এই কাজ পারে না। ওটা আপডেট করতে হবে।' }[e.message] || 'AI-এর সাথে যোগাযোগ হয়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।');
const think = '<div class="c" style="padding:26px 0"><span class="dots"><i></i><i></i><i></i></span><p class="mut">AI কাজ করছে, ২০ সেকেন্ডের মতো লাগতে পারে</p></div>';
function resS(title, fn) {
  const o = { title, f: {}, st: 0, body() { return this.st === 0 ? think : this.st === 2 ? `<p class="warn">${h(this.er)}</p>${btn('airun', 'আবার চেষ্টা করুন', 'bt ir')}` : this.out; } };
  o.run = async () => { o.st = 0; if (sh === o) drawS(); try { o.out = await fn(o); o.st = 1; } catch (e) { o.er = aiErr(e); o.st = 2; } if (sh === o) drawS(); }; openS(o); o.run();
}
const need = () => { if (aiOn()) return true; A.ai(); toast('আগে AI-এর ঠিকানা আর চাবি বসান'); return false; };
const mdOff = s => String(s || '').replace(/\*\*|__|^#+\s*/gm, '').trim().slice(0, 4000);
/* AI যা ফেরত দেয় তা যাচাই করে নেওয়া হয়, তারপর আপনি দেখে "তুলুন" চাপলে তবেই খাতায় ওঠে */
function cleanItems(L) {
  const ok = ['exp', 'inc', 'give', 'take', 'back', 'repay', 'sadv', 'sret'], t0 = today();
  return (Array.isArray(L) ? L : []).slice(0, 40).map(x => { const a = r2(+x.amount), t = ok.includes(x.type) ? x.type : 'exp', who = C.N(x.who || '').trim().slice(0, 40); if (!(a > 0 && a <= 1e9)) return null;
    const e = { d: /^\d{4}-\d\d-\d\d$/.test(x.date) && x.date <= t0 && !isNaN(dt(x.date)) ? x.date : t0, a, t, cat: '', who: '', note: C.N(x.note || '').trim().slice(0, 80) };
    if (t === 'exp') { e.cat = C.cats(S).some(c => c.id === x.cat) && x.cat !== 'people' ? x.cat : 'other'; if (x.shop === true) e.src = 'shop'; } else if (t === 'inc') e.cat = C.INC.some(c => c.id === x.cat) ? x.cat : 'extra'; else if (t === 'sret') e.how = 'cash'; else if (t !== 'sadv') { if (!who) return null; e.who = who; } return e; }).filter(Boolean);
}
const catList = () => C.cats(S).filter(c => c.id !== 'people').map(c => c.id + '=' + c.n).join(', ').slice(0, 900);
function gotItems(j) { const L = cleanItems(j.items); if (!L.length) { closeS(); toast('হিসাবে তোলার মতো কিছু পাওয়া যায়নি'); return ''; } setTimeout(() => confirmS({ tx: L, meal: null, ai: 1 }), 0); return ''; }
const TOOL = {
  receipt: () => { if (need()) openS({ title: 'রসিদ থেকে খরচ', f: {}, body: () => `<p>দোকানের রসিদ বা মেমোর পরিষ্কার ছবি দিন। AI পড়ে তালিকা বানাবে, আপনি দেখে ঠিক করে খাতায় তুলবেন।</p>${btn('pickimg', ic('add') + 'ছবি তুলুন বা বাছুন', 'bt ir')}<p class="mut sm" style="margin-top:10px">ছবিটা শুধু আপনার নিজের Cloudflare AI-তে যায়।</p>` }); },
  extract: () => { if (need()) setS('লেখা থেকে হিসাব', { x: '' }, () => fld('x', 'লেখা বা SMS এখানে দিন', { area: 1, ph: 'কাল বাজারে ৩৫০, রহিম ২০০ দিছে, বিকাশে রিচার্জ ৫০…' }) + '<p class="mut sm" style="margin-top:8px">এখানকার পুরো লেখাটা AI-তে যাবে। পাসওয়ার্ড বা পিন দেবেন না।</p>' + btn('ok', ic('spark') + 'হিসাব বের করুন', 'bt ir'), f => { const x = f.x.trim().slice(0, 4000); if (!x) return toast('আগে লেখাটা দিন'); resS('হিসাব বের করা হচ্ছে', async () => gotItems(await aiCall('extract', { q: x.slice(0, 600), text: x, cats: catList(), data: { today: today() } }))); return 0; }); },
  report: () => { if (need()) resS('মাসের বিশ্লেষণ', async o => { const j = await aiCall('report', { q: 'আমার এ মাসের হিসাব বিশ্লেষণ করো: কোথায় বেশি খরচ, গত মাসের সাথে তুলনা, দোকানের ক্যাশ ও দেনার অবস্থা, আর সামনে করার মতো তিনটি নির্দিষ্ট পরামর্শ দাও।', data: aiData() }), t = mdOff(j.reply); sh === o && (o.txt = t); return `<div class="msg a" style="max-width:none">${h(t)}</div>${btn('sharetx', ic('share') + 'পাঠান', 'bt l')}<p class="mut sm" style="margin-top:10px">AI ভুল করতে পারে। টাকার আসল অঙ্ক রিপোর্ট পাতায় দেখুন।</p>`; }); },
  budget: () => { if (need()) resS('বাজেটের প্রস্তাব', async o => { const j = await aiCall('budget', { q: 'বাজেট বানাও', cats: catList(), data: aiData() }), b = {}; for (const k in j.budget || {}) if (C.cats(S).some(c => c.id === k) && +j.budget[k] > 0 && +j.budget[k] < 1e7) b[k] = Math.round(+j.budget[k]); if (!Object.keys(b).length) throw new Error('x'); o.bud = b; const sum = Object.values(b).reduce((a, x) => a + x, 0); return `<p class="mut">${h(mdOff(j.reply))}</p><div class="pan">${Object.entries(b).map(([k, v]) => `<div class="lr t">${tile(C.cat(S, k).i, 's')}<span class="n">${h(C.cat(S, k).n)}</span><span class="a">৳${money(v)}</span></div>`).join('')}<div class="tot"><b>মোট</b><strong>৳${money(sum)}</strong></div></div>${btn('usebud', 'এই বাজেট বসিয়ে দিন', 'bt')}${btn('close', 'থাক', 'bt l')}`; }); },
  buy: () => setS('এটা কিনব কি?', { n: '', a: '', r: null }, function () { const r = this.f.r; return fld('n', 'কী কিনতে চান', { ph: 'যেমন: জুতা' }) + fld('a', 'দাম কত', { num: 1 }) + (r ? `<div class="ver2 ${r.k}"><b>${r.t}</b><span style="white-space:pre-wrap">${r.x}</span></div>` : '') + btn('ok', 'হিসাব করে বলুন', 'bt'); }, f => { const a = num(f.a); if (!(a > 0)) return toast('দাম কত, লিখুন'); f.r = C.afford(S, today(), a); drawS(); return 0; }),
  write: () => { if (need()) setS('মেসেজ লিখে দাও', { x: '' }, function () { return `<div class="chips">${['বন্ধুর কাছে পাওনা টাকা ভদ্রভাবে চাইব', 'মালিকের কাছে বেতনের অগ্রিম চাইব', 'ধার শোধ দিতে কয়েক দিন সময় চাইব'].map(x => btn('fs:x:' + x, x, this.f.x === x ? 'on' : '')).join('')}</div>` + fld('x', 'কী নিয়ে মেসেজ', { area: 1, ph: 'কাকে, কত টাকা, কেন' }) + btn('ok', ic('spark') + 'মেসেজ লিখুন', 'bt ir'); }, f => { const x = f.x.trim().slice(0, 450); if (!x) return toast('কী নিয়ে মেসেজ, লিখুন'); resS('আপনার মেসেজ', async o => { const j = await aiCall('write', { q: 'আমার হয়ে একটা ছোট, ভদ্র মেসেজ লিখে দাও। শুধু মেসেজটা দেবে। বিষয়: ' + x, data: {} }); o.txt = mdOff(j.reply); return `<div class="msg a" style="max-width:none">${h(o.txt)}</div>${btn('sharetx', ic('share') + 'পাঠান', 'bt')}`; }); return 0; }); }
};
$('#img').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  let u; try { u = await shrink(f); } catch (x) { return toast('ছবিটা খোলা যায়নি, অন্য ছবি দিন'); }
  resS('রসিদ পড়া হচ্ছে', async () => gotItems(await aiCall('receipt', { q: 'রসিদ', image: u, cats: catList(), data: { today: today() } })));
};
async function shrink(f) {
  const url = URL.createObjectURL(f); try { const i = new Image(); await new Promise((a, b) => { i.onload = a; i.onerror = b; i.src = url; }); let k = Math.min(1, 1280 / Math.max(i.naturalWidth, i.naturalHeight)), d = ''; const c = document.createElement('canvas');
    for (const q of [.8, .65, .5]) { c.width = Math.round(i.naturalWidth * k); c.height = Math.round(i.naturalHeight * k); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height); d = c.toDataURL('image/jpeg', q); if (d.length < 9e5) break; k *= .8; } return d; } finally { URL.revokeObjectURL(url); }
}
function munshiV() {
  const c = S.chat;
  return cover('AI মুন্সি', c.length ? ib('clrchat', 'del', 'কথা মুছুন') : '', aiOn() ? 'AI যুক্ত আছে' : 'ইন্টারনেট ছাড়াই উত্তর দেয়', 1) + `<section class="sec" style="padding-bottom:20px"><div class="msg a">হিসাব নিয়ে যা জানতে চান লিখুন। খরচ লিখলে খাতায় তুলে দেব।</div>${c.map(m => `<div class="msg ${m.r}">${h(m.x)}</div>`).join('')}${busy ? '<div class="msg a"><span class="dots"><i></i><i></i><i></i></span></div>' : ''}<div class="chips" style="margin-top:14px">${['এ মাসে কোথায় বেশি খরচ?', 'দোকানে কত বাকি?', 'কত বাঁচছে?', 'কার কাছে কত পাব?', 'টাকা বাঁচানোর পরামর্শ দাও'].map(q => btn('say:' + q, q)).join('')}</div></section><div class="bar">${quick('প্রশ্ন বা খরচ লিখুন', 'mq')}</div>`;
}
async function say(q) {
  q = q.trim(); if (!q || busy) return; const put = (r, x) => { S.chat.push({ r, x }); S.chat = S.chat.slice(-60); };
  put('u', q);
  /* 'কীভাবে, কেন, পরামর্শ' ধরনের কথা AI ভালো পারে; বাকিটা ফোনেই, সাথে সাথে */
  const a = C.ask(q, S, today()), open = aiOn() && /কীভাবে|কিভাবে|কেন |কেন\?|পরামর্শ|প্ল্যান|পরিকল্পনা|বুঝি|কী করব|কি করব/.test(C.N(q)); if (a && !open) { put('a', a); save(); return chatR(); }
  const p = C.parse(q, S, today(), new Date().getHours());
  if (!open && (p.tx.length || p.meal)) { put('a', 'এগুলো বুঝেছি। মিলিয়ে দেখে খাতায় তুলুন।'); save(); chatR(); return confirmS(p); }
  if (!aiOn()) { put('a', 'এটা বুঝতে পারিনি। খরচ, মিল, দোকানের ক্যাশ, দেনা-পাওনা বা হাতে কত আছে, এসব জিজ্ঞাসা করতে পারেন।'); save(); return chatR(); }
  busy = true; chatR();
  try { const j = await aiCall('chat', { q: q.slice(0, 600), data: aiData() }); put('a', mdOff(j.reply) || 'উত্তর আসেনি, আবার জিজ্ঞাসা করুন।'); } catch (e) { put('a', aiErr(e) + (a ? '\n\n' + a : '')); }
  busy = false; save(); chatR();
}
function chatR() { if (V.tab !== 'munshi') return; render(); scrollTo(0, document.body.scrollHeight); }

/* ---------- সেটিংস ---------- */
const opt = (a, i, n, s, v, sw) => `<button class="lr" data-a="${a}" ${sw !== undefined ? `role="switch" aria-checked="${!!sw}"` : ''}>${tile(i, 's')}<span class="n">${n}${s ? `<small>${s}</small>` : ''}</span><span class="a">${sw !== undefined ? '<i class="sw" style="display:block"></i>' : v || ''}</span></button>`;
function moreV() {
  const s = S.set, th = { auto: 'ফোনের মতো', light: 'দিন', dark: 'রাত' }, nb = Object.values(S.budgets).filter(Boolean).length;
  return cover('সেটিংস', '', '', 1) + `<section class="sec"><h2>হিসাব</h2><div class="pan">${opt('prof', 'user', 'নাম ও সাধারণ বেতন', h(s.name) || 'নাম দেওয়া হয়নি', '৳' + money(s.salary))}${opt('rate', 'plate', 'প্রতি মিলের রেট', '', '৳' + money(s.rate))}${opt('budgets', 'chart', 'খাতের বাজেট', '', nb ? bn(nb) + 'টি' : 'নেই')}${opt('bills', 'cal', 'মাসিক বিল', 'ভাড়া, ওয়াইফাই, কিস্তি', S.bills.length ? bn(S.bills.length) + 'টি' : 'নেই')}</div></section>
  <section class="sec"><h2>অ্যাপ</h2><div class="pan">${opt('theme', 'gearb', 'রং', '', th[s.theme])}${HK ? opt('rem', 'bell', 'রোজ রাতে মনে করাবে', 'মিল ও খরচ লেখার জন্য, ' + bn(s.remT.replace(/^0/, '')) + ' মিনিটে', '', s.rem) + (s.rem ? opt('remt', 'cal', 'মনে করানোর সময়', '', bn(s.remT)) : '') : ''}${HK && HK.updCfg ? opt('updn', 'bell', 'আপডেটের নোটিফিকেশন', 'নতুন ভার্সন এলে জানাবে', '', s.updN) : ''}${opt('go:update', 'file', 'আপডেট ও ভার্সন', upNew() ? 'নতুন ভার্সন আছে' : '', bn(VER.name))}${opt('ai', 'bot', 'AI মুন্সি', s.ai ? 'যুক্ত আছে' : 'এখনো যুক্ত হয়নি')}</div></section>
  <section class="sec"><h2>নিরাপত্তা</h2><div class="pan">${opt('backup', 'file', 'ব্যাকআপ রাখুন', S.lastBackup ? 'শেষ ব্যাকআপ ' + dName(S.lastBackup) : 'এখনো রাখা হয়নি')}${opt('restore', 'list', 'ব্যাকআপ থেকে ফেরত আনুন')}${opt('wipe', 'dots', 'সব হিসাব মুছুন')}</div><p class="mut sm" style="padding-top:12px">সব তথ্য শুধু এই ফোনে থাকে। AI-কে প্রশ্ন করলে প্রশ্নটা আর মাসের মোট হিসাব যায়। রসিদের ছবি বা লেখা থেকে হিসাব চাইলে ওই ছবি বা লেখাটা যায়। দেনা-পাওনার নাম আর পাসওয়ার্ড নিজে থেকে কখনো যায় না।</p></section>`;
}
/* ---------- আপডেট: অ্যাপের ভেতরেই নামানো ও বসানো ---------- */
let up = { s: '' };
const inApp = u => HK && HK.updGet && /^[0-9a-f]{64}$/.test(u.sha || '');
function upBox(u) {
  if (up.s === 'get') return `<p>নামছে <span id="upp">${bn(up.p || 0)}</span>%</p><div class="mt" style="height:12px"><i id="upb" style="width:${up.p || 0}%"></i></div>`;
  if (up.s === 'ready') return btn('inst', ic('ok') + 'ইনস্টল করুন', 'bt') + '<p class="mut sm" style="margin-top:8px">প্রথমবার ফোন জিজ্ঞাসা করলে "Allow from this source" চালু করে ফিরে আসুন, তারপর আবার এই বোতাম চাপুন। পুরোনো হিসাব থেকে যাবে।</p>';
  return (up.s === 'err' ? `<p class="warn">${h(up.m)}</p>${btn('getweb', 'ব্রাউজার দিয়ে নামান', 'lk')}` : '') + btn('getup', ic('up') + (inApp(u) ? 'নামিয়ে আপডেট দিন' : 'ডাউনলোড করে আপডেট দিন'), 'bt') + `<p class="mut sm" style="margin-top:8px">${inApp(u) ? 'অ্যাপের ভেতরেই নামবে।' : 'ডাউনলোড শেষে ফাইলটা খুলে "Update" চাপুন।'} পুরোনো হিসাব থেকে যাবে।</p>`;
}
function getup() { const u = upNew(); if (!u) return; if (inApp(u)) { up = { s: 'get', p: 0 }; if (V.tab !== 'update') { closeS(); go('update'); } else render(); HK.updGet(u.apk, u.sha, u.code); } else if (HK) HK.open(u.apk); else window.open(u.apk, '_blank', 'noopener'); }
function onUpd(d) {
  if (d.s === 'get' && up.s === 'get') { up.p = d.p; if ($('#upb')) { $('#upb').style.width = d.p + '%'; $('#upp').textContent = bn(d.p); } return; }
  up = d; if (V.tab === 'update' && !sh) render(); if (d.s === 'ready') HK.updInstall(); if (d.s === 'perm') { up = { s: 'ready' }; if (V.tab === 'update') render(); toast('"Allow from this source" চালু করে ফিরে আসুন'); }
}
function updV() {
  const u = upNew();
  return cover('আপডেট ও ভার্সন', '', `এখন চলছে ভার্সন ${bn(VER.name)}`, 1) + `<section class="sec">${u ? `<div class="pan"><div class="pd"><h2>ভার্সন ${bn(h(u.version))} এসেছে</h2><ul style="padding-left:18px;margin-top:4px">${(u.notes || []).slice(0, 20).map(n => `<li>${h(n)}</li>`).join('')}</ul>${upBox(u)}</div></div>` : '<p>আপনার অ্যাপ সবচেয়ে নতুন। নতুন কিছু এলে হোমে খবর আর নোটিফিকেশন আসবে।</p>'}<div class="row">${btn('chk', 'এখন দেখুন', 'bt l', S.set.upd ? '' : 'disabled')}${btn('updsrc', 'ঠিকানা বদলান', 'bt l')}</div></section><section class="sec"><h2 style="margin-bottom:12px">কোন ভার্সনে কী বদলেছে</h2>${LOG.map(l => `<div class="ver"><h3>ভার্সন ${bn(l.v)}</h3><p class="mut sm">${l.d}</p><ul>${l.n.map(n => `<li>${n}</li>`).join('')}</ul></div>`).join('')}</section>`;
}
const repoOk = s => /^[\w.-]+\/[\w.-]+$/.test(s);
async function check(loud, start) {
  const r = S.set.upd; if (!repoOk(r)) return;
  try {
    const q = await fetch(`https://raw.githubusercontent.com/${r}/main/version.json?t=${Date.now()}`, { cache: 'no-store' }); if (!q.ok) throw 0; const j = await q.json();
    if (!(Number.isInteger(j.code) && typeof j.version === 'string' && [`https://github.com/${r}/raw/main/apk/`, `https://github.com/${r}/releases/download/`].some(x => String(j.apk).startsWith(x)))) throw 0;
    S.latest = { code: j.code, version: j.version.slice(0, 12), apk: j.apk, sha: String(j.sha256 || '').toLowerCase().slice(0, 64), notes: (Array.isArray(j.notes) ? j.notes : []).map(n => String(n).slice(0, 300)) }; save();
    if (loud) toast(upNew() ? 'নতুন ভার্সন পাওয়া গেছে' : 'আপনার অ্যাপ সবচেয়ে নতুন'); if (!sh && (V.tab === 'home' || V.tab === 'update') && !busyIn()) render();
    const u = upNew(); if (u && start && !sh && V.tab === 'home' && S.upAsk !== u.code + today()) { S.upAsk = u.code + today(); save(); openS({ title: `ভার্সন ${bn(u.version)} এসেছে`, f: {}, body: () => `<ul style="padding-left:18px">${u.notes.slice(0, 6).map(n => `<li>${h(n)}</li>`).join('')}</ul>${btn('getup', ic('up') + 'আপডেট দিন', 'bt')}${btn('close', 'পরে', 'bt l')}` }); }
  } catch (e) { if (loud) toast('আপডেটের খবর আনা যায়নি। ইন্টারনেট আর ঠিকানা দেখুন'); }
}
const busyIn = () => { const e = document.activeElement; return e && e.tagName === 'INPUT'; };

/* ---------- শিট ---------- */
function openS(o) { sh = o; $('#sheet').innerHTML = ''; drawS(); const f = $('#sheet [autofocus]'); if (f) setTimeout(() => f.focus(), 380); }
function closeS() { sh = null; $('#sheet').innerHTML = ''; }
function drawS() { const o = $('#sheet .shw'), y = o ? o.scrollTop : 0; const x = `<div class="hd"><h2>${h(sh.title)}</h2>${ib('close', 'x', 'বন্ধ করুন')}</div>${sh.body()}`; if (o) { const s = [...o.querySelectorAll('.tabs')].map(t => t.scrollLeft); o.innerHTML = x; o.scrollTop = y; o.querySelectorAll('.tabs').forEach((t, i) => t.scrollLeft = s[i] || 0); } else $('#sheet').innerHTML = `<div class="shw" role="dialog" aria-modal="true" aria-label="${h(sh.title)}">${x}</div>`; }
const fld = (k, l, o) => { o = o || {}; const v = sh.f[k] == null ? '' : sh.f[k]; return `<label class="f">${l}${o.area ? `<textarea data-f="${k}" rows="4" placeholder="${o.ph || ''}">${h(v)}</textarea>` : `<input data-f="${k}" type="${o.type || 'text'}" value="${h(v)}" placeholder="${o.ph || ''}" ${o.num ? 'inputmode="decimal"' : ''} ${o.x || ''} autocomplete="off">`}</label>`; };
const amount = af => `<div class="amt">৳<input data-f="a" inputmode="decimal" aria-label="কত টাকা" placeholder="০" value="${h(sh.f.a || '')}" ${af ? 'autofocus' : ''} autocomplete="off"></div>`;
const MODES = { exp: 'খরচ', inc: 'আয়', shop: 'দোকান ক্যাশ', people: 'দেনা-পাওনা', mess: 'মেসে জমা', save: 'সঞ্চয়' };
const chip = (k, v, l, on) => btn('fs:' + k + ':' + h(v), h(l), on ? 'on' : '');
function itemSum() { const f = sh.f, s = r2(f.items.reduce((a, i) => a + (num(i.a) || 0), 0)); if (s > 0) { f.a = bn(s); const e = $('#sheet .amt input'); if (e) e.value = f.a; } }
function addS(mode, pre, edit) {
  const f = { mode, t: { people: 'give', shop: 'sadv', save: 'save' }[mode] || mode, a: '', cat: mode === 'inc' ? 'salary' : 'food', sub: '', src: '', pay: 'cash', at: '', items: [], who: '', note: '', d: today(), due: '', how: 'cash', cut: '', g: S.goals[0] ? S.goals[0].id : '', more: false, ...pre };
  if (mode === 'inc' && !pre && !C.month(S, today().slice(0, 7)).salary) f.a = bn(S.set.salary); else if (mode === 'inc' && !pre) f.cat = 'extra';
  openS({ title: edit ? 'লেনদেন বদলান' : 'নতুন হিসাব', f, edit, body() {
    const f = this.f, ps = C.people(S).map(p => p.who).slice(0, 8), sd = C.shop(S).due;
    let b = `<div class="tabs t3">${Object.keys(MODES).map(k => btn('md:' + k, MODES[k], f.mode === k ? 'on' : '')).join('')}</div>${amount(!edit)}`;
    if (f.mode === 'exp') { const sb = C.cat(S, f.cat).sub || [], own = f.sub && !sb.includes(f.sub) ? [f.sub] : [];
      b += `<div class="cg">${C.cats(S).filter(c => c.id !== 'people').map(c => btn('fs:cat:' + h(c.id), tile(c.i || 'dots') + h(c.n), f.cat === c.id ? 'on' : '')).join('')}${btn('newcat', tile('dots') + 'নতুন খাত')}</div>${sb.length || own.length ? `<p class="lb">কোন ধরনের</p><div class="chips">${sb.concat(own).map(x => chip('sub', x, x, f.sub === x)).join('')}</div>` : ''}<p class="lb">টাকা কোথা থেকে গেল</p><div class="chips">${chip('src', '', 'নিজের টাকা', f.src !== 'shop')}${chip('src', 'shop', 'দোকানের ক্যাশ', f.src === 'shop')}</div>${f.src === 'shop' ? '<p class="mut sm" style="margin-top:8px">মাসের খরচে উঠবে, আর দোকানের কাছে আপনার বাকিও বাড়বে।</p>' : ''}`; }
    if (f.mode === 'inc') b += `<div class="chips">${C.INC.map(c => chip('cat', c.id, c.n, f.cat === c.id)).join('')}</div>${!edit && f.cat === 'salary' && sd > 0 ? fld('cut', `দোকানের বাকি (৳${money(sd)}) বাবদ কত কেটে রাখল`, { num: 1, ph: 'না কাটলে ফাঁকা রাখুন' }) + '<p class="mut sm" style="margin-top:6px">ওপরে কাটার আগের পুরো বেতন লিখুন।</p>' : ''}`;
    if (f.mode === 'shop') b += `<div class="chips">${chip('t', 'sadv', 'ক্যাশ থেকে নগদ নিলাম', f.t === 'sadv')}${chip('t', 'sret', 'দোকানকে মেটালাম', f.t === 'sret')}</div>${f.t === 'sret' ? `<div class="chips">${chip('how', 'cash', 'নগদ দিলাম', f.how === 'cash')}${chip('how', 'salary', 'বেতন থেকে কাটল', f.how === 'salary')}${chip('how', 'free', 'মালিক মাফ করলেন', f.how === 'free')}</div>` : '<p class="mut sm" style="margin-top:8px">এই টাকা আপনার হাতে যোগ হবে, দোকানে বাকিও থাকবে। সরাসরি কিছু কিনে থাকলে "খরচ" থেকে "দোকানের ক্যাশ" বাছুন।</p>'}`;
    if (f.mode === 'people') b += `<div class="chips">${[['give', 'ধার দিলাম'], ['gift', 'এমনি দিলাম'], ['back', 'ফেরত পেলাম'], ['take', 'ধার নিলাম'], ['repay', 'শোধ দিলাম']].map(x => chip('t', x[0], x[1], f.t === x[0])).join('')}</div>${fld('who', 'কার নাম', { ph: 'যেমন: রহিম' })}${ps.length ? `<div class="chips">${ps.map(p => chip('who', p, p, f.who === p)).join('')}</div>` : ''}${f.t === 'give' || f.t === 'take' ? fld('due', f.t === 'give' ? 'কবে ফেরত পাবেন (ইচ্ছা হলে)' : 'কবে ফেরত দেবেন (ইচ্ছা হলে)', { type: 'date' }) : ''}`;
    if (f.mode === 'mess') b += '<p class="mut sm" style="margin-top:8px">এই টাকা মেসের বাকি থেকে কাটা যাবে। মিলের খরচ মিল গুনেই ধরা হয়, তাই দুবার কাটবে না।</p>';
    if (f.mode === 'save') { if (!S.goals.length) return b + `<p class="empty">আগে একটা সঞ্চয়ের লক্ষ্য বানান।</p>${btn('newgoal', ic('add') + 'নতুন লক্ষ্য', 'bt')}`; b += `<div class="chips">${chip('t', 'save', 'জমালাম', f.t === 'save')}${chip('t', 'unsave', 'তুলে নিলাম', f.t === 'unsave')}</div><p class="lb">কোন লক্ষ্যে</p><div class="chips">${S.goals.map(g => chip('g', g.id, g.n, f.g === g.id)).join('')}</div>`; }
    b += `<div class="row">${fld('d', 'তারিখ', { type: 'date', x: `max="${today()}"` })}${fld('note', 'নোট', { ph: 'কী জন্য' })}</div>`;
    if (f.mode === 'exp') b += f.more ? `${f.src === 'shop' ? '' : `<p class="lb">কীভাবে দিলেন</p><div class="chips">${C.PAY.map(p => chip('pay', p[0], p[1], f.pay === p[0])).join('')}</div>`}${fld('at', 'কোথায়', { ph: 'দোকান বা জায়গার নাম' })}<p class="lb">কী কী কিনলেন</p>${f.items.map((x, i) => `<div class="itm"><input data-it="${i}:n" value="${h(x.n)}" placeholder="জিনিস" aria-label="জিনিসের নাম"><input data-it="${i}:a" value="${h(x.a)}" placeholder="টাকা" inputmode="decimal" aria-label="দাম">${ib('itdel:' + i, 'x', 'বাদ দিন')}</div>`).join('')}${btn('itadd', '+ জিনিস যোগ করুন', 'lk')}<p class="mut sm">দাম লিখলে মোট টাকা নিজে থেকে যোগ হবে।</p>` : btn('fs:more:1', 'আরও বিস্তারিত লিখুন', 'lk');
    return b + `${btn('savetx', edit ? 'বদল জমা করুন' : 'হিসাবে তুলুন', 'bt')}${edit ? btn('deltx:' + edit, 'লেনদেনটা মুছুন', 'bt d') : ''}`;
  } });
}
function saveTx() {
  const f = sh.f, a = num(f.a); if (!(a > 0)) return toast('কত টাকা, সেটা লিখুন'); if (a > 1e9) return toast('টাকার অঙ্কটা অনেক বড়, আবার দেখুন');
  if (!/^\d{4}-\d\d-\d\d$/.test(f.d) || f.d > today()) return toast('তারিখটা ঠিক করুন');
  const who = C.N(f.who).trim(); if (f.mode === 'people' && !who) return toast('কার সাথে লেনদেন, নাম লিখুন');
  let cut = 0; if (!sh.edit && f.mode === 'inc' && f.cat === 'salary' && String(f.cut).trim()) { cut = num(f.cut); if (!(cut >= 0) || cut > a) return toast('কত কেটে রাখল, ঠিক করে লিখুন'); }
  const old = sh.edit && S.tx.find(t => t.id === sh.edit), t = { id: old ? old.id : uid(), ts: old ? old.ts : Date.now(), d: f.d, a, note: C.N(f.note).trim() };
  if (f.mode === 'save') { if (!f.g) return toast('কোন লক্ষ্যে, বাছুন'); const have = r2(C.goalSum(S, f.g) - (old && old.g === f.g ? (old.t === 'save' ? old.a : -old.a) : 0)); if (f.t === 'unsave' && a > have) return toast(`এই লক্ষ্যে জমা আছে ৳${money(have)}`); }
  if (old && old.bill && f.mode === 'exp') t.bill = old.bill;
  if (f.mode === 'exp') { t.t = 'exp'; t.cat = f.cat; if (f.sub) t.sub = f.sub; if (f.src === 'shop') t.src = 'shop'; else if (f.pay && f.pay !== 'cash') t.pay = f.pay; if (f.at.trim()) t.at = C.N(f.at).trim().slice(0, 60);
    const it = f.items.map(i => ({ n: C.N(i.n).trim().slice(0, 40), a: num(i.a) || 0 })).filter(i => i.n); if (it.length) t.items = it; }
  else if (f.mode === 'inc') { t.t = 'inc'; t.cat = C.inc(f.cat).id; } else if (f.mode === 'mess') t.t = 'mess';
  else if (f.mode === 'shop') { t.t = f.t; if (f.t === 'sret') t.how = f.how; } else if (f.mode === 'save') { t.t = f.t; t.g = f.g; }
  else { t.who = who; if (f.t === 'gift') { t.t = 'exp'; t.cat = 'people'; } else { t.t = f.t; if (f.due && (f.t === 'give' || f.t === 'take')) t.due = f.due; } }
  if (old) S.tx[S.tx.indexOf(old)] = t; else S.tx.push(t); if (cut > 0) S.tx.push({ id: uid(), ts: Date.now() + 1, d: f.d, a: cut, note: '', t: 'sret', how: 'salary' });
  const ok = save(); closeS(); render(); if (ok) old ? toast('বদল জমা হয়েছে') : coin(a, INN.includes(t.t));
}
function editTx(id) {
  const t = S.tx.find(t => t.id === id); if (!t) return; const gift = t.t === 'exp' && t.cat === 'people', ppl = gift || ['give', 'back', 'take', 'repay'].includes(t.t), its = (t.items || []).map(i => ({ n: i.n, a: i.a ? bn(i.a) : '' }));
  addS(ppl ? 'people' : t.t === 'sadv' || t.t === 'sret' ? 'shop' : t.t === 'unsave' ? 'save' : t.t, { ...t, t: gift ? 'gift' : t.t, a: bn(t.a), who: t.who || '', due: t.due || '', cat: t.cat || 'food', sub: t.sub || '', src: t.src || '', pay: t.pay || 'cash', at: t.at || '', items: its, how: t.how || 'cash', g: t.g || '', more: !!(t.pay || t.at || its.length) }, id);
}
function dayS(d) {
  const q = S.meals[d] || {}; openS({ title: dName(d) + ', মিল', f: { s: +q.s || 0, d: +q.d || 0, r: +q.r || 0, rate: bn(q.rate || S.set.rate) }, day: d, body() { const f = this.f, n = f.s + f.d + f.r;
    return [['s', 'সকাল'], ['d', 'দুপুর'], ['r', 'রাত']].map(x => `<div class="st">${x[1]}<div>${btn('stp:' + x[0] + ':-0.5', ic('minus'), '', `aria-label="${x[1]} কমান"`)}<output>${cnt(f[x[0]])}</output>${btn('stp:' + x[0] + ':0.5', ic('add'), '', `aria-label="${x[1]} বাড়ান"`)}</div></div>`).join('') + `<div class="chips">${btn('stq:0,1,1', 'দুপুর ও রাত')}${btn('stq:1,1,1', 'তিন বেলা')}${btn('stq:0,0,0', 'খাইনি')}</div>${fld('rate', 'এই দিনের রেট', { num: 1 })}<p style="margin-top:12px">মোট ${cnt(n)} মিল, <b>৳${money(n * (num(f.rate) || 0))}</b></p>${btn('saveday', 'মিল জমা করুন', 'bt')}`; } });
}
function setMeal(d, o) { const q = { ...(S.meals[d] || { rate: S.set.rate }), ...o }; if (C.mealN(q)) S.meals[d] = q; else delete S.meals[d]; }
function personS(w) {
  const p = C.people(S).find(p => p.who === w); if (!p) return closeS();
  openS({ title: p.who, f: {}, person: w, body: () => `<p>${p.net > 0 ? 'আমি পাব' : p.net < 0 ? 'আমাকে দিতে হবে' : 'কোনো বাকি নেই'}</p>${p.net ? `<div class="amt ${p.net > 0 ? 'in' : 'out'}" style="width:max-content">৳${money(Math.abs(p.net))}</div>` : ''}<div class="row">${p.net > 0 ? btn('pt:back', 'ফেরত পেলাম', 'bt') : p.net < 0 ? btn('pt:repay', 'শোধ দিলাম', 'bt') : ''}${btn('pt:give', 'আবার দিলাম', 'bt l')}${p.net <= 0 ? btn('pt:take', 'নিলাম', 'bt l') : ''}</div>${p.net > 0 ? btn('remind', ic('share') + 'মনে করানোর মেসেজ পাঠান', 'bt l') : ''}<h2 style="font-size:18px;margin-top:20px">লেনদেন</h2><div class="pan">${p.list.map(t => txRow({ ...t, who: '' }, dName(t.d))).join('')}</div>` });
}
function confirmS(p) {
  openS({ title: 'ঠিক আছে তো?', f: {}, p, body: () => {
    const m = p.meal, X = i => btn('cx:' + i, ic('x'), 'ib', 'aria-label="বাদ দিন"'); return `<p class="mut">${p.ai ? 'AI এগুলো পেয়েছে। টাকা মিলিয়ে নিন, ভুলটা কাটা চিহ্নে বাদ দিন।' : 'ভুল হলে কাটা চিহ্নে বাদ দিন।'}</p><div class="pan">${m ? `<div class="lr">${tile('plate')}<span class="n">মিল: ${[['s', 'সকাল'], ['d', 'দুপুর'], ['r', 'রাত']].filter(x => m[x[0]]).map(x => x[1] + ' ' + cnt(m[x[0]])).join(', ')}<small>${dName(m.date)}</small></span>${X('m')}</div>` : ''}${p.tx.map((t, i) => `<div class="lr" style="border:0;padding-right:4px">${tile(txIcon(t))}<span class="n">${h(R.label(S, t))}${t.who ? ': ' + h(t.who) : ''}<small>${h([dName(t.d), t.note].filter(Boolean).join(', '))}</small></span><span class="a ${INN.includes(t.t) ? 'in' : 'out'}">৳${money(t.a)}</span>${X(i)}</div>${t.t === 'give' || t.gift ? `<div class="chips" style="margin:0 16px 12px">${btn('cg:' + i + ':0', 'ধার, ফেরত পাব', t.t === 'give' ? 'on' : '')}${btn('cg:' + i + ':1', 'এমনি দিলাম', t.gift ? 'on' : '')}</div>` : t.t === 'exp' ? `<div class="chips" style="margin:0 16px 12px">${C.cats(S).filter(c => c.id !== 'people' && (c.id === t.cat || t.pick)).map(c => btn('cc:' + i + ':' + h(c.id), h(c.n), c.id === t.cat ? 'on' : '')).join('')}${btn('csrc:' + i, 'দোকানের ক্যাশ', t.src === 'shop' ? 'on' : '')}</div>` : ''}`).join('')}</div>${btn('cok', 'হিসাবে তুলুন', 'bt')}`; } });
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
  const pdf = kind === 'pdf', b = pdf ? R.pdf(rep.cs) : R.image(rep.cs), name = `personal-expense-${rep.k === 'meals' ? 'meal' : 'month'}-${rep.ym}.${pdf ? 'pdf' : 'jpg'}`, mime = pdf ? 'application/pdf' : 'image/jpeg';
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
  if (await fileOut(`personal-expense-backup-${today()}.hkb`, 'application/octet-stream', b, share, 'Personal Expense ব্যাকআপ')) { S.lastBackup = today(); save(); closeS(); render(); }
}
function backupS() { openS({ title: 'ব্যাকআপ রাখুন', f: { p: '', p2: '' }, body: () => `<p>পুরো হিসাব একটা তালাবদ্ধ ফাইলে যাবে। ফাইলটা Google Drive-এ বা নিজের ইমেইলে রাখুন।</p>${S.vault ? `<p class="warn">${Vault.open ? 'পাসওয়ার্ডের ঘরও এই ব্যাকআপে থাকবে।' : 'পাসওয়ার্ডের ঘর এখন তালাবদ্ধ, তাই এই ব্যাকআপে থাকবে না। রাখতে চাইলে আগে ঘরটা খুলে সেখানকার সেটিংস থেকে ব্যাকআপ নিন।'}</p>` : ''}${fld('p', 'ব্যাকআপের পাসওয়ার্ড', { type: 'password' })}${fld('p2', 'আবার লিখুন', { type: 'password' })}<p class="mut sm" style="margin-top:8px">এটা মনে রাখুন। এটা ছাড়া ব্যাকআপ খুলবে না।</p><div class="row">${btn('bk:share', ic('share') + 'পাঠান', 'bt')}${btn('bk:save', 'ফোনে রাখুন', 'bt l')}</div>` }); }
$('#file').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return; if (f.size > 3e7) return toast('ফাইলটা এই অ্যাপের ব্যাকআপ নয়'); const txt = await f.text();
  setS('ব্যাকআপ ফেরত আনুন', { p: '' }, () => `<p>ব্যাকআপ বানানোর সময় যে পাসওয়ার্ড দিয়েছিলেন সেটা লিখুন।</p>${fld('p', 'ব্যাকআপের পাসওয়ার্ড', { type: 'password' })}<p class="warn">এই ফোনের এখনকার হিসাব সরে গিয়ে ব্যাকআপের হিসাব বসবে।</p>${btn('ok', 'ফেরত আনুন', 'bt')}`, async q => {
    let d; try { d = await Vault.restore(txt, q.p); } catch (x) { toast(x.message === 'pass' ? 'পাসওয়ার্ড মেলেনি' : 'ফাইলটা এই অ্যাপের ব্যাকআপ নয়'); return 0; }
    const b = C.blank(), keep = S.vault, it = d.vaultItems; delete d.vaultItems; delete d.vault; S = { ...b, ...d, set: { ...b.set, ...d.set, ai: S.set.ai, aiKey: S.set.aiKey, rem: S.set.rem, remT: S.set.remT }, latest: S.latest, seen: VER.code };
    S.vault = keep; if (Array.isArray(it)) { Vault.lock(); pendingItems = it; pinMode = 'new'; S.vault = keep; V.stack = []; V.tab = 'vault'; if (HK) HK.secure(true); setTimeout(() => toast('হিসাব ফিরেছে। পাসওয়ার্ডের জন্য এখন নতুন পিন দিন'), 100); } else setTimeout(() => toast('হিসাব ফিরে এসেছে'), 100); theme(); return 1; });
};
function sure(title, text, yes, fn) { openS({ title, f: {}, body: () => `<p>${text}</p>${btn('yes', yes, 'bt')}${btn('close', 'থাক', 'bt l')}`, yes: fn }); }
function copy(t, sec) { if (HK) HK.copy(t, !!sec); else if (navigator.clipboard) navigator.clipboard.writeText(t); toast(sec ? 'কপি হয়েছে, ৪৫ সেকেন্ড পর মুছে যাবে' : 'কপি হয়েছে'); if (sec && !HK) setTimeout(() => navigator.clipboard.writeText('').catch(() => {}), 45000); }
/* ---------- সব বোতাম ---------- */
const A = {
  go: x => { closeS(); if (x === 'list') { V.f = ''; V.q = ''; } go(x); }, back: () => back(), close: closeS, undo: () => { if (undoFn) { undoFn(); undoFn = null; save(); render(); $('#toast').classList.remove('on'); } },
  ym: n => { const y = addM(V.ym, +n); if (y <= today().slice(0, 7)) { V.ym = y; render(); } },
  add: k => k === 'give' ? addS('people', { t: 'give' }) : k === 'take' ? addS('people', { t: 'take' }) : addS(k),
  plate: k => { const t = today(), v = +((S.meals[t] || {})[k]) || 0; setMeal(t, { [k]: v < 1 ? 1 : v < 2 ? 2 : 0 }); save(); render(); },
  quick: quickAdd, voice: id => HK.voice(id), say, edit: editTx, person: personS, day: dayS, rate: rateS, savetx: saveTx,
  line: k => { if (k === 'meal') return go('meal'); if (k === 'shop' || k === 'shopout') return go('shop'); if (k === 'save') return go('goals'); if (k === 'salary') { const t = C.month(S, V.tab === 'home' ? today().slice(0, 7) : V.ym).list.find(t => t.t === 'inc' && t.cat === 'salary'); return t ? editTx(t.id) : addS('inc'); } V.f = k === 'inc' || k === 'back' || k === 'take' ? 'in' : k; V.q = ''; go('list'); },
  catv: c => { closeS(); V.cat = c; const y = V.ym, k = V.tab === 'stats' || V.tab === 'cat'; if (V.tab === 'cat') render(1); else go('cat'); if (k) { V.ym = y; render(1); } }, flt: c => { V.f = c; render(); },
  md: m => { const f = sh.f; f.mode = m; f.t = { people: 'give', shop: 'sadv', save: 'save' }[m] || m; if (m === 'inc' && !C.INC.some(c => c.id === f.cat)) f.cat = 'extra'; if (m === 'exp' && !C.cats(S).some(c => c.id === f.cat)) f.cat = 'food'; if (m === 'save' && !f.g && S.goals[0]) f.g = S.goals[0].id; drawS(); },
  fs: x => { const i = x.indexOf(':'), k = x.slice(0, i), v = x.slice(i + 1); if (k === 'cat' && sh.f.cat !== v) sh.f.sub = ''; sh.f[k] = k === 'all' || k === 'more' ? v === '1' : (k === 'sub' && sh.f.sub === v ? '' : v); drawS(); },
  deltx: id => { const t = S.tx.find(t => t.id === id); S.tx = S.tx.filter(t => t.id !== id); save(); closeS(); render(); toast('মুছে গেছে', () => S.tx.push(t)); },
  newcat: () => { const f = sh.f, e = sh.edit; setS('নতুন খাত', { n: '' }, () => fld('n', 'খাতের নাম', { ph: 'যেমন: পোষা প্রাণী', x: 'autofocus' }) + btn('ok', 'খাত যোগ করুন', 'bt'), q => { const n = C.N(q.n).trim().slice(0, 30); if (!n) return toast('খাতের নাম লিখুন'); const c = C.cats(S).find(c => c.n === n) || { id: 'c' + uid(), n, i: 'dots' }; if (!C.cats(S).includes(c)) S.cats.push(c); save(); addS('exp', { ...f, cat: c.id }, e); return 0; }); },
  stp: x => { const [k, d] = x.split(':'); sh.f[k] = Math.min(20, Math.max(0, sh.f[k] + +d)); drawS(); }, stq: x => { [sh.f.s, sh.f.d, sh.f.r] = x.split(',').map(Number); drawS(); },
  saveday: () => { const f = sh.f, r = num(f.rate); if (!(r > 0)) return toast('রেট কত টাকা, লিখুন'); setMeal(sh.day, { s: f.s, d: f.d, r: f.r, rate: r }); if (save()) toast('মিল জমা হয়েছে'); closeS(); render(); },
  pt: t => { const w = sh.person, p = C.people(S).find(p => p.who === w); addS('people', { t, who: w, a: t === 'back' || t === 'repay' ? bn(Math.abs(p.net)) : '' }); },
  remind: () => { const p = C.people(S).find(p => p.who === sh.person), m = `${p.who}, আশা করি ভালো আছেন। আপনার কাছে আমার ৳${money(p.net)} পাওনা আছে${p.due ? `, ${dName(p.due)} দেওয়ার কথা ছিল` : ''}। সুবিধামতো দিয়ে দিলে উপকার হয়।`; if (HK) HK.shareText(m); else if (navigator.share) navigator.share({ text: m }).catch(() => {}); else copy(m); },
  cx: i => { const p = sh.p; if (i === 'm') p.meal = null; else p.tx.splice(+i, 1); if (!p.meal && !p.tx.length) closeS(); else drawS(); },
  cg: x => { const [i, g] = x.split(':'), t = sh.p.tx[i]; if (g === '1') { t.gift = 1; t.t = 'exp'; t.cat = 'people'; } else { delete t.gift; t.t = 'give'; t.cat = ''; } drawS(); },
  csrc: i => { const t = sh.p.tx[i]; t.src === 'shop' ? delete t.src : t.src = 'shop'; drawS(); },
  cc: x => { const [i, c] = x.split(':'), t = sh.p.tx[i]; if (t.pick) { t.cat = c; t.pick = 0; } else t.pick = 1; drawS(); },
  cok: () => { const p = sh.p; if (p.meal) { const { date, ...m } = p.meal; setMeal(date, m); } p.tx.forEach(t => { const { pick, gift, ...q } = t; S.tx.push({ ...q, id: uid(), ts: Date.now() }); }); const sum = r2(p.tx.reduce((a, t) => a + t.a, 0)); if (save()) { const inn = p.tx.filter(t => INN.includes(t.t)).length; coin(inn && inn < p.tx.length ? 0 : sum, inn); } $('#q') && ($('#q').value = ''); closeS(); render(); },
  ok: async () => { const o = sh, r = await o.ok(o.f); if (r) { save(); if (sh === o) closeS(); render(); } }, yes: () => { const f = sh.yes; closeS(); f(); },
  budgets: () => setS('খাতের বাজেট', Object.fromEntries(Object.entries(S.budgets).map(([k, v]) => [k, v ? bn(v) : ''])), () => '<p class="mut">মাসে সর্বোচ্চ কত খরচ করতে চান। ফাঁকা রাখলে বাজেট নেই।</p>' + C.cats(S).map(c => fld(c.id, h(c.n), { num: 1, ph: 'বাজেট নেই' })).join('') + btn('ok', 'বাজেট জমা করুন', 'bt'), f => { const b = {}; for (const k in f) { if (!String(f[k]).trim()) continue; const v = num(f[k]); if (!(v >= 0)) return toast('বাজেটে শুধু সংখ্যা লিখুন'); if (v) b[k] = v; } S.budgets = b; return 1; }),
  bills: () => openS({ title: 'মাসিক বিল', f: {}, body: () => `<div class="pan">${S.bills.map(b => `<div class="lr">${ic(C.cat(S, b.cat).i || 'cal')}<span class="n">${h(b.n)}<small>মাসের ${bn(b.day)} তারিখ${C.billPaid(S, b, today().slice(0, 7)) ? ', দেওয়া হয়েছে' : ''}</small></span><span class="a">৳${money(b.a)}</span>${ib('delbill:' + b.id, 'del', 'বিল মুছুন')}</div>`).join('') || '<p class="empty">কোনো বিল নেই। বাসা ভাড়া বা ওয়াইফাই যোগ করলে সময়মতো মনে করাব।</p>'}</div>${btn('newbill', ic('add') + 'বিল যোগ করুন', 'bt')}` }),
  newbill: () => setS('নতুন মাসিক বিল', { n: '', a: '', day: '', cat: 'rent' }, function () { return fld('n', 'কীসের বিল', { ph: 'যেমন: বাসা ভাড়া' }) + `<div class="row">${fld('a', 'কত টাকা', { num: 1 })}${fld('day', 'মাসের কত তারিখ', { num: 1, ph: '৫' })}</div><div class="chips">${C.cats(S).filter(c => c.id !== 'people').map(c => btn('fs:cat:' + c.id, h(c.n), this.f.cat === c.id ? 'on' : '')).join('')}</div>` + btn('ok', 'বিল যোগ করুন', 'bt'); }, f => { const a = num(f.a), d = num(f.day), n = C.N(f.n).trim(); if (!n || !(a > 0) || !(d >= 1 && d <= 31 && d % 1 === 0)) return toast('নাম, টাকা আর তারিখ (১ থেকে ৩১) ঠিক করে লিখুন'); S.bills.push({ id: uid(), n, a, day: d, cat: f.cat }); save(); A.bills(); render(); return 0; }),
  delbill: id => { S.bills = S.bills.filter(b => b.id !== id); save(); drawS(); render(); },
  paybill: id => { const b = S.bills.find(b => b.id === id), t = { id: uid(), ts: Date.now(), d: today(), a: b.a, t: 'exp', cat: b.cat, note: b.n, bill: id }; S.tx.push(t); save(); render(); toast('খরচে উঠেছে', () => S.tx = S.tx.filter(x => x !== t)); },
  tip: i => { const v = C.month(S, V.ym).days[V.ym + '-' + String(+i + 1).padStart(2, '0')]; $('#tipd').textContent = `${bn(+i + 1)} তারিখে ৳${money(v ? v.exp + v.meal : 0)}${v && v.meal ? ` (মিল ৳${money(v.meal)})` : ''}`; },
  tipm: i => { const x = C.month(S, addM(V.ym, +i - 5)); $('#tipm').textContent = `${mName(x.ym)}: আয় ৳${money(x.income)}, বেরিয়েছে ৳${money(x.spent + x.lent + x.repaid)}`; },
  rep: repS, shopmsg: shopMsg, stv: k => { V.sv = k; render(1); }, yr: n => { const y = +(V.yr || today().slice(0, 4)) + +n; if (y <= +today().slice(0, 4)) { V.yr = String(y); render(1); } },
  itadd: () => { sh.f.items.push({ n: '', a: '' }); drawS(); }, itdel: i => { sh.f.items.splice(+i, 1); itemSum(); drawS(); },
  budget1: budget1, goal: goalS, newgoal: () => goalEdit(), editgoal: id => goalEdit(id), delgoal: id => { const g = S.goals.find(g => g.id === id); sure('লক্ষ্যটা মুছবেন?', 'জমানো টাকা আবার হাতের টাকায় ফিরে যাবে।', 'মুছুন', () => { S.goals = S.goals.filter(x => x !== g); S.tx = S.tx.filter(t => t.g !== id); save(); render(); }); },
  tool: k => TOOL[k](), airun: () => sh.run(), usebud: () => { Object.assign(S.budgets, sh.bud); save(); closeS(); render(); toast('বাজেট বসে গেছে'); }, sharetx: () => shareT(sh.txt), pickimg: () => $('#img').click(),
  updn: () => { S.set.updN = !S.set.updN; HK.updCfg(S.set.upd, S.set.updN); save(); render(); if (S.set.updN) toast('নতুন ভার্সন এলে নোটিফিকেশন আসবে'); }, inst: () => { HK.updInstall(); }, rs: k => out(k, true), rd: k => out(k, false),
  prof: () => setS('নাম ও সাধারণ বেতন', { n: S.set.name, s: bn(S.set.salary) }, () => fld('n', 'আপনার নাম', { ph: 'রিপোর্টে এই নাম থাকবে' }) + fld('s', 'সাধারণত মাসে কত বেতন', { num: 1 }) + '<p class="mut sm" style="margin-top:8px">এটা শুধু ঘর আগে থেকে ভরে রাখে। আসল বেতন প্রতি মাসে আলাদা লিখবেন।</p>' + btn('ok', 'জমা করুন', 'bt'), f => { const s = num(f.s); if (!(s >= 0)) return toast('বেতন সংখ্যায় লিখুন'); S.set.name = C.N(f.n).trim().slice(0, 40); S.set.salary = s; return 1; }),
  theme: () => { const o = ['auto', 'light', 'dark']; S.set.theme = o[(o.indexOf(S.set.theme) + 1) % 3]; theme(); save(); render(); },
  rem: () => { S.set.rem = !S.set.rem; const [H, M] = S.set.remT.split(':'); HK.reminder(S.set.rem, +H, +M); save(); render(); if (S.set.rem) toast('রোজ রাতে মনে করাবে'); },
  remt: () => setS('মনে করানোর সময়', { t: S.set.remT }, () => fld('t', 'কখন', { type: 'time' }) + btn('ok', 'সময় জমা করুন', 'bt'), f => { if (!/^\d\d:\d\d/.test(f.t)) return toast('সময় দিন'); S.set.remT = f.t.slice(0, 5); const [H, M] = S.set.remT.split(':'); HK.reminder(true, +H, +M); return 1; }),
  seen: () => { S.seen = VER.code; save(); go('update'); }, chk: () => check(true), getup, getweb: () => { const u = upNew(); if (u) HK ? HK.open(u.apk) : window.open(u.apk, '_blank', 'noopener'); },
  updsrc: () => setS('আপডেটের ঠিকানা', { u: S.set.upd }, () => fld('u', 'GitHub রিপোজিটরি', { ph: 'username/halkhata', x: 'autocapitalize="off"' }) + btn('ok', 'ঠিকানা জমা করুন', 'bt'), f => { const u = en(f.u).trim().replace(/^https:\/\/github\.com\//, '').replace(/\/$/, ''); if (u && !repoOk(u)) return toast('এভাবে লিখুন: username/halkhata'); S.set.upd = u; S.latest = null; setTimeout(() => check(true), 200); return 1; }),
  ai: () => setS('AI মুন্সি', { u: S.set.ai, k: S.set.aiKey }, () => '<p>Cloudflare-এ বসানো AI-এর ঠিকানা আর চাবি দিলে মুন্সি যেকোনো প্রশ্নের উত্তর দেবে। না দিলেও সাধারণ প্রশ্ন আর খরচ লেখা চলবে।</p>' + fld('u', 'ঠিকানা', { ph: 'https://', x: 'autocapitalize="off"' }) + fld('k', 'চাবি', { type: 'password' }) + btn('ok', 'জমা করুন', 'bt'), f => { const u = f.u.trim(); if (u && !/^https:\/\/[^\s]+$/.test(u)) return toast('ঠিকানা https:// দিয়ে শুরু হবে'); S.set.ai = u; S.set.aiKey = f.k.trim(); return 1; }),
  backup: backupS, bk: x => { sh.how = x; return doBackup(); }, restore: () => $('#file').click(),
  wipe: () => sure('সব হিসাব মুছবেন?', 'লেনদেন, মিল, দেনা-পাওনা আর পাসওয়ার্ড সব মুছে যাবে। ব্যাকআপ না থাকলে ফেরত আসবে না।', 'সব মুছুন', () => { const t = S.set; S = C.blank(); S.set.theme = t.theme; S.seen = VER.code; if (HK) HK.reminder(false, 21, 30); S.set.upd = t.upd; S.set.ai = t.ai; S.set.aiKey = t.aiKey; S.set.updN = t.updN; save(); go('home'); toast('সব মুছে গেছে'); }),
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
  vmenu: () => openS({ title: 'তালার সেটিংস', f: {}, body: () => `<div class="pan">${opt('vchg', 'key', 'পিন বদলান')}${HK && HK.bioAvailable() ? opt('biotg', 'finger', 'আঙুলের ছাপ বা ফোনের লক', '', '', !!S.vault.bio) : ''}${opt('backup', 'file', 'পাসওয়ার্ডসহ ব্যাকআপ')}</div><p class="mut sm" style="padding-top:12px">২ মিনিট কিছু না করলে বা অ্যাপ থেকে বের হলে নিজে থেকে তালা পড়ে।</p>` }),
  vchg: () => { closeS(); pinMode = 'chg'; pin = ''; render(); }, biotg: () => { if (S.vault.bio) { S.vault.bio = ''; save(); drawS(); } else { closeS(); HK.bioEnroll(Vault.rawB64); } }
};
document.addEventListener('click', e => { if (e.target.id === 'sheet') return closeS(); const b = e.target.closest('[data-a]'); idle(); if (!b || b.disabled) return; const s = b.dataset.a, i = s.indexOf(':'); const f = A[i < 0 ? s : s.slice(0, i)]; if (f) f(i < 0 ? '' : s.slice(i + 1)); });
document.addEventListener('input', e => { idle(); const k = e.target.dataset && e.target.dataset.f; if (e.target.dataset && e.target.dataset.it && sh) { const [i, z] = e.target.dataset.it.split(':'); sh.f.items[+i][z] = e.target.value; if (z === 'a') itemSum(); } if (k && sh) { sh.f[k] = e.target.value; if (k === 'p' && $('#mt')) { const s = Vault.strength(sh.f.p), m = $('#mt i'); m.style.width = s * 25 + '%'; m.style.background = s < 2 ? 'var(--bar)' : s < 3 ? 'var(--turm)' : 'var(--green)'; } } if (e.target.id === 'fq') { V.q = e.target.value; const y = scrollY, d = document.createElement('div'); d.innerHTML = listV(); $('#lst').replaceWith(d.querySelector('#lst')); scrollTo(0, y); } });
document.addEventListener('keydown', e => { if (e.key === 'Escape') back(); if (e.key !== 'Enter' || e.isComposing) return; if (e.target.id === 'q' || e.target.id === 'mq') quickAdd(e.target.id); else if (e.target.id === 'vq') A.vfind(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (Vault.open) { if (sh) closeS(); Vault.lock(); shown = {}; pinMode = null; render(); } } else { if (V.tab === 'home' && !sh) render(); if (!S.latestT || Date.now() - S.latestT > 6 * 36e5) { S.latestT = Date.now(); check(); } } });
/* ফোনের দিক থেকে আসা খবর */
window.hkCb = async (k, d) => {
  if (k === 'voice') { const e = $('#' + d.id); if (e && d.text) { e.value = d.text; quickAdd(d.id); } else if (!d.text) toast(d.err || 'কিছু শোনা যায়নি, আবার বলুন'); }
  if (k === 'go') { closeS(); go(d); check(); }
  if (k === 'upd') onUpd(d);
  if (k === 'enrolled') { if (d) { S.vault.bio = d; save(); toast('আঙুলের ছাপ চালু হয়েছে'); if (V.tab === 'vault') render(); } else toast('চালু করা যায়নি'); }
  if (k === 'bio') { if (!d) return toast('খোলা যায়নি, পিন দিয়ে চেষ্টা করুন'); if (V.tab !== 'vault') return; try { await Vault.withRaw(S.vault, Vault.un(d)); S.vault.fail = 0; S.vault.until = 0; S.vault.msg = ''; save(); pin = ''; if (bioWhy === 'reset') pinMode = 'chg'; render(); idle(); } catch (e) { toast('খোলা যায়নি, পিন দিয়ে চেষ্টা করুন'); } }
};
function theme() { const d = S.set.theme === 'dark' || S.set.theme === 'auto' && matchMedia('(prefers-color-scheme:dark)').matches; document.documentElement.dataset.t = d ? 'dark' : 'light'; if (HK) HK.bars(d); if (HK && HK.top) HK.top(V.tab === 'ai' || V.tab === 'munshi', d); }
Object.assign(A, {
  add: k => k === 'give' ? addS('people', { t: 'give' }) : k === 'take' ? addS('people', { t: 'take' }) : k === 'shopexp' ? addS('exp', { src: 'shop' }) : k === 'shopret' ? addS('shop', { t: 'sret', a: C.shop(S).due > 0 ? bn(C.shop(S).due) : '' }) : addS(k),
  addcat: c => addS('exp', { cat: c }), gsave: g => addS('save', { g }), gout: g => addS('save', { g, t: 'unsave' }), payf: k => { V.f = k === 'shop' ? 'shop$' : 'p:' + k; V.q = ''; go('list'); }, openm: ym => { V.ym = ym; V.sv = 'm'; render(1); scrollTo(0, 0); }
});
const VIEWS = { home, stats: statsV, cat: catV, shop: shopV, goals: goalsV, hub: hubV, ai: aiV, list: listV, meal: mealV, people: peopleV, vault: vaultV, munshi: munshiV, more: moreV, update: updV };
let lastHand = null, enT;
function countUp() {
  const e = $('[data-cu]'); if (!e) return; const to = +e.dataset.cu, from = lastHand == null ? 0 : lastHand; lastHand = to;
  if (from === to || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const t0 = performance.now(), f = t => { if (!e.isConnected) return; const k = Math.min(1, (t - t0) / 750), q = 1 - Math.pow(1 - k, 4); e.textContent = '৳' + money(k < 1 ? Math.round(from + (to - from) * q) : to); if (k < 1) requestAnimationFrame(f); }; e.textContent = '৳' + money(from); requestAnimationFrame(f);
}
/* fresh: পাতা নতুন করে খুললে একবার নড়াচড়া, ছোট বদলে নয় */
function render(fresh) {
  if (HK) HK.secure(V.tab === 'vault');
  const keep = ['q', 'mq'].map(i => $('#' + i)).filter(Boolean).map(e => [e.id, e.value]), a = $('#app');
  if (HK && HK.top) HK.top(V.tab === 'ai' || V.tab === 'munshi', document.documentElement.dataset.t === 'dark');
  a.innerHTML = VIEWS[V.tab]();
  if (fresh === 1) { a.classList.remove('enter'); void a.offsetWidth; a.classList.add('enter'); clearTimeout(enT); enT = setTimeout(() => a.classList.remove('enter'), 1500); }
  const N = [['home', 'home', 'হোম'], ['stats', 'stats', 'রিপোর্ট'], 0, ['ai', 'spark', 'AI'], ['hub', 'hub', 'সব']], nv = $('#nav');
  if (V.tab === 'munshi') nv.innerHTML = ''; else {
    if (!nv.firstChild) nv.innerHTML = `<nav aria-label="মূল মেনু"><div><i class="pill"></i>${N.map(x => x ? btn('go:' + x[0], ic(x[1]) + x[2]) : `<button class="add" data-a="add:exp" aria-label="নতুন হিসাব লিখুন"><i>${ic('add')}</i></button>`).join('')}</div></nav>`;
    let on = TABS.includes(V.tab) ? V.tab : 'hub'; if (V.tab === 'cat' && V.stack.includes('stats')) on = 'stats';
    nv.querySelectorAll('button:not(.add)').forEach(b => { const y = b.dataset.a === 'go:' + on; b.classList.toggle('on', y); y ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'); });
    nv.querySelector('.pill').style.transform = `translateX(${100 * N.findIndex(x => x && x[0] === on)}%)`;
  }
  if (V.tab === 'home') { keep.forEach(([i, v]) => { if ($('#' + i)) $('#' + i).value = v; }); countUp(); }
}
matchMedia('(prefers-color-scheme:dark)').addEventListener('change', () => { if (S.set.theme === 'auto') theme(); });
window.Icons.guilloche(); load(); if (!S.seen) S.seen = VER.code; theme(); render(1); if (HK && HK.updCfg) HK.updCfg(S.set.upd, S.set.updN); setTimeout(() => check(0, 1), 1200);
})();