window.dcTimbre = (function(){
  let iv = null, ctx = null;
  document.addEventListener('click', () => { if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); });
  const notas = [[523.25,0],[659.25,0.13],[783.99,0.26],[1046.5,0.39],[783.99,0.58],[1046.5,0.72],[1174.66,0.88],[1318.51,1.04]];
  return function(on, autor) {
    clearInterval(iv); iv = null; if (!on) return;
    if (autor && 'Notification' in window && Notification.permission === 'granted') new Notification('DarChat · Llamada entrante', { body: autor + ' te está llamando', icon: '/fondo.png' });
    const play = () => { try {
      if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
      notas.forEach(([f, t]) => {
        const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'triangle'; o2.type = 'sine'; o.frequency.setValueAtTime(f, ctx.currentTime + t); o2.frequency.setValueAtTime(f * 2, ctx.currentTime + t);
        g.gain.setValueAtTime(0.001, ctx.currentTime + t); g.gain.exponentialRampToValueAtTime(0.28, ctx.currentTime + t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + t + 0.45);
        o.connect(g); o2.connect(g); g.connect(ctx.destination); o.start(ctx.currentTime + t); o2.start(ctx.currentTime + t); o.stop(ctx.currentTime + t + 0.48); o2.stop(ctx.currentTime + t + 0.48);
      });
    } catch(e){} };
    play(); iv = setInterval(play, 2200);
  };
})();
