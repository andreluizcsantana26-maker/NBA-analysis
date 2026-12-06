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

function collectPrefs(){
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
  nbaTeams:nbaTeams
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
  var reg=await navigator.serviceWorker.ready;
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
  return {ok:hasPushSub,testSent:!!(data&&data.testSent)};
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
 if(!isOn()||!sysGranted())return;
 clearTimeout(syncTimer);
 syncTimer=setTimeout(function(){syncPushServer(false);},600);
}
try{
 var origSet=Storage.prototype.setItem;
 Storage.prototype.setItem=function(k,v){
  origSet.call(this,k,v);
  if(this===localStorage&&(k==='szfav1'||k==='szfav2'||k==='nfavg'||k==='nfavt'||k==='lang')){
   scheduleSync();
  }
 };
}catch(e){}

/* CSS do botão sino e toasts */
var css=document.createElement('style');
css.textContent='#notifbtn{width:32px;height:32px;box-sizing:border-box;flex:none;display:inline-flex;align-items:center;justify-content:center;border:1px solid var(--line);background:var(--s1);border-radius:8px;padding:0;color:var(--t2);cursor:pointer;-webkit-tap-highlight-color:transparent}@media(max-width:390px){#notifbtn{width:30px;height:30px}}'+
'#notifbtn.on{color:var(--acc-t);border-color:var(--acc-t)}'+
'#notifbtn svg{width:16px;height:16px}'+
'#sztoast{position:fixed;left:50%;top:calc(env(safe-area-inset-top) + 58px);transform:translateX(-50%);z-index:40;display:flex;flex-direction:column;gap:8px;width:min(92vw,380px);pointer-events:none}'+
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
function sendSys(title,body,icon,tag,onClick){
 if(!isOn()||!sysGranted())return;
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
   unsubscribePushServer();
   showToast('StatsZone',tx('Notificações desativadas neste aparelho.','Notifications disabled on this device.'));
  }
 };
 syncBtn();w.insertBefore(btn,w.firstChild);
 if(isOn()&&sysGranted()){setTimeout(function(){syncPushServer(false);},1800);}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',addBtn);else addBtn();

/* Helpers de favoritos e jogo atual (aba aberta) */
function futInterest(e){
 var m=location.hash.match(/^#\/jogo\/[^/]+\/(\d+)/);if(m&&m[1]===String(e.id))return true;
 var f1=lsJson('szfav1',{});if(f1[String(e.id)])return true;
 var f2=lsJson('szfav2',{});
 var c=e.competitions&&e.competitions[0];
 if(c&&c.competitors&&c.competitors.some(function(x){return x.team&&f2['tm:'+x.team.id];}))return true;
 return false;
}
function nbaInterest(e){
 var m=location.hash.match(/^#\/jogo\/(\d+)/);if(m&&m[1]===String(e.id))return true;
 var g=lsJson('nfavg',{});if(g[String(e.id)])return true;
 var t=lsJson('nfavt',{});
 var c=e.competitions&&e.competitions[0];
 if(c&&c.competitors&&c.competitors.some(function(x){return x.team&&(t[x.team.abbreviation]||Object.values(t).some(function(v){return v&&String(v.id)===String(x.team.id);}));}))return true;
 return false;
}

/* Polling em tempo real (10s) enquanto o site está aberto */
var last=new Map(),first=true;
function fetchJson(u){return fetch(u,{cache:'no-store'}).then(function(r){if(!r.ok)throw 0;return r.json();});}

async function pollFut(){
 var j=await fetchJson('https://site.api.espn.com/apis/site/v2/sports/soccer/all/scoreboard').catch(function(){return null;});
 var evs=(j&&j.events)||[];
 for(var i=0;i<evs.length;i++){
  var e=evs[i],c=e.competitions&&e.competitions[0];if(!c||!c.competitors)continue;
  var st=c.status&&c.status.type||{};if(st.state==='pre')continue;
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
    if(document.visibilityState==='visible')showToast(title,body,sub,tm.team&&tm.team.logo,'gol',go);
    if(futInterest(e))sendSys(title,body+(sub?' · '+sub:''),(tm.team&&tm.team.logo)||null,'fut:'+e.id+':g:'+h.score+'-'+a.score,go);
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
  var e=evs[i];if(!nbaInterest(e))continue;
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
   if(document.visibilityState==='visible')showToast(title,body,'',h.team&&h.team.logo,'',go);
   sendSys(title,body,(h.team&&h.team.logo)||null,'nba:'+e.id+':p:'+cur.per,go);
  }
 }
 first=false;
}

async function poll(){
 try{
  if(!document.documentElement.classList.contains('szlock')&&(document.visibilityState==='visible'||(isOn()&&sysGranted()&&!hasPushSub))){
   if(HERE==='f')await pollFut();else await pollNba();
  }
 }catch(e){}
 setTimeout(poll,10000);
}
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible'&&!(isOn()&&sysGranted())){last.clear();first=true;}});
setTimeout(poll,1500);
})();
