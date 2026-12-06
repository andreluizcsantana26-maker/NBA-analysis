import crypto from 'node:crypto';
import { setVapidDetails, sendNotification } from 'web-push';
import { put, get, list, del } from '@vercel/blob';
import { getCache } from '@vercel/functions';

const SUBS_CACHE_KEY = 'subs-list-v1';
const SUBS_TAG = 'push-subs';
const STATE_CACHE_KEY = 'push-live-state-v1';
const STATE_BLOB_PATH = 'state/live-state.json';

const ESPN_FUT = 'https://site.api.espn.com/apis/site/v2/sports/soccer/all/scoreboard';
const ESPN_NBA = 'https://site.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard';

let vapidReady = false;
function ensureVapid() {
  if (vapidReady) return true;
  const pub = process.env.VAPID_PUBLIC_KEY;
  const priv = process.env.VAPID_PRIVATE_KEY;
  const subj = process.env.VAPID_SUBJECT || 'mailto:noreply@statszone.vercel.app';
  if (!pub || !priv) return false;
  setVapidDetails(subj, pub, priv);
  vapidReady = true;
  return true;
}

export function subIdFromEndpoint(endpoint) {
  return crypto.createHash('sha256').update(String(endpoint)).digest('hex').slice(0, 28);
}

function cleanArr(arr, max = 80) {
  if (!Array.isArray(arr)) return [];
  const out = [];
  const seen = new Set();
  for (const x of arr) {
    const s = String(x ?? '').trim();
    if (!s || s.length > 40 || seen.has(s)) continue;
    seen.add(s);
    out.push(s);
    if (out.length >= max) break;
  }
  return out;
}

export function sanitizePrefs(prefs = {}) {
  return {
    futGames: cleanArr(prefs.futGames),
    futTeams: cleanArr(prefs.futTeams),
    nbaGames: cleanArr(prefs.nbaGames),
    nbaTeams: cleanArr(prefs.nbaTeams)
  };
}

export async function saveSubscription({ subscription, prefs, lang }) {
  const id = subIdFromEndpoint(subscription.endpoint);
  const record = {
    id,
    subscription: {
      endpoint: subscription.endpoint,
      expirationTime: subscription.expirationTime ?? null,
      keys: {
        p256dh: subscription.keys.p256dh,
        auth: subscription.keys.auth
      }
    },
    prefs: sanitizePrefs(prefs),
    lang: lang === 'en' ? 'en' : 'pt',
    updatedAt: Date.now()
  };
  await put(`subs/${id}.json`, JSON.stringify(record), {
    access: 'private',
    allowOverwrite: true,
    addRandomSuffix: false,
    contentType: 'application/json'
  });
  try {
    await getCache().expireTag(SUBS_TAG);
  } catch (err) {
    console.error('[push] cache expireTag warning:', err);
  }
  return record;
}

export async function removeSubscription(endpoint) {
  const id = subIdFromEndpoint(endpoint);
  try {
    await del(`subs/${id}.json`);
  } catch (err) {
    // Ignore if already deleted
  }
  try {
    await getCache().expireTag(SUBS_TAG);
  } catch (err) {
    console.error('[push] cache expireTag warning:', err);
  }
  return id;
}

export async function sendPushToRecord(record, payload) {
  if (!ensureVapid()) throw new Error('VAPID keys not configured');
  try {
    await sendNotification(record.subscription, JSON.stringify(payload), {
      TTL: 300,
      urgency: 'high'
    });
    return { ok: true };
  } catch (err) {
    const code = err && err.statusCode;
    if (code === 404 || code === 410) {
      await removeSubscription(record.subscription.endpoint);
      return { ok: false, expired: true };
    }
    console.error('[push] sendNotification error:', code, err?.message || err);
    return { ok: false, error: code || 'send_failed' };
  }
}

async function readPrivateJson(pathname) {
  try {
    const res = await get(pathname, { access: 'private', useCache: false });
    if (!res || res.statusCode !== 200 || !res.stream) return null;
    const txt = await new Response(res.stream).text();
    return JSON.parse(txt);
  } catch {
    return null;
  }
}

