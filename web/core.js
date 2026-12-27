/* হালখাতা — হিসাবের মূল নিয়ম। এখানে কোনো স্ক্রিন নেই, শুধু যোগ-বিয়োগ ও লেখা বোঝা। */
(function (g) {
'use strict';
const N = s => String(s == null ? '' : s).normalize('NFC');
const BD = '০১২৩৪৫৬৭৮৯';
const bn = x => String(x).replace(/\d/g, d => BD[d]);
const en = x => N(x).replace(/[০-৯]/g, d => BD.indexOf(d));
const r2 = x => Math.round((x + Number.EPSILON) * 100) / 100;
function money(x) {
  x = r2(+x || 0);
  const neg = x < 0; let [i, f] = Math.abs(x).toString().split('.');
  if (i.length > 3) i = i.slice(0, -3).replace(/\B(?=(\d\d)+$)/g, ',') + ',' + i.slice(-3);
  return (neg ? '−' : '') + bn(i + (f ? '.' + f : ''));
}
const cnt = x => { x = r2(+x || 0); const w = Math.floor(x); return x - w === .5 ? (w ? bn(w) : '') + '½' : bn(x); };
function num(s) { const m = en(s).replace(/[,\s৳]/g, ''); return /^\d*\.?\d+$|^\d+\.$/.test(m) ? r2(parseFloat(m)) : NaN; }
const p2 = n => String(n).padStart(2, '0');
const iso = d => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
const dt = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d || 1); };
const addD = (s, n) => { const d = dt(s); d.setDate(d.getDate() + n); return iso(d); };
const addM = (ym, n) => { const d = dt(ym + '-01'); d.setMonth(d.getMonth() + n); return iso(d).slice(0, 7); };
const dim = ym => { const [y, m] = ym.split('-').map(Number); return new Date(y, m, 0).getDate(); };
const MON = ['জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর'];
const DAY = ['রবি','সোম','মঙ্গল','বুধ','বৃহঃ','শুক্র','শনি'];
const mName = ym => MON[+ym.slice(5, 7) - 1] + ' ' + bn(ym.slice(0, 4));
const dName = s => bn(+s.slice(8)) + ' ' + MON[+s.slice(5, 7) - 1];

const CATS = [
  { id: 'food', n: 'বাইরের খাবার', i: 'cup' }, { id: 'home', n: 'বাড়িতে', i: 'house' },
  { id: 'self', n: 'নিজের জন্য', i: 'user' }, { id: 'trans', n: 'যাতায়াত', i: 'bus' },
  { id: 'phone', n: 'মোবাইল ও নেট', i: 'phone' }, { id: 'rent', n: 'বাসা ভাড়া', i: 'key' },
  { id: 'shop', n: 'কেনাকাটা', i: 'bag' }, { id: 'med', n: 'চিকিৎসা', i: 'plus' },
  { id: 'people', n: 'মানুষকে দেওয়া', i: 'users' }, { id: 'other', n: 'অন্যান্য', i: 'dots' }
];
const cats = S => CATS.concat(S.cats || []);
const cat = (S, id) => cats(S).find(c => c.id === id) || CATS[CATS.length - 1];

const blank = () => ({ v: 1, set: { name: '', rate: 70, salary: 15000, theme: 'auto', rem: false, remT: '21:30', upd: '', ai: '', aiKey: '' },
  tx: [], meals: {}, budgets: {}, cats: [], bills: [], vault: null, seen: 0, latest: null, lastBackup: '', chat: [] });

const mealN = m => m ? r2((+m.s || 0) + (+m.d || 0) + (+m.r || 0)) : 0;

