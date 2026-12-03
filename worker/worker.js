// Optimizard — boîtes concours @optimizard.net
// Reçoit les mails (Email Routing « catch-all » → ce Worker) et les sert à l'appli.
import PostalMime from 'postal-mime';

const TTL_MSG = 60 * 60 * 24 * 30;          // mails gardés 30 jours
const DOMAIN = 'optimizard.net';
// clé admin : secret ADMIN_KEY du Worker

const enc = new TextEncoder();
async function sha(s) { const h = await crypto.subtle.digest('SHA-256', enc.encode(s)); return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join(''); }
function rnd(n, abc = 'abcdefghjkmnpqrstuvwxyz23456789') { const a = crypto.getRandomValues(new Uint8Array(n)); return [...a].map(x => abc[x % abc.length]).join(''); }
function hex(n) { return [...crypto.getRandomValues(new Uint8Array(n))].map(b => b.toString(16).padStart(2, '0')).join(''); }
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'access-control-allow-origin': '*' } });
function slug(s) { return (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 12) || 'flemmard'; }

const WIN = /(f[ée]licitations|vous avez gagn[ée]|tu as gagn[ée]|vous avez remport|tu as remport|heureux gagnant|heureuse gagnante|d[ée]sign[ée]e? gagnant|votre lot|ton lot|vous [êe]tes l'un des gagnants|tu fais partie des gagnants)/i;
const NOTWIN = /(tentez de gagner|tente de gagner|n'avez pas gagn|pas gagn[ée] cette fois|malheureusement)/i;
const CONFIRM = /(confirm|valid|activ|v[ée]rif|verify|activate)/i;
const UNSUB = /(unsubscribe|d[ée]sinscri|d[ée]sabonn|preferences|pr[ée]f[ée]rences)/i;

function extractLinks(html, text) {
  const out = []; const seen = new Set();
  const re = /<a\b[^>]*href\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi; let m;
  while ((m = re.exec(html || '')) && out.length < 40) {
    const url = m[1].replace(/&amp;/g, '&'); const label = m[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80);
    if (!/^https?:/i.test(url) || seen.has(url)) continue; seen.add(url); out.push({ url, label });
  }
  for (const u of (text || '').match(/https?:\/\/[^\s<>"')]+/g) || []) { if (!seen.has(u) && out.length < 40) { seen.add(u); out.push({ url: u, label: '' }); } }
  return out;
}
function confirmLinks(links) {
  return links.filter(l => (CONFIRM.test(l.label) || CONFIRM.test(l.url)) && !UNSUB.test(l.label + ' ' + l.url)).slice(0, 3);
}

async function auth(req, env) {
  const alias = (req.headers.get('x-alias') || '').toLowerCase(); const key = req.headers.get('x-key') || '';
  if (!alias || !key) return null;
  const a = await env.MAIL.get('a:' + alias, 'json');
  if (!a || a.h !== await sha(key)) return null;
  return alias;
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url); const p = url.pathname;
    if (req.method === 'OPTIONS') return new Response(null, { headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': 'GET,POST,DELETE' } });
    if (p === '/' ) return json({ ok: true, service: 'optimizard-mail' });

    if (p === '/register' && req.method === 'POST') {
      const ip = req.headers.get('cf-connecting-ip') || 'x'; const rk = 'rl:' + ip;
      const n = parseInt(await env.MAIL.get(rk) || '0'); if (n >= 10) return json({ error: 'Trop de créations, réessaie plus tard.' }, 429);
      await env.MAIL.put(rk, String(n + 1), { expirationTtl: 3600 });
      let body = {}; try { body = await req.json(); } catch { }
      let alias;
      for (let i = 0; i < 5; i++) { alias = slug(body.name) + '.' + rnd(4); if (!(await env.MAIL.get('a:' + alias))) break; }
      const key = hex(24);
      await env.MAIL.put('a:' + alias, JSON.stringify({ h: await sha(key), c: Date.now() }));
      return json({ address: alias + '@' + DOMAIN, alias, key });
    }

    if (p === '/inbox' && req.method === 'GET') {
      const alias = await auth(req, env); if (!alias) return json({ error: 'auth' }, 401);
      const l = await env.MAIL.list({ prefix: 'm:' + alias + ':', limit: 100 });
      return json({ messages: l.keys.map(k => ({ id: k.name.split(':').slice(2).join(':'), ...k.metadata })) });
    }

    if (p === '/msg') {
      const alias = await auth(req, env); if (!alias) return json({ error: 'auth' }, 401);
      const k = 'm:' + alias + ':' + (url.searchParams.get('id') || '');
      if (req.method === 'DELETE') { await env.MAIL.delete(k); return json({ ok: true }); }
      const m = await env.MAIL.get(k, 'json'); return m ? json(m) : json({ error: 'not found' }, 404);
    }

    if (p === '/account' && req.method === 'DELETE') {
      const alias = await auth(req, env); if (!alias) return json({ error: 'auth' }, 401);
      let cursor; do { const l = await env.MAIL.list({ prefix: 'm:' + alias + ':', cursor }); for (const k of l.keys) await env.MAIL.delete(k.name); cursor = l.list_complete ? null : l.cursor; } while (cursor);
      await env.MAIL.delete('a:' + alias); return json({ ok: true });
    }

    if (p === '/report' && req.method === 'POST') {
      let b = {}; try { b = await req.json(); } catch { }
      const r = { id: String(b.id || '').slice(0, 80), url: String(b.url || '').slice(0, 300), reason: String(b.reason || '').slice(0, 40), note: String(b.note || '').slice(0, 300), at: new Date().toISOString() };
      await env.MAIL.put('r:' + Date.now() + ':' + rnd(4), JSON.stringify(r), { expirationTtl: 60 * 60 * 24 * 90 });
      return json({ ok: true });
    }

    if (p === '/reports' && env.ADMIN_KEY && url.searchParams.get('admin') === env.ADMIN_KEY) {
      const l = await env.MAIL.list({ prefix: 'r:', limit: 200 }); const out = [];
      for (const k of l.keys) out.push(await env.MAIL.get(k.name, 'json'));
      return json({ reports: out });
    }
    return json({ error: 'not found' }, 404);
  },

  async email(message, env) {
    const to = (message.to || '').toLowerCase(); const alias = to.split('@')[0];
    if (!(await env.MAIL.get('a:' + alias))) { message.setReject('Adresse inconnue'); return; }
    const raw = await new Response(message.raw).arrayBuffer();
    const e = await PostalMime.parse(raw);
    const text = (e.text || '').slice(0, 20000); const html = (e.html || '').slice(0, 150000);
    const links = extractLinks(html, text); const conf = confirmLinks(links);
    const subject = (e.subject || '(sans objet)').slice(0, 200);
    const plain = text || html.replace(/<style[\s\S]*?<\/style>/gi, '').replace(/<[^>]+>/g, ' ');
    const win = WIN.test(subject + ' ' + plain.slice(0, 3000)) && !NOTWIN.test(subject);
    const now = Date.now(); const id = String(9999999999999 - now).padStart(13, '0') + ':' + rnd(4);
    const fromName = (e.from && (e.from.name || e.from.address)) || message.from;
    const meta = { f: fromName.slice(0, 60), s: subject.slice(0, 120), d: now, w: win, c: conf.length > 0, sn: plain.replace(/\s+/g, ' ').trim().slice(0, 140) };
    await env.MAIL.put('m:' + alias + ':' + id, JSON.stringify({ id, from: e.from?.address || message.from, fromName, subject, date: now, text, html, links, confirm: conf, win }), { expirationTtl: TTL_MSG, metadata: meta });
  }
};