async function loadSubscriptions() {
  const cache = getCache();
  try {
    const cached = await cache.get(SUBS_CACHE_KEY);
    if (Array.isArray(cached)) return cached;
  } catch {}

  const subs = [];
  let cursor;
  do {
    const page = await list({ prefix: 'subs/', cursor, limit: 200 });
    const items = await Promise.all(
      (page.blobs || []).map((b) => readPrivateJson(b.pathname))
    );
    for (const item of items) {
      if (item && item.subscription && item.subscription.endpoint) subs.push(item);
    }
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);

  try {
    await cache.set(SUBS_CACHE_KEY, subs, {
      ttl: 600,
      tags: [SUBS_TAG],
      name: 'push-subs-list'
    });
  } catch {}
  return subs;
}

async function loadState() {
  const cache = getCache();
  try {
    const cached = await cache.get(STATE_CACHE_KEY);
    if (cached && typeof cached === 'object' && cached.matches && cached.sent) {
      return cached;
    }
  } catch {}

  const stored = await readPrivateJson(STATE_BLOB_PATH);
  if (stored && typeof stored === 'object' && stored.matches && stored.sent) {
    return stored;
  }
  return { matches: {}, sent: {}, execs: {} };
}

async function saveState(state, persistBlob) {
  const now = Date.now();
  // Prune entries older than 36h
  for (const [k, v] of Object.entries(state.matches)) {
    if (!v || now - (v.u || 0) > 36 * 3600e3) delete state.matches[k];
  }
  for (const [k, t] of Object.entries(state.sent)) {
    if (now - t > 36 * 3600e3) delete state.sent[k];
  }
  if (!state.execs) state.execs = {};
  for (const [k, t] of Object.entries(state.execs)) {
    if (now - t > 6 * 3600e3) delete state.execs[k];
  }

  try {
    await getCache().set(STATE_CACHE_KEY, state, {
      ttl: 43200,
      name: 'push-live-state'
    });
  } catch {}

  if (persistBlob) {
    await put(STATE_BLOB_PATH, JSON.stringify(state), {
      access: 'private',
      allowOverwrite: true,
      addRandomSuffix: false,
      contentType: 'application/json'
    });
  }
}

function matchFutSub(sub, evId, hId, aId) {
  const p = sub.prefs || {};
  if (p.futGames && p.futGames.includes(evId)) return true;
  if (p.futTeams && (p.futTeams.includes(hId) || p.futTeams.includes(aId))) return true;
  return false;
}

function matchNbaSub(sub, evId, hId, aId, hAb, aAb) {
  const p = sub.prefs || {};
  if (p.nbaGames && p.nbaGames.includes(evId)) return true;
  if (p.nbaTeams) {
    for (const k of [hId, aId, hAb, aAb]) {
      if (k && p.nbaTeams.includes(k)) return true;
    }
  }
  return false;
}

function parseClockSecs(displayClock) {
  const p = String(displayClock || '9:59').split(':').map(Number);
  return p.length === 2 ? p[0] * 60 + p[1] : parseFloat(p[0]) || 999;
}

