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
export async function verifyIdToken(token, projectId, nowSec = Math.floor(Date.now() / 1000), keyFor = getKey) {
  if (!token || token.length > 4096) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  let h, p;
  try { h = b64json(parts[0]); p = b64json(parts[1]); } catch { return null; }
  if (h.alg !== 'RS256' || !h.kid) return null;
  const skew = 60;
  if (p.aud !== projectId || p.iss !== 'https://securetoken.google.com/' + projectId) return null;
  if (typeof p.sub !== 'string' || !p.sub || p.sub.length > 128) return null;
  if (!(p.exp > nowSec - skew) || !(p.iat <= nowSec + skew)) return null;
  if (p.auth_time && p.auth_time > nowSec + skew) return null;
  if (p.email_verified !== true) return null;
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

const NOSTORE = { 'cache-control': 'private, no-store', 'vary': 'cookie' };

export default async function middleware(request) {
  if (!PROJECT_ID) return next();
  const url = new URL(request.url);
  let user = null;
  try { user = await verifyIdToken(cookie(request, 'sz_t'), PROJECT_ID); } catch (e) { user = null; }
  if (user) return next({ headers: NOSTORE });
  if (url.pathname.startsWith('/shared/')) return new Response('Faça login', { status: 401, headers: NOSTORE });
  return rewrite(new URL('/entrar.html', request.url), { headers: NOSTORE });
}
