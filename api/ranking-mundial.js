import { rankingMundial } from '../lib/ranking-mundial.js';

/* Ranking mundial do ano (gols, assistências e participações). Fica guardado no cache por 6 horas. */
export async function GET(request) {
  const u = new URL(request.url);
  const ano = Math.min(2100, Math.max(2020, parseInt(u.searchParams.get('ano') || '2026', 10) || 2026));
  try {
    const r = await rankingMundial({ ano });
    return new Response(JSON.stringify(r), {
      headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, s-maxage=21600, stale-while-revalidate=86400' }
    });
  } catch (e) {
    return new Response(JSON.stringify({ erro: 'falhou' }), { status: 502, headers: { 'content-type': 'application/json' } });
  }
}
