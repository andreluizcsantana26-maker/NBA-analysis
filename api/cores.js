import { coresTimes } from '../lib/ranking-elo.js';

/* Cores de todos os times (camisas genéricas). Fica guardado no cache por 1 dia. */
export async function GET() {
  try {
    const r = await coresTimes({ ano: 2026 });
    return new Response(JSON.stringify(r), { headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, s-maxage=86400, stale-while-revalidate=604800' } });
  } catch (e) {
    return new Response('{}', { status: 502, headers: { 'content-type': 'application/json' } });
  }
}
