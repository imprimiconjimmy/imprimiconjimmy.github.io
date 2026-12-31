const $ = i => document.getElementById(i), f = $('f'), raiz = document.documentElement;
const pedido = new URLSearchParams(location.search).get('m'), MODELO = Object.hasOwn(TEMAS, pedido || '') ? pedido : 'hadas', T = TEMAS[MODELO];
let D, DATOS, FIRMA = '';
const enlace = () => new URL(`../${MODELO}/`, location.href).href.split('#')[0] + '#' + DATOS + (FIRMA ? '.' + FIRMA : '');

/* Aspecto y preguntas según el modelo */
Object.entries({ ...T.c, fTit: T.fTit }).forEach(([k, v]) => raiz.style.setProperty('--' + k, v || 'transparent'));
raiz.style.setProperty('--fondo', `url(${new URL(`../${MODELO}/img/fondo.webp`, location.href)})`);
new FontFace(T.fTit, `url(../fuentes/${FUENTES[T.fTit]}.woff2)`).load().then(x => document.fonts.add(x));
$('modelo').textContent = T.nombre;
const cumple = T.tipo === 'cumple', ej = T.ej;
$('lTitulo').hidden = cumple; $('lEdad').hidden = !cumple; $('quien').classList.toggle('uno', !cumple);
$('lTitulo').firstElementChild.textContent = T.lTit || '¿Qué festejan?';
$('lNombre').firstElementChild.textContent = cumple ? '¿Quién cumple?' : T.lNom || '¿Quién invita?';
['nombre', 'edad', 'lugar', 'mensaje', 'titulo'].forEach(k => { f.elements[k].placeholder = ej[k] || ''; });
(T.sugeridos || []).forEach(s => { const b = Object.assign(document.createElement('button'), { type: 'button', textContent: s }); b.onclick = () => { f.elements.titulo.value = s; }; $('chips').append(b); });
if (!cumple && T.sugeridos) f.elements.titulo.value = ej.titulo;
/* Música: la del modelo o cualquiera de las otras, con botón para escucharla */
const NOM = INV.MUSICAS; f.elements.musica.append(new Option(T.musica ? `${NOM[T.musica]} (la del modelo)` : 'Sin música', ''), ...Object.keys(NOM).filter(k => k !== T.musica && (T.musica || k !== 'no')).map(k => new Option(NOM[k], k)));
const prueba = new Audio(); prueba.loop = true; let oyendo = '';
const parar = () => { prueba.pause(); oyendo = ''; $('oir').textContent = '▶ Escuchar'; };
$('oir').onclick = () => { const c = INV.cancion({ musica: f.elements.musica.value }, T); if (!c || oyendo === c) { parar(); return; } prueba.src = `../musica/${c}.mp3`; prueba.play().catch(() => {}); oyendo = c; $('oir').textContent = '■ Parar'; };
f.elements.musica.onchange = () => { if (oyendo) { oyendo = ''; $('oir').click(); } };
$('oir').hidden = false; f.addEventListener('submit', parar);
INV.CAMPOS.filter(k => k !== 'musica').forEach(k => { f.elements[k].maxLength = INV.LARGO[k]; });
const hoy = new Date(); f.elements.fecha.min = f.elements.limite.min = new Date(hoy - hoy.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const previo = INV.leer(location.hash.slice(1).split('.')[0]); if (previo) INV.CAMPOS.forEach(k => { f.elements[k].value = previo[k]; });

const mal = (k, x) => { f.elements[k].closest('label').classList.toggle('mal', x); return x; };
f.addEventListener('input', e => e.target.closest('label').classList.remove('mal'));
function mostrar() {
  history.replaceState(null, '', '#' + DATOS); // si se recarga, no se pierde nada
  $('activar').hidden = !INV.API || !!FIRMA; $('mandar').hidden = !$('activar').hidden;
  $('v').replaceWith(Object.assign($('v').cloneNode(), { src: enlace() })); $('listo').hidden = false; document.body.style.overflow = 'hidden';
}
f.onsubmit = e => {
  e.preventDefault(); const d = {}; INV.CAMPOS.forEach(k => { d[k] = f.elements[k].value; });
  if (cumple) d.titulo = ''; else d.edad = '';
  D = INV.limpiar(d);
  if (!D.desde && D.hasta) { D.desde = D.hasta; D.hasta = ''; } // si solo pusieron una hora, es la de inicio
  const incompleta = k => f.elements[k].validity.badInput; // hora a medio escribir (falta minutos o a. m./p. m.)
  const malos = ['nombre', 'fecha', 'desde', 'hasta', 'tel'].filter(k => mal(k, k === 'tel' ? !!D.tel && !INV.telefono(D.tel) : k === 'hasta' ? incompleta(k) : k === 'desde' ? !D.desde || incompleta(k) : !D[k]));
  if (malos.length) { f.elements[malos[0]].focus(); return; }
  const nuevos = INV.codificar(D); if (nuevos !== DATOS) FIRMA = ''; DATOS = nuevos; mostrar();
};
document.querySelectorAll('[data-cambiar]').forEach(b => { b.onclick = () => { $('listo').hidden = true; $('v').src = 'about:blank'; document.body.style.overflow = ''; }; });
let reloj; const avisar = t => { $('aviso').textContent = t; clearTimeout(reloj); reloj = setTimeout(() => { $('aviso').textContent = ''; }, 4500); };

/* El número de compra queda en este celular para no pedirlo en cada cambio */
const CLAVE = 'invitacion-compra'; try { $('compra').value = localStorage.getItem(CLAVE) || ''; } catch (e) { /* modo privado */ }
$('activar').onsubmit = async e => {
  e.preventDefault(); const compra = $('compra').value.replace(/\D/g, ''), b = $('activar').querySelector('.v');
  if (compra.length < 6) { avisar('Fijate el número: está abajo, en cada hoja del PDF.'); return; }
  b.disabled = true; avisar('Activando…');
  try {
    const r = await INV.servidor({ accion: 'activar', compra, tema: MODELO, huella: await INV.huella(MODELO, DATOS) });
    if (!r.ok) { avisar(r.error || 'No encontramos esa compra.'); return; }
    FIRMA = r.firma; try { localStorage.setItem(CLAVE, compra); } catch (x) { /* modo privado */ }
    mostrar(); avisar('¡Lista para mandar!');
  } catch (x) { avisar('No pudimos conectarnos. Probá de nuevo.'); } finally { b.disabled = false; }
};
const textoWA = () => {
  const q = cumple ? `¡${D.nombre} te invita a su cumple!` : T.tipo === 'evento' ? [D.titulo, D.nombre].filter(Boolean).join(': ') : `${D.titulo || '¡Tenés una invitación!'} Te invita: ${D.nombre}`, e = T.emoji ? ' ' + T.emoji : '';
  return `${q}${e}\nTocá el link para abrir la invitación:\n${enlace()}`;
};
$('wa').onclick = () => window.open('https://wa.me/?text=' + encodeURIComponent(textoWA()), '_blank', 'noopener');
$('copiar').onclick = async () => { try { await navigator.clipboard.writeText(enlace()); avisar('¡Link copiado!'); } catch (e) { prompt('Copiá el link:', enlace()); } };
$('imagen').onclick = async () => {
  avisar('Preparando la imagen…');
  try {
    const b = await dibujarInvitacion(MODELO, D, !FIRMA), a = new File([b], 'invitacion.jpg', { type: 'image/jpeg' });
    if (matchMedia('(pointer:coarse)').matches && navigator.canShare && navigator.canShare({ files: [a] })) {
      try { await navigator.share({ files: [a] }); avisar(''); return; } catch (e) { if (e.name === 'AbortError') { avisar(''); return; } }
    }
    const l = document.createElement('a'); l.href = URL.createObjectURL(b); l.download = 'invitacion.jpg'; l.click(); avisar('¡Imagen descargada!');
  } catch (e) { console.error(e); avisar('No pudimos armar la imagen. Probá de nuevo.'); }
};
