import { metric } from '@vercel/functions';
import { runLiveTick } from '../lib/push-core.js';

/* Rodada dos avisos ao vivo (sininho por jogo e favoritos).
   Chamada a cada ~10s (com jogo ao vivo) pelo GitHub Actions (.github/workflows/avisos-ao-vivo.yml).
   Sem segredo de propósito: o próprio servidor limita a 1 rodada a cada 8s e
   os avisos têm chave única, então chamar de novo não repete nada. */
async function handle() {
  const t0 = performance.now();
  try {
    const res = await runLiveTick();
    metric('push.tick', res.sent || 0, { trigger: 'live', outcome: res.skipped ? 'skipped' : 'success' });
    return Response.json({ ok: true, ...res }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (err) {
    console.error('[api/live-tick]', err);
    metric('push.tick', 1, { trigger: 'live', outcome: 'error' });
    return Response.json({ ok: false, error: 'tick_failed' }, { status: 500 });
  } finally {
    metric('push.tick_ms', Math.round(performance.now() - t0), { trigger: 'live' });
  }
}

export async function GET() {
  return handle();
}

export async function POST() {
  return handle();
}
