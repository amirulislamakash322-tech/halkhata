// হালখাতার মুন্সি: Cloudflare Workers AI. Binding: AI. Secret: APP_KEY (কমপক্ষে ২৪ অক্ষর)
const MODEL = '@cf/google/gemma-4-26b-a4b-it', FALLBACK = '@cf/qwen/qwen3-30b-a3b-fp8';
const SYS = `তুমি "মুন্সি", বাংলাদেশের একজন চাকরিজীবীর ব্যক্তিগত হিসাবের সহকারী। সহজ চলিত বাংলায়, সর্বোচ্চ ৬ বাক্যে উত্তর দাও। টাকার অঙ্ক শুধু দেওয়া ডেটা থেকে নেবে, বানাবে না। ডেটায় না থাকলে বলো যে খাতায় নেই। বিনিয়োগ, ঋণ বা আইনি বিষয়ে নিশ্চিত রায় দেবে না। কোনো পাসওয়ার্ড চাইবে না। মার্কডাউন ব্যবহার করবে না।`;
const H = { 'Access-Control-Allow-Origin': 'https://appassets.androidplatform.net', 'Access-Control-Allow-Headers': 'Content-Type, Authorization', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Cache-Control': 'no-store' };
const out = (o, status = 200) => Response.json(o, { status, headers: H });
async function same(a, b) { const e = new TextEncoder(), [x, y] = await Promise.all([a, b].map(s => crypto.subtle.digest('SHA-256', e.encode(s)))); const p = new Uint8Array(x), q = new Uint8Array(y); let d = 0; for (let i = 0; i < 32; i++) d |= p[i] ^ q[i]; return d === 0; }
export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { headers: H });
    if (req.method !== 'POST') return out({ error: 'method' }, 405);
    if (!env.APP_KEY || env.APP_KEY.length < 24) return out({ error: 'setup' }, 500);
    if (!(await same((req.headers.get('Authorization') || '').replace(/^Bearer /, ''), env.APP_KEY))) return out({ error: 'key' }, 401);
    const raw = await req.text(); if (raw.length > 8000) return out({ error: 'size' }, 413);
    let b; try { b = JSON.parse(raw); } catch { return out({ error: 'json' }, 400); }
    const q = String(b.q || '').slice(0, 600); if (!q) return out({ error: 'empty' }, 400);
    const messages = [{ role: 'system', content: SYS }, { role: 'user', content: `এ মাসের হিসাব (টাকায়): ${JSON.stringify(b.data || {}).slice(0, 3000)}\n\nপ্রশ্ন: ${q}` }];
    let limit = false;
    for (const m of [MODEL, FALLBACK]) try {
      const r = await env.AI.run(m, { messages, max_tokens: 900 });
      const t = String(r?.response ?? r?.choices?.[0]?.message?.content ?? '').replace(/<think>[\s\S]*?<\/think>/g, '').trim();
      if (t) return out({ reply: t });
    } catch (e) { if (/neuron|allocation|limit|429|4006/i.test(String(e))) limit = true; }
    return out({ error: limit ? 'limit' : 'ai' }, limit ? 429 : 502);
  }
};
