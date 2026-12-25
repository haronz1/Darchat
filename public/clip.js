(function(){
  const s = io(), f = document.getElementById('form'), inp = document.getElementById('inp'), box = document.getElementById('mensajes');
  const yo = () => (document.getElementById('mi-nom')?.textContent || '').trim();
  const gd = () => (document.getElementById('c-tit')?.textContent || '').trim().toLowerCase();
  const vis = document.createElement('div'); vis.id = 'visor-media';
  vis.style.cssText = 'display:none;position:fixed;inset:0;background:rgba(0,0,0,0.92);z-index:9999;flex-direction:column;align-items:center;justify-content:center;padding:16px';
  vis.innerHTML = '<div style="position:absolute;top:16px;right:20px;display:flex;gap:16px"><a id="vis-dl" download="darchat" style="color:#fff;font-size:22px;text-decoration:none">⬇</a><button id="vis-x" style="background:none;border:none;color:#fff;font-size:26px;cursor:pointer">✕</button></div><div id="vis-cont"></div>';
  document.body.appendChild(vis);
  document.getElementById('vis-x').onclick = () => { vis.style.display = 'none'; document.getElementById('vis-cont').innerHTML = ''; };
  window.abrirVisor = (src, esVid) => { vis.style.display = 'flex'; document.getElementById('vis-dl').href = src; document.getElementById('vis-cont').innerHTML = esVid ? `<video src="${src}" controls autoplay playsinline style="max-width:95vw;max-height:82vh;border-radius:10px"></video>` : `<img src="${src}" style="max-width:95vw;max-height:82vh;border-radius:10px;object-fit:contain">`; };
  function ver(aut, src, nom, tipo, mio) {
    const d = document.createElement('div'); d.className = 'msg ' + (mio ? 'yo' : 'otro');
    const esImg = tipo.startsWith('image/') || src.startsWith('data:image'), esVid = tipo.startsWith('video/') || src.startsWith('data:video');
    let h = `<a href="${src}" download="${nom}" style="color:#5288c1;font-weight:bold;display:block;margin-top:4px">📄 ${nom}</a>`;
    if (esImg) h = `<img src="${src}" onclick="abrirVisor(this.src,false)" style="max-width:230px;max-height:260px;object-fit:cover;border-radius:10px;display:block;margin-top:4px;cursor:pointer">`;
    if (esVid) h = `<div onclick="abrirVisor('${src}',true)" style="position:relative;cursor:pointer;margin-top:4px"><video src="${src}" preload="metadata" style="max-width:230px;border-radius:10px;display:block;background:#000"></video><span style="position:absolute;inset:0;display:grid;place-items:center;font-size:34px;color:#fff;text-shadow:0 2px 8px #000">▶</span></div>`;
    d.innerHTML = `<div class="aut">${aut}</div>` + h; box.appendChild(d); box.scrollTop = box.scrollHeight;
  }
  if (f && inp && !document.getElementById('btn-clip')) {
    const fi = document.createElement('input'); fi.type = 'file'; fi.style.display = 'none'; document.body.appendChild(fi);
    const bc = document.createElement('button'); bc.type = 'button'; bc.id = 'btn-clip'; bc.className = 'icon-btn';
    bc.style.cssText = 'background:rgba(23,33,43,0.72);backdrop-filter:blur(10px);color:#fff;border:1px solid rgba(255,255,255,0.14);width:42px;height:42px;flex-shrink:0';
    bc.innerHTML = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>';
    bc.onclick = () => fi.click(); f.insertBefore(bc, inp);
    fi.onchange = async e => {
      const file = e.target.files[0]; if (!file || !yo()) return;
      if (file.size > 45 * 1024 * 1024) return alert('Máximo 45 MB por vídeo');
      const ext = file.name.split('.').pop() || 'bin';
      const res = await fetch('/subir', { method: 'POST', headers: { 'x-ext': ext }, body: file }).then(r => r.json()).catch(() => null);
      if (res && res.ok) { ver(yo(), res.url, file.name, file.type, true); s.emit('archivo_chat', { para: gd(), autor: yo(), url: res.url, nom: file.name, tipo: file.type }); }
      fi.value = '';
    };
  }
  s.on('archivo_chat', p => { if (yo().toLowerCase() === (p.para||'').trim().toLowerCase()) ver(p.autor, p.url || p.img, p.nom || 'archivo', p.tipo || '', false); });
})();
