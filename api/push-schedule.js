import { handleSchedule } from '@vercel/schedules';
import { metric } from '@vercel/functions';
import { runPushTick } from '../lib/push-core.js';

export const POST = handleSchedule(async (metadata) => {
  const t0 = performance.now();
  try {
    const res = await runPushTick('schedule', metadata?.executionId || '');
    metric('push.tick', res.sent || 0, { trigger: 'schedule', outcome: 'success' });
  } catch (err) {
    console.error('[api/push-schedule]', err);
    metric('push.tick', 1, { trigger: 'schedule', outcome: 'error' });
    throw err;
  } finally {
    metric('push.tick_ms', Math.round(performance.now() - t0), { trigger: 'schedule' });
  }
});
