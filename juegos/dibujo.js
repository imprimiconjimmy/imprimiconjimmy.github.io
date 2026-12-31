/* Lo que comparten los juegos de dibujo: la hoja, la sala con QR y la conexión tele ↔ celulares. */
const COLORES = ['#1b0b3a', '#e5304f', '#ff8a1f', '#ffd21f', '#27b34b', '#2b7fff', '#8a3ffc', '#ff7ac0', '#8a5a33', '#f3c7a0', '#ffffff'], GROSOR = [7, 18, 46];
const LADO = 1000, TOPE = 60000; // un dibujo es un texto: trazos separados por |, cada uno = color + grosor + puntos de 4 letras

const b36 = n => Math.max(0, Math.min(LADO, Math.round(n))).toString(36).padStart(2, '0');
const puntos = d => d.split('|').reduce((a, t) => a + (t.length - 2 > 0 ? (t.length - 2) / 4 | 0 : 0), 0);
function pintar(cv, d, tope) { // tope: cuántos puntos mostrar (para ir dibujándolo de a poco)
  const x = cv.getContext('2d'), e = cv.width / LADO; let q = tope === undefined ? Infinity : tope;
  x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height); x.lineCap = x.lineJoin = 'round';
  for (const t of d ? d.split('|') : []) {
    const p = []; for (let i = 2; i + 4 <= t.length && q > 0; i += 4, q--) p.push([parseInt(t.substr(i, 2), 36) * e, parseInt(t.substr(i + 2, 2), 36) * e]);
    if (!p.length) continue;
    x.strokeStyle = COLORES[parseInt(t[0], 36)] || COLORES[0]; x.lineWidth = (GROSOR[+t[1]] || 7) * e;
    x.beginPath(); x.moveTo(p[0][0], p[0][1]);
    if (p.length === 1) x.lineTo(p[0][0] + .1, p[0][1]);
    for (let i = 1; i < p.length; i++) { const a = p[i], b = p[i + 1]; if (b) x.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); else x.lineTo(a[0], a[1]); }
    x.stroke();
    if (q <= 0) break;
  }
}
/* Muestra un dibujo que va llegando de a pedazos, como si se dibujara ahí mismo. */
function enVivo(cv, ms) {
  let d = '', n = 0, tot = 0, paso = 1, anda = false, ult = 0; // paso: puntos por milisegundo
  const cuadro = t => { n = Math.min(tot, n + paso * Math.min(400, Math.max(1, t - (ult || t - 16)))); ult = t; pintar(cv, d, n); if (n < tot) requestAnimationFrame(cuadro); else { anda = false; ult = 0; } };
  pintar(cv, '');
  return { poner(nuevo) {
    if (nuevo === d) return;
    let i = 0; while (i < d.length && d[i] === nuevo[i]) i++;
    if (i < d.length) n = Math.min(n, puntos(d.slice(0, i)));
    d = nuevo; tot = puntos(d); n = Math.min(n, tot); paso = Math.max(.025, (tot - n) / ms);
    if (!anda) { anda = true; requestAnimationFrame(cuadro); }
  } };
}
/* Hoja para dibujar con el dedo. */
function tablero(dentro, alCambiar) {
  const cv = document.createElement('canvas'), ut = document.createElement('div'); cv.className = 'hoja'; cv.width = cv.height = 800; ut.className = 'util';
  let tr = [], act = null, col = 0, gr = 0, ult = null, cerrado = false;
  const texto = () => tr.concat(act ? [act] : []).join('|');
  const ver = () => pintar(cv, texto());
  const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * LADO, (e.clientY - r.top) / r.height * LADO]; };
  const sumar = e => { const p = pos(e); if (ult && Math.hypot(p[0] - ult[0], p[1] - ult[1]) < 7) return; ult = p; if (texto().length < TOPE) act += b36(p[0]) + b36(p[1]); };
  let dedo = null;
  cv.onpointerdown = e => { if (cerrado || dedo !== null) return; e.preventDefault(); dedo = e.pointerId; try { cv.setPointerCapture(dedo); } catch (x) { /* sigue igual */ } act = col.toString(36) + gr; ult = null; sumar(e); ver(); alCambiar(); };
  cv.onpointermove = e => { if (e.pointerId !== dedo || act === null) return; (e.getCoalescedEvents ? e.getCoalescedEvents() : [e]).concat(e).forEach(sumar); ver(); alCambiar(); };
  const soltar = e => { if (e.pointerId !== dedo) return; dedo = null; if (act && act.length > 2) tr.push(act); act = null; ver(); alCambiar(); };
  cv.onpointerup = cv.onpointercancel = soltar;
  const bot = (h, n, f) => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = h; b.setAttribute('aria-label', n); b.onclick = f; ut.append(b); return b; };
  const NOM = ['Negro', 'Rojo', 'Naranja', 'Amarillo', 'Verde', 'Azul', 'Violeta', 'Rosa', 'Marrón', 'Piel', 'Goma'];
  const cs = COLORES.map((c, i) => { const b = bot(i === 10 ? '🧽' : '', NOM[i], () => { col = i; marcar(); }); b.style.background = c; return b; });
  const gs = [8, 15, 25].map((t, i) => bot(`<i style="width:${t}px;height:${t}px"></i>`, ['Fino', 'Medio', 'Grueso'][i], () => { gr = i; marcar(); }));
  bot('↩️', 'Deshacer', () => { tr.pop(); ver(); alCambiar(); });
  bot('🗑️', 'Borrar todo', () => { tr = []; ver(); alCambiar(); });
  const marcar = () => { cs.forEach((b, i) => b.setAttribute('aria-pressed', i === col)); gs.forEach((b, i) => b.setAttribute('aria-pressed', i === gr)); };
  marcar(); ver(); dentro.append(cv, ut);
  return { texto, cerrar() { cerrado = true; ut.hidden = true; }, cargar(d) { tr = d ? d.split('|') : []; ver(); } };
}

