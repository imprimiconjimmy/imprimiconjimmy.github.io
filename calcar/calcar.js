'use strict';
// Calcar: imagen transparente sobre la cámara en vivo. Todo ocurre en el dispositivo, nada se sube.
const $ = id => document.getElementById(id);
const mesa = $('mesa'), cam = $('cam'), zona = $('zona'), lienzo = $('lienzo'), ctx = lienzo.getContext('2d');
const MAX = 1400, CLAVE = 'calcar.ultimo', LENTE = 'calcar.lente';
const MUESTRAS = [['gatito', 'Gatito'], ['taza', 'Tacita'], ['cactus', 'Cactus'], ['hongo', 'Casita hongo'], ['annie', 'Annie'], ['patitos', 'Patitos']];

let base = null;          // canvas con la imagen original
let mascara = null;       // intensidad de línea por píxel (se calcula una sola vez por imagen)
let est = null;           // {x,y,s,r,f,op,modo,color}: posición relativa al centro de la pantalla
let inicial = null, historia = [], fija = false;

/* ---------- Guardado (para no perder el dibujo si el navegador recarga) ---------- */
const guardar = {
  leer() { try { return JSON.parse(localStorage.getItem(CLAVE)); } catch { return null; } },
  imagen() {
    try { localStorage.setItem(CLAVE, JSON.stringify({ img: base.toDataURL('image/jpeg', .85), est })); }
    catch { try { localStorage.removeItem(CLAVE); } catch {} }
  },
  estado() {
    const g = this.leer(); if (!g) return;
    try { localStorage.setItem(CLAVE, JSON.stringify({ img: g.img, est })); } catch {}
  }
};
let tGuardar;
const guardarPronto = () => { clearTimeout(tGuardar); tGuardar = setTimeout(() => guardar.estado(), 500); };

/* ---------- Imagen ---------- */
function cargar(src) {
  return new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = mal; i.src = src; });
}
async function abrir(src, estado) {
  const im = await cargar(src);
  const k = Math.min(1, MAX / Math.max(im.naturalWidth, im.naturalHeight));
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k));
  const x = c.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); // los PNG transparentes van sobre blanco
  x.drawImage(im, 0, 0, c.width, c.height);
  base = c; mascara = null; historia = [];
  $('inicio').hidden = true; mesa.hidden = false;
  const ajuste = Math.min(innerWidth * .82 / c.width, innerHeight * .56 / c.height);
  inicial = { x: 0, y: -innerHeight * .07, s: ajuste, r: 0, f: 1 };
  est = { op: 50, modo: 'foto', color: '#d81f4a', ...inicial, ...estado };
  $('opacidad').value = est.op;
  fijar(false); pintar(); ubicar(); botones();
  guardar.imagen();
  pista('Un dedo mueve la imagen. Dos dedos la agrandan o la giran.');
  iniciarCamara(); pantallaEncendida();
}

