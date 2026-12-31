/* Invitaciones: los datos viajan dentro del link (después del #), nunca pasan por un servidor. */
const INV = (() => {
  const CAMPOS = ['nombre', 'edad', 'fecha', 'desde', 'hasta', 'lugar', 'direccion', 'tel', 'limite', 'mensaje', 'titulo', 'musica'];
  const LARGO = { nombre: 40, edad: 3, fecha: 10, desde: 5, hasta: 5, lugar: 50, direccion: 90, tel: 20, limite: 10, mensaje: 160, titulo: 34, musica: 10 };
  const MUSICAS = { magica: 'Cajita mágica', alegre: 'Alegre acústica', pop: 'Pop para bailar', no: 'Sin música' }; // '' = la del modelo
  const ABC = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'; // sin - ni _ para que WhatsApp no corte el link
  function limpiar(d) {
    const o = {};
    CAMPOS.forEach(k => { o[k] = String((d && d[k]) || '').trim().slice(0, LARGO[k]); });
    ['fecha', 'limite'].forEach(k => { if (!/^\d{4}-\d\d-\d\d$/.test(o[k]) || isNaN(new Date(o[k] + 'T12:00'))) o[k] = ''; });
    ['desde', 'hasta'].forEach(k => { if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(o[k])) o[k] = ''; });
    if (!Object.hasOwn(MUSICAS, o.musica)) o.musica = '';
    return o;
  }
  // La música que suena: la elegida, o la del modelo si no eligieron ('' si no hay)
  const cancion = (d, t) => d.musica === 'no' ? '' : d.musica || (t && t.musica) || '';
  function codificar(d) {
    const o = limpiar(d), b = new TextEncoder().encode(CAMPOS.filter(k => k !== 'musica' || o.musica).map(k => o[k].replace(/[\x1f]/g, ' ')).join('\x1f'));
    let n = 1n, s = '';
    b.forEach(x => { n = n * 256n + BigInt(x); });
    while (n > 0n) { s = ABC[Number(n % 62n)] + s; n /= 62n; }
    return s;
  }
  function leer(s) {
    if (!/^[0-9A-Za-z]{4,1400}$/.test(s || '')) return null;
    try {
      let n = 0n; const b = [];
      for (const c of s) n = n * 62n + BigInt(ABC.indexOf(c));
      while (n > 1n) { b.unshift(Number(n % 256n)); n /= 256n; }
      const v = new TextDecoder('utf-8', { fatal: true }).decode(new Uint8Array(b)).split('\x1f');
      if (v.length < 10 || v.length > CAMPOS.length) return null; // los primeros links no traían título
      const d = {}; CAMPOS.forEach((k, i) => { d[k] = v[i] || ''; });
      const o = limpiar(d);
      return o.nombre && o.fecha ? o : null;
    } catch (e) { return null; }
  }
  const mayus = s => s.charAt(0).toUpperCase() + s.slice(1);
  const fechaLarga = f => f ? mayus(new Date(f + 'T12:00').toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '')) : '';
  const horario = d => !d.desde ? '' : d.hasta ? `de ${d.desde} a ${d.hasta} h` : `a las ${d.desde} h`;
  // Celulares argentinos: acepta 11 2345-6789, 011 15..., +54 9 11...
  function telefono(t) {
    const mas = /^\s*(\+|00)/.test(t); let n = String(t || '').replace(/\D/g, '').replace(/^00/, '');
    if (mas && !n.startsWith('54')) return n.length >= 8 ? n : '';
    if (n.startsWith('54') && n.length > 11) n = n.slice(2);
    if (n.startsWith('9') && n.length === 11) n = n.slice(1);
    n = n.replace(/^0/, '');
    if (n.length === 12) n = n.replace(/^(\d{2,4})15(\d{6,8})$/, (m, a, b) => a.length + b.length === 10 ? a + b : m);
    return n.length === 10 ? '549' + n : '';
  }
  function ejemplo() {
    const f = new Date(Date.now() + 24 * 864e5); while (f.getDay() !== 6) f.setDate(f.getDate() + 1);
    const iso = x => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
    const l = new Date(f); l.setDate(l.getDate() - 4);
    return { fecha: iso(f), limite: iso(l) };
  }
  /* Activación: el servidor firma una huella de la invitación si el número de compra es válido. */
  const API = 'https://script.google.com/macros/s/AKfycbzSiVwZQIY6q-6s69mKwDqDL1k0qU9mfZB2YlycLJl1MFBLyzIrCSmiTZGbjw5QhoUt/exec';
  async function servidor(d) { const r = await fetch(API, { method: 'POST', body: JSON.stringify(d) }); return r.json(); }
  async function huella(tema, datos) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(tema + '#' + datos)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 40); }
  return { MUSICAS, cancion, API, servidor, huella, CAMPOS, LARGO, limpiar, codificar, leer, fechaLarga, horario, telefono, ejemplo };
})();
