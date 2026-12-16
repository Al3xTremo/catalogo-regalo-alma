'use strict';

(() => {
  const $ = id => document.getElementById(id);
  const el = (tag, cls) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    return node;
  };
  const texto = value => String(value).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[c]);
  const icono = tipo => '<svg class="icon" aria-hidden="true"><use href="#i-' + tipo + '"/></svg>';
  const numero = i => String(i).padStart(2, '0');
  const limitar = (x, min, max) => Math.max(min, Math.min(x, max));
  // La portada y la guía preceden a las fichas. El pliego final se dedica a la carta.
  const fichas = regalos.map((f, j) => ({
    pagina:j+2,
    titulo:f.titulo,
    numero:numero(j+1),
    juguetes:(f.opciones || [f]).map((opcion, k) => ({
      ...opcion, pagina:j+2,
      id:numero(j+1) + (f.opciones ? String.fromCharCode(65+k) : '')
    }))
  }));
  const juguetes = fichas.flatMap(f => f.juguetes);
  const porId = new Map(juguetes.map(j => [j.id, j]));
  const fin = fichas.length + 2;
  const esFicha = i => Number.isInteger(i) && i > 1 && i < fin;
  const reducido = matchMedia('(prefers-reduced-motion: reduce)');
  const ancho = matchMedia('(min-width:860px) and (min-aspect-ratio:11/10), (min-width:660px) and (min-aspect-ratio:3/2)');
  const libro = $('libro');
  const principal = $('revista');
  const paneles = [$('galeria'), $('ampliacion'), $('envio')];
  let doble = ancho.matches;
  let actual = 0;
  let alTerminar;
  let soloFavoritos = false;

  function desdeEnlace() {
    if (location.hash === '#carta' || location.hash === '#navidad') return fin;
    if (location.hash === '#guia') return 1;
    const match = /^#regalo-(\d+)$/.exec(location.hash);
    const i = match ? Number(match[1]) + 1 : 0;
    return esFicha(i) ? i : 0;
  }
  function sufijo(i) {
    if (i === 0) return '';
    if (i === 1) return '#guia';
    return i >= fin ? '#carta' : '#regalo-' + numero(i-1);
  }
  function izquierda(i) { return doble && i && i % 2 === 0 ? i - 1 : i; }
  function paginas(i) {
    if (!doble || !i) return [null, i];
    const par = izquierda(i);
    return [par, par + 1];
  }
  function siguiente(i, sentido) {
    if (!doble) return limitar(i + sentido, 0, fin);
    if (!i) return sentido > 0 ? 1 : 0;
    const destino = izquierda(i) + sentido * 2;
    return destino > fin ? i : Math.max(0, destino);
  }

  // Solo se guardan las referencias de los juguetes en este navegador.
  const clave = 'regalo-alma.navidad-2026.carta.v2';
  let favoritos = new Set();
  let persistente = true;
  try {
    const lista = JSON.parse(localStorage.getItem(clave) || '[]');
    if (Array.isArray(lista)) favoritos = new Set(lista.filter(id => porId.has(id)));
  } catch { persistente = false; }

  const elegidos = () => juguetes.filter(j => favoritos.has(j.id));
  function marcar(j) {
    const elegido = favoritos.has(j.id);
    return '<button class="quiero" data-elegir="' + j.id + '" aria-pressed="' + elegido +
      '" aria-label="' + texto((elegido ? 'En mi carta · ' : 'Lo quiero · ') + j.titulo) + '" title="' +
      (elegido ? 'Quitar de mi carta' : 'Añadir a mi carta') + '">' +
      icono(elegido ? 'check' : 'heart') + '<span>' + (elegido ? 'En mi carta' : 'Lo quiero') + '</span></button>';
  }
  function quitar(j) {
    return '<button class="redondo quitar" data-quitar="' + j.id + '" aria-label="Quitar ' +
      texto(j.titulo) + ' de mi carta" title="Quitar de mi carta">' + icono('close') + '</button>';
  }
  function contador() {
    $('cuenta').textContent = favoritos.size;
    $('cuenta').hidden = !favoritos.size;
    $('favoritos').setAttribute('aria-label', 'Favoritos (' + favoritos.size + ')');
    $('notaFavoritos').textContent = persistente
      ? 'Se guardan en este navegador.' : 'Se guardan hasta que cierres esta página.';
  }
  function elegir(id, quitarSolo = false) {
    const j = porId.get(id);
    if (!j) return;
    if (quitarSolo || favoritos.has(id)) favoritos.delete(id);
    else favoritos.add(id);
    try { localStorage.setItem(clave, JSON.stringify([...favoritos])); }
    catch { persistente = false; }
    contador();
    const elegido = favoritos.has(id);
    for (const boton of document.querySelectorAll('[data-elegir="' + id + '"]')) {
      boton.setAttribute('aria-pressed', String(elegido));
      boton.innerHTML = icono(elegido ? 'check' : 'heart') + '<span>' + (elegido ? 'En mi carta' : 'Lo quiero') + '</span>';
      boton.setAttribute('aria-label',(elegido ? 'En mi carta · ' : 'Lo quiero · ') + j.titulo);
      boton.title = elegido ? 'Quitar de mi carta' : 'Añadir a mi carta';
    }
    $('lectura').textContent = (elegido ? 'En tu carta. ' : 'Has quitado ') + j.titulo + '. Total ' + favoritos.size + '.';
    // Al quitar una fila, se mantienen tanto el punto de lectura como el foco.
    const galeria = $('galeria').open;
    const lista = galeria ? $('miniaturas') : libro.querySelector('.deseos');
    const pos = lista?.scrollTop || 0;
    const foco = lista ? [...lista.querySelectorAll('[data-quitar]')].indexOf(document.activeElement) : -1;
    if (galeria) montarGaleria();
    const carta = libro.querySelector('.final');
    if (carta) {
      const previo = carta.querySelector('.deseos')?.scrollTop || 0;
      escribirCarta(carta);
      const nueva = carta.querySelector('.deseos');
      if (nueva) nueva.scrollTop = previo;
    }
    const vista = galeria ? $('miniaturas') : carta;
    if (galeria) vista.scrollTop = pos;
    if (foco >= 0) {
      const botones = vista.querySelectorAll('[data-quitar]');
      const proximo = botones[Math.min(foco,botones.length-1)] || (galeria ? $('explorar') : vista.querySelector('[data-ir]'));
      proximo?.focus({preventScroll:true});
    }
  }

  // Una misma maqueta sirve para las hojas en reposo y las que están girando.
  const rotulo = s => '<div class="numero">' + icono('star') + s + icono('star') + '</div>';
  function guia(papel) {
    papel.classList.add('guia');
    papel.innerHTML = '<div class="bienvenida">' + rotulo('Navidad 2026') +
      '<h2>¡Hola, <em>Alma!</em></h2>' +
      '<p class="saludo">Vamos a preparar tu carta de Navidad.</p>' +
      '<ol><li>' + icono('book') + '<p><b>Pasa las hojas</b> con las flechas o deslizando el dedo. Toca una foto para verla de cerca.</p></li>' +
      '<li>' + icono('heart') + '<p>Pulsa <b>«Lo quiero»</b> para añadir un regalo. Si cambias de idea, toca «En mi carta».</p></li>' +
      '<li>' + icono('carta') + '<p>Revisa <b>Favoritos</b> y, en la última hoja, comparte tu carta por WhatsApp.</p></li></ol>' +
      (!doble ? '<button data-ir="2" class="accion">Ver los regalos ' + icono('arrow') + '</button>' : '') + '</div>';
  }
  function escribirCarta(papel) {
    papel.classList.add('final');
    const lista = elegidos();
    const n = lista.length;
    const cuerpo = n ? '<ol tabindex="0" aria-label="Regalos elegidos" class="deseos">' +
      lista.map(j => '<li><button data-ir="' + j.pagina + '" title="Ver ficha">' +
        '<img alt=""><span><small>' + j.id + '</small>' + texto(j.titulo) + '</span></button>' + quitar(j) + '</li>').join('') + '</ol>' :
      '<div class="sin-regalos">' + icono('present') + '<h3>Tu carta está por escribir</h3>' +
      '<p>Pulsa «Lo quiero» en los juguetes que te gusten y aparecerán aquí.</p>' +
      '<button class="accion" data-ir="2">Ver los regalos ' + icono('arrow') + '</button></div>';
    const enviar = n ? '<a class="whatsapp" rel="noopener noreferrer" target="_blank">' :
      '<button class="whatsapp" disabled>';
    papel.innerHTML = '<div class="carta">' + rotulo('Para Alma') +
      '<h2>Mi carta de Navidad</h2>' +
      (n ? '<p class="total">' + n + (n === 1 ? ' regalo elegido' : ' regalos elegidos') + '</p>' : '') +
      cuerpo + '<div class="pie-carta">' + enviar + icono('wa') + 'Compartir por WhatsApp' + (n ? '</a>' : '</button>') +
      '<p>' + (n ? 'Elige el chat y confirma el envío en WhatsApp.' : 'Elige al menos un regalo para compartir tu carta.') + '</p>' +
      '<button class="volver" data-ir="0">' + icono('book') + 'Volver a la portada</button></div></div>';
    papel.querySelectorAll('li img').forEach((img,i) => { img.src = lista[i].imagen; });
    if (n) papel.querySelector('a').href = whatsapp(textoCarta());
  }
  function producto(j, varios) {
    const nombre = texto(j.titulo);
    const imagen = '<button class="imagen" data-ampliar="' + j.id + '" aria-label="Ampliar ' + nombre + '">' +
      '<img draggable="false" alt="' + texto(j.texto) + '">' + (varios ? icono('zoom') : '') + '</button>';
    return varios ?
      '<div class="opcion">' + imagen + '<h3>' + nombre + '</h3>' + marcar(j) + '</div>' :
      imagen + '<p class="descripcion">' + texto(j.texto) + '</p>' +
      '<div class="herramientas"><button class="ampliar" data-ampliar="' + j.id + '">' + icono('zoom') +
      'Ampliar</button>' + marcar(j) + '</div>';
  }
  function pagina(i) {
    if (i === null) return null;
    if (i === 0) {
      const tapa = el('button', 'cubierta');
      tapa.setAttribute('aria-label', 'Abrir Catálogo Regalo Alma');
      tapa.innerHTML = '<img src="imagenes/portada.webp" draggable="false" alt="Catálogo Regalo Alma. Navidad 2026" fetchpriority="high"><i class="destello"></i>';
      return tapa;
    }
    const papel = el('article','pagina');
    if (i === 1) guia(papel);
    else if (i === fin && doble && i%2) {
      papel.classList.add('despedida');
      papel.innerHTML = '<h2>¡Feliz Navidad,<em>Alma!</em></h2>';
    } else if (i >= fin) escribirCarta(papel);
    else {
      const f = fichas[i - 2];
      const cuantos = f.juguetes.length;
      papel.dataset.pagina = f.numero;
      papel.setAttribute('aria-label','Ficha ' + (i-1) + ' de ' + fichas.length);
      const contenido = cuantos > 1 ? '<div class="grupo grupo-' + cuantos + '">' +
        f.juguetes.map(j => producto(j,true)).join('') + '</div>' : producto(f.juguetes[0],false);
      papel.innerHTML = '<div class="contenido">' + rotulo('Ficha ' + f.numero) +
        '<h2>' + texto(f.titulo) + '</h2>' + contenido + '</div>';
      papel.querySelectorAll('img').forEach((img,k) => { img.src = f.juguetes[k].imagen; });
    }
    return papel;
  }
  function colocar(lado, i) {
    const hoja = pagina(i);
    if (hoja) lado.replaceChildren(hoja);
    else lado.replaceChildren();
  }
  function cerca(i) {
    const centro = izquierda(i);
    for (const ficha of fichas) {
      if (ficha.pagina < centro - 2 || ficha.pagina > centro + 3) continue;
      for (const j of ficha.juguetes) {
        const foto = new Image();
        foto.src = j.imagen;
      }
    }
  }

  function ajustarFlechas(paginaDestino = actual) {
    const vista = $('visor').offsetWidth;
    const mitad = vista / (doble && !paginaDestino ? 4 : 2);
    const espacio = Math.min(window.innerWidth / 2 - 36, mitad + limitar(window.innerWidth * .06, 54, 100));
    principal.style.setProperty('--paso', espacio + 'px');
  }
  function mostrar(i, actualizarURL = true) {
    actual = i;
    principal.classList.toggle('portada', !i);
    principal.classList.toggle('abierta', !!i);
    principal.classList.toggle('simple', !doble);
    principal.classList.toggle('doble', doble);
    const [izq, der] = paginas(i);
    colocar($('izquierda'), izq);
    colocar($('derecha'), der);
    $('anterior').disabled = i === 0;
    $('siguiente').disabled = siguiente(i, 1) === i;
    $('invitacion').hidden = !!i;
    $('navegar').hidden = !i;
    const visibles = [izq,der].filter(esFicha);
    const etiqueta = !i ? 'Portada' : !visibles.length ? (i === 1 ? 'Cómo funciona' : 'Mi carta de Navidad') :
      (visibles.length > 1 ? 'Fichas ' : 'Ficha ') + visibles.map(n => numero(n-1)).join('–') + ' de ' + fichas.length;
    $('posicion').textContent = etiqueta;
    $('irCarta').hidden = i >= fin;
    $('lectura').textContent = [etiqueta, ...visibles.map(n => fichas[n-2].titulo)].join('. ');
    const barra = $('progreso');
    barra.max = doble ? Math.ceil(fin/2) : fin;
    barra.value = doble ? Math.ceil(i/2) : i;
    barra.style.setProperty('--leido', 100 * barra.value / barra.max + '%');
    barra.setAttribute('aria-valuetext',etiqueta);
    if (actualizarURL && location.hash !== sufijo(i)) {
      try { history.replaceState(null, '', location.href.split('#')[0] + sufijo(i)); }
      catch { /* Algunos visores de archivos bloquean el historial. */ }
    }
    ajustarFlechas();
    cerca(i);
  }

  // Pliego animado. La cara delantera sale del pliego anterior y la trasera
  // aterriza en el siguiente. El lomo se desplaza solo al abrir o cerrar.
  function ir(destino, animar = true, actualizarURL = true) {
    if (alTerminar) alTerminar();
    const meta = limitar(destino, 0, fin);
    if (izquierda(meta) === izquierda(actual) || reducido.matches || !animar || !libro.animate) {
      mostrar(meta, actualizarURL);
      return;
    }
    const avance = meta > actual;
    const cubierta = !actual || !meta;
    if (doble && cubierta) ajustarFlechas(meta);
    const a = paginas(actual);
    const b = paginas(meta);
    const hoja = el('div', 'hoja-movil');
    hoja.setAttribute('aria-hidden','true');
    hoja.inert = true;
    const cara = (n, lado, vuelta = false) => {
      const celda = el('div','cara ' + lado + (vuelta ? ' reves' : ''));
      colocar(celda,n);
      hoja.append(celda);
    };
    libro.classList.add('girando');
    if (doble) {
      hoja.classList.toggle('atras',!avance);
      cara(avance ? a[1] : a[0], avance ? 'der' : 'izq');
      cara(avance ? b[0] : b[1], avance ? 'izq' : 'der', true);
      colocar($(avance ? 'derecha' : 'izquierda'), avance ? b[1] : b[0]);
    } else {
      cara(avance ? actual : meta, 'der');
      if (avance) colocar($('derecha'), meta);
    }
    libro.append(hoja);
    const opciones = {
      duration: cubierta ? 830 : doble ? 670 : 550,
      easing:'cubic-bezier(.36,.04,.22,1)', fill:'both'
    };
    const rotacion = doble ? (avance ? -180 : 180) : -97;
    const giro = [
      {transform:'rotateY(0deg) skewY(0deg)', '--pliegue':'0'},
      {transform:'rotateY(' + rotacion * .42 + 'deg) skewY(' + (avance ? -.85 : .85) + 'deg)', '--pliegue':'.84', offset:.42},
      {transform:'rotateY(' + rotacion * .63 + 'deg) skewY(.5deg)', '--pliegue':'.62', offset:.63},
      {transform:'rotateY(' + rotacion + 'deg) skewY(0deg)', '--pliegue':'0'}
    ];
    const vuelta = hoja.animate(giro, {...opciones, direction:(!doble && !avance) ? 'reverse' : 'normal'});
    let lomo;
    if (doble && cubierta) {
      lomo = libro.animate([
        {transform:'translateX(' + (!actual ? -25 : 0) + '%)'},
        {transform:'translateX(' + (!meta ? -25 : 0) + '%)'}
      ],opciones);
    }
    let terminado = false;
    const completar = (natural = false) => {
      if (terminado) return;
      terminado = true;
      vuelta.cancel();
      lomo?.cancel();
      hoja.remove();
      libro.classList.remove('girando');
      alTerminar = null;
      const reajustar = natural && cubierta;
      const previo = reajustar ? [visor.offsetWidth, visor.offsetHeight] : null;
      mostrar(meta, actualizarURL);
      // La cubierta conserva su proporción y el interior aprovecha más espacio.
      // Al terminar el giro, amplía el papel suavemente hasta su tamaño de lectura.
      if (reajustar && previo[0] && visor.offsetWidth && previo[1] && visor.offsetHeight) {
        const sx = previo[0] / visor.offsetWidth;
        const sy = previo[1] / visor.offsetHeight;
        if (sx !== 1 || sy !== 1) visor.animate([
          {transform:'scale(' + sx + ',' + sy + ')'}, {transform:'scale(1)'}
        ], {duration:230, easing:'ease-out'});
      }
    };
    alTerminar = completar;
    vuelta.onfinish = () => completar(true);
  }
  function paso(sentido) {
    if (alTerminar) alTerminar();
    const nueva = siguiente(actual, sentido);
    if (nueva !== actual) ir(nueva);
  }
  function irA(n) {
    if (alTerminar) alTerminar();
    if (n !== actual) ir(n);
  }

  // El índice agrupa por lámina. Favoritos muestra cada juguete por separado.
  function montarGaleria() {
    const lista = $('miniaturas');
    $('nombreGaleria').textContent = soloFavoritos ? 'Mis favoritos' : 'Índice de regalos';
    $('todos').textContent = 'Todas las fichas (' + fichas.length + ')';
    $('guardados').textContent = 'Favoritos (' + favoritos.size + ')';
    $('todos').setAttribute('aria-pressed', String(!soloFavoritos));
    $('guardados').setAttribute('aria-pressed', String(soloFavoritos));
    $('pieGaleria').hidden = !soloFavoritos || !favoritos.size;
    $('accesos').hidden = soloFavoritos;
    $('vacio').hidden = !soloFavoritos || !!favoritos.size;
    lista.hidden = !$('vacio').hidden;
    lista.replaceChildren();
    for (const f of (soloFavoritos ? elegidos() : fichas)) {
      const item = el('div','ficha');
      const fotos = f.juguetes || [f];
      item.innerHTML = '<button class="miniatura" data-ir="' + f.pagina + '">' +
        '<span class="mosaico fotos-' + fotos.length + '"></span><span><strong>' + (f.id || f.numero) +
        '</strong> ' + texto(f.titulo) + '</span></button>' + (soloFavoritos ? quitar(f) : '');
      const marco = item.querySelector('.mosaico');
      for (const j of fotos) {
        const img = el('img');
        img.alt = '';
        img.loading = 'lazy';
        img.src = j.imagen;
        marco.append(img);
      }
      lista.append(item);
    }
    lista.scrollTop = 0;
  }
  function abrirGaleria(filtrada) {
    if (alTerminar) alTerminar();
    soloFavoritos = filtrada;
    montarGaleria();
    if (!$('galeria').open) $('galeria').showModal();
  }


  // Lupa. Todas las coordenadas se miden en píxeles de la ventana visible.
  const zona = $('ventanaFoto');
  const foto = $('foto');
  let enZoom = 0;
  let escala = 1, x = 0, y = 0;
  const dedos = new Map();
  let ultimoGesto, primerToque;
  function pintarZoom() {
    const limiteX = Math.max(0, (foto.offsetWidth * escala - zona.clientWidth) / 2);
    const limiteY = Math.max(0, (foto.offsetHeight * escala - zona.clientHeight) / 2);
    x = limitar(x, -limiteX, limiteX);
    y = limitar(y, -limiteY, limiteY);
    foto.style.transform = 'translate(' + x + 'px, ' + y + 'px) scale(' + escala + ')';
    zona.classList.toggle('ampliada', escala > 1);
    $('escala').textContent = Math.round(100 * escala) + ' %';
    $('menos').disabled = escala <= 1;
    $('mas').disabled = escala >= 5;
  }
  function ampliar(nueva, centroX=0, centroY=0) {
    const v = limitar(nueva,1,5);
    x = centroX - (centroX-x) * v / escala;
    y = centroY - (centroY-y) * v / escala;
    escala = v;
    pintarZoom();
  }
  function abrirFoto(i) {
    const j = juguetes[i-1];
    if (!j) return;
    if (alTerminar) alTerminar();
    enZoom = i;
    $('nombreZoom').textContent = j.id + ' · ' + j.titulo;
    foto.alt = j.texto;
    foto.src = j.imagen;
    $('fotoAnterior').disabled = i === 1;
    $('fotoSiguiente').disabled = i === juguetes.length;
    $('detalle').innerHTML = '<p>' + texto(j.texto) + '</p>' + marcar(j);
    if (!$('ampliacion').open) $('ampliacion').showModal();
    $('detalle').scrollTop = 0;
    x = y = 0;
    ampliar(1);
  }
  $('ampliacion').onclose = () => {
    dedos.clear();
    const paginaVista = juguetes[enZoom-1]?.pagina;
    if (paginaVista && paginaVista !== actual) mostrar(paginaVista);
    enZoom = 0;
  };

  foto.onload = pintarZoom;
  $('mas').onclick = () => ampliar(escala * 1.5);
  $('menos').onclick = () => ampliar(escala / 1.5);
  $('escala').onclick = () => ampliar(1);
  $('fotoAnterior').onclick = () => abrirFoto(enZoom-1);
  $('fotoSiguiente').onclick = () => abrirFoto(enZoom+1);
  function punto(e) {
    const rect = zona.getBoundingClientRect();
    return {x:e.clientX - rect.x - rect.width/2, y:e.clientY - rect.y - rect.height/2};
  }
  function gesto() {
    const [a,b] = [...dedos.values()];
    return !b ? a : {x:(a.x+b.x)/2, y:(a.y+b.y)/2, distancia:Math.hypot(a.x-b.x,a.y-b.y)};
  }
  zona.addEventListener('wheel', e => {
    e.preventDefault();
    const centro = punto(e);
    ampliar(escala * Math.exp(-e.deltaY * .002), centro.x, centro.y);
  }, {passive:false});
  zona.onpointerdown = e => {
    if (e.button !== 0) return;
    zona.setPointerCapture(e.pointerId);
    dedos.set(e.pointerId, punto(e));
    ultimoGesto = gesto();
    primerToque = dedos.size === 1 ? ultimoGesto : null;
  };
  zona.onpointermove = e => {
    if (!dedos.has(e.pointerId)) return;
    dedos.set(e.pointerId, punto(e));
    const t = gesto();
    if (primerToque && Math.hypot(t.x-primerToque.x,t.y-primerToque.y) > 7) primerToque = null;
    x += t.x - ultimoGesto.x;
    y += t.y - ultimoGesto.y;
    if (t.distancia && ultimoGesto.distancia) ampliar(escala * t.distancia / ultimoGesto.distancia, t.x, t.y);
    else pintarZoom();
    ultimoGesto = t;
  };
  zona.onpointerup = zona.onpointercancel = e => {
    if (!dedos.delete(e.pointerId)) return;
    const t = primerToque;
    if (e.type === 'pointerup' && t && !dedos.size) ampliar(escala > 1 ? 1 : 2.3,t.x,t.y);
    primerToque = null;
    ultimoGesto = gesto();
  };

  // En el archivo autónomo nunca se incluye la ruta local. Una vez en Pages,
  // se enlaza la revista una sola vez, incluso si se eligen todos los juguetes.
  const enLinea = location.protocol === 'https:' && !document.body.hasAttribute('data-local') &&
    !['localhost','127.0.0.1','[::1]'].includes(location.hostname);
  const baseURL = enLinea ? location.origin + location.pathname : '';
  const whatsapp = mensaje => 'https://wa.me/?text=' + encodeURIComponent(mensaje);
  const linea = j => '• ' + j.id + ' · ' + j.titulo;
  function textoCarta() {
    const lista = elegidos();
    return '🎄 *La carta de Navidad de Alma*\n\n' +
      (lista.length === 1 ? 'Me gustaría recibir este regalo.' : 'Me gustaría recibir estos regalos.') +
      '\n\n' + lista.map(linea).join('\n') + '\n\n¡Feliz Navidad! ❤️' +
      (enLinea ? '\n\nCatálogo completo\n' + baseURL : '');
  }
  function contenidoEnvio() {
    const eleccion = $('seleccion').value;
    $('estadoEnvio').textContent = '';
    const lista = eleccion === 'favoritos';
    const todos = eleccion === 'catalogo';
    const enlace = enLinea && !lista;
    $('copiar').querySelector('span').textContent = enlace ? 'Copiar enlace' : 'Copiar texto';
    $('notaEnvio').textContent = lista ? 'Revisa tu carta antes de enviarla.' :
      enLinea ? 'Comparte el enlace con quien quieras.' : 'En esta copia local puedes compartir los nombres de los juguetes.';
    if (lista) $('mensaje').value = textoCarta();
    else if (enlace) $('mensaje').value = baseURL + (todos ? '' : sufijo(Number(eleccion)));
    else {
      const seleccion = todos ? juguetes : fichas[Number(eleccion)-2].juguetes;
      $('mensaje').value = 'Catálogo Regalo Alma\n\n' + seleccion.map(linea).join('\n');
    }
    $('enviarWA').href = whatsapp($('mensaje').value);
  }
  function compartir(lista = false) {
    if (alTerminar) alTerminar();
    const select = $('seleccion');
    select.replaceChildren(new Option('Catálogo completo','catalogo'));
    for (const i of paginas(actual).filter(esFicha)) {
      const f = fichas[i-2];
      select.add(new Option(f.numero + ' · ' + f.titulo, String(i)));
    }
    if (favoritos.size) select.add(new Option('Mi carta de favoritos (' + favoritos.size + ')','favoritos'));
    if (lista && favoritos.size) select.value = 'favoritos';
    $('enviar').hidden = typeof navigator.share !== 'function';
    contenidoEnvio();
    $('envio').showModal();
  }

  $('seleccion').onchange = contenidoEnvio;
  $('copiar').onclick = async () => {
    const destino = $('mensaje');
    const estado = $('estadoEnvio');
    try {
      await navigator.clipboard.writeText(destino.value);
      estado.textContent = 'Copiado al portapapeles.';
    } catch {
      destino.focus();
      destino.select();
      let copiado = false;
      try { copiado = document.execCommand('copy'); } catch { /* Selección manual */ }
      estado.textContent = copiado ? 'Copiado al portapapeles.' : 'El texto está seleccionado. Usa la opción Copiar de tu dispositivo.';
    }
  };
  $('enviar').onclick = async () => {
    const valor = $('mensaje').value;
    try {
      await navigator.share({title:'Catálogo Regalo Alma', ...(/^https?:/.test(valor) ? {url:valor} : {text:valor})});
    } catch (error) {
      if (error.name !== 'AbortError') $('estadoEnvio').textContent = 'Puedes usar el botón de copiar.';
    }
  };

  // Controles y gestos.
  $('inicio').onclick = () => irA(0);
  $('abrir').onclick = () => irA(1);
  $('anterior').onclick = () => paso(-1);
  $('siguiente').onclick = () => paso(1);
  $('indice').onclick = $('todos').onclick = $('explorar').onclick = $('posicion').onclick = () => abrirGaleria(false);
  $('favoritos').onclick = $('guardados').onclick = () => abrirGaleria(true);
  $('compartir').onclick = () => compartir(actual >= fin);
  $('enviarFavoritos').onclick = $('irCarta').onclick = document.querySelector('.ultima').onclick = () => {
    if ($('galeria').open) $('galeria').close();
    irA(fin);
  };
  $('progreso').oninput = e => {
    const v = e.target.valueAsNumber;
    ir(doble && v ? 2 * v - 1 : v, false);
  };
  for (const dialogo of paneles) {
    dialogo.querySelector('.cerrar').onclick = () => dialogo.close();
    dialogo.addEventListener('click', e => {
      if (e.target !== dialogo) return;
      const r = dialogo.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialogo.close();
    });
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.matches('.cubierta')) irA(1);
    else if (b.hasAttribute('data-ir')) {
      if ($('galeria').open) $('galeria').close();
      irA(Number(b.dataset.ir));
    } else if (b.hasAttribute('data-elegir')) elegir(b.dataset.elegir);
    else if (b.hasAttribute('data-quitar')) elegir(b.dataset.quitar, true);
    else if (b.hasAttribute('data-ampliar')) abrirFoto(juguetes.indexOf(porId.get(b.dataset.ampliar)) + 1);
  });
  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.altKey || e.metaKey || e.defaultPrevented) return;
    if ($('ampliacion').open) {
      switch (e.key) {
        case 'ArrowRight': abrirFoto(enZoom+1); break;
        case 'ArrowLeft': abrirFoto(enZoom-1); break;
        case '+': case '=': ampliar(escala*1.5); break;
        case '-': ampliar(escala/1.5); break;
        case '0': ampliar(1); break;
        default: return;
      }
    } else {
      if (paneles.some(d => d.open) || e.target === $('progreso') || e.target.matches('.deseos')) return;
      switch (e.key) {
        case 'ArrowRight': case 'PageDown': paso(1); break;
        case 'ArrowLeft': case 'PageUp': paso(-1); break;
        case 'Home': irA(0); break;
        case 'End': irA(fin); break;
        case ' ': if (e.target.closest('button, a')) return; paso(e.shiftKey ? -1 : 1); break;
        default: return;
      }
    }
    e.preventDefault();
  });

  // Conserva los clics sobre una ficha al deslizar solo unos pocos píxeles.
  let origen = null, ignorarHasta = 0;
  const visor = $('visor');
  visor.onpointerdown = e => {
    if (!e.isPrimary || e.button !== 0) { origen = null; return; }
    origen = {id:e.pointerId,x:e.clientX,y:e.clientY};
  };
  window.addEventListener('pointermove', e => {
    if (!origen || origen.id !== e.pointerId) return;
    if (Math.abs(e.clientX - origen.x) > 12 && !visor.hasPointerCapture(e.pointerId)) visor.setPointerCapture(e.pointerId);
  });
  window.addEventListener('pointercancel', () => { origen = null; });
  window.addEventListener('pointerup', e => {
    if (!origen || origen.id !== e.pointerId) return;
    const dx = e.clientX - origen.x, dy = e.clientY - origen.y;
    origen = null;
    if (Math.abs(dx) > 35 && Math.abs(dx) > 1.25 * Math.abs(dy)) {
      ignorarHasta = performance.now() + 260;
      paso(dx < 0 ? 1 : -1);
    }
  });
  visor.addEventListener('click', e => {
    if (e.detail && performance.now() < ignorarHasta) { e.preventDefault(); e.stopPropagation(); }
  }, true);
  window.addEventListener('hashchange', () => ir(desdeEnlace(), false, false));
  window.addEventListener('resize', () => {
    if (doble !== ancho.matches) {
      if (alTerminar) alTerminar();
      doble = ancho.matches;
      mostrar(actual, false);
    }
    ajustarFlechas();
    if (enZoom) pintarZoom();
  });
  $('cantidad').textContent = fichas.length + ' fichas';
  contador();
  mostrar(desdeEnlace(), false);
  for (let j = 0; j < 32; j++) {
    const luz = el('i');
    luz.style.cssText = 'left:' + (j*37%99) + '%;top:' + (8 + j*71%87) +
      '%;animation-delay:-' + (j * .77) + 's;animation-duration:' + (5 + j%4) + 's';
    $('luces').append(luz);
  }
})();
