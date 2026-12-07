/* StatsZone · avisos do sininho por jogo.
   Mesmo código no navegador (import dinâmico em shared/notify.js) e no servidor (lib/push-core.js).
   Cada aviso tem uma chave fixa (ex.: "ke:56145382", "p:4521:p30"), então quem chama só precisa
   lembrar quais chaves já mandou. Recebe o JSON do "summary" da ESPN. */

const num = (v) => {
  const n = parseInt(v, 10);
  return Number.isFinite(n) ? n : 0;
};
const tShort = (t) => (t && (t.shortDisplayName || t.displayName || t.abbreviation)) || '';

function sides(s) {
  const c = s && s.header && s.header.competitions && s.header.competitions[0];
  if (!c || !Array.isArray(c.competitors)) return null;
  const H = c.competitors.find((x) => x.homeAway === 'home') || c.competitors[0];
  const A = c.competitors.find((x) => x.homeAway === 'away') || c.competitors[1];
  if (!H || !A) return null;
  const st = (c.status && c.status.type) || {};
  return { c, H, A, st, state: st.state || 'pre' };
}

/* ---------------- FUTEBOL ---------------- */
function goalScore(k, H, A, keyEvents) {
  // "Goal! Everton 1, Fulham 0." (mandante primeiro)
  const m = /Goal!\s+(.+?)\s+(\d+),\s+(.+?)\s+(\d+)\./.exec(k.text || '');
  if (m) return { h: +m[2], a: +m[4] };
  let h = 0, a = 0;
  for (const e of keyEvents) {
    if (e.scoringPlay) {
      const tid = String((e.team && e.team.id) || '');
      if (tid === String(H.team.id)) h++;
      else if (tid === String(A.team.id)) a++;
    }
    if (e === k) break;
  }
  return { h, a };
}

