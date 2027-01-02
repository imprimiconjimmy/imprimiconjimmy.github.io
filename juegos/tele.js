/* Botón «Pasar a la tele» de la pantalla principal de cada juego.
   Chrome de compu: abre /juegos/tele/ en el Chromecast (Presentation API) y le va mandando lo que se ve acá.
   En celus los navegadores no pueden: muestra los pasos para duplicar la pantalla. */
(() => {
  if (location.hash.length > 1) return; // celu de un jugador
  const UA = navigator.userAgent, iOS = /iPhone|iPad|iPod/.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1), android = /Android/.test(UA),
    compu = !iOS && !android, puede = compu && 'PresentationRequest' in window, conMusica = !!(document.getElementById('yt') || document.getElementById('escenario'));
  const dir = location.host + location.pathname.replace(/index\.html$/, '');
  const ICO = '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9V6.5A1.5 1.5 0 0 1 4.5 5h15A1.5 1.5 0 0 1 21 6.5v11a1.5 1.5 0 0 1-1.5 1.5H14"/><path d="M3 12.5a6.5 6.5 0 0 1 6.5 6.5M3 16a3 3 0 0 1 3 3"/></svg>';
  const css = document.createElement('style');
  css.textContent = '#aTele{position:fixed;top:calc(10px + env(safe-area-inset-top));right:10px;z-index:9;width:50px;height:50px;padding:0;border-radius:16px;display:grid;place-items:center;background:#1b0b3acc;color:#fff;box-shadow:0 3px 0 #0004}#aTele.si{background:#3be8d0;color:#1b0b3a}#pTele .caja{text-align:left;font-size:18px}#pTele h2{font:400 27px/1.15 Shr,serif;text-align:center;margin:0 0 10px;color:#1b0b3a}#pTele h3{font-size:19px;margin:14px 0 4px;color:#7b2ff7}#pTele ol{padding-left:26px;margin:0}#pTele li{margin:5px 0}#pTele b.d{overflow-wrap:anywhere}#pTele .fin{text-align:center;margin-top:8px}';
  document.head.append(css);
  const b = document.createElement('button'); b.id = 'aTele'; b.type = 'button'; b.innerHTML = ICO; b.title = 'Pasar a la tele'; b.setAttribute('aria-label', 'Pasar a la tele'); document.body.append(b);
  const p = document.createElement('div'); p.className = 'fondo'; p.id = 'pTele'; p.hidden = true; document.body.append(p);
  p.onclick = e => { if (e.target === p) p.hidden = true; };
  const pasos = (t, l) => `<h3>${t}</h3><ol>${l.map(x => `<li>${x}</li>`).join('')}</ol>`;
  const AIR = ['Poné el iPhone y la tele en el mismo wifi.', 'Deslizá el dedo desde la esquina de arriba a la derecha.', 'Tocá <b>Duplicar pantalla</b> (dos rectángulos).', 'Elegí tu tele y poné el celu acostado.'];
  const NAV = pasos('Si tu tele tiene navegador de internet', ['Abrí el navegador de la tele.', `Escribí esta dirección: <b class="d">${dir}</b>`]);
  const PESTANA = ['En Chrome, tocá los tres puntitos ⋮ (arriba a la derecha).', 'Tocá <b>Transmitir, guardar y compartir</b> y después <b>Transmitir…</b> (en algunas compus dice <b>Enviar</b>).', /Macintosh/.test(UA) ? 'Elegí tu tele. Si no aparece ninguna, en la Mac abrí Ajustes del Sistema > Privacidad y seguridad > Red local y activá Chrome.' : 'Elegí tu tele.'];
  function ayuda(aviso) {
    let h = `<h2>Pasar a la tele</h2>${aviso ? `<p>${aviso}</p>` : ''}`;
    if (iOS) h += pasos('Si tu tele tiene AirPlay (o Apple TV)', AIR) + pasos('Si tenés Chromecast', ['El iPhone no deja que una página se conecte al Chromecast. Usá una compu con Chrome.', `En la compu entrá a <b class="d">${dir}</b>`, 'Tocá este mismo botón y elegí la tele.']) + NAV;
    else if (android) h += pasos('Con Chromecast o Google TV', ['Poné el celu y la tele en el mismo wifi.', 'Abrí la app <b>Google Home</b> y, en Dispositivos, mantené apretada tu tele.', 'Tocá <b>Transmitir</b> y después <b>Transmitir mi pantalla</b>.', 'Volvé a esta página y poné el celu acostado.']) + NAV;
    else if (puede) h += pasos(conMusica ? 'Otra forma, con Chromecast (pasa toda la pestaña, con su sonido)' : 'Con Chromecast, si el botón no la encuentra', ['Poné la compu y la tele en el mismo wifi.', ...PESTANA]) + NAV;
    else h += pasos('Con Chromecast', [`Abrí <b class="d">${dir}</b> en Chrome, en esta compu.`, 'Tocá este mismo botón y elegí la tele.']) + NAV;
    p.innerHTML = `<div class="caja" role="dialog" aria-modal="true">${h}<div class="fin"><button class="am" id="ok">Listo</button></div></div>`;
    p.querySelector('#ok').onclick = () => { p.hidden = true; };
    p.hidden = false; p.querySelector('#ok').focus();
  }
  /* Copia de lo que se ve, sin botones propios, sin reproductores y sin el número de compra. */
  function foto() {
    const c = document.body.cloneNode(true), vivos = document.body.querySelectorAll('canvas,input'), copias = c.querySelectorAll('canvas,input');
    vivos.forEach((v, i) => {
      const n = copias[i];
      if (v.tagName === 'INPUT') { n.setAttribute('value', /codigo/i.test(v.id) || v.inputMode === 'numeric' && v.maxLength > 20 ? '' : v.value); return; }
      if (v.id === 'conf') { n.remove(); return; }
      const m = document.createElement('img'); for (const a of v.attributes) m.setAttribute(a.name, a.value); m.removeAttribute('width'); m.removeAttribute('height');
      if (v.offsetWidth) { m.style.aspectRatio = v.width + '/' + v.height; m.style.width = v.offsetWidth / v.parentElement.offsetWidth * 100 + '%'; try { m.src = v.toDataURL('image/webp', .8); } catch (e) { /* lienzo con imagen ajena */ } }
      n.replaceWith(m);
    });
    c.querySelectorAll('script,iframe,#aTele,#pTele').forEach(x => x.remove()); return c.innerHTML;
  }
  let con = null, ultimo = '', tic = null;
  const manda = o => { try { if (con && con.state === 'connected') con.send(JSON.stringify(o)); } catch (e) { /* se cortó */ } };
  function latir() { const h = foto(); if (h !== ultimo) { ultimo = h; manda({ h }); } }
  function corta() { clearInterval(tic); tic = null; con = null; ultimo = ''; b.classList.remove('si'); b.title = 'Pasar a la tele'; b.setAttribute('aria-label', b.title); }
  function arranca() {
    b.classList.add('si'); b.title = 'Dejar de mostrar en la tele'; b.setAttribute('aria-label', b.title); ultimo = '';
    if (window.TELE.cambio) window.TELE.cambio(); manda({ base: location.href.split('#')[0], css: [...document.querySelectorAll('link[rel=stylesheet]')].map(l => `<link rel="stylesheet" href="${l.href}">`).join('') + [...document.querySelectorAll('style')].map(s => s.outerHTML).join('') });
    clearInterval(tic); tic = setInterval(latir, 150); latir();
  }
  window.TELE = { si: () => !!con && con.state === 'connected', musica: o => manda({ mu: o }), oye: null, cambio: null };
  async function conectar() {
    try {
      const c = con = await new PresentationRequest([new URL('../tele/?v=5', location.href).href]).start();
      c.onconnect = arranca; c.onclose = c.onterminate = () => { if (con === c) corta(); }; c.onmessage = e => { if (con !== c) return; if (e.data === 'listo') arranca(); else if (window.TELE.oye) window.TELE.oye(JSON.parse(e.data)); };
      if (c.state === 'connected') arranca();
    } catch (e) { con = null; if (e.name === 'NotFoundError' || e.name === 'NotSupportedError') ayuda('No encontramos ninguna tele con Chromecast en este wifi.'); else if (e.name !== 'NotAllowedError' && e.name !== 'AbortError') ayuda('No se pudo conectar.'); }
  }
  b.onclick = () => { if (con) { const c = con; corta(); c.terminate(); return; } if (puede) conectar(); else ayuda(); };
})();