// Suma en una ventana de 2r+1 píxeles, en una dirección (desenfoque rápido; Safari no tiene ctx.filter)
function desenfocar(o, d, largo, lineas, paso, salto, r) {
  for (let l = 0; l < lineas; l++) {
    const p = l * salto; let suma = 0;
    for (let i = -r; i <= r; i++) suma += o[p + Math.min(largo - 1, Math.max(0, i)) * paso];
    for (let i = 0; i < largo; i++) {
      d[p + i * paso] = suma / (2 * r + 1);
      suma += o[p + Math.min(largo - 1, i + r + 1) * paso] - o[p + Math.max(0, i - r) * paso];
    }
  }
}
// "Solo líneas": lo que es más oscuro que su alrededor queda como trazo y el resto transparente.
function calcularLineas() {
  const w = base.width, h = base.height, n = w * h;
  const px = base.getContext('2d').getImageData(0, 0, w, h).data;
  const g = new Float32Array(n), a = new Float32Array(n), b = new Float32Array(n);
  for (let i = 0; i < n; i++) g[i] = px[i * 4] * .3 + px[i * 4 + 1] * .59 + px[i * 4 + 2] * .11;
  const r = Math.max(3, Math.round(Math.max(w, h) / 110));
  desenfocar(g, a, w, h, 1, w, r); desenfocar(a, b, h, w, w, 1, r);
  mascara = new Uint8ClampedArray(n);
  for (let i = 0; i < n; i++) mascara[i] = ((1 - (g[i] + 12) / (b[i] + 12)) - .05) * 4 * 255;
}
function pintar() {
  const w = base.width, h = base.height;
  if (lienzo.width !== w || lienzo.height !== h) { lienzo.width = w; lienzo.height = h; }
  ctx.clearRect(0, 0, w, h);
  if (est.modo === 'foto') ctx.drawImage(base, 0, 0);
  else {
    if (!mascara) calcularLineas();
    const v = parseInt(est.color.slice(1), 16), d = ctx.createImageData(w, h), p = d.data;
    for (let i = 0, j = 0; i < mascara.length; i++, j += 4) { p[j] = v >> 16; p[j + 1] = v >> 8 & 255; p[j + 2] = v & 255; p[j + 3] = mascara[i]; }
    ctx.putImageData(d, 0, 0);
  }
  document.querySelectorAll('[data-modo]').forEach(b => b.setAttribute('aria-pressed', b.dataset.modo === est.modo));
  document.querySelectorAll('[data-c]').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === est.color));
  $('colores').hidden = est.modo === 'foto';
}
function ubicar() {
  $('img').style.transform = `translate(${est.x}px,${est.y}px) rotate(${est.r}rad) scale(${est.s * est.f},${est.s})`;
  lienzo.style.setProperty('--s', est.s);
  lienzo.style.opacity = est.op / 100;
  $('opv').textContent = est.op + '%';
}

/* ---------- Deshacer ---------- */
const foto = () => ({ x: est.x, y: est.y, s: est.s, r: est.r, f: est.f });
const igual = (a, b) => ['x', 'y', 's', 'r', 'f'].every(k => a[k] === b[k]);
function botones() { $('deshacer').disabled = !historia.length; $('todo').disabled = igual(foto(), inicial); }
function anotar(antes) { if (!igual(antes, est)) { historia.push(antes); botones(); guardarPronto(); } }
function mover(cambio) { const antes = foto(); Object.assign(est, cambio); ubicar(); anotar(antes); }

/* ---------- Gestos ---------- */
const dedos = new Map(); let antesGesto = null;
const medir = () => {
  const [a, b] = [...dedos.values()];
  if (!b) return { x: a.x, y: a.y, d: 0, g: 0 };
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(b.x - a.x, b.y - a.y) || 1, g: Math.atan2(b.y - a.y, b.x - a.x) };
};
function transformar(m0, m1) {
  const ox = zona.clientWidth / 2, oy = zona.clientHeight / 2;
  let k = m0.d ? m1.d / m0.d : 1; const g = m0.d ? m1.g - m0.g : 0;
  const lado = Math.max(base.width, base.height), nueva = Math.min(6000 / lado, Math.max(60 / lado, est.s * k));
  k = nueva / est.s;
  const dx = est.x + ox - m0.x, dy = est.y + oy - m0.y, c = Math.cos(g) * k, s = Math.sin(g) * k;
  est.x = m1.x - ox + dx * c - dy * s; est.y = m1.y - oy + dx * s + dy * c;
  est.s = nueva; est.r += g; ubicar();
}
zona.addEventListener('pointerdown', e => {
  if (cam.srcObject && cam.paused) cam.play().catch(() => {});
  if (fija) { pista('La imagen está fija. Tocá el candado para moverla.'); return; }
  if (dedos.size >= 2) return;
  zona.setPointerCapture(e.pointerId);
  if (!dedos.size) antesGesto = foto();
  dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
});
zona.addEventListener('pointermove', e => {
  if (!dedos.has(e.pointerId)) return;
  const m0 = medir(); dedos.set(e.pointerId, { x: e.clientX, y: e.clientY }); transformar(m0, medir());
});
const soltar = e => { if (dedos.delete(e.pointerId) && !dedos.size) anotar(antesGesto); };
zona.addEventListener('pointerup', soltar); zona.addEventListener('pointercancel', soltar);
let tRueda, antesRueda;
zona.addEventListener('wheel', e => {
  e.preventDefault(); if (fija) return;
  if (!tRueda) antesRueda = foto();
  transformar({ x: e.clientX, y: e.clientY, d: 1, g: 0 }, { x: e.clientX, y: e.clientY, d: Math.exp(-e.deltaY / 500), g: 0 });
  clearTimeout(tRueda); tRueda = setTimeout(() => { tRueda = 0; anotar(antesRueda); }, 300);
}, { passive: false });
// Safari agranda la página entera con dos dedos si no se frena acá
for (const t of ['gesturestart', 'gesturechange']) mesa.addEventListener(t, e => e.preventDefault());
mesa.addEventListener('touchmove', e => { if (e.target.type !== 'range') e.preventDefault(); }, { passive: false });
mesa.addEventListener('contextmenu', e => e.preventDefault());

