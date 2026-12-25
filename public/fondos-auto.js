window.addEventListener('load', () => {
  const mAuth = document.getElementById('m-auth');
  if (mAuth) mAuth.style.background = '#0e1621';

  // Logo DarChat arriba a la izquierda
  const side = document.querySelector('.side');
  if (side && !document.getElementById('dc-brand-bar')) {
    const brand = document.createElement('div');
    brand.id = 'dc-brand-bar';
    brand.style.cssText = 'display:flex;align-items:center;gap:10px;padding:14px 16px 6px;';
    brand.innerHTML = `<svg width="30" height="30" viewBox="0 0 64 64" fill="none"><defs><linearGradient id="dcSide" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#5288c1"/><stop offset="100%" stop-color="#2b5278"/></linearGradient></defs><path d="M32 6C16.5 6 4 17.2 4 31C4 37.3 6.6 43 10.9 47.4L7 58L19.2 53.6C23.1 55.1 27.5 56 32 56C47.5 56 60 44.8 60 31C60 17.2 47.5 6 32 6Z" fill="url(#dcSide)"/><path d="M24 20H32C38.6 20 43 24.5 43 31C43 37.5 38.6 42 32 42H24V20Z" stroke="#ffffff" stroke-width="4.5" stroke-linejoin="round"/></svg><span style="font-weight:700;font-size:19px;letter-spacing:0.3px">DarChat</span>`;
    side.insertBefore(brand, side.firstChild);
  }

  const chat = document.querySelector('.chat');
  const box = document.getElementById('mensajes');
  const form = document.getElementById('form');
  const inp = document.getElementById('inp');
  const tit = document.getElementById('c-tit');
  const topBar = document.querySelector('.top');

  if (chat) { chat.style.position = 'relative'; chat.style.minHeight = '0'; chat.style.overflow = 'hidden'; }
  if (box) { box.style.minHeight = '0'; box.style.overflowY = 'auto'; box.style.paddingBottom = '75px'; }
  if (form) form.style.cssText = 'position:absolute;bottom:0;left:0;right:0;display:flex;padding:12px 18px;background:transparent;border-top:none;gap:10px;align-items:center;z-index:10;';
  if (inp) {
    inp.style.background = 'rgba(23, 33, 43, 0.72)';
    inp.style.backdropFilter = 'blur(10px)';
    inp.style.color = '#ffffff';
    inp.style.border = '1px solid rgba(255,255,255,0.14)';
  }

  const pildora = document.createElement('div');
  pildora.id = 'dc-empty-pill';
  pildora.textContent = 'Selecciona un chat para empezar a enviar mensajes';
  pildora.style.cssText = 'margin:auto;background:rgba(23,33,43,0.78);color:#fff;padding:8px 18px;border-radius:20px;font-size:13.5px;font-weight:500;backdrop-filter:blur(8px);box-shadow:0 2px 8px rgba(0,0,0,0.25);pointer-events:none;';

  function getClaveChat(nombreChat) {
    const u = document.getElementById('mi-nom') ? document.getElementById('mi-nom').textContent.trim().toLowerCase() : 'u';
    const c = (nombreChat || (tit ? tit.textContent : 'default')).trim().toLowerCase();
    return u + '_' + c;
  }

  // Función limpia para guardar un solo mensaje sin sobrescribir con vacío
  function guardarMensajeEnMemoria(nombreChat, autor, texto, mio) {
    const clave = 'msgs_' + getClaveChat(nombreChat);
    const lista = JSON.parse(localStorage.getItem(clave) || '[]');
    lista.push({ autor, texto, mio, fecha: Date.now() });
    localStorage.setItem(clave, JSON.stringify(lista));
  }

  // Intercepta el envío del formulario para guardar el mensaje propio al instante
  if (form) {
    form.addEventListener('submit', () => {
      const txt = inp.value.trim();
      const chatActual = tit ? tit.textContent.trim() : '';
      if (txt && chatActual && chatActual !== 'DarChat' && chatActual !== 'Sala General') {
        const miNombre = document.getElementById('mi-nom') ? document.getElementById('mi-nom').textContent.trim() : 'Tú';
        guardarMensajeEnMemoria(chatActual, miNombre, txt, true);
      }
    }, true);
  }

  // Intercepta mensajes entrantes por Socket.IO
  if (typeof socket !== 'undefined' && socket) {
    socket.on('mensaje_cifrado', (p) => {
      try {
        const txt = decodeURIComponent(escape(atob(p.texto)));
        const miNom = document.getElementById('mi-nom') ? document.getElementById('mi-nom').textContent.trim().toLowerCase() : '';
        // Si es privado, el chat se llama como el autor; si es grupo, buscamos su botón en la lista
        let nombreDestino = p.autor;
        const btnGrupo = document.querySelector(`.item[data-id="${p.chatId}"] .nom`);
        if (btnGrupo) nombreDestino = btnGrupo.textContent.trim();
        if (p.autor.toLowerCase() !== miNom) {
          guardarMensajeEnMemoria(nombreDestino, p.autor, txt, false);
        }
      } catch (e) {}
    });
  }

  function cargarHistorial() {
    const clave = 'msgs_' + getClaveChat();
    const lista = JSON.parse(localStorage.getItem(clave) || '[]');
    const vigentes = lista.filter(m => (Date.now() - m.fecha) < 14400000);
    if (vigentes.length !== lista.length) localStorage.setItem(clave, JSON.stringify(vigentes));

    box.innerHTML = '';
    vigentes.forEach(m => {
      const d = document.createElement('div');
      d.className = 'msg ' + (m.mio ? 'yo' : 'otro');
      d.innerHTML = `<div class="aut">${m.autor}</div><div></div>`;
      d.lastChild.textContent = m.texto;
      box.appendChild(d);
    });
    box.scrollTop = box.scrollHeight;
  }

  let ultimaClave = '';
  setInterval(() => {
    const sinChat = tit && (tit.textContent.trim() === 'DarChat' || tit.textContent.trim() === 'Sala General');
    if (sinChat) {
      if (tit.textContent.trim() === 'Sala General') tit.textContent = 'DarChat';
      if (topBar) topBar.style.display = 'none';
      if (form) form.style.display = 'none';
      if (box && !document.getElementById('dc-empty-pill')) {
        box.innerHTML = '';
        box.appendChild(pildora);
      }
      ultimaClave = '';
      return;
    }

    if (topBar) topBar.style.display = 'flex';
    if (form) form.style.display = 'flex';
    if (document.getElementById('dc-empty-pill')) pildora.remove();

    const clave = getClaveChat();
    if (clave !== ultimaClave) {
      ultimaClave = clave;
      const guardado = localStorage.getItem('bg_' + clave);
      box.style.backgroundImage = guardado || "url('/fondo.png')";
      box.style.backgroundSize = 'cover';
      box.style.backgroundPosition = 'center';
      cargarHistorial();
    }
  }, 120);

  // Galería de fondos
  const modal = document.createElement('div');
  modal.id = 'm-fondos'; modal.className = 'modal'; modal.style.display = 'none';
  modal.innerHTML = `<div class="card" style="max-width:420px"><h2>Fondo de este chat</h2><p>Elige un fondo o sube uno desde tu dispositivo</p><div id="galeria-fondos" style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:16px"></div><button type="button" class="btn-no" onclick="document.getElementById('m-fondos').style.display='none'">Cerrar</button></div>`;
  document.body.appendChild(modal);

  window.ponerFondoEnEsteChat = function(bgCss) {
    try { localStorage.setItem('bg_' + getClaveChat(), bgCss); } catch (e) { alert('Imagen muy pesada'); }
    box.style.backgroundImage = bgCss;
    box.style.backgroundSize = 'cover';
    box.style.backgroundPosition = 'center';
    modal.style.display = 'none';
  };

  const inpSubir = document.getElementById('selector-fondo');
  if (inpSubir) {
    inpSubir.onchange = (e) => {
      const f = e.target.files[0]; if (!f) return;
      const r = new FileReader();
      r.onload = ev => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const esc = Math.min(1, 1200 / Math.max(img.width, img.height));
          canvas.width = img.width * esc; canvas.height = img.height * esc;
          canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
          window.ponerFondoEnEsteChat(`url('${canvas.toDataURL('image/jpeg', 0.8)}')`);
        };
        img.src = ev.target.result;
      };
      r.readAsDataURL(f);
    };
  }

  const btns = document.querySelectorAll('#menu-gear .drop-item');
  if (btns[0]) {
    btns[0].removeAttribute('onclick');
    btns[0].onclick = (e) => { e.stopPropagation(); document.getElementById('menu-gear').classList.remove('abierto'); modal.style.display = 'flex'; };
  }

  fetch('/api/fondos').then(r => r.json()).then(lista => {
    const gal = document.getElementById('galeria-fondos');
    ['/fondo.png', ...lista].forEach(url => {
      const d = document.createElement('div');
      d.style.cssText = "height:80px;border-radius:12px;background:#1b2838 url('" + url + "') center/cover;cursor:pointer;border:1px solid #242f3d";
      d.onclick = () => window.ponerFondoEnEsteChat("url('" + url + "')");
      gal.appendChild(d);
    });
    const subir = document.createElement('div');
    subir.style.cssText = "height:80px;border-radius:12px;background:#242f3d;cursor:pointer;border:2px dashed #5288c1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;font-size:12px;color:#5288c1;font-weight:bold";
    subir.innerHTML = '<span>📤</span><span>Subir</span>';
    subir.onclick = () => { modal.style.display = 'none'; inpSubir.click(); };
    gal.appendChild(subir);
  });
});

