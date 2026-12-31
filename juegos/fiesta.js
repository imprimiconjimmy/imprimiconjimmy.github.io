/* Motor común: la tele crea la partida y maneja todo; cada celu entra con el QR y responde. Usa bingo/comun.js y qrcode.js.
   Cada juego define window.JUEGO = {clave, opciones, armar(H,jugadores)->pregunta|null, puntos(q,resp), ...} (ver trivia/index.html). */
const G=window.JUEGO,CLAVE='fiesta-'+G.clave,SALA=location.hash.slice(1).toUpperCase().replace(/[^A-Z2-9]/g,'');
const h=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
const espera=ms=>new Promise(r=>setTimeout(r,ms));
const revolver=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
let ac;const bip=(f,d)=>{try{ac=ac||new AudioContext();const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.setValueAtTime(.2,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+d)}catch(e){}};
async function despierta(){try{await navigator.wakeLock.request('screen')}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)despierta()});

/* Hora del servidor, para que la pregunta aparezca a la vez en la tele y en todos los celus */
let desfase=0,mejorViaje=1e9;const ahora=()=>Date.now()+desfase;
async function pedir(d){const a=Date.now(),r=await servidor(d),b=Date.now();if(r.t&&b-a<mejorViaje){mejorViaje=b-a;desfase=r.t-(a+b)/2}return r}

const SECC=['armar','sala','juego','fin','unirse','cel'];
$('app').innerHTML=`
<section id="armar" hidden><ol class="tip" id="pasos"></ol><div id="ops"></div>
<h2>Tu número de compra</h2><input class="nom" id="codigo" inputmode="numeric" maxlength="24" autocomplete="off" placeholder="Número de compra" aria-label="Número de compra">
<div class="fila"><button class="am big" id="crear">Crear la partida</button></div><p class="err" id="errA" role="alert"></p></section>
<section id="sala" hidden><div id="avisoS"></div><div class="sala"><div class="caja"><b style="font-size:24px">Escaneá con la cámara para sumarte</b><div class="qr" id="qr"></div><div>Código de la partida</div><div class="cod" id="cod"></div><button class="tu" id="mandar">Mandar el link</button></div>
<div class="caja"><b style="font-size:24px">Jugadores</b><p id="cuantos" style="margin-top:6px"></p><ul class="lista" id="jugs"></ul><div class="fila" id="sinBox" hidden><input class="nom" id="sinCelu" placeholder="Alguien sin celu" maxlength="18" style="width:220px;font-size:18px;padding:10px"><button id="sumarSin">+ Sumar</button></div>
<div class="fila" style="margin-top:20px"><button class="am big" id="empezar" disabled>¡Empezar!</button></div></div></div><div class="fila"><button class="li" id="volver">Cambiar las opciones</button></div></section>
<section id="juego" hidden><div id="tele"></div><div class="fila"><button class="am big" id="sig">Siguiente ➜</button><button class="li" id="ya">Mostrar el resultado ya</button><button class="li" id="verQR">Ver el QR</button><button class="li" id="grande">Pantalla completa</button><button class="li" id="cortar">Terminar el juego</button></div></section>
<section id="fin" hidden><div class="podio" id="podio"></div><div id="premios"></div><div class="tablero" id="tabFin"></div><div class="fila"><button class="am big" id="otra">Jugar otra vez</button><button class="li" id="nueva">Partida nueva</button></div></section>
<section id="unirse" hidden><div class="caja" style="max-width:480px;margin:18px auto 0"><b style="font-size:24px">¡Sumate a la partida!</b><p id="avisoU" style="margin:10px 0"></p><input class="nom" id="nombre" placeholder="Tu nombre" aria-label="Tu nombre" maxlength="18" autocomplete="off"><div class="fila"><button class="am big" id="entrar">Entrar</button></div><p class="err" id="errJ" role="alert"></p></div></section>
<section id="cel" hidden><div class="arriba" style="margin-top:12px"><b id="yoN"></b><b id="yoP"></b></div><div id="celu"></div></section>`;
const mostrar=s=>{document.body.classList.toggle('jugando',s==='juego');SECC.forEach(x=>$(x).hidden=x!==s);scrollTo(0,0)};
const puntosTxt=n=>n===1?'1 punto':n+' puntos';
function tablero(el,jug,pts,suma,yo){const o=[...jug].filter(j=>!j.local).sort((a,b)=>(pts[b.id]||0)-(pts[a.id]||0));
 el.replaceChildren(...o.map(j=>{const d=h('div','eq c'+(jug.indexOf(j)%6)+(j.id===yo?' yo':''));d.append(h('b','',j.n),h('span','',pts[j.id]||0),h('small','',suma&&suma[j.id]?'+'+suma[j.id]:''));return d}))}
