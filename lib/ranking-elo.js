/* Rankings de clubes e de seleções calculados jogo a jogo (sistema Elo).
   Cada vitória sobre um adversário forte vale mais; goleada vale um pouco mais; jogar em casa conta. */
const B = 'https://site.api.espn.com/apis/site/v2/sports/soccer/';

async function pool(items, fn, n) {
  let i = 0;
  await Promise.all(Array.from({ length: n }, async () => {
    while (i < items.length) { const x = items[i++]; try { await fn(x); } catch (e) { /* segue */ } }
  }));
}

async function jogos(jobs, fetchImpl) {
  const out = [];
  await pool(jobs, async ({ lg, y }) => {
    const r = await fetchImpl(B + lg + '/scoreboard?dates=' + y + '&limit=1000', { signal: AbortSignal.timeout(20000) });
    if (!r.ok) return;
    const j = await r.json();
    (j.events || []).forEach((e) => {
      const c = (e.competitions || [])[0];
      if (!c || !c.status || !c.status.type || !c.status.type.completed) return;
      const cs = c.competitors || [];
      const H = cs.find((x) => x.homeAway === 'home'), A = cs.find((x) => x.homeAway === 'away');
      if (!H || !A || !H.team || !A.team) return;
      const hs = parseInt(H.score, 10), as = parseInt(A.score, 10);
      if (!Number.isFinite(hs) || !Number.isFinite(as)) return;
      out.push({ id: String(e.id), d: e.date, lg, neutro: !!c.neutralSite, h: H.team, a: A.team, hs, as, sh: H.shootoutScore, sa: A.shootoutScore });
    });
  }, 10);
  const vistos = new Set();
  return out.filter((g) => (vistos.has(g.id) ? false : (vistos.add(g.id), true))).sort((x, y) => String(x.d).localeCompare(String(y.d)));
}

const gdMult = (gd) => (gd <= 1 ? 1 : gd === 2 ? 1.5 : (11 + gd) / 8);

function elo(games, { base, k, casa, neutro }) {
  const R = new Map(), T = new Map();
  const team = (t) => {
    const id = String(t.id);
    if (!T.has(id)) T.set(id, { id, nome: t.displayName || t.name || '', abrev: t.abbreviation || '', cor: t.color || '', cor2: t.alternateColor || '' });
    else if (t.color && !T.get(id).cor) { T.get(id).cor = t.color; T.get(id).cor2 = t.alternateColor || ''; }
    else if (t.displayName) T.get(id).nome = t.displayName;
    if (!R.has(id)) R.set(id, base(id));
    return id;
  };
  const hist = [];
  for (const g of games) {
    const h = team(g.h), a = team(g.a);
    const rh = R.get(h), ra = R.get(a);
    const adv = neutro(g) ? 0 : casa;
    const eh = 1 / (1 + Math.pow(10, (ra - rh - adv) / 400));
    let wh = g.hs > g.as ? 1 : g.hs < g.as ? 0 : 0.5;
    if (wh === 0.5 && g.sh != null && g.sa != null) wh = g.sh > g.sa ? 0.6 : 0.4; // pênaltis: quase empate
    const d = k(g) * gdMult(Math.abs(g.hs - g.as)) * (wh - eh);
    R.set(h, rh + d);
    R.set(a, ra - d);
    hist.push({ g, h, a, rh: rh + d, ra: ra - d });
  }
  return { R, T, hist };
}

function tabela({ R, T, hist }, ano, extra) {
  const y = String(ano), ini = new Map(), st = new Map();
  for (const x of hist) {
    const em = String(x.g.d).startsWith(y);
    if (!em) continue;
    for (const [id, sc, so] of [[x.h, x.g.hs, x.g.as], [x.a, x.g.as, x.g.hs]]) {
      if (!ini.has(id)) ini.set(id, id === x.h ? x.rh : x.ra); // aproximação: rating após o 1º jogo do ano
      const s = st.get(id) || { j: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0 };
      s.j++; s.gp += sc; s.gc += so;
      if (sc > so) s.v++; else if (sc < so) s.d++; else s.e++;
      st.set(id, s);
    }
  }
  return [...R.entries()].filter(([id]) => st.has(id)).map(([id, r]) => Object.assign(
    { id, nome: T.get(id).nome, cor: T.get(id).cor, cor2: T.get(id).cor2, pts: Math.round(r), var: Math.round(r - (ini.get(id) || r)) }, st.get(id), extra ? extra(id) : {}
  )).sort((p, q) => q.pts - p.pts).slice(0, 200).map((x, i) => Object.assign(x, { pos: i + 1 }));
}

