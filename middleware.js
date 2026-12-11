/* StatsZone · portão de login no servidor (Vercel Routing Middleware)
   O app (index.html, futebol.html e shared/*) só é entregue para quem tem um
   token de login válido do Firebase no cookie "sz_t". Sem token, o servidor
   entrega a tela de login (entrar.html) no mesmo endereço; o código do app
   nem chega ao navegador.

   Fica DESLIGADO enquanto PROJECT_ID estiver vazio (o site abre normal).
   Para ligar: preencha PROJECT_ID com o "projectId" do Firebase (o mesmo de
   auth/config.js). */
import { createPublicKey, verify as rsaVerify } from 'node:crypto';
import { next, rewrite } from '@vercel/functions';
import { adminToken } from './lib/fb-admin.js';

const PROJECT_ID = 'stats-zone-bdb07';

export const config = {
  matcher: ['/', '/index.html', '/futebol.html', '/ufc.html', '/shared/:path*']
};

const CERTS_URL = 'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';
let certs = null; // { keys: { kid: KeyObject }, until: ms }

async function getKey(kid) {
  const now = Date.now();
  if (!certs || certs.until < now || !certs.keys[kid]) {
    const r = await fetch(CERTS_URL);
    if (!r.ok) throw new Error('certs ' + r.status);
    const json = await r.json();
    const m = /max-age=(\d+)/.exec(r.headers.get('cache-control') || '');
    const keys = {};
    for (const k of Object.keys(json)) keys[k] = createPublicKey(json[k]);
    certs = { keys, until: now + (m ? Math.min(+m[1], 21600) : 3600) * 1000 };
  }
  return certs.keys[kid] || null;
}

function b64json(s) { return JSON.parse(Buffer.from(s, 'base64url').toString('utf8')); }

/* Verifica um ID token do Firebase (regras oficiais: RS256, kid conhecido,
   aud/iss do projeto, exp/iat válidos, sub presente) + e-mail confirmado. */
export async function verifyIdToken(token, projectId, nowSec = Math.floor(Date.now() / 1000), keyFor = getKey, opts = {}) {
  if (!token || token.length > 4096) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  let h, p;
  try { h = b64json(parts[0]); p = b64json(parts[1]); } catch { return null; }
  if (h.alg !== 'RS256' || !h.kid) return null;
  const skew = 60;
  if (p.aud !== projectId || p.iss !== 'https://securetoken.google.com/' + projectId) return null;
  if (typeof p.sub !== 'string' || !p.sub || p.sub.length > 128) return null;
  const grace = Math.max(0, +opts.grace || 0);
  if (!(p.exp > nowSec - skew - grace) || !(p.iat <= nowSec + skew)) return null;
  if (p.auth_time && p.auth_time > nowSec + skew) return null;
  if (p.email_verified !== true && !opts.semConfirmar) return null;
  const key = await keyFor(h.kid);
  if (!key) return null;
  const ok = rsaVerify('RSA-SHA256', Buffer.from(parts[0] + '.' + parts[1]), key, Buffer.from(parts[2], 'base64url'));
  return ok ? p : null;
}

function cookie(req, name) {
  const c = req.headers.get('cookie') || '';
  for (const part of c.split(';')) {
    const i = part.indexOf('=');
    if (i > 0 && part.slice(0, i).trim() === name) return part.slice(i + 1).trim();
  }
  return '';
}

/* por quanto tempo um token vencido ainda abre o app direto (o app troca por um novo ao abrir) */
const GRACE = 7 * 86400;
const NOSTORE = { 'cache-control': 'private, no-store', 'vary': 'cookie' };

/* ---------- teste grátis de 7 dias + assinatura ----------
   usuarios/{uid}.criado  = quando a conta registrou o CPF (hora do servidor, as regras garantem)
   assinantes/{email}     = { ativo: true, ate?: data } gravado pelo aviso da Kirvano ou à mão no Firestore
   Lido com o token da própria pessoa (as regras só deixam ler o que é dela).
   Se o Firestore falhar ou as regras ainda não estiverem lá, o acesso continua liberado. */
export const TRIAL_MS = 7 * 24 * 3600 * 1000;
const FS = 'https://firestore.googleapis.com/v1/projects/' + PROJECT_ID + '/databases/(default)/documents/';
const memo = new Map(); // uid -> { v, until }

async function fsGet(path, token) {
  const r = await fetch(FS + path, { headers: { authorization: 'Bearer ' + token } });
  if (r.status === 404) return { missing: true };
  if (!r.ok) return { error: r.status };
  return { doc: await r.json() };
}

export function decide(u, a, now = Date.now()) {
  const af = a && a.doc && a.doc.fields;
  if (af && af.ativo && af.ativo.booleanValue === true) {
    const ate = af.ate && af.ate.timestampValue ? Date.parse(af.ate.timestampValue) : 0;
    if (!ate || ate > now) return 'ok';
  }
  if (!u || u.error) return 'ok';            // sem como saber: não bloqueia
  if (u.missing) return 'cpf';                // conta sem CPF ainda
  const c = u.doc && u.doc.fields && u.doc.fields.criado && u.doc.fields.criado.timestampValue;
  const t0 = c ? Date.parse(c) : NaN;
  if (!t0) return 'ok';
  return now < t0 + TRIAL_MS ? 'ok' : 'fim';
}

async function access(user, token, stale) {
  const now = Date.now();
  const hit = memo.get(user.sub);
  if (hit && hit.until > now) return hit.v;
  /* token vencido (app fechado há mais de 1 h, ex.: tocou numa notificação): a assinatura é
     do Google e ainda vale; a consulta ao Firestore vai com a chave de administrador */
  if (stale) { try { token = await adminToken(); } catch (e) { return hit ? hit.v : 'ok'; } }
  const email = String(user.email || '').toLowerCase();
  let v = 'ok';
  try {
    const [u, a] = await Promise.all([
      fsGet('usuarios/' + encodeURIComponent(user.sub), token),
      email ? fsGet('assinantes/' + encodeURIComponent(email), token) : Promise.resolve(null)
    ]);
    v = decide(u, a, now);
  } catch (e) { v = 'ok'; }
  if (memo.size > 5000) memo.clear();
  if (v !== 'cpf') memo.set(user.sub, { v, until: now + (v === 'ok' ? 60000 : 15000) });
  return v;
}

export default async function middleware(request) {
  if (!PROJECT_ID) return next();
  const url = new URL(request.url);
  let user = null;
  const tok = cookie(request, 'sz_t');
  let stale = false;
  try { user = await verifyIdToken(tok, PROJECT_ID); } catch (e) { user = null; }
  if (!user && tok) {
    try { user = await verifyIdToken(tok, PROJECT_ID, undefined, undefined, { grace: GRACE }); stale = !!user; } catch (e) { user = null; }
  }
  if (user) {
    if (url.pathname.startsWith('/shared/')) return next({ headers: NOSTORE });
    const v = await access(user, tok, stale);
    if (v === 'fim') return rewrite(new URL('/teste-acabou.html', request.url), { headers: NOSTORE });
    if (v === 'cpf') return rewrite(new URL('/entrar.html', request.url), { headers: NOSTORE });
    return next({ headers: NOSTORE });
  }
  if (url.pathname.startsWith('/shared/')) return new Response('Faça login', { status: 401, headers: NOSTORE });
  return rewrite(new URL('/entrar.html', request.url), { headers: NOSTORE });
}