/* ---------- Cámara ---------- */
let pedido = 0, lentes = [];
const pistaVideo = () => cam.srcObject && cam.srcObject.getVideoTracks()[0];
function apagarCamara() { pedido++; if (cam.srcObject) { cam.srcObject.getTracks().forEach(t => t.stop()); cam.srcObject = null; } }
function avisar(t, p) { $('avisoT').textContent = t; $('avisoP').textContent = p; $('aviso').hidden = false; }
async function iniciarCamara(id) {
  apagarCamara(); const mio = pedido;
  $('aviso').hidden = true;
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    return avisar('Este navegador no deja usar la cámara', 'Copiá el link y abrilo en Safari (iPhone) o en Chrome (Android).');
  }
  try { id = id || localStorage.getItem(LENTE); } catch {}
  const tam = { width: { ideal: 1920 }, height: { ideal: 1080 } };
  let flujo;
  try {
    try { flujo = await navigator.mediaDevices.getUserMedia({ audio: false, video: id ? { deviceId: { exact: id }, ...tam } : { facingMode: { ideal: 'environment' }, ...tam } }); }
    catch (e) {
      if (!id || e.name === 'NotAllowedError') throw e;
      try { localStorage.removeItem(LENTE); } catch {} // el lente guardado ya no existe
      flujo = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, ...tam } });
    }
  } catch (e) {
    if (mio !== pedido) return;
    if (e.name === 'NotAllowedError') avisar('Falta el permiso de la cámara', 'Tocá “Probar de nuevo” y elegí “Permitir”. Si no te pregunta, en Safari tocá el botón que está al lado de la dirección, entrá en la configuración del sitio web y poné Cámara en “Permitir”.');
    else if (e.name === 'NotFoundError' || e.name === 'OverconstrainedError') avisar('No encuentro una cámara', 'Abrí esta página desde un celular o una tablet con cámara.');
    else avisar('La cámara no arrancó', 'Cerrá las otras apps que usen la cámara y probá de nuevo.');
    return;
  }
  if (mio !== pedido) { flujo.getTracks().forEach(t => t.stop()); return; } // volvió al inicio mientras cargaba
  cam.srcObject = flujo; cam.play().catch(() => {});
  const t = pistaVideo(), cap = t.getCapabilities ? t.getCapabilities() : {};
  $('luz').hidden = !cap.torch; $('luz').setAttribute('aria-pressed', false);
  try {
    const todos = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'videoinput' && d.deviceId);
    lentes = todos.filter(d => d.label && !/front|frontal|delantera|user|selfie|desk|escritorio/i.test(d.label));
  } catch { lentes = []; }
  if (mio === pedido) $('lente').hidden = lentes.length < 2;
}
$('lente').onclick = async () => {
  const act = pistaVideo() && pistaVideo().getSettings().deviceId;
  const sig = lentes[(lentes.findIndex(l => l.deviceId === act) + 1) % lentes.length];
  await iniciarCamara(sig.deviceId);
  if (cam.srcObject) { try { localStorage.setItem(LENTE, sig.deviceId); } catch {} pista(sig.label); }
};
$('luz').onclick = async () => {
  const on = $('luz').getAttribute('aria-pressed') !== 'true';
  try { await pistaVideo().applyConstraints({ advanced: [{ torch: on }] }); $('luz').setAttribute('aria-pressed', on); }
  catch { pista('No pude prender la luz en este celular.'); }
};
$('reintentar').onclick = () => iniciarCamara();