/* ---------- Ayudas ---------- */
const ESPERA = ms => new Promise(r => setTimeout(r, ms));
function el(t, c, x) { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; }
function boton(x, c, f) { const b = el('button', c, x); b.type = 'button'; b.onclick = f; return b; }
let ac; const bip = (f, d) => { try { ac = ac || new AudioContext(); const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; g.gain.setValueAtTime(.2, ac.currentTime); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + d); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + d); } catch (e) { /* sin sonido */ } };
if (navigator.wakeLock) { const w = () => document.hidden || navigator.wakeLock.request('screen').catch(() => {}); w(); document.addEventListener('visibilitychange', w); document.addEventListener('pointerup', w, { once: true }); }
let corre = 0; const ahora = () => Date.now() + corre; // hora del servidor, igual para todos
function puntaje(J, yo, turno) {
  const t = el('div', 'tablero');
  J.jug.slice().sort((a, b) => (J.pts[b.id] || 0) - (J.pts[a.id] || 0)).forEach(j => { const d = el('div', 'eq c' + J.jug.indexOf(j) % 6 + (j.id === yo ? ' yo' : '') + (j.id === turno ? ' ahora' : '')); d.append(el('b', '', j.n), el('span', '', J.pts[j.id] || 0)); d.dataset.id = j.id; t.append(d); });
  return t;
}
const nombre = (J, id) => (J.jug.find(j => j.id === id) || {}).n || '?';
function ganadores(J) { const m = Math.max.apply(null, J.jug.map(j => J.pts[j.id] || 0)), g = J.jug.filter(j => (J.pts[j.id] || 0) === m).map(j => j.n); return !m ? '¡Empate en cero!' : g.length > 1 ? '¡Empate! ' + g.join(' y ') : '¡Ganó ' + g[0] + '!'; }
function relojear(e, fin, alFinal) { // un solo reloj por elemento; se corta solo si el elemento ya no está
  let ult = null; const f = () => { if (!e.isConnected) return clearInterval(t); const q = Math.max(0, Math.ceil((fin() - ahora()) / 1000)); if (q === ult) return; ult = q; e.textContent = q; e.classList.toggle('poco', q <= 10); if (alFinal && q <= 5 && q > 0) bip(660, .1); if (!q && alFinal) alFinal(); };
  const t = setInterval(f, 200); setTimeout(f, 0);
}

