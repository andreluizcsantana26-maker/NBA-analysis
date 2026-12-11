/* StatsZone · login (Firebase Authentication) + portão no servidor (middleware.js)
   Dois modos:
   - window.SZ_GATE === 'login' (entrar.html): tela de entrar / criar conta / recuperar senha /
     confirmar e-mail. Ao entrar, grava o token no cookie "sz_t" e recarrega o mesmo endereço;
     o servidor confere o token e então entrega o app.
   - dentro do app (index.html / futebol.html): sem tela; mantém o cookie renovado (o token do
     Firebase vale 1 h), põe o botão da conta no topo e, ao sair, apaga o cookie e volta ao login.
   Segurança: senha só no Firebase (com hash), e-mail precisa ser confirmado, mensagens genéricas
   (não revelam se um e-mail tem conta), trava local após tentativas erradas, nada digitado vai
   para innerHTML. */
(function () {
  'use strict';
  var root = document.documentElement;
  var LOGIN = window.SZ_GATE === 'login';
  var EN = (function () { try { return localStorage.getItem('lang') === 'en'; } catch (e) { return false; } })();
  function t(pt, en) { return EN ? en : pt; }

  var CFG = window.SZ_FIREBASE || null;
  var FB = window.SZFB || null;
  if (!CFG || !CFG.apiKey || !FB) {
    if (LOGIN) { var p = document.getElementById('szwait'); if (p) p.textContent = t('Login ainda não configurado.', 'Sign-in is not configured yet.'); }
    return;
  }

  /* ---------- cookie com o token (lido pelo servidor) ---------- */
  var CK = 'sz_t';
  var lastTok = '';
  function setTok(tok) {
    /* o cookie dura 7 dias: o servidor aceita o token vencido por esse tempo (só a assinatura),
       assim abrir o app ou tocar numa notificação não passa pela tela de login */
    var exp = 7 * 86400;
    document.cookie = CK + '=' + tok + '; Path=/; Max-Age=' + exp + '; Secure; SameSite=Lax';
    lastTok = tok;
  }
  function clearTok() { document.cookie = CK + '=; Path=/; Max-Age=0; Secure; SameSite=Lax'; lastTok = ''; }
  function freshTok(user, force) { return user.getIdToken(!!force).then(function (tok) { if (tok !== lastTok) setTok(tok); return tok; }); }

  /* ---------- Firebase ---------- */
  var auth;
  try {
    var app = FB.initializeApp(CFG);
    auth = FB.initializeAuth(app, { persistence: [FB.indexedDBLocalPersistence, FB.browserLocalPersistence] });
    auth.languageCode = EN ? 'en' : 'pt-BR';
  } catch (e) {
    if (LOGIN) { var w = document.getElementById('szwait'); if (w) w.textContent = t('Não foi possível carregar o login. Feche e abra de novo.', 'Could not load sign-in. Close and reopen.'); }
    return;
  }

  /* ---------- helpers de DOM (sem innerHTML com dados do usuário) ---------- */
  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    if (attrs) for (var k in attrs) { if (k === 'text') n.textContent = attrs[k]; else if (k === 'class') n.className = attrs[k]; else if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), attrs[k]); else n.setAttribute(k, attrs[k]); }
    (kids || []).forEach(function (c) { if (c) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }

  if (!LOGIN) { appMode(); return; }

  /* =================================================================== */
  /* ===================== MODO LOGIN (entrar.html) ===================== */
  /* =================================================================== */
  var box = document.getElementById('szauth');

  /* regras de senha */
  var COMMON = ['password', 'senha', '123456', '12345678', 'qwerty', 'abc123', 'iloveyou', 'admin', 'welcome', 'statszone', 'futebol', 'flamengo', 'corinthians', 'palmeiras', 'brasil'];
  function rules(pw, email) {
    var low = (pw || '').toLowerCase();
    var user = (email || '').split('@')[0].toLowerCase();
    return [
      [pw.length >= 8, t('8+ caracteres', '8+ characters')],
      [/[A-Za-zÀ-ÿ]/.test(pw), t('Uma letra', 'A letter')],
      [/[0-9]/.test(pw), t('Um número', 'A number')],
      [pw.length > 0 && !(user.length >= 3 && low.indexOf(user) >= 0) && !COMMON.some(function (c) { return low.indexOf(c) >= 0; }) && !/(.)\1\1\1/.test(pw), t('Não óbvia', 'Not obvious')]
    ];
  }
  function strongEnough(pw, email) { return rules(pw, email).every(function (r) { return r[0]; }) && pw.length <= 128; }

  /* trava local contra tentativas repetidas */
  var LK = 'szauthlk';
  function lockInfo() { try { return JSON.parse(localStorage.getItem(LK) || '{"n":0,"u":0}'); } catch (e) { return { n: 0, u: 0 }; } }
  function lockLeft() { var i = lockInfo(); return Math.max(0, i.u - Date.now()); }
  function fail() { var i = lockInfo(); i.n++; if (i.n >= 5) { var s = Math.min(900, 30 * Math.pow(2, i.n - 5)); i.u = Date.now() + s * 1000; } try { localStorage.setItem(LK, JSON.stringify(i)); } catch (e) {} }
  function okReset() { try { localStorage.removeItem(LK); } catch (e) {} }

  function errText(e) {
    var c = (e && e.code) || '';
    if (/invalid-credential|wrong-password|user-not-found|invalid-email|invalid-login/.test(c)) return t('E-mail ou senha incorretos.', 'Wrong email or password.');
    if (/too-many-requests/.test(c)) return t('Muitas tentativas. Aguarde alguns minutos e tente de novo.', 'Too many attempts. Wait a few minutes and try again.');
    if (/network/.test(c)) return t('Sem conexão. Verifique a internet e tente de novo.', 'No connection. Check your internet and try again.');
    if (/email-already-in-use/.test(c)) return t('Não foi possível criar a conta com esse e-mail. Se você já tem conta, entre ou recupere a senha.', 'Could not create an account with this email. If you already have one, sign in or reset your password.');
    if (/weak-password|password-does-not-meet/.test(c)) return t('A senha não atende às regras de segurança.', 'The password does not meet the security rules.');
    if (/user-disabled/.test(c)) return t('Esta conta está desativada.', 'This account is disabled.');
    return t('Não deu certo agora. Tente de novo em instantes.', 'That did not work. Try again in a moment.');
  }

  function field(id, label, type, ac, extra) {
    var inp = el('input', Object.assign({ id: id, type: type, autocomplete: ac, autocapitalize: 'off', spellcheck: 'false', maxlength: type === 'password' ? '128' : '254', required: '' }, extra || {}));
    var lab = el('label', { for: id, text: label });
    if (type !== 'password') return [lab, inp, inp];
    var eye = el('button', { type: 'button', class: 'eye', 'aria-label': t('Mostrar senha', 'Show password'), text: t('Mostrar', 'Show') });
    eye.addEventListener('click', function () { var s = inp.type === 'password'; inp.type = s ? 'text' : 'password'; eye.textContent = s ? t('Ocultar', 'Hide') : t('Mostrar', 'Show'); eye.setAttribute('aria-label', s ? t('Ocultar senha', 'Hide password') : t('Mostrar senha', 'Show password')); });
    return [lab, el('div', { class: 'fld' }, [inp, eye]), inp];
  }
  function msg() { return el('div', { class: 'msg', role: 'alert', 'aria-live': 'polite' }); }
  function show(m, kind, text) { m.className = 'msg ' + kind; m.textContent = text; }
  function busy(btn, on, label) { btn.disabled = on; btn.textContent = on ? t('Aguarde…', 'Please wait…') : label; }
  function title(a, b) { return el('h1', null, [a + ' ', el('em', { text: b })]); }
  function tabs(active, email) {
    function tb(k, label, go) { return el('button', { type: 'button', role: 'tab', 'aria-selected': String(active === k), class: active === k ? 'on' : '', text: label, onclick: function () { if (active !== k) go(email()); } }); }
    return el('div', { class: 'seg', role: 'tablist' }, [tb('in', t('Entrar', 'Sign in'), viewLogin), tb('up', t('Criar conta', 'Create account'), viewSignup)]);
  }
  function screen(nodes) {
    box.textContent = '';
    box.appendChild(el('div', { class: 'card' }, nodes));
    var f = box.querySelector('input');
    if (f && window.matchMedia('(min-width:700px)').matches) setTimeout(function () { try { f.focus({ preventScroll: true }); } catch (e) {} }, 50);
  }

  /* ---------- CPF: 1 conta por CPF (guardado só como hash) ----------
     Firestore: cpfs/{hash} = { uid } e usuarios/{uid} = { nome, email, cpf: hash, criado }.
     As regras do Firestore só deixam criar os dois juntos e nunca alterar. */
  var PID = CFG.projectId;
  var FSB = 'https://firestore.googleapis.com/v1/projects/' + PID + '/databases/(default)/documents';
  function cpfDig(v) { return String(v || '').replace(/\D/g, '').slice(0, 11); }
  function cpfMask(v) { var d = cpfDig(v); return d.replace(/^(\d{3})(\d)/, '$1.$2').replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3').replace(/\.(\d{3})(\d{1,2})$/, '.$1-$2'); }
  function cpfOk(v) {
    var d = cpfDig(v); if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return false;
    for (var k = 9; k < 11; k++) { var s = 0; for (var i = 0; i < k; i++) s += +d[i] * (k + 1 - i); var r = (s * 10) % 11 % 10; if (r !== +d[k]) return false; }
    return true;
  }
  function cpfHash(v) {
    var data = new TextEncoder().encode('statszone-cpf:' + cpfDig(v));
    return crypto.subtle.digest('SHA-256', data).then(function (b) { return Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); });
  }
  var CPFK = 'szcpf:';
  function cpfKnown(uid) { try { return localStorage.getItem(CPFK + uid) === '1'; } catch (e) { return false; } }
  function cpfRemember(uid) { try { localStorage.setItem(CPFK + uid, '1'); } catch (e) {} }
  /* a conta já tem CPF? (lê a própria ficha) */
  function hasCpf(user) {
    /* sempre confere no servidor (o portão do servidor também confere) */
    return user.getIdToken().then(function (tok) {
      return fetch(FSB + '/usuarios/' + user.uid, { headers: { authorization: 'Bearer ' + tok } }).then(function (r) {
        if (r.status === 404 || r.status === 403) return false;
        if (!r.ok) throw new Error('fs ' + r.status);
        return r.json().then(function (j) { var ok = !!(j.fields && j.fields.cpf); if (ok) cpfRemember(user.uid); return ok; });
      });
    });
  }
  /* grava CPF + ficha numa única operação; falha se o CPF já tiver dono */
  function claimCpf(user, nome, cpf) {
    return Promise.all([user.getIdToken(), cpfHash(cpf)]).then(function (x) {
      var tok = x[0], h = x[1], base = 'projects/' + PID + '/databases/(default)/documents/';
      var body = { writes: [
        { update: { name: base + 'usuarios/' + user.uid, fields: { nome: { stringValue: nome || '' }, email: { stringValue: user.email || '' }, cpf: { stringValue: h } } },
          currentDocument: { exists: false }, updateTransforms: [{ fieldPath: 'criado', setToServerValue: 'REQUEST_TIME' }] },
        { update: { name: base + 'cpfs/' + h, fields: { uid: { stringValue: user.uid } } }, currentDocument: { exists: false } }
      ] };
      return fetch(FSB.replace(/\/documents$/, '/documents:commit'), { method: 'POST', headers: { authorization: 'Bearer ' + tok, 'content-type': 'application/json' }, body: JSON.stringify(body) })
        .then(function (r) { if (r.ok) { cpfRemember(user.uid); return true; } return r.json().catch(function () { return {}; }).then(function (j) {
          var st = (j.error && j.error.status) || '';
          var e = new Error(st || 'fs'); e.code = /FAILED_PRECONDITION|ALREADY_EXISTS|PERMISSION_DENIED/.test(st) ? 'cpf/em-uso' : 'cpf/falha'; e.st = st; throw e; }); });
    });
  }
  /* desfaz a conta recém-criada quando o CPF não pôde ser registrado */
  function dropUser(user) {
    return user.getIdToken().then(function (tok) {
      return fetch('https://identitytoolkit.googleapis.com/v1/accounts:delete?key=' + encodeURIComponent(CFG.apiKey), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ idToken: tok }) });
    }).catch(function () {}).then(function () { return FB.signOut(auth).catch(function () {}); });
  }
  function cpfField() {
    var C = field('szc', 'CPF', 'text', 'off', { inputmode: 'numeric', maxlength: '14', placeholder: '000.000.000-00' });
    C[2].addEventListener('input', function () { var p = C[2].selectionStart === C[2].value.length; C[2].value = cpfMask(C[2].value); if (p) C[2].selectionStart = C[2].selectionEnd = C[2].value.length; });
    return C;
  }
  /* pagar na hora (Kirvano), para quem não quer esperar o teste grátis */
  var VENDA = { link: 'https://pay.kirvano.com/efe8aabf-8d9f-4f3f-b367-45e7e6a13a3b', preco: '24,99' };
  /* sem preço no cadastro: destaque do teste grátis + link discreto para quem já quer assinar */
  function planos() {
    return el('p', { class: 'alt planos' }, [t('Já quer assinar? ', 'Want to subscribe now? '), el('a', { class: 'lnk', href: '/assinar.html', text: t('Ver planos', 'See plans') })]);
  }
  function trialBox() {
    return el('div', { class: 'paybox trial' }, [
      el('p', { class: 'pt' }, [el('b', { text: t('7 dias grátis, sem cartão.', '7 days free, no card.') }), t(' Você só assina se gostar.', ' You only subscribe if you like it.')])
    ]);
  }
  function payBox(email) {
    var note = email ? [t('Use o mesmo e-mail na compra: ', 'Use the same email at checkout: '), el('b', { text: email }), '.'] : [t('Use na compra o mesmo e-mail da conta.', 'Use the same email as your account at checkout.')];
    return el('div', { class: 'paybox' }, [
      el('p', { class: 'pt' }, [el('b', { text: t('7 dias grátis', '7 days free') }), t(' para testar tudo. Ou, se preferir, assine agora.', ' to try everything. Or, if you prefer, subscribe now.')]),
      el('a', { class: 'btn sec pay', href: VENDA.link, target: '_blank', rel: 'noopener', text: t('Assinar agora · R$ ' + VENDA.preco + '/mês', 'Subscribe now · R$ ' + VENDA.preco + '/mo') }),
      el('p', { class: 'pn' }, note)
    ]);
  }
  var CPF_USADO = t('Esse CPF já tem uma conta no StatsZone. Entre com o e-mail dessa conta ou use "Esqueci minha senha".', 'This CPF already has a StatsZone account. Sign in with that account’s email or use "Forgot password".');

  function viewLogin(prefill) {
    var E = field('sze', t('E-mail', 'Email'), 'email', 'username', { inputmode: 'email' });
    var P = field('szp', t('Senha', 'Password'), 'password', 'current-password');
    if (prefill) E[2].value = prefill;
    var m = msg(); var LB = t('Entrar', 'Sign in');
    var btn = el('button', { type: 'submit', class: 'btn', text: LB });
    var form = el('form', { novalidate: '' }, [E[0], E[1], P[0], P[1],
      el('div', { class: 'row' }, [el('button', { type: 'button', class: 'lnk', text: t('Esqueci minha senha', 'Forgot password'), onclick: function () { viewReset(E[2].value.trim()); } })]), btn, m]);
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var left = lockLeft(); if (left) { show(m, 'err', t('Muitas tentativas erradas. Tente de novo em ' + Math.ceil(left / 1000) + ' s.', 'Too many wrong attempts. Try again in ' + Math.ceil(left / 1000) + ' s.')); return; }
      var em = E[2].value.trim(), pw = P[2].value;
      if (!em || !pw) { show(m, 'err', t('Preencha e-mail e senha.', 'Fill in email and password.')); return; }
      busy(btn, true, LB);
      FB.signInWithEmailAndPassword(auth, em, pw).then(function () { okReset(); P[2].value = ''; }).catch(function (e) { fail(); P[2].value = ''; show(m, 'err', errText(e)); busy(btn, false, LB); });
    });
    screen([title(t('Entre na', 'Enter the'), t('arena', 'arena')), el('p', { class: 'sub', text: t('Números, tendências e confrontos de cada jogo de futebol, NBA e UFC.', 'Numbers, trends and matchups for every football, NBA and UFC game.') }),
      tabs('in', function () { return E[2].value.trim(); }), form, planos()]);
  }

  /* ---------- corrigir cadastro: apaga a conta (ficha + CPF + login) e volta ao formulário ---------- */
  var afterOut = null;
  function viewCorrigir(user) {
    var m = msg(); var LB = t('Apagar e cadastrar de novo', 'Delete and sign up again');
    var P = field('szpc', t('Senha desta conta', 'This account\'s password'), 'password', 'current-password');
    var btn = el('button', { type: 'submit', class: 'btn', text: LB });
    var nome = user.displayName || '', email = user.email || '';
    var form = el('form', { novalidate: '' }, [P[0], P[1], btn, m]);
    form.addEventListener('submit', function (ev) {
      ev.preventDefault(); var pw = P[2].value; if (!pw) { show(m, 'err', t('Digite a senha.', 'Enter the password.')); return; }
      busy(btn, true, LB);
      FB.signInWithEmailAndPassword(auth, email, pw).then(function (cred) { P[2].value = ''; return cred.user.getIdToken(true); })
        .then(function (tok) { return fetch('/api/conta-excluir', { method: 'POST', headers: { authorization: 'Bearer ' + tok } }); })
        .then(function (r) { if (!r.ok) throw { code: 'corrigir/' + r.status };
          afterOut = function () { viewSignup(email, nome, t('Pronto! Cadastro anterior apagado. Confira os dados e crie a conta de novo.', 'Done! Previous sign-up deleted. Check your details and create the account again.')); };
          clearTok(); return FB.signOut(auth); })
        .catch(function (e) { P[2].value = ''; show(m, 'err', /^corrigir/.test((e && e.code) || '') ? t('Não foi possível apagar agora. Tente de novo em alguns minutos.', 'Could not delete now. Try again in a few minutes.') : errText(e)); busy(btn, false, LB); });
    });
    screen([title(t('Corrigir', 'Fix your'), t('cadastro', 'sign-up')),
      el('p', { class: 'sub' }, [t('Errou o e-mail ou o CPF? Vamos apagar o cadastro de ', 'Typed the wrong email or CPF? We will delete the sign-up for '), el('b', { text: email }), t(' e liberar o CPF na hora. Depois é só criar a conta de novo com os dados certos.', ' and free the CPF right away. Then create the account again with the right details.')]),
      form,
      el('p', { class: 'foot', style: 'margin-top:12px;text-align:left', text: t('Se você é assinante, a assinatura não é cancelada: use o mesmo e-mail da compra na conta nova.', 'If you are a subscriber, the subscription is not cancelled: use the purchase email on the new account.') }),
      el('p', { class: 'alt' }, [el('button', { type: 'button', class: 'lnk', text: t('Voltar', 'Back'), onclick: function () { if (user.emailVerified) location.replace('/'); else viewVerify(user); } })])]);
  }

  function viewSignup(prefill, preNome, aviso) {
    var N = field('szn', t('Nome', 'Name'), 'text', 'name', { maxlength: '60', autocapitalize: 'words' });
    var C = cpfField();
    var E = field('sze2', t('E-mail', 'Email'), 'email', 'username', { inputmode: 'email' });
    var P = field('szp2', t('Senha', 'Password'), 'password', 'new-password');
    if (prefill) E[2].value = prefill;
    if (preNome) N[2].value = preNome;
    var list = el('ul', { class: 'rq', 'aria-label': t('Regras da senha', 'Password rules') });
    function upd() { list.textContent = ''; rules(P[2].value, E[2].value).forEach(function (r) { list.appendChild(el('li', { class: r[0] ? 'ok' : '', text: r[1] })); }); }
    [P[2], E[2]].forEach(function (x) { x.addEventListener('input', upd); }); upd();
    var m = msg(); var LB = t('Criar conta', 'Create account');
    var btn = el('button', { type: 'submit', class: 'btn', text: LB });
    var form = el('form', { novalidate: '' }, [N[0], N[1], C[0], C[1], E[0], E[1], P[0], P[1], list, btn, m,
      el('p', { class: 'foot', style: 'margin-top:12px;text-align:left', text: t('Pedimos o CPF só para garantir uma conta por pessoa. Ele é guardado de forma protegida e não aparece para ninguém.', 'We ask for your CPF only to ensure one account per person. It is stored protected and never shown.') }),
      el('p', { class: 'foot', style: 'margin-top:8px;text-align:left' }, [t('Ao criar a conta, você concorda com os ', 'By creating an account you agree to the '), el('a', { href: '/termos.html', target: '_blank', rel: 'noopener', style: 'color:#FF7A2F', text: t('Termos e Condições de Uso', 'Terms and Conditions') }), t(' e a ', ' and the '), el('a', { href: '/privacidade.html', target: '_blank', rel: 'noopener', style: 'color:#FF7A2F', text: t('Política de Privacidade', 'Privacy Policy') }), '.'])]);
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var nm = N[2].value.trim().replace(/[<>]/g, '').slice(0, 60), em = E[2].value.trim(), pw = P[2].value;
      if (!nm) { show(m, 'err', t('Digite seu nome.', 'Enter your name.')); return; }
      var cpf = C[2].value;
      if (!cpfOk(cpf)) { show(m, 'err', t('Digite um CPF válido.', 'Enter a valid CPF.')); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) { show(m, 'err', t('Digite um e-mail válido.', 'Enter a valid email.')); return; }
      if (!strongEnough(pw, em)) { show(m, 'err', t('A senha precisa cumprir as regras da lista.', 'The password must meet the rules in the list.')); return; }
      busy(btn, true, LB);
      var chk = FB.validatePassword ? FB.validatePassword(auth, pw).catch(function () { return { isValid: true }; }) : Promise.resolve({ isValid: true });
      chk.then(function (v) {
        if (v && v.isValid === false) throw { code: 'auth/password-does-not-meet-requirements' };
        return FB.createUserWithEmailAndPassword(auth, em, pw);
      }).then(function (cred) {
        P[2].value = '';
        return claimCpf(cred.user, nm, cpf).catch(function (e) { return dropUser(cred.user).then(function () { throw e; }); }).then(function () { return cred; });
      }).then(function (cred) {
        return FB.updateProfile(cred.user, { displayName: nm }).catch(function () {}).then(function () { return FB.sendEmailVerification(cred.user).catch(function () {}); }).then(function () { viewVerify(cred.user); });
      }).catch(function (e) { show(m, 'err', e && e.code === 'cpf/em-uso' ? CPF_USADO : errText(e)); busy(btn, false, LB); });
    });
    screen([title(t('Crie sua', 'Create your'), t('conta', 'account')), el('p', { class: 'sub', text: t('Leva menos de um minuto.', 'Takes less than a minute.') }),
      tabs('up', function () { return E[2].value.trim(); }), form, planos()]);
    if (aviso) show(m, 'ok', aviso);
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
    screen([title(t('Nova', 'New'), t('senha', 'password')), el('p', { class: 'sub', text: t('Enviamos um link para o seu e-mail.', 'We will email you a link.') }), form,
      el('p', { class: 'alt' }, [el('button', { type: 'button', class: 'lnk', text: t('Voltar para entrar', 'Back to sign in'), onclick: function () { viewLogin(E[2].value.trim()); } })])]);
  }

  function viewCpf(user) {
    var C = cpfField(); var m = msg(); var LB = t('Continuar', 'Continue');
    var btn = el('button', { type: 'submit', class: 'btn', text: LB });
    var form = el('form', { novalidate: '' }, [C[0], C[1], btn, m]);
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (!cpfOk(C[2].value)) { show(m, 'err', t('Digite um CPF válido.', 'Enter a valid CPF.')); return; }
      busy(btn, true, LB);
      claimCpf(user, user.displayName || '', C[2].value).then(function () { enter(user, true); })
        .catch(function (e) { show(m, 'err', e && e.code === 'cpf/em-uso' ? CPF_USADO : t('Não deu certo agora. Tente de novo em instantes.', 'That did not work. Try again in a moment.')); busy(btn, false, LB); });
    });
    var p = el('p', { class: 'sub' }, [t('Para manter uma conta por pessoa, informe o CPF de ', 'To keep one account per person, enter the CPF for '), el('b', { text: user.email || '' }), '.']);
    screen([title(t('Complete seu', 'Complete your'), t('cadastro', 'profile')), p, form,
      el('p', { class: 'alt' }, [el('button', { type: 'button', class: 'lnk', text: t('Usar outra conta', 'Use another account'), onclick: function () { FB.signOut(auth); } })])]);
  }

  var resendAt = 0;
  function viewVerify(user) {
    var m = msg(); var L1 = t('Já confirmei', 'I have confirmed');
    var b1 = el('button', { type: 'button', class: 'btn', text: L1 });
    var b2 = el('button', { type: 'button', class: 'btn sec', text: t('Reenviar e-mail', 'Resend email') });
    b1.addEventListener('click', function () {
      busy(b1, true, L1);
      FB.reload(user).then(function () { return user.getIdToken(true); }).then(function () { if (user.emailVerified) hasCpf(user).then(function (ok) { if (ok) enter(user, true); else viewCpf(user); }).catch(function () { enter(user, true); }); else { show(m, 'err', t('Ainda não aparece como confirmado. Abra o link do e-mail e tente de novo.', 'Not confirmed yet. Open the link in the email and try again.')); busy(b1, false, L1); } })
        .catch(function (e) { show(m, 'err', errText(e)); busy(b1, false, L1); });
    });
    b2.addEventListener('click', function () {
      var w = resendAt - Date.now(); if (w > 0) { show(m, 'err', t('Aguarde ' + Math.ceil(w / 1000) + ' s para reenviar.', 'Wait ' + Math.ceil(w / 1000) + ' s to resend.')); return; }
      resendAt = Date.now() + 60000;
      FB.sendEmailVerification(user).then(function () { show(m, 'ok', t('E-mail reenviado. Confira também o spam.', 'Email sent again. Check spam too.')); }).catch(function (e) { show(m, 'err', errText(e)); });
    });
    var p = el('p', { class: 'sub' }, [t('Enviamos um link para ', 'We sent a link to '), el('b', { text: user.email || '' }), t('. Toque nele e volte aqui para liberar sua conta.', '. Tap it and come back here to activate your account.')]);
    var spam = el('p', { class: 'spamtip' }, [el('b', { text: t('Não chegou?', 'Didn’t get it?') }), t(' Confira também a caixa de spam, lixo eletrônico e promoções. Pode levar alguns minutos.', ' Also check your spam, junk and promotions folders. It can take a few minutes.')]);
    screen([title(t('Confirme o', 'Confirm your'), t('e-mail', 'email')), p, spam, b1, b2, m,
      el('p', { class: 'alt' }, [el('button', { type: 'button', class: 'lnk', text: t('Errei o e-mail ou o CPF', 'I typed the wrong email or CPF'), onclick: function () { viewCorrigir(user); } })]),
      el('p', { class: 'alt' }, [el('button', { type: 'button', class: 'lnk', text: t('Usar outra conta', 'Use another account'), onclick: function () { FB.signOut(auth); } })])]);
  }

  function viewStuck() {
    var b = el('button', { type: 'button', class: 'btn sec', text: t('Sair e entrar de novo', 'Sign out and sign in again'), onclick: function () { try { sessionStorage.removeItem('szgo'); } catch (e) {} clearTok(); FB.signOut(auth); } });
    screen([title(t('Quase', 'Almost'), t('lá', 'there')), el('p', { class: 'sub', text: t('Sua conta entrou, mas o acesso não foi liberado. Confira a data e hora do aparelho e tente de novo.', 'You are signed in, but access was not granted. Check the device date and time and try again.') }),
      el('button', { type: 'button', class: 'btn', text: t('Tentar de novo', 'Try again'), onclick: function () { try { sessionStorage.removeItem('szgo'); } catch (e) {} location.reload(); } }), b]);
  }

  /* entra: grava o token e recarrega o mesmo endereço (o servidor agora entrega o app) */
  function enter(user, force) {
    var n = 0; try { var g = JSON.parse(sessionStorage.getItem('szgo') || '{}'); n = (Date.now() - (g.t || 0) < 30000) ? (g.n || 0) : 0; } catch (e) {}
    if (n >= 2) { viewStuck(); return; }
    box.textContent = ''; box.appendChild(el('div', { class: 'wait', text: t('Entrando…', 'Signing in…') }));
    freshTok(user, force).then(function () {
      try { sessionStorage.setItem('szgo', JSON.stringify({ n: n + 1, t: Date.now() })); } catch (e) {}
      location.replace(location.pathname + location.search + location.hash);
    }).catch(function () { viewLogin(user.email); });
  }

  FB.onAuthStateChanged(auth, function (user) {
    if (!user) { clearTok(); if (afterOut) { var f = afterOut; afterOut = null; f(); } else viewLogin(); return; }
    if (!user.emailVerified) { viewVerify(user); return; }
    if (/[?&]corrigir=1/.test(location.search)) { viewCorrigir(user); return; }
    hasCpf(user).then(function (ok) { if (ok) enter(user); else viewCpf(user); })
      .catch(function () { box.textContent = ''; box.appendChild(el('div', { class: 'wait', text: t('Sem conexão. Tentando de novo…', 'No connection. Retrying…') })); setTimeout(function () { location.reload(); }, 4000); });
  });

  /* =================================================================== */
  /* ========================= MODO APP ================================= */
  /* =================================================================== */
  function appMode() {
    try { sessionStorage.removeItem('szgo'); } catch (e) {}
    var css = '' +
      '#szacct{width:32px;display:flex;align-items:center;justify-content:center;border:1px solid var(--line,#2A2F37);background:var(--s1,#0E1116);border-radius:6px;padding:0;color:var(--t2,#C9CED6);cursor:pointer}' +
      '#szacct svg{width:16px;height:16px}' +
      '#szacm{position:fixed;z-index:2147482000;top:calc(env(safe-area-inset-top) + 56px);right:10px;min-width:230px;max-width:calc(100vw - 20px);background:#0D1117;color:#F2F4F7;border:1px solid #232B36;border-radius:14px;padding:14px;box-shadow:0 14px 40px rgba(0,0,0,.6);font:14px/1.4 Inter,system-ui,sans-serif}' +
      '#szacm b{display:block;font-size:15px}' +
      '#szacm .em{color:#9AA4B2;font-size:13px;word-break:break-all;margin:2px 0 12px}' +
      '#szacm .fix{display:block;margin-top:10px;text-align:center;color:#9AA4B2;font-size:13px;text-decoration:underline}' +
      '#szacm button{width:100%;height:42px;border-radius:10px;border:1px solid #232B36;background:#151B23;color:#F2F4F7;font:inherit;font-weight:600;cursor:pointer}';
    var st = document.createElement('style'); st.id = 'szauthcss'; st.textContent = css; document.head.appendChild(st);

    var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>';
    function closeMenu() { var x = document.getElementById('szacm'); if (x) x.remove(); }
    function goLogin() { clearTok(); location.replace(location.pathname + location.search + location.hash); }
    function acctBtn(user) {
      var tries = 0;
      (function add() {
        var w = document.getElementById('topctl');
        if (!w) { if (tries++ < 40) setTimeout(add, 250); return; }
        if (document.getElementById('szacct')) return;
        var b = document.createElement('button'); b.id = 'szacct'; b.type = 'button'; b.setAttribute('aria-label', t('Minha conta', 'My account')); b.innerHTML = ICON; /* ícone fixo */
        b.addEventListener('click', function (ev) {
          ev.stopPropagation(); if (document.getElementById('szacm')) { closeMenu(); return; }
          var out = el('button', { type: 'button', text: t('Sair da conta', 'Sign out') });
          out.addEventListener('click', function () { closeMenu(); FB.signOut(auth).then(goLogin, goLogin); });
          var fix = el('a', { class: 'fix', href: '/entrar.html?corrigir=1', text: t('Errei o e-mail ou o CPF', 'Wrong email or CPF') });
          document.body.appendChild(el('div', { id: 'szacm', role: 'menu' }, [el('b', { text: user.displayName || t('Minha conta', 'My account') }), el('div', { class: 'em', text: user.email || '' }), out, fix]));
        });
        w.insertBefore(b, w.firstChild);
      })();
    }
    document.addEventListener('click', function (e) { if (!e.target.closest || (!e.target.closest('#szacm') && !e.target.closest('#szacct'))) closeMenu(); });

    var cur = null;
    function keep() { if (cur) freshTok(cur).catch(function () {}); }
    FB.onAuthStateChanged(auth, function (user) {
      if (!user || !user.emailVerified) { goLogin(); return; }
      cur = user; keep(); acctBtn(user); trialBar(user);
    });

    /* ---------- teste grátis: cronômetro dos 7 dias ----------
       Conta a partir do cadastro do CPF (usuarios/{uid}.criado). Assinante não vê nada.
       Ao zerar, vai para a tela "teste acabou" (o servidor também bloqueia o app). */
    var TRIAL_MS = 7 * 24 * 3600 * 1000;
    var FSD = 'https://firestore.googleapis.com/v1/projects/' + CFG.projectId + '/databases/(default)/documents/';
    function fsDoc(path, tok) {
      return fetch(FSD + path, { headers: { authorization: 'Bearer ' + tok } }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
    }
    function two(n) { return (n < 10 ? '0' : '') + n; }
    function trialBar(user) {
      if (document.getElementById('sztrial')) return;
      user.getIdToken().then(function (tok) {
        return Promise.all([fsDoc('usuarios/' + user.uid, tok), fsDoc('assinantes/' + encodeURIComponent(String(user.email || '').toLowerCase()), tok)]);
      }).then(function (x) {
        var a = x[1] && x[1].fields;
        if (a && a.ativo && a.ativo.booleanValue === true) { var ate = a.ate && a.ate.timestampValue ? Date.parse(a.ate.timestampValue) : 0; if (!ate || ate > Date.now()) return; }
        var c = x[0] && x[0].fields && x[0].fields.criado && x[0].fields.criado.timestampValue;
        var end = c ? Date.parse(c) + TRIAL_MS : 0;
        if (!end) return;
        var css = '#sztrial{position:fixed;z-index:2147481000;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom) + 78px);display:flex;align-items:center;gap:10px;' +
          'background:#0D1117;border:1px solid rgba(255,122,47,.55);border-radius:999px;padding:6px 6px 6px 14px;box-shadow:0 8px 28px rgba(0,0,0,.55);font:600 13px/1 Inter,system-ui,sans-serif;color:#C9CED6;white-space:nowrap}' +
          '#sztrial b{font:800 italic 20px/1 "Barlow Condensed",Inter,sans-serif;color:#F2F4F7;letter-spacing:.02em;font-variant-numeric:tabular-nums;min-width:66px}' +
          '#sztrial a{display:inline-flex;align-items:center;height:30px;padding:0 12px;border-radius:999px;background:#FF7A2F;color:#140700;text-decoration:none;font-weight:700}' +
          '#sztrial a:focus-visible{outline:2px solid #fff;outline-offset:2px}' +
          '@media(min-width:1024px){#sztrial{bottom:20px;left:auto;right:20px;transform:none}}';
        var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
        var clock = el('b', { 'aria-hidden': 'true' });
        var bar = el('div', { id: 'sztrial', role: 'status' }, [el('span', { text: t('Teste grátis', 'Free trial') }), clock,
          el('a', { href: '/assinar.html', text: t('Assinar', 'Subscribe') })]);
        function tick() {
          var left = end - Date.now();
          if (left <= 0) { clearInterval(iv); location.replace('/teste-acabou.html'); return; }
          var s = Math.floor(left / 1000);
          var dd = Math.floor(s / 86400);
          clock.textContent = (dd ? dd + 'd ' : '') + two(Math.floor(s / 3600) % 24) + ':' + two(Math.floor(s / 60) % 60) + ':' + two(s % 60);
          bar.setAttribute('aria-label', t('Teste grátis: faltam ' + Math.ceil(s / 3600) + ' horas', 'Free trial: ' + Math.ceil(s / 3600) + ' hours left'));
        }
        var iv = setInterval(tick, 1000); tick();
        document.body.appendChild(bar);
      });
    }
    /* o token vale 1 h: renova a cada 5 min e ao voltar para o app */
    setInterval(keep, 5 * 60 * 1000);
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') keep(); });
  }
})();
