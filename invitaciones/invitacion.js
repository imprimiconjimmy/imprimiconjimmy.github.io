/* Una sola página para todos los modelos: el diseño sale de temas.js y los datos del link. */
const $=i=>document.getElementById(i),T=TEMAS[TEMA],raiz=document.documentElement;let D;
Object.entries({deTarj:T.c.tit,...T.c}).forEach(([k,v])=>raiz.style.setProperty('--'+k,v||'transparent'));
raiz.style.setProperty('--fondo',`url(${new URL('img/fondo.webp',location.href.split(/[?#]/)[0])})`);['alto'].forEach(k=>T[k]&&raiz.style.setProperty('--'+k,T[k]));if(T.top)raiz.style.setProperty('--top',(T.tipo==='evento'&&innerHeight<700?T.top-9:T.top)+'%');
document.head.append(Object.assign(document.createElement('style'),{textContent:[T.fTit,T.fTxt].map(f=>`@font-face{font-family:${f};src:url(${new URL('../fuentes/'+FUENTES[f]+'.woff2',location.href)});font-display:block}`).join('')}));
raiz.style.setProperty('--fTit',T.fTit);raiz.style.setProperty('--fTxt',T.fTxt);
const capa=([k,w,x,y,o={}])=>`<img class="capa ${o.a||''}" src="img/${k}.webp" alt="" style="width:${w}%;left:${x}%;${o.t?'top':'bottom'}:${y}%;z-index:${o.z||1}">`;
document.body.className='cerrado'+(T.dosLineas?' dos':'');
document.body.innerHTML=`<div class="fondo"></div><canvas id="lluvia"></canvas>
<button class="sobre" id="sobre" aria-label="Abrir la invitación"><span class="env"><span class="atras"></span><span class="carta">¡Hola!</span>
<span class="frente2"><svg viewBox="0 0 300 200" preserveAspectRatio="none"><path d="M0 12Q0 0 10 8L150 118 290 8Q300 0 300 12V188Q300 200 288 200H12Q0 200 0 188Z" fill="${T.c.s1}"/><path d="M4 197L128 100M296 197L172 100" stroke="${T.c.s3}" stroke-width="2" fill="none"/></svg></span>
<span class="solapa"><svg viewBox="0 0 300 124" preserveAspectRatio="none"><path d="M10 0H290Q302 2 292 11L160 118Q150 126 140 118L8 11Q-2 2 10 0Z" fill="${T.c.s2}" stroke="${T.c.s3}" stroke-width="2"/></svg></span>
<span class="sello"><svg viewBox="0 0 80 80"><path d="M40 3Q50 0 56 8 68 8 70 19 80 26 75 38 80 50 70 57 67 70 54 70 45 80 35 73 22 76 17 64 4 58 7 45 0 33 10 25 11 12 24 11 31 2 40 3Z" fill="${T.c.sello}"/><circle cx="40" cy="39" r="25" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="2.5"/><path d="${T.tipo==='evento'?'M40 22L44.500 34.500 57 39 44.500 43.500 40 56 35.500 43.500 23 39 35.500 34.500Z':'M40 53C22 41 25 27 34 28q5 1 6 6 1-5 6-6c9-1 12 13-6 25Z'}" fill="#fff"/></svg></span></span><p>${T.abrir}</p></button>
<div class="marco"><div class="muestra" id="muestra" hidden>Invitación de muestra</div><section class="hero">${T.guir?'<img class="gui" src="img/guirnalda.webp" alt="">':''}
<div class="txt"><div class="sup" id="sup"></div><h1 id="nombre"></h1>${T.linea?'<div class="linea"></div>':''}<div class="edad" id="edad"></div><div class="cuando" id="cuando"></div></div>
${T.capas.map(capa).join('')}${T.frente?'<img class="frente" src="img/frente.webp" alt="">':''}<div class="baja">Deslizá ↓</div></section>
<section class="cards"><div class="card" id="cCuenta"><h2 id="tCuenta">Faltan…</h2><div class="cuenta" id="cuenta"></div></div>
<div class="card"><h2>¿Cuándo?</h2><div class="gr" id="fecha"></div><div id="hora"></div><button class="btn c" id="agendar">Agendar</button></div>
<div class="card" id="cLugar"><h2>¿Dónde?</h2><div class="gr" id="lugar"></div><div id="direccion"></div><a class="btn" id="mapa" target="_blank" rel="noopener noreferrer"></a></div>
<div class="card" id="cMensaje">${T.tarjeta?`<img class="h3c" src="img/${T.tarjeta}.webp" alt="">`:''}<div class="gr" id="mensaje" style="margin-top:14px"></div></div>
<div class="card" id="cConf"><h2>${T.venis}</h2><div id="limite"></div><button class="btn v" id="si">${T.si}</button> <button class="btn c" id="no">${T.no}</button><div id="avisoTel" style="font-size:17px;margin-top:10px" hidden></div></div></section></div>
<button class="son" id="son" aria-label="Música" hidden>🔊</button><audio id="mus" loop preload="auto"></audio>`;
// La marca de muestra se saca solo si el servidor reconoce la firma. Le mandamos una huella, nunca los datos de la fiesta.
async function verificar(datos,firma){
  const m=$('muestra');if(!datos||!firma||!INV.API){m.hidden=false;return}
  try{const r=await INV.servidor({accion:'verificar',huella:await INV.huella(TEMA,datos),firma});m.hidden=r.ok!==false}catch(e){m.hidden=true} // sin conexión no castigamos a quien compró
}