function dibOpciones(q,rev){const w=h('div','ops'+(q.pasos?' seis':q.ops.length>4?' muchas':''));q.ops.forEach((t,i)=>{const o=h('div','o c'+i%6,t);if(rev){o.classList.add(rev.ok.includes(i)?'ok':'apagada');if(rev.conteo[i])o.append(h('em','',rev.conteo[i]))}w.append(o)});return w}
const confeti=()=>{festejo();festejo()};

/* ================= LA TELE ================= */
let H=Object.assign({op:{}},guardado(CLAVE));const guardarH=()=>guardar(CLAVE,H);
const adulto=()=>!!(G.adulto&&G.adulto(H.op));
function armar(){G.opciones.forEach(o=>{if(H.op[o.id]===undefined)H.op[o.id]=o.def});
 $('pasos').replaceChildren(...G.pasos.map(p=>h('li','',p)));
 $('ops').replaceChildren(...G.opciones.flatMap(o=>{const c=h('div','op');c.append(...o.items.map(([v,t,s,mas18])=>{const sel=o.multi?H.op[o.id].includes(v):H.op[o.id]===v,b=h('button','',t);b.type='button';if(s)b.append(h('small','',s));b.setAttribute('aria-pressed',sel);
  b.onclick=()=>{if(mas18&&!sel){avisoAdulto(()=>elegir(o,v));return}elegir(o,v)};return b}));return[h('h2','',o.t),c]}));
 $('codigo').value=$('codigo').value||guardado('fiesta-codigo')||guardado('adivina-codigo')||'';guardarH()}
function elegir(o,v){if(o.multi){const a=H.op[o.id];H.op[o.id]=a.includes(v)?a.filter(x=>x!==v):[...a,v]}else H.op[o.id]=v;armar()}
function cartel(...hijos){const f=h('div','fondo'),c=h('div','caja');c.append(...hijos);f.append(c);document.body.append(f);return()=>f.remove()}
function avisoAdulto(si){const a=h('button','am','Somos todos mayores de 18'),b=h('button','','Volver'),cerrar=cartel(h('div','ico','🔞'),h('b','','Solo para adultos'),h('p','','Estas preguntas son pícaras y de doble sentido. Elegilas solo si todas las personas que juegan tienen 18 años o más.'),a,b);a.onclick=()=>{cerrar();si()};b.onclick=()=>cerrar()}
$('crear').onclick=async()=>{const cod=$('codigo').value.replace(/\D/g,''),falta=G.opciones.find(o=>o.multi&&!H.op[o.id].length);
 if(falta){$('errA').textContent='Elegí al menos una opción en «'+falta.t+'».';return}
 if(cod.length<6){$('errA').textContent='Escribí tu número de compra completo, sin letras.';$('codigo').focus();return}
 $('crear').disabled=true;$('errA').textContent='Creando…';const r=await pedir({accion:'fie_crear',juego:G.clave,codigo:cod,est:JSON.stringify({fase:'sala',jug:[],pts:{},adulto:adulto()})});$('crear').disabled=false;
 if(!r.ok){$('errA').textContent=r.error||'No pudimos crear la partida.';return}
 guardar('fiesta-codigo',cod);$('errA').textContent='';H.sala=r.sala;H.jug=[];H.usadas=H.usadas||[];delete H.J;quitados.length=0;guardarH();irSala()};
