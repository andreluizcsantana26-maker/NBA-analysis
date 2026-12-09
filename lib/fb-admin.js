/* StatsZone · acesso de administrador ao Firebase (só no servidor)
   Usa a chave da conta de serviço guardada na Vercel em FIREBASE_SA (o JSON inteiro).
   Nunca vai para o navegador. */
import { createSign } from 'node:crypto';

let cached = null; // { token, until }

export function serviceAccount() {
  const raw = process.env.FIREBASE_SA || '';
  if (!raw) return null;
  try {
    const sa = JSON.parse(raw);
    if (!sa.client_email || !sa.private_key || !sa.project_id) return null;
    return sa;
  } catch { return null; }
}

export async function adminToken(sa = serviceAccount()) {
  if (!sa) throw new Error('FIREBASE_SA ausente');
  const now = Math.floor(Date.now() / 1000);
  if (cached && cached.until > now + 60) return cached.token;
  const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
  const head = b64({ alg: 'RS256', typ: 'JWT' });
  const body = b64({
    iss: sa.client_email,
    scope: 'https://www.googleapis.com/auth/datastore https://www.googleapis.com/auth/identitytoolkit https://www.googleapis.com/auth/cloud-platform',
    aud: sa.token_uri || 'https://oauth2.googleapis.com/token',
    iat: now, exp: now + 3600
  });
  const sig = createSign('RSA-SHA256').update(head + '.' + body).sign(sa.private_key).toString('base64url');
  const r = await fetch(sa.token_uri || 'https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=' + encodeURIComponent('urn:ietf:params:oauth:grant-type:jwt-bearer') + '&assertion=' + head + '.' + body + '.' + sig
  });
  if (!r.ok) throw new Error('token ' + r.status);
  const j = await r.json();
  cached = { token: j.access_token, until: now + (j.expires_in || 3600) };
  return cached.token;
}