/* এক মাসের সব হিসাব। মিলের খরচ আসে মিল গুনে; মেসে জমা দেওয়া টাকা খরচে আর ধরা হয় না, নইলে দুবার কাটা হতো। */
function month(S, ym) {
  const o = { ym, salary: 0, otherInc: 0, exp: 0, by: {}, lent: 0, back: 0, took: 0, repaid: 0, mess: 0, meals: 0, mealCost: 0,
    slots: { s: 0, d: 0, r: 0 }, days: {}, list: [] };
  const day = d => o.days[d] || (o.days[d] = { exp: 0, meal: 0, n: 0 });
  for (const t of S.tx) {
    if (t.d.slice(0, 7) !== ym) continue;
    o.list.push(t);
    if (t.t === 'inc') t.cat === 'salary' ? o.salary += t.a : o.otherInc += t.a;
    else if (t.t === 'exp') { o.exp += t.a; o.by[t.cat] = r2((o.by[t.cat] || 0) + t.a); day(t.d).exp += t.a; }
    else if (t.t === 'give') o.lent += t.a;
    else if (t.t === 'back') o.back += t.a;
    else if (t.t === 'take') o.took += t.a;
    else if (t.t === 'repay') o.repaid += t.a;
    else if (t.t === 'mess') o.mess += t.a;
  }
  for (const d in S.meals) if (d.slice(0, 7) === ym) {
    const m = S.meals[d], n = mealN(m); if (!n) continue;
    const c = n * (m.rate || S.set.rate);
    o.meals += n; o.mealCost += c; day(d).meal += c; day(d).n = n;
    for (const k of ['s', 'd', 'r']) o.slots[k] += +m[k] || 0;
  }
  o.income = o.salary + o.otherInc;
  o.gift = o.by.people || 0;
  o.homeX = o.by.home || 0;
  o.selfX = o.exp - o.gift - o.homeX;
  o.toPeople = o.lent + o.repaid + o.gift;
  o.foodAll = o.mealCost + (o.by.food || 0);
  o.spent = o.mealCost + o.exp;
  o.left = o.income + o.back + o.took - o.mealCost - o.exp - o.lent - o.repaid;
  o.messDue = o.mealCost - o.mess;
  for (const k in o) if (typeof o[k] === 'number') o[k] = r2(o[k]);
  o.list.sort((a, b) => a.d < b.d ? 1 : a.d > b.d ? -1 : b.ts - a.ts);
  return o;
}
/* মেসের মোট বাকি (সব মাস মিলিয়ে) */
function messTotal(S) {
  let c = 0, p = 0;
  for (const d in S.meals) c += mealN(S.meals[d]) * (S.meals[d].rate || S.set.rate);
  for (const t of S.tx) if (t.t === 'mess') p += t.a;
  return r2(c - p);
}
/* কার কাছে পাব, কাকে দেব। net > 0 মানে আমি পাব */
function people(S) {
  const m = {};
  for (const t of S.tx) {
    if (!t.who || !['give', 'back', 'take', 'repay', 'exp'].includes(t.t)) continue;
    const k = N(t.who).trim(); const p = m[k] || (m[k] = { who: k, net: 0, gift: 0, list: [], due: '' });
    p.list.push(t);
    if (t.t === 'give' || t.t === 'repay') p.net += t.a;
    else if (t.t === 'back' || t.t === 'take') p.net -= t.a;
    else p.gift += t.a;
  }
  return Object.values(m).map(p => {
    p.net = r2(p.net); p.gift = r2(p.gift);
    p.list.sort((a, b) => a.d < b.d ? 1 : a.d > b.d ? -1 : b.ts - a.ts);
    if (p.net) { const want = p.net > 0 ? 'give' : 'take'; const du = p.list.filter(t => t.t === want && t.due).map(t => t.due).sort(); p.due = du[du.length - 1] || ''; }
    return p;
  }).sort((a, b) => Math.abs(b.net) - Math.abs(a.net));
}
const billPaid = (S, b, ym) => S.tx.some(t => t.bill === b.id && t.d.slice(0, 7) === ym);
function safeDay(S, today) {
  const ym = today.slice(0, 7), m = month(S, ym);
  if (!m.income) return null;
  const bills = S.bills.filter(b => !billPaid(S, b, ym)).reduce((a, b) => a + b.a, 0);
  const days = dim(ym) - +today.slice(8) + 1;
  return { per: Math.max(0, Math.floor((m.left - bills) / days)), days, bills };
}

/* ---------- বাংলায় লেখা বোঝা ---------- */
const X = (s, f) => new RegExp(N(s), f || '');
const W = { 'এক':1,'একটা':1,'একটি':1,'দুই':2,'দুইটা':2,'দুটো':2,'দুটা':2,'তিন':3,'তিনটা':3,'চার':4,'চারটা':4,'পাঁচ':5,'ছয়':6,'সাত':7,'আট':8,'নয়':9,'দশ':10,'পনেরো':15,'পনের':15,'বিশ':20,'কুড়ি':20,'পঁচিশ':25,'ত্রিশ':30,'তিরিশ':30,'চল্লিশ':40,'পঞ্চাশ':50,'ষাট':60,'সত্তর':70,'আশি':80,'নব্বই':90,'দেড়':1.5,'আড়াই':2.5,'আধা':.5,'হাফ':.5,
  'একশ':100,'একশো':100,'দেড়শ':150,'দেড়শো':150,'দুইশ':200,'দুইশো':200,'দুশো':200,'আড়াইশ':250,'আড়াইশো':250,'তিনশ':300,'তিনশো':300,'চারশ':400,'চারশো':400,'পাঁচশ':500,'পাঁচশো':500,'ছয়শ':600,'ছয়শো':600,'সাতশ':700,'সাতশো':700,'আটশ':800,'আটশো':800,'নয়শ':900,'নয়শো':900 };