/* ---------- clubes ---------- */
const TIER = {
  'eng.1': 1720, 'esp.1': 1700, 'ita.1': 1690, 'ger.1': 1690, 'fra.1': 1660,
  'por.1': 1610, 'ned.1': 1600, 'bra.1': 1610, 'arg.1': 1580, 'tur.1': 1570, 'bel.1': 1570,
  'eng.2': 1560, 'sco.1': 1530, 'aut.1': 1540, 'sui.1': 1530, 'den.1': 1530, 'gre.1': 1530,
  'mex.1': 1540, 'usa.1': 1520, 'ksa.1': 1530, 'col.1': 1530, 'uru.1': 1510, 'chi.1': 1500, 'par.1': 1500, 'ecu.1': 1510, 'per.1': 1480,
  'jpn.1': 1500, 'chn.1': 1450, 'aus.1': 1450,
  'esp.2': 1520, 'ita.2': 1510, 'ger.2': 1520, 'fra.2': 1490, 'bra.2': 1500, 'eng.3': 1460, 'bra.3': 1400, 'bra.4': 1320
};
const COPAS = ['eng.fa', 'eng.league_cup', 'esp.copa_del_rey', 'ita.coppa_italia', 'ger.dfb_pokal', 'fra.coupe_de_france', 'bra.copa_do_brazil',
  'bra.copa_do_nordeste', 'arg.copa', 'col.copa', 'chi.copa_chi', 'por.taca.portugal', 'ned.cup', 'sco.tennents', 'ksa.kings.cup',
  'bra.camp.paulista', 'bra.camp.carioca', 'bra.camp.gaucho', 'bra.camp.mineiro'];
const CONT = ['uefa.champions', 'uefa.europa', 'uefa.europa.conf', 'conmebol.libertadores', 'conmebol.sudamericana', 'afc.champions', 'fifa.cwc', 'fifa.intercontinental_cup'];
const PAIS = { eng: 'Inglaterra', esp: 'Espanha', ita: 'Itália', ger: 'Alemanha', fra: 'França', por: 'Portugal', ned: 'Holanda', bra: 'Brasil', arg: 'Argentina',
  tur: 'Turquia', bel: 'Bélgica', sco: 'Escócia', aut: 'Áustria', sui: 'Suíça', den: 'Dinamarca', gre: 'Grécia', mex: 'México', usa: 'Estados Unidos', ksa: 'Arábia Saudita',
  col: 'Colômbia', uru: 'Uruguai', chi: 'Chile', par: 'Paraguai', ecu: 'Equador', per: 'Peru', jpn: 'Japão', chn: 'China', aus: 'Austrália' };
const REG = (p) => (['bra'].includes(p) ? 'bra' : ['arg', 'col', 'uru', 'chi', 'par', 'ecu', 'per'].includes(p) ? 'sam'
  : ['mex', 'usa'].includes(p) ? 'nam' : ['ksa', 'jpn', 'chn', 'aus'].includes(p) ? 'asi' : 'eu');

export async function rankingClubes({ ano = 2026, fetchImpl = fetch } = {}) {
  const lgs = [...Object.keys(TIER), ...COPAS, ...CONT];
  const jobs = [];
  for (const lg of lgs) for (const y of [ano - 2, ano - 1, ano]) jobs.push({ lg, y });
  const games = await jogos(jobs, fetchImpl);
  const best = new Map(); // time -> melhor liga nacional
  for (const g of games) {
    const b = TIER[g.lg];
    if (!b) continue;
    for (const t of [g.h, g.a]) { const id = String(t.id); const cur = best.get(id); if (!cur || b > TIER[cur]) best.set(id, g.lg); }
  }
  const e = elo(games, {
    base: (id) => (best.has(id) ? TIER[best.get(id)] : 1350),
    k: (g) => (CONT.includes(g.lg) ? 30 : COPAS.includes(g.lg) ? 22 : 20),
    casa: 60,
    neutro: (g) => g.neutro || g.lg === 'fifa.cwc' || g.lg === 'fifa.intercontinental_cup'
  });
  const L = tabela(e, ano, (id) => { const lg = best.get(id) || ''; const p = lg.split('.')[0]; return { lg, pais: PAIS[p] || '', reg: lg ? REG(p) : '' }; });
  return { ano, atualizado: new Date().toISOString(), jogos: games.length, lista: L.filter((x) => x.lg) };
}

