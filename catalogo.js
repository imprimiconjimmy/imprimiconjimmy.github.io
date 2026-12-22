// Temas, buscador y "Ver más" de los imprimibles.
(function () {
  var grupos = [].slice.call(document.querySelectorAll('.grupo')), chips = [].slice.call(document.querySelectorAll('.temas button'));
  var buscar = document.getElementById('buscar'), nada = document.getElementById('nada'), perso = document.querySelector('#pdf .perso');
  var cat = '', abiertos = {};
  var limpio = function (s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '') };
  // Cuántos se ven por tema antes de "Ver más": una fila en compu, dos en tablet, dos productos en celular.
  var tope = function () { return innerWidth > 980 ? 3 : innerWidth > 620 ? 4 : 2 };
  var textos = new Map();
  grupos.forEach(function (g) {
    var tema = limpio(g.querySelector('.gt').textContent);
    g.querySelectorAll('.book').forEach(function (b) { textos.set(b, tema + ' ' + limpio(b.querySelector('.txt').textContent)) });
  });
  function pintar() {
    var q = limpio(buscar.value.trim()).split(/\s+/).filter(Boolean), total = 0;
    grupos.forEach(function (g) {
      var todos = [].slice.call(g.querySelectorAll('.book')), n = 0, max = q.length || cat || abiertos[g.id] ? Infinity : tope();
      todos.forEach(function (b) {
        var va = (q.length || !cat || cat === g.id) && q.every(function (w) { return textos.get(b).indexOf(w) >= 0 });
        if (va) n++;
        b.hidden = !va || n > max;
      });
      g.hidden = !n; total += n;
      var mas = g.querySelector('.mas'); mas.hidden = n <= max;
      mas.innerHTML = '<span data-l="es">Ver los ' + n + '</span><span data-l="en">See all ' + n + '</span>';
    });
    chips.forEach(function (c) { c.setAttribute('aria-pressed', String(!q.length && c.dataset.cat === cat)) });
    nada.hidden = total > 0; perso.hidden = q.length > 0;
    // Con un tema elegido, los productos van primero y el aviso de personalizados al final.
    var lugar = cat ? nada : document.getElementById('cumples'); if (perso.nextElementSibling !== lugar) lugar.before(perso);
  }
  function elegir(c) { cat = c; buscar.value = ''; pintar() }
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      elegir(c.dataset.cat);
      c.scrollIntoView({ block: 'nearest', inline: 'center' });
      var barra = document.querySelector('.temas'), y = barra.nextElementSibling.getBoundingClientRect().top + scrollY - barra.offsetHeight - 14;
      if (scrollY > y) scrollTo({ top: y, behavior: 'instant' });
    });
  });
  grupos.forEach(function (g) { g.querySelector('.mas').addEventListener('click', function () { abiertos[g.id] = true; pintar() }) });
  buscar.addEventListener('input', pintar);
  addEventListener('resize', pintar);
  // Los links directos a un producto o a un tema lo muestran aunque esté plegado.
  function hash() {
    var e = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    var g = e && e.closest('.grupo'); if (!g) return;
    abiertos[g.id] = true; elegir(''); e.scrollIntoView({ behavior: 'instant' });
  }
  pintar(); hash(); addEventListener('hashchange', hash);
})();
