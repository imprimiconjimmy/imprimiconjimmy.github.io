const CLAVE = 'karaoke-host', SALA_URL = location.hash.slice(1).toUpperCase().replace(/[^A-Z2-9]/g, '');
/* Desafíos. con: letra (video de karaoke o «Mis letras») / original (tema original, sin letra). voto: estrellas / quien. dos: canta con otra persona. */
const DIN = {
  cantar: { ico: '🎤', t: '¡Tu show!', d: 'Cantala con la letra en pantalla. Los demás ponen las estrellas.', con: 'letra', voto: 'estrellas' },
  corte: { ico: '🔇', t: 'Se corta la música', d: 'Cada tanto la música se calla. ¡Vos seguí cantando! Cuando vuelve, se ve si ibas a tiempo.', con: 'letra', voto: 'estrellas' },
  sinletra: { ico: '🙈', t: 'Sin letra', d: 'Suena el tema original. Cuando se corta, seguí cantando de memoria.', con: 'original', voto: 'estrellas' },
  frase: { ico: '💬', t: 'Completá la frase', d: 'Cantá con el original. Cuando se frena, decí cómo sigue y después lo comprobamos.', con: 'original', voto: 'estrellas' },
  duo: { ico: '👯', t: 'Dúo', d: 'Cantan por partes. Arriba sale de quién es el turno y cuándo van juntos.', con: 'letra', voto: 'estrellas', dos: 1 },
  duelo: { ico: '🥊', t: 'Duelo', d: 'Mitad y mitad del mismo tema. Los demás votan quién cantó mejor.', con: 'letra', voto: 'quien', dos: 1 },
  estilo: { ico: '🎭', t: 'Cantala como…', d: 'En tu celu te sale un estilo secreto. Cantá así y que los demás lo adivinen.', con: 'letra', voto: 'estrellas' },
  micro: { ico: '🎙️', t: 'Pasá el micrófono', d: 'Cantan todos. Cuando cambia el nombre, pasás el micrófono. Al final votan al mejor.', con: 'letra', voto: 'quien', todos: 1 }
};
const ESTILOS = ['cantante de ópera', 'un bebé', 'un robot', 'hinchada de cancha', 'con mucho sueño', 'una abuela tierna', 'locutor de radio', 'rapero', 'con hipo', 'enamoradísimo', 'llorando', 'muy enojado', 'un pirata', 'un villano de película', 'en cámara lenta', 'un vendedor ambulante'];
if (typeof LISTAS !== 'undefined') for (const k in EXTRA) LISTAS[k].c.push(...EXTRA[k]);
const limpiarTxt = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const TEMAS = Object.entries(LISTAS).flatMap(([k, l]) => l.c.map(c => ({ k, c: c[0], a: c[1], id: c[0] + '|' + c[1], orig: c[2] || [], sp: SPOT[c[0]] || '', kar: KAR[c[0] + '|' + c[1]] || [] })));
const tema = id => TEMAS.find(t => t.id === id);
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };
const boton = (txt, cls, f) => { const b = el('button', cls, txt); b.type = 'button'; b.onclick = f; return b; };
const nombreDe = (J, id) => (J.jug.find(j => j.id === id) || {}).n || '?';
const colorDe = (J, id) => 'c' + Math.max(0, J.jug.findIndex(j => j.id === id)) % 6;
const al = a => a[Math.floor(Math.random() * a.length)];
let ac; const bip = (f, d) => { try { ac = ac || new AudioContext(); const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; g.gain.setValueAtTime(.15, ac.currentTime); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + d); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + d); } catch (e) { /* sin sonido */ } };
function mostrar(s) { ['armar', 'letras', 'sala', 'juego', 'fin', 'unirse', 'cel'].forEach(x => { $(x).hidden = x !== s; }); document.body.classList.remove('cantando'); scrollTo(0, 0); }
function pintarTablero(d, J, ahora) { d.replaceChildren(...[...J.jug].sort((a, b) => (J.pts[b.id] || 0) - (J.pts[a.id] || 0)).map(j => { const e = el('div', 'eq ' + colorDe(J, j.id) + ((ahora || []).includes(j.id) ? ' ahora' : '')); e.append(el('b', '', j.n), el('span', '', J.pts[j.id] || 0)); return e; })); }

/* ================= PANTALLA PRINCIPAL ================= */
let H = Object.assign({ modo: 'yt', listas: ['cumbia', 'rock', 'nac', 'actual'], din: Object.keys(DIN), cuantas: 2, largo: 90 }, guardado(CLAVE));
const guardarH = () => guardar(CLAVE, H);
/* Mis letras: {id del tema: [[segundos o null, renglón], …]}. Nunca salen de este navegador. */
let LET = guardado('karaoke-letras') || {};
const leerLetra = txt => txt.split(/\r?\n/).flatMap(l => { const m = [...l.matchAll(/\[(\d+):(\d+(?:[.,]\d+)?)\]/g)], r = l.replace(/\[[^\]]*\]/g, '').trim(); if (!r) return []; return m.length ? m.map(x => [+x[1] * 60 + +x[2].replace(',', '.'), r]) : [[null, r]]; }).sort((a, b) => a[0] === null || b[0] === null ? 0 : a[0] - b[0]);
const conTiempos = L => L && L.every(x => x[0] !== null);
/* ¿Con qué suena este tema en este desafío? null = no se puede */
function fuente(t, d) {
  const orig = DIN[d].con === 'original';
  if (H.modo === 'sp') return t.sp && (orig || LET[t.id] || !['cantar', 'estilo'].includes(d)) ? 'sp' : null;
  return orig ? (t.sp ? 'sp' : t.orig.length ? 'yt' : null) : t.kar.length ? 'kar' : LET[t.id] && t.sp ? 'sp' : null;
}
const pool = d => TEMAS.filter(t => H.listas.includes(t.k) && fuente(t, d));

