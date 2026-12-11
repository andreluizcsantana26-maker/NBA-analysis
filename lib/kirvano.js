/* StatsZone · aviso automático da Kirvano (webhook)
   A Kirvano chama /api/kirvano a cada evento de venda ou assinatura.
   - venda aprovada / assinatura renovada  -> assinantes/{email}.ativo = true  (libera o app)
   - reembolso / chargeback / cancelamento -> assinantes/{email}.ativo = false (volta a bloquear)
   - outros eventos (pix gerado, boleto, recusado…) só ficam registrados
   Cada evento fica guardado em kirvano_eventos (só o administrador lê) e os sócios
   recebem um aviso no celular. O formato exato do JSON da Kirvano não é suposto:
   o e-mail e o nome do evento são procurados em qualquer lugar do corpo. */
import { serviceAccount, adminToken } from './fb-admin.js';

const LIBERAR = /APPROVED|APROVAD|PAID|PAGO|RENEW|RENOVAD|COMPLETE|ACTIVE|ATIV/;
const BLOQUEAR = /REFUND|REEMBOLS|CHARGEBACK|ESTORN|CANCEL|EXPIRED|EXPIRAD|OVERDUE|ATRASAD|INACTIVE|SUSPEN/;
const NAO = /REFUS|RECUSAD|DECLIN|FAIL|GENERATED|GERAD|PENDING|PENDENT|WAITING|AGUARD|ABANDON|CREATED/;

export function nomeEvento(b) {
  if (!b || typeof b !== 'object') return '';
  const c = [b.event, b.evento, b.type, b.event_type, b.eventType, b.status, b.sale_status, b.data && b.data.event, b.data && b.data.status];
  for (const x of c) if (typeof x === 'string' && x.trim()) return x.trim().slice(0, 80);
  return '';
}

export function acaoDo(evento) {
  const e = String(evento || '').toUpperCase();
  if (!e) return 'nada';
  if (BLOQUEAR.test(e)) return 'bloquear';
  if (NAO.test(e)) return 'nada';
  if (LIBERAR.test(e)) return 'liberar';
  return 'nada';
}

const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,24}$/;
/* e-mail do comprador: prefere customer/buyer/client; senão o primeiro campo "email" válido */
export function acharEmail(b) {
  const pref = [b && b.customer, b && b.buyer, b && b.client, b && b.cliente, b && b.comprador, b && b.data && b.data.customer, b && b.data && b.data.buyer];
  for (const o of pref) if (o && typeof o.email === 'string' && EMAIL_RE.test(o.email.trim())) return o.email.trim().toLowerCase();
  let achou = '';
  const ver = (o, d) => {
    if (achou || !o || typeof o !== 'object' || d > 6) return;
    for (const [k, v] of Object.entries(o)) {
      if (achou) return;
      if (typeof v === 'string' && /mail/i.test(k) && !/producer|produtor|seller|vendedor|affiliate|afiliad/i.test(k) && EMAIL_RE.test(v.trim())) { achou = v.trim().toLowerCase(); return; }
      if (v && typeof v === 'object' && !/producer|produtor|seller|vendedor|affiliate|afiliad/i.test(k)) ver(v, d + 1);
    }
  };
  ver(b, 0);
  return achou;
}

/* valor da venda, só para mostrar no aviso (se não achar, fica vazio) */
export function acharValor(b) {
  const c = [b && b.total_price, b && b.price, b && b.amount, b && b.value, b && b.valor, b && b.sale && b.sale.total_price, b && b.data && b.data.total_price];
  for (const x of c) {
    if (typeof x === 'string' && /\d/.test(x)) return x.trim().slice(0, 20);
    if (typeof x === 'number' && x > 0) return 'R$ ' + (x >= 1000 && Number.isInteger(x) ? x / 100 : x).toFixed(2).replace('.', ',');
  }
  return '';
}

export function tokenConfere(request, body, segredo) {
  if (!segredo) return false;
  const u = new URL(request.url);
  const h = request.headers;
  const cand = [u.searchParams.get('t'), u.searchParams.get('token'), h.get('x-kirvano-token'), h.get('x-webhook-token'), h.get('token'),
    (h.get('authorization') || '').replace(/^Bearer\s+/i, ''), body && body.token, body && body.webhook_token];
  return cand.some((x) => typeof x === 'string' && x.length >= 12 && x === segredo);
}

const V = (v) => typeof v === 'boolean' ? { booleanValue: v } : { stringValue: String(v) };

export async function registrar({ evento, acao, email, valor, chaves }, { fetchImpl = fetch, sa = serviceAccount(), token } = {}) {
  if (!sa) throw new Error('sem FIREBASE_SA');
  const tok = token || await adminToken(sa);
  const H = { authorization: 'Bearer ' + tok, 'content-type': 'application/json' };
  const base = 'projects/' + sa.project_id + '/databases/(default)/documents/';
  const agora = new Date().toISOString();
  const writes = [];
  if (email && acao !== 'nada') {
    writes.push({
      update: {
        name: base + 'assinantes/' + email,
        fields: { ativo: V(acao === 'liberar'), origem: V('kirvano'), evento: V(evento), atualizado: { timestampValue: agora } }
      },
      updateMask: { fieldPaths: ['ativo', 'origem', 'evento', 'atualizado'] }
    });
  }
  const id = agora.replace(/[^0-9]/g, '').slice(0, 17) + '-' + Math.random().toString(36).slice(2, 8);
  writes.push({
    update: {
      name: base + 'kirvano_eventos/' + id,
      fields: { evento: V(evento || '(sem nome)'), acao: V(acao), email: V(email || ''), valor: V(valor || ''), campos: V((chaves || []).join(', ').slice(0, 400)), recebido: { timestampValue: agora } }
    }
  });
  const r = await fetchImpl('https://firestore.googleapis.com/v1/' + base.replace(/documents\/$/, 'documents:commit'), {
    method: 'POST', headers: H, body: JSON.stringify({ writes })
  });
  if (!r.ok) throw new Error('firestore ' + r.status);
  return { ok: true };
}

export function mensagemSocios({ acao, email, valor, evento }) {
  if (acao === 'liberar' && /RENEW|RENOVA/i.test(evento)) return { title: '🔁 Assinatura renovada', body: [valor, email].filter(Boolean).join(' · ') || evento };
  if (acao === 'liberar') return { title: '💰 Nova venda no StatsZone!', body: [valor, email].filter(Boolean).join(' · ') || evento };
  if (acao === 'bloquear') return { title: '⚠️ Assinatura encerrada', body: [email, evento].filter(Boolean).join(' · ') };
  return null;
}
