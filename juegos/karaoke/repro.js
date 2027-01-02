/* Escenario del karaoke: un solo reproductor (YouTube o Spotify) ubicado encima de #escenario.
   Lo usan la pantalla principal y la tele (../tele/). Vive fuera de <body> para que el redibujado de la tele no lo toque.
   El reproductor siempre se ve entero: no se tapa, no se saltean ni se bloquean propagandas. */
window.Repro = (() => {
  let caja, cYt, cSp, yt = null, sp = null, o = null, n = 0, i = 0, estado = '', reloj = null, desde = 0, pos = 0, dur = 0, mudo = 0, t0 = 0, avisado = false, spUri = '', spPaus = true, tPos = 0, irA = null, tSalto = 0; // irA: Spotify pierde los saltos hechos en pausa, así que se salta recién cuando ya está sonando
  const ahora = () => pos + (mudo || spPaus ? 0 : Math.min(5, (Date.now() - tPos) / 1000));
  const R = { avisa: () => {}, orden };
  const dice = (e, x) => R.avisa({ e, n, ...x });
  const guion = (id, src) => { if (document.getElementById(id)) return; const s = document.createElement('script'); s.id = id; s.src = src; document.documentElement.append(s); };
  function armar() {
    if (caja) return; caja = document.createElement('div'); caja.id = 'repro';
    caja.style.cssText = 'position:fixed;left:0;top:0;width:320px;height:200px;z-index:5;border-radius:18px;overflow:hidden;background:#12062a;visibility:hidden';
    caja.innerHTML = '<div style="position:absolute;inset:0"><div id="kYt"></div></div><div style="position:absolute;inset:0;display:none;align-items:center;justify-content:center"><div style="width:min(560px,94%)"><div id="kSp"></div></div></div>';
    [cYt, cSp] = caja.children; document.documentElement.append(caja); setInterval(ubicar, 200); setInterval(() => { if (o && estado === 'suena') dice('pos', { pos: esSP() ? ahora() : (yt && yt.getCurrentTime() || 0) }); }, 250);
  }
  function ubicar() {
    const e = document.getElementById('escenario'), r = e && e.getBoundingClientRect(), ver = o && r && r.width > 10;
    caja.style.visibility = ver ? 'visible' : 'hidden'; if (!ver) return;
    caja.style.left = r.left + 'px'; caja.style.top = r.top + 'px'; caja.style.width = r.width + 'px'; caja.style.height = r.height + 'px';
  }
  const esSP = () => !!(o && o.sp);
  const lugar = d => o.azar ? Math.floor(Math.max(0, Math.min(d * (.12 + Math.random() * .3), d - (o.largo || 90) - 5))) : 0;

  /* ---- YouTube ---- */
  function conYT(f) {
    if (yt) return f();
    window.onYouTubeIframeAPIReady = () => { const y = new YT.Player('kYt', { width: '100%', height: '100%', playerVars: { autoplay: 1, controls: 0, disablekb: 1, fs: 0, playsinline: 1, rel: 0, iv_load_policy: 3 }, events: {
      onReady: () => { yt = y; y.getIframe().style.cssText = 'width:100%;height:100%;border:0'; f(); },
      onError: () => { if (o && !esSP()) otro(); },
      onStateChange: e => { if (e.data === 0 && estado === 'suena') { estado = 'quieto'; dice('fin'); } } } }); };
    guion('kYtApi', 'https://www.youtube.com/iframe_api');
  }
  function otro() { i++; if (i < o.yt.length) cargarYT(); else { clearInterval(reloj); estado = ''; dice('error'); } }
  function cargarYT() {
    estado = 'prep'; t0 = Date.now(); avisado = false; yt.mute(); yt.loadVideoById({ videoId: o.yt[i] }); clearInterval(reloj);
    reloj = setInterval(() => { const s = yt.getPlayerState(), t = yt.getCurrentTime() || 0, pasa = Date.now() - t0;
      if (s === 1 && t > .25 && yt.getDuration() > 0) { clearInterval(reloj); dur = yt.getDuration(); desde = lugar(dur); yt.pauseVideo(); yt.seekTo(desde, true); estado = 'listo'; dice('listo', { dur, desde, ms: pasa, propaganda: avisado }); }
      else if (pasa > 8000 && !avisado) { avisado = true; dice('espera'); }
      else if (pasa > 75000) otro(); }, 150);
  }

  /* ---- Spotify ---- */
  function conSP(f) {
    if (sp) return f();
    window.onSpotifyIframeApiReady = api => api.createController(document.getElementById('kSp'), { width: '100%', height: 152, uri: spUri }, c => { let ya = false; sp = c;
      c.addListener('playback_update', e => { const d = e.data; spPaus = d.isPaused; if (!o || !esSP()) return; if (R.log) R.log.push([Date.now() % 1e5, d.isPaused ? 'P' : 'S', d.isBuffering ? 'b' : '', d.position]);
        if (irA !== null && estado === 'suena') { if (!d.isPaused && !d.isBuffering && d.position >= 0 && !mudo) { const x = irA; irA = null; c.seek(x); pos = x; tPos = Date.now(); tSalto = Date.now(); } return; }
        if (Date.now() - tSalto > 900 || Math.abs(d.position / 1000 - pos) < 3) { pos = d.position / 1000; tPos = Date.now(); }
        if (estado === 'prep' && !d.isPaused && !d.isBuffering && d.duration > 0 && d.position > 150 && (!d.playingURI || d.playingURI === spUri)) { clearTimeout(reloj); dur = d.duration / 1000; c.pause(); if (dur <= 40) { estado = ''; dice('corto'); return; } desde = lugar(dur); irA = desde || null; pos = desde; estado = 'listo'; dice('listo', { dur, desde, ms: Date.now() - t0 }); }
        else if (estado === 'suena' && !mudo && d.isPaused && pos > dur - 2) { estado = 'quieto'; dice('fin'); } });
      c.addListener('ready', () => { if (!ya) { ya = true; f(true); } }); });
    guion('kSpApi', 'https://open.spotify.com/embed/iframe-api/v1');
  }
  function cargarSP() {
    estado = 'prep'; t0 = Date.now(); const m = n, otra = spUri !== o.sp; spUri = o.sp;
    clearInterval(reloj); reloj = setTimeout(() => { if (m === n && estado === 'prep') { estado = ''; try { sp && sp.pause(); } catch (e) { /* sin reproductor */ } dice('corto'); } }, 15000);
    conSP(nuevo => { if (m !== n) return; if (otra && !nuevo) { sp.loadUri(spUri); setTimeout(() => { if (m === n) sp.play(); }, 700); } else if (nuevo) sp.play(); else sp.resume(); });
  }

  /* resume() a veces no hace nada: si al rato sigue en pausa, play() desde el principio y salto a donde iba */
  function seguir() { const m = n, x = irA === null ? pos : irA; sp.resume(); [900, 2600].forEach(t => setTimeout(() => { if (m === n && estado === 'suena' && !mudo && spPaus) { if (x > 1) irA = x; sp.play(); } }, t)); }

  /* Chrome no deja sonar un video si nadie tocó esa página (por ejemplo, si arrancaron desde un celu después de recargar).
     Si queda frenado, sigue sin sonido y avisa, para que la pantalla muestre «Activar el sonido». */
  let callado = false;
  function sonarYT() { const m = n; yt.unMute(); yt.setVolume(100); yt.playVideo();
    setTimeout(() => { if (m !== n || estado !== 'suena' || mudo) return; const s = yt.getPlayerState();
      if (s === 2 || s === 5 || s === -1) { callado = true; yt.mute(); yt.playVideo(); dice('callado'); } else if (callado) { callado = false; dice('consonido'); } }, 1200); }

  /* ---- Órdenes ---- */
  function callar() { clearInterval(reloj); clearTimeout(reloj); mudo = 0; irA = null; try { yt && yt.pauseVideo(); } catch (e) { /* nada */ } try { sp && !spPaus && sp.pause(); } catch (e) { /* nada */ } }
  function orden(q) {
    if (q.a === 'prep') { callar(); armar(); o = q; n = q.n; i = 0; cYt.style.display = esSP() ? 'none' : 'block'; cSp.style.display = esSP() ? 'flex' : 'none'; ubicar();
      if (esSP()) cargarSP(); else { const m = n; conYT(() => { if (m === n && o) cargarYT(); }); } return; }
    if (q.a === 'fuera') { callar(); o = null; estado = ''; if (caja) ubicar(); return; }
    if (!o || q.n !== n) return;
    if (q.a === 'toca') { estado = 'suena'; if (esSP()) seguir(); else sonarYT(); }
    else if (q.a === 'pausa') { estado = 'quieto'; if (esSP()) sp.pause(); else yt.pauseVideo(); }
    else if (q.a === 'mudo' && !mudo) { const ahoraAntes = ahora(); mudo = Date.now(); if (esSP()) { desde = irA === null ? ahoraAntes : irA; sp.pause(); } else yt.mute(); } // con YouTube la letra sigue; Spotify se pausa y después se adelanta lo mismo
    else if (q.a === 'voz' && mudo) { const s = (Date.now() - mudo) / 1000; mudo = 0; if (esSP()) { irA = Math.floor(desde + s); seguir(); } else if (!callado) sonarYT(); }
    else if (q.a === 'sonido' && estado === 'suena' && !mudo && !esSP()) sonarYT();
    else if (q.a === 'vol' && !esSP()) yt.setVolume(q.v);
  }
  return R;
})();