/* ---------- Pantalla principal ---------- */
/* G: { juego, titulo, pasos, ajustes:[{k,t,ops,multi}], min, max, publico(J), secretos(J), empezar(H), pintar(zona,H), llego(id,msg,t), entro(j) } */
function pantallaPrincipal(G) {
  const m = document.querySelector('main'), CL = 'dibujo-' + G.juego, H = Object.assign({ ops: {} }, guardado(CL));
  G.ajustes.forEach(a => { if (H.ops[a.k] === undefined) H.ops[a.k] = a.def; });
  const grabar = () => guardar(CL, H); let zona, jug = H.jug || [], vistos = {}, vuelta = 0;
  const limpio = conTitulo => { m.replaceChildren(); if (conTitulo) m.append(el('h1', '', G.titulo)); zona = el('section'); m.append(zona); scrollTo(0, 0); };

  function armar(aviso) {
    vuelta++; delete H.sala; delete H.J; H.jug = jug = []; grabar(); limpio(true);
    const ol = el('ol', 'pasos'); G.pasos.forEach(p => ol.append(el('li', '', p))); zona.append(ol);
    G.ajustes.forEach((a, n) => {
      zona.append(el('h2', '', (n + 1) + '. ' + a.t)); const o = el('div', 'op'); zona.append(o);
      const poner = () => o.replaceChildren(...a.ops.map(([v, t, s]) => { const b = boton(t, '', () => { if (a.multi) { const l = H.ops[a.k], q = l.includes(v) ? l.filter(x => x !== v) : l.concat(v); if (q.length) H.ops[a.k] = q; } else H.ops[a.k] = v; grabar(); poner(); }); if (s) b.append(el('small', '', s)); b.setAttribute('aria-pressed', a.multi ? H.ops[a.k].includes(v) : H.ops[a.k] === v); return b; })); poner();
    });
    zona.append(el('h2', '', (G.ajustes.length + 1) + '. Tu número de compra')); const c = el('input', 'nom'); c.inputMode = 'numeric'; c.maxLength = 24; c.placeholder = 'Número de compra'; c.setAttribute('aria-label', 'Número de compra'); c.autocomplete = 'off'; c.id = 'codigo';
    c.value = guardado('dibujo-codigo') || guardado('adivina-codigo') || ''; const er = el('p', 'err', aviso || ''), f = el('div', 'fila');
    const b = boton('Crear la partida', 'am big', async () => {
      const cod = c.value.replace(/\D/g, ''); if (cod.length < 6) { er.textContent = 'Escribí tu número de compra completo, sin letras.'; return; }
      b.disabled = true; er.textContent = 'Creando…'; bip(500, .05);
      const r = await servidor({ accion: 'dib_crear', juego: G.juego, codigo: cod }); b.disabled = false;
      if (!r.ok) { er.textContent = r.error || 'No pudimos crear la partida.'; return; }
      guardar('dibujo-codigo', cod); H.sala = r.sala; H.jug = jug = []; vistos = {}; corre = r.ahora - Date.now(); grabar(); esperar(); oir();
    }); f.append(b); zona.append(c, er, f);
  }
  const link = () => location.href.split('#')[0] + '#' + H.sala;
  function esperar() {
    limpio(true); const s = el('div', 'sala'), a = el('div', 'caja'), d = el('div', 'caja'), q = qrcode(0, 'M'), qr = el('div', 'qr'); q.addData(link()); q.make(); qr.innerHTML = q.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
    const mb = boton('Mandar el link', 'tu', async () => { const t = '¡Sumate a ' + G.titulo + '! ' + link(); try { if (navigator.share) await navigator.share({ text: t }); else { await navigator.clipboard.writeText(link()); mb.textContent = '¡Link copiado!'; } } catch (e) { /* canceló */ } });
    a.append(el('b', '', 'Escaneá con la cámara para sumarte'), qr, el('div', 'cod', H.sala), mb); a.firstChild.style.fontSize = '24px';
    d.id = 'quienes'; s.append(a, d); zona.append(s); pintarSala(); subir();
  }
  function pintarSala() {
    const d = $('quienes'); if (!d) return; const l = el('ul', 'lista'), f = el('div', 'fila'), n = jug.length;
    jug.forEach(j => { const li = el('li', '', j.n); const x = boton('✕', '', () => quitar(j.id)); x.setAttribute('aria-label', 'Sacar a ' + j.n); li.append(x); l.append(li); });
    const b = boton('¡Empezar!', 'am big', () => arrancar()); b.disabled = n < G.min; f.append(b);
    const t = el('b', '', n ? n + (n === 1 ? ' jugador' : ' jugadores') : 'Todavía no se sumó nadie'); t.style.fontSize = '24px';
    d.replaceChildren(t, l, f, el('p', 'ch', n < G.min ? 'Hacen falta ' + G.min + ' o más.' : 'Cuando estén todos, tocá «¡Empezar!».'));
  }
  function arrancar() { bip(880, .1); H.J = G.empezar(H, jug.slice(0, G.max)); cambio(true); }
  async function quitar(id) { jug = H.jug = jug.filter(j => j.id !== id); grabar(); await servidor({ accion: 'dib_quitar', sala: H.sala, id }); if (H.J) { if (G.salio) G.salio(id); } else pintarSala(); }

  // Guarda, dibuja la pantalla y avisa a los celulares.
  function cambio(conSecretos) { grabar(); mostrar(); subir(conSecretos); }
  function mostrar() { limpio(false); G.pintar(zona, H); }
  let subiendo = false, pend = null;
  async function subir(conSec) {
    pend = { sec: conSec || (pend && pend.sec) }; if (subiendo) return; subiendo = true;
    while (pend && H.sala) {
      const p = pend; pend = null; const est = H.J ? G.publico(H.J) : { fase: 'sala', jug, pts: {} }, d = { accion: 'dib_poner', sala: H.sala, est: JSON.stringify(est) };
      if (p.sec && H.J) { d.sec = {}; const s = G.secretos(H.J); Object.keys(s).forEach(k => { d.sec[k] = JSON.stringify(s[k]); }); }
      const r = await servidor(d); if (!r.ok && r.red) { pend = { sec: p.sec || (pend && pend.sec) }; await ESPERA(1500); }
    }
    subiendo = false;
  }
  async function oir() {
    const yo = ++vuelta; let fallas = 0;
    while (yo === vuelta && H.sala) {
      const t0 = Date.now(), r = await servidor({ accion: 'dib_ver', sala: H.sala, vistos }); if (yo !== vuelta) return;
      if (r.fin) return armar('Esa partida terminó. Creá una nueva.');
      avisar(!r.ok && ++fallas > 1 ? 'Sin conexión. Sigo intentando…' : ''); if (!r.ok) { await ESPERA(1500); continue; }
      fallas = 0; corre = r.ahora - (t0 + Date.now()) / 2;
      const antes = JSON.stringify(jug); if (JSON.stringify(r.jug) !== antes) { const nuevos = r.jug.filter(j => !jug.some(x => x.id === j.id)); jug = H.jug = r.jug; grabar(); if (nuevos.length) bip(740, .08); if (H.J) nuevos.forEach(j => G.entro && G.entro(j)); else { pintarSala(); subir(); } }
      r.msg.sort((a, b) => a.t - b.t).forEach(x => { vistos[x.id] = x.s; if (H.J) try { G.llego(x.id, JSON.parse(x.m), x.t); } catch (e) { console.error(e); } });
      await ESPERA(G.rapido && H.J && G.rapido(H.J) ? 250 : 1100);
    }
  }
  const api = { H, cambio, grabar, subir, quitar, jug: () => jug, arrancar, nueva: () => armar(), sala: () => { delete H.J; grabar(); esperar(); } };
  // Botonera de siempre al pie de cada pantalla de juego
  api.pie = (...b) => { const f = el('div', 'fila'); f.style.marginTop = '22px'; b.forEach(x => f.append(x)); f.append(el('span', 'ch', 'Código para sumarse: ' + H.sala)); f.lastChild.style.alignSelf = 'center'; return f; };
  api.listo = () => { if (H.sala) { if (H.J) mostrar(); else esperar(); oir(); } else armar(); };
  return api;
}
function avisar(t) { let a = document.querySelector('.aviso'); if (!t) { if (a) a.remove(); return; } if (!a) { a = el('div', 'aviso'); document.body.append(a); } a.textContent = t; }

