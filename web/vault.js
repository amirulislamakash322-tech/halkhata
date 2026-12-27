/* পাসওয়ার্ডের ঘর। AES-256-GCM; চাবি তৈরি হয় পিন থেকে (PBKDF2-SHA256, ৬ লাখ বার) এবং তার ওপর ফোনের Keystore চাবি দিয়ে আরেক স্তর। */
(function () {
'use strict';
const ITER = 600000, te = new TextEncoder(), td = new TextDecoder(), sub = crypto.subtle;
const b64 = u => { let s = ''; u = new Uint8Array(u); for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s); };
const un = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const rnd = n => crypto.getRandomValues(new Uint8Array(n));
async function kek(secret, salt, iter) {
  const k = await sub.importKey('raw', te.encode(secret), 'PBKDF2', false, ['deriveKey']);
  return sub.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: iter }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function seal(key, bytes) { const iv = rnd(12); return { iv: b64(iv), ct: b64(await sub.encrypt({ name: 'AES-GCM', iv }, key, bytes)) }; }
async function open(key, o) { return new Uint8Array(await sub.decrypt({ name: 'AES-GCM', iv: un(o.iv) }, key, un(o.ct))); }
const aes = raw => sub.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
const HK = () => window.HK;
const dev = { wrap: s => HK() ? HK().ksWrap(s) : '', unwrap: s => HK().ksUnwrap(s) };
let raw = null, key = null, items = null;
const V = {
  get open() { return !!key; }, get items() { return items; }, get rawB64() { return raw && b64(raw); }, b64, un,
  async wrapPin(pin) {
    const salt = rnd(16), w = JSON.stringify(await seal(await kek(pin, salt, ITER), raw));
    const d = dev.wrap(w); return { salt: b64(salt), iter: ITER, dev: !!d, w: d || w };
  },
  async create(pin, its) { raw = rnd(32); key = await aes(raw); items = its || []; return { pin: await V.wrapPin(pin), box: await V.box(), bio: '', fail: 0, until: 0 }; },
  async unlock(v, pin) {
    let w = v.pin.w; if (v.pin.dev) { w = HK() ? dev.unwrap(w) : ''; if (!w) throw new Error('device'); }
    let r; try { r = await open(await kek(pin, un(v.pin.salt), v.pin.iter), JSON.parse(w)); } catch (e) { throw new Error('pin'); }
    await V.withRaw(v, r);
  },
  async withRaw(v, r) { const k = await aes(r); const it = JSON.parse(td.decode(await open(k, v.box))); raw = r; key = k; items = it; },
  async box() { return seal(key, te.encode(JSON.stringify(items))); },
  lock() { if (raw) raw.fill(0); raw = key = items = null; },
  /* ব্যাকআপ ফাইল: আলাদা পাসওয়ার্ড দিয়ে পুরোটা এনক্রিপ্ট */
  async backup(obj, pass) { const salt = rnd(16); return JSON.stringify({ app: 'halkhata', v: 1, salt: b64(salt), iter: ITER, ...(await seal(await kek(pass, salt, ITER), te.encode(JSON.stringify(obj)))) }); },
  async restore(txt, pass) {
    let o; try { o = JSON.parse(txt); } catch (e) { throw new Error('file'); }
    if (!o || o.app !== 'halkhata' || !(o.iter >= 1e5 && o.iter <= 5e6)) throw new Error('file');
    try { return JSON.parse(td.decode(await open(await kek(pass, un(o.salt), o.iter), o))); } catch (e) { throw new Error('pass'); }
  },
  gen(n) { const A = 'abcdefghijkmnpqrstuvwxyz', B = 'ABCDEFGHJKLMNPQRSTUVWXYZ', D = '23456789', Y = '@#%&*!?', all = A + B + D + Y;
    const pick = s => { let x; const lim = 256 - 256 % s.length; do x = rnd(1)[0]; while (x >= lim); return s[x % s.length]; };
    const o = [pick(A), pick(B), pick(D), pick(Y)]; while (o.length < n) o.push(pick(all));
    for (let i = o.length - 1; i > 0; i--) { let x; const lim = 256 - 256 % (i + 1); do x = rnd(1)[0]; while (x >= lim); x %= i + 1; [o[i], o[x]] = [o[x], o[i]]; } return o.join(''); },
  strength(p) { if (!p) return 0; let s = 0; if (p.length >= 8) s++; if (p.length >= 12) s++; if (/[a-z]/.test(p) && /[A-Z]/.test(p)) s++; if (/\d/.test(p) && /[^\w]/.test(p)) s++; if (/^\d+$/.test(p) || /(.)\1{3}|12345|qwert|password/i.test(p) || p.length < 8) s = Math.min(s, 1); return Math.max(1, s); }
};
window.Vault = V;
})();
