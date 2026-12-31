// Temas y buscador de los imprimibles. En "Todo" se ven todos los productos (pedido de Yani: nada escondido).
(function () {
  var grupos = [].slice.call(document.querySelectorAll('.grupo')), temas = document.querySelector('.temas');
  // Barra finita con los mismos temas: aparece arriba cuando los cuadros grandes ya quedaron atrás.
  var barra = document.createElement('div'); barra.className = 'barra';
  barra.appendChild(temas.querySelector('.wrap').cloneNode(true)); barra.querySelectorAll('small').forEach(function (s) { s.remove() });
  document.body.appendChild(barra);
  var chips = [].slice.call(document.querySelectorAll('.temas button, .barra button'));
  var buscar = document.getElementById('buscar'), nada = document.getElementById('nada'), perso = document.querySelector('#pdf .perso');
  var cat = '';
  var limpio = function (s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '') };
  var textos = new Map();
  grupos.forEach(function (g) {
    var tema = limpio(g.querySelector('.gt').textContent);
    g.querySelectorAll('.book').forEach(function (b) { textos.set(b, tema + ' ' + limpio(b.querySelector('.txt').textContent)) });
  });
  function pintar() {
    var q = limpio(buscar.value.trim()).split(/\s+/).filter(Boolean), total = 0;
    grupos.forEach(function (g) {
      var todos = [].slice.call(g.querySelectorAll('.book')), n = 0;
      todos.forEach(function (b) {
        var va = (q.length || !cat || cat === g.id) && q.every(function (w) { return textos.get(b).indexOf(w) >= 0 });
        if (va) n++;
        b.hidden = !va;
      });
      g.hidden = !n; total += n;
    });
    chips.forEach(function (c) { c.setAttribute('aria-pressed', String(!q.length && c.dataset.cat === cat)) });
    nada.hidden = total > 0; perso.hidden = q.length > 0;
    // Con un tema elegido, los productos van primero y el aviso de personalizados al final.
    var lugar = cat ? nada : document.getElementById('cumples'); if (perso.nextElementSibling !== lugar) lugar.before(perso);
  }
  // Se mueve solo la fila de la barra, no la página.
  function centrar() {
    var w = barra.firstChild, a = w.querySelector('[aria-pressed=true]');
    if (a) w.scrollLeft = a.offsetLeft - w.offsetLeft - (w.clientWidth - a.offsetWidth) / 2;
  }
  function verBarra() {
    var fin = document.getElementById('pdf').getBoundingClientRect().bottom;
    barra.classList.toggle('ver', temas.getBoundingClientRect().bottom < barra.offsetHeight && fin > 80);
  }
  addEventListener('scroll', verBarra, { passive: true }); addEventListener('resize', verBarra);
  function elegir(c) { cat = c; buscar.value = ''; pintar() }
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      elegir(c.dataset.cat);
      var y = temas.nextElementSibling.getBoundingClientRect().top + scrollY - barra.offsetHeight - 14;
      if (scrollY > y || temas.contains(c)) scrollTo({ top: y, behavior: 'instant' });
      centrar();
    });
  });
  buscar.addEventListener('input', pintar);
  // Los links directos a un producto o a un tema lo muestran aunque haya un tema elegido.
  function hash() {
    var e = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    var g = e && e.closest('.grupo'); if (!g) return;
    elegir(''); e.scrollIntoView({ behavior: 'instant' });
  }
  pintar(); hash(); verBarra(); addEventListener('hashchange', hash);
})();
