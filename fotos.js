// Carrusel de fotos: se desliza con el dedo o con las flechas; tocar una foto la agranda.
(function () {
  function armar(f) {
    var r = f.querySelector('.riel');
    if (r.children.length < 2) return function () {};
    var ant = document.createElement('button'), sig = document.createElement('button'), num = document.createElement('span');
    ant.type = sig.type = 'button'; ant.className = 'fl ant'; sig.className = 'fl sig'; num.className = 'num';
    ant.textContent = '‹'; sig.textContent = '›';
    ant.setAttribute('aria-label', 'Foto anterior'); sig.setAttribute('aria-label', 'Foto siguiente');
    f.append(ant, sig, num);
    var i = 0;
    function ver() {
      i = Math.max(0, Math.min(r.children.length - 1, Math.round(r.scrollLeft / (r.clientWidth || 1))));
      num.textContent = (i + 1) + ' / ' + r.children.length;
      ant.disabled = i === 0; sig.disabled = i === r.children.length - 1;
      if (i > 0 && r.children[i + 1]) r.children[i + 1].loading = 'eager';
    }
    function ir(n, seco) { r.scrollTo({ left: n * r.clientWidth, behavior: seco || matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth' }) }
    ant.addEventListener('click', function () { ir(i - 1) });
    sig.addEventListener('click', function () { ir(i + 1) });
    r.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); ir(i + (e.key === 'ArrowRight' ? 1 : -1)) }
    });
    r.addEventListener('scroll', ver, { passive: true });
    // Al acercarse a la foto se adelanta la segunda, para que el primer pase no quede en blanco.
    f.addEventListener('pointerenter', function () { if (r.children[1]) r.children[1].loading = 'eager' });
    ver();
    return function (n) { ir(n, true); ver() };
  }
  var visor = document.getElementById('visor'), vf = visor.querySelector('.fotos');
  document.querySelectorAll('.prods .fotos').forEach(function (f) {
    armar(f);
    f.querySelector('.riel').addEventListener('click', function (e) {
      if (e.target.tagName !== 'IMG') return;
      var fotos = [].slice.call(this.children), riel = document.createElement('div');
      riel.className = 'riel'; riel.tabIndex = 0;
      fotos.forEach(function (o) {
        var g = new Image(1200, 1200); g.loading = 'lazy'; g.alt = o.alt; g.src = o.dataset.g; riel.append(g);
      });
      vf.replaceChildren(riel);
      visor.showModal();
      armar(vf)(fotos.indexOf(e.target)); riel.focus();
    });
  });
  visor.querySelector('.x').addEventListener('click', function () { visor.close() });
  visor.addEventListener('click', function (e) { if (e.target === visor) visor.close() });
})();
