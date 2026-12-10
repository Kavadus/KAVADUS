/* KAVADUS: las noticias se editan solamente en noticias.json. No necesita base de datos. */
(() => {
  'use strict';
  const contenedor = document.querySelector('#noticias-lista');
  if (!contenedor) return;

  const el = (tag, className, value) => {
    const item = document.createElement(tag);
    if (className) item.className = className;
    if (value !== undefined) item.textContent = value;
    return item;
  };
  const urlFoto = (ruta) => {
    // Solo archivos relativos del sitio, para evitar enlaces inesperados.
    if (typeof ruta !== 'string' || !/^[a-zA-Z0-9_./-]+\.(jpg|jpeg|png|webp)$/i.test(ruta)) return null;
    if (ruta.startsWith('/') || ruta.split('/').includes('..')) return null;
    return ruta;
  };
  const urlEnlace = (ruta) => {
    if (typeof ruta !== 'string') return null;
    try {
      const u = new URL(ruta, window.location.href);
      return u.protocol === 'https:' || u.protocol === 'http:' ? u.href : null;
    } catch (_) { return null; }
  };

  function mostrar(item, i) {
    const tarjeta = el('article', 'news-card' + (item.destacado && i === 0 ? ' news-card--destacado' : ''));
    const foto = urlFoto(item.imagen);
    if (foto) {
      const marco = el('div', 'news-photo');
      const img = el('img');
      img.src = foto;
      img.alt = item.titulo ? 'Afiche o imagen de ' + item.titulo : 'Fotografía de una actividad Kavadus';
      img.loading = 'lazy';
      img.decoding = 'async';
      marco.append(img);
      tarjeta.append(marco);
    }
    const cuerpo = el('div', 'news-content');
    if (item.fecha) cuerpo.append(el('span', 'news-label', String(item.fecha)));
    cuerpo.append(el('h3', '', String(item.titulo || 'Actividad de Kavadus')));
    if (item.descripcion) cuerpo.append(el('p', 'news-description', String(item.descripcion)));
    if (Array.isArray(item.detalles) && item.detalles.length) {
      const lista = el('ul', 'news-details');
      item.detalles.forEach(t => { if (typeof t === 'string' && t.trim()) lista.append(el('li', '', t)); });
      if (lista.children.length) cuerpo.append(lista);
    }
    const destino = urlEnlace(item.enlace);
    if (destino) {
      const link = el('a', 'btn btn-primary news-button', String(item.boton || 'Más información ↗'));
      link.href = destino;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      cuerpo.append(link);
    }
    tarjeta.append(cuerpo);
    return tarjeta;
  }

  fetch('noticias.json', {cache: 'no-store'})
    .then(res => { if (!res.ok) throw new Error('No se pudo cargar noticias.json'); return res.json(); })
    .then(data => {
      if (!Array.isArray(data)) throw new Error('El archivo de noticias debe contener una lista.');
      const noticias = data.filter(n => n && n.publicado === true && typeof n.titulo === 'string');
      contenedor.replaceChildren();
      if (!noticias.length) {
        contenedor.append(el('p', 'news-placeholder', 'Próximamente publicaremos más actividades. También puedes consultarnos por WhatsApp.'));
      } else {
        noticias.forEach((n,i) => contenedor.append(mostrar(n,i)));
      }
    })
    .catch(() => {
      contenedor.replaceChildren(el('p', 'news-placeholder', 'Las novedades no están disponibles en este momento. Consulta nuestras actividades por WhatsApp al 901 000 214.'));
    })
    .finally(() => contenedor.setAttribute('aria-busy', 'false'));
})();