// Arreglos de invitaciones ya mandadas (ej. faltó la hora): arreglos.json guarda, por huella, solo los campos corregidos.
let ARR=null,BUSCADO=false,SON=null;
async function arreglos(datos){if(BUSCADO)return;BUSCADO=true;try{const j=await fetch(new URL('../arreglos.json',location.href),{cache:'no-store'}).then(r=>r.json());const a=j[await INV.huella(TEMA,datos)];if(a){const ok={};['desde','hasta','lugar','direccion','fecha','limite','mensaje'].forEach(k=>{if(k in a)ok[k]=String(a[k])});ARR=ok;pintar()}}catch(e){}}
function pintar(){
  const [datos,firma]=location.hash.slice(1).split('.');const leido=INV.leer(datos);D=leido||{...INV.limpiar({...INV.ejemplo(),desde:'19:00',...T.ej}),...(T.tipo==='cumple'?{desde:'16:00',hasta:'19:00'}:{})};verificar(leido?datos:'',firma);if(leido){if(ARR)Object.assign(D,ARR);else arreglos(datos)}const c=INV.cancion(D,T);if(c!==SON){SON=c;if(c)mus.src=`../musica/${c}.mp3`;else{mus.pause();mus.removeAttribute('src')}if(abierto){$('son').hidden=!SON;if(SON)musica()}}
  const pon=(i,t)=>{$(i).textContent=t;$(i).style.display=t?'':'none'};
  pon('sup',D.titulo||T.sup||'');pon('nombre',D.nombre);pon('edad',D.edad?`Cumplo ${D.edad}`:'');$('cuando').replaceChildren(...[INV.fechaLarga(D.fecha),INV.horario(D)].filter(Boolean).flatMap((s,k)=>[k?' ':'',Object.assign(document.createElement('span'),{textContent:(k?'· ':'')+s})]));const [q1,q2]=$('cuando').querySelectorAll('span');if(q2&&q2.offsetTop>q1.offsetTop)q2.textContent=q2.textContent.slice(2);
  pon('fecha',INV.fechaLarga(D.fecha));pon('hora',INV.horario(D));pon('lugar',D.lugar);pon('direccion',D.direccion);pon('mensaje',D.mensaje);
  $('cLugar').hidden=!D.lugar&&!D.direccion;$('cMensaje').hidden=!D.mensaje;$('mapa').textContent='Cómo llegar';$('mapa').href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(D.direccion||D.lugar);
  pon('limite',D.limite?`${T.tipo==='evento'?'Confirmá':'Avisanos'} antes del ${INV.fechaLarga(D.limite).toLowerCase()}`:'');
  ajustar();cuenta();
}
function ajustar(){const n=$('nombre'),caja=n.parentNode.clientWidth,lim=(T.max||78)*(innerHeight<700?.8:1);let s;
  const entrar=()=>{const dos=document.body.classList.contains('dos');s=lim;do{n.style.fontSize=s+'px';s-=2}while((n.scrollWidth>caja+1||(dos&&n.offsetHeight>lim*(T.dosLineas?3.6:2.3)))&&s>20)};
  entrar();if(s<44&&!T.dosLineas&&/ /.test(D.nombre)){document.body.classList.add('dos');entrar()}}
function cuenta(){
  const t=new Date(`${D.fecha}T${D.desde||'00:00'}:00-03:00`)-Date.now(),c=$('cuenta');
  if(t<=0){$('tCuenta').textContent=t>-864e5?'¡Es hoy!':'¡Gracias por acompañarnos!';c.replaceChildren();return}
  const s=Math.floor(t/1e3),v=[[Math.floor(s/86400),'días'],[Math.floor(s/3600)%24,'horas'],[Math.floor(s/60)%60,'min'],[s%60,'seg']];$('tCuenta').textContent='Faltan…';
  if(c.children.length!==4)c.innerHTML='<div><b></b><span></span></div>'.repeat(4);
  v.forEach(([n,l],i)=>{c.children[i].firstChild.textContent=n;c.children[i].lastChild.textContent=l});
}
const mus=$('mus');mus.volume=.6;let quiere=true;
function musica(){$('son').textContent=quiere?'🔊':'🔇';quiere?mus.play().catch(()=>{}):mus.pause()}
$('son').onclick=()=>{quiere=!quiere;musica()};document.addEventListener('visibilitychange',()=>document.hidden?mus.pause():(abierto&&SON&&musica()));
let abierto=false;$('sobre').onclick=()=>{if(abierto)return;abierto=true;$('sobre').classList.add('abre');$('son').hidden=!SON;if(SON)musica();setTimeout(()=>{fiesta(70)},1500);setTimeout(()=>{document.body.classList.remove('cerrado');$('sobre').remove()},2700)};
const texto=si=>{const q=T.tipo==='cumple'?`al cumple de ${D.nombre}`:T.tipo==='evento'?`a «${D.nombre}»`:`al festejo de ${D.nombre}`,e=T.emoji?' '+T.emoji:'';
  return T.tipo==='evento'?(si?`Hola, confirmo mi asistencia ${q}.`:`Hola, gracias por la invitación ${q}. No podré asistir.`):si?`¡Hola! Confirmo que voy ${q}${e}`:`¡Hola! Gracias por la invitación ${q}. Esta vez no puedo ir${e}`};