const link=()=>location.href.split('#')[0]+'#'+H.sala;
function dibQR(el){const q=qrcode(0,'M');q.addData(link());q.make();el.innerHTML=q.createSvgTag({cellSize:4,margin:2,scalable:true})}
function irSala(){mostrar('sala');$('cod').textContent=H.sala;dibQR($('qr'));$('sinBox').hidden=!G.sinCelu;$('avisoS').innerHTML=adulto()?'<p style="margin-top:14px"><span class="adulto">🔞 Partida solo para mayores de 18</span></p>':'';pintarSala();sucio=true;latir()}
$('mandar').onclick=async()=>{try{if(navigator.share)await navigator.share({text:'¡Sumate a '+G.titulo+'! '+link()});else{await navigator.clipboard.writeText(link());$('mandar').textContent='¡Link copiado!'}}catch(e){}};
const quitados=[];
const conCelu=()=>(H.jug||[]).filter(j=>!j.local);
function pintarSala(){const L=H.jug;$('cuantos').textContent=L.length?L.length+(L.length===1?' jugador':' jugadores'):'Todavía no se sumó nadie';
 $('jugs').replaceChildren(...L.map(j=>{const li=h('li','',j.n),x=h('button','','✕');x.setAttribute('aria-label','Sacar a '+j.n);x.onclick=()=>{H.jug=H.jug.filter(y=>y.id!==j.id);if(!j.local)quitados.push(j.id);guardarH();pintarSala();sucio=true;latir()};li.append(x);return li}));
 $('empezar').disabled=conCelu().length<(G.minimo||1)||L.length<(G.minimo||1)}
$('sumarSin').onclick=()=>{const n=$('sinCelu').value.trim();if(!n)return;H.jug.push({id:'local'+Date.now(),n,local:1});$('sinCelu').value='';guardarH();pintarSala();sucio=true;latir()};
$('volver').onclick=()=>{clearTimeout(reloj);H.sala=null;guardarH();mostrar('armar');armar()};

function publico(){const J=H.J,e={fase:J?J.fase:'sala',jug:H.jug.map(({id,n,local})=>local?{id,n,local}:{id,n}),pts:J?J.pts:{},adulto:adulto()};if(!J)return e;
 if(J.q&&J.fase!=='fin'){const{id,n,total,cat,txt,ops,dur,abre,pasos,cada}=J.q;e.q={id,n,total,cat,txt,ops,dur,abre,pasos,cada}}
 if(J.fase==='rev')e.rev=J.rev;if(J.fase==='fin')e.premios=J.premios;return e}
/* Un solo pedido a la vez: manda el estado si cambió y trae jugadores y respuestas */
let sucio=false,enVuelo=false,reloj=null;
async function latir(){clearTimeout(reloj);if(enVuelo||!H.sala)return;enVuelo=true;const mando=sucio,J=H.J,sala=H.sala;sucio=false;
 const d={accion:'fie_poner',sala};if(mando)d.est=JSON.stringify(publico());if(J&&J.fase!=='fin')d.ver=true;if(quitados.length)d.quitar=[...quitados];
 const r=await pedir(d);enVuelo=false;if(sala!==H.sala)return;
 if(!r.ok){if(mando)sucio=true;if(r.fin){alert_('La partida venció o se abrió otra con el mismo número de compra.');return}}
 else{juntar(r.jug);if(H.J&&H.J===J&&r.resps)leerResps(r.resps)}
 reloj=setTimeout(latir,sucio?(r.ok?0:1500):H.J&&H.J.fase==='preg'?700:H.J&&H.J.fase==='fin'?6000:1300)}
