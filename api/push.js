import { metric } from '@vercel/functions';
import { saveSubscription, removeSubscription, sendPushToRecord, runPushTick } from '../lib/push-core.js';

export async function GET() {
  const publicKey = process.env.VAPID_PUBLIC_KEY || '';
  return Response.json(
    { ok: Boolean(publicKey), publicKey },
    { headers: { 'Cache-Control': 'public, max-age=300' } }
  );
}

export async function POST(request) {
  const t0 = performance.now();
  try {
    const body = await request.json();
    const sub = body && body.subscription;
    if (!sub || typeof sub.endpoint !== 'string' || !sub.keys?.p256dh || !sub.keys?.auth) {
      return Response.json({ ok: false, error: 'invalid_subscription' }, { status: 400 });
    }

    const record = await saveSubscription({
      subscription: sub,
      prefs: body.prefs || {},
      lang: body.lang
    });

    // sininho novo: o servidor já registra o jogo agora (o que acontecer daqui pra frente vira aviso,
    // mesmo que a próxima rodada automática demore)
    if (record.prefs.bellFut.length + record.prefs.bellNba.length > 0) {
      try { await runPushTick('save'); } catch (err) { console.error('[api/push prime]', err); }
    }

    let testSent = false;
    let testError = null;
    if (body.test === true) {
      const en = record.lang === 'en';
      const n = record.prefs.bellFut.length + record.prefs.bellNba.length;
      const res = await sendPushToRecord(record, {
        title: en ? '🔔 StatsZone · Alerts on' : '🔔 StatsZone · Notificações ativadas',
        body: en
          ? `You will get alerts for ${n === 1 ? 'this game' : 'the ' + n + ' games with the bell on'}, even with the app closed.`
          : `Você vai receber os avisos ${n === 1 ? 'deste jogo' : 'dos ' + n + ' jogos com sininho'}, mesmo com o app fechado.`,
        icon: '/icon-192.png',
        tag: 'sz-welcome',
        url: './'
      });
      testSent = Boolean(res.ok);
      if (!res.ok) testError = res.expired ? 'expired' : String(res.error || 'send_failed');
    }

    metric('push.subscription', 1, {
      action: body.test ? 'subscribe_test' : 'sync',
      outcome: 'success'
    });
    return Response.json({ ok: true, id: record.id, testSent, testError, bells: record.prefs.bellFut.length + record.prefs.bellNba.length });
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