export async function runPushTick(source = 'http', executionId = '') {
  if (!ensureVapid()) {
    return { subs: 0, sent: 0, skipped: 'missing_vapid' };
  }

  const subs = await loadSubscriptions();
  if (!subs.length) {
    return { subs: 0, sent: 0, skipped: 'no_subscribers' };
  }

  const needFut = subs.some((s) => (s.prefs?.futGames?.length || 0) + (s.prefs?.futTeams?.length || 0) > 0);
  const needNba = subs.some((s) => (s.prefs?.nbaGames?.length || 0) + (s.prefs?.nbaTeams?.length || 0) > 0);
  if (!needFut && !needNba) {
    return { subs: subs.length, sent: 0, skipped: 'no_favorites_selected' };
  }

  const state = await loadState();
  if (executionId && state.execs && state.execs[executionId]) {
    return { subs: subs.length, sent: 0, skipped: 'duplicate_execution' };
  }
  if (executionId) {
    state.execs = state.execs || {};
    state.execs[executionId] = Date.now();
  }

  const now = Date.now();
  let dirtyBlob = false;
  const deliveries = [];

  const queueAlert = (dedupKey, targets, buildMsg) => {
    if (!targets.length || state.sent[dedupKey]) return;
    state.sent[dedupKey] = now;
    dirtyBlob = true;
    for (const sub of targets) {
      const msg = buildMsg(sub.lang === 'en');
      deliveries.push(sendPushToRecord(sub, { ...msg, tag: dedupKey }));
    }
  };

  const fetches = await Promise.all([
    needFut ? fetch(ESPN_FUT, { headers: { accept: 'application/json' } }).then((r) => (r.ok ? r.json() : null)).catch(() => null) : null,
    needNba ? fetch(ESPN_NBA, { headers: { accept: 'application/json' } }).then((r) => (r.ok ? r.json() : null)).catch(() => null) : null
  ]);

  const [futJson, nbaJson] = fetches;

  // --- FOOTBALL ---
  if (futJson && Array.isArray(futJson.events)) {
    for (const e of futJson.events) {
      const c = e.competitions && e.competitions[0];
      if (!c || !Array.isArray(c.competitors)) continue;
      const h = c.competitors.find((x) => x.homeAway === 'home') || c.competitors[0];
      const a = c.competitors.find((x) => x.homeAway === 'away') || c.competitors[1];
      if (!h || !a) continue;

      const evId = String(e.id);
      const hId = String(h.team?.id || '');
      const aId = String(a.team?.id || '');
      const watchers = subs.filter((s) => matchFutSub(s, evId, hId, aId));
      if (!watchers.length) continue;

      const st = c.status?.type || {};
      const stState = st.state || 'pre';
      const hs = parseInt(h.score, 10) || 0;
      const as = parseInt(a.score, 10) || 0;
      const hName = h.team?.shortDisplayName || h.team?.displayName || 'Casa';
      const aName = a.team?.shortDisplayName || a.team?.displayName || 'Fora';
      const lgSlug = e.league?.slug || 'all';
      const url = `/futebol.html#/jogo/${lgSlug}/${evId}`;
      const mKey = `fut:${evId}`;
      const prev = state.matches[mKey];

      if (!prev) {
        state.matches[mKey] = { h: hs, a: as, st: stState, u: now };
        if (stState === 'in') dirtyBlob = true;
        // Catch a very early goal in the first 3 minutes before baseline existed
        if (stState === 'in' && hs + as === 1 && (c.status?.clock || 999) <= 180) {
          const scorer = hs === 1 ? h : a;
          const sName = scorer.team?.shortDisplayName || '';
          queueAlert(`${mKey}:g:${hs}-${as}`, watchers, (en) => ({
            title: `${en ? 'GOAL! ' : 'GOL! '}${sName}`,
            body: `${hName} ${hs} × ${as} ${aName}`,
            icon: scorer.team?.logo || '/icon-192.png',
            url
          }));
        }
        continue;
      }

      if (prev.st === 'pre' && stState === 'in') {
        queueAlert(`${mKey}:ko`, watchers, (en) => ({
          title: en ? 'Kickoff!' : 'Bola rolando!',
          body: `${hName} × ${aName}`,
          icon: h.team?.logo || '/icon-192.png',
          url
        }));
      }

      if ((stState === 'in' || stState === 'post') && (hs > prev.h || as > prev.a)) {
        const scorer = hs > prev.h ? h : a;
        const sName = scorer.team?.shortDisplayName || scorer.team?.displayName || '';
        const det = (c.details || []).filter((d) => d.scoringPlay).pop();
        const who = det?.athletesInvolved?.[0]?.displayName;
        const clk = det?.clock?.displayValue || st.shortDetail || '';
        const extra = [who, clk].filter(Boolean).join(' · ');
        queueAlert(`${mKey}:g:${hs}-${as}`, watchers, (en) => ({
          title: `${en ? 'GOAL! ' : 'GOL! '}${sName}`,
          body: `${hName} ${hs} × ${as} ${aName}${extra ? ' — ' + extra : ''}`,
          icon: scorer.team?.logo || '/icon-192.png',
          url
        }));
      }

      if (prev.st !== 'post' && stState === 'post') {
        queueAlert(`${mKey}:ft`, watchers, (en) => ({
          title: en ? 'Full Time' : 'Fim de jogo',
          body: `${hName} ${hs} × ${as} ${aName}`,
          icon: h.team?.logo || '/icon-192.png',
          url
        }));
      }

      if (prev.h !== hs || prev.a !== as || prev.st !== stState) {
        dirtyBlob = true;
      }
      state.matches[mKey] = { h: hs, a: as, st: stState, u: now };
    }
  }

  // --- NBA ---
  if (nbaJson && Array.isArray(nbaJson.events)) {
    for (const e of nbaJson.events) {
      const c = e.competitions && e.competitions[0];
      if (!c || !Array.isArray(c.competitors)) continue;
      const h = c.competitors.find((x) => x.homeAway === 'home') || c.competitors[0];
      const a = c.competitors.find((x) => x.homeAway === 'away') || c.competitors[1];
      if (!h || !a) continue;

      const evId = String(e.id);
      const hId = String(h.team?.id || '');
      const aId = String(a.team?.id || '');
      const hAb = String(h.team?.abbreviation || '');
      const aAb = String(a.team?.abbreviation || '');
      const watchers = subs.filter((s) => matchNbaSub(s, evId, hId, aId, hAb, aAb));
      if (!watchers.length) continue;

      const stObj = e.status || c.status || {};
      const st = stObj.type || {};
      const stState = st.state || 'pre';
      const period = stObj.period || 0;
      const clock = stObj.displayClock || '';
      const hs = parseInt(h.score, 10) || 0;
      const as = parseInt(a.score, 10) || 0;
      const url = `/#/jogo/${evId}`;
      const logo = h.team?.logo || '/icon-192.png';
      const mKey = `nba:${evId}`;
      const prev = state.matches[mKey];

      if (!prev) {
        state.matches[mKey] = { h: hs, a: as, st: stState, p: period, u: now };
        if (stState === 'in') dirtyBlob = true;
        continue;
      }

      if (prev.st === 'pre' && stState === 'in') {
        queueAlert(`${mKey}:tip`, watchers, (en) => ({
          title: en ? 'NBA Live!' : 'Começou na NBA!',
          body: `${aAb} @ ${hAb}`,
          icon: logo,
          url
        }));
      }

      if (stState === 'in' && /halftime|intervalo/i.test(st.description || st.shortDetail || '')) {
        queueAlert(`${mKey}:ht`, watchers, (en) => ({
          title: en ? 'Halftime · NBA' : 'Intervalo · NBA',
          body: `${aAb} ${as} - ${hs} ${hAb}`,
          icon: logo,
          url
        }));
      } else if (prev.st === 'in' && stState === 'in' && period > (prev.p || 0) && period > 1) {
        const pLabelPt = period > 4 ? `Prorrogação ${period - 4}` : `${period}º Quarto`;
        const pLabelEn = period > 4 ? `OT${period - 4}` : `Q${period}`;
        queueAlert(`${mKey}:p:${period}`, watchers, (en) => ({
          title: `${en ? pLabelEn : pLabelPt} · NBA`,
          body: `${aAb} ${as} - ${hs} ${hAb}`,
          icon: logo,
          url
        }));
      }

      if (stState === 'in' && period >= 4) {
        const secs = parseClockSecs(clock);
        if (secs <= 120 && Math.abs(hs - as) <= 5) {
          queueAlert(`${mKey}:clutch:${period}`, watchers, (en) => ({
            title: en ? 'Clutch Time! · NBA' : 'Final emocionante! · NBA',
            body: `${aAb} ${as} - ${hs} ${hAb} (${clock})`,
            icon: logo,
            url
          }));
        }
      }

      if (prev.st !== 'post' && stState === 'post') {
        queueAlert(`${mKey}:ft`, watchers, (en) => ({
          title: en ? 'Final · NBA' : 'Fim de jogo · NBA',
          body: `${aAb} ${as} - ${hs} ${hAb}`,
          icon: logo,
          url
        }));
      }

      if (prev.st !== stState || prev.p !== period) {
        dirtyBlob = true;
      }
      state.matches[mKey] = { h: hs, a: as, st: stState, p: period, u: now };
    }
  }

  const results = await Promise.all(deliveries);
  const sent = results.filter((r) => r && r.ok).length;
  await saveState(state, dirtyBlob);

  return { subs: subs.length, attempted: deliveries.length, sent, source };
}