function alert_(t){const b=h('button','am','Crear otra partida'),c=cartel(h('p','',t),b);b.onclick=()=>{c();$('nueva').onclick()}}
function juntar(l){let cambio=false;(l||[]).forEach(j=>{if(quitados.includes(j.id))return;const y=H.jug.find(x=>x.id===j.id);if(!y){H.jug.push({id:j.id,n:j.n});cambio=true}else if(y.n!==j.n){y.n=j.n;cambio=true}});
 if(cambio){guardarH();sucio=true;if(!H.J)pintarSala();bip(700,.08)}}
function leerResps(rs){const J=H.J;let nuevo=false;Object.entries(rs).forEach(([id,t])=>{let x;try{x=JSON.parse(t)}catch(e){return}if(!x||x.q!==J.q.id)return;
  if(J.fase==='preg'&&!J.resp[id]&&Number.isInteger(x.o)&&x.o>=0&&x.o<J.q.ops.length){J.resp[id]={o:x.o,ms:Math.max(0,Math.min(J.q.dur*1000,Number(x.ms)||0))};nuevo=true}
  if(J.fase==='rev'&&x.sig===1)seguir=J.q.id});
 if(nuevo){guardarH();pintarQuien();bip(520,.06);if(conCelu().every(j=>J.resp[j.id]))revelar()}
 if(seguir!==null&&J.fase==='rev'&&seguir===J.q.id){seguir=null;proxima()}}
let seguir=null;
$('empezar').onclick=()=>{despierta();bip(600,.1);H.J={fase:'preg',pts:{},hechas:0,hist:[],memo:{}};proxima(true)};
async function proxima(primera){const J=H.J;if(!primera&&J.fase!=='rev')return;const total=H.op.cuantas;if(J.hechas>=total)return terminar();
 const q=G.armar(H,H.jug,J);if(!q)return terminar();J.hechas++;J.fase='preg';J.resp={};J.rev=null;J.q={...q,id:Date.now(),n:J.hechas,total,abre:ahora()+(primera?6500:4800)};
 if(q.foto){J.q.img=null;const id=J.q.id;q.foto().then(u=>{if(u&&H.J&&H.J.q&&H.J.q.id===id){H.J.q.img=u;ponerFoto()}})}
 guardarH();mostrar('juego');pintar();sucio=true;latir()}
function terminar(){const J=H.J;J.fase='fin';J.premios=G.premios?G.premios(J,H.jug):[];guardarH();pintarFin();sucio=true;latir()}
let anim=0;
function pintar(){const J=H.J,q=J.q,t=$('tele');clearInterval(anim);$('sig').hidden=J.fase!=='rev';$('ya').hidden=J.fase!=='preg';
 const arr=h('div','arriba');arr.append(h('b','',q.cat),h('b','',q.n+' de '+q.total));
 if(J.fase==='preg'){let visto=false,ult=null;const ver=()=>{const r=q.abre-ahora();
   if(r>0){const s=Math.min(5,Math.ceil(r/1000));if(s!==ult){ult=s;t.replaceChildren(arr,h('p','txt','¡Atentos a los celus!'),h('div','cuenta sale',s));bip(440,.08)}return}
   if(!visto){visto=true;t.replaceChildren(arr,...cuerpo(q,null));const b=h('div','barra');b.append(h('i'));t.append(b,Object.assign(h('ul','lista'),{id:'quien'}));pintarQuien();ponerFoto();bip(880,.25)}
   const queda=Math.max(0,1+r/(q.dur*1000)),i=t.querySelector('.barra i');i.style.width=queda*100+'%';i.classList.toggle('poco',queda<.25);pistas(t,q,-r);
   if(-r>q.dur*1000+3500){clearInterval(anim);revelar()}};
  ver();anim=setInterval(ver,150);return}
 const R=J.rev,tb=h('div','tablero');tablero(tb,H.jug,J.pts,R.suma);t.replaceChildren(arr,...cuerpo(q,R));if(q.dato)t.append(h('p','premio',q.dato));if(R.nota)t.append(h('p','premio',R.nota));t.append(tb);pistas(t,q,1e9);ponerFoto();$('sig').textContent=q.n>=q.total?'🏆 Ver quién ganó':'Siguiente ➜'}