function opciones(id, items, get, set) { $(id).replaceChildren(...items.map(([v, t, s]) => { const b = boton(t, '', () => { set(v); armar(); }); if (s) b.append(el('small', '', s)); b.setAttribute('aria-pressed', get(v)); return b; })); }
const alterna = (L, v) => L.includes(v) ? L.filter(x => x !== v) : [...L, v];
function armar() {
  opciones('modos', [['yt', 'Con letra', 'Video de karaoke. Puede haber propaganda antes de cantar'], ['sp', 'Solo Spotify', 'Sin propagandas con Premium. Letra solo en los temas de «Mis letras»']], v => H.modo === v, v => { H.modo = v; });
  opciones('listas', Object.entries(LISTAS).map(([k, l]) => [k, l.nombre, l.c.length + ' canciones']), v => H.listas.includes(v), v => { H.listas = alterna(H.listas, v); });
  opciones('dinas', Object.entries(DIN).map(([k, d]) => [k, d.ico + ' ' + d.t]), v => H.din.includes(v), v => { H.din = alterna(H.din, v); });
  opciones('cuantas', [1, 2, 3, 5].map(v => [v, String(v)]), v => H.cuantas === v, v => { H.cuantas = v; });
  opciones('largos', [[60, '1 minuto'], [90, '1 minuto y medio'], [120, '2 minutos'], [0, 'Entera']], v => H.largo === v, v => { H.largo = v; });
  const n = Object.keys(LET).length; $('nLetras').textContent = n ? '(' + n + ')' : ''; $('crear').disabled = !H.listas.length || !H.din.some(d => pool(d).length); guardarH();
}
/* Mis letras */
let editando = null;
$('abrirLetras').onclick = () => { mostrar('letras'); buscarL(); };
$('volverL').onclick = () => { mostrar('armar'); armar(); };
function buscarL() { const q = limpiarTxt($('busca').value.trim()), L = TEMAS.filter(t => t.sp && (q ? limpiarTxt(t.id).includes(q) : LET[t.id])).slice(0, 14);
  $('halladas').replaceChildren(...L.map(t => boton((LET[t.id] ? '✓ ' : '') + t.c + ' · ' + t.a, '', () => { editando = t.id; $('edita').hidden = false; $('errL').textContent = ''; $('editaT').textContent = t.c + ' · ' + t.a; $('texto').value = (LET[t.id] || []).map(([s, r]) => (s === null ? '' : `[${String(Math.floor(s / 60)).padStart(2, '0')}:${(s % 60).toFixed(2).padStart(5, '0')}] `) + r).join('\n'); $('texto').focus(); }))); }
$('busca').oninput = buscarL;
$('guardaL').onclick = () => { const L = leerLetra($('texto').value); if (!L.length) { $('errL').textContent = 'Pegá primero la letra.'; return; } LET[editando] = L; guardar('karaoke-letras', LET); $('errL').textContent = conTiempos(L) ? 'Guardada. Avanza sola.' : 'Guardada. La primera vez, tocá la barra espaciadora en cada renglón.'; buscarL(); };
$('borraL').onclick = () => { delete LET[editando]; guardar('karaoke-letras', LET); $('edita').hidden = true; buscarL(); };

/* Sala */
const linkSala = () => location.href.split('#')[0] + '#' + H.sala;
$('codigo').value = guardado('adivina-codigo') || '';
$('crear').onclick = async () => { const cod = $('codigo').value.replace(/\D/g, ''); if (cod.length < 6) { $('errA').textContent = 'Escribí tu número de compra completo, sin letras.'; $('codigo').focus(); return; }
  $('crear').disabled = true; $('errA').textContent = 'Creando…'; const r = await servidor({ accion: 'adv_crear', codigo: cod, est: '{"jug":[],"pts":{}}' }); $('crear').disabled = false;
  if (!r.ok) { $('errA').textContent = r.error || 'No pudimos crear la partida.'; return; } guardar('adivina-codigo', cod); $('errA').textContent = ''; H.sala = r.sala; H.jug = []; delete H.J; guardarH(); irSala(); };
function irSala() { mostrar('sala'); $('cod').textContent = H.sala; const q = qrcode(0, 'M'); q.addData(linkSala()); q.make(); $('qr').innerHTML = q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); pintarSala(); escuchar(); }
$('mandar').onclick = async () => { try { if (navigator.share) await navigator.share({ text: '¡Sumate al karaoke! ' + linkSala() }); else { await navigator.clipboard.writeText(linkSala()); $('mandar').textContent = '¡Link copiado!'; } } catch (e) { /* canceló */ } };
const quitados = [];
function pintarSala() { const L = H.jug || []; $('cuantosJ').textContent = L.length ? `${L.length} ${L.length === 1 ? 'persona' : 'personas'}` : 'Todavía no se sumó nadie';
  $('jugs').replaceChildren(...L.map(j => { const li = el('li', '', j.n), x = boton('✕', '', () => { H.jug = H.jug.filter(y => y.id !== j.id); quitados.push(j.id); guardarH(); pintarSala(); servidor({ accion: 'adv_poner', sala: H.sala, est: JSON.stringify(publico()), quitar: [j.id] }); }); x.setAttribute('aria-label', 'Sacar a ' + j.n); li.append(x); return li; })); $('empezar').disabled = L.length < 2; }
