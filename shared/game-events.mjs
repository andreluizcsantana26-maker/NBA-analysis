/* StatsZone · avisos do sininho por jogo.
   Mesmo código no navegador (import dinâmico em shared/notify.js) e no servidor (lib/push-core.js).
   Cada aviso tem uma chave fixa (ex.: "ke:56145382", "p:4521:p30"), então quem chama só precisa
   lembrar quais chaves já mandou. Recebe o JSON do "summary" da ESPN. */

const num = (v) => {
  const n = parseInt(v, 10);
  return Number.isFinite(n) ? n : 0;
};
/* escudo na versão para fundo escuro (a imagem do placar é escura) */
const darkLogo = (t) => {
  const ls = (t && t.logos) || [];
  const d = ls.find((l) => Array.isArray(l.rel) && l.rel.includes('dark'));
  return (d && d.href) || (t && (t.logo || (ls[0] && ls[0].href))) || '';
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
  /* estilo dos apps de futebol: o título é sempre o placar; o time que marcou fica entre colchetes */
  const linha = (h, a, mark) => `${hN} ${mark === 'h' ? '[' + h + ']' : h} - ${mark === 'a' ? '[' + a + ']' : a} ${aN}`;
  const out = [];
  const ke = Array.isArray(s.keyEvents) ? s.keyEvents : [];
  const lgName = (s.header && s.header.league && (s.header.league.shortName || s.header.league.name)) || '';
  const hS = () => num(H.score), aS = () => num(A.score);
  const card = (h, a, kind, mark, tPt, tEn) => ({ sport: 'fut', kind, mark: mark || '', lg: lgName,
    h: { n: hN, l: darkLogo(H.team), s: h }, a: { n: aN, l: darkLogo(A.team), s: a }, t: { pt: tPt, en: tEn } });
  const comLg = (t) => t + (lgName ? ' · ' + lgName : '');
  /* lado de um time pelo nome que vem no texto ("Bournemouth", "AFC Bournemouth") */
  const low = (v) => String(v || '').toLowerCase();
  const nomes = (T) => [T.displayName, T.name, T.shortDisplayName, T.abbreviation, T.location].filter(Boolean).map(low);
  const sideOf = (nm) => {
    const n = low(nm).trim();
    if (!n) return '';
    const hit = (T) => nomes(T).some((x) => x === n || (x.length > 3 && (n.includes(x) || x.includes(n))));
    const h = hit(H.team), a = hit(A.team);
    return h && !a ? 'h' : a && !h ? 'a' : '';
  };
  const com = Array.isArray(s.commentary) ? s.commentary : [];
  const tsec = (o) => { const v = o && ((o.time && o.time.value) ?? (o.play && o.play.clock && o.play.clock.value) ?? (o.clock && o.clock.value)); return Number.isFinite(+v) ? +v : NaN; };
  const minTxt = (o) => (o.time && o.time.displayValue) || (o.play && o.play.clock && o.play.clock.displayValue) || '';
  const anulados = []; // instantes dos gols anulados (para não confundir o próximo gol com o placar repetido)
  const pens = []; // pênaltis marcados: { side, min, mt, var }
  for (const c of com) {
    const tx = String(c.text || '');
    const pty = String((c.play && c.play.type && c.play.type.type) || '').toLowerCase();
    const mt = minTxt(c), mn = mt ? mt + ' ' : '';
    const mInt = parseInt(mt, 10);
    const id = (c.play && c.play.id) || c.sequence || mt;
    let m;
    if (pty === 'deleted-after-review' || /GOAL OVERTURNED BY VAR/i.test(tx)) {
      m = /:\s*(.+?)\s*\(([^)]+)\)/.exec(tx);
      const who = m ? m[1] : '';
      const sd = sideOf(m ? m[2] : (c.play && c.play.team && c.play.team.displayName));
      const tn = sd === 'h' ? hN : sd === 'a' ? aN : (m ? m[2] : '');
      anulados.push(tsec(c));
      out.push({ key: 'var:' + id, icon: logoOf(sd === 'a' ? A.team.id : H.team.id), card: card(hS(), aS(), 'red', sd, `Gol anulado${mt ? ' · ' + mt : ''}`, `Goal ruled out${mt ? ' · ' + mt : ''}`),
        pt: { t: linha(hS(), aS()), b: `🖥️ ${mn}Gol anulado pelo VAR${tn ? ' · ' + tn : ''}${who ? ' (' + who + ')' : ''}` },
        en: { t: linha(hS(), aS()), b: `🖥️ ${mn}Goal ruled out by VAR${tn ? ' · ' + tn : ''}${who ? ' (' + who + ')' : ''}` } });
    } else if ((m = /^Penalty conceded by (.+?) \(([^)]+)\)/i.exec(tx))) {
      const contra = sideOf(m[2]);
      const pro = contra === 'h' ? 'a' : contra === 'a' ? 'h' : '';
      if (pro) pens.push({ side: pro, min: Number.isFinite(mInt) ? mInt : 999, mt, var: false });
    } else if ((m = /^VAR Decision:\s*Penalty\s+(.+?)\.?$/i.exec(tx))) {
      const pro = sideOf(m[1]);
      if (pro) pens.push({ side: pro, min: Number.isFinite(mInt) ? mInt : 999, mt, var: true });
    }
  }
  /* o mesmo pênalti pode aparecer duas vezes (marcado e confirmado pelo VAR): junta os que estão
     a até 4 minutos um do outro; a chave é "o 1º/2º pênalti deste time", que não muda entre as rodadas */
  for (const sd of ['h', 'a']) {
    const L = pens.filter((x) => x.side === sd).sort((x, y) => x.min - y.min);
    const grupos = [];
    for (const x of L) { const g = grupos[grupos.length - 1]; if (g && x.min - g[g.length - 1].min <= 4) g.push(x); else grupos.push([x]); }
    grupos.forEach((g, i) => {
      const f = g[0], viaVar = g.some((x) => x.var);
      const tn = sd === 'h' ? hN : aN, mn = f.mt ? f.mt + ' ' : '';
      out.push({ key: 'pa:' + sd + ':' + (i + 1), icon: logoOf(sd === 'h' ? H.team.id : A.team.id), card: card(hS(), aS(), 'pen', sd, `Pênalti${f.mt ? ' · ' + f.mt : ''}`, `Penalty${f.mt ? ' · ' + f.mt : ''}`),
        pt: { t: linha(hS(), aS()), b: `🎯 ${mn}Pênalti para o ${tn}!${viaVar ? ' (VAR)' : ''}` }, en: { t: linha(hS(), aS()), b: `🎯 ${mn}Penalty to ${tn}!${viaVar ? ' (VAR)' : ''}` } });
    });
  }
  /* gol marcado depois de um gol anulado ganha outra chave (o placar pode se repetir) */
  const sufixo = (t) => { const n = anulados.filter((x) => Number.isFinite(x) && (!Number.isFinite(t) || x < t)).length; return n ? '#' + n : ''; };
  /* escalações confirmadas (antes do jogo, assim que os dois times divulgam os titulares) */
  const ros = Array.isArray(s.rosters) ? s.rosters : [];
  if (state === 'pre' && ros.length === 2 && ros.every((r) => (r.roster || []).filter((p) => p.starter).length >= 11)) {
    const fOf = (T) => { const r = ros.find((x) => x.team && String(x.team.id) === String(T.id)); return (r && r.formation) || ''; };
    const fh = fOf(H.team), fa = fOf(A.team);
    const form = fh && fa ? ` · ${hN} ${fh}, ${aN} ${fa}` : '';
    out.push({ key: 'lu', icon: logoOf(H.team.id), card: card(0, 0, 'start', '', 'Escalações', 'Line-ups'),
      pt: { t: `${hN} x ${aN}`, b: comLg(`📋 Escalações confirmadas${form}`) }, en: { t: `${hN} v ${aN}`, b: comLg(`📋 Line-ups confirmed${form}`) } });
  }
  for (const k of ke) {
    const ty = String((k.type && k.type.type) || '').toLowerCase();
    const clk = (k.clock && k.clock.displayValue) || '';
    const team = k.team || {};
    const tid = String(team.id || '');
    const side = tid && tid === String(H.team.id) ? 'h' : tid && tid === String(A.team.id) ? 'a' : '';
    const tName = side === 'h' ? hN : side === 'a' ? aN : team.displayName ? tShort(team) : '';
    const pl = (k.participants || []).map((p) => p.athlete && p.athlete.displayName).filter(Boolean);
    const who = pl[0] || '';
    const key = 'ke:' + k.id;
    const icon = logoOf(team.id);
    const min = clk ? clk + ' ' : '';
    if (ty === 'kickoff') {
      out.push({ key, old: 'ko', icon: logoOf(H.team.id), card: card(0, 0, 'start', '', 'Começou', 'Kick-off'),
        pt: { t: linha(0, 0), b: comLg('▶️ Bola rolando! Começou o jogo') }, en: { t: linha(0, 0), b: comLg('▶️ Kick-off! The match is under way') } });
    } else if (k.scoringPlay || /^goal|own-goal|penalty---scored/.test(ty)) {
      const sc = goalScore(k, H, A, ke);
      const own = /own/.test(ty);
      const pen = /penalty/.test(ty);
      const ast = !own && !pen && pl[1] ? pl[1] : '';
      // gol contra: o colchete vai no time que ganhou o gol
      const mark = own ? (side === 'h' ? 'a' : side === 'a' ? 'h' : '') : side;
      const oPt = own ? 'Gol contra' : pen ? 'Gol de pênalti' : 'Gol';
      const oEn = own ? 'Own goal' : pen ? 'Penalty goal' : 'Goal';
      const bPt = `⚽ ${min}${oPt}! ${who ? who + (own ? ' (contra)' : '') : tName}${ast ? ' · assistência de ' + ast : ''}`;
      const bEn = `⚽ ${min}${oEn}! ${who ? who + (own ? ' (o.g.)' : '') : tName}${ast ? ' · assist by ' + ast : ''}`;
      // chave pelo placar: o aviso rápido (só placar) e o detalhado (com o autor) são o mesmo gol
      out.push({ key: 'g:' + sc.h + '-' + sc.a + sufixo(tsec(k)), old: key, icon, goal: true, card: card(sc.h, sc.a, 'goal', mark, `${oPt}${clk ? ' · ' + clk : ''}`, `${oEn}${clk ? ' · ' + clk : ''}`),
        pt: { t: linha(sc.h, sc.a, mark), b: bPt }, en: { t: linha(sc.h, sc.a, mark), b: bEn } });
    } else if (/penalty---(missed|saved)/.test(ty)) {
      const saved = /saved/.test(ty);
      out.push({ key, icon, card: card(hS(), aS(), 'pen', side, saved ? 'Pênalti defendido' : 'Pênalti perdido', saved ? 'Penalty saved' : 'Penalty missed'),
        pt: { t: linha(hS(), aS()), b: `${saved ? '🧤' : '❌'} ${min}Pênalti ${saved ? 'defendido' : 'perdido'}: ${who || tName}${who && tName ? ' (' + tName + ')' : ''}` },
        en: { t: linha(hS(), aS()), b: `${saved ? '🧤' : '❌'} ${min}Penalty ${saved ? 'saved' : 'missed'}: ${who || tName}${who && tName ? ' (' + tName + ')' : ''}` } });
    } else if (ty === 'red-card' || /red/.test(ty)) {
      const second = /second yellow/i.test(k.text || '');
      out.push({ key, icon, card: card(hS(), aS(), 'red', side, `Expulsão${clk ? ' · ' + clk : ''}`, `Red card${clk ? ' · ' + clk : ''}`),
        pt: { t: linha(hS(), aS()), b: `🟥 ${min}Expulso: ${who || tName}${who && tName ? ' (' + tName + ')' : ''}${second ? ' · segundo amarelo' : ''}` },
        en: { t: linha(hS(), aS()), b: `🟥 ${min}Sent off: ${who || tName}${who && tName ? ' (' + tName + ')' : ''}${second ? ' · second yellow' : ''}` } });
    } else if (ty === 'halftime') {
      const hm = /ends,\s+(.+?)\s+(\d+),\s+(.+?)\s+(\d+)\./.exec(k.text || '');
      const h = hm ? +hm[2] : hS(), a = hm ? +hm[4] : aS();
      out.push({ key, icon: logoOf(H.team.id), card: card(h, a, 'ht', '', 'Intervalo', 'Half-time'),
        pt: { t: linha(h, a), b: comLg('⏸️ Intervalo') }, en: { t: linha(h, a), b: comLg('⏸️ Half-time') } });
    } else if (ty === 'start-2nd-half') {
      out.push({ key, icon: logoOf(H.team.id), card: card(hS(), aS(), 'start', '', '2º tempo', 'Second half'),
        pt: { t: linha(hS(), aS()), b: comLg('▶️ Começou o 2º tempo') }, en: { t: linha(hS(), aS()), b: comLg('▶️ Second half under way') } });
    }
  }
  /* início sem o lance: em ligas em que a fonte não manda o lance a lance, avisa pelo relógio */
  if (state === 'in' && !out.some((o) => o.old === 'ko')) {
    const per = num((x.c.status || {}).period), mi = parseInt((x.c.status && x.c.status.displayClock) || '0', 10) || 0;
    if (per <= 1 && mi <= 20) out.push({ key: 'ko', icon: logoOf(H.team.id), card: card(hS(), aS(), 'start', '', 'Começou', 'Kick-off'),
      pt: { t: linha(hS(), aS()), b: comLg('▶️ Bola rolando! Começou o jogo') }, en: { t: linha(hS(), aS()), b: comLg('▶️ Kick-off! The match is under way') } });
  }
  /* gol rápido: o placar já mudou mas o lance (com o autor) ainda não chegou */
  if (state === 'in') {
    const h = hS(), a = aS(), k = 'g:' + h + '-' + a + sufixo(NaN);
    if (h + a > 0 && !out.some((o) => o.key === k)) {
      let kh = 0, ka = 0;
      for (const o of out) if (o.goal) { const m = /^g:(\d+)-(\d+)/.exec(o.key); if (m) { kh = Math.max(kh, +m[1]); ka = Math.max(ka, +m[2]); } }
      const mark = h > kh && a <= ka ? 'h' : a > ka && h <= kh ? 'a' : '';
      if (h > kh || a > ka) {
        const clk = (x.c.status && x.c.status.displayClock) || '';
        const min = clk && clk !== "0'" ? clk + ' ' : '';
        const T = mark === 'h' ? H.team : mark === 'a' ? A.team : null;
        const nm = mark === 'h' ? hN : mark === 'a' ? aN : '';
        out.push({ key: k, icon: T ? logoOf(T.id) : logoOf(H.team.id), goal: true, card: card(h, a, 'goal', mark, `Gol${clk ? ' · ' + clk : ''}`, `Goal${clk ? ' · ' + clk : ''}`),
          pt: { t: linha(h, a, mark), b: `⚽ ${min}Gol${nm ? ' do ' + nm : ''}!` }, en: { t: linha(h, a, mark), b: `⚽ ${min}Goal${nm ? ' for ' + nm : ''}!` } });
      }
    }
  }
  if (state === 'post' || st.completed) {
    const h = hS(), a = aS();
    const rPt = h === a ? 'Empate' : `Vitória do ${h > a ? hN : aN}`;
    const rEn = h === a ? 'Draw' : `${h > a ? hN : aN} win`;
    out.push({ key: 'ft', icon: logoOf(h >= a ? H.team.id : A.team.id), card: card(h, a, 'ft', '', 'Fim de jogo', 'Full time'),
      pt: { t: linha(h, a), b: comLg(`🏁 Fim de jogo · ${rPt}`) }, en: { t: linha(h, a), b: comLg(`🏁 Full time · ${rEn}`) } });
  }
  return { state, alerts: out, keys: out.flatMap((a) => (a.old ? [a.key, a.old] : [a.key])) };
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
  const placar = `${aAb} ${as} - ${hs} ${hAb}`;
  const tl = (a, h) => `${aNm} ${a} - ${h} ${hNm}`;
  const ncard = (a, h, kind, tPt, tEn) => ({ sport: 'nba', kind, mark: '', lg: 'NBA', h: { n: aNm, l: darkLogo(A.team), s: a }, a: { n: hNm, l: darkLogo(H.team), s: h }, t: { pt: tPt, en: tEn } });
  const qPt = (n) => (n > 4 ? `${n - 4}ª prorrogação` : `${n}º quarto`);
  const qEn = (n) => (n > 4 ? `OT${n - 4}` : `Q${n}`);
  const logo = (t) => (t && (t.logo || (t.logos && t.logos[0] && t.logos[0].href))) || '';
  const hNm = H.team.name || tShort(H.team), aNm = A.team.name || tShort(A.team);
  const out = [];

  const upTo = (T, n) => (T.linescores || []).slice(0, n).reduce((t, l) => t + num(l.displayValue != null ? l.displayValue : l.value), 0);
  const quando = (st2) => (st2 === 'in' && period ? ` · ${period > 4 ? (period - 4) + 'ª prorrogação' : period + 'º quarto'}${clock ? ', ' + clock : ''}` : '');
  const whenEn = (st2) => (st2 === 'in' && period ? ` · ${qEn(period)}${clock ? ' ' + clock : ''}` : '');
  if (state === 'in' || state === 'post') {
    out.push({ key: 'tip', icon: logo(H.team), card: ncard(0, 0, 'start', 'Começou', 'Tip-off'), pt: { t: tl(0, 0), b: '🏀 Bola subiu! Começou o jogo · NBA' }, en: { t: tl(0, 0), b: '🏀 Tip-off! The game is under way · NBA' } });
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
    out.push({ key: 'q:' + n, icon: logo(hq >= aq ? H.team : A.team), card: ncard(aq, hq, 'ht', tPt, tEn), pt: { t: tl(aq, hq), b: `⏸️ ${tPt} · NBA` }, en: { t: tl(aq, hq), b: `⏸️ ${tEn} · NBA` } });
  }
  if (state === 'in' && period >= 4 && clockSecs(clock) <= 120 && Math.abs(hs - as) <= 5 && !/END_PERIOD/.test(name)) {
    out.push({ key: 'cl:' + period, icon: logo(H.team), card: ncard(as, hs, 'red', 'Final apertado', 'Clutch time'), pt: { t: tl(as, hs), b: `⏱️ Final apertado! Faltam ${clock} no ${qPt(period)}` }, en: { t: tl(as, hs), b: `⏱️ Clutch time! ${clock} left in ${qEn(period)}` } });
  }
  if (state === 'post' || st.completed) {
    const w = hs >= as ? hNm : aNm;
    out.push({ key: 'ft', icon: logo(hs >= as ? H.team : A.team), card: ncard(as, hs, 'ft', 'Fim de jogo', 'Final'), pt: { t: tl(as, hs), b: `🏁 Fim de jogo · Vitória do ${w}${period > 4 ? ' na prorrogação' : ''}` }, en: { t: tl(as, hs), b: `🏁 Final · ${w} win${period > 4 ? ' in OT' : ''}` } });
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