const WN = {}; for (const k in W) WN[N(k)] = W[k];
const KW = [
  ['rent', 'ভাড়া.*বাসা|বাসা.*ভাড়া|বাড়ি ?ভাড়া|রুম ?ভাড়া|ঘর ?ভাড়া|সিট ?ভাড়া|rent'],
  ['trans', 'রিকশা|রিক্সা|বাস(\\s|$|ে|ভাড়া| ভাড়া)|সিএনজি|অটো|ট্রেন|উবার|পাঠাও|গাড়ি|ভাড়া|যাতায়াত|লঞ্চ|মেট্রো|তেল ভর|পেট্রোল|bus|cng|uber|rickshaw'],
  ['phone', 'রিচার্জ|মোবাইল|ফোন ?বিল|এমবি|ইন্টারনেট|ওয়াইফাই|নেট(\\s|$)|ফ্লেক্সি|মিনিট|recharge|wifi|internet|flexi'],
  ['med', 'ওষুধ|ঔষধ|ডাক্তার|হাসপাতাল|টেস্ট|চিকিৎসা|ফার্মেসি|medicine|doctor'],
  ['food', 'চা(\\s|$)|কফি|নাস্তা|নাশতা|বিরিয়ানি|বার্গার|সিঙ্গারা|সিঙাড়া|সমুচা|খাবার|খাওয়া|খেলাম|খাইছি|হোটেল|রেস্টুরেন্ট|বিস্কুট|কোক|পানি|ফল|ডিম|মিষ্টি|পিজ্জা|সিগারেট|পান(\\s|$)|পুরি|পরোটা|তেহারি|ফুচকা|চটপটি|আইসক্রিম|tea|coffee|food|snack|lunch|dinner'],
  ['shop', 'জামা|কাপড়|শার্ট|প্যান্ট|জুতা|জুতো|গেঞ্জি|কেনাকাটা|বাজার|সাবান|শ্যাম্পু|কিনলাম|কিনছি|shopping|shirt'],
  ['home', 'বাড়ি|বাসায়|আম্মু|আব্বু|আম্মা|আব্বা|মাকে|বাবাকে|মা কে|পরিবার|home'],
  ['self', 'চুল|সেলুন|নিজের|জিম|সিনেমা|গেম|বই|ঘুরতে|ঘোরা']
];
const HOME = X('^(আম্মু|আব্বু|আম্মা|আব্বা|মা|বাবা|বাড়ি|বউ|ভাই|বোন)$');
const NOTWHO = X('^(আজকে|কালকে|গতকালকে|থেকে|নিজেকে|কে|দিকে|সেদিনকে|পরশুকে)$');
function words2num(s) {
  s = s.split(/(\s+)/).map(w => w in WN ? WN[w] : w).join('');
  s = s.replace(X('(\\d)(টাকা|টাকার|টা|টি|মিল|হাজার|লাখ|শো|শ)(?=\\s|$)', 'g'), '$1 $2');
  s = s.replace(X('(\\d+(?:\\.\\d+)?)\\s*লাখ', 'g'), (_, a) => r2(a * 100000));
  s = s.replace(X('(\\d+(?:\\.\\d+)?)\\s*(?:হাজার|k(?=\\s|$))(?:\\s+(\\d{1,3})(?!\\d|\\s*(?:শ|শো)(?:\\s|$)))?', 'g'), (_, a, b) => r2(a * 1000 + (+b || 0)));
  s = s.replace(X('(\\d+(?:\\.\\d+)?)\\s*(?:শো|শ)(?=\\s|$)', 'g'), (_, a) => r2(a * 100));
  return s;
}
/* একটি লাইন থেকে একাধিক হিসাব বের করে */
function parse(text, S, today, hour) {
  let s = en(text).toLowerCase().replace(/(\d),(?=\d{2,3}(\D|$))/g, '$1').replace(/[৳]/g, ' টাকা ').replace(/[!?]/g, ' ');
  let d = today;
  if (X('গতকাল|কালকে|(^|\\s)কাল(\\s|$)').test(s)) d = addD(today, -1);
  else if (X('পরশু').test(s)) d = addD(today, -2);
  s = s.replace(X('গতকালকে|গতকাল|কালকে|পরশুদিন|পরশু|আজকে|(^|\\s)আজ(?=\\s|$)|(^|\\s)কাল(?=\\s|$)', 'g'), ' ');
  const segs = s.split(X('[,;।\\n+]|\\s(?:আর|এবং|ও|and)\\s'));
  const out = [], meal = {};
  const slotOf = q => { const r = []; if (X('সকাল|breakfast').test(q)) r.push('s'); if (X('দুপুর|lunch').test(q)) r.push('d'); if (X('রাত|dinner').test(q)) r.push('r'); return r; };
  for (let raw of segs) {
    let q = words2num(raw.trim()).replace(/\s+/g, ' ').trim(); if (!q) continue;
    const nums = (q.match(/\d+(\.\d+)?/g) || []).map(Number);
    const tk = q.match(X('(\\d+(?:\\.\\d+)?)\\s*(?:টাকা|tk|taka)'));
    const isMeal = X('(^|\\s|\\d)(মিল|meal)(\\s|$|টা|টি|গুলো|s)').test(q), sl = slotOf(q);
    const ate = X('খেয়েছি|খাইছি|খেলাম|খাইলাম|খাওয়া').test(q);
    if (!tk && (isMeal || (sl.length && !nums.length))) {
      const n = nums.length ? nums[0] : 1;
      if (n > 0 && n <= 20) {
        if (sl.length === 1) meal[sl[0]] = n;
        else if (sl.length > 1) sl.forEach(k => meal[k] = nums.length && n === sl.length ? 1 : n);
        else if (n === 3) meal.s = meal.d = meal.r = 1;
        else meal[hour < 11 ? 's' : hour < 17 ? 'd' : 'r'] = n;
      }
      continue;
    }
    const a = tk ? +tk[1] : nums.length ? Math.max(...nums) : 0;
    if (!(a > 0)) continue;
    const toks = q.split(' ');
    let e = { d, a, t: 'exp', cat: 'other', who: '', note: '' };
    const note = raw.trim().replace(/\s+/g, ' ');
    let who = '', from = '';
    toks.forEach((w, i) => {
      if (!who && w.length > 2 && w.endsWith(N('কে')) && !NOTWHO.test(w)) who = w.slice(0, -2);
      if (w === N('থেকে') && i) { let j = i - 1; if (X('^কাছ$').test(toks[j])) j--; if (j >= 0 && !/\d/.test(toks[j])) from = toks[j].replace(X('(ের|য়ের|র)$'), ''); }
    });
    const back = X('ফেরত|শোধ|পরিশোধ').test(q), loan = X('ধার|হাওলাত|লোন|কর্জ').test(q);
    const know = (S && S.tx ? people(S) : []);
    const fix = w => { const k = know.find(p => p.who.toLowerCase() === w); return k ? k.who : w; };
    if (X('বেতন|salary|মাইনে').test(q)) { e.t = 'inc'; e.cat = 'salary'; }
    else if (X('(^|\\s)(মেসে|ম্যাচে|মেসের|ম্যাচের|mess)(\\s|$)').test(q)) { e.t = 'mess'; e.cat = ''; }
    else if (from && X('পেলাম|নিলাম|পাইছি|নিছি|পেয়েছি|নিয়েছি|দিছে|দিল').test(q)) {
      e.who = fix(from); e.cat = '';
      const p = know.find(p => p.who === e.who);
      e.t = back || (!loan && p && p.net > 0) ? 'back' : 'take';
    }
    else if (who) {
      if (HOME.test(who) && !loan && !back) { e.cat = 'home'; e.note = note; }
      else { e.who = fix(who); e.cat = ''; e.t = back ? 'repay' : 'give'; }
    }
    else if (back && X('দিল|দিছে|দিয়েছে|পেলাম|পাইছি').test(q) && !/\d/.test(toks[0])) { e.t = 'back'; e.cat = ''; e.who = fix(toks[0]); }
    else if (X('আয়|ইনকাম|বোনাস|টিপস|বখশিস|পেমেন্ট পেলাম|income|bonus').test(q)) { e.t = 'inc'; e.cat = 'extra'; e.note = note; }
    else {
      const own = ((S && S.cats) || []).find(c => q.includes(N(c.n).toLowerCase()));
      const k = own ? [own.id] : KW.find(k => X(k[1]).test(q));
      e.cat = k ? k[0] : 'other';
      e.note = q.replace(X('\\d+(\\.\\d+)?\\s*(টাকার|টাকা|tk|taka)?', 'g'), ' ').replace(X('(^|\\s)(খরচ|দিলাম|গেল|গেছে|লাগলো|লাগছে|হলো|করলাম)(?=\\s|$)', 'g'), ' ').replace(/\s+/g, ' ').trim();
    }
    out.push(e);
  }
  return { tx: out, meal: Object.keys(meal).length ? { date: d, ...meal } : null };
}

