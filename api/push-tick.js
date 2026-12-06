import crypto from 'node:crypto';
import { metric } from '@vercel/functions';
import { runPushTick } from '../lib/push-core.js';

function checkSecret(request) {
  const expected = process.env.CRON_SECRET || '';
  if (!expected) return false;
  const auth = request.headers.get('authorization') || '';
  const bearer = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  const queryKey = new URL(request.url).searchParams.get('key') || '';
  const candidate = bearer || queryKey;
  if (!candidate) return false;
  const a = Buffer.from(candidate);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

async function handle(request) {
  if (!checkSecret(request)) {
    return Response.json({ ok: false, error: 'unauthorized' }, { status: 401 });
  }
  const t0 = performance.now();
  try {
    const res = await runPushTick('http');
    metric('push.tick', res.sent || 0, { trigger: 'http', outcome: 'success' });
    return Response.json({ ok: true, ...res });
  } catch (err) {
    console.error('[api/push-tick]', err);
    metric('push.tick', 1, { trigger: 'http', outcome: 'error' });
    return Response.json({ ok: false, error: 'tick_failed' }, { status: 500 });
  } finally {
    metric('push.tick_ms', Math.round(performance.now() - t0), { trigger: 'http' });
  }
}

export async function GET(request) {
  return handle(request);
}

export async function POST(request) {
  return handle(request);
}
