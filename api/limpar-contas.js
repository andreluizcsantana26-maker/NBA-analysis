import { handleSchedule } from '@vercel/schedules';
import { limparContas } from '../lib/limpar-contas.js';

/* roda sozinho a cada hora (vercel.json → schedules) */
export const POST = handleSchedule(async () => {
  try {
    const res = await limparContas();
    console.log('[api/limpar-contas]', JSON.stringify(res));
  } catch (err) {
    console.error('[api/limpar-contas]', err);
    throw err;
  }
});