/* ---------- মুন্সির অফলাইন উত্তর ---------- */
function ask(q0, S, today) {
  const q = en(q0).toLowerCase(), ym0 = today.slice(0, 7);
  const isQ = X('কত|কয়|কয়|কে\\s|কার|কী|কি(\\s|$)|কোথায়|কোন|কেমন|পরামর্শ|বুদ্ধি|দেখাও|বলো|হিসাব দাও|সারাংশ|\\?').test(q);
  if (!isQ) return null;
  const last = X('গত মাস|আগের মাস').test(q), ym = last ? addM(ym0, -1) : ym0, m = month(S, ym), M = last ? 'গত মাসে' : 'এ মাসে';
  const top = Object.entries({ ...m.by, _meal: m.mealCost }).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]);
  const nm = id => id === '_meal' ? 'মেসের মিল' : cat(S, id).n;
  const P = people(S);
  const p = P.find(p => p.who.length > 1 && q.includes(p.who.toLowerCase()));
  if (p) return p.net > 0 ? `${p.who}-এর কাছে আপনি ৳${money(p.net)} পাবেন।` : p.net < 0 ? `${p.who} আপনার কাছে ৳${money(-p.net)} পাবে।` : `${p.who}-এর সাথে কোনো বাকি নেই।`;
  if (X('পাসওয়ার্ড|password').test(q)) return 'পাসওয়ার্ড আমি দেখতে পারি না। নিচের "পাসওয়ার্ড" ঘরে পিন দিয়ে খুলুন।';
  if (X('পাব|দেনা|পাওনা|ধার').test(q)) {
    const g = P.filter(p => p.net > 0), t = P.filter(p => p.net < 0);
    if (!g.length && !t.length) return 'এখন কারো সাথে দেনা-পাওনা নেই।';
    return (g.length ? 'আপনি পাবেন:\n' + g.map(p => `${p.who}: ৳${money(p.net)}`).join('\n') : '') + (g.length && t.length ? '\n\n' : '') + (t.length ? 'আপনাকে দিতে হবে:\n' + t.map(p => `${p.who}: ৳${money(-p.net)}`).join('\n') : '');
  }
  if (X('মিল|মেস|ম্যাচ').test(q)) return `${M} ${cnt(m.meals)}টি মিল, মোট ৳${money(m.mealCost)}।\nসকাল ${cnt(m.slots.s)}, দুপুর ${cnt(m.slots.d)}, রাত ${cnt(m.slots.r)}।\nমেসে দিয়েছেন ৳${money(m.mess)}, ${m.messDue > 0 ? 'বাকি ৳' + money(m.messDue) : m.messDue < 0 ? 'বেশি দেওয়া আছে ৳' + money(-m.messDue) : 'কোনো বাকি নেই'}।`;
  if (X('পরামর্শ|বুদ্ধি|কমাব|কমানো|বাঁচা|জমাব|জমানো').test(q)) return advice(S, today);
  if (X('খাবার|খাওয়া').test(q)) return `${M} খাবারে মোট ৳${money(m.foodAll)}। মেসের মিল ৳${money(m.mealCost)}, বাইরের খাবার ৳${money(m.by.food || 0)}।`;
  if (X('আজ').test(q)) { const x = m.days[today] || { exp: 0, meal: 0, n: 0 }; return `আজ খরচ ৳${money(x.exp)}, মিল ${cnt(x.n)}টি (৳${money(x.meal)})। মোট ৳${money(x.exp + x.meal)}।`; }
  const c = cats(S).find(c => q.includes(N(c.n).toLowerCase())) || (KW.map(k => X(k[1]).test(q) && cat(S, k[0])).find(Boolean));
  if (c) return `${M} "${c.n}" খাতে খরচ ৳${money(m.by[c.id] || 0)}।`;
  if (X('বেশি').test(q)) return top.length ? `${M} সবচেয়ে বেশি গেছে ${nm(top[0][0])}-এ: ৳${money(top[0][1])}।` + (top[1] ? `\nতারপর ${nm(top[1][0])}: ৳${money(top[1][1])}।` : '') : `${M} এখনো কোনো খরচ লেখা নেই।`;
  if (X('হাতে|আছে|বাকি|থাকল|বাঁচল|অবশিষ্ট').test(q)) { const s = !last && safeDay(S, today); return `${M} হাতে আছে ৳${money(m.left)}।` + (s ? `\nমাসের বাকি ${bn(s.days)} দিন দিনে ৳${money(s.per)} করে খরচ করলে চলবে।` : ''); }
  if (X('বেতন|আয়').test(q)) return `${M} বেতন ৳${money(m.salary)}, অন্য আয় ৳${money(m.otherInc)}।`;
  if (X('মানুষ|কাকে').test(q)) return `${M} মানুষকে দিয়েছেন মোট ৳${money(m.toPeople)}।`;
  if (X('খরচ|সারাংশ|হিসাব|গেল|গেছে|কেমন').test(q)) return `${M} মোট খরচ ৳${money(m.spent)}।` + (top.length ? '\n' + top.slice(0, 5).map(x => `${nm(x[0])}: ৳${money(x[1])}`).join('\n') : '') + `\n\nমানুষকে দিয়েছেন ৳${money(m.toPeople)}। হাতে আছে ৳${money(m.left)}।`;
  return null;
}
function advice(S, today) {
  const ym = today.slice(0, 7), m = month(S, ym), l = month(S, addM(ym, -1)), out = [];
  const s = safeDay(S, today);
  if (!m.income) out.push('এ মাসের বেতন এখনো লেখা হয়নি। বেতন লিখলে দিনে কত খরচ করা যায় বলতে পারব।');
  else if (m.left < 0) out.push(`আয়ের চেয়ে ৳${money(-m.left)} বেশি বেরিয়ে গেছে।`);
  else if (s) out.push(`বাকি ${bn(s.days)} দিন দিনে ৳${money(s.per)}-এর মধ্যে থাকুন${s.bills ? ' (বাকি বিল ৳' + money(s.bills) + ' আলাদা রেখে)' : ''}।`);
  for (const id in S.budgets) { const b = S.budgets[id], u = m.by[id] || 0; if (b && u > b) out.push(`${cat(S, id).n}: বাজেটের চেয়ে ৳${money(u - b)} বেশি হয়েছে।`); else if (b && u >= b * .8) out.push(`${cat(S, id).n}: বাজেটের আর ৳${money(b - u)} বাকি।`); }
  const el = +today.slice(8) / dim(ym);
  let w = null; for (const id in m.by) { const g = m.by[id] - (l.by[id] || 0) * el; if (l.by[id] && id !== 'rent' && g > 100 && (!w || g > w[1])) w = [id, g]; }
  if (w) out.push(`"${cat(S, w[0]).n}" খাতে গত মাসের এই সময়ের তুলনায় আনুমানিক ৳${money(Math.round(w[1]))} বেশি খরচ হচ্ছে।`);
  if ((m.by.food || 0) > m.mealCost * .5 && m.by.food > 300) out.push(`বাইরের খাবারে ৳${money(m.by.food)} গেছে, যা মেসের প্রায় ${bn(Math.floor(m.by.food / S.set.rate))}টি মিলের সমান।`);
  const g = people(S).filter(p => p.net > 0).reduce((a, p) => a + p.net, 0);
  if (g > 0) out.push(`মানুষের কাছে ৳${money(g)} পাওনা আছে। তাগাদা দিলে হাতে টাকা বাড়বে।`);
  return out.length ? out.join('\n\n') : 'হিসাব ঠিকঠাক চলছে। আরও কিছুদিন লিখলে ভালো পরামর্শ দিতে পারব।';
}
g.Core = { N, bn, en, money, cnt, num, r2, iso, dt, addD, addM, dim, MON, DAY, mName, dName, CATS, cats, cat, blank, mealN, month, messTotal, people, billPaid, safeDay, parse, ask, advice };
if (typeof module !== 'undefined') module.exports = g.Core;
})(typeof window !== 'undefined' ? window : globalThis);
