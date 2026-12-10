/* StatsZone · ajuda para salvar o app na tela de início.
   1) Navegador de dentro do Instagram/Facebook/TikTok: não deixa instalar → explica como abrir no Safari/Chrome.
   2) Safari (iPhone) ou Chrome (Android) fora do app instalado → aviso curto de como adicionar à tela de início. */
(function () {
  if (window.__szInst) return; window.__szInst = 1;
  var ua = navigator.userAgent || '';
  var iOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var android = /Android/i.test(ua);
  if (!iOS && !android) return;
  var standalone = window.navigator.standalone === true || (window.matchMedia && matchMedia('(display-mode: standalone)').matches);
  if (standalone) return;
  var inApp = /Instagram|FBAN|FBAV|FB_IAB|FBIOS|Line\/|TikTok|musical_ly|Bytedance|Snapchat|Twitter/i.test(ua);
  var en = (document.documentElement.lang || '').toLowerCase().indexOf('en') === 0;
  var tx = function (pt, e) { return en ? e : pt; };
  var KEY = inApp ? 'szInstInApp' : 'szInst';
  try { var t = +localStorage.getItem(KEY) || 0; if (Date.now() - t < (inApp ? 30 * 60e3 : 5 * 864e5)) return; } catch (e) {}
  var deferred = null;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; var b = document.querySelector('#szinst .go'); if (b) b.hidden = false; });

  var css = '#szinst{position:fixed;left:12px;right:12px;bottom:calc(' + (/entrar|assinar|teste-acabou|acao/.test(location.pathname) ? 12 : 84) + 'px + env(safe-area-inset-bottom));z-index:99999;background:#151515;color:#F5F5F5;border:1px solid rgba(255,122,47,.55);border-radius:16px;padding:16px 16px 14px;box-shadow:0 12px 40px rgba(0,0,0,.55);font:400 14px/1.45 "Space Grotesk",Inter,system-ui,sans-serif;max-width:520px;margin:0 auto}' +
    '#szinst b.h{display:block;font-size:16px;margin:0 28px 6px 0}' +
    '#szinst p{margin:0;color:#C9C9C9}#szinst p+p{margin-top:6px}#szinst em{font-style:normal;color:#FF7A2F;font-weight:600}' +
    '#szinst .x{position:absolute;top:8px;right:8px;width:36px;height:36px;border:0;background:none;color:#9a9a9a;font-size:22px;line-height:1;cursor:pointer}' +
    '#szinst .row{display:flex;gap:8px;margin-top:12px;flex-wrap:wrap}' +
    '#szinst .row button,#szinst .row a{flex:1;min-height:44px;border-radius:10px;border:1px solid #333;background:#0E0E0E;color:#F5F5F5;font:600 14px inherit;font-family:inherit;text-decoration:none;display:flex;align-items:center;justify-content:center;padding:0 12px;cursor:pointer}' +
    '#szinst .row .go{background:#FF7A2F;border-color:#FF7A2F;color:#000}' +
    '#szinst svg{width:16px;height:16px;vertical-align:-3px;margin:0 2px}';
  var share = '<svg viewBox="0 0 24 24" fill="none" stroke="#FF7A2F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/></svg>';
  var dots = '<b style="color:#FF7A2F">···</b>';
  var url = location.href.split('#')[0];

  function show() {
    if (document.getElementById('szinst')) return;
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var d = document.createElement('div'); d.id = 'szinst'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', tx('Salvar o StatsZone na tela de início', 'Add StatsZone to your home screen'));
    var h = '<button class="x" aria-label="' + tx('Fechar', 'Close') + '">×</button>';
    if (inApp) {
      h += '<b class="h">' + tx('Abra no navegador para salvar o app', 'Open in your browser to install the app') + '</b>';
      h += iOS
        ? '<p>' + tx('Pelo Instagram não dá para salvar na tela de início. Toque em ' + dots + ' no canto de cima e escolha <em>Abrir no navegador externo</em>. No Safari, toque em ' + share + ' e em <em>Adicionar à Tela de Início</em>.', 'You can’t install from inside Instagram. Tap ' + dots + ' at the top and choose <em>Open in external browser</em>. In Safari, tap ' + share + ' then <em>Add to Home Screen</em>.') + '</p>'
        : '<p>' + tx('Pelo Instagram não dá para instalar. Toque em <em>Abrir no Chrome</em> ou em ⋮ no canto de cima e <em>Abrir no navegador</em>.', 'You can’t install from inside Instagram. Tap <em>Open in Chrome</em>, or ⋮ at the top and <em>Open in browser</em>.') + '</p>';
      h += '<div class="row">' + (android ? '<a class="go" href="intent://' + url.replace(/^https?:\/\//, '') + '#Intent;scheme=https;package=com.android.chrome;end">' + tx('Abrir no Chrome', 'Open in Chrome') + '</a>' : '') + '<button class="cp">' + tx('Copiar link', 'Copy link') + '</button></div>';
    } else if (iOS) {
      h += '<b class="h">' + tx('Salve o StatsZone na tela de início', 'Add StatsZone to your home screen') + '</b>';
      h += '<p>' + tx('Toque em ' + share + ' (Compartilhar), role e escolha <em>Adicionar à Tela de Início</em>. Ele abre como um app e recebe os avisos de gol.', 'Tap ' + share + ' (Share), scroll and choose <em>Add to Home Screen</em>. It opens like an app and gets goal alerts.') + '</p>';
    } else {
      h += '<b class="h">' + tx('Instale o StatsZone no celular', 'Install StatsZone on your phone') + '</b>';
      h += '<p>' + tx('Abre como um app, direto da tela de início, e recebe os avisos de gol.', 'Opens like an app from your home screen and gets goal alerts.') + '</p>';
      h += '<p>' + tx('Se o botão não aparecer: toque em ⋮ no canto de cima e em <em>Instalar app</em> ou <em>Adicionar à tela inicial</em>.', 'If the button doesn’t show: tap ⋮ at the top and <em>Install app</em> or <em>Add to Home screen</em>.') + '</p>';
      h += '<div class="row"><button class="go"' + (deferred ? '' : ' hidden') + '>' + tx('Instalar', 'Install') + '</button></div>';
    }
    d.innerHTML = h; document.body.appendChild(d);
    var close = function () { try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {} d.remove(); };
    d.querySelector('.x').onclick = close;
    var cp = d.querySelector('.cp');
    if (cp) cp.onclick = function () {
      var ok = function () { cp.textContent = tx('Link copiado! Cole no Safari/Chrome', 'Copied! Paste it in Safari/Chrome'); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(ok, function () { prompt(tx('Copie o link:', 'Copy the link:'), url); });
      else prompt(tx('Copie o link:', 'Copy the link:'), url);
    };
    var go = d.querySelector('button.go');
    if (go) go.onclick = function () { if (!deferred) return; deferred.prompt(); deferred.userChoice.then(close, close); };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(show, 1200); });
  else setTimeout(show, 1200);
})();
