(function(){
  const s = io(), td = document.querySelector('.top-der');
  const yo = () => (document.getElementById('mi-nom')?.textContent || '').trim();
  const gd = () => (document.getElementById('c-tit')?.textContent || '').trim();
  setInterval(() => { if (yo() && yo() !== 'Usuario') s.emit('registrar_llamadas', yo()); }, 2000);
  document.addEventListener('click', e => { if (e.target.closest('#btn-call')) ll(0); if (e.target.closest('#btn-video')) ll(1); });
  if (td && !document.getElementById('btn-call')) {
    const b1 = document.createElement('button'); b1.type='button'; b1.id='btn-call'; b1.className='icon-btn'; b1.innerHTML='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>';
    const b2 = document.createElement('button'); b2.type='button'; b2.id='btn-video'; b2.className='icon-btn'; b2.innerHTML='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/></svg>';
    td.prepend(b2); td.prepend(b1);
  }
  const mc = document.createElement('div'); mc.className='modal'; mc.style.display='none';
  mc.innerHTML='<div class="card" style="max-width:400px"><div id="c-av-call" style="width:80px;height:80px;border-radius:50%;background:#5288c1;color:#fff;font-size:32px;font-weight:bold;display:grid;place-items:center;margin:0 auto 12px;background-size:cover;background-position:center;border:3px solid rgba(255,255,255,0.15)">?</div><h2 id="c-t">Llamando</h2><p id="c-e">Llamando...</p><video id="v-rem" autoplay playsinline style="width:100%;background:#000;border-radius:10px"></video><video id="v-loc" autoplay muted playsinline style="width:80px;border-radius:8px"></video><audio id="a-rem" autoplay></audio><br><button type="button" id="b-ok" class="btn-ok" style="background:#4fae4e;display:none">Contestar</button> <button type="button" id="b-no" class="btn-ok" style="background:#ef5350">Colgar</button></div>';
  document.body.appendChild(mc);
  let pc=null, st=null, ds=null, op=null, tm=null, seg=0;
  const cfg = { iceServers: [{ urls: 'stun:' + ['stun', 'l', 'google', 'com'].join('.') + ':19302' }] };
  function crono(on){ clearInterval(tm); seg=0; if(!on) return; tm=setInterval(()=>{ seg++; document.getElementById('c-e').textContent=String(Math.floor(seg/60)).padStart(2,'0')+':'+String(seg%60).padStart(2,'0'); }, 1000); }
  async function crearPC(v) {
    st = null;
    try { st = await navigator.mediaDevices.getUserMedia({audio:true, video:!!v}); } catch(e) { try { st = await navigator.mediaDevices.getUserMedia({audio:true}); } catch(e2){} }
    if (st) document.getElementById('v-loc').srcObject = st;
    pc = new RTCPeerConnection(cfg);
    if (st) st.getTracks().forEach(t => pc.addTrack(t, st));
    pc.ontrack = e => { const vr = document.getElementById('v-rem'), ar = document.getElementById('a-rem'); vr.srcObject = e.streams[0]; ar.srcObject = e.streams[0]; vr.play().catch(()=>{}); ar.play().catch(()=>{}); };
    pc.onicecandidate = e => { if (e.candidate && ds) s.emit('webrtc_senal', {para:ds, tipo:'ice', data:e.candidate, autor:yo()}); };
  }
  async function ll(v) { const n = gd(); if (!yo() || !n) return; ds = n.toLowerCase(); mc.style.display='flex'; document.getElementById('c-t').textContent='Llamando a '+n; document.getElementById('c-e').textContent='Llamando...'; document.getElementById('b-ok').style.display='none'; await crearPC(v); const of = await pc.createOffer(); await pc.setLocalDescription(of); s.emit('webrtc_senal', {para:ds, tipo:'oferta', data:of, conVideo:!!v, autor:yo()}); }
  function cg(a) { if(window.dcTimbre) window.dcTimbre(0); crono(0); if (a && ds) s.emit('webrtc_senal', {para:ds, tipo:'colgar', autor:yo()}); if (st) st.getTracks().forEach(t=>t.stop()); if (pc) pc.close(); pc=null; st=null; mc.style.display='none'; }
  document.getElementById('b-no').onclick = () => cg(1);
  s.on('webrtc_senal', async p => {
    if (p.tipo==='oferta') { ds=p.autor.trim().toLowerCase(); op=p; mc.style.display='flex'; document.getElementById('c-t').textContent=p.autor; document.getElementById('c-e').textContent='Llamada entrante...'; if(window.dcTimbre) window.dcTimbre(1, p.autor); const bo=document.getElementById('b-ok'); bo.style.display='block'; bo.onclick=async()=>{ bo.style.display='none'; if(window.dcTimbre) window.dcTimbre(0); crono(1); await crearPC(op.conVideo); await pc.setRemoteDescription(new RTCSessionDescription(op.data)); const an=await pc.createAnswer(); await pc.setLocalDescription(an); s.emit('webrtc_senal',{para:ds,tipo:'respuesta',data:an,autor:yo()}); }; }
    else if (p.tipo==='respuesta' && pc) { crono(1); await pc.setRemoteDescription(new RTCSessionDescription(p.data)); }
    else if (p.tipo==='ice' && pc) { try { await pc.addIceCandidate(new RTCIceCandidate(p.data)); } catch(e){} }
    else if (p.tipo==='colgar') cg(0);
  });
})();
(function(){
  const s = io(), ct = document.getElementById('c-t'), av = document.getElementById('c-av-call');
  if (!ct || !av) return;
  new MutationObserver(() => {
    const nom = ct.textContent.replace('Llamando a ', '').trim();
    if (!nom || nom === 'Llamando') return;
    av.style.backgroundImage = ''; av.textContent = nom[0].toUpperCase();
    s.emit('pedir_foto', nom.toLowerCase(), f => { if (f) { av.style.backgroundImage = 'url(' + f + ')'; av.textContent = ''; } });
  }).observe(ct, { childList: true, characterData: true, subtree: true });
})();
(function(){
  const s = io(), ct = document.getElementById('c-t'), av = document.getElementById('c-av-call');
  if (!ct || !av) return;
  function copiarFoto(nom) {
    const id = nom.toLowerCase();
    let img = document.getElementById('c-av')?.style.backgroundImage || '';
    document.querySelectorAll('.item').forEach(it => { if ((it.querySelector('.nom')?.textContent||'').trim().toLowerCase() === id) { const f = it.querySelector('.av')?.style.backgroundImage; if (f) img = f; } });
    if (img && img.includes('url')) { av.style.backgroundImage = img; av.textContent = ''; }
    else s.emit('pedir_foto', id, f => { if (f) { av.style.backgroundImage = 'url(' + f + ')'; av.textContent = ''; } });
  }
  setInterval(() => { const n = ct.textContent.replace('Llamando a ', '').trim(); if (n && n !== 'Llamando') copiarFoto(n); }, 500);
})();
