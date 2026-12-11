/* StatsZone · endereço que a Kirvano chama a cada venda/assinatura.
   Configurar na Kirvano: https://statszone.vercel.app/api/kirvano?t=SEGREDO
   O SEGREDO fica na Vercel em KIRVANO_TOKEN (nunca no código). */
import { nomeEvento, acaoDo, acharEmail, acharValor, tokenConfere, registrar, mensagemSocios } from '../lib/kirvano.js';
import { pushVendas } from '../lib/push-core.js';

const J = (o, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

export async function GET() {
  return J({ ok: true, pronto: Boolean(process.env.KIRVANO_TOKEN) });
}

export async function POST(request) {
  const segredo = process.env.KIRVANO_TOKEN || '';
  if (!segredo) return J({ ok: false, erro: 'nao_configurado' }, 503);
  let body = null;
  try {
    const txt = await request.text();
    if (txt.length > 200000) return J({ ok: false, erro: 'grande' }, 413);
    body = txt ? JSON.parse(txt) : {};
  } catch { return J({ ok: false, erro: 'json' }, 400); }
  if (!tokenConfere(request, body, segredo)) return J({ ok: false, erro: 'token' }, 401);

  const evento = nomeEvento(body);
  const acao = acaoDo(evento);
  const email = acharEmail(body);
  const valor = acharValor(body);
  try {
    await registrar({ evento, acao, email, valor, chaves: Object.keys(body || {}) });
  } catch (e) {
    console.error('[kirvano] registrar', e && e.message);
    return J({ ok: false, erro: 'firestore' }, 500); // a Kirvano tenta de novo
  }
  const msg = mensagemSocios({ acao, email, valor, evento });
  if (msg) { try { await pushVendas({ ...msg, icon: '/icon-192.png', tag: 'venda-' + Date.now(), url: '/' }); } catch (e) { console.error('[kirvano] push', e && e.message); } }
  console.log('[kirvano]', evento, acao, email ? email.replace(/^(.).*(@.*)$/, '$1***$2') : '(sem email)');
  return J({ ok: true, acao });
}
