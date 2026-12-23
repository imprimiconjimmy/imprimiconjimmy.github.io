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
      num.textContent = '📷 ' + (i + 1) + ' / ' + r.children.length;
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
  function agrandar(fotos, n, pagina) {
    var riel = document.createElement('div');
    riel.className = 'riel'; riel.tabIndex = 0;
    fotos.forEach(function (f) { var g = new Image(); g.loading = 'lazy'; g.alt = f.alt; g.src = f.src; riel.append(g) });
    vf.replaceChildren(riel); visor.classList.toggle('pag', !!pagina);
    visor.showModal(); armar(vf)(n); riel.focus();
  }
  document.querySelectorAll('.prods .fotos').forEach(function (f) {
    armar(f);
    f.querySelector('.riel').addEventListener('click', function (e) {
      if (e.target.tagName !== 'IMG') return;
      var fotos = [].slice.call(this.children);
      agrandar(fotos.map(function (o) { return { src: o.dataset.g, alt: o.alt } }), fotos.indexOf(e.target));
    });
  });
  visor.querySelector('.x').addEventListener('click', function () { visor.close() });
  visor.addEventListener('click', function (e) { if (e.target === visor) visor.close() });

  // "Mirá por dentro": páginas de muestra del PDF.
  var ad = document.getElementById('adentro'), grilla = ad.querySelector('.ad-g'), comprar = null;
  document.querySelectorAll('.dentro').forEach(function (b) {
    b.addEventListener('click', function () {
      var t = b.closest('.book'), nombre = t.querySelector('h3').textContent, pags = [];
      for (var i = 1; i <= +b.dataset.n; i++) pags.push({ src: 'img/dentro/' + t.id + '/' + i + '.webp', alt: nombre + ', página de muestra ' + i });
      comprar = t.querySelector('[data-comprar]');
      document.getElementById('ad-n').textContent = nombre;
      document.getElementById('ad-p').textContent = t.querySelector('.pr').textContent;
      grilla.replaceChildren.apply(grilla, pags.map(function (p, n) {
        var c = document.createElement('button'), g = new Image();
        c.type = 'button'; g.loading = 'lazy'; g.alt = p.alt; g.src = p.src; c.append(g);
        c.addEventListener('click', function () { agrandar(pags, n, true) });
        return c;
      }));
      ad.showModal(); ad.querySelector('.ad-h').scrollTop = 0;
    });
  });
  document.getElementById('ad-x').addEventListener('click', function () { ad.close() });
  ad.addEventListener('click', function (e) { if (e.target === ad) ad.close() });
  document.getElementById('ad-b').addEventListener('click', function () { ad.close(); comprar.click() });
})();
