/* Modelos de invitación. img: ajustes para la versión en imagen, que además lleva lugar y dirección. capas: [imagen, ancho %, x %, y %, {t: medir desde arriba, z, a: animación, r: giro}] sobre la primera pantalla. */
const TEMAS = (() => {
  const cumple = { tipo: 'cumple', sup: '¡Te invito a mi cumple!', si: '¡Sí, voy!', no: 'No puedo ir', venis: '¿Venís?', abrir: 'Tocá para abrir' };
  const adulto = { tipo: 'fiesta', si: '¡Sí, voy!', no: 'No puedo ir', venis: '¿Venís?', abrir: 'Tocá para abrir' };
  const pro = { tipo: 'evento', si: 'Confirmo', no: 'No podré asistir', venis: 'Confirmar asistencia', abrir: 'Tocá para abrir' };
  return {
    hadas: { ...cumple, nombre: 'Hadas del Bosque', cat: 'Infantiles', emoji: '🧚💜', musica: 'magica', fTit: 'Pac', fTxt: 'Pat',
      c: { pag: '#eaddf3', tit: '#a273c4', halo: '#fff', txt: '#5d4358', sup: '#7a5a8e', pil: '#e58fa3', card: '#fffdf8', cardB: '#e3cfee', cardT: '#5d4358', btn: '#8d5fb0', som: '#6f4790', s1: '#f0e2f8', s2: '#e4d0f1', s3: '#cdb2df', sello: '#d9778e' },
      capas: [['casa', 62, 19, 7], ['hada1', 50, -2, 8.5, { z: 2 }], ['hada2', 34, 66, 15, { z: 2, a: 'vuela' }], ['mari1', 8, 0, 0, { z: 4, a: 'mari' }], ['mari2', 6, 0, 0, { z: 4, a: 'mari b' }]],
      guir: 1, frente: 1, tarjeta: 'hada3', lluvia: ['#f3b8c8', '#d7c0ec', '#fff', '#fbe3a2', '#bcd8ee'],
      ej: { nombre: 'Olivia', edad: '6', lugar: 'Salón El Jardín', mensaje: 'Vení con ropa cómoda, ¡vamos a jugar y a buscar hadas en el jardín!' } },
    dinos: { ...cumple, nombre: 'Dinosaurios', cat: 'Infantiles', emoji: '🦕💚', musica: 'alegre', fTit: 'Bal', fTxt: 'Pat',
      c: { pag: '#dfeccb', tit: '#d9692e', halo: '#fff', txt: '#40472d', sup: '#4f6a3a', pil: '#4d8a4a', card: '#fffdf4', cardB: '#cfdca0', cardT: '#40472d', btn: '#4d7f3f', som: '#355c2a', s1: '#e6efc9', s2: '#d3e2ab', s3: '#a9c67d', sello: '#d9692e' },
      capas: [['dino', 62, 2, 9, { z: 2, a: 'salta' }], ['dinito', 34, 64, 8, { z: 2, a: 'salta b' }], ['huevo', 15, 60, 24, { a: 'tiembla' }], ['vuela', 26, 66, 45, { a: 'vuela' }]],
      guir: 1, frente: 1, tarjeta: 'huevo', lluvia: ['#8fb573', '#f2b66d', '#fff', '#8cc4d6', '#e88f9c'],
      ej: { nombre: 'Benicio', edad: '5', lugar: 'Pelotero La Selva', mensaje: '¡Vení a rugir con nosotros! Habrá búsqueda de huevos de dinosaurio.' } },
    espacio: { ...cumple, nombre: 'Espacial', cat: 'Infantiles', emoji: '🚀⭐', musica: 'pop', fTit: 'Bal', fTxt: 'Pat',
      c: { pag: '#2b2060', tit: '#ffd97a', halo: '#2f2560', txt: '#fff', sup: '#e9defc', pil: '#d95f63', card: '#fbf9ff', cardB: '#b9aee0', cardT: '#3a2f68', btn: '#6a4bb0', som: '#4a3190', s1: '#d6cdf0', s2: '#c3b6e8', s3: '#8f7fc8', sello: '#e8a23c', deTarj: '#6a4bb0' },
      capas: [['cohete', 34, 4, 27, { a: 'sube' }], ['ovni', 27, 66, 40, { a: 'vuela' }], ['planeta', 28, 70, 24, { a: 'tiembla' }], ['astro', 40, 38, 8, { z: 4, a: 'salta' }]],
      guir: 1, frente: 1, tarjeta: 'cohete', lluvia: ['#ffd97a', '#fff', '#f7b7c8', '#9fd8c4', '#c9b8f2'],
      ej: { nombre: 'Joaquín', edad: '7', lugar: 'Club Social', mensaje: 'Tripulación: traigan muchas ganas de jugar. ¡Despegamos puntuales!' } },
    perritos: { ...cumple, nombre: 'Perrito Salchicha', cat: 'Infantiles', emoji: '🐶🎈', musica: 'alegre', fTit: 'Pac', fTxt: 'Pat',
      c: { pag: '#dceef0', tit: '#d8577f', halo: '#fff', txt: '#54392f', sup: '#3e7d74', pil: '#33877b', card: '#fffdf9', cardB: '#f7cbd9', cardT: '#54392f', btn: '#c0456d', som: '#923050', s1: '#fde3ea', s2: '#fbd0dc', s3: '#eda9bd', sello: '#4fa99b' },
      capas: [['globo1', 13, 8, 31, { a: 'vuela' }], ['globo2', 12, 21, 36, { a: 'vuela b' }], ['globo3', 11, 80, 38, { a: 'vuela' }], ['perro', 78, 9, 9, { z: 2, a: 'menea' }]],
      guir: 1, frente: 1, tarjeta: 'cara', lluvia: ['#f4a3bd', '#9fd9cd', '#ffd98a', '#fff'],
      ej: { nombre: 'Catalina', edad: '4', lugar: 'En casa', mensaje: 'Habrá torta, juegos y muchos mimos para el perrito.' } },
    flores: { ...adulto, nombre: 'Flores en acuarela', cat: 'Adultos', emoji: '🌸', musica: 'magica', fTit: 'Vib', fTxt: 'Gar', alto: 1.18, top: 32,
      c: { pag: '#fbf1ea', tit: '#a5596b', halo: '#fffaf4', txt: '#5a4540', sup: '#7a6352', pil: '#a5596b', card: '#fffdfa', cardB: '#ead2c6', cardT: '#5a4540', btn: '#94505f', som: '#6f3643', s1: '#f7e6df', s2: '#f1d8cf', s3: '#d9b3a6', sello: '#b98a3c' },
      capas: [['ramo1', 104, -2, -3, { t: 1, a: 'mece' }], ['copas', 30, 35, 17], ['ramo2', 112, -6, -3, { z: 2, a: 'viento' }]],
      img: { top: 30, capas: { copas: [24, 38, 14] } }, tarjeta: 'copas', lluvia: ['#eec1c4', '#f3d0bd', '#d9b9d8', '#fff'], sugeridos: ['Mis 15', '¡Nos casamos!', 'Mi cumpleaños', '¡Cumplo 50!', 'Baby shower', 'Bautismo', 'Aniversario'],
      ej: { titulo: '¡Nos casamos!', nombre: 'Lucía y Martín', lugar: 'Quinta Los Tilos', mensaje: 'Queremos compartir este día con las personas que más queremos.' } },
    noche: { ...adulto, nombre: 'Noche de fiesta', cat: 'Adultos', emoji: '🪩✨', musica: 'pop', fTit: 'Shr', fTxt: 'Qui', alto: 1.2, top: 32,
      c: { pag: '#3a1440', tit: '#f7d488', halo: '#3a1440', txt: '#fff', sup: '#f6d3ee', pil: '#c04a80', card: '#fff9fd', cardB: '#d9a8d0', cardT: '#451a4a', btn: '#8d3577', som: '#642253', s1: '#6b2c70', s2: '#582060', s3: '#a65fa8', sello: '#d9a441', deTarj: '#8d3577' },
      capas: [['bola', 36, 32, -2, { t: 1, a: 'gira' }], ['copas', 42, 29, 11, { z: 2, a: 'brinda' }]],
      img: { capas: { copas: [34, 33, 2] } }, guir: 1, frente: 1, tarjeta: 'copas', lluvia: ['#f3c86b', '#e58fb5', '#b48be0', '#fff'], sugeridos: ['¡Cumplo 40!', '¡Mis 18!', 'Fiesta sorpresa', 'Despedida de soltera', '¡Me recibí!', 'Fin de año'],
      ej: { titulo: '¡Cumplo 40!', nombre: 'Caro', lugar: 'Terraza Alma', mensaje: 'Traé zapatos cómodos: se baila hasta tarde.' } },
    asado: { ...adulto, nombre: 'Asado con amigos', cat: 'Adultos', emoji: '🔥🍷', musica: 'alegre', fTit: 'Bru', fTxt: 'Pat',
      c: { pag: '#f8d8ae', tit: '#a63d2a', halo: '#fff8ea', txt: '#4a3228', sup: '#6b4a30', pil: '#a63d2a', card: '#fffaf0', cardB: '#ecc99a', cardT: '#4a3228', btn: '#93402c', som: '#692a1b', s1: '#f3dfbb', s2: '#ecd0a0', s3: '#c9a26a', sello: '#a63d2a' },
      capas: [['parrilla', 66, 3, 8, { z: 1 }], ['vino', 28, 69, 8.5, { z: 2, a: 'brinda' }]],
      guir: 1, frente: 1, tarjeta: 'vino', lluvia: ['#ffc35a', '#f59b7a', '#fff', '#a3b983'], sugeridos: ['¡Asado en casa!', '¡Festejo mi cumple!', 'Reencuentro de amigos', 'Día del Amigo', 'Despedida de año'],
      ej: { titulo: '¡Festejo mi cumple!', nombre: 'Diego', lugar: 'En casa', mensaje: 'Yo pongo el asado. Ustedes traigan hambre y buena onda.' } },
    empresa: { ...pro, nombre: 'Evento de empresa', cat: 'Profesionales', emoji: '', musica: '', fTit: 'Mo8', fTxt: 'Mon', alto: 1.15, top: 24, max: 50, dosLineas: 1,
      c: { pag: '#16305a', tit: '#fff', halo: '', txt: '#fff', sup: '#e8c88a', pil: '#d9b36a', card: '#fff', cardB: '#d3dbe8', cardT: '#1f2d45', btn: '#1f4376', som: '#122a4e', s1: '#24487c', s2: '#1c3b69', s3: '#d9b36a', sello: '#d9b36a', deTarj: '#1f4376' },
      capas: [], lluvia: [], linea: 1, lTit: 'Tu empresa', lNom: 'Nombre del evento',
      ej: { titulo: 'Estudio Norte', nombre: 'Encuentro anual de clientes', lugar: 'Hotel Central, salón Azul', mensaje: 'Presentamos las novedades del año. Al finalizar, compartimos un brindis.' } },
    inauguracion: { ...pro, nombre: 'Inauguración', cat: 'Profesionales', emoji: '✨', musica: '', fTit: 'Ser', fTxt: 'Mon', alto: 1.15, top: 26, max: 56, dosLineas: 1,
      c: { pag: '#faf0e5', tit: '#96462c', halo: '', txt: '#4d3a30', sup: '#66714f', pil: '#96462c', card: '#fffdf9', cardB: '#e8cdb9', cardT: '#4d3a30', btn: '#96462c', som: '#6d2f1b', s1: '#f0dcc8', s2: '#e9ceb5', s3: '#cfa27f', sello: '#96462c' },
      capas: [['hoja1', 44, -8, -2, { t: 1, a: 'mece' }], ['hoja2', 46, 62, 24, { a: 'viento' }], ['mono', 104, -2, 12, { z: 2 }]],
      img: { top: 18, capas: { mono: [104, -2, 5] } }, tarjeta: '', lluvia: ['#dd8b68', '#c0caad', '#fff'], lTit: '¿Qué anunciás?', lNom: 'Nombre del negocio', sugeridos: ['¡Abrimos!', 'Gran inauguración', 'Nueva sucursal', 'Lanzamiento'],
      ej: { titulo: 'Gran inauguración', nombre: 'Panadería La Espiga', lugar: 'Av. San Martín 450', mensaje: 'Te esperamos con algo rico y un descuento especial para vecinos.' } },
  };
})();
const FUENTES = { Pac: 'pacifico', Pat: 'patrick-hand', Bal: 'baloo', Vib: 'vibes', Gar: 'garamond', Shr: 'shrikhand', Qui: 'quick', Bru: 'brush', Mo8: 'mont8', Mon: 'mont', Ser: 'serif' };
if (typeof module === 'object') module.exports = { TEMAS, FUENTES };