function responder(si){
  if(si)fiesta(90);const t=INV.telefono(D.tel);
  if(!t){$('avisoTel').hidden=false;$('avisoTel').textContent='En tu invitación, este botón le abre a cada invitado un WhatsApp con la respuesta lista para mandarte.';return}
  window.open(`https://wa.me/${t}?text=${encodeURIComponent(texto(si))}`,'_blank','noopener');
}
$('si').onclick=()=>responder(true);$('no').onclick=()=>responder(false);
$('agendar').onclick=()=>{
  const u=x=>x.toISOString().replace(/[-:]|\.\d+/g,''),a=new Date(`${D.fecha}T${D.desde||'12:00'}:00-03:00`);let b=new Date(`${D.fecha}T${D.hasta||D.desde||'12:00'}:00-03:00`);if(b<a)b=new Date(+b+864e5);if(b<=a)b=new Date(+a+3*36e5);
  const tit=T.tipo==='cumple'?`Cumple de ${D.nombre}`:[D.titulo,D.nombre].filter(Boolean).join(' · '),donde=[D.lugar,D.direccion].filter(Boolean).join(', ');
  if(/iPhone|iPad|Macintosh/.test(navigator.userAgent)){
    const e=s=>s.replace(/([\\,;])/g,'\\$1').replace(/\n/g,' '),x=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//invitacion//ES','BEGIN:VEVENT',`UID:${Date.now()}@invitacion`,`DTSTAMP:${u(new Date())}`,`DTSTART:${u(a)}`,`DTEND:${u(b)}`,`SUMMARY:${e(tit)}`,`LOCATION:${e(donde)}`,'END:VEVENT','END:VCALENDAR'].join('\r\n');
    const l=document.createElement('a');l.href=URL.createObjectURL(new Blob([x],{type:'text/calendar'}));l.download='invitacion.ics';l.click();
  }else window.open(`https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(tit)}&dates=${u(a)}/${u(b)}&location=${encodeURIComponent(donde)}`,'_blank','noopener');
};
// brillitos y pétalos
const cv=$('lluvia'),g=cv.getContext('2d');let W,H,P=[];const quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;
function medir(){const r=Math.min(devicePixelRatio||1,2);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*r;cv.height=H*r;g.setTransform(r,0,0,r,0,0)}
const COL=T.lluvia;
function nace(y,vy,vx=0,x=Math.random()*W,vida=1e9){return{x,y,vx,vy,r:3+Math.random()*4,a:Math.random()*6,va:(Math.random()-.5)*.06,c:COL[Math.random()*COL.length|0],e:Math.random()<.4,vida}}
function fiesta(n){if(quieto||!COL.length)return;for(let i=0;i<n;i++)P.push(nace(H*.55,-5-Math.random()*7,(Math.random()-.5)*9,W/2,170))}
function cuadro(){g.clearRect(0,0,W,H);P=P.filter(p=>{p.x+=p.vx+Math.sin(p.a)*.4;p.y+=p.vy;p.a+=p.va+.01;if(p.vida<1e8){p.vy+=.16;p.vx*=.98;if(--p.vida<0)return false}else if(p.y>H+10){p.y=-10;p.x=Math.random()*W}
  g.save();g.translate(p.x,p.y);g.rotate(p.a);g.globalAlpha=p.vida<30?p.vida/30:.9;g.fillStyle=p.c;g.beginPath();if(p.e){for(let i=0;i<8;i++){const q=i%2?p.r*.38:p.r*1.3,t=i*Math.PI/4;g.lineTo(Math.cos(t)*q,Math.sin(t)*q)}}else g.ellipse(0,0,p.r,p.r*.55,0,0,7);g.fill();g.restore();return true});requestAnimationFrame(cuadro)}
medir();if(!quieto&&COL.length){for(let i=0;i<24;i++)P.push(nace(Math.random()*H,.35+Math.random()*.6));cuadro()}
const io=new IntersectionObserver(l=>l.forEach(e=>e.isIntersecting&&e.target.classList.add('ve')),{threshold:.15});document.querySelectorAll('.card').forEach(c=>io.observe(c));
addEventListener('resize',()=>{medir();ajustar()});addEventListener('hashchange',pintar);pintar();document.fonts.ready.then(ajustar);setInterval(cuenta,1000);
