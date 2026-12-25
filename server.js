const express = require('express'), compression = require('compression'), http = require('http'), { Server } = require('socket.io'), fs = require('fs'), path = require('path'), os = require('os');
const app = express(); app.use(compression({ level: 9 }));
const server = http.createServer(app), io = new Server(server, { maxHttpBufferSize: 5e7, pingTimeout: 60000, pingInterval: 25000 });
const PUBLIC_DIR = path.join(__dirname, 'public'); app.use((req, res, next) => { res.set("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate"); next(); });
app.use(express.static(PUBLIC_DIR));

const UP_DIR = path.join(os.tmpdir(), "darchat-uploads");
if (!fs.existsSync(UP_DIR)) fs.mkdirSync(UP_DIR, { recursive: true });
app.use("/uploads", express.static(UP_DIR));
app.post("/subir", express.raw({ type: "*/*", limit: "50mb" }), (req, res) => {
  const ext = (req.headers["x-ext"] || "bin").replace(/[^a-z0-9]/gi, "");
  const nom = Date.now() + "-" + Math.random().toString(36).slice(2, 7) + "." + ext;
  fs.writeFileSync(path.join(UP_DIR, nom), req.body);
  res.json({ ok: true, url: "/uploads/" + nom });
});

app.get('/', (req, res) => res.sendFile(path.join(PUBLIC_DIR, 'index.html')));
app.get('/api/fondos', (req, res) => { const a = fs.existsSync(PUBLIC_DIR) ? fs.readdirSync(PUBLIC_DIR).filter(f => /\.(png|jpe?g|webp)$/i.test(f) && f !== 'fondo.png') : []; res.json(a.map(f => '/' + f)); });

const REDIS_URL = process.env.UPSTASH_REDIS_REST_URL || "https://upstash.io";
const REDIS_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || "";
let db = { usuarios: {}, grupos: [] };
async function cargarDB() {
  if (!REDIS_TOKEN) return;
  try {
    const r = await fetch(REDIS_URL + "/get/darchat_db", { headers: { Authorization: "Bearer " + REDIS_TOKEN } });
    const j = await r.json();
    if (j.result) db = JSON.parse(j.result);
    console.log("Base de datos cargada desde Upstash");
  } catch (e) { console.log("Error cargando Upstash:", e.message); }
}
cargarDB();
function guardarDB() {
  if (!REDIS_TOKEN) return;
  fetch(REDIS_URL + "/set/darchat_db", {
    method: "POST",
    headers: { Authorization: "Bearer " + REDIS_TOKEN },
    body: JSON.stringify(db)
  }).catch(e => console.log("Error guardando Upstash:", e.message));
}