let vela = null;
async function pantallaEncendida() { try { vela = await navigator.wakeLock.request('screen'); } catch {} }
document.addEventListener('visibilitychange', () => {
  if (mesa.hidden) return;
  if (document.hidden) { guardar.estado(); return; }
  pantallaEncendida();
  const t = pistaVideo();
  if (t && (t.readyState === 'ended' || t.muted)) iniciarCamara(); else if (t) cam.play().catch(() => {});
});

/* ---------- Botones ---------- */
let tPista;
function pista(t) { const p = $('pista'); p.textContent = t; p.classList.remove('no'); clearTimeout(tPista); tPista = setTimeout(() => p.classList.add('no'), 4500); }
function fijar(si) {
  fija = si; dedos.clear(); mesa.classList.toggle('fija', si);
  const b = $('candado'); b.setAttribute('aria-pressed', si); b.setAttribute('aria-label', si ? 'Soltar la imagen' : 'Fijar la imagen');
  b.querySelector('use').setAttribute('href', si ? '#i-cerrado' : '#i-abierto');
}
$('candado').onclick = () => {
  if (dedos.size) anotar(antesGesto);
  fijar(!fija); pista(fija ? 'Imagen fija. ¡A dibujar!' : 'Ya podés mover la imagen.');
};
$('volver').onclick = () => {
  guardar.estado(); apagarCamara(); if (vela) { vela.release().catch(() => {}); vela = null; }
  mesa.hidden = true; $('inicio').hidden = false; mostrarSeguir();
};
$('deshacer').onclick = () => { Object.assign(est, historia.pop()); ubicar(); botones(); guardarPronto(); };
$('todo').onclick = () => mover(inicial);
$('girar').onclick = () => mover({ r: est.r + Math.PI / 2 });
$('espejo').onclick = () => mover({ f: -est.f });
$('opacidad').oninput = e => { est.op = +e.target.value; ubicar(); guardarPronto(); };
$('plegar').onclick = () => $('plegar').setAttribute('aria-expanded', !$('panel').classList.toggle('plegado'));
document.querySelectorAll('[data-modo]').forEach(b => b.onclick = () => {
  est.modo = b.dataset.modo; pintar(); guardarPronto();
});
document.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { est.color = b.dataset.c; pintar(); guardarPronto(); });
const ver = si => { $('img').style.visibility = si ? '' : 'hidden'; $('ojo').classList.toggle('on', !si); };
$('ojo').addEventListener('pointerdown', () => ver(false));
for (const t of ['pointerup', 'pointercancel', 'pointerleave', 'blur']) $('ojo').addEventListener(t, () => ver(true));

async function elegir(e) {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  const u = URL.createObjectURL(f);
  try { await abrir(u); } catch { alert('No pude abrir esa imagen. Probá con otra foto o con una captura de pantalla.'); }
  finally { URL.revokeObjectURL(u); }
}
$('archivo').onchange = elegir; $('archivo2').onchange = elegir;

for (const [id, nombre] of MUESTRAS) {
  const b = document.createElement('button'), i = document.createElement('img');
  i.src = `dibujos/${id}.png`; i.alt = ''; b.append(i, nombre);
  b.onclick = () => abrir(i.src).catch(() => alert('No pude cargar el dibujo. Fijate si tenés internet.'));
  $('muestras').append(b);
}
function mostrarSeguir() { const g = guardar.leer(); $('seguir').hidden = !g; if (g) $('seguirImg').src = g.img; }
$('seguir').onclick = () => { const g = guardar.leer(); if (g) abrir(g.img, g.est); };
mostrarSeguir();
