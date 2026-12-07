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
 var a=ev.target.closest&&ev.target.closest('a[href]');if(!a||a.target==='_blank'||a.closest('#szlb'))return;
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
/* ===== Tela inicial: o dia no esporte (ao vivo + agenda de hoje com a linha do "agora") e a entrada dos 3 esportes ===== */
var LCSS=`
#szlb{--bg:#05070A;--p:rgba(255,255,255,.035);--pl:rgba(255,255,255,.085);--t1:#EEF2F7;--t2:#B3BCC9;--t3:#8590A0;--lv:#FF4757;--rail:rgba(255,255,255,.15);--fg:#C8F23D;--ng:#FFD23F;--ug:#FF6B6E;
 position:fixed;inset:0;z-index:9998;overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;background:var(--bg);color:var(--t1);font-family:Inter,system-ui,sans-serif;transition:opacity .35s ease,transform .35s ease}
html[data-theme=light] #szlb{--bg:#EEF1F6;--p:#FFFFFF;--pl:#D9E0EA;--t1:#10151D;--t2:#3B4452;--t3:#586273;--lv:#E11D48;--rail:rgba(16,21,29,.17);--fg:#4E7A00;--ng:#A86B00;--ug:#D92D45}
#szlb.out{opacity:0;transform:scale(1.02);pointer-events:none}
#szlb .zin{position:relative;box-sizing:border-box;max-width:1120px;min-height:100%;margin:0 auto;padding:calc(env(safe-area-inset-top) + 14px) 16px calc(env(safe-area-inset-bottom) + 18px)}
#szlb .ztb{display:flex;align-items:center;justify-content:space-between;gap:12px}
#szlb .zwm{font:700 28px/.9 Oswald,Impact,sans-serif;text-transform:uppercase;display:flex;align-items:center;white-space:nowrap;letter-spacing:-.005em}
#szlb .zwm em{font-style:normal;display:flex;align-items:center;background:linear-gradient(100deg,#FFD23F 0%,#FFD23F 35%,#C8F23D 70%);-webkit-background-clip:text;background-clip:text;color:transparent}
html[data-theme=light] #szlb .zwm em{background-image:linear-gradient(100deg,#C99700 0%,#C99700 35%,#5E8F00 70%)}
#szlb .zwm svg{width:.74em;height:.74em;margin:0 .03em;flex:none}
#szlb .zctl{display:flex;gap:6px}
#szlb .zctl button{height:34px;min-width:34px;padding:0 11px;border-radius:999px;border:1px solid var(--pl);background:var(--p);color:var(--t2);font:600 12px Inter,sans-serif;display:inline-flex;align-items:center;justify-content:center;cursor:pointer}
#szlb .zctl svg{width:16px;height:16px}
#szlb .zctl .sun{display:none}html[data-theme=light] #szlb .zctl .sun{display:block}html[data-theme=light] #szlb .zctl .moon{display:none}
#szlb button:focus-visible,#szlb a:focus-visible{outline:2px solid var(--fg);outline-offset:2px}
#szlb .zhero{margin:24px 0 16px;animation:szup .5s both}
#szlb .zhero h1{margin:0;font:800 italic clamp(54px,17vw,104px)/.82 "Barlow Condensed",Impact,sans-serif;text-transform:uppercase;letter-spacing:-.01em}
#szlb .zhero .zdt{margin:8px 0 0;font:600 15px Inter,sans-serif;color:var(--t2)}
#szlb .zpulse{margin:12px 0 0;display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px;font-size:13.5px;color:var(--t2);min-height:20px}
#szlb .zpulse b{color:var(--t1);font-weight:700}
#szlb .zlvd{display:inline-flex;align-items:center;gap:7px;color:var(--lv);font-weight:700}
#szlb .zlvd i,#szlb .zdc i{width:8px;height:8px;flex:none;border-radius:50%;background:var(--lv);animation:szping 1.6s infinite}
#szlb .zdrs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
#szlb .zdr{position:relative;display:flex;flex-direction:column;justify-content:flex-end;min-height:126px;padding:11px 11px 12px;border-radius:16px;overflow:hidden;isolation:isolate;color:#fff;text-decoration:none;border:1px solid rgba(255,255,255,.08);-webkit-tap-highlight-color:transparent;transition:transform .18s ease;animation:szrise .55s cubic-bezier(.2,.9,.3,1) both}
#szlb .zdr.n{animation-delay:.06s}#szlb .zdr.u{animation-delay:.12s}
#szlb .zdr:active{transform:scale(.97)}
@media(hover:hover){#szlb .zdr:hover{transform:translateY(-2px)}}
#szlb .zdr .art{position:absolute;inset:0;z-index:-1;width:100%;height:100%}
#szlb .zdr .ball{position:absolute;right:9px;top:9px;width:34px;height:34px;filter:drop-shadow(0 6px 10px rgba(0,0,0,.45))}
#szlb .zdr.f{background:repeating-linear-gradient(90deg,#0F2B1C 0 26px,#123222 26px 52px)}
#szlb .zdr.n{background:linear-gradient(180deg,#141C36 0%,#0A0F20 70%,#2A1C12 70%,#22170F 100%)}
#szlb .zdr.u{background:radial-gradient(120% 90% at 85% 0%,#3A0D12 0%,#16080B 55%,#0B0A10 100%)}
#szlb .zdr b{font:800 italic 25px/.9 "Barlow Condensed",Impact,sans-serif;text-transform:uppercase;letter-spacing:.005em}
#szlb .zdr.f b{color:#C8F23D}#szlb .zdr.n b{color:#FFD23F}#szlb .zdr.u b{color:#FF6B6E}
#szlb .zdc{display:flex;align-items:center;gap:6px;margin-top:6px;font:600 11.5px/1.2 Inter,sans-serif;color:rgba(255,255,255,.84);min-height:14px}
#szlb .zdc.lv{color:#FF8A94}
html[data-theme=light] #szlb .zdr{border-color:transparent;box-shadow:0 10px 24px -14px rgba(0,0,0,.55)}
#szlb .ztl{margin-top:16px;background:var(--p);border:1px solid var(--pl);border-radius:18px;padding:12px 10px 6px;animation:szup .5s .1s both}
#szlb .ztlh{display:flex;align-items:baseline;justify-content:space-between;gap:10px;padding:2px 4px 8px}
#szlb .ztlh h2{margin:0;font:800 italic 28px/.9 "Barlow Condensed",Impact,sans-serif;text-transform:uppercase}
#szlb .ztlh span{font-size:12px;color:var(--t3)}
#szlb .ztlx{display:flex;align-items:center;gap:8px;width:100%;padding:8px 4px;margin:0 0 2px;border:0;border-radius:10px;background:none;color:var(--t2);font:600 13px Inter,sans-serif;cursor:pointer;text-align:left}
#szlb .ztlx svg{width:16px;height:16px;transition:transform .2s}#szlb .ztlx[aria-expanded=true] svg{transform:rotate(180deg)}
#szlb .ztr{display:grid;grid-template-columns:42px 16px minmax(0,1fr) auto;column-gap:8px;align-items:start;padding:8px 4px;color:inherit;text-decoration:none;border-radius:10px;-webkit-tap-highlight-color:transparent}
@media(hover:hover){#szlb .ztr:hover{background:rgba(127,127,127,.09)}}
#szlb .ztt{font:700 16px/1 "Barlow Condensed",Inter,sans-serif;font-variant-numeric:tabular-nums;color:var(--t2);padding-top:2px;text-align:right}
#szlb .ztd{position:relative;align-self:stretch}
#szlb .ztd::before{content:"";position:absolute;left:7px;top:-8px;bottom:-8px;width:2px;background:var(--rail)}
#szlb .znext .ztd::before{background:repeating-linear-gradient(180deg,var(--rail) 0 4px,transparent 4px 8px)}
#szlb .ztd i{position:absolute;left:3px;top:3px;width:10px;height:10px;border-radius:50%;background:var(--bg);box-shadow:inset 0 0 0 2px var(--t3)}
#szlb .ztl .ztd i{background:var(--p)}html:not([data-theme=light]) #szlb .ztl .ztd i{background:#0B0D11}
#szlb .zdone .ztd i{background:var(--t3)!important;box-shadow:none;transform:scale(.7)}
#szlb .zlive .ztd i{background:var(--lv)!important;box-shadow:none;animation:szping 1.6s infinite}
#szlb .ztc{display:flex;align-items:center;gap:6px;font-size:11.5px;color:var(--t3);margin-bottom:5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#szlb .ztc svg{width:13px;height:13px;flex:none}
#szlb .ztc.f svg{color:var(--fg)}#szlb .ztc.n svg{color:var(--ng)}#szlb .ztc.u svg{color:var(--ug)}
#szlb .ztm{display:grid;grid-template-columns:18px minmax(0,1fr) auto;gap:8px;align-items:center;font-size:14.5px;font-weight:600;line-height:1.25}
#szlb .ztm+.ztm{margin-top:4px}
#szlb .ztm img{width:18px;height:18px;object-fit:contain}
html:not([data-theme=light]) #szlb .ztm img{filter:drop-shadow(0 0 1px rgba(255,255,255,.55))}
#szlb .ztm .zcr{width:4px;height:16px;border-radius:2px;justify-self:center;background:#D92D45}#szlb .ztm .zcr.b{background:#2563EB}
#szlb .ztm span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#szlb .ztm em{font:700 18px/1 "Barlow Condensed",Inter,sans-serif;font-style:normal;font-variant-numeric:tabular-nums;min-width:18px;text-align:right}
#szlb .zdone .ztm.l{color:var(--t3)}
#szlb .ztm.w em{color:var(--t1)}
#szlb .zts{font:700 12px/1.25 Inter,sans-serif;color:var(--t3);padding-top:1px;text-align:right;min-width:40px;max-width:76px}
#szlb .zlive .zts{color:var(--lv)}
#szlb .znow{display:grid;grid-template-columns:42px 16px minmax(0,1fr);column-gap:8px;align-items:center;padding:6px 4px}
#szlb .znow b{justify-self:end;font:800 italic 15px/1 "Barlow Condensed",Inter,sans-serif;text-transform:uppercase;color:var(--lv);letter-spacing:.02em}
#szlb .znow i{width:14px;height:14px;margin-left:1px;border-radius:50%;background:var(--lv);box-shadow:0 0 0 4px color-mix(in srgb,var(--lv) 22%,transparent)}
#szlb .znow span{display:flex;align-items:center;gap:8px}
#szlb .znow u{flex:1;height:2px;background:linear-gradient(90deg,var(--lv),color-mix(in srgb,var(--lv) 8%,transparent))}
#szlb .znow small{font:700 12px Inter,sans-serif;color:var(--lv);font-variant-numeric:tabular-nums}
#szlb .ztlm{display:block;width:100%;margin:6px 0;padding:11px;border-radius:12px;border:1px dashed var(--pl);background:none;color:var(--t2);font:600 13px Inter,sans-serif;cursor:pointer}
#szlb .zsk{display:grid;grid-template-columns:42px 16px 1fr;column-gap:8px;padding:10px 4px}
#szlb .zsk i{height:12px;border-radius:6px;background:var(--pl)}#szlb .zsk i:last-child{height:40px;border-radius:10px}
#szlb .ztle{margin:4px 4px 12px;font-size:13.5px;line-height:1.5;color:var(--t2)}
#szlb .zfo{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:16px;font-size:11.5px;color:var(--t3)}
@media(min-width:960px){
 #szlb .zin{display:grid;grid-template-columns:minmax(330px,390px) minmax(0,1fr);column-gap:28px;align-items:start;padding-top:26px}
 #szlb .ztb,#szlb .zfo{grid-column:1/-1}
 #szlb .zside{position:sticky;top:20px}
 #szlb .zdrs{grid-template-columns:1fr;gap:10px}
 #szlb .zdr{min-height:100px;padding:16px 18px}
 #szlb .zdr b{font-size:40px}
 #szlb .zdc{font-size:12.5px}
 #szlb .zdr .ball{width:54px;height:54px;right:18px;top:50%;margin-top:-27px}
 #szlb .ztl{margin-top:24px;padding:16px 16px 8px}
 #szlb .ztlh h2{font-size:34px}
 #szlb .ztr{grid-template-columns:52px 16px minmax(0,1fr) auto;padding:9px 6px}
 #szlb .znow,#szlb .zsk{grid-template-columns:52px 16px minmax(0,1fr)}
}
@keyframes szup{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
@keyframes szrise{from{opacity:0;transform:translateY(18px) scale(.98)}to{opacity:1;transform:none}}
@keyframes szping{0%{box-shadow:0 0 0 0 color-mix(in srgb,var(--lv) 65%,transparent)}80%,100%{box-shadow:0 0 0 7px transparent}}
@media(prefers-reduced-motion:reduce){#szlb,#szlb *{animation:none!important;transition:none!important}}
`;
var SPLITO='<svg viewBox="0 0 64 64" aria-hidden="true"><defs><clipPath id="szhl"><rect width="32" height="64"/></clipPath><clipPath id="szhr"><rect x="32" width="32" height="64"/></clipPath></defs><g clip-path="url(#szhl)"><circle cx="32" cy="32" r="29" fill="#FF7A2F"/><g fill="none" stroke="#1A0B02" stroke-width="3"><path d="M3 32h58M32 3v58M12 11c10 10 10 32 0 42"/></g></g><g clip-path="url(#szhr)"><circle cx="32" cy="32" r="29" fill="#F4F7F1"/><path fill="#0B1606" d="M32 21l9.5 6.9-3.6 11.2H26.1l-3.6-11.2z"/><path stroke="#0B1606" stroke-width="2.6" d="M41.5 27.9 57 22.5M37.9 39.1l9.6 13.2"/></g><circle cx="32" cy="32" r="29" fill="none" stroke="rgba(0,0,0,.55)" stroke-width="2.4"/><path d="M32 2v60" stroke="#05070A" stroke-width="2.4"/></svg>';
var FBALL='<svg class="ball" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29" fill="#F4F7F1" stroke="#0B1606" stroke-width="2.4"/><path fill="#0B1606" d="M32 21l9.5 6.9-3.6 11.2H26.1l-3.6-11.2z"/><path stroke="#0B1606" stroke-width="2.4" d="M32 21V4M41.5 27.9 57 22.5M37.9 39.1l9.6 13.2M26.1 39.1l-9.6 13.2M22.5 27.9 7 22.5"/><path fill="#0B1606" d="M32 3.2l6 3.3-6 1.6-6-1.6zM58.3 21.4l1.4 7.2-4.6-3.2zM5.7 21.4l3.2 4-4.6 3.2zM46 55.2l-7.6 4 1.8-5.6zM18 55.2l5.8-1.6 1.8 5.6z"/></svg>';
var BBALL='<svg class="ball" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29" fill="#FF7A2F"/><circle cx="24" cy="22" r="18" fill="rgba(255,255,255,.12)"/><g fill="none" stroke="#1A0B02" stroke-width="2.6"><circle cx="32" cy="32" r="29"/><path d="M3 32h58M32 3v58M12 11c10 10 10 32 0 42M52 11c-10 10-10 32 0 42"/></g></svg>';
var ARTF='<svg class="art" viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke="rgba(255,255,255,.16)" stroke-width="2"><path d="M-10 18H410M-10 242H410"/><path d="M200 18V242"/><circle cx="200" cy="130" r="46"/><rect x="330" y="72" width="80" height="116"/><rect x="376" y="104" width="34" height="52"/><path d="M330 104a30 30 0 0 0 0 52"/><rect x="-10" y="72" width="80" height="116"/><path d="M70 104a30 30 0 0 1 0 52"/></g><circle cx="200" cy="130" r="3" fill="rgba(255,255,255,.3)"/><rect width="400" height="260" fill="url(#szgf)"/><defs><linearGradient id="szgf" x1="0" y1="0" x2="0" y2="1"><stop offset=".35" stop-color="#07100B" stop-opacity="0"/><stop offset="1" stop-color="#07100B" stop-opacity=".92"/></linearGradient></defs></svg>';
var ARTU='<svg class="art" viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke="rgba(255,90,93,.22)" stroke-width="2"><path d="M150 20h100l70 70v100l-70 70H150L80 190V90z"/><path d="M165 50h70l50 50v70l-50 50h-70l-50-50v-70z" stroke="rgba(255,255,255,.08)"/></g><g stroke="rgba(255,255,255,.1)" stroke-width="1.5"><path d="M150 20 165 50M250 20 235 50M320 90 285 100M320 190 285 170M80 90l35 10M80 190l35-20"/></g><path d="M0 260 400 0" stroke="rgba(59,130,246,.10)" stroke-width="60"/></svg>';
var UBADGE='<svg class="ball" viewBox="0 0 64 64" aria-hidden="true"><path d="M22 4h20l18 18v20L42 60H22L4 42V22z" fill="#16080B" stroke="#FF5A5D" stroke-width="4" stroke-linejoin="round"/><path d="M25 13h14l12 12v14L39 51H25L13 39V25z" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="2" stroke-linejoin="round"/><path d="M24 34l6-12 4 8 3-5 3 9" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
var ARTN='<svg class="art" viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><radialGradient id="szsp" cx=".3" cy="0" r=".9"><stop offset="0" stop-color="#FFD23F" stop-opacity=".22"/><stop offset="1" stop-color="#FFD23F" stop-opacity="0"/></radialGradient><linearGradient id="szgn" x1="0" y1="0" x2="0" y2="1"><stop offset=".35" stop-color="#06080F" stop-opacity="0"/><stop offset="1" stop-color="#06080F" stop-opacity=".9"/></linearGradient></defs><rect width="400" height="260" fill="url(#szsp)"/><g fill="none" stroke="rgba(255,210,63,.22)" stroke-width="2"><path d="M60 300V210a140 140 0 0 1 280 0V300"/><rect x="140" y="150" width="120" height="150"/><circle cx="200" cy="150" r="46"/></g><rect width="400" height="260" fill="url(#szgn)"/></svg>';
var GLY={f:'<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.6" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M8 5.2l2.5 1.8-1 2.9H6.5l-1-2.9z" fill="currentColor"/></svg>',
 n:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><circle cx="8" cy="8" r="6.6"/><path d="M1.4 8h13.2M8 1.4v13.2M3.3 3.3c2.4 2.4 2.4 7 0 9.4M12.7 3.3c-2.4 2.4-2.4 7 0 9.4"/></svg>',
 u:'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5.5 1.5h5l4 4v5l-4 4h-5l-4-4v-5z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>'};