$('sumarSin').onclick = () => { const n = $('sinCelu').value.trim(); if (!n) return; H.jug.push({ id: 'local' + Date.now(), n, local: 1 }); $('sinCelu').value = ''; guardarH(); pintarSala(); subir(); };

/* Lo que ven los celulares */
function publico() { const J = H.J; if (!J) return { jug: (H.jug || []).map(j => ({ id: j.id, n: j.n })), pts: {} };
  const e = { fase: J.fase, paso: J.paso, jug: J.jug, pts: J.pts, turno: J.turno }; if (J.d) e.d = { k: J.d.k, q: J.d.q, op: J.paso === 'elige' ? J.d.op : undefined, t: J.d.t, es: J.d.es, uid: J.d.uid, vot: Object.keys(J.d.v), res: J.d.res }; return e; }
let subiendo = false, otraVez = false;
async function subir() { if (!H.sala) return; if (subiendo) { otraVez = true; return; } subiendo = true; try { await servidor({ accion: 'adv_poner', sala: H.sala, est: JSON.stringify(publico()) }); } finally { subiendo = false; if (otraVez) { otraVez = false; subir(); } } }
/* El servidor guarda un solo pedido a la vez: cada celu repite el suyo hasta ver que llegó. */
let oyendo = null;
function escuchar() { clearTimeout(oyendo); const ciclo = async () => { const r = await servidor({ accion: 'adv_ver', sala: H.sala }); if (r.ok) recibir(r); oyendo = setTimeout(ciclo, H.J && H.J.paso === 'voto' ? 700 : 1500); }; ciclo(); }
function recibir(r) {
  if (!H.J) { const loc = (H.jug || []).filter(j => j.local), antes = JSON.stringify(H.jug); H.jug = [...r.jug.filter(j => !quitados.includes(j.id)), ...loc]; if (JSON.stringify(H.jug) !== antes) { guardarH(); pintarSala(); subir(); } return; }
  const J = H.J, p = r.ped; if (!p || p.t === H.ultPed || J.fase !== 'juego') return; H.ultPed = p.t; const [q, u] = p.que.split(':');
  if (J.paso === 'espera' && q === 'sacar' && +u === J.turno && p.de === turnoId()) return sacar();
  if (!J.d || u !== J.d.uid) return;
  if (J.paso === 'elige' && /^op[0-2]$/.test(q) && p.de === turnoId()) elegir(J.d.op[+q[2]]);
  else if (J.paso === 'listo' && q === 'dale' && J.d.q.includes(p.de)) cantar();
  else if (J.paso === 'voto' && /^v\d+$/.test(q) && votantes().includes(p.de)) votar(p.de, +q.slice(1));
}
$('empezar').onclick = () => { H.J = { fase: 'juego', paso: 'espera', jug: H.jug.map(j => ({ id: j.id, n: j.n, local: j.local ? 1 : 0 })), pts: Object.fromEntries(H.jug.map(j => [j.id, 0])), turno: 0, hechas: H.hechas || [], ult: '', d: null }; mostrar('juego'); cambia(); };
const turnoId = () => H.J.jug[H.J.turno % H.J.jug.length].id;
function cambia() { guardarH(); pintar(); subir(); }
const votantes = () => H.J.jug.filter(j => !j.local && (DIN[H.J.d.k].todos || !H.J.d.q.includes(j.id))).map(j => j.id);

/* Un turno: sacar desafío → elegir tema → preparar → cantar → votar */
function tresTemas(d) { let L = pool(d).filter(t => !H.J.hechas.includes(t.id)); if (L.length < 3) { H.J.hechas = []; L = pool(d); } const r = []; while (r.length < 3 && L.length) { const t = al(L); L = L.filter(x => x !== t); r.push(t.id); } return r; }
function sacar() { const J = H.J, pos = H.din.filter(d => pool(d).length), L = pos.filter(d => d !== J.ult), k = al(L.length ? L : pos); if (!k) return; const yo = turnoId();
  const q = DIN[k].todos ? [yo, ...J.jug.filter(j => j.id !== yo).map(j => j.id).sort(() => Math.random() - .5)] : DIN[k].dos ? [yo, al(J.jug.filter(j => j.id !== yo)).id] : [yo];
  J.ult = k; J.d = { k, q, op: tresTemas(k), v: {}, uid: Math.random().toString(36).slice(2, 7) }; if (k === 'estilo') J.d.es = al(ESTILOS); J.paso = 'elige'; bip(660, .15); cambia(); }
let nRep = 0, spCorto = false, tvCorto = false, clase = '';
const enTele = () => !!(window.TELE && TELE.si());
const rep = o => { o.n = nRep; if (enTele()) TELE.musica({ k: o }); else Repro.orden(o); };
function elegir(id) { const J = H.J; J.d.t = id; J.paso = 'prep'; cambia(); preparar(); }
function preparar() { const J = H.J, t = tema(J.d.t); clase = fuente(t, J.d.k); if (clase === 'sp' && H.modo !== 'sp' && (enTele() ? tvCorto : spCorto) && t.orig.length) clase = 'yt';
  nRep++; aviso = 'Cargando la canción…'; pintar(); const orig = DIN[J.d.k].con === 'original';
  rep({ a: 'prep', sp: clase === 'sp' ? 'spotify:track:' + t.sp : '', yt: clase === 'kar' ? t.kar : t.orig, azar: orig, largo: H.largo || 600 }); }