/* ---------- Celular ---------- */
/* C: { titulo, pintar(zona, est, sec, yo) } ; decir(obj) manda lo último que hizo este celular */
function celular(C) {
  document.body.classList.add('cel');
  const m = document.querySelector('main'), sala = location.hash.slice(1).toUpperCase().replace(/[^A-Z2-9]/g, '').slice(0, 5);
  let v = 0, yo = null, est = null, sec = null, andando = 0, clave = '';
  function unirse(aviso) {
    andando++; const c = el('div', 'caja'), n = el('input', 'nom'), er = el('p', 'err', aviso || ''); n.placeholder = 'Tu nombre'; n.maxLength = 14; n.autocomplete = 'off'; n.value = guardado('juegos-nombre') || ''; n.setAttribute('aria-label', 'Tu nombre');
    const b = boton('Entrar', 'am big', async () => {
      if (!n.value.trim()) { er.textContent = 'Escribí tu nombre.'; return; } b.disabled = true; er.textContent = 'Entrando…'; bip(600, .05);
      const r = await servidor({ accion: 'dib_unirse', sala, nombre: n.value }); b.disabled = false; if (!r.ok) { er.textContent = r.error; return; }
      guardar('juegos-nombre', n.value.trim()); yo = r.yo; v = 0; clave = ''; mirar();
    }), f = el('div', 'fila'); f.append(b); n.onkeydown = e => { if (e.key === 'Enter') b.click(); };
    c.append(el('p', '', 'Partida ' + sala), n, er, f); c.style.marginTop = '18px'; m.replaceChildren(el('h1', '', C.titulo), c);
  }
  async function mirar(primera) {
    const este = ++andando; let fallas = 0;
    while (este === andando) {
      const t0 = Date.now(), r = await servidor({ accion: 'dib_ver', sala, v }); if (este !== andando) return;
      if (r.fin) { m.replaceChildren(el('h1', '', C.titulo), el('p', 'turno', 'Esta partida ya terminó'), el('p', '', 'Escaneá el QR nuevo de la pantalla.')); return; }
      avisar(!r.ok && ++fallas > 1 ? 'Sin conexión. Fijate el wifi o los datos…' : ''); if (!r.ok) { await ESPERA(1500); continue; }
      fallas = 0; corre = r.ahora - (t0 + Date.now()) / 2;
      if (!r.yo) return unirse(primera ? '' : 'Volvé a entrar para seguir.'); yo = r.yo; primera = false;
      if (r.est) { v = r.v; est = JSON.parse(r.est); sec = r.sec ? JSON.parse(r.sec) : null; if (est.jug) { if (C.falta && C.falta(est, sec, yo)) v = 0; else { const k = C.clave(est, yo); const z = m.querySelector('section'); if (k !== clave || !z) { clave = k; const s = el('section'); m.replaceChildren(s); C.pintar(s, est, sec, yo); scrollTo(0, 0); } else if (C.retocar) C.retocar(z, est, yo); } } }
      await ESPERA(document.hidden ? 4000 : v ? 1500 : 700);
    }
  }
  let cola = null, mandando = false;
  async function decir(o) { cola = o; if (mandando) return; mandando = true; while (cola) { const x = cola; cola = null; const r = await servidor({ accion: 'dib_decir', sala, s: Date.now(), m: JSON.stringify(x) }); if (!r.ok && r.red) { if (!cola) cola = x; await ESPERA(1200); } else if (!cola) break; } mandando = false; }
  mirar(true); return { decir };
}
const esCelular = location.hash.length > 1;
addEventListener('hashchange', () => location.reload());
