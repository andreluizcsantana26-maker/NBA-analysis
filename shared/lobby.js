(function(){
/* StatsZone: transição rápida ao trocar NBA <-> Futebol (toque para pular) + Lobby */
var HERE=/futebol\.html$/.test(location.pathname)?'f':'n';
var RM=false;try{RM=matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(e){}
var EN=false;try{EN=localStorage.getItem('lang')==='en';}catch(e){}
function wm(k){return k==='f'?'<span class="szw szf"><span>Stats</span><span class="z">Z<i></i>ne</span></span>':'<span class="szw szn"><span>Stats</span><span class="z">Z<i></i>ne</span></span>';}
window.szWordmark=wm;
/* bola própria em 3D: gomos projetados numa esfera, verde do app com costura limão */
var BALLI=function(id){return '<defs><clipPath id="CID"><circle cx="32" cy="32" r="29.5"/></clipPath></defs><g clip-path="url(#CID)" stroke-linejoin="round"><circle cx="32" cy="32" r="29.5" fill="#9AA597"/><path stroke="#C8F23D" stroke-opacity=".9" stroke-width=".9" d="M59.5 39.7L60.1 38.6L60.6 37.5L61.0 36.4L61.3 35.2L61.4 34.0L61.5 32.9L61.4 34.0L61.3 35.1L61.2 36.2L61.0 37.4L60.8 38.6L60.5 39.8L59.9 41.7L59.1 43.6L58.2 45.5L57.2 47.3L56.2 48.9L55.0 50.4L55.1 50.4L55.1 50.4L55.1 50.3L55.1 50.3L55.1 50.2L55.0 50.1L56.0 48.5L56.9 46.9L57.8 45.1L58.5 43.3L59.0 41.5Z" fill="#06140C"/><path stroke="#0B1606" stroke-opacity=".28" stroke-width=".55" d="M55.0 50.4L53.9 51.7L52.7 53.0L51.3 54.3L49.8 55.5L48.2 56.7L46.5 57.7L44.9 58.5L43.2 59.3L41.5 59.9L39.8 60.4L38.2 60.8L36.6 61.1L36.8 61.1L36.9 61.1L37.0 61.1L37.1 61.0L37.2 60.9L37.3 60.6L38.9 60.1L40.6 59.4L42.2 58.6L43.7 57.7L45.2 56.6L46.6 55.5L48.2 54.9L49.7 54.1L51.2 53.2L52.6 52.2L53.8 51.2L55.0 50.1L55.1 50.2L55.1 50.3L55.1 50.3L55.1 50.4L55.1 50.4Z" fill="#B9C2B6"/><path stroke="#C8F23D" stroke-opacity=".9" stroke-width=".9" d="M47.7 7.6L47.7 7.3L47.7 7.1L47.6 7.0L47.5 6.9L47.4 6.8L47.2 6.7L48.8 7.7L50.3 8.8L51.8 10.1L53.2 11.5L54.5 12.9L55.7 14.5L56.5 15.6L57.2 16.7L57.9 17.8L58.5 18.9L59.0 20.1L59.4 21.2L59.0 20.2L58.6 19.3L57.9 18.4L57.2 17.6L56.4 16.9L55.4 16.2L54.4 14.6L53.2 13.0L52.0 11.5L50.6 10.1L49.2 8.8Z" fill="#06140C"/><path stroke="#0B1606" stroke-opacity=".28" stroke-width=".55" d="M16.0 56.8L17.4 57.6L18.8 58.4L20.3 59.1L22.0 59.7L23.7 60.3L25.4 60.7L27.3 61.1L29.2 61.4L31.2 61.5L33.1 61.5L34.9 61.4L36.6 61.1L36.8 61.1L36.9 61.1L37.0 61.1L37.1 61.0L37.2 60.9L37.3 60.6L35.7 60.6L34.1 60.5L32.5 60.3L30.8 59.9L29.2 59.4L27.6 58.8L25.8 58.8L24.0 58.6L22.2 58.3L20.4 57.9L18.7 57.3L17.1 56.7L16.8 56.9L16.6 57.0L16.4 57.0L16.3 57.0L16.1 56.9Z" fill="#B9C2B6"/><path stroke="#0B1606" stroke-opacity=".28" stroke-width=".55" d="M26.6 3.0L26.7 3.0L26.9 3.0L27.0 2.9L27.1 3.1L27.3 3.3L27.5 3.7L29.2 3.7L31.0 3.9L32.8 4.2L34.6 4.6L36.3 5.2L38.0 5.8L39.7 5.8L41.4 6.0L43.1 6.2L44.7 6.6L46.2 7.1L47.7 7.6L47.7 7.3L47.7 7.1L47.6 7.0L47.5 6.9L47.4 6.8L47.2 6.7L45.7 5.9L44.1 5.1L42.3 4.4L40.5 3.8L38.6 3.3L36.7 2.9L35.0 2.7L33.2 2.5L31.5 2.5L29.8 2.6L28.2 2.7Z" fill="#E0E4DE"/><path stroke="#C8F23D" stroke-opacity=".9" stroke-width=".9" d="M17.1 56.7L16.8 56.9L16.6 57.0L16.4 57.0L16.3 57.0L16.1 56.9L16.0 56.8L14.4 55.7L12.9 54.5L11.4 53.1L10.0 51.7L8.7 50.1L7.5 48.5L6.9 47.6L6.4 46.6L5.9 45.7L5.4 44.7L5.0 43.8L4.6 42.8L5.2 43.9L5.9 44.9L6.7 45.9L7.7 46.8L8.8 47.6L9.9 48.3L10.9 49.9L11.9 51.5L13.1 52.9L14.4 54.3L15.7 55.6Z" fill="#06140C"/><path stroke="#0B1606" stroke-opacity=".28" stroke-width=".55" d="M26.6 3.0L26.7 3.0L26.9 3.0L27.0 2.9L27.1 3.1L27.3 3.3L27.5 3.7L26.0 4.3L24.6 5.0L23.1 5.9L21.7 6.9L20.4 8.0L19.1 9.1L17.4 9.7L15.7 10.5L14.1 11.3L12.6 12.2L11.1 13.2L9.8 14.3L9.4 14.0L9.1 13.8L8.9 13.7L8.9 13.7L8.8 13.7L8.8 13.8L9.8 12.5L11.0 11.3L12.2 10.1L13.5 9.0L15.0 7.9L16.5 6.9L18.1 6.0L19.8 5.2L21.5 4.4L23.2 3.8L24.9 3.4Z" fill="#F2F4F2"/><path stroke="#C8F23D" stroke-opacity=".9" stroke-width=".9" d="M2.6 31.1L2.6 30.0L2.7 28.8L2.8 27.6L3.0 26.4L3.3 25.3L3.6 24.1L4.2 22.2L4.9 20.4L5.7 18.6L6.7 16.9L7.7 15.3L8.8 13.8L8.8 13.7L8.9 13.7L8.9 13.7L9.1 13.8L9.4 14.0L9.8 14.3L8.9 15.8L8.1 17.5L7.3 19.3L6.7 21.1L6.2 23.0L5.9 24.9L5.0 25.8L4.3 26.9L3.6 27.9L3.2 29.0L2.8 30.0Z" fill="#16462A"/><path stroke="#0B1606" stroke-opacity=".28" stroke-width=".55" d="M61.5 32.9L61.5 30.9L61.3 28.9L61.1 26.9L60.6 24.9L60.1 23.0L59.4 21.2L59.0 20.2L58.6 19.3L57.9 18.4L57.2 17.6L56.4 16.9L55.4 16.2L55.4 17.2L55.2 18.2L54.9 19.3L54.6 20.5L54.1 21.7L53.5 23.0L54.1 24.8L54.6 26.8L55.0 28.8L55.3 30.8L55.5 32.7L55.5 34.7L56.5 35.6L57.3 36.4L58.0 37.3L58.6 38.1L59.1 38.9L59.5 39.7L60.1 38.6L60.6 37.5L61.0 36.4L61.3 35.2L61.4 34.0Z" fill="#B9C2B6"/><path stroke="#0B1606" stroke-opacity=".28" stroke-width=".55" d="M4.6 42.8L4.0 41.0L3.4 39.0L3.0 37.1L2.7 35.1L2.6 33.1L2.6 31.1L2.8 30.0L3.2 29.0L3.6 27.9L4.3 26.9L5.0 25.8L5.9 24.9L6.5 25.7L7.2 26.6L8.0 27.5L9.0 28.5L10.0 29.4L11.2 30.4L11.3 32.3L11.5 34.3L11.8 36.3L12.1 38.3L12.6 40.2L13.2 42.1L12.4 43.3L11.7 44.4L11.1 45.5L10.6 46.5L10.2 47.5L9.9 48.3L8.8 47.6L7.7 46.8L6.7 45.9L5.9 44.9L5.2 43.9Z" fill="#E8EBE7"/><path stroke="#C8F23D" stroke-opacity=".9" stroke-width=".9" d="M46.6 55.5L45.2 56.6L43.7 57.7L42.2 58.6L40.6 59.4L38.9 60.1L37.3 60.6L35.7 60.6L34.1 60.5L32.5 60.3L30.8 59.9L29.2 59.4L27.6 58.8L28.1 58.1L28.7 57.2L29.2 56.2L29.8 55.1L30.3 53.9L30.9 52.6L32.9 52.5L34.9 52.3L36.9 52.0L38.8 51.6L40.8 51.1L42.6 50.5L43.4 51.6L44.2 52.6L44.9 53.5L45.5 54.2L46.1 54.9Z" fill="#06140C"/><path stroke="#0B1606" stroke-opacity=".28" stroke-width=".55" d="M55.0 50.1L53.8 51.2L52.6 52.2L51.2 53.2L49.7 54.1L48.2 54.9L46.6 55.5L46.1 54.9L45.5 54.2L44.9 53.5L44.2 52.6L43.4 51.6L42.6 50.5L43.5 49.0L44.3 47.3L45.1 45.6L45.9 43.8L46.5 42.0L47.1 40.1L48.7 39.3L50.2 38.4L51.7 37.5L53.1 36.6L54.4 35.6L55.5 34.7L56.5 35.6L57.3 36.4L58.0 37.3L58.6 38.1L59.1 38.9L59.5 39.7L59.0 41.5L58.5 43.3L57.8 45.1L56.9 46.9L56.0 48.5Z" fill="#B9C2B6"/><path stroke="#C8F23D" stroke-opacity=".9" stroke-width=".9" d="M24.4 14.6L23.4 13.5L22.4 12.5L21.5 11.5L20.6 10.6L19.8 9.8L19.1 9.1L20.4 8.0L21.7 6.9L23.1 5.9L24.6 5.0L26.0 4.3L27.5 3.7L29.2 3.7L31.0 3.9L32.8 4.2L34.6 4.6L36.3 5.2L38.0 5.8L37.8 6.7L37.5 7.6L37.2 8.7L36.8 9.9L36.5 11.2L36.1 12.6L34.2 12.7L32.2 12.9L30.2 13.2L28.2 13.6L26.3 14.1Z" fill="#1A5231"/><path stroke="#0B1606" stroke-opacity=".28" stroke-width=".55" d="M38.0 5.8L39.7 5.8L41.4 6.0L43.1 6.2L44.7 6.6L46.2 7.1L47.7 7.6L49.2 8.8L50.6 10.1L52.0 11.5L53.2 13.0L54.4 14.6L55.4 16.2L55.4 17.2L55.2 18.2L54.9 19.3L54.6 20.5L54.1 21.7L53.5 23.0L52.1 22.6L50.6 22.2L49.0 21.9L47.3 21.6L45.6 21.3L43.8 21.2L42.7 19.6L41.4 18.0L40.1 16.6L38.8 15.1L37.4 13.8L36.1 12.6L36.5 11.2L36.8 9.9L37.2 8.7L37.5 7.6L37.8 6.7Z" fill="#E1E5E0"/><path stroke="#0B1606" stroke-opacity=".28" stroke-width=".55" d="M9.9 48.3L10.2 47.5L10.6 46.5L11.1 45.5L11.7 44.4L12.4 43.3L13.2 42.1L14.7 42.6L16.4 43.0L18.1 43.4L20.0 43.7L21.8 44.0L23.7 44.2L24.8 45.8L26.0 47.3L27.2 48.7L28.4 50.1L29.7 51.4L30.9 52.6L30.3 53.9L29.8 55.1L29.2 56.2L28.7 57.2L28.1 58.1L27.6 58.8L25.8 58.8L24.0 58.6L22.2 58.3L20.4 57.9L18.7 57.3L17.1 56.7L15.7 55.6L14.4 54.3L13.1 52.9L11.9 51.5L10.9 49.9Z" fill="#CDD3CB"/><path stroke="#0B1606" stroke-opacity=".28" stroke-width=".55" d="M19.1 9.1L17.4 9.7L15.7 10.5L14.1 11.3L12.6 12.2L11.1 13.2L9.8 14.3L8.9 15.8L8.1 17.5L7.3 19.3L6.7 21.1L6.2 23.0L5.9 24.9L6.5 25.7L7.2 26.6L8.0 27.5L9.0 28.5L10.0 29.4L11.2 30.4L12.5 29.5L13.9 28.6L15.4 27.7L17.1 26.9L18.7 26.0L20.4 25.2L21.0 23.4L21.5 21.5L22.2 19.7L22.9 17.9L23.6 16.2L24.4 14.6L23.4 13.5L22.4 12.5L21.5 11.5L20.6 10.6L19.8 9.8Z" fill="#FEFEFE"/><path stroke="#C8F23D" stroke-opacity=".9" stroke-width=".9" d="M47.1 40.1L46.0 38.8L44.9 37.4L43.7 36.0L42.5 34.6L41.2 33.2L39.9 31.8L40.6 30.0L41.4 28.2L42.0 26.3L42.7 24.6L43.3 22.8L43.8 21.2L45.6 21.3L47.3 21.6L49.0 21.9L50.6 22.2L52.1 22.6L53.5 23.0L54.1 24.8L54.6 26.8L55.0 28.8L55.3 30.8L55.5 32.7L55.5 34.7L54.4 35.6L53.1 36.6L51.7 37.5L50.2 38.4L48.7 39.3Z" fill="#0D2919"/><path stroke="#C8F23D" stroke-opacity=".9" stroke-width=".9" d="M13.2 42.1L12.6 40.2L12.1 38.3L11.8 36.3L11.5 34.3L11.3 32.3L11.2 30.4L12.5 29.5L13.9 28.6L15.4 27.7L17.1 26.9L18.7 26.0L20.4 25.2L21.6 26.6L22.8 28.0L24.1 29.5L25.5 30.9L26.8 32.4L28.2 33.8L27.4 35.6L26.6 37.4L25.8 39.2L25.0 40.9L24.3 42.6L23.7 44.2L21.8 44.0L20.0 43.7L18.1 43.4L16.4 43.0L14.7 42.6Z" fill="#16482B"/><path stroke="#0B1606" stroke-opacity=".28" stroke-width=".55" d="M23.7 44.2L24.8 45.8L26.0 47.3L27.2 48.7L28.4 50.1L29.7 51.4L30.9 52.6L32.9 52.5L34.9 52.3L36.9 52.0L38.8 51.6L40.8 51.1L42.6 50.5L43.5 49.0L44.3 47.3L45.1 45.6L45.9 43.8L46.5 42.0L47.1 40.1L46.0 38.8L44.9 37.4L43.7 36.0L42.5 34.6L41.2 33.2L39.9 31.8L38.0 32.1L36.0 32.5L34.1 32.8L32.1 33.1L30.1 33.5L28.2 33.8L27.4 35.6L26.6 37.4L25.8 39.2L25.0 40.9L24.3 42.6Z" fill="#D6DBD4"/><path stroke="#0B1606" stroke-opacity=".28" stroke-width=".55" d="M24.4 14.6L23.6 16.2L22.9 17.9L22.2 19.7L21.5 21.5L21.0 23.4L20.4 25.2L21.6 26.6L22.8 28.0L24.1 29.5L25.5 30.9L26.8 32.4L28.2 33.8L30.1 33.5L32.1 33.1L34.1 32.8L36.0 32.5L38.0 32.1L39.9 31.8L40.6 30.0L41.4 28.2L42.0 26.3L42.7 24.6L43.3 22.8L43.8 21.2L42.7 19.6L41.4 18.0L40.1 16.6L38.8 15.1L37.4 13.8L36.1 12.6L34.2 12.7L32.2 12.9L30.2 13.2L28.2 13.6L26.3 14.1Z" fill="#F4F6F4"/></g><path fill="#0B1606" opacity=".18" d="M32 2.5a29.5 29.5 0 0 1 0 59 29.5 29.5 0 0 0 24-29.5A29.5 29.5 0 0 0 32 2.5z" transform="rotate(40 32 32)"/><ellipse cx="21.5" cy="14.5" rx="8" ry="3.8" transform="rotate(-35 21.5 14.5)" fill="#fff" opacity=".55"/><circle cx="32" cy="32" r="29.5" fill="none" stroke="#0B1606" stroke-width="1.6"/>'.replace(/CID/g,id);};
var FB='<g id="szb"><g transform="translate(-7.5 -7.5) scale(.234375)">'+BALLI('szbc2')+'</g></g>';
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
'@media(min-width:760px){#szlb .cards{grid-template-columns:1fr 1fr;gap:16px}#szlb .in{justify-content:center;gap:26px}}'+
'#szlb .cd{position:relative;display:block;min-height:205px;border-radius:22px;overflow:hidden;text-decoration:none;color:#fff;border:1px solid rgba(255,255,255,.08);isolation:isolate;animation:szrise .6s cubic-bezier(.2,.9,.3,1) both;transition:transform .18s ease,box-shadow .25s ease;-webkit-tap-highlight-color:transparent;cursor:pointer}'+
'@media(min-width:760px){#szlb .cd{min-height:400px}}'+
'#szlb .cd:active{transform:scale(.975)}'+
'@media(hover:hover){#szlb .cd:hover{transform:translateY(-3px)}#szlb .cd.f:hover{box-shadow:0 18px 50px -18px rgba(200,242,61,.45)}#szlb .cd.n:hover{box-shadow:0 18px 50px -18px rgba(255,210,63,.45)}}'+
'#szlb .cd.f{background:repeating-linear-gradient(90deg,#0F2B1C 0 34px,#123222 34px 68px);animation-delay:.14s}'+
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
var FBALL='<svg class="ball" viewBox="0 0 64 64" aria-hidden="true">'+BALLI('szbc1')+'</svg>';
var BBALL='<svg class="ball" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29" fill="#FF7A2F"/><circle cx="24" cy="22" r="18" fill="rgba(255,255,255,.12)"/><g fill="none" stroke="#1A0B02" stroke-width="2.6"><circle cx="32" cy="32" r="29"/><path d="M3 32h58M32 3v58M12 11c10 10 10 32 0 42M52 11c-10 10-10 32 0 42"/></g></svg>';
var ARTF='<svg class="art" viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke="rgba(255,255,255,.16)" stroke-width="2"><path d="M-10 18H410M-10 242H410"/><path d="M200 18V242"/><circle cx="200" cy="130" r="46"/><rect x="330" y="72" width="80" height="116"/><rect x="376" y="104" width="34" height="52"/><path d="M330 104a30 30 0 0 0 0 52"/><rect x="-10" y="72" width="80" height="116"/><path d="M70 104a30 30 0 0 1 0 52"/></g><circle cx="200" cy="130" r="3" fill="rgba(255,255,255,.3)"/><rect width="400" height="260" fill="url(#szgf)"/><defs><linearGradient id="szgf" x1="0" y1="0" x2="0" y2="1"><stop offset=".35" stop-color="#07100B" stop-opacity="0"/><stop offset="1" stop-color="#07100B" stop-opacity=".92"/></linearGradient></defs></svg>';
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
  '</div>'+
  '<div class="fo"><span>'+T('Atualiza ao vivo','Live updates')+'</span><button type="button" id="szlb_lang">'+(EN?'Português':'English')+'</button></div>'+
 '</div>';
 document.body.appendChild(lb);
 lb.querySelector('#szlb_lang').onclick=function(){try{localStorage.setItem('lang',EN?'pt':'en');}catch(e){}location.reload();};
 lb.addEventListener('click',function(ev){var a=ev.target.closest('[data-sz]');if(!a)return;ev.preventDefault();ev.stopPropagation();var k=a.dataset.sz;try{localStorage.setItem('szlast',k);sessionStorage.setItem('szlb','1');}catch(e){}
  if(k===HERE)go(null,k,closeLobby);else go(a.href,k);});
 var d=ymd(now),S='https://site.api.espn.com/apis/site/v2/sports/';
 cnt([S+'basketball/nba/scoreboard?dates='+d]).then(function(r){chip(lb&&lb.querySelector('#szcn'),r);});
 cnt(['eng.1','esp.1','ita.1','ger.1','fra.1','uefa.champions','uefa.europa'].map(function(l){return S+'soccer/'+l+'/scoreboard?dates='+d;})).then(function(r){chip(lb&&lb.querySelector('#szcf'),r);});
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
if(!document.getElementById('szlbb')){var c3=document.createElement('style');c3.id='szlbb';c3.textContent='#lobbybtn{width:32px;display:flex;align-items:center;justify-content:center;border:1px solid var(--line);background:var(--s1);border-radius:6px;padding:0;color:var(--t2);cursor:pointer;-webkit-tap-highlight-color:transparent}#lobbybtn svg{width:16px;height:16px}';document.head.appendChild(c3);}
function addLobbyBtn(){var w=document.getElementById('topctl');if(!w||document.getElementById('lobbybtn'))return;var b=document.createElement('button');b.id='lobbybtn';b.type='button';b.title=EN?'Lobby':'Voltar ao lobby';b.setAttribute('aria-label',b.title);
 b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.6"/></svg>';
 b.onclick=function(){window.szLobby();};w.insertBefore(b,w.firstChild);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',addLobbyBtn);else addLobbyBtn();
})();
