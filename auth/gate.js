/* StatsZone · login (Firebase Authentication)
   - senhas ficam só no Firebase (com hash); o app nunca guarda senha
   - senha forte: 10+ caracteres, maiúscula, minúscula, número e caractere especial
   - e-mail precisa ser confirmado antes de entrar
   - mensagens genéricas (não revelam se um e-mail tem conta)
   - trava local após tentativas erradas, além do bloqueio do próprio Firebase
   - nada digitado pelo usuário é inserido como HTML (só textContent) */
(function () {
  'use strict';
  var root = document.documentElement;
  var EN = (function () { try { return localStorage.getItem('lang') === 'en'; } catch (e) { return false; } })();
  function t(pt, en) { return EN ? en : pt; }
  function unlock() { root.classList.remove('szlock'); }

  var CFG = window.SZ_FIREBASE || null;
  var FB = window.SZFB || null;
  if (!CFG || !CFG.apiKey) { unlock(); return; } /* sem configuração: app abre normalmente */

  /* ---------- estilos ---------- */
  var css = '' +
    '#szauth{position:fixed;inset:0;z-index:2147483000;background:#000;color:#F2F4F7;font:15px/1.45 Inter,system-ui,-apple-system,"Segoe UI",sans-serif;overflow:auto;-webkit-overflow-scrolling:touch;display:flex;justify-content:center}' +
    '#szauth *{box-sizing:border-box}' +
    '#szauth .w{width:100%;max-width:400px;padding:calc(env(safe-area-inset-top) + 48px) 20px 40px;display:flex;flex-direction:column}' +
    '#szauth .lg{height:44px;background:url(brand/logo.svg?v=6) left center/contain no-repeat;margin-bottom:36px}' +
    '#szauth h1{font-size:26px;line-height:1.15;margin:0 0 6px;font-weight:700;letter-spacing:-.01em}' +
    '#szauth .sub{color:#9AA3AF;margin:0 0 24px;font-size:14px}' +
    '#szauth label{display:block;font-size:13px;font-weight:600;color:#C9CED6;margin:14px 0 6px}' +
    '#szauth .fld{position:relative}' +
    '#szauth input{width:100%;height:48px;border-radius:10px;border:1px solid #2A2F37;background:#0E1116;color:#F2F4F7;padding:0 14px;font:inherit;font-size:16px;outline:none}' +
    '#szauth input:focus{border-color:#FF7A2F;box-shadow:0 0 0 3px rgba(255,122,47,.22)}' +
    '#szauth .fld input{padding-right:64px}' +
    '#szauth .eye{position:absolute;right:6px;top:6px;height:36px;padding:0 10px;border:0;background:none;color:#9AA3AF;font:inherit;font-size:13px;font-weight:600;cursor:pointer;border-radius:8px}' +
    '#szauth .eye:focus-visible,#szauth .lnk:focus-visible,#szauth .btn:focus-visible{outline:2px solid #FF7A2F;outline-offset:2px}' +
    '#szauth .btn{margin-top:22px;height:50px;border-radius:12px;border:0;background:#FF7A2F;color:#000;font:inherit;font-size:16px;font-weight:700;cursor:pointer;width:100%}' +
    '#szauth .btn[disabled]{opacity:.45;cursor:default}' +
    '#szauth .btn.sec{background:#151A21;color:#F2F4F7;border:1px solid #2A2F37;margin-top:10px}' +
    '#szauth .lnk{background:none;border:0;color:#FF8A47;font:inherit;font-size:14px;font-weight:600;cursor:pointer;padding:8px 0}' +
    '#szauth .row{display:flex;justify-content:space-between;align-items:center;margin-top:6px}' +
    '#szauth .alt{margin-top:26px;text-align:center;color:#9AA3AF;font-size:14px}' +
    '#szauth .msg{margin-top:16px;padding:12px 14px;border-radius:10px;font-size:14px;display:none}' +
    '#szauth .msg.err{display:block;background:rgba(239,68,68,.12);color:#FCA5A5;border:1px solid rgba(239,68,68,.35)}' +
    '#szauth .msg.ok{display:block;background:rgba(34,197,94,.1);color:#86EFAC;border:1px solid rgba(34,197,94,.3)}' +
    '#szauth ul.rq{list-style:none;padding:0;margin:10px 0 0;display:grid;grid-template-columns:1fr 1fr;gap:4px 10px;font-size:12.5px;color:#7C8592}' +
    '#szauth ul.rq li::before{content:"○";display:inline-block;width:16px;color:#5B636E}' +
    '#szauth ul.rq li.ok{color:#86EFAC}#szauth ul.rq li.ok::before{content:"●";color:#22C55E}' +
    '#szauth .meter{height:4px;border-radius:2px;background:#1C2128;margin-top:10px;overflow:hidden}#szauth .meter i{display:block;height:100%;width:0;background:#EF4444;transition:width .2s,background .2s}' +
    '#szauth .note{margin-top:22px;font-size:12px;color:#6B7380;text-align:center}' +
    '#szacct{width:32px;display:flex;align-items:center;justify-content:center;border:1px solid var(--line,#2A2F37);background:var(--s1,#0E1116);border-radius:6px;padding:0;color:var(--t2,#C9CED6);cursor:pointer}' +
    '#szacct svg{width:16px;height:16px}' +
    '#szacm{position:fixed;z-index:2147482000;top:calc(env(safe-area-inset-top) + 56px);right:10px;min-width:230px;max-width:calc(100vw - 20px);background:#0E1116;color:#F2F4F7;border:1px solid #2A2F37;border-radius:12px;padding:14px;box-shadow:0 14px 40px rgba(0,0,0,.6);font:14px/1.4 Inter,system-ui,sans-serif}' +
    '#szacm .em{color:#9AA3AF;font-size:13px;word-break:break-all;margin:2px 0 12px}' +
    '#szacm button{width:100%;height:40px;border-radius:10px;border:1px solid #2A2F37;background:#151A21;color:#F2F4F7;font:inherit;font-weight:600;cursor:pointer}';
  var st = document.createElement('style'); st.id = 'szauthcss'; st.textContent = css; document.head.appendChild(st);

  /* ---------- helpers de DOM (sem innerHTML com dados do usuário) ---------- */
  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    if (attrs) for (var k in attrs) { if (k === 'text') n.textContent = attrs[k]; else if (k === 'class') n.className = attrs[k]; else if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), attrs[k]); else n.setAttribute(k, attrs[k]); }
    (kids || []).forEach(function (c) { if (c) n.appendChild(c); });
    return n;
  }
  var box = el('div', { id: 'szauth', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('Entrar no StatsZone', 'Sign in to StatsZone') });
  function mount() { if (!box.isConnected) document.body.appendChild(box); }

  /* ---------- regras de senha ---------- */
  var COMMON = ['password', 'senha', '123456', 'qwerty', 'abc123', 'iloveyou', 'admin', 'welcome', 'statszone', 'futebol', 'flamengo', 'corinthians', 'palmeiras', 'brasil', 'mudar', 'trocar'];
  function rules(pw, email, name) {
    var low = (pw || '').toLowerCase();
    var user = (email || '').split('@')[0].toLowerCase();
    return [
      [pw.length >= 10, t('10+ caracteres', '10+ characters')],
      [/[A-Z]/.test(pw), t('Letra maiúscula', 'Uppercase letter')],
      [/[a-z]/.test(pw), t('Letra minúscula', 'Lowercase letter')],
      [/[0-9]/.test(pw), t('Número', 'Number')],
      [/[^A-Za-z0-9]/.test(pw), t('Caractere especial', 'Special character')],
      [pw.length > 0 && !(user.length >= 3 && low.indexOf(user) >= 0) && !COMMON.some(function (c) { return low.indexOf(c) >= 0; }) && !/(.)\1\1/.test(pw), t('Não óbvia', 'Not obvious')]
    ];
  }
  function strongEnough(pw, email, name) { return rules(pw, email, name).every(function (r) { return r[0]; }) && pw.length <= 128; }

  /* ---------- trava local contra tentativas repetidas ---------- */
  var LK = 'szauthlk';
  function lockInfo() { try { return JSON.parse(localStorage.getItem(LK) || '{"n":0,"u":0}'); } catch (e) { return { n: 0, u: 0 }; } }
  function lockLeft() { var i = lockInfo(); return Math.max(0, i.u - Date.now()); }
  function fail() { var i = lockInfo(); i.n++; if (i.n >= 5) { var s = Math.min(900, 30 * Math.pow(2, i.n - 5)); i.u = Date.now() + s * 1000; } try { localStorage.setItem(LK, JSON.stringify(i)); } catch (e) {} }
  function okReset() { try { localStorage.removeItem(LK); } catch (e) {} }

  function errText(e) {
    var c = (e && e.code) || '';
    if (/invalid-credential|wrong-password|user-not-found|invalid-email|invalid-login/.test(c)) return t('E-mail ou senha incorretos.', 'Wrong email or password.');
    if (/too-many-requests/.test(c)) return t('Muitas tentativas. Por segurança, aguarde alguns minutos e tente de novo.', 'Too many attempts. Please wait a few minutes and try again.');
    if (/network/.test(c)) return t('Sem conexão. Verifique a internet e tente de novo.', 'No connection. Check your internet and try again.');
    if (/email-already-in-use/.test(c)) return t('Não foi possível criar a conta com esse e-mail. Se você já tem conta, entre ou recupere a senha.', 'Could not create an account with this email. If you already have one, sign in or reset your password.');
    if (/weak-password|password-does-not-meet/.test(c)) return t('A senha não atende às regras de segurança.', 'The password does not meet the security rules.');
    if (/user-disabled/.test(c)) return t('Esta conta está desativada.', 'This account is disabled.');
    return t('Não deu certo agora. Tente de novo em instantes.', 'That did not work. Try again in a moment.');
  }

  /* ---------- Firebase ---------- */
  var auth;
  try {
    var app = FB.initializeApp(CFG);
    auth = FB.initializeAuth(app, { persistence: [FB.indexedDBLocalPersistence, FB.browserLocalPersistence] });
    auth.languageCode = EN ? 'en' : 'pt_br';
  } catch (e) {
    mount(); box.textContent = ''; box.appendChild(el('div', { class: 'w' }, [el('div', { class: 'lg' }), el('h1', { text: t('Não foi possível carregar o login', 'Could not load sign-in') }), el('p', { class: 'sub', text: t('Feche e abra o app de novo.', 'Close and reopen the app.') })]));
    return;
  }

  /* ---------- telas ---------- */
  function field(id, label, type, ac, extra) {
    var inp = el('input', Object.assign({ id: id, type: type, autocomplete: ac, autocapitalize: 'off', spellcheck: 'false', maxlength: type === 'password' ? '128' : '254', required: '' }, extra || {}));
    if (type !== 'password') return [el('label', { for: id, text: label }), inp, inp];
    var eye = el('button', { type: 'button', class: 'eye', 'aria-label': t('Mostrar senha', 'Show password'), text: t('Mostrar', 'Show') });
    eye.addEventListener('click', function () { var s = inp.type === 'password'; inp.type = s ? 'text' : 'password'; eye.textContent = s ? t('Ocultar', 'Hide') : t('Mostrar', 'Show'); eye.setAttribute('aria-label', s ? t('Ocultar senha', 'Hide password') : t('Mostrar senha', 'Show password')); });
    return [el('label', { for: id, text: label }), el('div', { class: 'fld' }, [inp, eye]), inp];
  }
  function msg() { return el('div', { class: 'msg', role: 'alert', 'aria-live': 'polite' }); }
  function show(m, kind, text) { m.className = 'msg ' + kind; m.textContent = text; }
  function busy(btn, on, label) { btn.disabled = on; btn.textContent = on ? t('Aguarde…', 'Please wait…') : label; }
  function screen(nodes) { mount(); box.textContent = ''; var w = el('div', { class: 'w' }, [el('div', { class: 'lg', role: 'img', 'aria-label': 'StatsZone' })].concat(nodes)); box.appendChild(w); var f = box.querySelector('input'); if (f) setTimeout(function () { try { f.focus({ preventScroll: true }); } catch (e) {} }, 50); }

  function viewLogin(prefill) {
    var E = field('sze', t('E-mail', 'Email'), 'email', 'username', { inputmode: 'email' });
    var P = field('szp', t('Senha', 'Password'), 'password', 'current-password');
    if (prefill) E[2].value = prefill;
    var m = msg(); var LB = t('Entrar', 'Sign in');
    var btn = el('button', { type: 'submit', class: 'btn', text: LB });
    var form = el('form', { novalidate: '' }, [E[0], E[1], P[0], P[1], el('div', { class: 'row' }, [el('span'), el('button', { type: 'button', class: 'lnk', text: t('Esqueci minha senha', 'Forgot password'), onclick: function () { viewReset(E[2].value.trim()); } })]), btn, m]);
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var left = lockLeft(); if (left) { show(m, 'err', t('Muitas tentativas erradas. Tente de novo em ' + Math.ceil(left / 1000) + ' s.', 'Too many wrong attempts. Try again in ' + Math.ceil(left / 1000) + ' s.')); return; }
      var em = E[2].value.trim(), pw = P[2].value;
      if (!em || !pw) { show(m, 'err', t('Preencha e-mail e senha.', 'Fill in email and password.')); return; }
      busy(btn, true, LB);
      FB.signInWithEmailAndPassword(auth, em, pw).then(function () { okReset(); P[2].value = ''; }).catch(function (e) { fail(); P[2].value = ''; show(m, 'err', errText(e)); }).then(function () { busy(btn, false, LB); });
    });
    screen([el('h1', { text: t('Entrar', 'Sign in') }), el('p', { class: 'sub', text: t('Acesse sua conta do StatsZone.', 'Access your StatsZone account.') }), form,
      el('p', { class: 'alt' }, [document.createTextNode(t('Não tem conta? ', 'No account? ')), el('button', { type: 'button', class: 'lnk', text: t('Criar conta', 'Create account'), onclick: function () { viewSignup(E[2].value.trim()); } })])]);
  }

  function viewSignup(prefill) {
    var N = field('szn', t('Nome', 'Name'), 'text', 'name', { maxlength: '60', autocapitalize: 'words' });
    var E = field('sze2', t('E-mail', 'Email'), 'email', 'username', { inputmode: 'email' });
    var P = field('szp2', t('Senha', 'Password'), 'password', 'new-password');
    var C = field('szp3', t('Confirmar senha', 'Confirm password'), 'password', 'new-password');
    if (prefill) E[2].value = prefill;
    var list = el('ul', { class: 'rq', 'aria-label': t('Regras da senha', 'Password rules') });
    var meter = el('div', { class: 'meter', 'aria-hidden': 'true' }, [el('i')]);
    function upd() {
      var R = rules(P[2].value, E[2].value, N[2].value); list.textContent = '';
      var n = 0; R.forEach(function (r) { if (r[0]) n++; list.appendChild(el('li', { class: r[0] ? 'ok' : '', text: r[1] })); });
      var i = meter.firstChild; i.style.width = (n / R.length * 100) + '%'; i.style.background = n === R.length ? '#22C55E' : n >= 4 ? '#F59E0B' : '#EF4444';
    }
    [P[2], E[2], N[2]].forEach(function (x) { x.addEventListener('input', upd); }); upd();
    var m = msg(); var LB = t('Criar conta', 'Create account');
    var btn = el('button', { type: 'submit', class: 'btn', text: LB });
    var form = el('form', { novalidate: '' }, [N[0], N[1], E[0], E[1], P[0], P[1], meter, list, C[0], C[1], btn, m]);
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var nm = N[2].value.trim().replace(/[<>]/g, '').slice(0, 60), em = E[2].value.trim(), pw = P[2].value;
      if (!nm) { show(m, 'err', t('Digite seu nome.', 'Enter your name.')); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) { show(m, 'err', t('Digite um e-mail válido.', 'Enter a valid email.')); return; }
      if (!strongEnough(pw, em, nm)) { show(m, 'err', t('A senha precisa cumprir todas as regras da lista.', 'The password must meet every rule in the list.')); return; }
      if (pw !== C[2].value) { show(m, 'err', t('As senhas não são iguais.', 'Passwords do not match.')); return; }
      busy(btn, true, LB);
      var chk = FB.validatePassword ? FB.validatePassword(auth, pw).catch(function () { return { isValid: true }; }) : Promise.resolve({ isValid: true });
      chk.then(function (v) {
        if (v && v.isValid === false) { throw { code: 'auth/password-does-not-meet-requirements' }; }
        return FB.createUserWithEmailAndPassword(auth, em, pw);
      }).then(function (cred) {
        P[2].value = ''; C[2].value = '';
        return FB.updateProfile(cred.user, { displayName: nm }).catch(function () {}).then(function () { return FB.sendEmailVerification(cred.user).catch(function () {}); });
      }).catch(function (e) { show(m, 'err', errText(e)); }).then(function () { busy(btn, false, LB); });
    });
    screen([el('h1', { text: t('Criar conta', 'Create account') }), el('p', { class: 'sub', text: t('Leva menos de um minuto.', 'Takes less than a minute.') }), form,
      el('p', { class: 'alt' }, [document.createTextNode(t('Já tem conta? ', 'Have an account? ')), el('button', { type: 'button', class: 'lnk', text: t('Entrar', 'Sign in'), onclick: function () { viewLogin(E[2].value.trim()); } })])]);
  }

  function viewReset(prefill) {
    var E = field('sze3', t('E-mail da conta', 'Account email'), 'email', 'username', { inputmode: 'email' });
    if (prefill) E[2].value = prefill;
    var m = msg(); var LB = t('Enviar link', 'Send link');
    var btn = el('button', { type: 'submit', class: 'btn', text: LB });
    var form = el('form', { novalidate: '' }, [E[0], E[1], btn, m]);
    form.addEventListener('submit', function (ev) {
      ev.preventDefault(); var em = E[2].value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) { show(m, 'err', t('Digite um e-mail válido.', 'Enter a valid email.')); return; }
      busy(btn, true, LB);
      var done = function () { show(m, 'ok', t('Se existir uma conta com esse e-mail, enviamos um link para criar uma nova senha. Confira também o spam.', 'If an account exists for this email, we sent a link to set a new password. Check spam too.')); };
      FB.sendPasswordResetEmail(auth, em).then(done).catch(function (e) { if (/too-many-requests|network/.test((e && e.code) || '')) show(m, 'err', errText(e)); else done(); }).then(function () { busy(btn, false, LB); });
    });
    screen([el('h1', { text: t('Recuperar senha', 'Reset password') }), el('p', { class: 'sub', text: t('Enviamos um link para o seu e-mail.', 'We will email you a link.') }), form,
      el('p', { class: 'alt' }, [el('button', { type: 'button', class: 'lnk', text: t('Voltar para entrar', 'Back to sign in'), onclick: function () { viewLogin(E[2].value.trim()); } })])]);
  }

  var resendAt = 0;
  function viewVerify(user) {
    var m = msg();
    var b1 = el('button', { type: 'button', class: 'btn', text: t('Já confirmei', 'I have confirmed') });
    var b2 = el('button', { type: 'button', class: 'btn sec', text: t('Reenviar e-mail', 'Resend email') });
    b1.addEventListener('click', function () {
      busy(b1, true, t('Já confirmei', 'I have confirmed'));
      FB.reload(user).then(function () { return user.getIdToken(true); }).then(function () { if (user.emailVerified) enter(user); else show(m, 'err', t('Ainda não aparece como confirmado. Abra o link do e-mail e tente de novo.', 'Not confirmed yet. Open the link in the email and try again.')); })
        .catch(function (e) { show(m, 'err', errText(e)); }).then(function () { busy(b1, false, t('Já confirmei', 'I have confirmed')); });
    });
    b2.addEventListener('click', function () {
      var w = resendAt - Date.now(); if (w > 0) { show(m, 'err', t('Aguarde ' + Math.ceil(w / 1000) + ' s para reenviar.', 'Wait ' + Math.ceil(w / 1000) + ' s to resend.')); return; }
      resendAt = Date.now() + 60000;
      FB.sendEmailVerification(user).then(function () { show(m, 'ok', t('E-mail reenviado. Confira também o spam.', 'Email sent again. Check spam too.')); }).catch(function (e) { show(m, 'err', errText(e)); });
    });
    var p = el('p', { class: 'sub' }); p.appendChild(document.createTextNode(t('Enviamos um link de confirmação para ', 'We sent a confirmation link to '))); p.appendChild(el('b', { text: user.email || '' })); p.appendChild(document.createTextNode(t('. Abra o e-mail e toque no link para liberar sua conta.', '. Open the email and tap the link to activate your account.')));
    screen([el('h1', { text: t('Confirme seu e-mail', 'Confirm your email') }), p, b1, b2, m,
      el('p', { class: 'alt' }, [el('button', { type: 'button', class: 'lnk', text: t('Usar outra conta', 'Use another account'), onclick: function () { FB.signOut(auth); } })])]);
  }

  /* ---------- botão da conta (topo) ---------- */
  var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>';
  function closeMenu() { var x = document.getElementById('szacm'); if (x) x.remove(); }
  function acctBtn(user) {
    var tries = 0;
    (function add() {
      var w = document.getElementById('topctl');
      if (!w) { if (tries++ < 40) setTimeout(add, 250); return; }
      if (document.getElementById('szacct')) return;
      var b = document.createElement('button'); b.id = 'szacct'; b.type = 'button'; b.setAttribute('aria-label', t('Minha conta', 'My account')); b.innerHTML = ICON; /* ícone fixo, sem dados do usuário */
      b.addEventListener('click', function (ev) {
        ev.stopPropagation(); if (document.getElementById('szacm')) { closeMenu(); return; }
        var out = el('button', { type: 'button', text: t('Sair da conta', 'Sign out') });
        out.addEventListener('click', function () { closeMenu(); FB.signOut(auth); });
        document.body.appendChild(el('div', { id: 'szacm', role: 'menu' }, [el('b', { text: user.displayName || t('Minha conta', 'My account') }), el('div', { class: 'em', text: user.email || '' }), out]));
      });
      w.insertBefore(b, w.firstChild);
    })();
  }
  document.addEventListener('click', function (e) { if (!e.target.closest || (!e.target.closest('#szacm') && !e.target.closest('#szacct'))) closeMenu(); });

  function enter(user) {
    box.remove(); unlock(); acctBtn(user);
  }
  function leave() {
    closeMenu(); var a = document.getElementById('szacct'); if (a) a.remove();
    root.classList.add('szlock'); viewLogin();
  }

  FB.onAuthStateChanged(auth, function (user) {
    if (!user) { leave(); return; }
    if (!user.emailVerified) { root.classList.add('szlock'); viewVerify(user); return; }
    enter(user);
  });
})();
