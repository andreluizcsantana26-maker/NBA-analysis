(function(){
'use strict';
var HERE=/futebol\.html$/.test(location.pathname)?'f':'n';
var EN=false;try{EN=localStorage.getItem('lang')==='en';}catch(e){}
function tx(pt,en){return EN?en:pt;}
var NK='sznotif';
function isOn(){try{return localStorage.getItem(NK)==='1';}catch(e){return false;}}
function setOn(v){try{localStorage.setItem(NK,v?'1':'0');}catch(e){}}
function canSys(){return 'Notification'in window;}
function sysGranted(){return canSys()&&Notification.permission==='granted';}
function isIOS(){return /iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);}
function isStandalone(){return window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;}

/* Registra Service Worker para PWA + Web Push com app fechado */
var swProm=null;
if('serviceWorker'in navigator&&/^https?:/.test(location.protocol)){
 swProm=navigator.serviceWorker.register('sw.js').catch(function(){return null;});
 /* toque na notificação com o app aberto: vai direto pro jogo, sem recarregar */
 navigator.serviceWorker.addEventListener('message',function(ev){var d=ev.data||{};if(d.sz==='nav'&&typeof d.hash==='string'&&d.hash.charAt(0)==='#'){if(location.hash===d.hash)window.dispatchEvent(new HashChangeEvent('hashchange'));else location.hash=d.hash;}});
}

function b64ToU8(base64String){
 var pad='='.repeat((4-base64String.length%4)%4);
 var b64=(base64String+pad).replace(/-/g,'+').replace(/_/g,'/');
 var raw=atob(b64);
 var out=new Uint8Array(raw.length);
 for(var i=0;i<raw.length;++i)out[i]=raw.charCodeAt(i);
 return out;
}

function lsJson(k,def){try{return JSON.parse(localStorage.getItem(k)||'null')||def;}catch(e){return def;}}

/* Sininho por jogo: localStorage 'szbell' = {"f:eng.1:123":{t:início,a:quando ligou}, "n:401…":{…}} */
var BK='szbell';
function bells(){var b=lsJson(BK,{}),now=Date.now(),ch=false;Object.keys(b).forEach(function(k){var v=b[k]||{};var ref=v.t||v.a||0;if(ref&&now-ref>10*36e5){delete b[k];ch=true;}});if(ch)try{localStorage.setItem(BK,JSON.stringify(b));}catch(e){}return b;}
function bellKey(sp,lg,id){return sp==='f'?'f:'+lg+':'+id:'n:'+id;}
function bellOnId(sp,id){var b=bells();return Object.keys(b).some(function(k){return k.charAt(0)===sp&&k.slice(k.lastIndexOf(':')+1)===String(id);});}
function bellCount(){return Object.keys(bells()).length;}
function vendasOn(){try{return localStorage.getItem('szVendas')==='1';}catch(e){return false;}}
function wantPush(){return bellCount()>0||vendasOn();}
function collectPrefs(){
 var b=bells(),bellFut=[],bellNba=[];
 Object.keys(b).forEach(function(k){if(k.indexOf('f:')===0)bellFut.push(k.slice(2));else if(k.indexOf('n:')===0)bellNba.push(k.slice(2));});
 /* André (2026-12-07): só os jogos com sininho; favoritos e outros jogos não geram aviso */
 return {futGames:[],futTeams:[],nbaGames:[],nbaTeams:[],bellFut:bellFut,bellNba:bellNba,vendas:vendasOn()};
 var f1=lsJson('szfav1',{});
 var f2=lsJson('szfav2',{});
 var ng=lsJson('nfavg',{});
 var nt=lsJson('nfavt',{});
 var futTeams=[];
 Object.keys(f2).forEach(function(k){
  var v=f2[k];
  if(k.indexOf('tm:')===0)futTeams.push(k.slice(3));
  else if(v&&v.type==='tm'&&v.id!=null)futTeams.push(String(v.id));
 });
 var nbaTeams=[];
 Object.keys(nt).forEach(function(k){
  var v=nt[k];
  if(k)nbaTeams.push(String(k));
  if(v&&v.ab)nbaTeams.push(String(v.ab));
  if(v&&v.id!=null)nbaTeams.push(String(v.id));
 });
 return {
  futGames:Object.keys(f1),
  futTeams:futTeams,
  nbaGames:Object.keys(ng),
  nbaTeams:nbaTeams,
  bellFut:bellFut,
  bellNba:bellNba
 };
}

var vapidKeyCache='';
async function getVapidKey(){
 if(vapidKeyCache)return vapidKeyCache;
 try{
  var r=await fetch('/api/push',{cache:'no-store'});
  if(!r.ok)return '';
  var j=await r.json();
  vapidKeyCache=(j&&j.publicKey)||'';
  return vapidKeyCache;
 }catch(e){return '';}
}

var hasPushSub=false;
async function syncPushServer(sendTest){
 if(!('serviceWorker'in navigator)||!('PushManager'in window)||!sysGranted())return {ok:false};
 try{
  if(swProm)await swProm;
  var reg=await Promise.race([navigator.serviceWorker.ready,new Promise(function(r){setTimeout(function(){r(null);},6000);})]);
  if(!reg){try{reg=await navigator.serviceWorker.register('sw.js');}catch(e){reg=null;}}
  if(!reg)return {ok:false,testError:'sw'};
  var sub=await reg.pushManager.getSubscription();
  if(!sub){
   var pub=await getVapidKey();
   if(!pub)return {ok:false};
   sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64ToU8(pub)});
  }
  try{EN=localStorage.getItem('lang')==='en';}catch(e){}
  var res=await fetch('/api/push',{
   method:'POST',
   headers:{'Content-Type':'application/json'},
   body:JSON.stringify({subscription:sub.toJSON?sub.toJSON():sub,prefs:collectPrefs(),lang:EN?'en':'pt',test:!!sendTest})
  });
  if(!res.ok)return {ok:false};
  var data=await res.json();
  hasPushSub=!!(data&&data.ok);
  return {ok:hasPushSub,testSent:!!(data&&data.testSent),testError:data&&data.testError,vendas:!!(data&&data.vendas)};
 }catch(e){return {ok:false};}
}

