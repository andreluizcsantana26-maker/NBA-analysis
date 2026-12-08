import crypto from 'node:crypto';
import { put, get } from '@vercel/blob';

/* Canais no Brasil marcados à mão pela equipe (a fonte de dados só traz os canais dos EUA).
   GET  /api/canais            -> { map: { "nba:401937103": ["ESPN"], "ufc:600061401": ["..."] } }
   POST /api/canais {key,id,ch} -> grava os canais de um jogo/evento (precisa da senha da equipe).
   A senha é conferida pelo hash abaixo, ou pela variável CANAL_KEY na Vercel, se existir. */

const PATH = 'canais/br.json';
const HASH = '0b9b3f62fca59ee4e73ef9445103d651bfe4bfcc32ce7ee90f680c23253a10de';
export const CANAIS = ['ESPN', 'ESPN 2', 'ESPN 3', 'ESPN 4', 'Disney+', 'Prime Video', 'NBA League Pass', 'SporTV', 'Band', 'Combate', 'UFC Fight Pass', 'HBO Max', 'Paramount+', 'YouTube'];
const ID_RE = /^(nba|ufc):\d{5,12}$/;

function okKey(k) {
  k = String(k || '');
  if (!k || k.length > 200) return false;
  const env = process.env.CANAL_KEY || '';
  const eq = (a, b) => a.length === b.length && crypto.timingSafeEqual(a, b);
  if (env && eq(Buffer.from(k), Buffer.from(env))) return true;
  return eq(Buffer.from(crypto.createHash('sha256').update(k).digest('hex')), Buffer.from(HASH));
}

async function load() {
  try {
    const r = await get(PATH, { access: 'private', useCache: false });
    if (!r || !r.stream) return {};
    const j = JSON.parse(await new Response(r.stream).text());
    return j && typeof j.map === 'object' ? j.map : {};
  } catch (e) { return {}; }
}

export async function GET() {
  const map = await load();
  return Response.json({ map, canais: CANAIS }, { headers: { 'Cache-Control': 'public, s-maxage=20, stale-while-revalidate=60' } });
}

export async function POST(request) {
  let b;
  try { b = await request.json(); } catch (e) { return Response.json({ ok: false, error: 'bad_json' }, { status: 400 }); }
  if (!okKey(b && b.key)) return Response.json({ ok: false, error: 'senha' }, { status: 401 });
  const id = String(b.id || '');
  if (!ID_RE.test(id)) return Response.json({ ok: false, error: 'id' }, { status: 400 });
  const ch = [...new Set((Array.isArray(b.ch) ? b.ch : []).filter((c) => CANAIS.includes(c)))];
  const map = await load();
  if (ch.length) map[id] = { ch, at: Date.now() };
  else delete map[id];
  /* limpa marcações com mais de 120 dias */
  const lim = Date.now() - 120 * 864e5;
  for (const k of Object.keys(map)) if (!map[k] || map[k].at < lim) delete map[k];
  await put(PATH, JSON.stringify({ map }), { access: 'private', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json' });
  return Response.json({ ok: true, id, ch });
}
