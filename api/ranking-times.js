import { rankingClubes, rankingSelecoes } from '../lib/ranking-elo.js';

/* Rankings de clubes e de seleções (Elo calculado jogo a jogo). Fica guardado no cache por 12 horas. */
export async function GET(request) {
  const u = new URL(request.url);
  const tipo = u.searchParams.get('tipo') === 'selecoes' ? 'selecoes' : 'clubes';
  try {
    const r = tipo === 'selecoes' ? await rankingSelecoes({ ano: 2026 }) : await rankingClubes({ ano: 2026 });
    return new Response(JSON.stringify(r), {
      headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, s-maxage=43200, stale-while-revalidate=86400' }
    });
  } catch (e) {
    return new Response(JSON.stringify({ erro: 'falhou' }), { status: 502, headers: { 'content-type': 'application/json' } });
  }
}