export function futAlerts(s) {
  const x = sides(s);
  if (!x) return { state: 'pre', alerts: [], keys: [] };
  const { H, A, st, state } = x;
  const hN = tShort(H.team), aN = tShort(A.team);
  const logoOf = (tid) => {
    const t = String(tid) === String(H.team.id) ? H.team : String(tid) === String(A.team.id) ? A.team : null;
    return (t && (t.logo || (t.logos && t.logos[0] && t.logos[0].href))) || '';
  };
  const placar = (h, a) => `${hN} ${h} × ${a} ${aN}`;
  const out = [];
  const ke = Array.isArray(s.keyEvents) ? s.keyEvents : [];
  const lgName = (s.header && s.header.league && (s.header.league.shortName || s.header.league.name)) || '';
  const now = () => placar(num(H.score), num(A.score));
  const result = () => {
    const h = num(H.score), a = num(A.score);
    return h === a ? ['Empate', 'Draw'] : [`Vitória do ${h > a ? hN : aN}`, `${h > a ? hN : aN} win`];
  };
  for (const k of ke) {
    const ty = String((k.type && k.type.type) || '').toLowerCase();
    const clk = (k.clock && k.clock.displayValue) || '';
    const team = k.team || {};
    const tid = String(team.id || '');
    const tName = tid && tid === String(H.team.id) ? hN : tid && tid === String(A.team.id) ? aN : team.displayName ? tShort(team) : '';
    const pl = (k.participants || []).map((p) => p.athlete && p.athlete.displayName).filter(Boolean);
    const who = pl[0] || '';
    const key = 'ke:' + k.id;
    const icon = logoOf(team.id);
    const whoT = who ? `${who}${tName ? ' (' + tName + ')' : ''}` : tName;
    if (ty === 'kickoff') {
      out.push({ key, icon: logoOf(H.team.id), pt: { t: `▶️ Começou: ${hN} × ${aN}`, b: lgName || 'Bola rolando' }, en: { t: `▶️ Kick-off: ${hN} vs ${aN}`, b: lgName || 'Under way' } });
    } else if (k.scoringPlay || /^goal|own-goal|penalty---scored/.test(ty)) {
      const sc = goalScore(k, H, A, ke);
      const own = /own/.test(ty);
      const pen = /penalty/.test(ty);
      const ast = !own && !pen && pl[1] ? pl[1] : '';
      const tPt = own ? `⚽ Gol contra! ${placar(sc.h, sc.a)}` : `⚽ GOL ${pen ? 'de pênalti ' : ''}do ${tName}! ${placar(sc.h, sc.a)}`;
      const tEn = own ? `⚽ Own goal! ${placar(sc.h, sc.a)}` : `⚽ ${pen ? 'Penalty goal' : 'GOAL'} for ${tName}! ${placar(sc.h, sc.a)}`;
      const bPt = who ? `${own ? whoT : who} marcou${clk ? ' aos ' + clk : ''}${ast ? ' · assistência de ' + ast : ''}` : clk;
      const bEn = who ? `${own ? whoT : who} scored${clk ? ' at ' + clk : ''}${ast ? ' · assist by ' + ast : ''}` : clk;
      out.push({ key, icon, goal: true, pt: { t: tPt, b: bPt }, en: { t: tEn, b: bEn } });
    } else if (/penalty---(missed|saved)/.test(ty)) {
      const saved = /saved/.test(ty);
      out.push({
        key, icon,
        pt: { t: `${saved ? '🧤 Pênalti defendido' : '❌ Pênalti perdido'}: ${whoT}`, b: `${clk ? clk + ' · ' : ''}${now()}` },
        en: { t: `${saved ? '🧤 Penalty saved' : '❌ Penalty missed'}: ${whoT}`, b: `${clk ? clk + ' · ' : ''}${now()}` }
      });
    } else if (ty === 'red-card' || /red/.test(ty)) {
      const second = /second yellow/i.test(k.text || '');
      out.push({
        key, icon,
        pt: { t: `🟥 Cartão vermelho: ${whoT}`, b: `${second ? 'Segundo amarelo' : 'Vermelho direto'}${clk ? ' aos ' + clk : ''} · ${now()}` },
        en: { t: `🟥 Red card: ${whoT}`, b: `${second ? 'Second yellow' : 'Straight red'}${clk ? ' at ' + clk : ''} · ${now()}` }
      });
    } else if (ty === 'halftime') {
      const hm = /ends,\s+(.+?)\s+(\d+),\s+(.+?)\s+(\d+)\./.exec(k.text || '');
      const ht = hm ? placar(+hm[2], +hm[4]) : now();
      out.push({ key, icon: logoOf(H.team.id), pt: { t: `⏸️ Intervalo: ${ht}`, b: 'Fim do 1º tempo' + (lgName ? ' · ' + lgName : '') }, en: { t: `⏸️ Half-time: ${ht}`, b: 'End of the first half' + (lgName ? ' · ' + lgName : '') } });
    } else if (ty === 'start-2nd-half') {
      out.push({ key, icon: logoOf(H.team.id), pt: { t: `▶️ Começou o 2º tempo: ${now()}`, b: lgName || 'Bola rolando' }, en: { t: `▶️ Second half: ${now()}`, b: lgName || 'Under way' } });
    }
  }
  if (state === 'post' || st.completed) {
    const r = result();
    out.push({ key: 'ft', icon: logoOf(H.team.id), pt: { t: `🏁 Fim de jogo: ${now()}`, b: r[0] + (lgName ? ' · ' + lgName : '') }, en: { t: `🏁 Full time: ${now()}`, b: r[1] + (lgName ? ' · ' + lgName : '') } });
  }
  return { state, alerts: out, keys: out.map((a) => a.key) };
}

/* ---------------- NBA ---------------- */
function clockSecs(c) {
  const p = String(c || '').split(':').map(Number);
  if (p.length === 2) return p[0] * 60 + (p[1] || 0);
  const v = parseFloat(p[0]);
  return Number.isFinite(v) ? v : 999;
}