/* ---------- seleções ---------- */
const SEL = { 'fifa.world': 60, 'conmebol.america': 50, 'uefa.euro': 50, 'concacaf.gold': 45, 'caf.nations': 45, 'afc.asian.cup': 45,
  'fifa.worldq.conmebol': 40, 'fifa.worldq.uefa': 40, 'fifa.worldq.concacaf': 40, 'fifa.worldq.afc': 40, 'fifa.worldq.caf': 40, 'fifa.worldq.ofc': 40,
  'uefa.nations': 35, 'concacaf.nations.league': 35, 'fifa.friendly': 20 };
const NEUTRO = ['fifa.world', 'conmebol.america', 'uefa.euro', 'concacaf.gold', 'caf.nations', 'afc.asian.cup'];

export async function rankingSelecoes({ ano = 2026, fetchImpl = fetch } = {}) {
  const jobs = [];
  for (const lg of Object.keys(SEL)) for (let y = ano - 12; y <= ano; y++) jobs.push({ lg, y });
  const games = await jogos(jobs, fetchImpl);
  const conf = new Map();
  const CF = { 'fifa.worldq.conmebol': 'CONMEBOL', 'conmebol.america': 'CONMEBOL', 'fifa.worldq.uefa': 'UEFA', 'uefa.euro': 'UEFA', 'uefa.nations': 'UEFA',
    'fifa.worldq.concacaf': 'CONCACAF', 'concacaf.gold': 'CONCACAF', 'concacaf.nations.league': 'CONCACAF', 'fifa.worldq.afc': 'AFC', 'afc.asian.cup': 'AFC',
    'fifa.worldq.caf': 'CAF', 'caf.nations': 'CAF', 'fifa.worldq.ofc': 'OFC' };
  for (const g of games) { const c = CF[g.lg]; if (!c) continue; for (const t of [g.h, g.a]) conf.set(String(t.id), c); }
  const e = elo(games, { base: () => 1500, k: (g) => SEL[g.lg] || 20, casa: 100, neutro: (g) => g.neutro || NEUTRO.includes(g.lg) });
  // seleções aparecem mesmo sem jogo no ano: usa os últimos 4 anos como "ativas"
  const L = [...e.R.entries()].map(([id, r]) => ({ id, nome: e.T.get(id).nome, cor: e.T.get(id).cor, cor2: e.T.get(id).cor2, pts: Math.round(r), conf: conf.get(id) || '' }));
  const ult = new Map();
  for (const x of e.hist) { ult.set(x.h, x.g.d); ult.set(x.a, x.g.d); }
  const lim = String(ano - 4);
  const ini = new Map();
  for (const x of e.hist) { if (String(x.g.d) < String(ano)) { ini.set(x.h, x.rh); ini.set(x.a, x.ra); } }
  const lista = L.filter((x) => String(ult.get(x.id) || '') >= lim && x.conf).sort((p, q) => q.pts - p.pts).slice(0, 150)
    .map((x, i) => Object.assign(x, { pos: i + 1, var: Math.round(x.pts - (ini.get(x.id) || x.pts)) }));
  return { ano, atualizado: new Date().toISOString(), jogos: games.length, lista };
}

/* ---------- cores de todos os times (para as camisas genéricas no lugar dos escudos) ---------- */
export async function coresTimes({ ano = 2026, fetchImpl = fetch } = {}) {
  const lgs = [...Object.keys(TIER), ...COPAS, ...CONT, ...Object.keys(SEL)];
  const jobs = [];
  for (const lg of lgs) for (const y of [ano - 1, ano]) jobs.push({ lg, y });
  const out = {};
  await pool(jobs, async ({ lg, y }) => {
    const r = await fetchImpl(B + lg + '/scoreboard?dates=' + y + '&limit=1000', { signal: AbortSignal.timeout(20000) });
    if (!r.ok) return;
    const j = await r.json();
    (j.events || []).forEach((e) => ((e.competitions || [])[0] || { competitors: [] }).competitors.forEach((c) => {
      const t = c.team || {};
      if (t.id && (t.color || t.alternateColor)) out[String(t.id)] = [t.color || '', t.alternateColor || ''];
    }));
  }, 10);
  return out;
}