window.addEventListener('load', () => {
  const menu = document.getElementById('menu-gear');
  if (menu && !document.getElementById('btn-vaciar-chat')) {
    const btnVaciar = document.createElement('button');
    btnVaciar.type = 'button';
    btnVaciar.id = 'btn-vaciar-chat';
    btnVaciar.className = 'drop-item';
    btnVaciar.innerHTML = '🗑️ <span>Vaciar chat</span>';
    btnVaciar.onclick = () => {
      const u = document.getElementById('mi-nom') ? document.getElementById('mi-nom').textContent.trim().toLowerCase() : 'u';
      const c = document.getElementById('c-tit') ? document.getElementById('c-tit').textContent.trim().toLowerCase() : 'default';
      localStorage.removeItem('msgs_' + u + '_' + c);
      const box = document.getElementById('mensajes');
      if (box) box.innerHTML = '';
      menu.classList.remove('abierto');
    };
    menu.insertBefore(btnVaciar, document.getElementById('btn-bloquear'));
  }
});

window.addEventListener('load', () => {
  if (document.getElementById('dc-responsive-css')) return;

  // Bloqueo de giro horizontal en móviles
  if (screen.orientation && screen.orientation.lock) {
    screen.orientation.lock('portrait').catch(() => {});
  }

  // Detección real de móvil vs ordenador
  const esMovil = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || ('ontouchstart' in window && window.innerWidth <= 900);
  if (esMovil) document.body.classList.add('modo-movil');

  const st = document.createElement('style');
  st.id = 'dc-responsive-css';
  st.textContent = `
    #btn-volver-movil { display: none; background: none; border: none; color: var(--txt); font-size: 22px; cursor: pointer; padding: 0 10px 0 0; }
    @media (max-width: 768px) {
      .app { grid-template-columns: 1fr !important; }
      .app.chat-abierto .side { display: none !important; }
      .app:not(.chat-abierto) .chat { display: none !important; }
      #btn-volver-movil { display: inline-block !important; }
      .msg { max-width: 85% !important; }
    }
    body.modo-movil .app { grid-template-columns: 1fr !important; }
    body.modo-movil .app.chat-abierto .side { display: none !important; }
    body.modo-movil .app:not(.chat-abierto) .chat { display: none !important; }
    body.modo-movil #btn-volver-movil { display: inline-block !important; }
    body.modo-movil .msg { max-width: 85% !important; }
  `;
  document.head.appendChild(st);

  // Botón flecha atrás para volver a los contactos en móvil
  const topIzq = document.querySelector('.top-izq');
  const appEl = document.querySelector('.app');
  if (topIzq && appEl && !document.getElementById('btn-volver-movil')) {
    const btnAtras = document.createElement('button');
    btnAtras.type = 'button';
    btnAtras.id = 'btn-volver-movil';
    btnAtras.textContent = '←';
    btnAtras.onclick = () => {
      appEl.classList.remove('chat-abierto');
      const tit = document.getElementById('c-tit');
      if (tit) tit.textContent = 'DarChat';
    };
    topIzq.insertBefore(btnAtras, topIzq.firstChild);
  }

  // Cambiar de vista al tocar un contacto o grupo en móvil
  const lista = document.getElementById('lista-unificada');
  if (lista && appEl) {
    lista.addEventListener('click', (e) => {
      if (e.target.closest('.item')) appEl.classList.add('chat-abierto');
    });
  }
});