export function nbaAlerts(s) {
  const x = sides(s);
  if (!x) return { state: 'pre', alerts: [], keys: [] };
  const { c, H, A, st, state } = x;
  const status = c.status || {};
  const period = num(status.period);
  const clock = status.displayClock || '';
  const hs = num(H.score), as = num(A.score);
  const hAb = H.team.abbreviation || tShort(H.team), aAb = A.team.abbreviation || tShort(A.team);
  const placar = `${aAb} ${as} × ${hs} ${hAb}`;
  const qPt = (n) => (n > 4 ? `${n - 4}ª prorrogação` : `${n}º quarto`);
  const qEn = (n) => (n > 4 ? `OT${n - 4}` : `Q${n}`);
  const logo = (t) => (t && (t.logo || (t.logos && t.logos[0] && t.logos[0].href))) || '';
  const out = [];

  const hNm = H.team.name || tShort(H.team), aNm = A.team.name || tShort(A.team);
  const upTo = (T, n) => (T.linescores || []).slice(0, n).reduce((t, l) => t + num(l.displayValue != null ? l.displayValue : l.value), 0);
  const quando = (st2) => (st2 === 'in' && period ? ` · ${period > 4 ? (period - 4) + 'ª prorrogação' : period + 'º quarto'}${clock ? ', ' + clock : ''}` : '');
  const whenEn = (st2) => (st2 === 'in' && period ? ` · ${qEn(period)}${clock ? ' ' + clock : ''}` : '');
  if (state === 'in' || state === 'post') {
    out.push({ key: 'tip', icon: logo(H.team), pt: { t: `🏀 Começou: ${aAb} × ${hAb}`, b: `${aNm} × ${hNm} · NBA` }, en: { t: `🏀 Tip-off: ${aAb} @ ${hAb}`, b: `${aNm} at ${hNm}` } });
  }
  const name = st.name || '';
  let ended = 0;
  if (state === 'in') {
    if (/END_PERIOD/.test(name)) ended = period;
    else if (/HALFTIME/.test(name)) ended = 2;
    else if (period > 1) ended = period - 1;
  }
  for (let n = 1; n <= ended; n++) {
    const tPt = n === 2 ? 'Intervalo' : n > 4 ? `Fim da ${qPt(n)}` : `Fim do ${qPt(n)}`;
    const tEn = n === 2 ? 'Halftime' : `End of ${qEn(n)}`;
    // placar ao fim daquele quarto (pelas parciais), mesmo se o aviso sair um pouco depois
    const hq = (H.linescores || []).length >= n ? upTo(H, n) : hs, aq = (A.linescores || []).length >= n ? upTo(A, n) : as;
    const pq = `${aAb} ${aq} × ${hq} ${hAb}`;
    out.push({ key: 'q:' + n, icon: logo(hq >= aq ? H.team : A.team), pt: { t: `⏸️ ${tPt}: ${pq}`, b: `${aNm} × ${hNm} · NBA` }, en: { t: `⏸️ ${tEn}: ${pq}`, b: `${aNm} at ${hNm} · NBA` } });
  }
  if (state === 'in' && period >= 4 && clockSecs(clock) <= 120 && Math.abs(hs - as) <= 5 && !/END_PERIOD/.test(name)) {
    out.push({ key: 'cl:' + period, icon: logo(H.team), pt: { t: `⏱️ Final apertado: ${placar}`, b: `Faltam ${clock} no ${qPt(period)}` }, en: { t: `⏱️ Clutch time: ${placar}`, b: `${clock} left in ${qEn(period)}` } });
  }
  if (state === 'post' || st.completed) {
    const w = hs >= as ? hNm : aNm;
    out.push({ key: 'ft', icon: logo(hs >= as ? H.team : A.team), pt: { t: `🏁 Fim de jogo: ${placar}`, b: `Vitória do ${w}${period > 4 ? ' na prorrogação' : ''}` }, en: { t: `🏁 Final: ${placar}`, b: `${w} win${period > 4 ? ' in OT' : ''}` } });
  }

  // jogadores: 25/30/40/50 pontos, duplo-duplo, triplo-duplo, 10/15 assistências, expulso, 6 faltas
  const box = (s.boxscore && s.boxscore.players) || [];
  for (const tb of box) {
    const team = tb.team || {};
    const tAb = team.abbreviation || tShort(team);
    const grp = (tb.statistics || [])[0];
    if (!grp || !Array.isArray(grp.athletes)) continue;
    const keys = grp.keys || [];
    const ix = (k) => keys.indexOf(k);
    const iP = ix('points'), iR = ix('rebounds'), iA = ix('assists'), iS = ix('steals'), iB = ix('blocks'), iF = ix('fouls');
    for (const ath of grp.athletes) {
      const a = ath.athlete || {};
      const pid = a.id;
      if (!pid) continue;
      const v = (i) => (i >= 0 && ath.stats ? num(ath.stats[i]) : 0);
      const pts = v(iP), reb = v(iR), ast = v(iA), stl = v(iS), blk = v(iB), pf = v(iF);
      const tens = [pts, reb, ast, stl, blk].filter((z) => z >= 10).length;
      const nm = `${a.displayName || a.shortName || ''} (${tAb})`;
      const lnPt = `${pts} pts, ${reb} reb, ${ast} ast${stl >= 3 ? ', ' + stl + ' rb' : ''}${blk >= 3 ? ', ' + blk + ' tocos' : ''}`;
      const lnEn = `${pts} pts, ${reb} reb, ${ast} ast${stl >= 3 ? ', ' + stl + ' stl' : ''}${blk >= 3 ? ', ' + blk + ' blk' : ''}`;
      const icon = (a.headshot && a.headshot.href) || logo(team);
      const ms = [];
      if (pts >= 50) ms.push(['p50', '50 pontos', '50 points']);
      else if (pts >= 40) ms.push(['p40', '40 pontos', '40 points']);
      else if (pts >= 30) ms.push(['p30', '30 pontos', '30 points']);
      else if (pts >= 25) ms.push(['p25', '25 pontos', '25 points']);
      if (tens >= 3) ms.push(['td', 'triplo-duplo', 'triple-double']);
      else if (tens >= 2) ms.push(['dd', 'duplo-duplo', 'double-double']);
      if (ast >= 15) ms.push(['a15', '15 assistências', '15 assists']);
      else if (ast >= 10) ms.push(['a10', '10 assistências', '10 assists']);
      // com duplo/triplo-duplo as assistências já estão na conta: não repete no título
      if (tens >= 2) for (const m of ms) if (/^a1/.test(m[0])) { m[1] = null; m[2] = null; }
      for (const m of ms) {
        out.push({ key: `p:${pid}:${m[0]}`, icon, group: `p:${pid}`, label: [m[1], m[2]], nm, pt: { t: '', b: `${lnPt} · ${placar}${quando(state)}` }, en: { t: '', b: `${lnEn} · ${placar}${whenEn(state)}` } });
      }
      if (ath.ejected) {
        out.push({ key: `p:${pid}:ej`, icon, pt: { t: `🚫 ${nm} foi expulso`, b: `${lnPt} · ${placar}${quando(state)}` }, en: { t: `🚫 ${nm} ejected`, b: `${lnEn} · ${placar}${whenEn(state)}` } });
      } else if (pf >= 6) {
        out.push({ key: `p:${pid}:fo`, icon, pt: { t: `🚫 ${nm} está fora do jogo (6 faltas)`, b: `${lnPt} · ${placar}${quando(state)}` }, en: { t: `🚫 ${nm} fouled out`, b: `${lnEn} · ${placar}${whenEn(state)}` } });
      }
    }
  }
  return { state, alerts: out, keys: out.map((a) => a.key) };
}