/* competições de futebol da agenda (as mesmas da aba Jogos) */
var FLG=[['eng.1','Premier League'],['esp.1','La Liga'],['ita.1','Serie A'],['ger.1','Bundesliga'],['fra.1','Ligue 1'],['bra.1','Brasileirão'],['por.1','Liga Portugal'],['ned.1','Eredivisie'],['tur.1','Süper Lig'],['eng.2','Championship'],['ksa.1','Saudi Pro League'],['usa.1','MLS'],
 ['bra.camp.paulista','Paulistão'],['bra.camp.carioca','Carioca'],['bra.camp.gaucho','Gauchão'],['bra.camp.mineiro','Mineiro'],['uefa.champions','Champions League'],['uefa.europa','Europa League'],['uefa.europa.conf','Conference League'],['afc.champions','AFC Elite'],
 ['eng.fa','FA Cup'],['eng.league_cup','Carabao Cup'],['esp.copa_del_rey','Copa del Rey'],['ita.coppa_italia','Coppa Italia'],['ger.dfb_pokal','DFB-Pokal'],['fra.coupe_de_france','Copa da França'],['bra.copa_do_brazil','Copa do Brasil']];
function T(p,e){return EN?e:p;}
function ymd(d){return d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0');}
function J(u){var c=new AbortController();setTimeout(function(){c.abort();},9000);return fetch(u,{signal:c.signal}).then(function(r){if(!r.ok)throw 0;return r.json();});}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function hm(d){return d.toLocaleTimeString(EN?'en-GB':'pt-BR',{hour:'2-digit',minute:'2-digit'});}
function tn(t){return (t&&(t.shortDisplayName||t.displayName||t.name))||'';}
function sameDay(d){var n=new Date();return d.getFullYear()===n.getFullYear()&&d.getMonth()===n.getMonth()&&d.getDate()===n.getDate();}
function fItem(lg,name,pri,e){var c=e.competitions&&e.competitions[0];if(!c)return null;var cs=c.competitors||[];
 var H=cs.find(function(x){return x.homeAway==='home';})||cs[0],A=cs.find(function(x){return x.homeAway==='away';})||cs[1];if(!H||!A)return null;
 var st=e.status||c.status||{},ty=st.type||{},state=ty.state||'pre',nm=ty.name||'',sx='';
 if(/POSTPONED|CANCELED|SUSPENDED|ABANDONED|DELAYED/.test(nm)){state='post';sx=T('Adiado','Postponed');}
 else if(state==='in')sx=/HALFTIME/.test(nm)?T('Intervalo','Half-time'):(st.displayClock||ty.shortDetail||T('Ao vivo','Live'));
 else if(state==='post')sx=/PEN|SHOOTOUT/i.test(nm+' '+(ty.shortDetail||''))?T('Pênaltis','Pens'):T('Fim','FT');
 return {k:'f',id:e.id,pri:pri,lgn:name,t:new Date(e.date),st:state,sx:sx,
  a:{n:tn(H.team),l:H.team&&H.team.logo,s:H.score,w:H.winner},b:{n:tn(A.team),l:A.team&&A.team.logo,s:A.score,w:A.winner},
  href:'futebol.html#/jogo/'+lg+'/'+e.id};}
function nItem(e){var c=e.competitions&&e.competitions[0];if(!c)return null;var cs=c.competitors||[];
 var H=cs.find(function(x){return x.homeAway==='home';})||cs[0],A=cs.find(function(x){return x.homeAway==='away';})||cs[1];if(!H||!A)return null;
 var st=e.status||c.status||{},ty=st.type||{},state=ty.state||'pre',nm=ty.name||'',sx='',pd=st.period||0;
 if(/POSTPONED|CANCELED|SUSPENDED/.test(nm)){state='post';sx=T('Adiado','Postponed');}
 else if(state==='in')sx=/HALFTIME/.test(nm)?T('Intervalo','Half-time'):(pd>4?T('Prorr.','OT'):pd+(EN?'Q':'º Q'))+(st.displayClock?' '+st.displayClock:'');
 else if(state==='post')sx=pd>4?T('Fim · prorr.','Final/OT'):T('Fim','Final');
 return {k:'n',id:e.id,pri:5,lgn:'NBA',t:new Date(e.date),st:state,sx:sx,
  a:{n:tn(A.team),l:A.team&&A.team.logo,s:A.score,w:A.winner},b:{n:tn(H.team),l:H.team&&H.team.logo,s:H.score,w:H.winner},
  href:'./#/jogo/'+e.id};}
function uParse(j){var out={items:[],next:null,live:false};
 (j.events||[]).forEach(function(e){var cs=e.competitions||[];if(!cs.length)return;
  var sts=cs.map(function(c){return (c.status&&c.status.type&&c.status.type.state)||'pre';});
  var state=sts.every(function(s){return s==='post';})?'post':(sts.indexOf('in')>=0||sts.indexOf('post')>=0)?'in':'pre';
  var t0=new Date(Math.min.apply(null,cs.map(function(c){return +new Date(c.date||e.date);})));
  var main=cs.slice().sort(function(a,b){return new Date(b.date)-new Date(a.date);})[0];
  var f=(main.competitors||[]).map(function(x){return {n:(x.athlete&&(x.athlete.displayName||x.athlete.shortName))||'',w:x.winner,u:1};});
  if(f.length<2)return;
  out.items.push({k:'u',id:e.id,pri:0,lgn:String(e.name||'UFC').split(':')[0],t:t0,st:state,sx:state==='in'?T('Ao vivo','Live'):state==='post'?T('Fim','Final'):'',a:f[0],b:f[1],href:'ufc.html#/evento/'+e.id});
  if(state==='in')out.live=true;});
 var cal=((j.leagues&&j.leagues[0]&&j.leagues[0].calendar)||[]).map(function(c){return c.startDate;}).filter(function(x){return new Date(x)>Date.now()-6*36e5;}).sort();
 out.next=cal[0]||null;return out;}
var lb=null,lbT=null,ST={},UI={done:false,all:false},LAST=null;
function tmRow(x,s,show){var lo=x.st==='post'&&s.w===false&&(s===x.a?x.b:x.a).w===true;var cls='ztm'+(s.w?' w':'')+(lo?' l':'');
 return '<span class="'+cls+'">'+(s.u?'<i class="zcr'+(s===x.b?' b':'')+'"></i>':(s.l?'<img src="'+esc(s.l)+'" alt="" loading="lazy" onerror="this.style.visibility=\'hidden\'">':'<i></i>'))+'<span>'+esc(s.n)+'</span>'+(show&&s.s!=null&&s.s!==''?'<em>'+esc(s.s)+'</em>':'<em></em>')+'</span>';}
function row(x){var pre=x.st==='pre',sx=x.sx;
 if(pre){var m=Math.round((x.t-Date.now())/6e4);sx=m>0&&m<=180?(m<60?T('em ','in ')+m+' min':T('em ','in ')+Math.floor(m/60)+'h'+(m%60?String(m%60).padStart(2,'0'):'')):'';}
 var show=!pre&&x.k!=='u';
 var lab=(x.k==='u'?x.a.n+' x '+x.b.n:x.a.n+(show?' '+x.a.s+' x '+x.b.s+' ':' x ')+x.b.n)+', '+x.lgn+', '+(pre?hm(x.t):sx);
 return '<a class="ztr" href="'+esc(x.href)+'" data-k="'+x.k+'" aria-label="'+esc(lab)+'"><span class="ztt">'+hm(x.t)+'</span><span class="ztd"><i></i></span><span><span class="ztc '+x.k+'">'+GLY[x.k]+esc(x.lgn)+'</span>'+tmRow(x,x.a,show)+tmRow(x,x.b,show)+'</span><span class="zts">'+esc(sx)+'</span></a>';}
function render(){if(!lb)return;var u=ST.u||null;
 var uI=u?u.items.filter(function(x){return x.st==='in'||sameDay(x.t);}):[];
 var items=[].concat(ST.f||[],ST.n||[],uI).sort(function(a,b){return (a.t-b.t)||(a.pri-b.pri);});
 var done=items.filter(function(x){return x.st==='post';}),live=items.filter(function(x){return x.st==='in';}),next=items.filter(function(x){return x.st==='pre';});
 var loading=ST.f===undefined||ST.n===undefined||ST.u===undefined;
 var nf=ST.f?ST.f.length:0,nn=ST.n?ST.n.length:0;
 var lf=ST.f?ST.f.filter(function(x){return x.st==='in';}).length:0,ln=ST.n?ST.n.filter(function(x){return x.st==='in';}).length:0;
 function dc(id,lv,txt){var el=lb.querySelector(id);if(!el)return;el.className='zdc'+(lv?' lv':'');el.innerHTML=(lv?'<i></i>':'')+txt;}
 if(ST.f!==undefined)dc('#szcf',lf,ST.f==null?'—':lf?lf+' '+T('ao vivo','live'):nf?nf+' '+(nf>1?T('jogos hoje','games today'):T('jogo hoje','game today')):T('Sem jogos hoje','No games today'));
 if(ST.n!==undefined)dc('#szcn',ln,ST.n==null?'—':ln?ln+' '+T('ao vivo','live'):nn?nn+' '+(nn>1?T('jogos hoje','games today'):T('jogo hoje','game today')):T('Sem jogos hoje','No games today'));
 if(ST.u!==undefined){var ut=uI.find(function(x){return x.st!=='post';});dc('#szcu',u&&u.live,!u?'—':u.live?T('Evento ao vivo','Event live'):ut?T('Hoje às ','Today ')+hm(ut.t):u.next?T('Próximo: ','Next: ')+new Date(u.next).toLocaleDateString(EN?'en-GB':'pt-BR',{weekday:'short',day:'2-digit',month:'2-digit'}).replace('.',''):T('Sem eventos marcados','No events scheduled'));}
 var pu=lb.querySelector('.zpulse');
 if(pu){var tot=nf+nn,nl=live.length,nx=next[0];var h='';
  if(loading&&!items.length)h='<span>'+T('Lendo os jogos de hoje…','Loading today’s games…')+'</span>';
  else{if(nl)h+='<span class="zlvd"><i></i>'+nl+' '+T('ao vivo agora','live now')+'</span>';
   if(tot)h+='<span><b>'+tot+'</b> '+(tot>1?T('jogos hoje','games today'):T('jogo hoje','game today'))+'</span>';
   if(uI.length&&uI[0].st!=='post')h+='<span>'+T('noite de UFC','UFC night')+'</span>';
   if(!nl&&nx)h+='<span>'+T('próximo às ','next at ')+hm(nx.t)+'</span>';
   if(!h)h='<span>'+T('Dia sem jogos nas competições do app','No games today in the app’s competitions')+'</span>';}
  pu.innerHTML=h;}
 var box=lb.querySelector('#sztl');if(!box)return;
 var h2='';
 if(!items.length){h2=loading?'<div class="zsk"><i></i><i></i><i></i></div><div class="zsk"><i></i><i></i><i></i></div><div class="zsk"><i></i><i></i><i></i></div>':
  '<p class="ztle">'+((ST.f===null&&ST.n===null)?T('Não deu para carregar a agenda agora. Puxe para baixo ou toque num esporte.','Could not load the schedule. Pull to refresh or pick a sport.'):T('Nada marcado para hoje. Toque num esporte para ver os próximos dias.','Nothing scheduled today. Pick a sport to see the next days.'))+'</p>';}
 else{
  if(done.length)h2+='<button type="button" class="ztlx" data-a="done" aria-expanded="'+UI.done+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>'+done.length+' '+(done.length>1?T('encerrados hoje','finished today'):T('encerrado hoje','finished today'))+'</button>'+(UI.done?'<div class="zdone">'+done.map(row).join('')+'</div>':'');
  if(live.length)h2+='<div class="zlive">'+live.map(row).join('')+'</div>';
  h2+='<div class="znow"><b>'+T('Agora','Now')+'</b><i></i><span><u></u><small>'+hm(new Date())+'</small></span></div>';
  var N=UI.all?next.length:Math.min(next.length,8);
  if(next.length)h2+='<div class="znext">'+next.slice(0,N).map(row).join('')+'</div>';
  else h2+='<p class="ztle">'+T('Não tem mais jogo hoje.','No more games today.')+'</p>';
  if(next.length>N)h2+='<button type="button" class="ztlm" data-a="all">'+T('Ver mais ','Show ')+(next.length-N)+' '+(next.length-N>1?T('jogos de hoje','more games'):T('jogo de hoje','more game'))+'</button>';}
 box.innerHTML=h2;
 var up=lb.querySelector('#szup');if(up)up.textContent=LAST?T('Atualizado às ','Updated ')+hm(LAST):'';}
function load(){if(!lb)return;clearTimeout(lbT);var d=ymd(new Date()),S='https://site.api.espn.com/apis/site/v2/sports/';
 var pf=Promise.all(FLG.map(function(l,i){return J(S+'soccer/'+l[0]+'/scoreboard?dates='+d).then(function(j){return (j.events||[]).map(function(e){return fItem(l[0],l[1],10+i,e);}).filter(Boolean);}).catch(function(){return null;});}))
  .then(function(rs){var ok=rs.filter(Boolean);ST.f=ok.length?[].concat.apply([],ok):null;render();});
 var pn=J(S+'basketball/nba/scoreboard').then(function(j){ST.n=(j.events||[]).map(nItem).filter(Boolean);}).catch(function(){ST.n=null;}).then(render);
 var pu=J(S+'mma/ufc/scoreboard').then(function(j){ST.u=uParse(j);}).catch(function(){ST.u=null;}).then(render);
 Promise.all([pf,pn,pu]).then(function(){if(!lb)return;LAST=new Date();render();
  var anyLive=[].concat(ST.f||[],ST.n||[]).some(function(x){return x.st==='in';})||(ST.u&&ST.u.live);
  lbT=setTimeout(load,anyLive?30000:120000);});}
function lobby(){
 if(lb)return;try{sessionStorage.setItem('szlbopen','1');}catch(e){}
 if(!document.getElementById('szlbcss')){var st=document.createElement('style');st.id='szlbcss';st.textContent=LCSS;document.head.appendChild(st);}
 if(!document.getElementById('szlbfont')){var fl=document.createElement('link');fl.id='szlbfont';fl.rel='stylesheet';fl.href='https://fonts.googleapis.com/css2?family=Barlow+Condensed:ital,wght@0,700;0,800;1,800&family=Oswald:wght@700&display=swap';document.head.appendChild(fl);}
 var now=new Date();
 var wd=now.toLocaleDateString(EN?'en-GB':'pt-BR',{weekday:'long'}).replace(/-feira$/,'');
 var dd=now.toLocaleDateString(EN?'en-GB':'pt-BR',{day:'numeric',month:'long'});
 var moon='<svg class="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg><svg class="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"/></svg>';
 lb=document.createElement('div');lb.id='szlb';lb.setAttribute('role','dialog');lb.setAttribute('aria-label','StatsZone');
 lb.innerHTML='<div class="zin">'+
  '<div class="ztb"><div class="zwm" aria-label="StatsZone">Stats<em>Z'+SPLITO+'ne</em></div><div class="zctl"><button type="button" data-a="theme" aria-label="'+T('Trocar tema claro/escuro','Toggle light/dark theme')+'">'+moon+'</button><button type="button" data-a="lang" aria-label="'+T('Mudar idioma para inglês','Switch to Portuguese')+'">'+(EN?'PT':'EN')+'</button></div></div>'+
  '<div class="zside"><div class="zhero"><h1>'+esc(wd)+'</h1><p class="zdt">'+esc(dd)+'</p><p class="zpulse" aria-live="polite"></p></div>'+
  '<nav class="zdrs" aria-label="'+T('Esportes','Sports')+'">'+
   '<a class="zdr f" href="futebol.html" data-k="f" data-sz>'+ARTF+FBALL+'<b>'+T('Futebol','Football')+'</b><span class="zdc" id="szcf">…</span></a>'+
   '<a class="zdr n" href="./" data-k="n" data-sz>'+ARTN+BBALL+'<b>NBA</b><span class="zdc" id="szcn">…</span></a>'+
   '<a class="zdr u" href="ufc.html" data-k="u" data-sz>'+ARTU+UBADGE+'<b>UFC</b><span class="zdc" id="szcu">…</span></a>'+
  '</nav></div>'+
  '<section class="ztl" aria-label="'+T('Jogos de hoje','Today’s games')+'"><div class="ztlh"><h2>'+T('Hoje','Today')+'</h2><span id="szup"></span></div><div id="sztl"></div></section>'+
  '<div class="zfo"><span>'+T('Ao vivo, atualiza sozinho','Live, updates by itself')+'</span><span>StatsZone</span></div>'+
 '</div>';
 document.body.appendChild(lb);
 lb.addEventListener('click',function(ev){
  var b=ev.target.closest('button[data-a]');
  if(b){var a=b.dataset.a;
   if(a==='done'){UI.done=!UI.done;render();}
   else if(a==='all'){UI.all=true;render();}
   else if(a==='lang'){try{localStorage.setItem('lang',EN?'pt':'en');}catch(e){}location.reload();}
   else if(a==='theme'){var m=document.documentElement.dataset.theme==='light'?'dark':'light';if(typeof window.setTheme==='function')window.setTheme(m);else{document.documentElement.dataset.theme=m;try{localStorage.setItem('theme',m);}catch(e){}}}
   return;}
  var l=ev.target.closest('a[data-k]');if(!l)return;ev.preventDefault();ev.stopPropagation();
  var k=l.dataset.k,href=l.getAttribute('href'),door=l.hasAttribute('data-sz'),i=href.indexOf('#'),hash=i>=0?href.slice(i):'';
  try{sessionStorage.setItem('szlb','1');if(door)localStorage.setItem('szlast',k);}catch(e){}
  if(k===HERE){if(door){if(k==='u')closeLobby();else go(null,k,function(){closeLobby();});}else closeLobby(hash);}
  else if(k==='u')location.href=href;else go(new URL(href,location.href).href,k);});
 ST={};UI={done:false,all:false};render();load();
 var sp=document.getElementById('splash');if(sp)sp.remove();
 document.documentElement.style.overflow='hidden';}
function closeLobby(hash){if(!lb)return;clearTimeout(lbT);try{sessionStorage.removeItem('szlbopen');}catch(e){}var o=lb;lb=null;document.documentElement.style.overflow='';o.classList.add('out');setTimeout(function(){o.remove();},380);
 if(hash){if(location.hash!==hash)location.hash=hash;}else if(location.hash&&location.hash!=='#/')location.hash='#/';}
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