async function unsubscribePushServer(){
 hasPushSub=false;
 if(!('serviceWorker'in navigator)||!('PushManager'in window))return;
 try{
  var reg=await navigator.serviceWorker.ready;
  var sub=await reg.pushManager.getSubscription();
  if(sub){
   await fetch('/api/push',{method:'DELETE',headers:{'Content-Type':'application/json'},body:JSON.stringify({endpoint:sub.endpoint})}).catch(function(){});
   await sub.unsubscribe().catch(function(){});
  }
 }catch(e){}
}

/* Sincroniza automaticamente quando o usuário favorita/desfavorita jogo ou time */
var syncTimer=null;
function scheduleSync(){
 if(!wantPush()||!sysGranted())return;
 clearTimeout(syncTimer);
 syncTimer=setTimeout(function(){syncPushServer(false);},600);
}
try{
 var origSet=Storage.prototype.setItem;
 Storage.prototype.setItem=function(k,v){
  origSet.call(this,k,v);
  if(this===localStorage&&(k==='szfav1'||k==='szfav2'||k==='nfavg'||k==='nfavt'||k==='lang'||k==='szbell')){
   scheduleSync();
  }
 };
}catch(e){}

/* CSS do botão sino e toasts */
var css=document.createElement('style');
css.textContent='#notifbtn{width:32px;height:32px;box-sizing:border-box;flex:none;display:inline-flex;align-items:center;justify-content:center;border:1px solid var(--line);background:var(--s1);border-radius:8px;padding:0;color:var(--t2);cursor:pointer;-webkit-tap-highlight-color:transparent}@media(max-width:390px){#notifbtn{width:30px;height:30px}}'+
'#notifbtn.on{color:var(--acc-t);border-color:var(--acc-t)}'+
'#notifbtn svg{width:16px;height:16px}'+
'#sztoast{position:fixed;left:50%;top:calc(env(safe-area-inset-top) + 58px);transform:translateX(-50%);z-index:2147483000;display:flex;flex-direction:column;gap:8px;width:min(92vw,380px);pointer-events:none}'+
'.szt{pointer-events:auto;cursor:pointer;display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:12px;background:var(--s1,#161B22);color:var(--t1,#fff);border:1px solid var(--acc,#22C55E);box-shadow:0 8px 24px rgba(0,0,0,.35);animation:sztin .35s ease-out}'+
'.szt.gol{border-color:var(--pos,var(--up,#22C55E))}.szt.gol b.g{color:var(--pos,var(--up,#22C55E))}'+
'.szt b.g{font-size:14px;color:var(--acc-t);letter-spacing:.3px;display:block}'+
'.szt .tx{display:flex;flex-direction:column;min-width:0;font-size:13px;line-height:1.3}'+
'.szt .tx span{opacity:.75;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
'.szt img{width:28px;height:28px;object-fit:contain;flex:none}'+
'@keyframes sztin{from{opacity:0;transform:translateY(-10px)}to{opacity:1;transform:none}}'+
'@media(prefers-reduced-motion:reduce){.szt{animation:none}}';
document.head.appendChild(css);

