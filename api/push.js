import { metric } from '@vercel/functions';
import { saveSubscription, removeSubscription, runPushTick } from '../lib/push-core.js';
import { verifyIdToken } from '../middleware.js';

const PROJECT_ID = 'stats-zone-bdb07';
/* só quem está logado (cookie sz_t com token válido do Firebase) pode cadastrar avisos */
async function logado(request) {
  const c = request.headers.get('cookie') || '';
  let tok = '';
  for (const part of c.split(';')) { const i = part.indexOf('='); if (i > 0 && part.slice(0, i).trim() === 'sz_t') tok = part.slice(i + 1).trim(); }
  try { return (await verifyIdToken(tok, PROJECT_ID)) || null; } catch { return null; }
}
/* sócios que podem receber os avisos de venda (Vercel: ADMIN_EMAILS = e-mails separados por vírgula) */
function socio(user) {
  const lista = String(process.env.ADMIN_EMAILS || '').toLowerCase().split(/[,;\s]+/).filter(Boolean);
  const e = String(user && user.email || '').toLowerCase();
  return Boolean(e) && lista.includes(e);
}

export async function GET(request) {
  if (request && new URL(request.url).searchParams.has('socio')) {
    const u = await logado(request);
    return Response.json({ socio: socio(u) }, { headers: { 'Cache-Control': 'private, no-store' } });
  }
  const publicKey = process.env.VAPID_PUBLIC_KEY || '';
  return Response.json(
    { ok: Boolean(publicKey), publicKey },
    { headers: { 'Cache-Control': 'public, max-age=300' } }
  );
}

export async function POST(request) {
  const t0 = performance.now();
  try {
    const user = await logado(request);
    if (!user) return Response.json({ ok: false, error: 'login_required' }, { status: 401 });
    const body = await request.json();
    const prefs = { ...(body.prefs || {}) };
    if (prefs.vendas === true && !socio(user)) prefs.vendas = false;
    const sub = body && body.subscription;
    if (!sub || typeof sub.endpoint !== 'string' || !sub.keys?.p256dh || !sub.keys?.auth) {
      return Response.json({ ok: false, error: 'invalid_subscription' }, { status: 400 });
    }

    const record = await saveSubscription({
      subscription: sub,
      prefs,
      lang: body.lang
    });

    // sininho novo: o servidor já registra o jogo agora (o que acontecer daqui pra frente vira aviso,
    // mesmo que a próxima rodada automática demore)
    if (record.prefs.bellFut.length + record.prefs.bellNba.length > 0) {
      try { await runPushTick('save'); } catch (err) { console.error('[api/push prime]', err); }
    }

    const testSent = false;
    const testError = null;
    // sem notificação de boas-vindas ao ligar o sininho (pedido da equipe)

    metric('push.subscription', 1, {
      action: body.test ? 'subscribe_test' : 'sync',
      outcome: 'success'
    });
    return Response.json({ ok: true, id: record.id, testSent, testError, bells: record.prefs.bellFut.length + record.prefs.bellNba.length, vendas: record.prefs.vendas });
  } catch (err) {
    console.error('[api/push POST]', err);
    metric('push.subscription', 1, { action: 'upsert', outcome: 'error' });
    return Response.json({ ok: false, error: 'server_error' }, { status: 500 });
  } finally {
    metric('push.subscription_ms', Math.round(performance.now() - t0), { method: 'POST' });
  }
}

export async function DELETE(request) {
  try {
    const body = await request.json();
    if (!body || typeof body.endpoint !== 'string') {
      return Response.json({ ok: false, error: 'missing_endpoint' }, { status: 400 });
    }
    await removeSubscription(body.endpoint);
    metric('push.subscription', 1, { action: 'delete', outcome: 'success' });
    return Response.json({ ok: true });
  } catch (err) {
    console.error('[api/push DELETE]', err);
    metric('push.subscription', 1, { action: 'delete', outcome: 'error' });
    return Response.json({ ok: false, error: 'server_error' }, { status: 500 });
  }
}
