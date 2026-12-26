/* Dibuja la primera pantalla de la invitación como imagen de 1080×1920, para estados e historias. */
async function dibujarInvitacion(tema, D, muestra) {
  const T = TEMAS[tema], C = T.c, W = 1080, H = 1920;
  const cargar = n => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = `../${tema}/img/${n}.webp`; });
  const G = T.img || {};
  const capas = T.capas.filter(k => !/mari/.test(k[4] && k[4].a || '')).map(k => G.capas && G.capas[k[0]] ? [k[0], ...G.capas[k[0]], k[4]] : k);
  const nombres = ['fondo', ...(T.guir ? ['guirnalda'] : []), ...(T.frente ? ['frente'] : []), ...capas.map(k => k[0])], I = {};
  await Promise.all([...nombres.map(async n => { I[n] = await cargar(n); }),
    ...[T.fTit, T.fTxt].map(async f => { document.fonts.add(await new FontFace(f, `url(../fuentes/${FUENTES[f]}.woff2)`).load()); })]);
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const e = Math.max(W / I.fondo.width, H / I.fondo.height), fh = I.fondo.height * e, fw = I.fondo.width * e;
  g.drawImage(I.fondo, (W - fw) / 2, H - fh, fw, fh);
  if (T.guir) g.drawImage(I.guirnalda, -20, 0, W + 40, (W + 40) * I.guirnalda.height / I.guirnalda.width);
  const poner = ([n, w, x, y, o = {}]) => { const an = w * W / 100, al = an * I[n].height / I[n].width; g.drawImage(I[n], x * W / 100, o.t ? y * H / 100 : H - y * H / 100 - al, an, al); };
  const z = k => (k[4] && k[4].z) || 1;
  capas.filter(k => z(k) < 3).sort((a, b) => z(a) - z(b)).forEach(poner);
  if (T.frente) { const al = (W + 40) * I.frente.height / I.frente.width; g.drawImage(I.frente, -20, H - al + 8, W + 40, al); }
  capas.filter(k => z(k) >= 3).forEach(poner);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  const linea = (s, y, tam, fam, col, borde) => {
    let t = tam; do { g.font = `${t}px ${fam}`; t -= 2; } while (g.measureText(s).width > 960 && t > 28);
    if (C.halo) { g.strokeStyle = C.halo; g.lineWidth = borde; g.strokeText(s, W / 2, y); }
    g.fillStyle = col; g.fillText(s, W / 2, y); return t;
  };
  const partir = (s, tam) => { // hasta 3 renglones parejos para los nombres largos
    g.font = `${tam}px ${T.fTit}`; const p = s.split(' '); if (g.measureText(s).width <= 940 || p.length < 2) return [s];
    for (const n of [2, 3]) { const max = Math.max(...p.map(x => x.length), s.length / n * 1.2), r = ['']; p.forEach(x => { const u = r.length - 1; (r[u] + ' ' + x).trim().length <= max ? r[u] = (r[u] + ' ' + x).trim() : r.push(x); }); if (n === 3 || r.length <= 2 && (!T.dosLineas || r.every(x => g.measureText(x).width <= 960))) return r; }
  };
  let y = H * (G.top || T.top || 11) / 100 + 40;
  linea(D.titulo || T.sup || '', y, 80, T.fTxt, C.sup, 14);
  let tam = (T.max || 74) * 2.6, ren = [D.nombre];
  g.font = `${tam}px ${T.fTit}`; const largo = g.measureText(D.nombre).width;
  if (!T.dosLineas && largo > 1700 && / /.test(D.nombre)) tam = 118;
  if (T.dosLineas || tam === 118) ren = partir(D.nombre, tam); y += 62;
  ren.forEach(s => { y += tam * .58; linea(s, y, tam, T.fTit, C.tit, 22); y += tam * .58; });
  if (T.linea) { g.fillStyle = C.pil; g.fillRect(W / 2 - 95, y + 28, 190, 7); y += 40; }
  if (D.edad) { const s = `Cumplo ${D.edad}`; g.font = `68px ${T.fTxt}`; const w = g.measureText(s).width + 110; y += 24; g.fillStyle = C.pil; g.strokeStyle = '#fff'; g.lineWidth = 8; g.beginPath(); g.roundRect(W / 2 - w / 2, y, w, 104, 52); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.fillText(s, W / 2, y + 54); y += 110; }
  y += 66;
  [INV.fechaLarga(D.fecha), INV.horario(D), D.lugar, D.direccion].filter(Boolean).forEach((s, i) => { linea(s, y, i ? 54 : 62, T.fTxt, C.txt, 13); y += 72; });
  if (muestra) { g.font = '34px Mon'; g.fillStyle = '#43303fdd'; const w = g.measureText('Invitación de muestra').width + 50; g.beginPath(); g.roundRect(24, 24, w, 58, 29); g.fill(); g.fillStyle = '#fff'; g.fillText('Invitación de muestra', 24 + w / 2, 54); }
  return new Promise(ok => c.toBlob(ok, 'image/jpeg', .92));
}