let aviso = '', durT = 0, desdeT = 0, posT = 0, propagandas = guardado('karaoke-medida') || [];
function suceso(m) { if (m.n !== nRep || !H.J || !H.J.d) return; const J = H.J;
  if (m.e === 'pos') { posT = m.pos; return; }
  if (m.e === 'listo' && J.paso === 'prep') { durT = m.dur; desdeT = posT = m.desde; aviso = ''; J.paso = 'listo'; propagandas = [...propagandas, { t: J.d.t, ms: m.ms, clase }].slice(-60); guardar('karaoke-medida', propagandas); bip(880, .15); cambia(); }
  else if (m.e === 'espera' && J.paso === 'prep') { aviso = 'Si aparece una propaganda, pasa ahora. Mientras tanto, ¡a calentar la voz!'; pintar(); }
  else if (m.e === 'corto' && J.paso === 'prep') { if (enTele()) tvCorto = true; else spCorto = true; const t = tema(J.d.t); if (H.modo !== 'sp' && clase === 'sp' && t.orig.length && DIN[J.d.k].con === 'original') preparar(); else { aviso = 'Spotify no la está pasando entera. Abrí tu cuenta Premium en este navegador (open.spotify.com) y probá de nuevo.'; fallo = true; pintar(); } }
  else if (m.e === 'error') { aviso = 'Esta canción no se puede escuchar acá. Elegí otra.'; fallo = true; pintar(); }
  else if (m.e === 'fin' && J.paso === 'canta') terminarTema(); }
let fallo = false;
Repro.avisa = suceso;
addEventListener('load', () => { if (!window.TELE) return; TELE.oye = m => suceso(m); TELE.cambio = () => { Repro.orden({ a: 'fuera' }); const J = H.J; if (J && J.d && ['prep', 'listo', 'canta'].includes(J.paso)) { clearInterval(tic); J.paso = 'prep'; cambia(); preparar(); } }; });

/* Mientras cantan: línea de tiempo según el desafío */
let tic = null, seg = 0, guionT = [], pausado = false, fase = '', renglon = 0, tiempos = null;
function guionDe() { const J = H.J, k = J.d.k, q = J.d.q, resto = Math.floor(durT - desdeT) - 1, kar = DIN[k].con === 'letra', fin = Math.max(20, Math.min(H.largo ? H.largo + (kar ? 10 : 0) : 1e4, resto)), G = []; // +10 s por la introducción
  const en = (t, f, x) => { if (t < fin) G.push({ t, f, x }); };
  if (k === 'corte') for (let t = 30; t < fin - 12; t += 26) { en(t, 'mudo'); en(t + 9, 'voz'); }
  if (k === 'sinletra') for (let t = 25; t < fin - 14; t += 34) { en(t, 'mudo'); en(t + 11, 'voz'); }
  if (k === 'frase') en(Math.min(fin - 16, Math.round(fin * .7 + Math.random() * 8)), 'frena');
  if (k === 'duo') { const t0 = 0, L = [[q[0]], [q[1]], [q[0]], [q[1]], q]; for (let t = t0, i = 0; t < fin; t += i % 5 === 0 ? 14 : 12, i++) en(t === 0 ? 0 : t, 'turno', i === 0 ? [q[0]] : L[i % 5]); }
  if (k === 'duelo') { en(0, 'turno', [q[0]]); en(Math.round(fin / 2), 'turno', [q[1]]); }
  if (k === 'micro') for (let t = 0, i = 0; t < fin; t += 11 + Math.floor(Math.random() * 7), i++) en(t, 'turno', [q[i % q.length]]);
  G.push({ t: fin, f: 'fin' }); return G.sort((a, b) => a.t - b.t); }
let cantan = null;
function cantar() { const J = H.J; J.paso = 'canta'; seg = 0; fase = ''; pausado = false; cantan = null; guionT = guionDe(); renglon = 0; const L = LET[J.d.t]; tiempos = clase === 'sp' && L ? L.map(x => x[0]) : null; cambia(); rep({ a: 'toca' }); paso(); let ult = Date.now(); clearInterval(tic);
  tic = setInterval(() => { const a = Date.now(), d = (a - ult) / 1000; ult = a; if (!pausado) seg += d; paso(); }, 200); }