var box=document.createElement('div');box.id='sztoast';box.setAttribute('aria-live','polite');document.body.appendChild(box);
function showToast(title,body,sub,imgUrl,cls,onClick){
 var el=document.createElement('div');el.className='szt'+(cls?' '+cls:'');
 if(imgUrl){var im=document.createElement('img');im.alt='';im.src=imgUrl;im.onerror=function(){im.remove();};el.appendChild(im);}
 var txt=document.createElement('div');txt.className='tx';
 var b=document.createElement('b');b.className='g';b.textContent=title;txt.appendChild(b);
 if(body){var d=document.createElement('div');d.textContent=body;txt.appendChild(d);}
 if(sub){var s=document.createElement('span');s.textContent=sub;txt.appendChild(s);}
 el.appendChild(txt);
 el.onclick=function(){el.remove();if(onClick)onClick();};
 box.prepend(el);while(box.children.length>3)box.lastChild.remove();
 setTimeout(function(){el.remove();},9000);
}
function sendSys(title,body,icon,tag,onClick,force){
 if(!(isOn()||force)||!sysGranted())return;
 /* Quando a aba está oculta e o Web Push já está ativo, o Service Worker entrega; evita duplicar */
 if(document.visibilityState!=='visible'&&hasPushSub)return;
 try{
  var n=new Notification(title,{body:body||'',icon:icon||'icon-192.png?v=6',tag:tag||undefined});
  n.onclick=function(){try{window.focus();}catch(e){}n.close();if(onClick)onClick();};
 }catch(e){}
}

/* Botão no #topctl */
var btn=null;
function syncBtn(){
 if(!btn)return;
 var act=isOn()&&sysGranted();
 btn.classList.toggle('on',act);
 var lb=act?tx('Notificações ligadas (inclusive com app fechado)','Notifications on (even when closed)'):tx('Ativar notificações','Enable notifications');
 btn.setAttribute('aria-label',lb);btn.title=lb;
}

async function activatePushWithFeedback(){
 setOn(true);syncBtn();
 var r=await syncPushServer(true);
 if(r&&r.ok){
  showToast('StatsZone',tx('Alertas Web Push ativados! Favoritos sincronizados para funcionar mesmo com o app fechado.','Web Push alerts active! Favorites synced to work even with the app closed.'));
 }else{
  sendSys('StatsZone',tx('Notificações ativadas para o jogo atual e favoritos.','Notifications enabled for current match & favorites.'),null,'sz-test');
 }
}

function addBtn(){
 var w=document.getElementById('topctl');if(!w||document.getElementById('notifbtn'))return;
 btn=document.createElement('button');btn.id='notifbtn';btn.type='button';
 btn.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>';
 btn.onclick=function(){
  try{EN=localStorage.getItem('lang')==='en';}catch(e){}
  if(!canSys()){
   if(isIOS()&&!isStandalone()){
    showToast(tx('Instale na Tela de Início','Add to Home Screen'),tx('No iPhone/iPad: toque em Compartilhar → Adicionar à Tela de Início e abra o StatsZone por lá para receber notificações com o app fechado.','On iPhone/iPad: tap Share → Add to Home Screen and open StatsZone from there to get background alerts.'));
   }else{
    showToast(tx('Aviso','Notice'),tx('Este navegador não suporta notificações do sistema.','This browser does not support system notifications.'));
   }
   return;
  }
  if(Notification.permission==='denied'){
   showToast(tx('Notificações bloqueadas','Notifications blocked'),tx('Libere as notificações para este site nas configurações do navegador/aparelho.','Allow notifications for this site in your browser/device settings.'));
   return;
  }
  if(Notification.permission==='default'){
   Notification.requestPermission().then(function(p){
    if(p==='granted'){activatePushWithFeedback();}
    else{setOn(false);syncBtn();}
   });
   return;
  }
  var next=!isOn();
  if(next){
   activatePushWithFeedback();
  }else{
   setOn(false);syncBtn();
   if(wantPush())syncPushServer(false);else unsubscribePushServer();
   showToast('StatsZone',tx('Notificações desativadas neste aparelho.','Notifications disabled on this device.'));
  }
 };
 syncBtn();w.insertBefore(btn,w.firstChild);
 if(wantPush()&&sysGranted()){setTimeout(function(){syncPushServer(false);},1800);}
}
/* botão global do sino retirado (2026-12-07); só faz a sincronização ao abrir */
setTimeout(async function(){
 if(!sysGranted())return;
 if(wantPush()){syncPushServer(false);return;}
 /* inscrição antiga sem nenhum sininho: avisa o servidor para não mandar mais nada */
 try{if('serviceWorker'in navigator){var reg=await navigator.serviceWorker.getRegistration();var sub=reg&&await reg.pushManager.getSubscription();if(sub)unsubscribePushServer();}}catch(e){}
},1800);