const conectados = {}, codigosRec = {};
io.on('connection', (socket) => {
  socket.on('borrar_cuenta', (nom) => {
    const id = (nom || "").trim().toLowerCase();
    for (const k in db.usuarios) {
      if (k === id || (db.usuarios[k].nombre && db.usuarios[k].nombre.trim().toLowerCase() === id)) {
        delete db.usuarios[k];
      }
    }
    Object.values(db.usuarios).forEach(u => { u.amigos = (u.amigos||[]).filter(a => a !== id); });
    guardarDB();
    console.log("[BORRADO REAL] Cuenta eliminada del disco:", id);
  });
  socket.on('registrar_llamadas', nom => { if (nom && nom !== 'Usuario') { const id = nom.trim().toLowerCase(); conectados[id] = socket.id; socket.usuarioId = id; } });
  socket.on('pedir_foto', (id, cb) => cb(db.usuarios[id]?.foto || ''));
  socket.on('guardar_foto', ({ id, foto }) => { if (db.usuarios[id]) { db.usuarios[id].foto = foto; guardarDB(); io.emit('foto_actualizada', { id, foto }); } });
  socket.on('registrar', ({ user, pass, correo }, cb) => {
    const id = (user||'').trim().toLowerCase(), c = (correo||'').trim().toLowerCase();
    if (id.length < 3) return cb({ ok: false, msg: "El usuario debe tener mínimo 3 caracteres" });
    if (!pass || pass.length < 6) return cb({ ok: false, msg: "La contraseña debe tener mínimo 6 caracteres" });if (c && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c)) return cb({ ok: false, msg: 'Escribe un correo electrónico válido' });
    if (db.usuarios[id]) return cb({ ok: false, msg: 'Ese nombre ya existe' });
    db.usuarios[id] = { nombre: user.trim(), pass, correo: c, amigos: [] }; guardarDB();
    conectados[id] = socket.id; socket.usuarioId = id; cb({ ok: true, usuario: db.usuarios[id], grupos: db.grupos });
  });
  socket.on('login', ({ user, pass }, cb) => {
    const id = (user||'').trim().toLowerCase(), u = db.usuarios[id];
    if (!u || u.pass !== pass) return cb({ ok: false, msg: 'Usuario o clave incorrectos' });
    conectados[id] = socket.id; socket.usuarioId = id; cb({ ok: true, usuario: u, grupos: db.grupos });
  });
  socket.on('pedir_codigo', ({ correo }, cb) => { const c = (correo||'').trim().toLowerCase(), u = Object.values(db.usuarios).find(x => x.correo === c); if(!u) return cb({ok:false, msg:'Correo no registrado'}); const cod = String(Math.floor(100000 + Math.random()*900000)); codigosRec[c] = cod; console.log('[RECUPERAR] Código para ' + c + ': ' + cod); cb({ok:true, msg:'Código generado (mira tu terminal)'}); });
  socket.on('cambiar_clave', ({ correo, codigo, nuevaPass }, cb) => { const c = (correo||'').trim().toLowerCase(); if(codigosRec[c] !== codigo) return cb({ok:false, msg:'Código incorrecto'}); const u = Object.values(db.usuarios).find(x => x.correo === c); if(!u) return cb({ok:false, msg:'Error'}); u.pass = nuevaPass; delete codigosRec[c]; guardarDB(); cb({ok:true, msg:'Contraseña actualizada'}); });
  socket.on('agregar_amigo', ({ yoId, amigoNombre }, cb) => { const aId = amigoNombre.trim().toLowerCase(); if (!db.usuarios[aId]) return cb({ ok: false, msg: 'Usuario no encontrado' }); if (aId === yoId) return cb({ ok: false, msg: 'No puedes añadirte' }); if (!db.usuarios[yoId].amigos.includes(aId)) { db.usuarios[yoId].amigos.push(aId); if (!db.usuarios[aId].amigos.includes(yoId)) db.usuarios[aId].amigos.push(yoId); guardarDB(); } cb({ ok: true, amigos: db.usuarios[yoId].amigos.map(a => db.usuarios[a].nombre) }); });
  socket.on('crear_grupo', ({ nombreGrupo }, cb) => { const n = { id: 'grp_' + Date.now(), nombre: nombreGrupo.trim() }; db.grupos.push(n); guardarDB(); io.emit('nuevo_grupo', n); cb({ ok: true, grupo: n }); });
  
  socket.on("bloquear_usuario", ({ yoId, targetNom, bloquear }) => {
    const id = (yoId||"").trim().toLowerCase(), tid = (targetNom||"").trim().toLowerCase();
    if (!db.usuarios[id]) return;
    db.usuarios[id].bloqueados = db.usuarios[id].bloqueados || [];
    if (bloquear && !db.usuarios[id].bloqueados.includes(tid)) db.usuarios[id].bloqueados.push(tid);
    if (!bloquear) db.usuarios[id].bloqueados = db.usuarios[id].bloqueados.filter(x => x !== tid);
    guardarDB();
  });
  socket.on("mensaje_leido", p => { const t = conectados[(p.para||"").trim().toLowerCase()]; if (t) io.to(t).emit("mensaje_leido", p); });

  socket.on("mensaje_cifrado", p => {
    const aut = (p.autor||"").trim().toLowerCase();
    const dest = Object.values(db.usuarios).find(u => u.nombre.toLowerCase() === (p.para||"").trim().toLowerCase());
    if (dest && (dest.bloqueados||[]).includes(aut)) return;
    socket.broadcast.emit("mensaje_cifrado", p);
  });
  
  socket.on("archivo_chat", p => {
    const aut = (p.autor||"").trim().toLowerCase(), pid = (p.para||"").trim().toLowerCase();
    if (db.usuarios[pid] && (db.usuarios[pid].bloqueados||[]).includes(aut)) return;
    socket.broadcast.emit("archivo_chat", p);
  });
  socket.on('secreto_ev', p => socket.broadcast.emit('secreto_ev', p));
  
  socket.on("webrtc_senal", p => {
    const pid = (p.para||"").trim().toLowerCase(), aut = (p.autor||"").trim().toLowerCase();
    if (db.usuarios[pid] && (db.usuarios[pid].bloqueados||[]).includes(aut)) return;
    const t = conectados[pid]; if (t) io.to(t).emit("webrtc_senal", p);
  });
  socket.on('disconnect', () => { if (socket.usuarioId && conectados[socket.usuarioId] === socket.id) delete conectados[socket.usuarioId]; });
});
server.listen(process.env.PORT || 3000, '0.0.0.0', () => console.log('DarChat Server v3 Listo'));
