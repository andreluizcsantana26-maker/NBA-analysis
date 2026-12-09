/* StatsZone · limpeza das contas excluídas
   Quando uma conta é excluída no Firebase Authentication, a ficha dela (usuarios/{uid})
   e o CPF (cpfs/{hash}) continuam no Firestore e o CPF fica preso. Esta rotina
   procura fichas cujo uid não existe mais no Authentication e apaga as duas coisas,
   liberando o CPF para outra conta. Assinantes (assinantes/{email}) não são mexidos. */
import { serviceAccount, adminToken } from './fb-admin.js';

const MAX_APAGAR = 50; // por rodada, por segurança

export async function limparContas({ fetchImpl = fetch, sa = serviceAccount(), token } = {}) {
  if (!sa) return { pulou: 'sem FIREBASE_SA' };
  const tok = token || await adminToken(sa);
  const H = { authorization: 'Bearer ' + tok, 'content-type': 'application/json' };
  const base = 'projects/' + sa.project_id + '/databases/(default)/documents/';
  const FS = 'https://firestore.googleapis.com/v1/' + base;

  /* 1. todas as fichas (uid + hash do CPF) */
  const fichas = [];
  let page = '';
  do {
    const u = FS + 'usuarios?pageSize=300&mask.fieldPaths=cpf' + (page ? '&pageToken=' + encodeURIComponent(page) : '');
    const r = await fetchImpl(u, { headers: H });
    if (!r.ok) throw new Error('listar usuarios ' + r.status);
    const j = await r.json();
    for (const d of j.documents || []) {
      const uid = d.name.split('/').pop();
      fichas.push({ uid, cpf: d.fields && d.fields.cpf && d.fields.cpf.stringValue || '' });
    }
    page = j.nextPageToken || '';
  } while (page);
  if (!fichas.length) return { fichas: 0, apagadas: 0 };

  /* 2. quais uids ainda existem no Authentication (100 por consulta) */
  const vivos = new Set();
  for (let i = 0; i < fichas.length; i += 100) {
    const r = await fetchImpl('https://identitytoolkit.googleapis.com/v1/projects/' + sa.project_id + '/accounts:lookup', {
      method: 'POST', headers: H, body: JSON.stringify({ localId: fichas.slice(i, i + 100).map((f) => f.uid) })
    });
    if (!r.ok) throw new Error('lookup ' + r.status);
    const j = await r.json();
    for (const u of j.users || []) vivos.add(u.localId);
  }
  const orfas = fichas.filter((f) => !vivos.has(f.uid));
  /* trava: se "ninguém" existe, algo está errado (projeto/permissão) — não apaga nada */
  if (orfas.length === fichas.length && fichas.length > 2) return { fichas: fichas.length, apagadas: 0, abortou: 'nenhuma conta encontrada' };

  /* 3. apaga ficha + CPF de cada conta que não existe mais */
  const alvo = orfas.slice(0, MAX_APAGAR);
  if (alvo.length) {
    const writes = [];
    for (const f of alvo) {
      writes.push({ delete: base + 'usuarios/' + f.uid });
      if (/^[0-9a-f]{64}$/.test(f.cpf)) writes.push({ delete: base + 'cpfs/' + f.cpf });
    }
    const r = await fetchImpl(FS.replace(/\/documents\/$/, '/documents:commit'), { method: 'POST', headers: H, body: JSON.stringify({ writes }) });
    if (!r.ok) throw new Error('apagar ' + r.status);
  }
  return { fichas: fichas.length, apagadas: alvo.length, uids: alvo.map((f) => f.uid) };
}