/* Helpers de favoritos e jogo atual (aba aberta) */
function futInterest(e){
 var m=location.hash.match(/^#\/jogo\/[^/]+\/(\d+)/);if(m&&m[1]===String(e.id))return true;
 var f1=lsJson('szfav1',{});if(f1[String(e.id)])return true;
 var f2=lsJson('szfav2',{});
 var c=e.competitions&&e.competitions[0];
 if(c&&c.competitors&&c.competitors.some(function(x){return x.team&&f2['tm:'+x.team.id];}))return true;
 return false;
}
/* aviso de gol na tela: só jogo, time ou campeonato que a pessoa favoritou */
var favLgEv=new Set();
var favLgT=0;
async function loadFavLgEv(){if(Date.now()-favLgT<120000)return;favLgT=Date.now();var f2=lsJson('szfav2',{});var ls=Object.keys(f2).filter(function(k){return k.indexOf('lg:')===0;}).map(function(k){return k.slice(3);});
 var out=new Set();for(var i=0;i<ls.length;i++){var j=await fetchJson('https://site.api.espn.com/apis/site/v2/sports/soccer/'+ls[i]+'/scoreboard').catch(function(){return null;});((j&&j.events)||[]).forEach(function(e){out.add(String(e.id));});}
 favLgEv=out;}
function futFav(e){
 var f1=lsJson('szfav1',{});if(f1[String(e.id)])return true;
 var f2=lsJson('szfav2',{});if(f2['jg:'+e.id])return true;
 var c=e.competitions&&e.competitions[0];
 if(c&&c.competitors&&c.competitors.some(function(x){return x.team&&f2['tm:'+x.team.id];}))return true;
 return favLgEv.has(String(e.id));
}
function nbaInterest(e){
 var m=location.hash.match(/^#\/jogo\/(\d+)/);if(m&&m[1]===String(e.id))return true;
 var g=lsJson('nfavg',{});if(g[String(e.id)])return true;
 var t=lsJson('nfavt',{});
 var c=e.competitions&&e.competitions[0];
 if(c&&c.competitors&&c.competitors.some(function(x){return x.team&&(t[x.team.abbreviation]||Object.values(t).some(function(v){return v&&String(v.id)===String(x.team.id);}));}))return true;
 return false;
}

/* ===== Sininho por jogo (página do jogo) ===== */
var GE=null;
function ge(){if(!GE)GE=import(new URL('shared/game-events.mjs?v=6',location.href).href).catch(function(){GE=null;return null;});return GE;}
var SUMC=new Map();
function sumUrl(sp,lg,id){return sp==='f'?'https://site.api.espn.com/apis/site/v2/sports/soccer/'+(lg||'all')+'/summary?event='+id:'https://site.api.espn.com/apis/site/v2/sports/basketball/nba/summary?event='+id;}
function gameSummary(sp,lg,id,maxAge){var k=sp+id,c=SUMC.get(k);if(c&&Date.now()-c.t<(maxAge||60000))return c.p;var p=fetchJson(sumUrl(sp,lg,id)).catch(function(){SUMC.delete(k);return null;});SUMC.set(k,{t:Date.now(),p:p});return p;}
function curGame(){
 var h=location.hash,m;
 if(HERE==='f'){m=h.match(/^#\/jogo\/([^/]+)\/(\d+)/);return m?{sp:'f',lg:decodeURIComponent(m[1]),id:m[2]}:null;}
 m=h.match(/^#\/jogo\/(\d+)/);return m?{sp:'n',lg:'nba',id:m[1]}:null;
}
var BELL_SVG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>';
var bcss=document.createElement('style');
bcss.textContent='.gbell{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;box-sizing:border-box;min-height:38px;margin:2px 0 10px;padding:7px 12px;border-radius:10px;border:1px dashed color-mix(in srgb,var(--acc-t) 55%,var(--line));background:color-mix(in srgb,var(--acc) 7%,transparent);color:var(--t1);font-weight:600;font-size:13px;line-height:1.25;font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent;text-align:left}'+
'.gbell svg{width:17px;height:17px;flex:none;color:var(--acc-t)}.gbell small{display:block;font-weight:500;font-size:11px;color:var(--t3);margin-top:1px}'+
'.gbell.on{border-style:solid;border-color:var(--acc-t);background:color-mix(in srgb,var(--acc) 14%,transparent)}.gbell.on svg{fill:var(--acc-t)}'+
'.gbell.ring svg{animation:gbring .7s ease}@keyframes gbring{0%,100%{transform:rotate(0)}20%{transform:rotate(18deg)}40%{transform:rotate(-14deg)}60%{transform:rotate(9deg)}80%{transform:rotate(-5deg)}}'+
'.mh .gbell{width:auto;margin:10px 16px 2px}@media(prefers-reduced-motion:reduce){.gbell.ring svg{animation:none}}';
document.head.appendChild(bcss);
var bellPost={};
function bellLabel(on){
 return on?'<span>'+tx('Notificações deste jogo ativadas','Alerts for this game are on')+'<small>'+tx('Toque para desligar','Tap to turn off')+'</small></span>'
  :'<span>'+tx('Receber notificações deste jogo','Get alerts for this game')+'</span>';
}
function paintBell(el,g){var on=bellOnId(g.sp,g.id);el.classList.toggle('on',on);el.setAttribute('aria-pressed',on?'true':'false');el.innerHTML=BELL_SVG+bellLabel(on);}
function placeBell(){
 var g=curGame(),app=document.getElementById('app');
 if(!g||!app||app.dataset.v!=='jogo')return;
 if(bellPost[g.sp+g.id])return;
 /* também na cópia escondida da atualização sem piscar, para o sininho já vir junto na troca */
 var roots=[app].concat(Array.prototype.slice.call(document.querySelectorAll('[data-qb]')));
 roots.forEach(function(r){putBell(r,g);});
 if(!bellChecked[g.sp+g.id]){bellChecked[g.sp+g.id]=1;checkPost(g);}
}
var bellChecked={};
function putBell(root,g){
 var host=HERE==='f'?root.querySelector('.mh'):root.querySelector('.top');
 if(!host)return;
 var el=host.querySelector('.gbell');
 if(el&&el.dataset.id===g.id)return;
 if(el)el.remove();
 el=document.createElement('button');el.type='button';el.className='gbell';el.dataset.id=g.id;
 paintBell(el,g);
 el.onclick=function(){toggleBell(g,el);};
 if(HERE==='f')host.appendChild(el);
 else{var tabs=host.querySelector('.ttabs');if(tabs)host.insertBefore(el,tabs);else host.appendChild(el);}
}
function checkPost(g){
 gameSummary(g.sp,g.lg,g.id).then(function(s){
  var c=s&&s.header&&s.header.competitions&&s.header.competitions[0];
  var st=c&&c.status&&c.status.type||{};
  if(st.state==='post'&&!bellOnId(g.sp,g.id)){bellPost[g.sp+g.id]=1;document.querySelectorAll('.gbell').forEach(function(x){x.remove();});}
 });
}
async function toggleBell(g,el){
 try{EN=localStorage.getItem('lang')==='en';}catch(e){}
 /* a cópia do GitHub Pages não tem o servidor de avisos: manda para o endereço certo */
 if(/github\.io$/.test(location.hostname)){
  showToast(tx('Use o app do endereço novo','Use the app from the new address'),tx('Este é o endereço antigo (github.io), sem servidor de notificações. Abra statszone.vercel.app no Safari, adicione à Tela de Início e ative o sininho por lá. Toque aqui para abrir.','This is the old address (github.io), with no alert server. Open statszone.vercel.app in Safari, add it to the Home Screen and turn the bell on there. Tap here to open.'),'',null,'',function(){location.href='https://statszone.vercel.app/'+(HERE==='f'?'futebol.html':'')+location.hash;});
  return;
 }
 /* iPhone: o pedido de permissão tem que sair direto do toque, antes de qualquer espera */
 var permP=null;
 if(!bellOnId(g.sp,g.id)&&canSys()&&Notification.permission==='default'){try{permP=Notification.requestPermission();}catch(e){permP=null;}}
 var b=bells(),k=bellKey(g.sp,g.lg,g.id);
 Object.keys(b).forEach(function(x){if(x.charAt(0)===g.sp&&x.slice(x.lastIndexOf(':')+1)===g.id&&x!==k)delete b[x];});
 if(b[k]){
  delete b[k];try{localStorage.setItem(BK,JSON.stringify(b));}catch(e){}
  paintBell(el,g);
  showToast('StatsZone',tx('Notificações deste jogo desligadas.','Alerts for this game turned off.'));
  if(sysGranted()){if(wantPush())syncPushServer(false);else unsubscribePushServer();}
  return;
 }
 var s=await gameSummary(g.sp,g.lg,g.id);
 var c=s&&s.header&&s.header.competitions&&s.header.competitions[0];
 b[k]={t:c&&Date.parse(c.date)||0,a:Date.now()};
 try{localStorage.setItem(BK,JSON.stringify(b));}catch(e){}
 paintBell(el,g);el.classList.remove('ring');void el.offsetWidth;el.classList.add('ring');
 if(!canSys()){
  if(isIOS()&&!isStandalone())showToast(tx('Ativado com o app aberto','On while the app is open'),tx('No iPhone, para receber com o app fechado: toque em Compartilhar → Adicionar à Tela de Início, abra o StatsZone por lá e ative o sininho de novo.','On iPhone, to get alerts with the app closed: tap Share → Add to Home Screen, open StatsZone from there and turn the bell on again.'));
  else showToast(tx('Ativado com o site aberto','On while the site is open'),tx('Este navegador não mostra notificações do sistema; os avisos aparecem aqui enquanto o site estiver aberto.','This browser has no system notifications; alerts show here while the site is open.'));
  return;
 }
 if(Notification.permission==='denied'){showToast(tx('Notificações bloqueadas','Notifications blocked'),tx('Os avisos aparecem aqui com o site aberto. Para recebê-los com o app fechado, libere as notificações do site nos ajustes.','Alerts show here while the site is open. To get them with the app closed, allow notifications for this site in settings.'));return;}
 var perm=Notification.permission;
 if(permP){try{perm=await permP;}catch(e){}}
 else if(perm==='default'){try{perm=await Notification.requestPermission();}catch(e){}}
 if(perm!=='granted'){showToast(tx('Só com o app aberto','Only while open'),tx('Sem permissão de notificação, os avisos deste jogo aparecem só aqui dentro.','Without notification permission, alerts show only inside the app.'));return;}
 var r=await syncPushServer(false);
 if(r&&r.ok)showToast('🔔 '+tx('Pronto!','Done!'),tx('Você vai receber os avisos deste jogo mesmo com o app fechado.','You will get this game\'s alerts even with the app closed.'));
 else showToast(tx('Sem conexão com o servidor','No connection to the server'),tx('Os avisos aparecem aqui com o app aberto. Tente ligar o sininho de novo daqui a pouco.','Alerts show here while the app is open. Try the bell again in a moment.'));
}
var bellRaf=0;
function schedPlace(){if(bellRaf)return;bellRaf=requestAnimationFrame(function(){bellRaf=0;try{placeBell();}catch(e){}});}
try{new MutationObserver(schedPlace).observe(document.body,{childList:true,subtree:true});}catch(e){}
window.addEventListener('hashchange',schedPlace);
document.addEventListener('DOMContentLoaded',schedPlace);

/* Sem Web Push (ex.: iPhone fora da Tela de Início): o próprio site acompanha os jogos com sininho enquanto está aberto */
var bellSeen={};
async function pollBells(){
 if(hasPushSub&&document.visibilityState!=='visible')return;
 if(hasPushSub)return; /* com push ativo o servidor manda os avisos; evita duplicar */
 var b=bells(),ks=Object.keys(b).filter(function(k){return k.charAt(0)===HERE;});
 if(!ks.length)return;
 var M=await ge();if(!M)return;
 var now=Date.now();
 for(var i=0;i<ks.length;i++){
  var k=ks[i],v=b[k]||{};if(v.t&&v.t-now>15*6e4)continue;
  var id=k.slice(k.lastIndexOf(':')+1),lg=HERE==='f'?k.slice(2,k.lastIndexOf(':')):'nba';
  var s=await gameSummary(HERE,lg,id,8000);if(!s)continue;
  var res=M.alertsFor(HERE==='f'?'fut':'nba',s);
  var seen=bellSeen[k];
  if(!seen){seen=bellSeen[k]={};res.keys.forEach(function(x){seen[x]=1;});continue;}
  var fresh=res.alerts.filter(function(a){return !seen[a.key]&&!(a.old&&seen[a.old]);});
  fresh.forEach(function(a){seen[a.key]=1;if(a.old)seen[a.old]=1;});
  M.mergeNew(fresh).forEach(function(a){
   var m=EN?a.en:a.pt;
   var go=(function(lg,id){return function(){location.hash=HERE==='f'?'#/jogo/'+lg+'/'+id:'#/jogo/'+id;};})(lg,id);
   if(document.visibilityState==='visible')showToast(m.t,m.b,'',a.icon,a.goal?'gol':'',go);
   else sendSys(m.t,m.b,a.icon,'b:'+k+':'+a.key,go,true);
  });
 }
}

/* Polling em tempo real (10s) enquanto o site está aberto */
var last=new Map(),first=true;
function fetchJson(u){return fetch(u,{cache:'no-store'}).then(function(r){if(!r.ok)throw 0;return r.json();});}

async function pollFut(){
 await loadFavLgEv().catch(function(){});
 var j=await fetchJson('https://site.api.espn.com/apis/site/v2/sports/soccer/all/scoreboard').catch(function(){return null;});
 var evs=(j&&j.events)||[];
 for(var i=0;i<evs.length;i++){
  var e=evs[i],c=e.competitions&&e.competitions[0];if(!c||!c.competitors)continue;
  var st=c.status&&c.status.type||{};if(st.state==='pre')continue;
  if(bellOnId('f',e.id))continue;
  for(var k=0;k<c.competitors.length;k++){
   var tm=c.competitors[k],key=e.id+':'+(tm.team&&tm.team.id),s=parseInt(tm.score,10);if(isNaN(s))continue;
   var p=last.get(key);last.set(key,s);
   if(!first&&p!==undefined&&s>p&&(st.state==='in'||!st.completed||Date.now()-new Date(e.date)<4*36e5)){
    var h=c.competitors.find(function(x){return x.homeAway==='home';})||c.competitors[0];
    var a=c.competitors.find(function(x){return x.homeAway==='away';})||c.competitors[1];
    var det=(c.details||[]).filter(function(d){return d.scoringPlay;}).pop();
    var who=det&&det.athletesInvolved&&det.athletesInvolved[0]&&det.athletesInvolved[0].displayName;
    var sub=[who,det&&det.clock&&det.clock.displayValue].filter(Boolean).join(' · ');
    var title=tx('GOL! ','GOAL! ')+((tm.team&&tm.team.shortDisplayName)||'');
    var body=h.team.shortDisplayName+' '+h.score+'×'+a.score+' '+a.team.shortDisplayName;
    var go=function(eid){return async function(){var lg='all';try{var r=await fetchJson('https://site.api.espn.com/apis/site/v2/sports/soccer/all/summary?event='+eid);lg=(r&&r.header&&r.header.league&&r.header.league.slug)||'all';}catch(x){}location.hash='#/jogo/'+lg+'/'+eid;};}(e.id);
    if(document.visibilityState==='visible'&&futFav(e))showToast(title,body,sub,null,'gol',go);
    if(futInterest(e))sendSys(title,body+(sub?' · '+sub:''),null,'fut:'+e.id+':g:'+h.score+'-'+a.score,go);
   }
  }
 }
 first=false;
}

async function pollNba(){
 var hasFavs=Object.keys(lsJson('nfavg',{})).length||Object.keys(lsJson('nfavt',{})).length||/^#\/jogo\/\d+/.test(location.hash);
 if(!hasFavs)return;
 var d=new Date(),ymd=d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0');
 var j=await fetchJson('https://site.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard?dates='+ymd).catch(function(){return null;});
 var evs=(j&&j.events)||[];
 for(var i=0;i<evs.length;i++){
  var e=evs[i];if(!nbaInterest(e)||bellOnId('n',e.id))continue;
  var c=e.competitions&&e.competitions[0];if(!c||!c.competitors)continue;
  var h=c.competitors.find(function(x){return x.homeAway==='home';})||c.competitors[0];
  var a=c.competitors.find(function(x){return x.homeAway==='away';})||c.competitors[1];
  var st=e.status&&e.status.type||{},per=e.status&&e.status.period||0,clk=e.status&&e.status.displayClock||'';
  var hs=parseInt(h.score,10)||0,as=parseInt(a.score,10)||0;
  var cur={state:st.state,per:per,hs:hs,as:as,clutch:false};
  var prev=last.get(e.id);last.set(e.id,cur);
  if(first||!prev)continue;
  var title='',body=a.team.shortDisplayName+' '+as+' × '+hs+' '+h.team.shortDisplayName;
  if(prev.state==='pre'&&cur.state==='in'){title=tx('Bola no ar!','Tip-off!');}
  else if(prev.state==='in'&&cur.state==='post'){title=tx('Fim de jogo','Final');}
  else if(cur.state==='in'&&cur.per>prev.per){title=cur.per===3?tx('2º tempo começou','2nd half started'):cur.per>4?tx('Prorrogação!','Overtime!'):tx('Início do '+cur.per+'º quarto','Start of Q'+cur.per);}
  if(!title&&cur.state==='in'&&cur.per>=4&&Math.abs(hs-as)<=5){
   var pts=clk.split(':');var sec=pts.length>1?(+pts[0]*60+(+pts[1]||0)):(+pts[0]||99);
   if(sec<=120&&!prev.clutch){cur.clutch=true;title=tx('Jogo apertado no fim!','Clutch finish!');body+=' ('+clk+')';}
   else if(prev.clutch)cur.clutch=true;
  }
  if(title){
   var go=(function(eid){return function(){location.hash='#/jogo/'+eid;};})(e.id);
   if(document.visibilityState==='visible')showToast(title,body,'',null,'',go);
   sendSys(title,body,null,'nba:'+e.id+':p:'+cur.per,go);
  }
 }
 first=false;
}

async function poll(){
 try{
  if(!document.documentElement.classList.contains('szlock')&&(document.visibilityState==='visible'||(wantPush()&&sysGranted()&&!hasPushSub))){
   await pollBells();
  }
 }catch(e){}
 setTimeout(poll,10000);
}
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible'&&!(isOn()&&sysGranted())){last.clear();first=true;}});
window.szBell={bells:bells,collectPrefs:collectPrefs};
setTimeout(poll,1500);
/* ---------- Avisos de venda (só para os sócios; o servidor confere o e-mail) ---------- */
setTimeout(async function(){
 try{
  if(vendasOn()||localStorage.getItem('szVendasNao')==='1')return;
  if(!canSys())return;
  var r=await fetch('/api/push?socio=1',{cache:'no-store',credentials:'same-origin'});if(!r.ok)return;
  var j=await r.json();if(!j||!j.socio)return;
  var css='#szvend{position:fixed;z-index:2147481500;left:12px;right:12px;bottom:calc(env(safe-area-inset-bottom) + 84px);max-width:420px;margin:0 auto;background:#0D1117;border:1px solid rgba(255,122,47,.55);border-radius:14px;padding:14px 16px;box-shadow:0 10px 30px rgba(0,0,0,.55);font:500 14px/1.45 Inter,system-ui,sans-serif;color:#C9CED6}'+
   '#szvend b{display:block;color:#F2F4F7;font-size:15px;margin-bottom:4px}#szvend .r{display:flex;gap:8px;margin-top:12px}#szvend button{height:40px;padding:0 16px;border-radius:999px;border:1px solid #2A313C;background:#161B23;color:#C9CED6;font:600 14px Inter,system-ui,sans-serif;cursor:pointer}#szvend button.p{background:#FF7A2F;border-color:#FF7A2F;color:#140700}#szvend button:focus-visible{outline:2px solid #fff;outline-offset:2px}';
  var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  var c=document.createElement('div');c.id='szvend';c.setAttribute('role','dialog');c.setAttribute('aria-label','Avisos de venda');
  c.innerHTML='<b>Avisos de venda</b><span>Você é sócio: quer receber neste celular um aviso a cada nova assinatura ou cancelamento?</span><div class="r"><button class="p" type="button" data-a="sim">Ligar avisos</button><button type="button" data-a="nao">Agora não</button></div>';
  document.body.appendChild(c);
  c.querySelector('[data-a="nao"]').onclick=function(){try{localStorage.setItem('szVendasNao','1');}catch(e){}c.remove();};
  c.querySelector('[data-a="sim"]').onclick=async function(){
   var span=c.querySelector('span');
   if(isIOS()&&!isStandalone()){span.textContent='No iPhone, abra o StatsZone pelo ícone da Tela de Início para ligar os avisos.';return;}
   var p='granted';try{if(Notification.permission!=='granted')p=await Notification.requestPermission();}catch(e){}
   if(p!=='granted'){span.textContent='As notificações estão bloqueadas para este site. Libere nos ajustes do celular e tente de novo.';return;}
   try{localStorage.setItem('szVendas','1');}catch(e){}
   var x=await syncPushServer(false);
   if(x&&x.ok&&x.vendas){span.textContent='Pronto! Você vai receber um aviso a cada venda neste aparelho.';c.querySelector('.r').remove();setTimeout(function(){c.remove();},4000);}
   else{try{localStorage.removeItem('szVendas');}catch(e){}span.textContent='Não consegui ligar agora. Tente de novo em instantes.';}
  };
 }catch(e){}
},3500);

})();
