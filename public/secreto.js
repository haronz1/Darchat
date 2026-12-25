(function(){
  const s = io(), td = document.querySelector('.top-der'), box = document.getElementById('mensajes');
  const yo = () => (document.getElementById('mi-nom')?.textContent || '').trim();
  const gd = () => (document.getElementById('c-tit')?.textContent || '').trim();
  let sec = false;
  if (td && !document.getElementById('btn-sec')) {
    const bs = document.createElement('button'); bs.type='button'; bs.id='btn-sec'; bs.className='icon-btn';
    bs.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>';
    bs.onclick = () => { sec = !sec; bs.style.color = sec ? '#4fae4e' : ''; s.emit('secreto_ev', { para: gd().toLowerCase(), autor: yo(), tipo: sec ? 'on' : 'off' }); }; td.prepend(bs);
  }
  document.addEventListener('click', e => {
    const btnB = e.target.closest('button');
    if (btnB && btnB.textContent.includes('Bloquear') && yo() && gd()) {
      const blq = !btnB.dataset.blq; btnB.dataset.blq = blq ? '1' : '';
      s.emit('bloquear_usuario', { yoId: yo().toLowerCase(), targetNom: gd(), bloquear: blq });
    }
  });
  setInterval(() => { if (yo() && gd() && document.hasFocus()) s.emit('mensaje_leido', { para: gd(), de: yo() }); }, 2000);
  s.on('mensaje_leido', p => {
    if (yo().toLowerCase() === (p.para||'').toLowerCase() && gd().toLowerCase() === (p.de||'').toLowerCase()) {
      document.querySelectorAll('.msg.yo').forEach(m => { if (!m.querySelector('.visto')) { const sp = document.createElement('div'); sp.className = 'visto'; sp.style.cssText = 'font-size:10px;color:#5288c1;text-align:right;margin-top:2px'; sp.textContent = '✓✓ Abierto'; m.appendChild(sp); } });
    }
  });
  window.addEventListener('keyup', e => { if (sec && e.key === 'PrintScreen') s.emit('secreto_ev', { para: gd().toLowerCase(), autor: yo(), tipo: 'cap' }); });
  s.on('secreto_ev', p => { if (yo().toLowerCase() !== p.para) return; const d = document.createElement('div'); d.style.cssText='background:#3b1818;border:1px solid #ef5350;color:#ff8a80;padding:8px;border-radius:10px;text-align:center;font-size:12px;margin:8px auto'; d.textContent = p.tipo==='cap' ? '⚠️ ' + p.autor + ' intentó sacar captura' : (p.tipo==='on' ? '🔒 ' + p.autor + ' activó chat secreto' : '🔓 Chat secreto cerrado'); box.appendChild(d); });
})();
