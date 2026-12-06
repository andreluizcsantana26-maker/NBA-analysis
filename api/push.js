import { metric } from '@vercel/functions';
import { saveSubscription, removeSubscription, sendPushToRecord } from '../lib/push-core.js';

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

    let testSent = false;
    if (body.test === true) {
      const en = record.lang === 'en';
      const hasFavs =
        record.prefs.futGames.length +
          record.prefs.futTeams.length +
          record.prefs.nbaGames.length +
          record.prefs.nbaTeams.length >
        0;
      const res = await sendPushToRecord(record, {
        title: en ? 'StatsZone · Alerts enabled!' : 'StatsZone · Alertas ativados!',
        body: hasFavs
          ? en
            ? 'You will receive alerts for your favorited games and teams even with the app closed.'
            : 'Você receberá alertas dos seus jogos e times favoritos mesmo com o app fechado.'
          : en
            ? 'Star (★) any game or team to get live alerts even with the app closed.'
            : 'Favorite (★) qualquer jogo ou time para receber alertas mesmo com o app fechado.',
        icon: '/icon-192.png',
        tag: 'sz-welcome',
        url: './'
      });
      testSent = Boolean(res.ok);
    }

    metric('push.subscription', 1, {
      action: body.test ? 'subscribe_test' : 'sync',
      outcome: 'success'
    });
    return Response.json({ ok: true, id: record.id, testSent });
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
