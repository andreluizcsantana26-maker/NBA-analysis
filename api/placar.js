import { readFile } from 'node:fs/promises';
import { ImageResponse } from '@vercel/og';

/* fonte Inter (licença OFL, em api/_fonts) para números e nomes em negrito */
const FONTS = Promise.all([
  readFile(new URL('./_fonts/inter-latin-500-normal.woff', import.meta.url)),
  readFile(new URL('./_fonts/inter-latin-800-normal.woff', import.meta.url))
]).then(([m, b]) => [
  { name: 'Inter', data: m, weight: 500, style: 'normal' },
  { name: 'Inter', data: b, weight: 800, style: 'normal' }
]).catch(() => []);

/* Imagem do placar que aparece na notificação (escudos + placar + lance), no estilo dos apps de futebol.
   Só aceita escudos do mesmo servidor de imagens usado pelo app, para não virar um proxy aberto. */

const W = 1200, H = 600;
const okLogo = (u) => (/^https:\/\/a\.espncdn\.com\/[\w\-./%]+\.(png|svg)(\?[\w=&%.-]*)?$/i.test(u || '') ? u : '');
const clip = (s, n) => String(s || '').slice(0, n);
const int = (v) => {
  const n = parseInt(v, 10);
  return Number.isFinite(n) && n >= 0 && n < 1000 ? n : 0;
};
const COR = { goal: '#22C55E', red: '#EF4444', pen: '#F59E0B', ht: '#94A3B8', ft: '#E2E8F0', start: '#38BDF8' };

const el = (type, style, children) => ({ type, props: { style: { display: 'flex', ...style }, children } });
const img = (src, size) => ({ type: 'img', props: { src, width: size, height: size, style: { width: size, height: size, objectFit: 'contain' } } });

function lado(nome, logo, alinhar) {
  return el('div', { flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width: 330, gap: 22 }, [
    logo ? img(logo, 190) : el('div', { width: 190, height: 190, borderRadius: 95, background: '#1F2937' }, []),
    el('div', { fontSize: 40, fontWeight: 800, color: '#F8FAFC', textAlign: 'center', justifyContent: alinhar, maxWidth: 330, lineHeight: 1.1 }, nome)
  ]);
}

/* baixa o escudo aqui (com prazo curto) e entrega embutido: se o servidor de imagens falhar, o placar sai sem escudo */
async function logoData(u) {
  u = okLogo(u);
  if (!u) return '';
  try {
    const r = await fetch(u, { signal: AbortSignal.timeout(4000) });
    if (!r.ok) return '';
    const ct = r.headers.get('content-type') || 'image/png';
    if (!/^image\/(png|svg\+xml)/.test(ct)) return '';
    const b = Buffer.from(await r.arrayBuffer());
    return `data:${ct.split(';')[0]};base64,${b.toString('base64')}`;
  } catch {
    return '';
  }
}

export async function GET(request) {
  const q = new URL(request.url).searchParams;
  const [hl, al] = await Promise.all([logoData(q.get('hl')), logoData(q.get('al'))]);
  const kind = COR[q.get('k')] ? q.get('k') : 'ht';
  const cor = COR[kind];
  const mark = q.get('m');
  const hs = int(q.get('hs')), as = int(q.get('as'));
  const num = (v, on) => el('div', { color: on ? cor : '#F8FAFC', fontSize: 150, fontWeight: 800, lineHeight: 1 }, String(v));
  const tree = el('div', {
    width: W, height: H, flexDirection: 'column', background: 'linear-gradient(160deg, #141A22 0%, #0B0E13 100%)', color: '#F8FAFC',
    fontFamily: 'Inter', padding: '34px 44px', position: 'relative'
  }, [
    el('div', { position: 'absolute', left: 0, top: 0, width: W, height: 10, background: cor }, []),
    el('div', { justifyContent: 'space-between', alignItems: 'center', width: '100%' }, [
      el('div', { fontSize: 30, color: '#94A3B8', fontWeight: 500 }, clip(q.get('lg'), 40) || ' '),
      el('div', { fontSize: 32, fontWeight: 800, color: kind === 'ft' || kind === 'ht' ? '#0B0E13' : '#FFFFFF', background: cor, padding: '8px 22px', borderRadius: 999 }, clip(q.get('t'), 40) || ' ')
    ]),
    el('div', { flex: 1, alignItems: 'center', justifyContent: 'space-between', width: '100%' }, [
      lado(clip(q.get('hn'), 28), hl, 'center'),
      el('div', { alignItems: 'center', gap: 34 }, [
        num(hs, mark === 'h'),
        el('div', { fontSize: 110, color: '#475569', fontWeight: 500, lineHeight: 1 }, '-'),
        num(as, mark === 'a')
      ]),
      lado(clip(q.get('an'), 28), al, 'center')
    ])
  ]);
  const fonts = await FONTS;
  return new ImageResponse(tree, {
    fonts: fonts.length ? fonts : undefined,
    width: W,
    height: H,
    headers: { 'Cache-Control': 'public, max-age=86400, s-maxage=604800, immutable' }
  });
}
