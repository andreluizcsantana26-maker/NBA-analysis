/* Ranking mundial do ano: gols e assistências somando as principais ligas e copas.
   Candidatos = líderes de cada liga/temporada; depois soma, jogo a jogo, só as partidas do ano pedido. */
const B = 'https://site.api.espn.com/apis/site/v2/sports/soccer/';
const GL = 'https://site.web.api.espn.com/apis/common/v3/sports/soccer/athletes/';

const EU = ['eng.1', 'esp.1', 'ita.1', 'ger.1', 'fra.1', 'por.1', 'ned.1', 'tur.1'];
const OUT = ['bra.1', 'arg.1', 'usa.1', 'mex.1', 'ksa.1', 'bra.copa_do_brazil'];
const CONT_EU = ['uefa.champions', 'uefa.europa'];
const CONT_SA = ['conmebol.libertadores', 'conmebol.sudamericana'];
const SEL = ['fifa.world'];
const SA = ['bra.1', 'arg.1', 'bra.copa_do_brazil'];

function seasons(lg, ano) {
  if (EU.includes(lg) || CONT_EU.includes(lg) || lg === 'mex.1' || lg === 'ksa.1') return [ano - 1, ano];
  return [ano];
}

async function pool(items, fn, n) {
  let i = 0;
  await Promise.all(Array.from({ length: n }, async () => {
    while (i < items.length) { const x = items[i++]; try { await fn(x); } catch (e) { /* segue */ } }
  }));
}

export async function rankingMundial({ ano = 2026, fetchImpl = fetch, top = 12 } = {}) {
  const J = async (u) => {
    const r = await fetchImpl(u, { signal: AbortSignal.timeout(12000) });
    if (!r.ok) throw new Error(String(r.status));
    return r.json();
  };
  const LGS = [...EU, ...OUT, ...CONT_EU, ...CONT_SA, ...SEL];
  const P = new Map(); // id -> {id, nome, lgs:Set}
  const TM = new Map(); // id do time -> nome
  const jobs = [];
  LGS.forEach((lg) => seasons(lg, ano).forEach((s) => jobs.push({ lg, s })));
  await pool(jobs, async ({ lg, s }) => {
    const j = await J(B + lg + '/statistics?season=' + s);
    const st = {};
    (j.stats || []).forEach((x) => { st[x.name] = x; });
    ['goalsLeaders', 'assistsLeaders'].forEach((k) => ((st[k] && st[k].leaders) || []).slice(0, top).forEach((x) => {
      const a = x.athlete || {};
      if (!a.id) return;
      const id = String(a.id);
      if (a.team && a.team.id) TM.set(String(a.team.id), a.team.displayName || a.team.name || '');
      const o = P.get(id) || { id, nome: a.displayName || '', lgs: new Set() };
      o.lgs.add(lg);
      P.set(id, o);
    }));
  }, 12);
  // quem joga liga europeia também pode ter jogos na copa continental (e vice-versa na América do Sul)
  for (const o of P.values()) {
    if ([...o.lgs].some((l) => EU.includes(l))) CONT_EU.forEach((l) => o.lgs.add(l));
    if ([...o.lgs].some((l) => SA.includes(l))) CONT_SA.forEach((l) => o.lgs.add(l));
  }
  const logs = [];
  for (const o of P.values()) {
    o.g = 0; o.a = 0; o.ev = new Set(); o.last = '';
    o.lgs.forEach((lg) => seasons(lg, ano).forEach((s) => logs.push({ o, lg, s })));
  }
  const y = String(ano);
  await pool(logs, async ({ o, lg, s }) => {
    const j = await J(GL + o.id + '/gamelog?season=' + s + '&league=' + lg);
    if (!j || !j.events || !j.names) return;
    const gi = j.names.indexOf('totalGoals'), ai = j.names.indexOf('goalAssists');
    Object.values(j.events).forEach((ev) => { if (ev.opponent && ev.opponent.id) TM.set(String(ev.opponent.id), ev.opponent.displayName || ''); });
    (j.seasonTypes || []).forEach((t) => (t.categories || []).forEach((c) => (c.events || []).forEach((e) => {
      const id = String(e.eventId);
      const ev = j.events[id] || {};
      if (!String(ev.gameDate || '').startsWith(y) || o.ev.has(id)) return;
      o.ev.add(id);
      o.g += +(e.stats[gi] || 0);
      o.a += +(e.stats[ai] || 0);
      const d = String(ev.gameDate);
      const dom = !CONT_EU.includes(lg) && !CONT_SA.includes(lg) && !SEL.includes(lg);
      if (d > o.last && ev.team && ev.team.id && lg !== 'fifa.world') { o.last = d; o.time = { id: String(ev.team.id) }; if (dom || !o.lg) o.lg = lg; }
      if (dom && (!o.lg || !o.dom)) { o.lg = lg; o.dom = 1; }
    })));
  }, 24);
  const L = [...P.values()].filter((o) => o.ev.size).map((o) => ({
    id: o.id, nome: o.nome, time: o.time ? { id: o.time.id, nome: TM.get(o.time.id) || '' } : null, lg: o.lg || [...o.lgs][0], g: o.g, a: o.a, j: o.ev.size
  }));
  const by = (f) => L.filter((x) => f(x) > 0).sort((p, q) => f(q) - f(p) || p.j - q.j).slice(0, 30);
  return { ano, atualizado: new Date().toISOString(), gols: by((x) => x.g), assist: by((x) => x.a), ga: by((x) => x.g + x.a) };
}