function paso() { let g; while (H.J.paso === 'canta' && !pausado && (g = guionT[0]) && seg >= g.t) { guionT.shift(); hacer(g); } if (H.J.paso === 'canta') { pintarCartel(); pintarLetra(); } }
function hacer(g) { if (g.f === 'mudo') { fase = 'mudo'; rep({ a: 'mudo' }); } else if (g.f === 'voz') { fase = ''; rep({ a: 'voz' }); } else if (g.f === 'frena') { fase = 'frena'; pausado = true; rep({ a: 'pausa' }); botones(); } else if (g.f === 'turno') { cantan = g.x; bip(740, .08); } else if (g.f === 'fin') terminarTema(); }
function pintarCartel() { const J = H.J, c = $('cartel'), q = J.d.q; c.hidden = false; const fin = guionT.length ? guionT[guionT.length - 1].t : 0, falta = Math.max(0, Math.ceil(fin - seg)), sig = guionT[0]; let txt, cls = 'cartel', chico = `${Math.floor(falta / 60)}:${String(falta % 60).padStart(2, '0')}`;
  if (fase === 'mudo') { txt = '🔇 ¡SEGUÍ VOS!'; cls += ' corte'; } else if (fase === 'frena') { txt = '💬 ¿Cómo sigue?'; cls += ' corte'; chico = ''; }
  else if (pausado) { txt = '⏸ En pausa'; }
  else if (cantan) { txt = cantan.length > 1 ? '🎤 ¡LOS DOS JUNTOS!' : '🎤 Canta ' + nombreDe(J, cantan[0]); if (cantan.length === 1) cls += ' ' + colorDe(J, cantan[0]); if (sig && sig.f === 'turno' && sig.t - seg <= 3) chico = (sig.x.length > 1 ? 'Ahora juntos' : 'Ahora ' + nombreDe(J, sig.x[0])) + ' en ' + Math.max(1, Math.ceil(sig.t - seg)); }
  else { txt = DIN[J.d.k].ico + ' ' + q.map(x => nombreDe(J, x)).join(' y '); if (sig && sig.f === 'mudo' && sig.t - seg <= 3) chico = 'Se corta en ' + Math.max(1, Math.ceil(sig.t - seg)); }
  const firma = txt + cls + chico; if (c.dataset.f === firma) return; c.dataset.f = firma; c.className = cls; c.textContent = txt; if (chico) c.append(el('small', '', chico)); }
/* Letra propia, renglón por renglón. Sin tiempos: barra espaciadora o toque; quedan guardados para la próxima. */
function pintarLetra() { const J = H.J, L = LET[J.d.t], caja = $('letra'), ver = clase === 'sp' && L && DIN[J.d.k].con === 'letra'; caja.hidden = !ver; if (!ver) return;
  if (conTiempos(L)) { renglon = -1; for (let i = 0; i < L.length && L[i][0] <= posT + .25; i++) renglon = i; }
  const clave = J.d.uid + renglon; if (caja.dataset.r === clave) return; caja.dataset.r = clave;
  caja.replaceChildren(...(renglon > 0 ? [el('p', '', L[renglon - 1][1])] : []), el('p', 'va', renglon < 0 ? '♪ ♪ ♪' : L[renglon][1]), ...L.slice(renglon + 1, renglon + 3).map(x => el('p', '', x[1]))); }
function avanzar() { const J = H.J; if (!J || J.paso !== 'canta' || $('letra').hidden) return; const L = LET[J.d.t]; if (conTiempos(L) || renglon >= L.length - 1) return; renglon++; tiempos[renglon] = Math.max(0, posT - .2); if (renglon === 1 && tiempos[0] === null) tiempos[0] = 0; if (renglon === L.length - 1 && tiempos.every(x => x !== null)) { LET[J.d.t] = L.map((x, i) => [tiempos[i], x[1]]); guardar('karaoke-letras', LET); } pintarLetra(); }
addEventListener('keydown', e => { if (e.code === 'Space' && !/INPUT|TEXTAREA/.test(e.target.tagName) && H.J && H.J.paso === 'canta' && !$('letra').hidden) { e.preventDefault(); avanzar(); } });
$('letra').onclick = avanzar;
function terminarTema() { clearInterval(tic); rep({ a: 'pausa' }); const J = H.J; if (J.paso !== 'canta') return; J.paso = 'voto'; J.hechas.push(J.d.t); H.hechas = J.hechas; cambia(); if (!votantes().length) return; }

/* Votos */
function votar(de, v) { const J = H.J, tope = DIN[J.d.k].voto === 'quien' ? J.d.q.length - 1 : 5; if (v > tope || (DIN[J.d.k].voto !== 'quien' && v < 1) || J.d.v[de] !== undefined || J.d.q[v] === de && DIN[J.d.k].voto === 'quien') return; J.d.v[de] = v; bip(880, .08); if (votantes().every(x => J.d.v[x] !== undefined)) cerrar(); else cambia(); }
function cerrar(mano) { const J = H.J, D = DIN[J.d.k], vs = Object.values(J.d.v); let gan = {}, txt;
  if (D.voto === 'quien') { let g = []; if (mano !== undefined) g = [J.d.q[mano]]; else if (vs.length) { const c = J.d.q.map((_, i) => vs.filter(v => v === i).length), m = Math.max(...c); g = J.d.q.filter((_, i) => c[i] === m); } g.forEach(x => { gan[x] = 4; }); txt = g.length ? (g.length > 1 ? '¡Empate! ' : '¡Ganó ') + g.map(x => nombreDe(J, x)).join(' y ') + (g.length > 1 ? '' : '!') + ' +4' : 'Nadie votó: sin puntos'; }
  else { const e = mano !== undefined ? mano : vs.length ? Math.round(vs.reduce((a, b) => a + b, 0) / vs.length) : 0; J.d.q.forEach(x => { gan[x] = e; }); txt = e ? '⭐'.repeat(e) + ' +' + e : 'Nadie votó: sin puntos'; }
  Object.entries(gan).forEach(([x, p]) => { J.pts[x] = (J.pts[x] || 0) + p; }); J.d.res = txt; J.paso = 'hecho'; if (Object.values(gan).some(Boolean)) { confeti(120); bip(990, .25); } cambia(); }
