/* StatsZone · abas de esporte no topo (Futebol | NBA | UFC), só nas telas principais do celular.
   Entra logo abaixo do logo (.szhome) de cada página; a barra de baixo continua igual. */
(function () {
  'use strict';
  var EN = (function () { try { return localStorage.getItem('lang') === 'en'; } catch (e) { return false; } })();
  var path = location.pathname;
  var cur = /futebol/.test(path) ? 'fut' : /ufc/.test(path) ? 'ufc' : 'nba';
  var I = {
    fut: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7.5l4 2.9-1.5 4.7h-5L8 10.4z"/><path d="M12 7.5V3M16 10.4l4.2-1.4M14.5 15.1l2.6 3.6M9.5 15.1l-2.6 3.6M8 10.4L3.8 9"/></svg>',
    nba: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3v18M5.6 5.6c3.5 3.5 3.5 9.3 0 12.8M18.4 5.6c-3.5 3.5-3.5 9.3 0 12.8"/></svg>',
    ufc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" aria-hidden="true"><path d="M8.5 3h7L21 8.5v7L15.5 21h-7L3 15.5v-7z"/><path d="M9 14l2-4 1.5 2.5 1-1.5 1.5 3"/></svg>'
  };
  var T = [['fut', 'futebol.html', EN ? 'Football' : 'Futebol'], ['nba', './', 'NBA'], ['ufc', 'ufc.html', 'UFC']];
  var css = '.szsp{display:none}' +
    '@media(max-width:1023px){.szsp{display:grid;grid-template-columns:repeat(3,1fr);width:calc(100vw - 32px);max-width:640px;margin:12px 0 8px;border-bottom:1px solid var(--line,#262626)}' +
    '.szsp a{display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px 0 9px;text-decoration:none;color:var(--t3,#8a8a8a);font:600 13px/1 var(--f-b,inherit);letter-spacing:.01em;position:relative;-webkit-tap-highlight-color:transparent}' +
    '.szsp a svg{width:26px;height:26px}' +
    '.szsp a.on{color:var(--t1,#f5f5f5)}.szsp a.on svg{color:var(--acc,#FF7A2F)}' +
    '.szsp a.on::after{content:"";position:absolute;left:14%;right:14%;bottom:-1px;height:3px;border-radius:3px 3px 0 0;background:var(--acc,#FF7A2F)}' +
    '.szsp a:focus-visible{outline:2px solid var(--acc,#FF7A2F);outline-offset:-2px;border-radius:6px}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  function html() {
    return T.map(function (x) {
      var on = x[0] === cur;
      return '<a href="' + x[1] + '" class="' + (on ? 'on' : '') + '"' + (on ? ' aria-current="page"' : '') + '>' + I[x[0]] + '<span>' + x[2] + '</span></a>';
    }).join('');
  }
  function put() {
    var app = document.getElementById('app'); if (!app) return;
    var logo = app.querySelector('.szhome'); if (!logo) return;
    var nx = logo.nextElementSibling;
    if (nx && nx.classList.contains('szsp')) return;
    var n = document.createElement('nav'); n.className = 'szsp'; n.setAttribute('aria-label', EN ? 'Sports' : 'Esportes'); n.innerHTML = html();
    logo.insertAdjacentElement('afterend', n);
  }
  function start() {
    put();
    var app = document.getElementById('app');
    if (app) new MutationObserver(function () { put(); }).observe(app, { childList: true, subtree: false });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