function cuerpo(q,rev){const w=[];if(q.pasos){const f=h('div','fam'),l=h('ol','pistas');f.append(Object.assign(h('div'),{id:'fotoBox'}),l);w.push(h('p','txt',rev?q.ops[rev.ok[0]]:q.txt),f)}else w.push(h('p','txt sale',q.txt));w.push(dibOpciones(q,rev));return w}
function pistas(raiz,q,ms){if(!q.pasos)return;const l=raiz.querySelector('.pistas'),n=Math.min(q.pasos.length,1+Math.floor(ms/1000/q.cada));while(l.children.length<n){l.append(h('li','sale',(l.children.length+1)+'. '+q.pasos[l.children.length]));if(ms<1e8&&l.children.length>1&&raiz===$('tele'))bip(620,.1)}
 const im=raiz.querySelector('.foto img');if(im)im.style.filter=ms>1e8?'none':`blur(${Math.max(9,34-n*5)}px)`}
function ponerFoto(){const J=H.J,b=$('fotoBox');if(!b||!J.q.img||b.firstChild)return;const f=h('div','foto'),i=h('img');i.alt='';i.style.filter=J.fase==='rev'?'none':'blur(34px)';i.onload=()=>b.parentElement.classList.add('cf');i.onerror=()=>f.remove();i.src=J.q.img;f.append(i);b.append(f)}
function pintarQuien(){const u=$('quien');if(!u)return;const J=H.J;u.replaceChildren(...conCelu().map(j=>h('li',J.resp[j.id]?'si':'',(J.resp[j.id]?'✓ ':'')+j.n)))}
function revelar(){const J=H.J;if(J.fase!=='preg')return;const q=J.q,conteo=q.ops.map(()=>0);Object.values(J.resp).forEach(x=>conteo[x.o]++);const r=G.puntos(q,J.resp,conteo,H.jug);
 Object.entries(r.suma).forEach(([id,p])=>J.pts[id]=(J.pts[id]||0)+p);J.rev={ok:r.ok,conteo,suma:r.suma,nota:r.nota||''};J.hist.push({n:q.txt,ok:r.ok.map(i=>q.ids?q.ids[i]:i),resp:J.resp,ids:q.ids,conteo});J.fase='rev';guardarH();pintar();bip(660,.15);setTimeout(()=>bip(990,.25),130);if(Object.keys(r.suma).length)festejo();sucio=true;latir()}
$('sig').onclick=()=>proxima();$('ya').onclick=()=>{const J=H.J;if(J.fase==='preg'&&ahora()>J.q.abre)revelar()};
$('cortar').onclick=()=>{const a=h('button','am','Sí, terminar'),b=h('button','','Seguir jugando'),c=cartel(h('p','','¿Terminamos y vemos quién ganó?'),a,b);a.onclick=()=>{c();terminar()};b.onclick=()=>c()};
$('verQR').onclick=()=>{const q=h('div','qr'),b=h('button','am','Cerrar'),c=cartel(h('b','','Escaneá para sumarte'),q,h('div','cod',H.sala),b);dibQR(q);b.onclick=()=>c()};
$('grande').onclick=()=>{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen()};
function ganadores(jug,pts){const L=jug.filter(j=>!j.local),m=Math.max(0,...L.map(j=>pts[j.id]||0));return m?L.filter(j=>(pts[j.id]||0)===m):[]}
const textoGana=g=>!g.length?'¡Empate en cero!':g.length>1?'¡Empate! '+g.map(j=>j.n).join(' y '):'¡Ganó '+g[0].n+'!';
function dibPremios(l){return(l||[]).map(p=>h('p','caja premio',p))}
function pintarFin(){clearInterval(anim);const J=H.J;$('podio').textContent=textoGana(ganadores(H.jug,J.pts));$('premios').replaceChildren(...dibPremios(J.premios));tablero($('tabFin'),H.jug,J.pts);mostrar('fin');confeti()}
$('otra').onclick=()=>$('empezar').onclick();
$('nueva').onclick=()=>{clearTimeout(reloj);delete H.J;H.sala=null;H.jug=[];guardarH();mostrar('armar');armar()};
/* Preguntas sin repetir entre partidas, hasta que se gastan todas */
function sinRepetir(H,lista,clave){H.usadas=H.usadas||[];let l=lista.filter(x=>!H.usadas.includes(clave(x)));if(!l.length){const k=lista.map(clave);H.usadas=H.usadas.filter(u=>!k.includes(u));l=lista}if(!l.length)return null;const x=l[Math.floor(Math.random()*l.length)];H.usadas.push(clave(x));return x}