/* Junta as marcas novas do mesmo jogador num aviso só: "LeBron James: 30 pontos + duplo-duplo" */
export function mergeNew(fresh) {
  const out = [];
  const byG = new Map();
  for (const a of fresh) {
    if (!a.group) { out.push(a); continue; }
    let g = byG.get(a.group);
    if (!g) {
      g = { ...a, keys: [], lp: [], le: [] };
      byG.set(a.group, g);
      out.push(g);
    }
    g.keys.push(a.key);
    if (a.label[0]) g.lp.push(a.label[0]);
    if (a.label[1]) g.le.push(a.label[1]);
  }
  for (const g of byG.values()) {
    if (!g.lp.length) { g.lp.push('10 assistências'); g.le.push('10 assists'); }
    const big = g.lp.some((l) => /triplo|50|40/.test(l));
    const e = big ? '🔥' : '⭐';
    const jn = (arr, and) => (arr.length > 1 ? arr.slice(0, -1).join(', ') + ' ' + and + ' ' + arr[arr.length - 1] : arr[0]);
    const verbPt = g.lp.length > 1 ? 'tem' : /duplo/.test(g.lp[0]) ? 'fez' : 'chegou a';
    const verbEn = g.le.length > 1 ? 'has' : /double/.test(g.le[0]) ? 'records' : 'reaches';
    const lpT = g.lp.map((l) => (/duplo/.test(l) ? 'um ' + l : l));
    const leT = g.le.map((l) => (/double/.test(l) ? 'a ' + l : l));
    g.pt = { t: `${e} ${g.nm} ${verbPt} ${jn(lpT, 'e')}`, b: g.pt.b };
    g.en = { t: `${e} ${g.nm} ${verbEn} ${jn(leT, 'and')}`, b: g.en.b };
    g.key = g.keys.join('|');
  }
  return out;
}

export function alertsFor(sport, s) {
  return sport === 'nba' ? nbaAlerts(s) : futAlerts(s);
}
