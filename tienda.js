// Compra directa: pide el mail, crea el pago en Mercado Pago y lleva a pagar.
(function () {
  var $ = function (i) { return document.getElementById(i) }, caja = $('caja'), cat = null, prod = null;
  var en = function () { return document.documentElement.lang === 'en' };
  var pesos = function (n) { return '$' + String(n).replace(/\B(?=(\d{3})+$)/g, '.') };
  var T = {
    mal: ['Revisá el mail, parece que tiene un error.', 'Please check the email address.'],
    dif: ['Los dos mails no son iguales.', "The two emails don't match."],
    red: ['No pudimos abrir el pago. Probá de nuevo o comprá por Mercado Libre.', "We couldn't open the payment. Try again or buy on Mercado Libre."]
  };
  function error(k) { $('caja-e').textContent = !k ? '' : T[k] ? T[k][en() ? 1 : 0] : k }
  function cargar() { return cat ? Promise.resolve(cat) : fetch('tienda.json', { cache: 'no-cache' }).then(function (r) { return r.json() }).then(function (c) { return cat = c }) }
  document.querySelectorAll('[data-comprar]').forEach(function (b) {
    b.addEventListener('click', function () {
      cargar().then(function (c) {
        prod = c.productos.find(function (p) { return p.id === b.dataset.comprar });
        $('caja-n').textContent = prod.nombre; $('caja-p').textContent = pesos(prod.precio); $('caja-i').src = prod.img;
        error(); caja.showModal(); $('m1').focus();
      }).catch(function () { location.reload() });
    });
  });
  ['m1', 'm2'].forEach(function (i) { $(i).addEventListener('input', function () { error() }) });
  $('caja-x').addEventListener('click', function () { caja.close() });
  caja.querySelector('form').addEventListener('submit', function (ev) {
    ev.preventDefault();
    var a = $('m1').value.trim(), b = $('m2').value.trim(), btn = $('caja-b');
    if (!/^[A-Za-z0-9][A-Za-z0-9._%+-]*@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$/.test(a)) { error('mal'); $('m1').focus(); return }
    if (a.toLowerCase() !== b.toLowerCase()) { error('dif'); $('m2').focus(); return }
    error(); btn.disabled = true;
    // text/plain evita el preflight CORS, que Apps Script no responde.
    fetch(cat.api, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ id: prod.id, mail: a }) })
      .then(function (r) { return r.json() })
      .then(function (d) {
        if (!d.url) { error(d.error || 'red'); btn.disabled = false; return }
        location.href = d.url;
      }).catch(function () { error('red'); btn.disabled = false });
  });
  window.addEventListener('pageshow', function () { $('caja-b').disabled = false });
})();
