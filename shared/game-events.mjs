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
    if (ty === 'kickoff') {
      out.push({ key, icon: logoOf(H.team.id), pt: { t: 'Bola rolando!', b: `${hN} × ${aN}` }, en: { t: 'Kick-off!', b: `${hN} vs ${aN}` } });
    } else if (k.scoringPlay || /^goal|own-goal|penalty---scored/.test(ty)) {
      const sc = goalScore(k, H, A, ke);
      const own = /own/.test(ty);
      const pen = /penalty/.test(ty);
      const ast = !own && !pen && pl[1] ? pl[1] : '';
      const tagPt = own ? 'GOL CONTRA' : pen ? 'GOL DE PÊNALTI' : 'GOL';
      const tagEn = own ? 'OWN GOAL' : pen ? 'PENALTY GOAL' : 'GOAL';
      const bPt = [who && `${who}${clk ? ' ' + clk : ''}${ast ? ' (assist. ' + ast + ')' : ''}`, placar(sc.h, sc.a)].filter(Boolean).join(' · ');
      const bEn = [who && `${who}${clk ? ' ' + clk : ''}${ast ? ' (assist ' + ast + ')' : ''}`, placar(sc.h, sc.a)].filter(Boolean).join(' · ');
      out.push({ key, icon, goal: true, pt: { t: `⚽ ${tagPt}${tName ? ' do ' + tName : ''}!`, b: bPt }, en: { t: `⚽ ${tagEn}${tName ? ' · ' + tName : ''}!`, b: bEn } });
    } else if (/penalty---(missed|saved)/.test(ty)) {
      const saved = /saved/.test(ty);
      const d = `${who}${tName ? ' (' + tName + ')' : ''}${clk ? ' ' + clk : ''}`;
      out.push({ key, icon, pt: { t: saved ? '🧤 Pênalti defendido!' : '❌ Pênalti perdido!', b: d }, en: { t: saved ? '🧤 Penalty saved!' : '❌ Penalty missed!', b: d } });
    } else if (ty === 'red-card' || /red/.test(ty)) {
      const second = /second yellow/i.test(k.text || '');
      const d = `${who}${tName ? ' (' + tName + ')' : ''}${clk ? ' ' + clk : ''}`;
      out.push({ key, icon, pt: { t: '🟥 Cartão vermelho' + (tName ? ' · ' + tName : ''), b: d + (second ? ' · 2º amarelo' : '') }, en: { t: '🟥 Red card' + (tName ? ' · ' + tName : ''), b: d + (second ? ' · second yellow' : '') } });
    } else if (ty === 'halftime') {
      out.push({ key, icon: logoOf(H.team.id), pt: { t: 'Intervalo', b: placar(num(H.score), num(A.score)) }, en: { t: 'Half-time', b: placar(num(H.score), num(A.score)) } });
    } else if (ty === 'start-2nd-half') {
      out.push({ key, icon: logoOf(H.team.id), pt: { t: 'Começou o 2º tempo', b: placar(num(H.score), num(A.score)) }, en: { t: 'Second half under way', b: placar(num(H.score), num(A.score)) } });
    }
  }
  if (state === 'post' || st.completed) {
    out.push({ key: 'ft', icon: logoOf(H.team.id), pt: { t: 'Fim de jogo', b: placar(num(H.score), num(A.score)) }, en: { t: 'Full time', b: placar(num(H.score), num(A.score)) } });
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
  const when = state === 'in' && period ? ` (${qEn(period)}${clock ? ' ' + clock : ''})` : '';
  const logo = (t) => (t && (t.logo || (t.logos && t.logos[0] && t.logos[0].href))) || '';
  const out = [];

  if (state === 'in' || state === 'post') {
    out.push({ key: 'tip', icon: logo(H.team), pt: { t: '🏀 Bola no ar!', b: `${aAb} @ ${hAb}` }, en: { t: '🏀 Tip-off!', b: `${aAb} @ ${hAb}` } });
  }
  // fim de quarto: pelo status (fim de período / intervalo) ou porque o período já avançou
  const name = st.name || '';
  let ended = 0;
  if (state === 'in') {
    if (/END_PERIOD/.test(name)) ended = period;
    else if (/HALFTIME/.test(name)) ended = 2;
    else if (period > 1) ended = period - 1;
  }
  for (let n = 1; n <= ended; n++) {
    const isHt = n === 2;
    out.push({
      key: 'q:' + n,
      icon: logo(H.team),
      pt: { t: isHt ? 'Intervalo' : n > 4 ? `Fim da ${qPt(n)}` : `Fim do ${qPt(n)}`, b: placar },
      en: { t: isHt ? 'Halftime' : `End of ${qEn(n)}`, b: placar }
    });
  }
  if (state === 'in' && period >= 4 && clockSecs(clock) <= 120 && Math.abs(hs - as) <= 5 && !/END_PERIOD/.test(name)) {
    out.push({ key: 'cl:' + period, icon: logo(H.team), pt: { t: '⏱️ Final apertado!', b: `${placar} · ${clock} no ${qPt(period)}` }, en: { t: '⏱️ Clutch time!', b: `${placar} · ${clock} left in ${qEn(period)}` } });
  }
  if (state === 'post' || st.completed) {
    out.push({ key: 'ft', icon: logo(hs >= as ? H.team : A.team), pt: { t: 'Fim de jogo', b: placar + (period > 4 ? ' (prorrogação)' : '') }, en: { t: 'Final', b: placar + (period > 4 ? ' (OT)' : '') } });
  }

  // jogadores: 30/40/50 pontos, duplo-duplo, triplo-duplo, 10/15 assistências, expulso, 6 faltas
  const box = (s.boxscore && s.boxscore.players) || [];
  for (const tb of box) {
    const team = tb.team || {};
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
      const nm = a.displayName || a.shortName || '';
      const line = `${pts} PTS · ${reb} REB · ${ast} AST`;
      const icon = (a.headshot && a.headshot.href) || logo(team);
      const ms = []; // [key, pt, en]
      if (pts >= 50) ms.push(['p50', '50 pontos', '50 points']);
      else if (pts >= 40) ms.push(['p40', '40 pontos', '40 points']);
      else if (pts >= 30) ms.push(['p30', '30 pontos', '30 points']);
      else if (pts >= 25) ms.push(['p25', '25 pontos', '25 points']);
      if (tens >= 3) ms.push(['td', 'triplo-duplo', 'triple-double']);
      else if (tens >= 2) ms.push(['dd', 'duplo-duplo', 'double-double']);
      if (ast >= 15) ms.push(['a15', '15 assistências', '15 assists']);
      else if (ast >= 10) ms.push(['a10', '10 assistências', '10 assists']);
      for (const m of ms) {
        out.push({ key: `p:${pid}:${m[0]}`, icon, group: `p:${pid}`, label: [m[1], m[2]], pt: { t: '', b: `${line} — ${placar}${when}` }, en: { t: '', b: `${line} — ${placar}${when}` }, nm });
      }
      if (ath.ejected) {
        out.push({ key: `p:${pid}:ej`, icon, pt: { t: `🚫 ${nm} foi expulso`, b: `${tShort(team)} · ${placar}${when}` }, en: { t: `🚫 ${nm} ejected`, b: `${tShort(team)} · ${placar}${when}` } });
      } else if (pf >= 6) {
        out.push({ key: `p:${pid}:fo`, icon, pt: { t: `🚫 ${nm} está fora (6 faltas)`, b: `${tShort(team)} · ${placar}${when}` }, en: { t: `🚫 ${nm} fouled out`, b: `${tShort(team)} · ${placar}${when}` } });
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
    g.lp.push(a.label[0]);
    g.le.push(a.label[1]);
  }
  for (const g of byG.values()) {
    const big = g.lp.some((l) => /triplo|50|40/.test(l));
    g.pt = { t: `${big ? '🔥' : '⭐'} ${g.nm}: ${g.lp.join(' + ')}`, b: g.pt.b };
    g.en = { t: `${big ? '🔥' : '⭐'} ${g.nm}: ${g.le.join(' + ')}`, b: g.en.b };
    g.key = g.keys.join('|');
  }
  return out;
}

export function alertsFor(sport, s) {
  return sport === 'nba' ? nbaAlerts(s) : futAlerts(s);
}
