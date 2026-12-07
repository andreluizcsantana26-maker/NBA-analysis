(function(){
/* StatsZone: transição rápida ao trocar NBA <-> Futebol (toque para pular) + Lobby */
var HERE=/futebol\.html$/.test(location.pathname)?'f':(/ufc\.html$/.test(location.pathname)?'u':'n');
var RM=false;try{RM=matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(e){}
var EN=false;try{EN=localStorage.getItem('lang')==='en';}catch(e){}
function wm(k){return k==='f'?'<span class="szw szf"><span>Stats</span><span class="z">Z<i></i>ne</span></span>':'<span class="szw szn"><span>Stats</span><span class="z">Z<i></i>ne</span></span>';}
window.szWordmark=wm;
var FB='<g id="szb"><circle r="7.5" fill="#F4F7F1" stroke="#0B1606" stroke-width="1.2"/><path fill="#0B1606" d="M0-3.4l3.2 2.3-1.2 3.8h-4l-1.2-3.8z"/><path stroke="#0B1606" stroke-width="1" d="M0-3.4V-7.3M3.2-1.1 7-2.3M2 2.7l2.4 3.3M-2 2.7-4.4 6M-3.2-1.1-7-2.3"/></g>';
function pitch(){var s='';for(var i=0;i<11;i++)s+='<rect x="'+(i*32)+'" y="0" width="32" height="190" fill="'+(i%2?'#123222':'#0F2B1C')+'"/>';
 return '<svg viewBox="0 0 340 190" aria-hidden="true"><defs><pattern id="sznet" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 0L5 5M5 0L0 5" stroke="rgba(255,255,255,.55)" stroke-width=".7"/></pattern><clipPath id="szc"><rect width="340" height="190" rx="14"/></clipPath></defs><g clip-path="url(#szc)">'+s+
 '<g fill="none" stroke="rgba(255,255,255,.7)" stroke-width="1.8"><path d="M8 10H318V180H8"/><path d="M64 10V180"/><circle cx="64" cy="95" r="34"/><rect x="244" y="45" width="74" height="100"/><rect x="292" y="72" width="26" height="46"/><path d="M244 74a24 24 0 0 0 0 42"/></g><circle cx="64" cy="95" r="2.4" fill="rgba(255,255,255,.8)"/><circle cx="268" cy="95" r="2.2" fill="rgba(255,255,255,.8)"/>'+
 '<g id="sznt" style="transform-origin:318px 95px"><rect x="318" y="78" width="16" height="34" fill="url(#sznet)" stroke="#fff" stroke-width="1.4"/></g><path d="M318 78V112" stroke="#fff" stroke-width="3" stroke-linecap="round"/>'+
 '<circle id="szfl" cx="322" cy="95" r="4" fill="none" stroke="#C8F23D" stroke-width="3" opacity="0"/>'+
 '<ellipse id="szsh" cx="0" cy="0" rx="7" ry="3" fill="rgba(0,0,0,.35)"/><g id="szbw">'+FB+'</g></g></svg>';}
function court(){
 return '<svg viewBox="0 0 340 190" aria-hidden="true"><defs><linearGradient id="szwd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1A2340"/><stop offset="1" stop-color="#0B1022"/></linearGradient><clipPath id="szc"><rect width="340" height="190" rx="14"/></clipPath></defs><g clip-path="url(#szc)"><rect width="340" height="190" fill="url(#szwd)"/>'+
 '<rect y="160" width="340" height="30" fill="#2A1C12"/><g stroke="#3A2717" stroke-width="1">'+[40,95,150,205,260,315].map(function(x){return '<path d="M'+x+' 160v30"/>';}).join('')+'</g><path d="M0 160H340" stroke="#FFD23F" stroke-width="2"/>'+
 '<path d="M66 160v-6" stroke="#FFD23F" stroke-width="3"/><text x="66" y="150" text-anchor="middle" font-family="Oswald,Impact,sans-serif" font-weight="700" font-size="12" fill="#FFD23F">3PT</text>'+
 '<rect x="318" y="30" width="5" height="130" fill="#2B3554"/><path d="M318 52h-10" stroke="#2B3554" stroke-width="4"/>'+
 '<rect x="302" y="22" width="6" height="52" rx="1.5" fill="rgba(255,255,255,.92)"/><rect x="303.5" y="44" width="3" height="16" fill="none" stroke="#FF5A2F" stroke-width="1.2"/>'+
 '<path d="M276 66H302" stroke="#C8501F" stroke-width="3" stroke-linecap="round"/>'+
 '<g id="szball"><circle r="9" fill="#FF7A2F"/><g id="szbr" fill="none" stroke="#1A0B02" stroke-width="1.2"><circle r="9"/><path d="M-9 0H9M0-9V9M-6-6.4c3.2 3.2 3.2 9.6 0 12.8M6-6.4c-3.2 3.2-3.2 9.6 0 12.8"/></g></g>'+
 '<g id="sznet2" style="transform-origin:289px 66px"><path d="M277 67l3 22h18l3-22M281 67l4 22M285 67l3 22M289 67v22M293 67l-3 22M297 67l-4 22M278.5 74h21M279.5 81h19" fill="none" stroke="rgba(255,255,255,.85)" stroke-width="1"/></g>'+
 '<path d="M276 66H302" stroke="#FF7A2F" stroke-width="3.4" stroke-linecap="round"/>'+
 '<circle id="szfl" cx="289" cy="68" r="5" fill="none" stroke="#FFD23F" stroke-width="3" opacity="0"/></g></svg>';}
var ov=null;
function build(k,arrive){
 ov=document.createElement('div');ov.id='sztr';ov.className=k+(arrive?' on':'');ov.setAttribute('role','presentation');
 ov.innerHTML=(k==='f'?pitch():court())+wm(k)+'<small>'+(EN?(k==='f'?'Football':'Basketball'):(k==='f'?'Futebol':'Basquete'))+'</small>';
 document.body.appendChild(ov);return ov;}
function flash(fl){fl.style.transformBox='fill-box';fl.style.transformOrigin='center';fl.setAttribute('opacity','1');fl.getBoundingClientRect();fl.style.transition='transform .4s ease-out,opacity .4s ease-in';fl.style.transform='scale(5)';fl.style.opacity='0';}
function ease(t){return t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;}
function qb(a,c,b,t){return (1-t)*(1-t)*a+2*(1-t)*t*c+t*t*b;}
function animFoot(done){
 var b=ov.querySelector('#szbw'),sh=ov.querySelector('#szsh'),nt=ov.querySelector('#sznt'),fl=ov.querySelector('#szfl');var t0=performance.now(),D=620;
 function f(now){var t=Math.min(1,(now-t0)/D),e=ease(t);
  var x=qb(40,190,326,e),y=qb(150,30,95,e),lift=Math.sin(Math.PI*e)*14;
  b.setAttribute('transform','translate('+x.toFixed(1)+' '+(y-lift).toFixed(1)+') rotate('+(e*720).toFixed(0)+') scale('+(1+lift/60).toFixed(3)+')');
  sh.setAttribute('cx',x.toFixed(1));sh.setAttribute('cy',(y+6).toFixed(1));sh.setAttribute('opacity',(1-lift/20).toFixed(2));
  if(t<1)requestAnimationFrame(f);else{nt.style.transition='transform .14s ease-out';nt.style.transform='scaleX(1.35)';setTimeout(function(){nt.style.transition='transform .3s cubic-bezier(.3,1.8,.5,1)';nt.style.transform='';},140);
   flash(fl);done&&done();}}
 requestAnimationFrame(f);}
function animHoop(done){
 var b=ov.querySelector('#szball'),r=ov.querySelector('#szbr'),nt=ov.querySelector('#sznet2'),fl=ov.querySelector('#szfl');var t0=performance.now(),D=600,D2=200,swish=false;
 function f(now){var el=now-t0,x,y,rot;
  if(el<D){var t=el/D;x=qb(58,180,289,t);y=qb(140,-75,58,t);rot=-t*540;}
  else{var u=Math.min(1,(el-D)/D2);x=289;y=58+u*44;rot=-540-u*60;if(!swish){swish=true;nt.style.transition='transform .12s ease-out';nt.style.transform='scaleY(1.25) scaleX(.9)';setTimeout(function(){nt.style.transition='transform .3s cubic-bezier(.3,1.8,.5,1)';nt.style.transform='';},120);
    flash(fl);}
   b.style.opacity=String(1-u*.9);}
  b.setAttribute('transform','translate('+x.toFixed(1)+' '+y.toFixed(1)+')');r.setAttribute('transform','rotate('+rot.toFixed(0)+')');
  if(el<D+D2)requestAnimationFrame(f);else done&&done();}
 requestAnimationFrame(f);}
function endFrame(k){if(k==='f'){var b=ov.querySelector('#szbw');b.setAttribute('transform','translate(326 95)');ov.querySelector('#szsh').setAttribute('opacity','0');}else{ov.querySelector('#szball').style.opacity='0';}}
function go(href,k,local){
 if(ov)return;var gone=false;
 function nav(){if(gone)return;gone=true;
  if(local){local();var o=ov;ov=null;if(o){o.classList.add('out');setTimeout(function(){o.remove();},400);}return;}
  try{sessionStorage.setItem('sztr',k+'|'+Date.now());}catch(e){}location.href=href;}
 if(RM){nav();return;}
 if(href){try{var l=document.createElement('link');l.rel='prefetch';l.href=href;document.head.appendChild(l);}catch(e){}}
 build(k,false);ov.addEventListener('click',nav);
 requestAnimationFrame(function(){ov.classList.add('on');});
 (k==='f'?animFoot:animHoop)();
 setTimeout(nav,1050);}
document.addEventListener('click',function(ev){
 if(ev.defaultPrevented||ev.button!==0||ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.altKey)return;
 var a=ev.target.closest&&ev.target.closest('a[href]');if(!a||a.target==='_blank')return;
 var u;try{u=new URL(a.getAttribute('href'),location.href);}catch(e){return;}
 if(u.origin!==location.origin)return;
 var to=/futebol\.html$/.test(u.pathname)?'f':(/\/(index\.html)?$/.test(u.pathname)?'n':null);
 if(!to||to===HERE)return;
 ev.preventDefault();ev.stopPropagation();go(u.href,to);},true);
window.addEventListener('pageshow',function(e){if(e.persisted&&ov){ov.remove();ov=null;}});
/* chegada: mostra o quadro final e some quando a página estiver pronta */
var flag='';try{flag=sessionStorage.getItem('sztr')||'';sessionStorage.removeItem('sztr');}catch(e){}
var p=flag.split('|');
var ARR=p[0]===HERE&&Date.now()-(+p[1]||0)<8000;
if(ARR&&!RM){
 build(HERE,true);endFrame(HERE);
 var out=function(){if(!ov)return;var o=ov;ov=null;o.classList.add('out');setTimeout(function(){o.remove();},400);};
 ov.addEventListener('click',out);
 var ready=function(){var sp=document.getElementById('splash');if(sp)sp.remove();setTimeout(out,180);};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready);else ready();
 setTimeout(out,2500);}
/* ===== Lobby: escolha Futebol ou Basquete ===== */
var LCSS='#szlb{position:fixed;inset:0;z-index:9998;overflow:auto;-webkit-overflow-scrolling:touch;background:#05070A;color:#EEF2F7;font-family:Inter,system-ui,sans-serif;transition:opacity .35s ease,transform .35s ease}'+
'#szlb.out{opacity:0;transform:scale(1.02);pointer-events:none}'+
'#szlb .bgw{position:fixed;inset:0;pointer-events:none;background:radial-gradient(70% 45% at 0% 100%,rgba(200,242,61,.13),transparent 70%),radial-gradient(70% 45% at 100% 0%,rgba(255,210,63,.12),transparent 70%)}'+
'#szlb .bgw::after{content:"";position:absolute;inset:0;opacity:.5;background-image:radial-gradient(rgba(255,255,255,.07) 1px,transparent 1px);background-size:18px 18px;-webkit-mask-image:linear-gradient(180deg,#000,transparent 60%);mask-image:linear-gradient(180deg,#000,transparent 60%)}'+
'#szlb .in{position:relative;min-height:100%;box-sizing:border-box;max-width:1040px;margin:0 auto;padding:calc(env(safe-area-inset-top) + 22px) 16px calc(env(safe-area-inset-bottom) + 18px);display:flex;flex-direction:column;gap:18px}'+
'#szlb .hd{display:flex;justify-content:space-between;align-items:center;font:600 11px Inter,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#7D8796;animation:szup .5s both}'+
'#szlb .hd{gap:12px}@media(max-width:599px){#szlb .hd span+span{display:none}}'+
'#szlb .hd i{display:inline-block;width:6px;height:6px;border-radius:50%;background:#3DE08F;margin-right:6px;box-shadow:0 0 0 3px rgba(61,224,143,.18);vertical-align:1px;font-style:normal}'+
'#szlb .mk{margin-top:6px;animation:szup .6s .06s both}'+
'#szlb .mk .w{font:700 clamp(54px,17vw,104px)/.86 Oswald,Impact,sans-serif;text-transform:uppercase;letter-spacing:-.005em;display:flex;align-items:center;white-space:nowrap}'+
'#szlb .mk .w em{font-style:normal;background:linear-gradient(100deg,#FFD23F 0%,#FFD23F 35%,#C8F23D 70%);-webkit-background-clip:text;background-clip:text;color:transparent;display:flex;align-items:center}'+
'#szlb .mk .w svg{width:.74em;height:.74em;margin:0 .03em;flex:none;animation:szspin 9s linear infinite}'+
'#szlb .mk p{margin:12px 0 0;font-size:14px;line-height:1.45;color:#9AA4B2;max-width:440px}'+
'#szlb .mk p b{color:#EEF2F7;font-weight:600}'+
'#szlb .cards{display:grid;grid-template-columns:1fr;gap:12px;flex:1}'+
'@media(min-width:760px){#szlb .cards{grid-template-columns:1fr 1fr 1fr;gap:16px}#szlb .in{justify-content:center;gap:26px}}'+
'#szlb .cd{position:relative;display:block;min-height:205px;border-radius:22px;overflow:hidden;text-decoration:none;color:#fff;border:1px solid rgba(255,255,255,.08);isolation:isolate;animation:szrise .6s cubic-bezier(.2,.9,.3,1) both;transition:transform .18s ease,box-shadow .25s ease;-webkit-tap-highlight-color:transparent;cursor:pointer}'+
'@media(min-width:760px){#szlb .cd{min-height:400px}}'+
'#szlb .cd:active{transform:scale(.975)}'+
'@media(hover:hover){#szlb .cd:hover{transform:translateY(-3px)}#szlb .cd.f:hover{box-shadow:0 18px 50px -18px rgba(200,242,61,.45)}#szlb .cd.n:hover{box-shadow:0 18px 50px -18px rgba(255,210,63,.45)}}'+
'#szlb .cd.f{background:repeating-linear-gradient(90deg,#0F2B1C 0 34px,#123222 34px 68px);animation-delay:.14s}'+
'#szlb .cd.u{background:radial-gradient(120% 90% at 85% 0%,#3A0D12 0%,#16080B 55%,#0B0A10 100%);animation-delay:.30s}'+
'#szlb .cd.u h2{font:800 italic 54px/.88 "Barlow Condensed",Impact,sans-serif;color:#fff;letter-spacing:.01em}#szlb .cd.u h2 span{color:#FF5A5D}'+
'#szlb .cd.u .go{background:#FF5A5D;color:#16080B}'+
'@media(hover:hover){#szlb .cd.u:hover{box-shadow:0 18px 50px -18px rgba(255,90,93,.5)}}'+
'@media(min-width:760px){#szlb .cd.u h2{font-size:78px}}'+
'#szlb .cd.n{background:linear-gradient(180deg,#141C36 0%,#0A0F20 72%,#2A1C12 72%,#22170F 100%);animation-delay:.22s}'+
'#szlb .cd .art{position:absolute;inset:0;z-index:-1;width:100%;height:100%}'+
'#szlb .cd .ball{position:absolute;right:18px;top:18px;width:74px;height:74px;filter:drop-shadow(0 12px 16px rgba(0,0,0,.45));animation:szfloat 3.2s ease-in-out infinite}'+
'#szlb .cd.n .ball{animation-delay:-1.6s}'+
'@media(min-width:760px){#szlb .cd .ball{width:110px;height:110px;right:28px;top:28px}}'+
'#szlb .cd .tx{position:absolute;left:18px;right:18px;bottom:16px}'+
'#szlb .cd small{display:block;font:600 10.5px Inter,sans-serif;letter-spacing:.16em;text-transform:uppercase;opacity:.7;margin-bottom:4px}'+
'#szlb .cd h2{margin:0;font-size:46px;line-height:.9;text-transform:uppercase}'+
'#szlb .cd.f h2{font:800 italic 50px/.88 "Barlow Condensed",Impact,sans-serif;color:#fff}#szlb .cd.f h2 span{color:#C8F23D}'+
'#szlb .cd.n h2{font:700 46px/.9 Oswald,Impact,sans-serif;color:#fff}#szlb .cd.n h2 span{color:#FFD23F}'+
'@media(min-width:760px){#szlb .cd.f h2{font-size:72px}#szlb .cd.n h2{font-size:64px}#szlb .cd .tx{left:28px;right:28px;bottom:26px}}'+
'#szlb .cd .lg{font-size:12px;color:rgba(255,255,255,.72);margin-top:8px;line-height:1.35}'+
'#szlb .cd .ft{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:12px}'+
'#szlb .cd .lv{font:600 12px Inter,sans-serif;display:inline-flex;align-items:center;gap:6px;padding:6px 10px;border-radius:999px;background:rgba(0,0,0,.38);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);min-height:14px;opacity:0;transition:opacity .3s}'+
'#szlb .cd .lv.ok{opacity:1}#szlb .cd .lv i{width:7px;height:7px;border-radius:50%;background:currentColor;font-style:normal}'+
'#szlb .cd .lv.live i{background:#FF5A6E;animation:szpulse 1.2s infinite}'+
'#szlb .cd .go{width:44px;height:44px;flex:none;border-radius:50%;display:grid;place-items:center;transition:transform .2s}'+
'#szlb .cd.f .go{background:#C8F23D;color:#0B1606}#szlb .cd.n .go{background:#FFD23F;color:#06080F}'+
'@media(hover:hover){#szlb .cd:hover .go{transform:translateX(3px)}}'+
'#szlb .cd .last{position:absolute;left:18px;top:18px;font:700 10px Inter,sans-serif;letter-spacing:.12em;text-transform:uppercase;padding:5px 9px;border-radius:999px;background:rgba(255,255,255,.14);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}'+
'@media(min-width:760px){#szlb .cd .last{left:28px;top:28px}}'+
'#szlb .fo{display:flex;justify-content:space-between;align-items:center;gap:10px;font-size:11px;color:#677182;animation:szup .5s .35s both}'+
'#szlb .fo button{font:600 11px Inter,sans-serif;letter-spacing:.06em;color:#9AA4B2;background:transparent;border:1px solid rgba(255,255,255,.12);border-radius:999px;padding:7px 11px;cursor:pointer}'+
'html[data-theme=light] #szlb{background:#F1EEE4;color:#12161C}'+
'html[data-theme=light] #szlb .bgw{background:radial-gradient(70% 45% at 0% 100%,rgba(120,170,0,.16),transparent 70%),radial-gradient(70% 45% at 100% 0%,rgba(230,170,0,.16),transparent 70%)}'+
'html[data-theme=light] #szlb .bgw::after{background-image:radial-gradient(rgba(0,0,0,.08) 1px,transparent 1px)}'+
'html[data-theme=light] #szlb .mk .w{color:#12161C}html[data-theme=light] #szlb .mk .w em{background:linear-gradient(100deg,#C99700 0%,#C99700 35%,#5E8F00 70%);-webkit-background-clip:text;background-clip:text}'+
'html[data-theme=light] #szlb .mk p{color:#5A6270}html[data-theme=light] #szlb .mk p b{color:#12161C}html[data-theme=light] #szlb .hd,html[data-theme=light] #szlb .fo{color:#7A808A}'+
'html[data-theme=light] #szlb .fo button{color:#4A515C;border-color:rgba(0,0,0,.15)}html[data-theme=light] #szlb .cd{border-color:transparent;box-shadow:0 14px 34px -16px rgba(0,0,0,.45)}'+
'@keyframes szup{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}'+
'@keyframes szrise{from{opacity:0;transform:translateY(26px) scale(.98)}to{opacity:1;transform:none}}'+
'@keyframes szfloat{0%,100%{transform:translateY(0) rotate(-6deg)}50%{transform:translateY(-7px) rotate(6deg)}}'+
'@keyframes szspin{to{transform:rotate(360deg)}}@keyframes szpulse{50%{opacity:.35}}'+
'@media(prefers-reduced-motion:reduce){#szlb *{animation:none!important}}';
var SPLITO='<svg viewBox="0 0 64 64" aria-hidden="true"><defs><clipPath id="szhl"><rect width="32" height="64"/></clipPath><clipPath id="szhr"><rect x="32" width="32" height="64"/></clipPath></defs><g clip-path="url(#szhl)"><circle cx="32" cy="32" r="29" fill="#FF7A2F"/><g fill="none" stroke="#1A0B02" stroke-width="3"><path d="M3 32h58M32 3v58M12 11c10 10 10 32 0 42"/></g></g><g clip-path="url(#szhr)"><circle cx="32" cy="32" r="29" fill="#F4F7F1"/><path fill="#0B1606" d="M32 21l9.5 6.9-3.6 11.2H26.1l-3.6-11.2z"/><path stroke="#0B1606" stroke-width="2.6" d="M41.5 27.9 57 22.5M37.9 39.1l9.6 13.2"/></g><circle cx="32" cy="32" r="29" fill="none" stroke="rgba(0,0,0,.55)" stroke-width="2.4"/><path d="M32 2v60" stroke="#05070A" stroke-width="2.4"/></svg>';
var FBALL='<svg class="ball" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29" fill="#F4F7F1" stroke="#0B1606" stroke-width="2.4"/><path fill="#0B1606" d="M32 21l9.5 6.9-3.6 11.2H26.1l-3.6-11.2z"/><path stroke="#0B1606" stroke-width="2.4" d="M32 21V4M41.5 27.9 57 22.5M37.9 39.1l9.6 13.2M26.1 39.1l-9.6 13.2M22.5 27.9 7 22.5"/><path fill="#0B1606" d="M32 3.2l6 3.3-6 1.6-6-1.6zM58.3 21.4l1.4 7.2-4.6-3.2zM5.7 21.4l3.2 4-4.6 3.2zM46 55.2l-7.6 4 1.8-5.6zM18 55.2l5.8-1.6 1.8 5.6z"/></svg>';
var BBALL='<svg class="ball" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29" fill="#FF7A2F"/><circle cx="24" cy="22" r="18" fill="rgba(255,255,255,.12)"/><g fill="none" stroke="#1A0B02" stroke-width="2.6"><circle cx="32" cy="32" r="29"/><path d="M3 32h58M32 3v58M12 11c10 10 10 32 0 42M52 11c-10 10-10 32 0 42"/></g></svg>';
var ARTF='<svg class="art" viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke="rgba(255,255,255,.16)" stroke-width="2"><path d="M-10 18H410M-10 242H410"/><path d="M200 18V242"/><circle cx="200" cy="130" r="46"/><rect x="330" y="72" width="80" height="116"/><rect x="376" y="104" width="34" height="52"/><path d="M330 104a30 30 0 0 0 0 52"/><rect x="-10" y="72" width="80" height="116"/><path d="M70 104a30 30 0 0 1 0 52"/></g><circle cx="200" cy="130" r="3" fill="rgba(255,255,255,.3)"/><rect width="400" height="260" fill="url(#szgf)"/><defs><linearGradient id="szgf" x1="0" y1="0" x2="0" y2="1"><stop offset=".35" stop-color="#07100B" stop-opacity="0"/><stop offset="1" stop-color="#07100B" stop-opacity=".92"/></linearGradient></defs></svg>';
var ARTU='<svg class="art" viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke="rgba(255,90,93,.22)" stroke-width="2"><path d="M150 20h100l70 70v100l-70 70H150L80 190V90z"/><path d="M165 50h70l50 50v70l-50 50h-70l-50-50v-70z" stroke="rgba(255,255,255,.08)"/></g><g stroke="rgba(255,255,255,.1)" stroke-width="1.5"><path d="M150 20 165 50M250 20 235 50M320 90 285 100M320 190 285 170M80 90l35 10M80 190l35-20"/></g><path d="M0 260 400 0" stroke="rgba(59,130,246,.10)" stroke-width="60"/></svg>';
var UBADGE='<svg class="ball" viewBox="0 0 64 64" aria-hidden="true"><path d="M22 4h20l18 18v20L42 60H22L4 42V22z" fill="#16080B" stroke="#FF5A5D" stroke-width="4" stroke-linejoin="round"/><path d="M25 13h14l12 12v14L39 51H25L13 39V25z" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="2" stroke-linejoin="round"/><path d="M24 34l6-12 4 8 3-5 3 9" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
var ARTN='<svg class="art" viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><radialGradient id="szsp" cx=".3" cy="0" r=".9"><stop offset="0" stop-color="#FFD23F" stop-opacity=".22"/><stop offset="1" stop-color="#FFD23F" stop-opacity="0"/></radialGradient><linearGradient id="szgn" x1="0" y1="0" x2="0" y2="1"><stop offset=".35" stop-color="#06080F" stop-opacity="0"/><stop offset="1" stop-color="#06080F" stop-opacity=".9"/></linearGradient></defs><rect width="400" height="260" fill="url(#szsp)"/><g fill="none" stroke="rgba(255,210,63,.22)" stroke-width="2"><path d="M60 300V210a140 140 0 0 1 280 0V300"/><rect x="140" y="150" width="120" height="150"/><circle cx="200" cy="150" r="46"/></g><rect width="400" height="260" fill="url(#szgn)"/></svg>';
function T(p,e){return EN?e:p;}
function ymd(d){return d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0');}
function J(u){var c=new AbortController();setTimeout(function(){c.abort();},5000);return fetch(u,{signal:c.signal}).then(function(r){if(!r.ok)throw 0;return r.json();});}
function cnt(urls){return Promise.all(urls.map(function(u){return J(u).catch(function(){return null;});})).then(function(rs){var ok=rs.filter(Boolean);if(!ok.length)return null;var n=0,l=0;ok.forEach(function(r){(r.events||[]).forEach(function(e){n++;var st=e.status&&e.status.type&&e.status.type.state;if(st==='in')l++;});});return {n:n,l:l};});}
function chip(el,r){if(!el||!r)return;var t;if(r.l){t=r.l+' '+T('ao vivo','live')+' · '+r.n+' '+T('hoje','today');el.classList.add('live');}else t=r.n?r.n+' '+(r.n>1?T('jogos','games'):T('jogo','game'))+' '+T('hoje','today'):T('Sem jogos hoje','No games today');el.innerHTML='<i></i>'+t;el.classList.add('ok');}
var lb=null;
function lobby(){
 if(lb)return;try{sessionStorage.setItem('szlbopen','1');}catch(e){}
 if(!document.getElementById('szlbcss')){var st=document.createElement('style');st.id='szlbcss';st.textContent=LCSS;document.head.appendChild(st);}
 var last='';try{last=localStorage.getItem('szlast')||'';}catch(e){}
 var now=new Date(),dt=now.toLocaleDateString(EN?'en-GB':'pt-BR',{weekday:'long',day:'numeric',month:'long'});
 var arrow='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
 lb=document.createElement('div');lb.id='szlb';lb.setAttribute('role','dialog');lb.setAttribute('aria-label','StatsZone');
 lb.innerHTML='<div class="bgw"></div><div class="in">'+
  '<div class="hd"><span><i></i>'+dt+'</span><span>'+T('Análise esportiva','Sports analytics')+'</span></div>'+
  '<div class="mk"><div class="w">Stats<em>Z'+SPLITO+'ne</em></div><p>'+T('Números, tendências e confrontos de cada jogo. <b>Escolha sua arena.</b>','Numbers, trends and matchups for every game. <b>Pick your arena.</b>')+'</p></div>'+
  '<div class="cards">'+
   '<a class="cd f" href="futebol.html" data-sz="f">'+ARTF+FBALL+(last==='f'?'<span class="last">'+T('Último acesso','Last visited')+'</span>':'')+'<div class="tx"><h2>'+T('Fute<span>bol</span>','Foot<span>ball</span>')+'</h2><div class="lg">Premier · La Liga · Serie A · Bundesliga · Ligue 1 · Champions</div><div class="ft"><span class="lv" id="szcf"></span><span class="go">'+arrow+'</span></div></div></a>'+
   '<a class="cd n" href="./" data-sz="n">'+ARTN+BBALL+(last==='n'?'<span class="last">'+T('Último acesso','Last visited')+'</span>':'')+'<div class="tx"><small>NBA</small><h2>'+T('Basque<span>te</span>','Basket<span>ball</span>')+'</h2><div class="lg">'+T('Jogos, jogadores, rankings e confrontos','Games, players, rankings and matchups')+'</div><div class="ft"><span class="lv" id="szcn"></span><span class="go">'+arrow+'</span></div></div></a>'+
  '<a class="cd u" href="ufc.html" data-sz="u">'+ARTU+UBADGE+(last==='u'?'<span class="last">'+T('Último acesso','Last visited')+'</span>':'')+'<div class="tx"><small>MMA</small><h2>UF<span>C</span></h2><div class="lg">'+T('Lutas, lutadores, golpes e confrontos','Fights, fighters, strikes and matchups')+'</div><div class="ft"><span class="lv" id="szcu"></span><span class="go">'+arrow+'</span></div></div></a>'+
  '</div>'+
  '<div class="fo"><span>'+T('Atualiza ao vivo','Live updates')+'</span><button type="button" id="szlb_lang">'+(EN?'Português':'English')+'</button></div>'+
 '</div>';
 document.body.appendChild(lb);
 lb.querySelector('#szlb_lang').onclick=function(){try{localStorage.setItem('lang',EN?'pt':'en');}catch(e){}location.reload();};
 lb.addEventListener('click',function(ev){var a=ev.target.closest('[data-sz]');if(!a)return;ev.preventDefault();ev.stopPropagation();var k=a.dataset.sz;try{localStorage.setItem('szlast',k);sessionStorage.setItem('szlb','1');}catch(e){}
  if(k===HERE){if(k==='u')closeLobby();else go(null,k,closeLobby);}else if(k==='u')location.href=a.href;else go(a.href,k);});
 var d=ymd(now),S='https://site.api.espn.com/apis/site/v2/sports/';
 cnt([S+'basketball/nba/scoreboard?dates='+d]).then(function(r){chip(lb&&lb.querySelector('#szcn'),r);});
 cnt(['eng.1','esp.1','ita.1','ger.1','fra.1','uefa.champions','uefa.europa'].map(function(l){return S+'soccer/'+l+'/scoreboard?dates='+d;})).then(function(r){chip(lb&&lb.querySelector('#szcf'),r);});
 J(S+'mma/ufc/scoreboard').then(function(j){var el=lb&&lb.querySelector('#szcu');if(!el)return;var ev=(j.events||[]);var lv=ev.some(function(e){return e.status&&e.status.type&&e.status.type.state==='in';});var t;
  if(lv){t=T('Evento ao vivo','Event live');el.classList.add('live');}else{var nx=((j.leagues&&j.leagues[0]&&j.leagues[0].calendar)||[]).map(function(c){return c.startDate;}).filter(function(x){return new Date(x)>Date.now()-6*36e5;}).sort()[0];t=nx?T('Próximo evento','Next event')+' '+new Date(nx).toLocaleDateString(EN?'en-GB':'pt-BR',{day:'2-digit',month:'2-digit'}):T('Sem eventos marcados','No events scheduled');}
  el.innerHTML='<i></i>'+t;el.classList.add('ok');}).catch(function(){});
 var sp=document.getElementById('splash');if(sp)sp.remove();
 document.documentElement.style.overflow='hidden';}
function closeLobby(){if(!lb)return;try{sessionStorage.removeItem('szlbopen');}catch(e){}var o=lb;lb=null;document.documentElement.style.overflow='';o.classList.add('out');setTimeout(function(){o.remove();},380);if(location.hash&&location.hash!=='#/')location.hash='#/';}
window.szLobby=function(){lobby();};
/* tocar no letreiro StatsZone abre o lobby */
document.addEventListener('click',function(ev){var w=ev.target.closest&&ev.target.closest('.szw');if(!w||w.closest('#sztr,#szlb,#splash'))return;ev.preventDefault();window.szLobby();});
if(!document.getElementById('szcur')){var c2=document.createElement('style');c2.id='szcur';c2.textContent='#app .szw,.nav .szw{cursor:pointer}';document.head.appendChild(c2);}
var q=/[?&]lobby\b/.test(location.search);
if(q){try{history.replaceState(null,'',location.pathname+location.hash);}catch(e){}}
var seen=false,lopen=false;try{lopen=!!sessionStorage.getItem('szlbopen');}catch(e){}try{seen=!!sessionStorage.getItem('szlb');}catch(e){}
if(q||(HERE==='n'&&((lopen&&!ARR)||(!ARR&&!seen&&(!location.hash||location.hash==='#/'))))){
 var lbStart=function(){lobby();};if(document.body)lbStart();else document.addEventListener('DOMContentLoaded',lbStart);
 document.addEventListener('DOMContentLoaded',function(){var sp=document.getElementById('splash');if(sp&&lb)sp.remove();});
}
if(!document.getElementById('szlbb')){var c3=document.createElement('style');c3.id='szlbb';c3.textContent='#lobbybtn{width:32px;height:32px;box-sizing:border-box;flex:none;display:inline-flex;align-items:center;justify-content:center;border:1px solid var(--line);background:var(--s1);border-radius:8px;padding:0;color:var(--t2);cursor:pointer;-webkit-tap-highlight-color:transparent}#lobbybtn svg{width:16px;height:16px}@media(max-width:390px){#lobbybtn{width:30px;height:30px}}';document.head.appendChild(c3);}
function addLobbyBtn(){var w=document.getElementById('topctl');if(!w||document.getElementById('lobbybtn'))return;var b=document.createElement('button');b.id='lobbybtn';b.type='button';b.title=EN?'Lobby':'Voltar ao lobby';b.setAttribute('aria-label',b.title);
 b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.6"/></svg>';
 b.onclick=function(){window.szLobby();};w.insertBefore(b,w.firstChild);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',addLobbyBtn);else addLobbyBtn();
})();