/* ================= EL CELU ================= */
const yo=disp();let ultimo='',E=null,mia={q:0,o:null},relojC=null,animC=0,vistoEn=0;
async function celular(){mostrar('unirse');$('nombre').value=guardado('fiesta-nombre')||guardado('adivina-nombre')||'';$('avisoU').textContent='Buscando la partida…';$('entrar').disabled=true;
 let r;for(let i=0;i<4;i++){r=await pedir({accion:'fie_ver',sala:SALA});if(!r.red)break;await espera(1500)}
 if(!r.ok||r.juego!==G.clave){$('avisoU').textContent='';$('errJ').textContent=r.ok?'Este código es de otro juego.':r.error||'No encontramos la partida.';return}
 $('entrar').disabled=false;const e=JSON.parse(r.est);if(e.adulto){$('avisoU').innerHTML='<span class="adulto">🔞 Partida solo para mayores de 18</span>';$('entrar').textContent='Tengo 18 o más, entrar'}else $('avisoU').textContent='Código '+SALA;
 mia=guardado('fiesta-mia')||mia;if(r.jug.some(j=>j.id===yo)){mostrar('cel');mirar()}}
$('nombre').onkeydown=e=>{if(e.key==='Enter')$('entrar').click()};
$('entrar').onclick=async()=>{const n=$('nombre').value.trim();if(!n){$('errJ').textContent='Escribí tu nombre';return}despierta();bip(600,.05);$('entrar').disabled=true;$('errJ').textContent='Entrando…';
 const r=await pedir({accion:'fie_unirse',sala:SALA,nombre:n});$('entrar').disabled=false;if(!r.ok){$('errJ').textContent=r.error||'No pudimos entrar.';return}guardar('fiesta-nombre',n);$('errJ').textContent='';mostrar('cel');ultimo='';pintarEspera();mirar()};
const pintarEspera=()=>{$('yoN').textContent=guardado('fiesta-nombre')||'';$('celu').replaceChildren(h('div','ico','⏳'),h('p','txt','¡Ya estás! Mirá la tele, enseguida empieza.'))};
async function mirar(){clearTimeout(relojC);if(!document.hidden){const r=await pedir({accion:'fie_ver',sala:SALA});
  if(r.ok){if(!r.jug.some(j=>j.id===yo)){clearInterval(animC);mostrar('unirse');$('errJ').textContent='Volvé a entrar para seguir jugando.';return}if(r.est!==ultimo){ultimo=r.est;E=JSON.parse(r.est);pintarCel()}}
  else if(r.fin){clearInterval(animC);$('celu').replaceChildren(h('div','ico','👋'),h('p','txt',r.error));return}}
 clearTimeout(relojC);relojC=setTimeout(mirar,E&&E.fase==='preg'&&mia.q!==E.q.id?3000:E&&E.fase==='fin'?5000:1300)}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&SALA&&!$('cel').hidden)mirar()});