function siguiente() { const J = H.J; clearInterval(tic); nRep++; if (enTele()) TELE.musica({ k: { a: 'fuera' } }); Repro.orden({ a: 'fuera' }); J.turno++; J.d = null; J.paso = 'espera'; if (J.turno >= J.jug.length * H.cuantas) J.fase = 'fin'; cambia(); }
function cambiarTema() { clearInterval(tic); nRep++; rep({ a: 'fuera' }); fallo = false; aviso = ''; const J = H.J; delete J.d.t; J.d.op = tresTemas(J.d.k); J.paso = 'elige'; cambia(); }

function pintar() { const J = H.J; if (J.fase === 'fin') return pintarFin(); const P = $('panel'), D = J.d && DIN[J.d.k], t = J.d && J.d.t && tema(J.d.t), paso = J.paso;
  document.body.classList.toggle('cantando', paso === 'canta'); pintarTablero($('tablero'), J, J.d ? J.d.q : [turnoId()]); $('ronda').textContent = `Vuelta ${Math.floor(J.turno / J.jug.length) + 1} de ${H.cuantas}`;
  $('turno').replaceChildren('Le toca a ', el('span', '', nombreDe(J, turnoId()))); document.querySelector('.arriba').hidden = paso === 'canta'; if (paso !== 'canta') $('cartel').hidden = true;
  $('tablado').hidden = !['prep', 'listo', 'canta'].includes(paso); $('tablado').className = clase === 'sp' || paso !== 'canta' ? 'chico' : ''; if (paso !== 'canta') $('letra').hidden = true; $('escenario').style.height = paso !== 'canta' && clase !== 'sp' ? '200px' : ''; P.hidden = paso === 'canta';
  P.replaceChildren(); const quienes = () => { if (!J.d || J.d.q.length < 2) return; const f = el('div'); J.d.q.forEach(x => f.append(el('span', 'voz ' + colorDe(J, x), '🎤 ' + nombreDe(J, x)))); P.append(f); };
  if (paso === 'espera') P.append(el('div', 'ico', '🎤'), boton('🎲 Sacar desafío', 'am big', sacar), el('p', 'aviso', 'También desde su celu.'));
  else if (paso === 'elige') { P.append(el('div', 'ico', D.ico), el('div', 'dt', D.t), el('div', 'dd', D.d)); quienes(); P.append(el('p', 'aviso', '¿Qué canción? Elegí acá o en tu celu.')); const g = el('div', 'temas'); J.d.op.forEach(id => { const x = tema(id), b = boton(x.c, 'tu', () => elegir(id)); b.append(el('small', '', x.a)); g.append(b); }); P.append(g); }
  else if (paso === 'prep' || paso === 'listo') { P.append(el('div', 'tit', t.c), el('div', 'art', t.a), el('div', 'dd', D.ico + ' ' + D.t + ': ' + D.d)); quienes(); if (J.d.es) { const j = J.jug.find(x => x.id === turnoId()); if (j.local) { const s = boton('👀 Ver el estilo en secreto', 'tu', () => { s.textContent = s.dataset.v ? '👀 Ver el estilo en secreto' : J.d.es; s.dataset.v = s.dataset.v ? '' : 1; }); P.append(el('div', 'aviso'), s); } else P.append(el('p', 'aviso', '🤫 El estilo secreto está en su celu.')); }
    P.append(el('p', 'aviso', paso === 'listo' ? '¡Todo listo!' : aviso)); if (paso === 'listo') P.append(boton('▶ ¡A cantar!', 'am big', cantar)); }
  else if (paso === 'voto') { P.append(el('div', 'ico', '👏'), el('div', 'dt', D.voto === 'quien' ? '¿Quién cantó mejor?' : '¿Cuántas estrellas?')); const n = votantes().length; if (n) P.append(el('p', 'aviso', `Voten en su celu: ${Object.keys(J.d.v).length} de ${n}`)); P.append(el('p', 'aviso', n ? 'O decidan entre todos acá:' : 'Decidan entre todos:')); const g = el('div', 'estrellas fila');
    if (D.voto === 'quien') J.d.q.forEach((x, i) => g.append(boton(nombreDe(J, x), colorDe(J, x), () => cerrar(i)))); else for (let i = 1; i <= 5; i++) { const b = boton(i + '⭐', '', () => cerrar(i)); g.append(b); } P.append(g); if (Object.keys(J.d.v).length) P.append(el('div', 'aviso'), boton('Cerrar la votación', 'tu', () => cerrar())); }
  else if (paso === 'hecho') { P.append(el('div', 'dt', J.d.res), el('div', 'dd', t.c + ' · ' + t.a)); if (J.d.es) { P.append(el('p', 'aviso', 'El estilo era: ' + J.d.es + (J.d.adiv ? '. Lo adivinó ' + J.d.adiv + ' (+1)' : '. ¿Quién lo adivinó?'))); if (!J.d.adiv) { const f = el('div', 'fila'); J.jug.filter(j => !J.d.q.includes(j.id)).forEach(j => f.append(boton('+1 ' + j.n, colorDe(J, j.id), () => { J.pts[j.id]++; J.d.adiv = j.n; cambia(); }))); P.append(f); } } P.append(el('div', 'aviso'), boton(J.turno + 1 >= J.jug.length * H.cuantas ? '🏆 Ver quién ganó' : 'Siguiente turno ➜', 'am big', siguiente)); }
  botones(); }
