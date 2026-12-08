(function(){
/* StatsZone: transição rápida ao trocar NBA <-> Futebol (toque para pular) + Lobby 60fps */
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

/* ===== Tela inicial: os 3 esportes (gramado, quadra de madeira e octógono com camadas isoladas em GPU 60fps) ===== */
var LCSS=`
#szlb{--bg:#000;--s1:#0F1217;--s2:#171B22;--pl:rgba(255,255,255,.08);--t1:#F2F4F7;--t2:#A9B1BD;--t3:#7C8592;--lv:#FF3B4E;
 position:fixed;inset:0;z-index:9998;overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;background:var(--bg);color:var(--t1);font-family:Inter,system-ui,sans-serif;will-change:opacity,transform;transition:opacity .3s ease,transform .3s ease}
html[data-theme=light] #szlb{--bg:#F3F5F8;--s1:#FFFFFF;--s2:#EEF1F5;--pl:#DCE1E9;--t1:#0E1218;--t2:#3A4350;--t3:#5B6472;--lv:#E0123A}
#szlb.out{opacity:0;transform:scale(1.015);pointer-events:none}
#szlb [hidden]{display:none!important}
#szlb .zin{box-sizing:border-box;max-width:1040px;min-height:100%;margin:0 auto;padding:calc(env(safe-area-inset-top) + 10px) 16px calc(env(safe-area-inset-bottom) + 22px);animation:szin .38s ease both}
#szlb .ztb{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:44px}
#szlb .zwm{font:700 24px/.9 Oswald,Impact,sans-serif;text-transform:uppercase;display:flex;align-items:center;white-space:nowrap;letter-spacing:-.005em}
#szlb .zwm em{font-style:normal;display:flex;align-items:center;background:linear-gradient(100deg,#FFD23F 0%,#FFD23F 35%,#C8F23D 70%);-webkit-background-clip:text;background-clip:text;color:transparent}
html[data-theme=light] #szlb .zwm em{background-image:linear-gradient(100deg,#C99700 0%,#C99700 35%,#5E8F00 70%)}
#szlb .zwm svg{width:.74em;height:.74em;margin:0 .03em;flex:none}
#szlb .zctl{display:flex;gap:6px;align-items:center}
#szlb .zctl button{height:34px;min-width:34px;padding:0 11px;border-radius:999px;border:1px solid var(--pl);background:var(--s1);color:var(--t2);font:600 12px Inter,sans-serif;display:inline-flex;align-items:center;justify-content:center;gap:5px;cursor:pointer;transition:background .15s,transform .15s}
#szlb .zctl button:active{transform:scale(.95)}
#szlb .zctl svg{width:16px;height:16px}
#szlb .zctl .sun{display:none}html[data-theme=light] #szlb .zctl .sun{display:block}html[data-theme=light] #szlb .zctl .moon{display:none}
#szlb button:focus-visible,#szlb a:focus-visible{outline:2px solid var(--t1);outline-offset:2px}
#szlb .zhd{margin:16px 0 0}
#szlb .zhd h1{margin:0;font:700 32px/1 "Barlow Condensed",Inter,sans-serif;letter-spacing:.003em}
#szlb .zdc i{width:7px;height:7px;flex:none;border-radius:50%;background:var(--lv);animation:szping 1.6s infinite}
#szlb .zdrs{display:grid;grid-template-columns:1fr;gap:12px;margin-top:22px}
#szlb .zdr{position:relative;height:clamp(150px,25vh,210px);box-sizing:border-box;border-radius:18px;overflow:hidden;isolation:isolate;contain:layout paint;will-change:transform;transform:translateZ(0);color:#fff;text-decoration:none;display:flex;flex-direction:column;justify-content:flex-end;padding:16px 18px;border:1px solid rgba(255,255,255,.07);-webkit-tap-highlight-color:transparent;transition:transform .18s cubic-bezier(.2,.8,.2,1)}
#szlb .zdr:active{transform:scale3d(.975,.975,1)}
@media(hover:hover){#szlb .zdr:hover{transform:translate3d(0,-3px,0)}}
#szlb .zdr .art{position:absolute;inset:0;width:100%;height:100%;z-index:-2;pointer-events:none;transform:translateZ(0)}
#szlb .zdr::after{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background:linear-gradient(180deg,rgba(0,0,0,0) 38%,rgba(0,0,0,.82) 100%)}
#szlb .zdr.f{background:#0A1B12}#szlb .zdr.n{background:#0B1120}#szlb .zdr.u{background:#120709}
#szlb .zdr b{font:700 36px/.95 "Barlow Condensed",Inter,sans-serif;letter-spacing:.01em}
#szlb .zdc{display:flex;align-items:center;gap:6px;margin-top:6px;font:600 13px/1.25 Inter,sans-serif;color:rgba(255,255,255,.82);min-height:14px}
#szlb .zdc.lv{color:#FF8A94}
html[data-theme=light] #szlb .zdr{border-color:transparent;box-shadow:0 10px 22px -14px rgba(0,0,0,.6)}
#szlb .zbl{position:absolute;top:14px;right:14px;width:54px;height:54px;pointer-events:none;filter:drop-shadow(0 8px 14px rgba(0,0,0,.55));transform:rotate(-8deg) translateZ(0)}
@media(min-width:760px){#szlb .zin{padding-top:22px}#szlb .zdrs{grid-template-columns:repeat(3,1fr);gap:16px;margin-top:30px}#szlb .zdr{height:auto;aspect-ratio:4/5}#szlb .zdr b{font-size:44px}#szlb .zbl{width:68px;height:68px;top:18px;right:18px}#szlb .zhd h1{font-size:44px}}
#szlb .zlg{height:30px;aspect-ratio:5.93;background:url(brand/logo.svg?v=6) left center/contain no-repeat}
html[data-theme=light] #szlb .zlg{background-image:url(brand/logo-light.svg?v=6)}
#szlb .zdr .art.ph{object-fit:cover}
#szlb .zdr.n .zbl{display:none}
@keyframes szin{from{opacity:0}to{opacity:1}}
@keyframes szping{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.35;transform:scale(.85)}}
@media(prefers-reduced-motion:reduce){#szlb,#szlb *{animation:none!important;transition:none!important}}
`;
var SPLITO='<svg viewBox="0 0 64 64" aria-hidden="true"><defs><clipPath id="szhl"><rect width="32" height="64"/></clipPath><clipPath id="szhr"><rect x="32" width="32" height="64"/></clipPath></defs><g clip-path="url(#szhl)"><circle cx="32" cy="32" r="29" fill="#FF7A2F"/><g fill="none" stroke="#1A0B02" stroke-width="3"><path d="M3 32h58M32 3v58M12 11c10 10 10 32 0 42"/></g></g><g clip-path="url(#szhr)"><circle cx="32" cy="32" r="29" fill="#F4F7F1"/><path fill="#0B1606" d="M32 21l9.5 6.9-3.6 11.2H26.1l-3.6-11.2z"/><path stroke="#0B1606" stroke-width="2.6" d="M41.5 27.9 57 22.5M37.9 39.1l9.6 13.2"/></g><circle cx="32" cy="32" r="29" fill="none" stroke="rgba(0,0,0,.55)" stroke-width="2.4"/><path d="M32 2v60" stroke="#05070A" stroke-width="2.4"/></svg>';

function pitchSVG(){var st='',W='rgba(246,250,244,.9)';
 for(var i=0;i<13;i++)st+='<rect x="-4" y="'+(-4+i*8.7).toFixed(2)+'" width="76" height="8.7" fill="'+(i%2?'#2F7D33':'#3A8E3C')+'"/>';
 return '<svg class="art" viewBox="-4 -4 76 113" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>'+
  '<filter id="szgrs" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.6 .9" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 .08  0 0 0 0 0  0 0 0 -1.1 .62"/></filter>'+
  '<radialGradient id="szgl" cx=".5" cy=".35" r=".75"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".16"/><stop offset=".6" stop-color="#FFFFFF" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></radialGradient>'+
  '<pattern id="sznt" width=".8" height=".8" patternUnits="userSpaceOnUse"><path d="M0 0L.8 .8M.8 0L0 .8" stroke="#fff" stroke-width=".12" stroke-opacity=".7"/></pattern></defs>'+
  st+'<rect x="-4" y="-4" width="76" height="113" filter="url(#szgrs)" opacity=".55"/>'+
  '<g fill="none" stroke="'+W+'" stroke-width=".32"><rect x="0" y="0" width="68" height="105"/><path d="M0 52.5H68"/><circle cx="34" cy="52.5" r="9.15"/>'+
  '<rect x="13.84" y="0" width="40.32" height="16.5"/><rect x="24.84" y="0" width="18.32" height="5.5"/><rect x="13.84" y="88.5" width="40.32" height="16.5"/><rect x="24.84" y="99.5" width="18.32" height="5.5"/>'+
  '<path d="M26.69 16.5A9.15 9.15 0 0 0 41.31 16.5M26.69 88.5A9.15 9.15 0 0 1 41.31 88.5M1 0A1 1 0 0 1 0 1M67 0A1 1 0 0 0 68 1M0 104A1 1 0 0 1 1 105M68 104A1 1 0 0 0 67 105"/></g>'+
  '<g fill="'+W+'"><circle cx="34" cy="52.5" r=".35"/><circle cx="34" cy="11" r=".3"/><circle cx="34" cy="94" r=".3"/></g>'+
  '<rect x="30.34" y="-2.2" width="7.32" height="2.2" fill="url(#sznt)" stroke="#fff" stroke-width=".25"/><rect x="30.34" y="105" width="7.32" height="2.2" fill="url(#sznt)" stroke="#fff" stroke-width=".25"/>'+
  '<rect x="-4" y="-4" width="76" height="113" fill="url(#szgl)"/></svg>';}
function courtSVG(){var pl='',sh=['#C98A4E','#D1945A','#C4844A','#CD8F55','#C68750'],j='';
 for(var i=0;i<56;i++){var x=-3+i*1;pl+='<rect x="'+x+'" y="-6" width="1" height="56" fill="'+sh[(i*7+3)%5]+'"/>';var y=((i*37)%41)-4;j+='<path d="M'+x+' '+y+'h1M'+x+' '+(y+23)+'h1" stroke="rgba(60,30,10,.35)" stroke-width=".08"/>';}
 return '<svg class="art" viewBox="-3 -6 56 56" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>'+
  '<filter id="szwd" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.4 .05" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .22  0 0 0 0 .11  0 0 0 0 .03  0 0 0 -1 .7"/></filter>'+
  '<radialGradient id="szwg" cx=".5" cy=".45" r=".7"><stop offset="0" stop-color="#FFF6E8" stop-opacity=".28"/><stop offset=".55" stop-color="#FFF6E8" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></radialGradient></defs>'+
  pl+j+'<rect x="-3" y="-6" width="56" height="56" filter="url(#szwd)" opacity=".5"/>'+
  '<path d="M-3 -6H53V50H-3zM0 0V47H50V0z" fill="#16264A" fill-rule="evenodd" opacity=".93"/>'+
  '<rect x="17" y="28" width="16" height="19" fill="#1D428A" opacity=".92"/><path d="M19 0A6 6 0 0 0 31 0z" fill="#1D428A" opacity=".92"/>'+
  '<g fill="none" stroke="#F7F4EE" stroke-width=".22"><rect x="0" y="0" width="50" height="47"/><path d="M19 0A6 6 0 0 0 31 0M23 0A2 2 0 0 0 27 0"/><rect x="17" y="28" width="16" height="19"/>'+
  '<path d="M19 28A6 6 0 0 1 31 28"/><path d="M19 28A6 6 0 0 0 31 28" stroke-dasharray="1.1 1.1"/><path d="M21 43V41.75A4 4 0 0 1 29 41.75V43"/>'+
  '<path d="M3 47V32.8A23.75 23.75 0 0 1 47 32.8V47"/><path d="M17 40h-.8M17 37h-.8M17 34h-.8M17 31h-.8M33 40h.8M33 37h.8M33 34h.8M33 31h.8M0 19h3M50 19h-3"/></g>'+
  '<rect x="22" y="42.7" width="6" height=".45" fill="#EEF3F8"/><rect x="22" y="43.15" width="6" height=".5" fill="#000" opacity=".25"/>'+
  '<circle cx="25" cy="41.75" r=".75" fill="none" stroke="#FF6B1A" stroke-width=".28"/><circle cx="25" cy="41.75" r=".55" fill="none" stroke="#fff" stroke-width=".12" stroke-dasharray=".2 .15"/>'+
  '<rect x="-3" y="-6" width="56" height="56" fill="url(#szwg)"/></svg>';}
function octSVG(){var pt=function(rad,k){var a=(22.5+45*k)*Math.PI/180;return [(50+rad*Math.cos(a)).toFixed(2),(50+rad*Math.sin(a)).toFixed(2)];};
 var poly=function(rad){var s='';for(var k=0;k<8;k++){var p=pt(rad,k);s+=(k?'L':'M')+p[0]+' '+p[1];}return s+'Z';};
 var posts='';for(var k=0;k<8;k++){var p=pt(46.2,k),c=k===3?'#C8102E':k===7?'#1F4FB5':'#121316';posts+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+(k===3||k===7?2.6:1.9)+'" fill="'+c+'" stroke="rgba(255,255,255,.25)" stroke-width=".3"/>';}
 return '<svg class="art" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>'+
  '<radialGradient id="szcv" cx=".5" cy=".5" r=".55"><stop offset="0" stop-color="#F1F0EC"/><stop offset=".75" stop-color="#D9D7D1"/><stop offset="1" stop-color="#B9B7B1"/></radialGradient>'+
  '<filter id="szcn" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.8" numOctaves="2" seed="9"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -.9 .5"/></filter>'+
  '<pattern id="szfc" width="2" height="2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0H2M0 0V2" stroke="#9AA0A8" stroke-width=".22"/></pattern>'+
  '<radialGradient id="szsl" cx=".5" cy=".5" r=".7"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".22"/><stop offset=".5" stop-color="#FFFFFF" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".7"/></radialGradient></defs>'+
  '<rect width="100" height="100" fill="#0C0D10"/><path d="'+poly(49.5)+'" fill="#17191D"/>'+
  '<path d="'+poly(47.5)+'" fill="#24272C"/><path d="'+poly(47.5)+'" fill="url(#szfc)" opacity=".55"/>'+
  '<path d="'+poly(44.5)+'" fill="url(#szcv)"/><path d="'+poly(44.5)+'" filter="url(#szcn)" opacity=".35"/>'+
  '<path d="'+poly(47.5)+'" fill="none" stroke="#0A0A0C" stroke-width="1.3"/><path d="'+poly(44.5)+'" fill="none" stroke="#2B2E33" stroke-width=".9"/>'+
  '<path d="'+poly(36)+'" fill="none" stroke="rgba(0,0,0,.16)" stroke-width=".6"/><circle cx="50" cy="50" r="11" fill="none" stroke="rgba(0,0,0,.14)" stroke-width=".6"/><circle cx="50" cy="50" r="10" fill="rgba(0,0,0,.035)"/>'+
  posts+'<rect width="100" height="100" fill="url(#szsl)"/></svg>';}

var FLG=['eng.1','esp.1','ita.1','ger.1','fra.1','bra.1','por.1','ned.1','tur.1','eng.2','ksa.1','usa.1',
 'bra.camp.paulista','bra.camp.carioca','bra.camp.gaucho','bra.camp.mineiro','uefa.champions','uefa.europa','uefa.europa.conf','afc.champions',
 'eng.fa','eng.league_cup','esp.copa_del_rey','ita.coppa_italia','ger.dfb_pokal','fra.coupe_de_france','bra.copa_do_brazil'];
function T(p,e){return EN?e:p;}
function ymd(d){return d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0');}
function J(u){var c=new AbortController();setTimeout(function(){c.abort();},8000);return fetch(u,{signal:c.signal}).then(function(r){if(!r.ok)throw 0;return r.json();});}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function hm(d){return d.toLocaleTimeString(EN?'en-GB':'pt-BR',{hour:'2-digit',minute:'2-digit'});}
function sameDay(d){var n=new Date();return d.getFullYear()===n.getFullYear()&&d.getMonth()===n.getMonth()&&d.getDate()===n.getDate();}
function cntEv(evs){var n=0,l=0;(evs||[]).forEach(function(e){var ty=(e.status||(e.competitions&&e.competitions[0]&&e.competitions[0].status)||{}).type||{};if(/POSTPONED|CANCELED|SUSPENDED|ABANDONED|DELAYED/.test(ty.name||''))return;n++;if(ty.state==='in')l++;});return {n:n,l:l};}
function uParse(j){var out={todayAt:null,next:null,live:false};
 (j.events||[]).forEach(function(e){var cs=e.competitions||[];if(!cs.length)return;
  var sts=cs.map(function(c){return (c.status&&c.status.type&&c.status.type.state)||'pre';});
  var state=sts.every(function(s){return s==='post';})?'post':(sts.indexOf('in')>=0||sts.indexOf('post')>=0)?'in':'pre';
  var t0=new Date(Math.min.apply(null,cs.map(function(c){return +new Date(c.date||e.date);})));
  if(state==='in')out.live=true;
  else if(state!=='post'&&sameDay(t0)&&(!out.todayAt||t0<new Date(out.todayAt)))out.todayAt=+t0;});
 var cal=((j.leagues&&j.leagues[0]&&j.leagues[0].calendar)||[]).map(function(c){return c.startDate;}).filter(function(x){return new Date(x)>Date.now()-6*36e5;}).sort();
 out.next=cal[0]||null;return out;}

var ICF='<svg class="zbl" viewBox="0 0 64 64" aria-hidden="true"><defs><radialGradient id="szgf1" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#C9CED6"/></radialGradient></defs><circle cx="32" cy="32" r="29" fill="url(#szgf1)"/><path fill="#14171C" d="M32 21.5l10 7.3-3.8 11.8H25.8L22 28.8z"/><path fill="#14171C" d="M32 3.2c4 .4 7.6 1.6 10.6 3.6L39 11.6l-7 1.6-7-1.6-3.6-4.8c3-2 6.6-3.2 10.6-3.6zM58.6 22.6c1.2 3.6 1.6 7.4 1 11.2l-5.6 2.4-4.4-5.6.4-7.4 5-2.8zM5.4 22.6l3.6-2.2 5 2.8.4 7.4-4.4 5.6-5.6-2.4c-.6-3.8-.2-7.6 1-11.2zM46.6 56.2c-3.2 2.2-7 3.6-10.8 4.2l-1.8-5.8 4.6-5.6 7 .2 3 4.4zM17.4 56.2l-2-2.6 3-4.4 7-.2 4.6 5.6-1.8 5.8c-3.8-.6-7.6-2-10.8-4.2z"/><path fill="none" stroke="#14171C" stroke-width="1.6" d="M32 21.5v-8.3M42 28.8l7.6-3M38.2 40.6l4.6 6.8M25.8 40.6l-4.6 6.8M22 28.8l-7.6-3"/><circle cx="32" cy="32" r="29" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="1.5"/></svg>';
var ICN='<svg class="zbl" viewBox="0 0 64 64" aria-hidden="true"><defs><radialGradient id="szgb1" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#FFA25A"/><stop offset="1" stop-color="#D9561A"/></radialGradient></defs><circle cx="32" cy="32" r="29" fill="url(#szgb1)"/><g fill="none" stroke="#2A1206" stroke-width="2.4" stroke-linecap="round"><path d="M3 32h58M32 3v58"/><path d="M12.5 10.5c8.5 8 9.5 34 0 43"/><path d="M51.5 10.5c-8.5 8-9.5 34 0 43"/></g><circle cx="32" cy="32" r="29" fill="none" stroke="rgba(0,0,0,.4)" stroke-width="1.5"/></svg>';
var ICU='<svg class="zbl" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="szgu1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F04050"/><stop offset="1" stop-color="#A3121F"/></linearGradient></defs><path d="M18 8h24c7 0 11 4 11 11v8c0 7-4 11-10 11H21c-7 0-11-4-11-11v-8C10 12 13 8 18 8z" fill="url(#szgu1)"/><path d="M22 9v8M30 8.5v8.5M38 8.5v8.5M46 10v8" stroke="#E8B48F" stroke-width="5" stroke-linecap="round"/><path d="M12 27c-5 1-6 8-1 10l6 2c3 1 5-1 5-4" fill="#C81E2E" stroke="#8E0F1A" stroke-width="1.2"/><path d="M15 38h34v16c0 2-1.5 3-3 3H18c-1.5 0-3-1-3-3z" fill="#16181D"/><path d="M13 43h38v7H13z" fill="#D7263D"/><path d="M13 43h38v7H13z" fill="none" stroke="rgba(255,255,255,.25)" stroke-width="1" stroke-dasharray="2 2"/><path d="M20 22c6 3 18 3 24 0" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="1.6" stroke-linecap="round"/></svg>';

var lb=null,lbT=null,escFn=null,ST={};
function render(){if(!lb)return;
 function dc(id,lv,txt){var el=lb.querySelector(id);if(!el)return;el.className='zdc'+(lv?' lv':'');el.innerHTML=(lv?'<i></i>':'')+txt;}
 if(ST.f!==undefined){var f=ST.f;dc('#szcf',f&&f.l>0,f==null?T('Toque para abrir','Tap to open'):f.l?f.l+' '+T('ao vivo','live'):f.n?f.n+' '+(f.n>1?T('jogos hoje','games today'):T('jogo hoje','game today')):T('Sem jogos hoje','No games today'));}
 if(ST.n!==undefined){var n=ST.n;dc('#szcn',n&&n.l>0,n==null?T('Toque para abrir','Tap to open'):n.l?n.l+' '+T('ao vivo','live'):n.n?n.n+' '+(n.n>1?T('jogos hoje','games today'):T('jogo hoje','game today')):T('Sem jogos hoje','No games today'));}
 if(ST.u!==undefined){var u=ST.u;dc('#szcu',u&&u.live,!u?T('Toque para abrir','Tap to open'):u.live?T('Evento ao vivo','Event live'):u.todayAt?T('Hoje às ','Today ')+hm(new Date(u.todayAt)):u.next?T('Próximo: ','Next: ')+new Date(u.next).toLocaleDateString(EN?'en-GB':'pt-BR',{weekday:'short',day:'2-digit',month:'2-digit'}).replace('.',''):T('Sem eventos marcados','No events scheduled'));}}

function load(force){if(!lb)return;clearTimeout(lbT);var d=ymd(new Date()),S='https://site.api.espn.com/apis/site/v2/sports/';
 if(!force){
  try{var cc=JSON.parse(sessionStorage.getItem('szlbc2')||'null');
   if(cc&&cc.d===d&&Date.now()-cc.t<45000){ST={f:cc.f,n:cc.n,u:cc.u};render();
    var lv=(cc.f&&cc.f.l)||(cc.n&&cc.n.l)||(cc.u&&cc.u.live);
    lbT=setTimeout(function(){load(true);},lv?30000:90000);return;}}catch(e){}
 }
 var pf=Promise.all(FLG.map(function(lg){return J(S+'soccer/'+lg+'/scoreboard?dates='+d).then(function(j){return cntEv(j.events);}).catch(function(){return null;});}))
  .then(function(rs){var ok=rs.filter(Boolean);ST.f=ok.length?ok.reduce(function(a,b){return {n:a.n+b.n,l:a.l+b.l};},{n:0,l:0}):null;render();});
 var pn=J(S+'basketball/nba/scoreboard').then(function(j){ST.n=cntEv(j.events);}).catch(function(){ST.n=null;}).then(render);
 var pu=J(S+'mma/ufc/scoreboard').then(function(j){ST.u=uParse(j);}).catch(function(){ST.u=null;}).then(render);
 Promise.all([pf,pn,pu]).then(function(){if(!lb)return;
  try{sessionStorage.setItem('szlbc2',JSON.stringify({d:d,t:Date.now(),f:ST.f,n:ST.n,u:ST.u}));}catch(e){}
  var anyLive=(ST.f&&ST.f.l)||(ST.n&&ST.n.l)||(ST.u&&ST.u.live);
  lbT=setTimeout(function(){load(true);},anyLive?30000:120000);});}

function dismissLobby(){
 if(!lb)return;clearTimeout(lbT);
 if(escFn){document.removeEventListener('keydown',escFn);escFn=null;}
 try{sessionStorage.removeItem('szlbopen');sessionStorage.setItem('szlb','1');}catch(e){}
 var o=lb;lb=null;document.documentElement.style.overflow='';o.classList.add('out');setTimeout(function(){o.remove();},320);}

function lobby(manual){
 if(lb)return;try{sessionStorage.setItem('szlbopen','1');}catch(e){}
 if(!document.getElementById('szlbcss')){var st=document.createElement('style');st.id='szlbcss';st.textContent=LCSS;document.head.appendChild(st);}
 if(!document.getElementById('szlbfont')){var fl=document.createElement('link');fl.id='szlbfont';fl.rel='stylesheet';fl.href='https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;700&family=Oswald:wght@700&display=swap';document.head.appendChild(fl);}
 var now=new Date();
 var wd=now.toLocaleDateString(EN?'en-GB':'pt-BR',{weekday:'long'}).replace(/-feira$/,'');wd=wd.charAt(0).toUpperCase()+wd.slice(1);
 var dd=now.toLocaleDateString(EN?'en-GB':'pt-BR',{day:'numeric',month:'long'});
 var moon='<svg class="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg><svg class="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"/></svg>';
 lb=document.createElement('div');lb.id='szlb';lb.setAttribute('role','dialog');lb.setAttribute('aria-label','StatsZone');
 lb.innerHTML='<div class="zin">'+
  '<div class="ztb"><div class="zwm zlg" role="img" aria-label="StatsZone"></div><div class="zctl">'+(manual?'<button type="button" data-a="close" aria-label="'+T('Fechar lobby','Close lobby')+'">✕ '+T('Voltar','Back')+'</button>':'')+'<button type="button" data-a="theme" aria-label="'+T('Trocar tema claro/escuro','Toggle light/dark theme')+'">'+moon+'</button><button type="button" data-a="lang" aria-label="'+T('Mudar idioma','Switch language')+'">'+(EN?'PT':'EN')+'</button></div></div>'+
  '<div class="zside"><div class="zhd"><h1>'+esc(wd+', '+dd)+'</h1></div>'+
   '<nav class="zdrs" aria-label="'+T('Esportes','Sports')+'">'+
    '<a class="zdr f" href="futebol.html" data-k="f" data-sz>'+'<img class="art ph" src="brand/lobby-futebol.jpg?v=1" alt="" decoding="async" style="object-position:50% 62%">'+ICF+'<b>'+T('Futebol','Football')+'</b><span class="zdc" id="szcf">…</span></a>'+
    '<a class="zdr n" href="./" data-k="n" data-sz>'+'<img class="art ph" src="brand/lobby-nba.jpg?v=4" alt="" decoding="async" style="object-position:40% 42%">'+ICN+'<b>NBA</b><span class="zdc" id="szcn">…</span></a>'+
    '<a class="zdr u" href="ufc.html" data-k="u" data-sz>'+'<img class="art ph" src="brand/lobby-ufc.jpg?v=1" alt="" decoding="async" style="object-position:50% 62%">'+ICU+'<b>UFC</b><span class="zdc" id="szcu">…</span></a>'+
   '</nav></div>'+
 '</div>';
 document.body.appendChild(lb);
 if(manual){escFn=function(e){if(e.key==='Escape')dismissLobby();};document.addEventListener('keydown',escFn);}
 lb.addEventListener('click',function(ev){
  var b=ev.target.closest('button[data-a]');
  if(b){var a=b.dataset.a;
   if(a==='close')dismissLobby();
   else if(a==='lang'){try{localStorage.setItem('lang',EN?'pt':'en');}catch(e){}location.reload();}
   else if(a==='theme'){var m=document.documentElement.dataset.theme==='light'?'dark':'light';if(typeof window.setTheme==='function')window.setTheme(m);else{document.documentElement.dataset.theme=m;try{localStorage.setItem('theme',m);}catch(e){}}}
   return;}
  var l=ev.target.closest('a[data-k]');if(!l)return;ev.preventDefault();ev.stopPropagation();
  var k=l.dataset.k,href=l.getAttribute('href'),door=l.hasAttribute('data-sz'),i=href.indexOf('#'),hash=i>=0?href.slice(i):'';
  try{sessionStorage.setItem('szlb','1');if(door)localStorage.setItem('szlast',k);}catch(e){}
  if(k===HERE){if(door){if(k==='u')closeLobby();else go(null,k,function(){closeLobby();});}else closeLobby(hash);}
  else if(k==='u')location.href=href;else go(new URL(href,location.href).href,k);});
 ST={};render();load(false);
 var sp=document.getElementById('splash');if(sp)sp.remove();
 document.documentElement.style.overflow='hidden';}
function closeLobby(hash){if(!lb)return;clearTimeout(lbT);if(escFn){document.removeEventListener('keydown',escFn);escFn=null;}try{sessionStorage.removeItem('szlbopen');}catch(e){}var o=lb;lb=null;document.documentElement.style.overflow='';o.classList.add('out');setTimeout(function(){o.remove();},340);
 if(hash){if(location.hash!==hash)location.hash=hash;}else if(location.hash&&location.hash!=='#/')location.hash='#/';}
window.szLobby=function(){lobby(true);};
document.addEventListener('click',function(ev){var w=ev.target.closest&&ev.target.closest('.szw');if(!w||w.closest('#sztr,#szlb,#splash'))return;ev.preventDefault();window.szLobby();});
if(!document.getElementById('szcur')){var c2=document.createElement('style');c2.id='szcur';c2.textContent='#app .szw,.nav .szw{cursor:pointer}';document.head.appendChild(c2);}
var q=/[?&]lobby\b/.test(location.search);
if(q){try{history.replaceState(null,'',location.pathname+location.hash);}catch(e){}}
var seen=false,lopen=false;try{lopen=!!sessionStorage.getItem('szlbopen');}catch(e){}try{seen=!!sessionStorage.getItem('szlb');}catch(e){}
if(q||(HERE==='n'&&((lopen&&!ARR)||(!ARR&&!seen&&(!location.hash||location.hash==='#/'))))){
 var lbStart=function(){lobby(false);};if(document.body)lbStart();else document.addEventListener('DOMContentLoaded',lbStart);
 document.addEventListener('DOMContentLoaded',function(){var sp=document.getElementById('splash');if(sp&&lb)sp.remove();});
}
if(!document.getElementById('szlbb')){var c3=document.createElement('style');c3.id='szlbb';c3.textContent='#lobbybtn{width:32px;height:32px;box-sizing:border-box;flex:none;display:inline-flex;align-items:center;justify-content:center;border:1px solid var(--line);background:var(--s1);border-radius:8px;padding:0;color:var(--t2);cursor:pointer;-webkit-tap-highlight-color:transparent}#lobbybtn svg{width:16px;height:16px}@media(max-width:390px){#lobbybtn{width:30px;height:30px}}';document.head.appendChild(c3);}
function addLobbyBtn(){var w=document.getElementById('topctl');if(!w||document.getElementById('lobbybtn'))return;var b=document.createElement('button');b.id='lobbybtn';b.type='button';b.title=EN?'Lobby':'Voltar ao lobby';b.setAttribute('aria-label',b.title);
 b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.6"/></svg>';
 b.onclick=function(){window.szLobby();};w.insertBefore(b,w.firstChild);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',addLobbyBtn);else addLobbyBtn();
setTimeout(function(){['./','futebol.html','ufc.html'].forEach(function(h){if((HERE==='n'&&h==='./')||(HERE==='f'&&h==='futebol.html')||(HERE==='u'&&h==='ufc.html'))return;try{var l=document.createElement('link');l.rel='prefetch';l.href=h;document.head.appendChild(l);}catch(e){}});},2500);
})();
