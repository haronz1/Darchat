(function(){
  const s = io();
  const yo = () => (document.getElementById('mi-nom')?.textContent || '').trim().toLowerCase();
  const tit = () => (document.getElementById('c-tit')?.textContent || '').trim().toLowerCase();
  document.addEventListener('click', () => { if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission(); }, { once: true });
  function avisar(autor, texto) {
    if (!yo() || autor.toLowerCase() === yo()) return;
    if (document.hasFocus() && tit() === autor.toLowerCase()) return;
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('DarChat · ' + autor, { body: 'Te llegó un mensaje de ' + autor + ': ' + texto, icon: '/fondo.png' });
    }
  }
  s.on('mensaje_cifrado', p => {
    try { avisar(p.autor, decodeURIComponent(escape(atob(p.texto)))); } catch (e) { avisar(p.autor, 'Nuevo mensaje'); }
  });
  s.on('archivo_chat', p => { if (p.para === yo()) avisar(p.autor, '📎 Te envió un archivo'); });
})();
