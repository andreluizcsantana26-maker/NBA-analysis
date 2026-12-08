/* Canais no Brasil marcados pela equipe (NBA e UFC).
   Na página: <span class="cbr" data-cid="nba:123" data-base="NBA League Pass (todos os jogos)"></span>
   e depois SZCanal.fill(elemento). Quem tem a senha da equipe marca os canais pelo botão "Marcar". */
(function () {
  var M = null, P = null, CANAIS = [];
  var EN = (function () { try { return localStorage.getItem('lang') === 'en'; } catch (e) { return false; } })();
  function t(pt, en) { return EN ? en : pt; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function load(force) {
    if (P && !force) return P;
    P = fetch('/api/canais' + (force ? '?t=' + Date.now() : ''), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : { map: {} }; })
      .then(function (j) { M = j.map || {}; CANAIS = j.canais || []; return M; })
      .catch(function () { M = M || {}; return M; });
    return P;
  }
  function chOf(id) { return M && M[id] && M[id].ch ? M[id].ch : []; }
  function paint(el) {
    var id = el.getAttribute('data-cid'), base = el.getAttribute('data-base') || '';
    var ch = chOf(id), parts = ch.slice();
    if (base) parts.push(base);
    el.innerHTML = '<span>' + esc(parts.length ? parts.join(', ') : t('Não marcado', 'Not set')) + '</span> ' +
      '<button type="button" class="cbr-ed" style="margin-left:6px;border:1px solid var(--line);background:transparent;color:var(--t2);border-radius:8px;padding:2px 8px;font:inherit;font-size:11px;cursor:pointer">' + t('Marcar', 'Edit') + '</button>';
    el.querySelector('.cbr-ed').onclick = function (e) { e.preventDefault(); e.stopPropagation(); edit(id, function () { paint(el); }); };
  }
  function fill(root) {
    var els = (root || document).querySelectorAll('.cbr[data-cid]');
    if (!els.length) return;
    load().then(function () { for (var i = 0; i < els.length; i++) paint(els[i]); });
  }
  function edit(id, done) {
    load().then(function () {
      var cur = chOf(id), key = '';
      try { key = localStorage.getItem('szck') || ''; } catch (e) {}
      var ov = document.createElement('div');
      ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
      ov.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.6);display:flex;align-items:flex-end;justify-content:center;padding:16px';
      ov.innerHTML = '<div style="width:100%;max-width:420px;max-height:85vh;overflow:auto;background:var(--s1);color:var(--t1);border:1px solid var(--line);border-radius:16px;padding:16px;font-size:14px">' +
        '<b style="font-size:16px">' + t('Onde passa no Brasil', 'Where to watch in Brazil') + '</b>' +
        '<p style="margin:4px 0 12px;color:var(--t3);font-size:12px">' + t('Marque os canais que vão passar. Aparece para todo mundo.', 'Pick the channels. Everyone will see it.') + '</p>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">' + CANAIS.map(function (c) {
          return '<label style="display:flex;gap:8px;align-items:center;background:var(--s2);border-radius:10px;padding:9px 10px;cursor:pointer"><input type="checkbox" value="' + esc(c) + '"' + (cur.indexOf(c) >= 0 ? ' checked' : '') + '> ' + esc(c) + '</label>';
        }).join('') + '</div>' +
        '<label style="display:block;margin-top:12px;font-size:12px;color:var(--t3)">' + t('Senha da equipe', 'Team password') +
        '<input type="password" autocomplete="current-password" style="display:block;width:100%;box-sizing:border-box;margin-top:4px;padding:10px;border-radius:10px;border:1px solid var(--line);background:var(--bg);color:var(--t1);font:inherit" value="' + esc(key) + '"></label>' +
        '<p class="cbr-msg" role="alert" style="min-height:18px;margin:8px 0 0;font-size:12px;color:var(--red,#EF4444)"></p>' +
        '<div style="display:flex;gap:8px;margin-top:8px"><button type="button" class="cbr-x" style="flex:1;padding:11px;border-radius:10px;border:1px solid var(--line);background:transparent;color:var(--t1);font:inherit">' + t('Cancelar', 'Cancel') + '</button>' +
        '<button type="button" class="cbr-ok" style="flex:1;padding:11px;border-radius:10px;border:0;background:var(--acc);color:var(--on-acc,#fff);font:inherit;font-weight:700">' + t('Salvar canais', 'Save channels') + '</button></div></div>';
      document.body.appendChild(ov);
      var close = function () { ov.remove(); };
      ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
      ov.querySelector('.cbr-x').onclick = close;
      var btn = ov.querySelector('.cbr-ok'), msg = ov.querySelector('.cbr-msg'), pw = ov.querySelector('input[type=password]');
      btn.onclick = function () {
        var ch = Array.prototype.map.call(ov.querySelectorAll('input[type=checkbox]:checked'), function (x) { return x.value; });
        btn.disabled = true; btn.textContent = t('Salvando…', 'Saving…'); msg.textContent = '';
        fetch('/api/canais', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key: pw.value, id: id, ch: ch }) })
          .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { s: r.status, j: j }; }); })
          .then(function (x) {
            if (x.s === 401) { msg.textContent = t('Senha errada.', 'Wrong password.'); btn.disabled = false; btn.textContent = t('Salvar canais', 'Save channels'); return; }
            if (!x.j || !x.j.ok) { msg.textContent = t('Não deu para salvar. Tente de novo.', 'Could not save. Try again.'); btn.disabled = false; btn.textContent = t('Salvar canais', 'Save channels'); return; }
            try { localStorage.setItem('szck', pw.value); } catch (e) {}
            M = M || {}; if (ch.length) M[id] = { ch: ch, at: Date.now() }; else delete M[id];
            close(); if (done) done();
          })
          .catch(function () { msg.textContent = t('Sem conexão. Tente de novo.', 'No connection. Try again.'); btn.disabled = false; btn.textContent = t('Salvar canais', 'Save channels'); });
      };
    });
  }
  window.SZCanal = { load: load, fill: fill, get: chOf };
})();