async function mandar(o){const t=JSON.stringify(o);for(let i=0;i<5;i++){const r=await pedir({accion:'fie_resp',sala:SALA,r:t});if(r.ok)return true;await espera(800)}return false}
function pintarCel(){clearInterval(animC);const c=$('celu'),p=E.pts||{},j=E.jug.find(x=>x.id===yo);$('yoN').textContent=j?j.n:guardado('fiesta-nombre')||'';$('yoP').textContent=E.fase==='sala'?'':puntosTxt(p[yo]||0);
 if(E.fase==='sala')return pintarEspera();
 const tb=h('div','tablero');
 if(E.fase==='fin'){tablero(tb,E.jug,p,null,yo);const g=ganadores(E.jug,p),gane=g.some(x=>x.id===yo);c.replaceChildren(h('div','ico','🏆'),h('p','txt',gane&&g.length===1?'¡Ganaste!':textoGana(g)),...dibPremios(E.premios),tb);if(gane)festejo();return}
 const q=E.q;
 if(E.fase==='rev'){const R=E.rev;tablero(tb,E.jug,p,R.suma,yo);const voto=mia.q===q.id?mia.o:null,bien=voto!==null&&R.ok.includes(voto);
  const s=h('button','am big',q.n>=q.total?'🏆 Ver quién ganó':'Siguiente ➜');s.onclick=async()=>{s.disabled=true;s.textContent='¡Ahí va!';if(!await mandar({q:q.id,sig:1})){s.disabled=false;s.textContent='Probar de nuevo'}};
  const f=h('div','fila');f.append(s);c.replaceChildren(h('div','ico',G.icono?G.icono(q,R,voto):voto===null?'😴':bien?'🎉':'🙈'),h('p','txt',G.veredicto(q,R,voto,R.suma[yo]||0)),f,tb);if(R.suma[yo])festejo();return}
 let visto=false,ult=null;
 const ver=()=>{const r=q.abre-ahora();if(r>0){const s=Math.min(5,Math.ceil(r/1000));if(s!==ult){ult=s;c.replaceChildren(h('p','txt',q.cat),h('div','cuenta',s))}return}
  if(mia.q===q.id&&mia.o!==null){clearInterval(animC);c.replaceChildren(h('div','ico',mia.falla?'📡':'✅'),h('p','txt',mia.falla?'No pudimos mandar tu respuesta. Fijate la conexión.':'Elegiste «'+q.ops[mia.o]+'»'),h('p','','Esperando a los demás…'));return}
  if(-r>q.dur*1000){clearInterval(animC);c.replaceChildren(h('div','ico','⏰'),h('p','txt','¡Se acabó el tiempo!'));return}
  if(!visto){visto=true;vistoEn=Math.max(ahora(),q.abre);if(-r<1500)vistoEn=q.abre;try{navigator.vibrate&&navigator.vibrate(80)}catch(e){}
   const w=h('div','ops'+(q.pasos?' seis':q.ops.length>6?' muchas':''));q.ops.forEach((t,i)=>{const b=h('button','o c'+i%6,t);b.onclick=async()=>{if(mia.q===q.id)return;mia={q:q.id,o:i};guardar('fiesta-mia',mia);ver();if(!await mandar({q:q.id,o:i,ms:Math.round(ahora()-vistoEn)})){if(E.fase==='preg'&&E.q.id===q.id){mia.falla=1;pintarCel()}}};w.append(b)});
   const b=h('div','barra');b.append(h('i'));c.replaceChildren(h('p','txt',q.txt),b);c.append(w);if(q.pasos)c.append(h('ol','pistas'))}
  const x=Math.max(0,1+r/(q.dur*1000)),i=c.querySelector('.barra i');i.style.width=x*100+'%';i.classList.toggle('poco',x<.25);pistas(c,q,-r)};
 animC=setInterval(ver,120);ver()}

/* Con #CÓDIGO es el celu de un jugador; sin código, la tele */
onhashchange=()=>location.reload();
if(SALA.length===5)celular();
else{armar();if(H.sala&&H.J){if(H.J.fase==='fin')pintarFin();else{if(H.J.fase==='preg'&&ahora()>H.J.q.abre+H.J.q.dur*1000){H.J.q.abre=ahora()+4500;H.J.resp={}}mostrar('juego');pintar()}sucio=true;latir()}else if(H.sala)irSala();else mostrar('armar')}
