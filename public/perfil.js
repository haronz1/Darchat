(function(){
  const s = io(), fotos = {};
  const yo = () => (document.getElementById('mi-nom')?.textContent || '').trim().toLowerCase();
  function pintar(el, f) {
    if (!el || !f) return;
    el.style.backgroundImage = `url(${f})`; el.style.backgroundSize = 'cover'; el.style.backgroundPosition = 'center'; el.textContent = '';
  }
  document.addEventListener('change', e => {
    if (e.target.type === 'file' && !e.target.closest('#form') && e.target.files[0]) {
      const r = new FileReader(); r.onload = ev => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'), esc = Math.min(1, 180 / Math.max(im.width, im.height)); c.width = im.width * esc; c.height = im.height * esc; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); const data = c.toDataURL('image/jpeg', 0.75), id = yo(); if (id) { fotos[id] = data; localStorage.setItem('pf_foto_' + id, data); s.emit('guardar_foto', { id, foto: data }); pintar(document.getElementById('mi-av'), data); } }; im.src = ev.target.result; }; r.readAsDataURL(e.target.files[0]);
    }
  });
  function cargar(nom, el) { const id = (nom || '').trim().toLowerCase(); if (!id || id === 'usuario' || id === 'sala general') return; if (fotos[id]) return pintar(el, fotos[id]); s.emit('pedir_foto', id, f => { if (f) { fotos[id] = f; pintar(el, f); } }); }
  let seguroBorrar = false;
  setInterval(() => {
    const id = yo(); if (id && id !== 'usuario') { cargar(id, document.getElementById('mi-av')); }
    document.querySelectorAll('.item').forEach(it => cargar(it.querySelector('.nom')?.textContent, it.querySelector('.av')));
    cargar(document.getElementById('c-tit')?.textContent, document.getElementById('c-av'));
    document.querySelectorAll('.modal .card').forEach(card => {
      if (card.offsetParent && card.querySelector('input[type="file"]') && !document.getElementById('btn-del-acc')) {
        const btn = document.createElement('button'); btn.type = 'button'; btn.id = 'btn-del-acc'; btn.textContent = 'Borrar cuenta definitivamente';
        btn.style.cssText = 'width:100%;margin-top:10px;padding:10px;border:none;border-radius:10px;background:rgba(239,83,80,0.18);color:#ef5350;font-weight:bold;cursor:pointer';
        btn.onclick = () => {
          if (!seguroBorrar) { seguroBorrar = true; btn.style.background = '#ef5350'; btn.style.color = '#fff'; btn.textContent = '⚠️ Pulsa otra vez para confirmar'; setTimeout(() => { seguroBorrar = false; btn.style.background = 'rgba(239,83,80,0.18)'; btn.style.color = '#ef5350'; btn.textContent = 'Borrar cuenta definitivamente'; }, 4000); return; }
          s.emit('borrar_cuenta', yo()); localStorage.clear(); sessionStorage.clear(); setTimeout(() => location.reload(), 300);
        };
        card.appendChild(btn);
      }
    });
  }, 800);
})();
