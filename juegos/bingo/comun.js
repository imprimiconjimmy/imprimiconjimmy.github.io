/* Lo que comparten la pantalla de quien dirige y el cartón de cada invitado. */
const API = 'https://script.google.com/macros/s/AKfycbzSiVwZQIY6q-6s69mKwDqDL1k0qU9mfZB2YlycLJl1MFBLyzIrCSmiTZGbjw5QhoUt/exec'; // URL del servidor de juegos. Vacía = solo versión corta.
const $ = i => document.getElementById(i);
function azar(s) { // mismo texto, mismo cartón en cualquier celular
  let h = 1779033703; for (const c of s) { h = Math.imul(h ^ c.charCodeAt(0), 3432918353); h = h << 13 | h >>> 19; }
  return () => { h |= 0; h = h + 0x6D2B79F5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
function mezclar(n, s) { const a = [...Array(n).keys()], r = azar(s); for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const carton = (sala, num, total, casillas) => mezclar(total, sala + '-' + num).slice(0, casillas);
function lineas(marcas) { // marcas: booleanos en orden de lectura
  const n = Math.sqrt(marcas.length); let l = 0;
  for (let i = 0; i < n; i++) { let f = true, c = true; for (let j = 0; j < n; j++) { f = f && marcas[i * n + j]; c = c && marcas[j * n + i]; } l += f + c; }
  return l;
}
function disp() { let d = guardado('juegos_disp'); if (!d) { d = [...crypto.getRandomValues(new Uint8Array(12))].map(x => x.toString(16).padStart(2, '0')).join(''); guardar('juegos_disp', d); } return d; }
function guardado(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
function guardar(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* modo privado: se juega igual */ } }
async function servidor(d) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 25000);
  try { const r = await fetch(API, { method: 'POST', body: JSON.stringify({ ...d, disp: disp() }), signal: c.signal }); return await r.json(); }
  catch (e) { return { error: 'No hay conexión. Fijate el wifi o los datos y probá de nuevo.', red: true }; } finally { clearTimeout(t); }
}
function festejo() { for (let i = 0; i < 70; i++) { const p = document.createElement('i'); p.className = 'papel'; p.style.cssText = `left:${Math.random() * 100}vw;background:${['#ffd23f', '#3be8d0', '#ff5fa2', '#ff8a3d', '#fff'][i % 5]};animation-delay:${Math.random() * 1.3}s`; document.body.append(p); setTimeout(() => p.remove(), 4600); } }