function botones() { const J = H.J, L = []; if (J.paso === 'canta') { if (fase === 'frena') L.push(boton('▶ Comprobar cómo sigue', 'am', () => { fase = ''; pausado = false; rep({ a: 'toca' }); botones(); })); else L.push(boton(pausado ? '▶ Seguir' : '⏸ Pausa', 'li', () => { if (fase === 'mudo') return; pausado = !pausado; rep({ a: pausado ? 'pausa' : 'toca' }); botones(); })); L.push(boton('⏹ Terminar canción', 'li', terminarTema)); const LL = LET[J.d.t]; if (clase === 'sp' && LL && DIN[J.d.k].con === 'letra' && !conTiempos(LL)) L.unshift(boton('Siguiente renglón (espacio)', 'tu', avanzar)); }
  if (['elige', 'prep', 'listo'].includes(J.paso)) L.push(boton('🔄 Otras canciones', fallo ? 'am' : 'li', cambiarTema), boton('🎲 Otro desafío', 'li', () => { nRep++; rep({ a: 'fuera' }); fallo = false; sacar(); })); if (J.paso !== 'canta') L.push(boton('Terminar el juego', 'li', () => { if (confirm('¿Terminar el juego y ver quién ganó?')) { nRep++; rep({ a: 'fuera' }); J.fase = 'fin'; cambia(); } })); $('botones').replaceChildren(...L); }
function pintarFin() { const J = H.J, m = Math.max(...J.jug.map(j => J.pts[j.id] || 0)), g = J.jug.filter(j => (J.pts[j.id] || 0) === m).map(j => j.n); $('podio').textContent = m === 0 ? '¡Empate en cero!' : g.length > 1 ? '¡Empate! ' + g.join(' y ') : '¡Ganó ' + g[0] + '!'; pintarTablero($('tabFin'), J); mostrar('fin'); confeti(220); }
$('otra').onclick = () => { H.jug = H.J.jug; $('empezar').onclick(); };
$('nueva').onclick = () => { clearTimeout(oyendo); delete H.J; delete H.sala; H.jug = []; guardarH(); mostrar('armar'); armar(); };

/* ================= CELULAR ================= */
let C = { v: -1, est: null }, mirando = false, latido = null, pedido = null, mostrarEs = false;
function celular() { $('codJ').textContent = SALA_URL; const n = guardado('adivina-nombre'); if (n) $('nombre').value = n; if (n && guardado('karaoke-sala') === SALA_URL) entrar(); else mostrar('unirse'); }
async function entrar() { const n = $('nombre').value.trim(); if (!n) { $('errJ').textContent = 'Escribí tu nombre.'; return; } $('entrar').disabled = true; const r = await servidor({ accion: 'adv_unirse', sala: SALA_URL, nombre: n }); $('entrar').disabled = false; if (!r.ok) { mostrar('unirse'); $('errJ').textContent = r.error || 'No pudimos entrar.'; return; }
  guardar('adivina-nombre', n); guardar('karaoke-sala', SALA_URL); mostrar('cel'); $('cajaCel').replaceChildren(el('div', 'ico', '⏳'), el('p', 'dd', '¡Ya estás! Esperando que empiece el karaoke…')); mirar(); clearInterval(latido); latido = setInterval(mirar, 1800); }
