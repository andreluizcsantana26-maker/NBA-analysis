/* StatsZone · a própria pessoa apaga a conta (para corrigir e-mail ou CPF digitado errado).
   Apaga a ficha (usuarios/{uid}), libera o CPF (cpfs/{hash}) na hora e remove o login.
   Só apaga a conta dona do token enviado; vale também para conta com e-mail ainda não confirmado. */
import { verifyIdToken } from '../middleware.js';
import { serviceAccount, adminToken } from '../lib/fb-admin.js';

const PROJECT_ID = 'stats-zone-bdb07';
const J = (o, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

export async function POST(request) {
  const tok = (request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  let u = null;
  try { u = await verifyIdToken(tok, PROJECT_ID, undefined, undefined, { semConfirmar: true }); } catch { u = null; }
  if (!u || !u.sub) return J({ erro: 'login_required' }, 401);
  // token recente (feito nos últimos 15 min): evita usar um token velho esquecido em outro aparelho
  const now = Math.floor(Date.now() / 1000);
  if (!(u.auth_time > now - 900)) return J({ erro: 'relogin' }, 403);
  const sa = serviceAccount();
  if (!sa) return J({ erro: 'indisponivel' }, 503);
  try {
    const at = await adminToken(sa);
    const H = { authorization: 'Bearer ' + at, 'content-type': 'application/json' };
    const base = 'projects/' + sa.project_id + '/databases/(default)/documents/';
    const FS = 'https://firestore.googleapis.com/v1/' + base;
    const uid = u.sub;
    const writes = [{ delete: base + 'usuarios/' + uid }];
    const r = await fetch(FS + 'usuarios/' + uid, { headers: H });
    if (r.ok) {
      const d = await r.json();
      const cpf = d.fields && d.fields.cpf && d.fields.cpf.stringValue || '';
      if (/^[0-9a-f]{64}$/.test(cpf)) {
        const c = await fetch(FS + 'cpfs/' + cpf, { headers: H });
        const cd = c.ok ? await c.json() : null;
        if (cd && cd.fields && cd.fields.uid && cd.fields.uid.stringValue === uid) writes.push({ delete: base + 'cpfs/' + cpf });
      }
    }
    const w = await fetch(FS.replace(/\/documents\/$/, '/documents:commit'), { method: 'POST', headers: H, body: JSON.stringify({ writes }) });
    if (!w.ok) return J({ erro: 'falhou' }, 502);
    const del = await fetch('https://identitytoolkit.googleapis.com/v1/projects/' + sa.project_id + '/accounts:delete', { method: 'POST', headers: H, body: JSON.stringify({ localId: uid }) });
    if (!del.ok) return J({ erro: 'falhou' }, 502);
    return J({ ok: true });
  } catch (e) {
    return J({ erro: 'falhou' }, 502);
  }
}