$('entrar').onclick = entrar; $('nombre').onkeydown = e => { if (e.key === 'Enter') entrar(); };
async function mirar() { if (mirando) return; mirando = true; try { const r = await servidor({ accion: 'adv_ver', sala: SALA_URL }); if (!r.ok) { if (!r.red) { clearInterval(latido); $('cajaCel').textContent = r.error || ''; } return; } if (r.v !== C.v) { C.v = r.v; const E = JSON.parse(r.est || '{}'); if (JSON.stringify(E) !== JSON.stringify(C.est)) { C.est = E; pintarCel(); } } insistir(); } finally { mirando = false; } }
/* Repite el pedido hasta que la pantalla lo refleja */
function pedir(que, hecho) { pedido = { que, hecho, t: 0 }; insistir(); pintarCel(); }
function insistir() { if (!pedido) return; if (pedido.hecho(C.est)) { pedido = null; pintarCel(); return; } if (Date.now() - pedido.t < 2200 + Math.random() * 1500) return; pedido.t = Date.now(); servidor({ accion: 'adv_pedir', sala: SALA_URL, que: pedido.que }); }
function pintarCel() { const E = C.est; if (!E || !E.fase) return; const yo = disp2(E), B = $('cajaCel'), mio = E.jug.find(j => j.id === yo); if (!mio) { B.textContent = 'Ya empezaron. Entrás en la próxima partida.'; return; } const d = E.d, D = d && DIN[d.k], turno = E.jug[E.turno % E.jug.length], esMio = turno.id === yo, canto = d && d.q.includes(yo), t = d && d.t && tema(d.t), u = d && d.uid;
  $('yoTxt').textContent = mio.n + ' · ' + (E.pts[yo] || 0) + ' puntos'; pintarTablero($('tabCel'), E, d ? d.q : [turno.id]); B.replaceChildren();
  if (E.fase === 'fin') { const m = Math.max(...Object.values(E.pts)); $('turnoCel').textContent = '¡Terminó!'; B.append(el('div', 'ico', E.pts[yo] === m ? '🏆' : '👏'), el('p', 'dd', E.pts[yo] === m ? '¡Ganaste!' : '¡Gracias por cantar!')); return; }
  $('turnoCel').textContent = esMio ? '¡Te toca!' : canto ? '¡Vos también cantás!' : 'Le toca a ' + turno.n;
  const clave = E.turno + E.paso; if ((esMio && E.paso === 'espera' || canto && E.paso === 'listo') && C.vib !== clave) { C.vib = clave; try { navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch (e) { /* sin vibrar */ } }
  if (pedido) { B.append(el('div', 'ico', '📨'), el('p', 'dd', 'Enviando…')); return; }
  if (E.paso === 'espera') { if (esMio) { const n = E.turno; B.append(boton('🎲 Sacar desafío', 'am big', () => pedir('sacar:' + n, x => x.turno !== n || x.paso !== 'espera'))); } else B.append(el('p', 'dd', 'Esperando que saque su desafío…')); return; }
  if (!D) return; B.append(el('div', 'ico', D.ico), el('div', 'dt', D.t)); if (E.paso !== 'voto' && E.paso !== 'hecho') B.append(el('div', 'dd', D.d));
  if (canto && d.q.length > 1 && E.paso !== 'voto') B.append(el('span', 'voz ' + colorDe(E, yo), 'Tu color es este. Cantás cuando sale ' + mio.n));
  if (t) B.append(el('div', 'tit', t.c), el('div', 'art', t.a));
  if (d.es && esMio && ['prep', 'listo', 'canta'].includes(E.paso)) { const b = boton(mostrarEs ? '🤫 ' + d.es : '👀 Ver mi estilo secreto', 'tu', () => { mostrarEs = !mostrarEs; pintarCel(); }); B.append(el('div', 'aviso'), b); }
  if (E.paso === 'elige') { if (esMio) { const g = el('div', 'temas'); d.op.forEach((id, i) => { const x = tema(id), b = boton(x.c, 'tu', () => pedir('op' + i + ':' + u, y => !y.d || y.d.uid !== u || y.paso !== 'elige')); b.append(el('small', '', x.a)); g.append(b); }); B.append(el('p', 'aviso', 'Elegí tu canción:'), g); } else B.append(el('p', 'aviso', 'Está eligiendo la canción…')); }
  else if (E.paso === 'prep') B.append(el('p', 'aviso', 'La canción se está cargando…'));
  else if (E.paso === 'listo') B.append(canto ? boton('▶ ¡A cantar!', 'am big', () => pedir('dale:' + u, y => !y.d || y.d.uid !== u || y.paso !== 'listo')) : el('p', 'aviso', '¡Ya arranca!'));
  else if (E.paso === 'canta') B.append(el('p', 'aviso', canto ? '¡Mirá la pantalla y cantá!' : 'Escuchá bien: después votás.'));
  else if (E.paso === 'voto') { mostrarEs = false; const puede = D.todos || !canto, ya = d.vot.includes(yo), manda = i => () => pedir('v' + i + ':' + u, y => !y.d || y.d.uid !== u || y.paso !== 'voto' || y.d.vot.includes(yo)); if (!puede) B.append(el('p', 'aviso', 'Los demás están votando…')); else if (ya) B.append(el('p', 'aviso', '¡Voto enviado!')); else { B.append(el('p', 'aviso', D.voto === 'quien' ? '¿Quién cantó mejor?' : '¿Cuántas estrellas?')); const f = el('div', 'estrellas fila'); if (D.voto === 'quien') d.q.forEach((x, i) => { if (x !== yo) f.append(boton(nombreDe(E, x), colorDe(E, x), manda(i))); }); else for (let i = 1; i <= 5; i++) f.append(boton(i + '⭐', '', manda(i))); B.append(f); } }
  else if (E.paso === 'hecho') B.append(el('p', 'dd', d.res)); }
const disp2 = () => disp();

/* Papelitos */
const cv = $('conf'), cx = cv.getContext('2d'); let PP = [];
function confeti(n) { if (matchMedia('(prefers-reduced-motion:reduce)').matches) return; cv.width = innerWidth; cv.height = innerHeight; const v = !PP.length; for (let k = 0; k < n; k++) PP.push({ x: Math.random() * cv.width, y: -20 - Math.random() * cv.height * .3, vx: (Math.random() - .5) * 3, vy: 2 + Math.random() * 3, r: Math.random() * 6.3, c: ['#ffd23f', '#3be8d0', '#ff3d9a', '#fff', '#b9a6ff'][k % 5] }); if (v) anim(); }
function anim() { cx.clearRect(0, 0, cv.width, cv.height); PP = PP.filter(p => p.y < cv.height + 20); PP.forEach(p => { p.x += p.vx; p.y += p.vy; p.r += .1; cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r); cx.fillStyle = p.c; cx.fillRect(-5, -3, 10, 6); cx.restore(); }); if (PP.length) requestAnimationFrame(anim); }

/* Arranque */
if (SALA_URL.length === 5) celular();
else { armar(); if (H.sala && H.J) { if (['prep', 'listo', 'canta'].includes(H.J.paso)) { delete H.J.d.t; H.J.paso = 'elige'; H.J.d.op = tresTemas(H.J.d.k); } mostrar('juego'); cambia(); escuchar(); } else if (H.sala) irSala(); else mostrar('armar'); }
