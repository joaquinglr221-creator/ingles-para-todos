// ---------- Motivación, juegos, repaso, buscador, diálogos, progreso y ajustes ----------
// Se carga antes de js/app.js: aquí solo se definen funciones; las de app.js (esc, speak, render, TEMAS…)
// se usan cuando ya existen, al dibujar las pantallas.

// ---------- Fechas ----------
const isoDe = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const hoyISO = () => isoDe(new Date());
const sumarDias = (iso, n) => {
  const d = new Date(`${iso}T12:00:00`);
  d.setDate(d.getDate() + n);
  return isoDe(d);
};

// ---------- Ajustes: nombre, meta diaria, tema claro/oscuro, sonidos y modo proyector ----------
function leerAjustes() {
  const base = { nombre: "", meta: 30, tema: "auto", sonido: true, proyector: false };
  try {
    return { ...base, ...JSON.parse(localStorage.getItem("ajustes") || "{}") };
  } catch {
    return base;
  }
}
let ajustes = leerAjustes();
function guardarAjustes() {
  try {
    localStorage.setItem("ajustes", JSON.stringify(ajustes));
  } catch {}
  aplicarAjustes();
}
function aplicarAjustes() {
  const r = document.documentElement;
  if (ajustes.tema === "auto") delete r.dataset.tema;
  else r.dataset.tema = ajustes.tema;
  r.classList.toggle("proyector", !!ajustes.proyector);
  let b = document.getElementById("salir-proyector");
  if (ajustes.proyector && !b && document.body) {
    b = document.createElement("button");
    b.id = "salir-proyector";
    b.dataset.g = "proyector";
    b.textContent = "✕ Salir del modo proyector";
    document.body.appendChild(b);
  } else if (!ajustes.proyector && b) b.remove();
}
aplicarAjustes();
document.addEventListener("DOMContentLoaded", aplicarAjustes);

// ---------- Sonidos, avisos y confeti ----------
let audioCtx = null;
function sonar(tipo) {
  if (!ajustes.sonido) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const notas = { bien: [660, 880], mal: [240, 190], fin: [523, 659, 784, 1047] }[tipo] || [];
    notas.forEach((f, i) => {
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      o.type = tipo === "mal" ? "triangle" : "sine";
      o.frequency.value = f;
      const t = audioCtx.currentTime + i * 0.1;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.18, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      o.connect(g).connect(audioCtx.destination);
      o.start(t);
      o.stop(t + 0.25);
    });
  } catch {}
}

function avisar(texto, fiesta = false) {
  let caja = document.getElementById("avisos");
  if (!caja) {
    caja = document.createElement("div");
    caja.id = "avisos";
    document.body.appendChild(caja);
  }
  const t = document.createElement("div");
  t.className = "aviso";
  t.textContent = texto;
  caja.appendChild(t);
  setTimeout(() => t.classList.add("fuera"), 2600);
  setTimeout(() => t.remove(), 3100);
  if (fiesta) confeti();
}

function confeti() {
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
  const capa = document.createElement("div");
  capa.className = "confeti";
  const colores = ["#5b4cf0", "#f59e0b", "#10b981", "#ec4899", "#06b6d4", "#facc15"];
  capa.innerHTML = Array.from({ length: 60 }, () => {
    const x = Math.random() * 100;
    const c = colores[Math.floor(Math.random() * colores.length)];
    const d = 1.6 + Math.random() * 1.4;
    const t = Math.random() * 0.5;
    return `<span style="--x:${x}vw;--c:${c};--d:${d}s;--t:${t}s;--r:${Math.random() * 720}deg"></span>`;
  }).join("");
  document.body.appendChild(capa);
  setTimeout(() => capa.remove(), 3600);
}

// ---------- Actividad: puntos, racha diaria, meta y medallas ----------
let actividad = null;
const act = () =>
  (actividad = actividad || {
    dias: {}, xp: 0, juegos: 0, perfectos: 0, pron: 0, dialogos: {}, mejor: {}, medallas: {}, metas: 0,
    ...store.get("actividad", {}),
  });
const guardarAct = () => store.set("actividad", act());

function ganarXP(n) {
  const a = act();
  const h = hoyISO();
  const antes = a.dias[h] || 0;
  a.dias[h] = antes + n;
  a.xp += n;
  if (antes < ajustes.meta && a.dias[h] >= ajustes.meta) {
    a.metas = (a.metas || 0) + 1;
    guardarAct();
    sonar("fin");
    avisar(`🎯 ¡Cumpliste tu meta de hoy! (${ajustes.meta} puntos)`, true);
  } else {
    guardarAct();
    if (n >= 10) avisar(`+${n} ⭐`);
  }
  revisarMedallas();
}

function racha() {
  const a = act();
  let d = hoyISO();
  if (!a.dias[d]) d = sumarDias(d, -1); // si hoy todavía no estudia, la racha de ayer sigue viva
  let n = 0;
  while (a.dias[d]) {
    n++;
    d = sumarDias(d, -1);
  }
  return n;
}
const xpHoy = () => act().dias[hoyISO()] || 0;

const temasAprobados = () => Object.values(TEMAS).flat().filter((t) => aprobado(t.id)).length;

function medallas() {
  const a = act();
  const r = racha();
  return [
    { id: "primer-paso", icono: "👣", nombre: "Primer paso", desc: "Completa la primera parte de un tema", ok: () => Object.keys(progreso).length > 0 },
    { id: "tema-1", icono: "🏁", nombre: "Primer tema", desc: "Aprueba el examen de un tema", ok: () => temasAprobados() >= 1 },
    { id: "temas-5", icono: "📘", nombre: "5 temas", desc: "Aprueba 5 temas", ok: () => temasAprobados() >= 5 },
    { id: "temas-10", icono: "📗", nombre: "10 temas", desc: "Aprueba 10 temas", ok: () => temasAprobados() >= 10 },
    { id: "temas-25", icono: "📚", nombre: "25 temas", desc: "Aprueba 25 temas", ok: () => temasAprobados() >= 25 },
    ...NIVELES.map((n) => ({
      id: `nivel-${n.code}`, icono: "🏆", nombre: `Nivel ${n.code}`, desc: `Aprueba todos los temas de ${n.code}`,
      ok: () => (TEMAS[n.code] || []).length > 0 && TEMAS[n.code].every((t) => aprobado(t.id)),
    })),
    { id: "racha-3", icono: "🔥", nombre: "3 días seguidos", desc: "Estudia 3 días seguidos", ok: () => r >= 3 },
    { id: "racha-7", icono: "🔥", nombre: "Una semana", desc: "Estudia 7 días seguidos", ok: () => r >= 7 },
    { id: "racha-30", icono: "🌟", nombre: "Un mes", desc: "Estudia 30 días seguidos", ok: () => r >= 30 },
    { id: "meta-1", icono: "🎯", nombre: "Meta cumplida", desc: "Cumple tu meta diaria", ok: () => (a.metas || 0) >= 1 },
    { id: "meta-10", icono: "🎯", nombre: "10 metas", desc: "Cumple tu meta diaria 10 veces", ok: () => (a.metas || 0) >= 10 },
    { id: "palabras-25", icono: "🧠", nombre: "25 palabras", desc: "Aprende 25 palabras en el repaso", ok: () => aprendidas() >= 25 },
    { id: "palabras-100", icono: "🧠", nombre: "100 palabras", desc: "Aprende 100 palabras en el repaso", ok: () => aprendidas() >= 100 },
    { id: "palabras-500", icono: "🎓", nombre: "500 palabras", desc: "Aprende 500 palabras en el repaso", ok: () => aprendidas() >= 500 },
    { id: "juegos-10", icono: "🎮", nombre: "Jugador", desc: "Termina 10 juegos", ok: () => a.juegos >= 10 },
    { id: "juegos-50", icono: "🕹️", nombre: "Campeón", desc: "Termina 50 juegos", ok: () => a.juegos >= 50 },
    { id: "perfecto", icono: "💯", nombre: "Perfecto", desc: "Termina un juego sin errores", ok: () => a.perfectos >= 1 },
    { id: "pron-50", icono: "🎤", nombre: "Buena pronunciación", desc: "Pronuncia bien 50 palabras u oraciones", ok: () => a.pron >= 50 },
    { id: "dialogo-1", icono: "💬", nombre: "Primera plática", desc: "Completa un diálogo", ok: () => Object.keys(a.dialogos).length >= 1 },
    { id: "dialogos-todos", icono: "🗣️", nombre: "Conversador", desc: "Completa todos los diálogos", ok: () => typeof DIALOGOS !== "undefined" && DIALOGOS.every((d) => a.dialogos[d.id]) },
    { id: "xp-1000", icono: "⭐", nombre: "1000 puntos", desc: "Junta 1000 puntos", ok: () => a.xp >= 1000 },
  ];
}

function revisarMedallas() {
  const a = act();
  let nuevas = false;
  for (const m of medallas()) {
    if (a.medallas[m.id] || !m.ok()) continue;
    a.medallas[m.id] = hoyISO();
    nuevas = true;
    setTimeout(() => {
      sonar("fin");
      avisar(`🏅 Nueva medalla: ${m.icono} ${m.nombre}`, true);
    }, 700);
  }
  if (nuevas) guardarAct();
}

// ---------- Repaso inteligente: cada palabra vuelve a salir en 1, 3, 7, 16 y 35 días si te la sabes ----------
const CAJAS = [0, 1, 3, 7, 16, 35];
let srs = null;
const srsTodo = () => (srs = srs || store.get("repaso", {}));
const guardarSrs = () => store.set("repaso", srsTodo());
function srsResultado(w, ok) {
  const s = srsTodo();
  const c = s[w.en] || (s[w.en] = { es: w.es || "", caja: 0, vence: hoyISO(), fallos: 0 });
  if (ok) c.caja = Math.min(c.caja + 1, CAJAS.length - 1);
  else {
    c.caja = 0;
    c.fallos = (c.fallos || 0) + 1;
  }
  c.vence = sumarDias(hoyISO(), ok ? CAJAS[c.caja] : 0);
  guardarSrs();
}
const srsPendientes = () =>
  Object.entries(srsTodo())
    .filter(([, c]) => c.vence <= hoyISO())
    .map(([en, c]) => palabraInfo(en) || { en, es: c.es });
const aprendidas = () => Object.values(srsTodo()).filter((c) => c.caja >= 3).length;

// Estrella ☆/★ en cada palabra: la agrega o la quita del repaso.
const botonRepaso = (w) => {
  if (!w.es || /\s\S+\s\S+\s/.test(w.en)) return ""; // solo palabras y frases cortas, no oraciones
  const en = !!srsTodo()[w.en];
  return `<button class="icon-btn estrella${en ? " on" : ""}" data-g="srs" data-en="${esc(w.en)}" data-es="${esc(w.es)}" aria-label="${en ? "Quitar del repaso" : "Agregar al repaso"}">${en ? "★" : "☆"}</button>`;
};

// ---------- Índice de todas las palabras (temas y sección Vocabulario) ----------
let indice = null;
function indicePalabras() {
  if (indice) return indice;
  indice = new Map();
  const poner = (w, donde, href) => {
    if (!w || !w.en || indice.has(w.en)) return;
    indice.set(w.en, { en: w.en, es: w.es, ejemplo: w.ejemplo, donde, href });
  };
  for (const n of NIVELES)
    for (const t of TEMAS[n.code] || []) {
      if (!tieneContenido(t)) continue;
      const donde = `${n.code} · ${t.titulo}`;
      (t.vocabulario || []).forEach((w) => poner(w, donde, `#/tema/${t.id}/vocabulario/principal`));
      (t.grupos || []).forEach((g) => g.palabras.forEach((w) => poner(w, donde, `#/tema/${t.id}/vocabulario/${g.id}`)));
    }
  for (const c of VOC)
    for (const g of c.grupos) g.palabras.forEach((w) => poner(w, `Vocabulario · ${c.titulo}`, `#/vocabulario/${c.id.slice(4)}/${g.id}`));
  return indice;
}
const palabraInfo = (en) => indicePalabras().get(en);

// Imagen de una palabra (el primer cuadro si es un clip) o null.
const fotoDe = (en) => (FOTOS[en] ? (esClip(FOTOS[en]) ? poster(FOTOS[en]) : FOTOS[en]) : null);
const figura = (w, cls = "j-img") =>
  fotoDe(w.en) ? `<img class="${cls}" src="${esc(mediaUrl(fotoDe(w.en)))}" alt="">` : `<div class="${cls} sin-foto"><span>${esc(w.es || w.en)}</span></div>`;

// ---------- Palabra del día ----------
function palabraDelDia() {
  const todas = [...indicePalabras().values()].filter((w) => w.ejemplo && fotoDe(w.en));
  if (!todas.length) return null;
  return todas[parseInt(audioKey(hoyISO()), 16) % todas.length];
}

// ---------- «Continúa donde te quedaste» ----------
function recordarUltima(route) {
  const [a, b, c, d] = route.split("/");
  let u = null;
  if (a === "tema" && findTema(b) && c) {
    const t = findTema(b);
    const s = SECCIONES.find((x) => x.id === c);
    if (s) u = { href: `#/tema/${b}/${c}${d ? `/${d}` : ""}`, icono: s.icon, titulo: t.titulo, sub: `${nivelDe(t)} · Tema ${t.num} · ${s.nombre}` };
  } else if (a === "vocabulario" && b && vocCat(b)) {
    const cat = vocCat(b);
    const g = cat.grupos.find((x) => x.id === c) || (cat.grupos.length === 1 ? cat.grupos[0] : null);
    if (g) u = { href: `#/vocabulario/${b}/${g.id}`, icono: g.icono, titulo: cat.titulo, sub: `Vocabulario · ${g.titulo}` };
  } else if (a === "dialogos" && b && typeof DIALOGOS !== "undefined") {
    const dl = DIALOGOS.find((x) => x.id === b);
    if (dl) u = { href: `#/dialogos/${b}`, icono: dl.icono, titulo: dl.titulo, sub: `Diálogo · ${dl.nivel}` };
  }
  if (u) store.set("ultima", u);
}

// ---------- Piezas de la pantalla de inicio ----------
function inicioMotivacion() {
  const meta = ajustes.meta;
  const hoy = xpHoy();
  const r = racha();
  const nMed = Object.keys(act().medallas).length;
  return `
    <div class="moti">
      <a class="moti-item" href="#/progreso"><span class="moti-n">🔥 ${r}</span><span class="moti-l">${r === 1 ? "día seguido" : "días seguidos"}</span></a>
      <a class="moti-item" href="#/progreso"><span class="moti-n">⭐ ${Math.min(hoy, meta)}/${meta}</span><span class="moti-l">meta de hoy</span>
        <span class="moti-bar"><span style="width:${Math.min(100, (hoy / meta) * 100)}%"></span></span></a>
      <a class="moti-item" href="#/progreso"><span class="moti-n">🏅 ${nMed}</span><span class="moti-l">medallas</span></a>
    </div>
    <a class="buscador" href="#/buscar"><span>🔎</span><span class="muted">Busca una palabra o un tema…</span></a>`;
}

function inicioContinuar() {
  const u = store.get("ultima", null);
  if (!u) return "";
  return `<a class="card feature continuar" href="${esc(u.href)}">
      <div class="feature-icon">▶️</div>
      <div class="grow"><p class="eyebrow">Continúa donde te quedaste</p><h2>${u.icono} ${esc(u.titulo)}</h2><p class="muted">${esc(u.sub)}</p></div>
      <span class="voc-flecha">›</span>
    </a>`;
}

function inicioPractica() {
  const pend = srsPendientes().length;
  const items = [
    { href: "#/juegos", icono: "🎮", titulo: "Juegos", nota: "Aprende jugando" },
    { href: "#/repaso", icono: "🔁", titulo: "Repaso", nota: pend ? `${pend} para hoy` : "Al día ✓", alerta: pend > 0 },
    { href: "#/dialogos", icono: "💬", titulo: "Diálogos", nota: "Practica conversaciones" },
    { href: "#/progreso", icono: "📊", titulo: "Mi progreso", nota: "Medallas y reporte" },
  ];
  return `<h2 class="section-title">Practica hoy</h2>
    <div class="tiles practica-tiles">${items
      .map((i) => `<a class="tile" href="${i.href}"><span class="tile-icon">${i.icono}</span><strong>${i.titulo}</strong><span class="tile-note${i.alerta ? " alerta" : ""}">${i.nota}</span></a>`)
      .join("")}</div>`;
}

function inicioPalabraDia() {
  const w = palabraDelDia();
  if (!w) return "";
  return `<h2 class="section-title">Palabra del día</h2>
    <div class="card palabra-dia">
      <img class="pd-img" src="${esc(mediaUrl(fotoDe(w.en)))}" alt="" data-zoom="${esc(w.en)}">
      <div class="pd-txt">
        <div class="row between" style="margin:0"><div><p class="pd-en">${esc(w.en)}</p><p class="es">${esc(w.es)}</p></div><div class="row" style="margin:0">${speakButtons(w.en)}${botonRepaso(w)}</div></div>
        <div class="word-ej"><div class="grow"><p class="ej-en">${esc(w.ejemplo[0])}</p><p class="es">${esc(w.ejemplo[1])}</p></div>${speakButtons(w.ejemplo[0])}</div>
      </div>
    </div>`;
}

function inicioPie() {
  return `<div class="pie">
      <a class="btn ghost" href="#/ajustes">⚙️ Ajustes</a>
      <button class="btn ghost" data-g="proyector">📽️ Modo proyector</button>
    </div>`;
}

// ---------- Fuentes de palabras para juegos, tarjetas y pronunciación ----------
// "repaso", "nivel-A1", "voc-<categoría>", "voc-<categoría>~<grupo>" o "tema-<id>~<lista>".
function fuente(f) {
  const unicas = (lista) => {
    const vistos = new Set();
    return lista.filter((w) => w && w.en && w.es && !vistos.has(w.en) && vistos.add(w.en));
  };
  const oracionesDe = (palabras, extra = []) => {
    const o = [...palabras.filter((w) => w.ejemplo).map((w) => w.ejemplo), ...extra.map((e) => [e.en, e.es])];
    const vistos = new Set();
    return o.filter(([en]) => !vistos.has(en) && vistos.add(en));
  };
  if (f === "repaso") {
    const p = unicas(Object.keys(srsTodo()).map((en) => palabraInfo(en) || { en, es: srsTodo()[en].es }));
    return { titulo: "Mis palabras de repaso", icono: "⭐", palabras: p, oraciones: oracionesDe(p), volver: "#/repaso" };
  }
  if (f.startsWith("nivel-")) {
    const code = f.slice(6);
    const n = NIVELES.find((x) => x.code === code);
    if (!n) return null;
    const temas = (TEMAS[code] || []).filter(tieneContenido);
    const p = unicas(temas.flatMap((t) => [...t.vocabulario, ...(t.grupos || []).flatMap((g) => g.palabras)]));
    return { titulo: `Temas de ${code}`, icono: code, palabras: p, oraciones: oracionesDe(p, temas.flatMap((t) => t.ejemplos)), volver: `#/nivel/${code}` };
  }
  if (f.startsWith("voc-")) {
    const [cid, gid] = f.slice(4).split("~");
    const c = vocCat(cid);
    if (!c) return null;
    const g = gid && c.grupos.find((x) => x.id === gid);
    const p = unicas((g ? [g] : c.grupos).flatMap((x) => x.palabras));
    return { titulo: g ? `${c.titulo} · ${g.titulo}` : c.titulo, icono: (g || c).icono, palabras: p, oraciones: oracionesDe(p), volver: g ? `#/vocabulario/${cid}/${gid}` : `#/vocabulario/${cid}` };
  }
  if (f.startsWith("tema-")) {
    const [tid, lid] = f.slice(5).split("~");
    const t = findTema(tid);
    if (!t) return null;
    const listas = vocabListas(t);
    const l = listas.find((x) => x.id === lid);
    const esOraciones = l && l.id === "ejemplos";
    const p = unicas(l && !esOraciones ? l.palabras : listas.filter((x) => x.id !== "ejemplos").flatMap((x) => x.palabras));
    return {
      titulo: l ? `${t.titulo} · ${l.titulo}` : t.titulo, icono: l ? l.icono : "📘", palabras: p,
      oraciones: oracionesDe(p, t.ejemplos), volver: `#/tema/${tid}/vocabulario${l ? `/${l.id}` : ""}`,
    };
  }
  return null;
}

// ---------- Juegos ----------
const JUEGOS = [
  { id: "que-es", icono: "🖼️", nombre: "¿Qué es?", desc: "Mira la imagen y elige la palabra en inglés." },
  { id: "escucha", icono: "👂", nombre: "Escucha y toca", desc: "Oye la palabra y toca la imagen correcta." },
  { id: "memorama", icono: "🃏", nombre: "Memorama", desc: "Encuentra las parejas de imagen y palabra." },
  { id: "reloj", icono: "⏱️", nombre: "Contra reloj", desc: "¿Cuántas aciertas en 60 segundos?" },
  { id: "oracion", icono: "🧩", nombre: "Arma la oración", desc: "Ordena las palabras para formar la oración." },
  { id: "repite", icono: "🔁", nombre: "Repite conmigo", desc: "Escucha cada oración y repítela en voz alta." },
  { id: "equipos", icono: "🏆", nombre: "Reto por equipos", desc: "Para jugar en clase, con marcador por equipos." },
];
const usaOraciones = (id) => id === "oracion" || id === "repite";

let juego = null;
let juegoTimer = null;
function pararJuegoTimer() {
  if (juegoTimer) clearInterval(juegoTimer);
  juegoTimer = null;
}

function viewJuegos() {
  return `
    <a class="back" href="#/">‹ Inicio</a>
    <div class="hero" style="text-align:left"><p class="eyebrow light">Aprende jugando</p><h1>Juegos</h1><p>Elige un juego y luego las palabras con las que quieres jugar.</p></div>
    <div class="juegos-lista">${JUEGOS.map(
      (j) => `<a class="card feature juego-card" href="#/juegos/${j.id}"><div class="feature-icon">${j.icono}</div>
        <div class="grow"><h2>${j.nombre}</h2><p class="muted">${j.desc}</p></div><span class="voc-flecha">›</span></a>`
    ).join("")}</div>`;
}

// Elegir con qué palabras jugar.
function viewElegirFuente(j) {
  const enRepaso = Object.keys(srsTodo()).length;
  const nivelTiles = NIVELES.filter((n) => (TEMAS[n.code] || []).some(tieneContenido)).map(
    (n) => `<a class="lv-tile" style="${colorNivel(n)}" href="#/juegos/${j.id}/nivel-${n.code}">
      <div class="lv-top"><span class="lv-code">${n.code}</span></div><strong class="lv-name">${esc(n.nombre)}</strong><span class="lv-meta">Palabras de los temas</span></a>`
  );
  const voc = VOC_NIVELES.map(([nv, nombre, cefr]) => {
    const cats = VOC.filter((c) => (c.nivel || "intermedio") === nv);
    return cats.length
      ? `<h2 class="section-title">Vocabulario ${nombre.toLowerCase()} <span class="muted">· ${cefr}</span></h2>
        ${vocTiles(cats.map((c) => ({ href: `#/juegos/${j.id}/${c.id}`, foto: PORTADAS[`vocabulario/${c.id}`], icono: c.icono, titulo: c.titulo, nota: `${vocTotal(c)} palabras` })))}`
      : "";
  }).join("");
  return `
    <a class="back" href="#/juegos">‹ Juegos</a>
    <h1 class="page-title"><span class="title-icon">${j.icono}</span>${j.nombre}</h1>
    <p class="muted">${j.desc} ¿Con qué palabras quieres jugar?</p>
    ${enRepaso >= 4 ? `<a class="card feature" href="#/juegos/${j.id}/repaso" style="margin-top:14px"><div class="feature-icon">⭐</div><div class="grow"><h2>Mis palabras de repaso</h2><p class="muted">${enRepaso} palabras</p></div><span class="voc-flecha">›</span></a>` : ""}
    <h2 class="section-title">Por nivel</h2>
    <div class="lv-grid">${nivelTiles.join("")}</div>
    ${voc}`;
}

// Elegir juego con palabras ya elegidas (botón «Jugar» de una lista de vocabulario).
function viewJugarCon(f) {
  const src = fuente(f);
  if (!src) return viewJuegos();
  return `
    <a class="back" href="${src.volver}">‹ Volver</a>
    <h1 class="page-title"><span class="title-icon">🎮</span>Jugar</h1>
    <p class="muted">Con: ${esc(src.titulo)}</p>
    <div class="juegos-lista" style="margin-top:14px">${JUEGOS.map(
      (j) => `<a class="card feature juego-card" href="#/juegos/${j.id}/${f}"><div class="feature-icon">${j.icono}</div>
        <div class="grow"><h2>${j.nombre}</h2><p class="muted">${j.desc}</p></div><span class="voc-flecha">›</span></a>`
    ).join("")}</div>`;
}

function distractores(w, pool, n = 3) {
  const vistos = new Set([w.en]);
  const esVistos = new Set([w.es]);
  const out = [];
  for (const x of shuffle(pool)) {
    if (vistos.has(x.en) || esVistos.has(x.es)) continue;
    vistos.add(x.en);
    esVistos.add(x.es);
    out.push(x);
    if (out.length === n) break;
  }
  return out;
}
const preguntaDe = (w, pool) => ({ w, opciones: shuffle([w, ...distractores(w, pool)]) });
// Las palabras con imagen salen primero en los juegos de imágenes.
const objetivos = (pool, n) => {
  const conFoto = pool.filter((w) => fotoDe(w.en));
  return shuffle(conFoto.length >= n ? conFoto : pool).slice(0, n);
};

function iniciarJuego(tipo, f) {
  pararJuegoTimer();
  const src = fuente(f);
  const j = { clave: `${tipo}/${f}`, tipo, f, src, i: 0, aciertos: 0, fin: false, elegida: null, tok: 0 };
  const pool = src.palabras;
  if (tipo === "que-es" || tipo === "escucha") {
    j.preguntas = objetivos(pool, 10).map((w) => preguntaDe(w, pool));
  } else if (tipo === "reloj") {
    j.estado = "listo";
    j.actual = preguntaDe(objetivos(pool, 1)[0], pool);
    j.respondidas = 0;
  } else if (tipo === "memorama") {
    const ws = objetivos(pool, 6);
    j.pares = ws;
    j.cartas = shuffle(ws.flatMap((w, k) => [{ k, cara: "img" }, { k, cara: "en" }]));
    j.abiertas = [];
    j.hechas = [];
    j.movs = 0;
  } else if (tipo === "oracion") {
    j.preguntas = shuffle(src.oraciones.filter(([en]) => {
      const n = en.split(/\s+/).length;
      return n >= 3 && n <= 12;
    })).slice(0, 6).map(([en, es]) => ({ en, es, fichas: shuffle(en.split(/\s+/).map((t, k) => ({ t, k }))), elegidas: [] }));
  } else if (tipo === "repite") {
    j.preguntas = shuffle(src.oraciones).slice(0, 8);
    j.fase = "listo";
  } else if (tipo === "equipos") {
    j.estado = "config";
    j.equipos = 2;
  }
  juego = j;
  return j;
}

function terminarJuego() {
  const j = juego;
  if (!j || j.cerrado) return;
  j.fin = true;
  j.cerrado = true;
  pararJuegoTimer();
  const a = act();
  a.juegos = (a.juegos || 0) + 1;
  const total = j.total ?? (j.preguntas ? j.preguntas.length : 0);
  if (j.tipo !== "reloj" && j.tipo !== "repite" && total && j.aciertos === total) a.perfectos = (a.perfectos || 0) + 1;
  if (j.tipo === "reloj") {
    const antes = a.mejor[j.f] || 0;
    j.record = j.aciertos > antes;
    if (j.record) a.mejor[j.f] = j.aciertos;
  }
  guardarAct();
  ganarXP(5);
  const buena = j.tipo === "reloj" ? j.aciertos >= 8 : !total || j.aciertos / total >= 0.8;
  sonar("fin");
  if (buena) confeti();
}

function pantallaFin(j, titulo, detalle) {
  const total = j.tipo === "memorama" ? j.pares.length : j.preguntas?.length;
  const parte = j.tipo === "reloj" ? Math.min(1, j.aciertos / 15) : total ? j.aciertos / total : 1;
  const estrellas = parte >= 0.9 ? 3 : parte >= 0.6 ? 2 : parte > 0 ? 1 : 0;
  return `
    <div class="hero fin-juego">
      <p class="estrellas">${"★".repeat(estrellas)}<span>${"★".repeat(3 - estrellas)}</span></p>
      <h1>${titulo}</h1>
      <p>${detalle}</p>
    </div>
    <button class="btn full" data-g="otra">Jugar otra vez</button>
    <a class="btn ghost full center" href="#/juegos/${j.tipo}">Elegir otras palabras</a>
    <a class="btn ghost full center" href="#/juegos">Otro juego</a>`;
}

const cabeceraJuego = (j, cuenta) => {
  const info = JUEGOS.find((x) => x.id === j.tipo);
  return `<div class="row between"><a class="back" href="#/juegos/${j.tipo}">‹ ${info.icono} ${info.nombre}</a>${cuenta ? `<span class="tag">${cuenta}</span>` : ""}</div>
    <p class="muted j-fuente">${esc(j.src.titulo)}</p>`;
};

function viewJuego(tipo, f) {
  const info = JUEGOS.find((x) => x.id === tipo);
  const src = fuente(f);
  if (!info || !src) return viewJuegos();
  const minimo = usaOraciones(tipo) ? 1 : 4;
  const disponibles = usaOraciones(tipo) ? src.oraciones.length : src.palabras.length;
  if (disponibles < minimo)
    return `<a class="back" href="#/juegos/${tipo}">‹ ${info.nombre}</a>
      <div class="card tip"><p>No hay suficientes ${usaOraciones(tipo) ? "oraciones" : "palabras"} aquí para este juego. Elige otra lista.</p></div>`;
  const j = juego && juego.clave === `${tipo}/${f}` ? juego : iniciarJuego(tipo, f);
  return {
    "que-es": viewQueEs, escucha: viewQueEs, reloj: viewReloj, memorama: viewMemorama, oracion: viewOracion, repite: viewRepite, equipos: viewEquipos,
  }[tipo](j);
}

// ¿Qué es? y Escucha y toca
function viewQueEs(j) {
  if (j.fin) return cabeceraJuego(j) + pantallaFin(j, `${j.aciertos} de ${j.preguntas.length}`, j.aciertos === j.preguntas.length ? "¡Perfecto! 💯" : "Las que fallaste se agregaron a tu repaso.");
  const q = j.preguntas[j.i];
  const escucha = j.tipo === "escucha";
  const resp = j.elegida;
  const opciones = q.opciones
    .map((o) => {
      const cls = resp == null ? "" : o.en === q.w.en ? " correct" : o.en === resp ? " wrong" : "";
      return escucha
        ? `<button class="op-img${cls}" data-g="resp" data-v="${esc(o.en)}" ${resp != null ? "disabled" : ""}>${figura(o, "op-foto")}${resp != null ? `<span class="op-cap">${esc(o.en)}</span>` : ""}</button>`
        : `<button class="option${cls}" data-g="resp" data-v="${esc(o.en)}" ${resp != null ? "disabled" : ""}>${esc(o.en)}</button>`;
    })
    .join("");
  const ok = resp === q.w.en;
  return `${cabeceraJuego(j, `${j.i + 1} de ${j.preguntas.length}`)}
    <div class="progress"><div style="width:${(j.i / j.preguntas.length) * 100}%"></div></div>
    ${escucha
      ? `<div class="card center escucha-card"><p class="question small">¿Qué palabra escuchas?</p>
          <div class="row center"><button class="mic altavoz" data-speak="${esc(q.w.en)}" aria-label="Escuchar">🔊</button><button class="icon-btn" data-speak="${esc(q.w.en)}" data-slow aria-label="Escuchar despacio">🐢</button></div></div>
        <div class="op-grid">${opciones}</div>`
      : `<div class="card center j-card">${figura(q.w)}<p class="question small" style="margin:12px 0 0">¿Cómo se dice en inglés?</p></div>
        <div class="options">${opciones}</div>`}
    ${resp != null
      ? `<p class="feedback ${ok ? "ok" : "bad"} center pop">${ok ? "✓ ¡Correcto!" : `✗ Es: ${esc(q.w.en)} (${esc(q.w.es)})`}</p>
        <button class="btn full" data-g="sig">${j.i + 1 < j.preguntas.length ? "Siguiente" : "Ver resultado"}</button>`
      : ""}`;
}

// Contra reloj: 60 segundos.
const RELOJ_MS = 60000;
function viewReloj(j) {
  if (j.estado === "listo") {
    const mejor = act().mejor[j.f];
    return `${cabeceraJuego(j)}
      <div class="card center"><p class="big">⏱️ 60 segundos</p><p class="muted">Contesta todas las que puedas. ${mejor ? `Tu récord con estas palabras: <strong>${mejor}</strong>.` : ""}</p></div>
      <button class="btn full" data-g="reloj-empezar">¡Empezar!</button>`;
  }
  if (j.fin)
    return cabeceraJuego(j) + pantallaFin(j, `${j.aciertos} correctas`, `${j.record ? "🏆 ¡Nuevo récord! " : ""}Contestaste ${j.respondidas} en 60 segundos.`);
  const q = j.actual;
  const queda = Math.max(0, j.hasta - Date.now());
  return `${cabeceraJuego(j)}
    <div class="reloj-top"><span id="reloj-n" class="reloj-n">${Math.ceil(queda / 1000)}</span><span class="tag ok">✓ ${j.aciertos}</span></div>
    <div class="progress reloj-bar"><div id="reloj-bar" style="width:${(queda / RELOJ_MS) * 100}%"></div></div>
    <div class="card center j-card ${j.flash || ""}">${figura(q.w)}</div>
    ${j.ultimoMal ? `<p class="feedback bad center">✗ Era: ${esc(j.ultimoMal)}</p>` : `<p class="feedback center">&nbsp;</p>`}
    <div class="options">${q.opciones.map((o) => `<button class="option" data-g="resp" data-v="${esc(o.en)}">${esc(o.en)}</button>`).join("")}</div>`;
}

function relojEmpezar() {
  const j = juego;
  j.estado = "jugando";
  j.hasta = Date.now() + RELOJ_MS;
  pararJuegoTimer();
  juegoTimer = setInterval(() => {
    if (juego !== j) return pararJuegoTimer();
    const queda = j.hasta - Date.now();
    if (queda <= 0) {
      terminarJuego();
      render();
      return;
    }
    const n = document.getElementById("reloj-n");
    const b = document.getElementById("reloj-bar");
    if (n) n.textContent = Math.ceil(queda / 1000);
    if (b) b.style.width = `${(queda / RELOJ_MS) * 100}%`;
  }, 200);
}

// Memorama: se voltean las cartas sin volver a dibujar la pantalla, para que se vea el giro.
function viewMemorama(j) {
  if (j.fin) return cabeceraJuego(j) + pantallaFin(j, `¡Encontraste las ${j.pares.length} parejas!`, `Lo hiciste en ${j.movs} intentos.`);
  return `${cabeceraJuego(j)}
    <p class="muted center">Toca dos cartas: una imagen y su palabra en inglés. Intentos: <strong id="memo-movs">${j.movs}</strong></p>
    <div class="memo">${j.cartas
      .map((c, i) => {
        const w = j.pares[c.k];
        const hecha = j.hechas.includes(c.k);
        return `<button class="carta${hecha ? " abierta hecha" : ""}" data-g="memo" data-i="${i}">
          <span class="carta-in"><span class="carta-atras">?</span><span class="carta-frente">${c.cara === "img" ? figura(w, "carta-img") : `<span class="carta-en">${esc(w.en)}</span>`}</span></span>
        </button>`;
      })
      .join("")}</div>`;
}

function memoTocar(i, el) {
  const j = juego;
  const c = j.cartas[i];
  if (j.bloqueo || j.hechas.includes(c.k) || j.abiertas.includes(i)) return;
  el.classList.add("abierta");
  j.abiertas.push(i);
  if (j.abiertas.length < 2) return;
  j.movs++;
  const m = document.getElementById("memo-movs");
  if (m) m.textContent = j.movs;
  const [a, b] = j.abiertas;
  const carta = (k) => document.querySelector(`[data-g="memo"][data-i="${k}"]`);
  if (j.cartas[a].k === j.cartas[b].k) {
    j.hechas.push(c.k);
    j.abiertas = [];
    j.aciertos++;
    sonar("bien");
    speak(j.pares[c.k].en);
    ganarXP(1);
    [a, b].forEach((k) => carta(k)?.classList.add("hecha"));
    if (j.hechas.length === j.pares.length)
      setTimeout(() => {
        if (juego !== j) return;
        terminarJuego();
        render();
      }, 1100);
  } else {
    j.bloqueo = true;
    setTimeout(() => sonar("mal"), 250);
    setTimeout(() => {
      [a, b].forEach((k) => carta(k)?.classList.remove("abierta"));
      j.abiertas = [];
      j.bloqueo = false;
    }, 1000);
  }
}

// Arma la oración
function viewOracion(j) {
  if (j.fin) return cabeceraJuego(j) + pantallaFin(j, `${j.aciertos} de ${j.preguntas.length}`, "¡Sigue practicando el orden de las palabras!");
  const q = j.preguntas[j.i];
  const usadas = new Set(q.elegidas);
  const revisada = q.ok != null;
  return `${cabeceraJuego(j, `${j.i + 1} de ${j.preguntas.length}`)}
    <div class="progress"><div style="width:${(j.i / j.preguntas.length) * 100}%"></div></div>
    <div class="card">
      <p class="muted">Ordena las palabras para decir:</p>
      <p class="question small" style="margin:4px 0 0">${esc(q.es)}</p>
    </div>
    <div class="armado${revisada ? (q.ok ? " ok" : " bad") : ""}">${q.elegidas.length
      ? q.elegidas.map((k) => `<button class="ficha" data-g="quitar" data-k="${k}" ${revisada ? "disabled" : ""}>${esc(q.fichas.find((x) => x.k === k).t)}</button>`).join("")
      : `<span class="muted">Toca las palabras en orden…</span>`}</div>
    <div class="banco">${q.fichas.map((x) => `<button class="ficha${usadas.has(x.k) ? " usada" : ""}" data-g="ficha" data-k="${x.k}" ${usadas.has(x.k) || revisada ? "disabled" : ""}>${esc(x.t)}</button>`).join("")}</div>
    ${revisada
      ? `<p class="feedback ${q.ok ? "ok" : "bad"} pop">${q.ok ? "✓ ¡Correcto!" : "✗ Así se dice:"}</p>
        <div class="line"><p class="grow en">${esc(q.en)}</p>${speakButtons(q.en)}</div>
        <button class="btn full" data-g="sig">${j.i + 1 < j.preguntas.length ? "Siguiente" : "Ver resultado"}</button>`
      : `<div class="row"><button class="btn ghost" data-g="borrar-oracion" ${q.elegidas.length ? "" : "disabled"}>↺ Borrar</button></div>
        <button class="btn full" data-g="revisar-oracion" ${q.elegidas.length === q.fichas.length ? "" : "disabled"}>Revisar</button>`}`;
}

// Repite conmigo: escucha, tu turno, escucha despacio, tu turno; y pasa sola a la siguiente.
function hablarYLuego(texto, lento, fn) {
  speak(texto, lento);
  const est = (texto.split(/\s+/).length * (lento ? 0.62 : 0.42) + 1.3) * 1000;
  let hecho = false;
  const listo = () => {
    if (hecho) return;
    hecho = true;
    setTimeout(fn, 350);
  };
  const a = currentAudio;
  if (a && RECORDED[audioKey(texto)]) {
    a.addEventListener("ended", listo, { once: true });
    setTimeout(listo, est * 1.5 + 2000); // por si el audio no avisa que terminó (o no pudo sonar)
  } else setTimeout(listo, est);
}

function repiteAvanzar() {
  const j = juego;
  if (!j || j.tipo !== "repite" || j.pausado || j.fin) return;
  const tok = ++j.tok;
  const vivo = () => juego === j && j.tok === tok && !j.pausado;
  const [en] = j.preguntas[j.i];
  const turno = 1600 + en.split(/\s+/).length * 600;
  const lento = j.fase === "despacio";
  hablarYLuego(en, lento, () => {
    if (!vivo()) return;
    j.fase = lento ? "turno2" : "turno";
    j.turnoMs = lento ? turno * 1.3 : turno;
    render();
    setTimeout(() => {
      if (!vivo()) return;
      if (!lento) j.fase = "despacio";
      else {
        ganarXP(1);
        j.aciertos++;
        j.i++;
        if (j.i >= j.preguntas.length) {
          terminarJuego();
          render();
          return;
        }
        j.fase = "escucha";
      }
      render();
      repiteAvanzar();
    }, j.turnoMs);
  });
}

function viewRepite(j) {
  if (j.fin) return cabeceraJuego(j) + pantallaFin(j, "¡Muy bien!", `Repetiste ${j.preguntas.length} oraciones. Practicar en voz alta es la mejor forma de soltarte a hablar.`);
  if (j.fase === "listo")
    return `${cabeceraJuego(j)}
      <div class="card tip"><p>🎧 Vas a escuchar cada oración <strong>dos veces</strong>: normal y despacio.</p><p>🗣️ Cuando veas <strong>«Tu turno»</strong>, repítela en voz alta, igual que la oíste.</p></div>
      <button class="btn full" data-g="repite-empezar">Empezar</button>`;
  const [en, es] = j.preguntas[j.i];
  const turno = j.fase === "turno" || j.fase === "turno2";
  const msg = { escucha: "🎧 Escucha…", despacio: "🐢 Ahora despacio…", turno: "🗣️ ¡Tu turno! Repite en voz alta", turno2: "🗣️ ¡Otra vez! Repite despacio" }[j.fase];
  return `${cabeceraJuego(j, `${j.i + 1} de ${j.preguntas.length}`)}
    <div class="progress"><div style="width:${(j.i / j.preguntas.length) * 100}%"></div></div>
    <div class="card center repite-card${turno ? " turno" : ""}">
      <p class="pron-text">${esc(en)}</p>
      <p class="es">${esc(es)}</p>
      <p class="repite-msg">${j.pausado ? "⏸️ En pausa" : msg}</p>
      ${turno && !j.pausado ? `<div class="turno-barra"><div style="animation-duration:${j.turnoMs}ms"></div></div>` : ""}
    </div>
    <div class="row center">
      <button class="btn ghost" data-g="repite-pausa">${j.pausado ? "▶️ Continuar" : "⏸️ Pausa"}</button>
      <button class="btn ghost" data-g="repite-sig">⏭️ Siguiente</button>
    </div>`;
}

// Reto por equipos (para el salón, con el modo proyector).
const COLORES_EQUIPO = ["#5b4cf0", "#f59e0b", "#10b981", "#ec4899"];
const RONDAS_EQUIPO = 5;
function viewEquipos(j) {
  if (j.estado === "config")
    return `${cabeceraJuego(j)}
      <div class="card">
        <h2>¿Cuántos equipos?</h2>
        <div class="row">${[2, 3, 4].map((n) => `<button class="btn${j.equipos === n ? "" : " ghost"}" data-g="equipos-n" data-n="${n}">${n} equipos</button>`).join("")}</div>
        <p class="muted" style="margin-top:12px">Cada equipo contesta ${RONDAS_EQUIPO} preguntas por turnos. Tú tocas la respuesta que diga el equipo. Tip: activa el 📽️ modo proyector.</p>
      </div>
      <button class="btn full" data-g="equipos-empezar">Empezar el reto</button>`;
  const marcador = `<div class="marcador">${j.puntos
    .map((p, k) => `<div class="equipo${!j.fin && k === j.i % j.equipos ? " turno" : ""}" style="--eq:${COLORES_EQUIPO[k]}"><span>Equipo ${k + 1}</span><strong>${p}</strong></div>`)
    .join("")}</div>`;
  if (j.fin) {
    const max = Math.max(...j.puntos);
    const ganadores = j.puntos.map((p, k) => (p === max ? k + 1 : 0)).filter(Boolean);
    return `${cabeceraJuego(j)}${marcador}
      <div class="hero fin-juego"><p class="estrellas">🏆</p><h1>${ganadores.length > 1 ? `¡Empate! Equipos ${ganadores.join(" y ")}` : `¡Gana el equipo ${ganadores[0]}!`}</h1><p>${max} puntos</p></div>
      <button class="btn full" data-g="otra">Jugar otra vez</button>
      <a class="btn ghost full center" href="#/juegos/equipos">Elegir otras palabras</a>`;
  }
  const q = j.preguntas[j.i];
  const eq = j.i % j.equipos;
  const resp = j.elegida;
  const ok = resp === q.w.en;
  return `${cabeceraJuego(j, `Pregunta ${j.i + 1} de ${j.preguntas.length}`)}
    ${marcador}
    <p class="turno-equipo" style="--eq:${COLORES_EQUIPO[eq]}">Turno del equipo ${eq + 1}</p>
    <div class="card center j-card">${figura(q.w)}<p class="question small" style="margin:12px 0 0">¿Cómo se dice en inglés?</p></div>
    <div class="options">${q.opciones
      .map((o) => {
        const cls = resp == null ? "" : o.en === q.w.en ? " correct" : o.en === resp ? " wrong" : "";
        return `<button class="option${cls}" data-g="resp" data-v="${esc(o.en)}" ${resp != null ? "disabled" : ""}>${esc(o.en)}</button>`;
      })
      .join("")}</div>
    ${resp != null
      ? `<p class="feedback ${ok ? "ok" : "bad"} center pop">${ok ? `✓ ¡Punto para el equipo ${eq + 1}!` : `✗ Era: ${esc(q.w.en)}`}</p>
        <button class="btn full" data-g="sig">${j.i + 1 < j.preguntas.length ? `Siguiente: equipo ${((j.i + 1) % j.equipos) + 1}` : "Ver ganador"}</button>`
      : ""}`;
}

function responder(v) {
  const j = juego;
  if (!j) return;
  if (j.tipo === "reloj") {
    if (j.fin || j.estado !== "jugando") return;
    const q = j.actual;
    const ok = v === q.w.en;
    j.respondidas++;
    if (ok) {
      j.aciertos++;
      ganarXP(1);
    }
    srsResultado(q.w, ok);
    sonar(ok ? "bien" : "mal");
    j.flash = ok ? "flash-ok" : "flash-mal";
    j.ultimoMal = ok ? "" : `${q.w.en} (${q.w.es})`;
    let w = objetivos(j.src.palabras, 2).find((x) => x.en !== q.w.en) || q.w;
    j.actual = preguntaDe(w, j.src.palabras);
    return;
  }
  if (j.elegida != null) return;
  j.elegida = v;
  const q = j.preguntas[j.i];
  const ok = v === q.w.en;
  if (ok) {
    j.aciertos++;
    if (j.tipo === "equipos") j.puntos[j.i % j.equipos]++;
    else ganarXP(2);
  }
  if (j.tipo !== "equipos") srsResultado(q.w, ok);
  sonar(ok ? "bien" : "mal");
  speak(q.w.en);
}

function siguientePregunta() {
  const j = juego;
  if (j.tipo === "oracion") {
    j.i++;
    if (j.i >= j.preguntas.length) terminarJuego();
    return;
  }
  j.elegida = null;
  j.i++;
  j.hablado = false;
  if (j.i >= j.preguntas.length) {
    if (j.tipo === "equipos") {
      j.fin = true;
      sonar("fin");
      confeti();
      const a = act();
      a.juegos = (a.juegos || 0) + 1;
      guardarAct();
      revisarMedallas();
    } else terminarJuego();
  }
}

// ---------- Tarjetas que se voltean ----------
function viewTarjetas(f) {
  const src = fuente(f);
  if (!src) return viewJuegos();
  return `
    <a class="back" href="${src.volver}">‹ Volver</a>
    <h1 class="page-title"><span class="title-icon">🃏</span>Tarjetas</h1>
    <p class="muted">${esc(src.titulo)} · Mira la imagen, piensa la palabra en inglés y toca la tarjeta para voltearla.</p>
    <div class="flips">${src.palabras
      .map((w) => `<button class="flip" data-g="tarjeta" data-en="${esc(w.en)}">
        <span class="flip-in">
          <span class="flip-cara">${figura(w, "flip-img")}${fotoDe(w.en) ? `<span class="flip-es">${esc(w.es)}</span>` : ""}</span>
          <span class="flip-cara flip-atras"><span class="flip-en">${esc(w.en)}</span><span class="flip-es">${esc(w.es)}</span><span class="flip-oir">🔊</span></span>
        </span>
      </button>`)
      .join("")}</div>
    <a class="btn full center" href="#/jugar/${f}">🎮 Jugar con estas palabras</a>`;
}

// ---------- Pronunciación de cualquier lista de palabras (usa la práctica de js/app.js) ----------
function viewPronunciar(f) {
  const src = fuente(f);
  if (!src) return viewJuegos();
  const set = { id: f, titulo: src.titulo, icono: "🎤", modo: "palabra", lista: src.palabras };
  return viewPronSet(set, `pron/${f}`, src.volver, () => {});
}

// ---------- Repaso inteligente ----------
let rep = null; // { lista, i, volteada, bien, fin }
function viewRepaso() {
  const pend = srsPendientes();
  const total = Object.keys(srsTodo()).length;
  if (rep && rep.fin) {
    const r = rep;
    return `<a class="back" href="#/">‹ Inicio</a>
      <div class="hero"><p class="estrellas">🧠</p><h1>¡Repaso terminado!</h1><p>Te sabías ${r.bien} de ${r.lista.length}. Las que no, vuelven a salir pronto.</p></div>
      ${pend.length ? `<button class="btn full" data-g="rep-empezar">Repasar ${Math.min(pend.length, 20)} más</button>` : ""}
      <a class="btn ghost full center" href="#/">Volver al inicio</a>`;
  }
  if (!rep) {
    const manana = Object.values(srsTodo()).filter((c) => c.vence === sumarDias(hoyISO(), 1)).length;
    return `<a class="back" href="#/">‹ Inicio</a>
      <div class="hero" style="text-align:left"><p class="eyebrow light">Repaso inteligente</p><h1>${pend.length ? `${pend.length} palabras para hoy` : "¡Todo al día! ✓"}</h1>
        <p>Cada palabra vuelve a salir justo antes de que se te olvide: al día siguiente, a los 3 días, a la semana…</p></div>
      <div class="stats">
        <div class="stat"><strong>${total}</strong><span>en tu repaso</span></div>
        <div class="stat"><strong>${aprendidas()}</strong><span>aprendidas</span></div>
        <div class="stat"><strong>${manana}</strong><span>para mañana</span></div>
      </div>
      ${pend.length
        ? `<button class="btn full" data-g="rep-empezar">Empezar el repaso</button>`
        : `<div class="card tip"><p>Las palabras llegan aquí solas cuando juegas (sobre todo las que fallas) y cuando tocas la ☆ junto a una palabra.</p></div>
           <a class="btn full center" href="#/juegos">🎮 Ir a los juegos</a>`}
      ${total >= 4 ? `<a class="btn ghost full center" href="#/jugar/repaso">Jugar con mis palabras</a>` : ""}`;
  }
  const w = rep.lista[rep.i];
  return `<div class="row between"><a class="back" href="#/repaso" data-g="rep-salir">‹ Repaso</a><span class="tag">${rep.i + 1} de ${rep.lista.length}</span></div>
    <div class="progress"><div style="width:${(rep.i / rep.lista.length) * 100}%"></div></div>
    <button class="flip grande${rep.volteada ? " volteada" : ""}" data-g="voltear" data-en="${esc(w.en)}">
      <span class="flip-in">
        <span class="flip-cara">${figura(w, "flip-img")}<span class="flip-es">${esc(w.es)}</span><span class="muted">Toca para ver la respuesta</span></span>
        <span class="flip-cara flip-atras"><span class="flip-en">${esc(w.en)}</span><span class="flip-es">${esc(w.es)}</span>
          ${w.ejemplo ? `<span class="flip-ej">${esc(w.ejemplo[0])}</span>` : ""}<span class="flip-oir">🔊</span></span>
      </span>
    </button>
    <div class="rep-botones" ${rep.volteada ? "" : "hidden"}>
      <button class="btn rep-mal" data-g="rep-mal">😕 No me la sabía</button>
      <button class="btn rep-ok" data-g="rep-ok">😊 Me la sabía</button>
    </div>`;
}

function repResponder(ok) {
  const w = rep.lista[rep.i];
  srsResultado(w, ok);
  sonar(ok ? "bien" : "mal");
  if (ok) {
    rep.bien++;
    ganarXP(2);
  }
  rep.i++;
  rep.volteada = false;
  if (rep.i >= rep.lista.length) {
    rep.fin = true;
    ganarXP(5);
    sonar("fin");
    confeti();
  }
}

// ---------- Buscador ----------
let busqueda = "";
const sinAcentos = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
function resultadosBusqueda(q) {
  const s = sinAcentos(q);
  if (s.length < 2) return `<p class="muted center" style="margin-top:20px">Escribe al menos 2 letras, en inglés o en español.</p>`;
  const temas = [];
  for (const n of NIVELES)
    for (const t of TEMAS[n.code] || [])
      if (tieneContenido(t) && sinAcentos(`${t.titulo} ${t.contexto}`).includes(s)) temas.push({ t, n });
  const cats = VOC.filter((c) => sinAcentos(`${c.titulo} ${c.desc}`).includes(s));
  const dlg = typeof DIALOGOS !== "undefined" ? DIALOGOS.filter((d) => sinAcentos(`${d.titulo} ${d.escena}`).includes(s)) : [];
  const palabras = [...indicePalabras().values()]
    .map((w) => {
      const en = sinAcentos(w.en);
      const es = sinAcentos(w.es || "");
      const enSin = en.replace(/^(a|an|the|to) /, "");
      const rango = enSin === s || en === s || es === s ? 0 : enSin.startsWith(s) || es.startsWith(s) ? 1 : en.includes(s) || es.includes(s) ? 2 : 9;
      return { w, rango };
    })
    .filter((x) => x.rango < 9)
    .sort((a, b) => a.rango - b.rango || a.w.en.length - b.w.en.length)
    .slice(0, 40);
  if (!temas.length && !cats.length && !palabras.length && !dlg.length) return `<p class="muted center" style="margin-top:20px">No encontré «${esc(q)}». Prueba con otra palabra.</p>`;
  return `
    ${temas.length ? `<h2 class="section-title">Temas</h2><div class="levels">${temas.slice(0, 10).map(({ t, n }) => `<a class="level" style="${colorNivel(n)}" href="#/tema/${t.id}"><div class="level-code small">${n.code}</div><div class="grow"><strong>${esc(t.titulo)}</strong><p class="muted">${esc(t.contexto)}</p></div></a>`).join("")}</div>` : ""}
    ${cats.length ? `<h2 class="section-title">Vocabulario</h2>${vocTiles(cats.map((c) => ({ href: `#/vocabulario/${c.id.slice(4)}`, foto: PORTADAS[`vocabulario/${c.id}`], icono: c.icono, titulo: c.titulo, nota: `${vocTotal(c)} palabras` })))}` : ""}
    ${dlg.length ? `<h2 class="section-title">Diálogos</h2><div class="levels">${dlg.map((d) => `<a class="level" href="#/dialogos/${d.id}"><div class="level-code small">${d.icono}</div><div class="grow"><strong>${esc(d.titulo)}</strong><p class="muted">${esc(d.escena)}</p></div></a>`).join("")}</div>` : ""}
    ${palabras.length ? `<h2 class="section-title">Palabras</h2><div class="card">${palabras.map(({ w }) => filaPalabra(w) + `<a class="donde" href="${w.href}">${esc(w.donde)} ›</a>`).join("")}</div>` : ""}`;
}

function viewBuscar() {
  return `
    <a class="back" href="#/">‹ Inicio</a>
    <h1 class="page-title"><span class="title-icon">🔎</span>Buscar</h1>
    <input id="buscar-input" class="answer" type="search" value="${esc(busqueda)}" placeholder="Ej.: doctor, comida, pasado, jacket…" autocomplete="off" autocapitalize="off" spellcheck="false">
    <div id="buscar-res">${resultadosBusqueda(busqueda)}</div>`;
}

// ---------- Mini diálogos ----------
let dlg = null; // { id, paso, mensajes, orden, malas, errores, fin, esperando }
function viewDialogos() {
  if (typeof DIALOGOS === "undefined") return viewHome();
  const hechos = act().dialogos;
  const niveles = [...new Set(DIALOGOS.map((d) => d.nivel))];
  return `
    <a class="back" href="#/">‹ Inicio</a>
    <div class="hero" style="text-align:left"><p class="eyebrow light">Habla en situaciones reales</p><h1>Diálogos</h1><p>Platica con un personaje: escucha lo que te dice y elige la mejor respuesta.</p></div>
    ${niveles
      .map((nv) => {
        const n = NIVELES.find((x) => x.code === nv);
        return `<h2 class="section-title">${nv} · ${esc(n ? n.nombre : "")}</h2>
          <div class="levels" style="${n ? colorNivel(n) : ""}">${DIALOGOS.filter((d) => d.nivel === nv)
            .map((d) => `<a class="level" href="#/dialogos/${d.id}"><div class="level-code small${hechos[d.id] ? " done" : ""}">${hechos[d.id] ? "✓" : d.icono}</div>
              <div class="grow"><strong>${esc(d.titulo)}</strong><p class="muted">${esc(d.escena)}</p></div></a>`)
            .join("")}</div>`;
      })
      .join("")}`;
}

function dlgIniciar(d) {
  dlg = { id: d.id, paso: 0, mensajes: [], orden: null, malas: [], errores: 0, fin: false, tok: 0 };
  dlgAvanzar(d);
}
// Muestra y dice las líneas del personaje hasta el siguiente turno del alumno.
function dlgAvanzar(d) {
  const s = dlg;
  const p = d.pasos[s.paso];
  if (!p) {
    s.fin = true;
    const a = act();
    const primera = !a.dialogos[d.id];
    a.dialogos[d.id] = true;
    guardarAct();
    ganarXP(primera ? 15 : 5);
    sonar("fin");
    confeti();
    return;
  }
  if (p.quien === "ellos") {
    s.mensajes.push({ quien: "ellos", en: p.en, es: p.es });
    s.paso++;
    s.esperando = true;
    const tok = ++s.tok;
    setTimeout(() => {
      if (dlg !== s || s.tok !== tok) return;
      hablarYLuego(p.en, false, () => {
        if (dlg !== s || s.tok !== tok) return;
        s.esperando = false;
        dlgAvanzar(d);
        render();
      });
    }, 350);
    return;
  }
  s.orden = shuffle([{ en: p.en, ok: true }, ...p.malas]);
  s.malas = [];
}

function dlgElegir(d, k) {
  const s = dlg;
  const p = d.pasos[s.paso];
  const o = s.orden[k];
  if (!o || s.esperando) return;
  if (!o.ok) {
    if (!s.malas.includes(k)) {
      s.malas.push(k);
      s.errores++;
    }
    s.nota = o.nota;
    sonar("mal");
    return;
  }
  sonar("bien");
  ganarXP(2);
  s.nota = "";
  s.mensajes.push({ quien: "tu", en: p.en });
  s.paso++;
  s.orden = null;
  s.esperando = true;
  const tok = ++s.tok;
  hablarYLuego(p.en, false, () => {
    if (dlg !== s || s.tok !== tok) return;
    s.esperando = false;
    dlgAvanzar(d);
    render();
  });
}

function viewDialogo(d) {
  if (!dlg || dlg.id !== d.id) dlgIniciar(d);
  const s = dlg;
  const burbujas = s.mensajes
    .map((m) =>
      m.quien === "ellos"
        ? `<div class="msg ellos"><span class="msg-av">${d.avatar}</span><div class="burbuja" data-g="dlg-tr"><p>${esc(m.en)}</p><p class="msg-es">${esc(m.es)}</p></div>${speakButtons(m.en).split("</button>")[0]}</button></div>`
        : `<div class="msg tu"><div class="burbuja"><p>${esc(m.en)}</p></div></div>`
    )
    .join("");
  let abajo = "";
  if (s.fin)
    abajo = `<div class="hero fin-juego"><p class="estrellas">💬</p><h1>¡Completaste el diálogo!</h1><p>${s.errores ? `Te equivocaste ${s.errores} ${s.errores === 1 ? "vez" : "veces"}. ¡Inténtalo otra vez para hacerlo perfecto!` : "¡Sin ningún error! 💯"}</p></div>
      <button class="btn full" data-g="dlg-otra">Repetir el diálogo</button>
      <a class="btn ghost full center" href="#/dialogos">Otros diálogos</a>`;
  else if (s.orden && !s.esperando)
    abajo = `<p class="muted center" style="margin:6px 0 10px">Elige tu respuesta:</p>
      <div class="options">${s.orden.map((o, k) => `<button class="option${s.malas.includes(k) ? " wrong" : ""}" data-g="dlg" data-k="${k}" ${s.malas.includes(k) ? "disabled" : ""}>${esc(o.en)}</button>`).join("")}</div>
      ${s.nota ? `<div class="card warn pop" style="margin-top:12px"><p>✗ ${esc(s.nota)}</p></div>` : ""}`;
  else abajo = `<p class="muted center escribiendo">${d.avatar} …</p>`;
  return `
    <div class="row between"><a class="back" href="#/dialogos">‹ Diálogos</a><span class="tag">${d.nivel}</span></div>
    <h1 class="page-title"><span class="title-icon">${d.icono}</span>${esc(d.titulo)}</h1>
    <div class="card tip"><p>${esc(d.escena)} Platicas con: <strong>${esc(d.con)}</strong> ${d.avatar}</p><p class="muted">Toca un mensaje para ver la traducción.</p></div>
    <div class="chat">${burbujas}</div>
    ${abajo}`;
}

// ---------- Mi progreso y reporte ----------
function viewProgreso() {
  revisarMedallas();
  const a = act();
  const meds = medallas();
  const ganadas = meds.filter((m) => a.medallas[m.id]);
  const hoy = hoyISO();
  const dias = Array.from({ length: 35 }, (_, k) => sumarDias(hoy, k - 34));
  const maxDia = Math.max(ajustes.meta, ...dias.map((d) => a.dias[d] || 0));
  const dificiles = Object.entries(srsTodo())
    .filter(([, c]) => c.fallos)
    .sort((x, y) => y[1].fallos - x[1].fallos)
    .slice(0, 8);
  const res = store.get("ubicacion", null);
  return `
    <a class="back" href="#/">‹ Inicio</a>
    <div class="hero" style="text-align:left">
      <p class="eyebrow light">${ajustes.nombre ? esc(ajustes.nombre) : "Mi progreso"}</p>
      <h1>⭐ ${a.xp} puntos</h1>
      <p>🔥 ${racha()} ${racha() === 1 ? "día seguido" : "días seguidos"} · 🏅 ${ganadas.length} de ${meds.length} medallas</p>
    </div>
    <div class="card">
      <div class="row between" style="margin:0"><h2 style="margin:0">Meta de hoy</h2><a class="link" href="#/ajustes">Cambiar</a></div>
      <div class="progress"><div style="width:${Math.min(100, (xpHoy() / ajustes.meta) * 100)}%"></div></div>
      <p class="muted">${xpHoy()} de ${ajustes.meta} puntos${xpHoy() >= ajustes.meta ? " · ¡Cumplida! 🎯" : ""}</p>
      <h2 style="margin-top:16px">Últimas 5 semanas</h2>
      <div class="calendario">${dias.map((d) => {
        const v = a.dias[d] || 0;
        const nivel = v ? Math.min(4, Math.ceil((v / maxDia) * 4)) : 0;
        return `<span class="dia n${nivel}${d === hoy ? " hoy" : ""}" title="${d}: ${v} puntos"></span>`;
      }).join("")}</div>
    </div>
    <div class="stats">
      <div class="stat"><strong>${temasAprobados()}</strong><span>temas aprobados</span></div>
      <div class="stat"><strong>${aprendidas()}</strong><span>palabras aprendidas</span></div>
      <div class="stat"><strong>${a.juegos || 0}</strong><span>juegos</span></div>
      <div class="stat"><strong>${Object.keys(a.dialogos).length}</strong><span>diálogos</span></div>
      <div class="stat"><strong>${a.pron || 0}</strong><span>bien pronunciadas</span></div>
      <div class="stat"><strong>${Object.keys(srsTodo()).length}</strong><span>en repaso</span></div>
    </div>
    <div class="card"><h2>Temas por nivel</h2>
      <div class="scores">${NIVELES.map((n) => {
        const t = (TEMAS[n.code] || []).filter(tieneContenido);
        const h = t.filter((x) => aprobado(x.id)).length;
        return `<div class="score-row" style="${colorNivel(n)}"><strong>${n.code}</strong><div class="progress lvp"><div style="width:${t.length ? (h / t.length) * 100 : 0}%"></div></div><span class="muted">${h}/${t.length}</span></div>`;
      }).join("")}</div>
    </div>
    ${dificiles.length ? `<div class="card"><h2>Palabras que más se te dificultan</h2>${dificiles.map(([en, c]) => `<div class="line"><div class="grow"><p class="en">${esc(en)}</p><p class="es">${esc(c.es)} · ${c.fallos} ${c.fallos === 1 ? "error" : "errores"}</p></div>${speakButtons(en)}</div>`).join("")}</div>` : ""}
    <h2 class="section-title">Medallas</h2>
    <div class="medallas">${meds.map((m) => `<div class="medalla${a.medallas[m.id] ? " on" : ""}"><span class="med-ic">${m.icono}</span><strong>${esc(m.nombre)}</strong><span class="muted">${esc(m.desc)}</span></div>`).join("")}</div>
    <div class="card tip" style="margin-top:16px">
      <h2>📤 Enviar mi reporte</h2>
      <p class="muted">Manda a tu maestro un resumen de tu avance por WhatsApp, correo o mensaje.</p>
      ${ajustes.nombre ? "" : `<p class="muted" style="margin-top:6px">Primero escribe tu nombre en <a class="link" href="#/ajustes">Ajustes</a>.</p>`}
      <button class="btn full" data-g="compartir">Enviar reporte</button>
    </div>
    ${res ? `<p class="muted center">Nivel del examen de ubicación: ${esc(res.nivel)}</p>` : ""}`;
}

function textoReporte() {
  const a = act();
  const res = store.get("ubicacion", null);
  const u = store.get("ultima", null);
  const porNivel = NIVELES.map((n) => {
    const t = (TEMAS[n.code] || []).filter(tieneContenido);
    return `${n.code}: ${t.filter((x) => aprobado(x.id)).length}/${t.length}`;
  }).join(" · ");
  const dificiles = Object.entries(srsTodo())
    .filter(([, c]) => c.fallos)
    .sort((x, y) => y[1].fallos - x[1].fallos)
    .slice(0, 8)
    .map(([en]) => en);
  const ultimos7 = Array.from({ length: 7 }, (_, k) => sumarDias(hoyISO(), -k)).filter((d) => a.dias[d]).length;
  return [
    "📊 Reporte de English for Everyone",
    `Alumno: ${ajustes.nombre || "(sin nombre)"}`,
    `Fecha: ${new Date().toLocaleDateString("es-MX")}`,
    res ? `Nivel del examen de ubicación: ${res.nivel}` : null,
    `Racha: ${racha()} días · Estudió ${ultimos7} de los últimos 7 días`,
    `Puntos: ${a.xp}`,
    `Temas aprobados: ${temasAprobados()} (${porNivel})`,
    u ? `Va en: ${u.titulo} · ${u.sub}` : null,
    `Palabras aprendidas: ${aprendidas()} · En repaso: ${Object.keys(srsTodo()).length}`,
    `Juegos: ${a.juegos || 0} · Diálogos: ${Object.keys(a.dialogos).length} · Bien pronunciadas: ${a.pron || 0}`,
    dificiles.length ? `Palabras difíciles: ${dificiles.join(", ")}` : null,
    `Medallas: ${Object.keys(a.medallas).length} de ${medallas().length}`,
  ]
    .filter(Boolean)
    .join("\n");
}

async function compartirReporte() {
  const texto = textoReporte();
  try {
    if (navigator.share) {
      await navigator.share({ title: "Mi reporte de inglés", text: texto });
      return;
    }
  } catch (e) {
    if (e && e.name === "AbortError") return;
  }
  try {
    await navigator.clipboard.writeText(texto);
    avisar("📋 Reporte copiado. Pégalo en WhatsApp o en un correo.");
  } catch {
    window.prompt("Copia tu reporte:", texto);
  }
}

// ---------- Ajustes ----------
function viewAjustes() {
  const op = (k, v, txt) => `<button class="btn${ajustes[k] === v ? "" : " ghost"}" data-g="aj" data-k="${k}" data-v="${esc(JSON.stringify(v))}">${txt}</button>`;
  return `
    <a class="back" href="#/">‹ Inicio</a>
    <h1 class="page-title"><span class="title-icon">⚙️</span>Ajustes</h1>
    <div class="card"><h2>Tu nombre</h2><p class="muted">Aparece en tu reporte para el maestro.</p>
      <input id="aj-nombre" class="answer" value="${esc(ajustes.nombre)}" placeholder="Escribe tu nombre" autocomplete="name"></div>
    <div class="card"><h2>Meta diaria</h2><p class="muted">Puntos que quieres juntar cada día.</p>
      <div class="row">${op("meta", 10, "10 · Relajada")}${op("meta", 30, "30 · Normal")}${op("meta", 50, "50 · Seria")}${op("meta", 100, "100 · Intensa")}</div></div>
    <div class="card"><h2>Apariencia</h2>
      <div class="row">${op("tema", "auto", "Automático")}${op("tema", "claro", "☀️ Claro")}${op("tema", "oscuro", "🌙 Oscuro")}</div></div>
    <div class="card"><h2>Sonidos</h2><p class="muted">Sonido al acertar o fallar en los juegos.</p>
      <div class="row">${op("sonido", true, "🔔 Con sonido")}${op("sonido", false, "🔕 Sin sonido")}</div></div>
    <div class="card"><h2>Modo proyector</h2><p class="muted">Letras e imágenes grandes para usar la app en el salón.</p>
      <div class="row">${op("proyector", false, "Normal")}${op("proyector", true, "📽️ Proyector")}</div></div>`;
}

// ---------- Rutas nuevas (las llama render() de js/app.js) ----------
function viewExtra(route) {
  const [a, b, c] = route.split("/");
  if (a === "buscar") return viewBuscar();
  if (a === "juegos") {
    if (!b) return viewJuegos();
    const j = JUEGOS.find((x) => x.id === b);
    if (!j) return viewJuegos();
    return c ? viewJuego(b, c) : viewElegirFuente(j);
  }
  if (a === "jugar" && b) return viewJugarCon(b);
  if (a === "tarjetas" && b) return viewTarjetas(b);
  if (a === "pronunciar" && b) return viewPronunciar(b);
  if (a === "repaso") return viewRepaso();
  if (a === "progreso") return viewProgreso();
  if (a === "ajustes") return viewAjustes();
  if (a === "dialogos" && typeof DIALOGOS !== "undefined") {
    const d = b && DIALOGOS.find((x) => x.id === b);
    return d ? viewDialogo(d) : viewDialogos();
  }
  return null;
}

function despuesDeRender(route) {
  const [a] = route.split("/");
  if (a === "buscar") {
    const i = document.getElementById("buscar-input");
    if (i && document.activeElement !== i) {
      i.focus();
      i.setSelectionRange(i.value.length, i.value.length);
    }
  }
  if (juego && juego.tipo === "escucha" && !juego.fin && !juego.hablado && route === `juegos/escucha/${juego.f}`) {
    juego.hablado = true;
    setTimeout(() => speak(juego.preguntas[juego.i].w.en), 300);
  }
  if (a === "dialogos" && dlg) {
    const chat = document.querySelector(".chat");
    if (chat) window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
  }
}

// Al salir de una pantalla se detienen relojes y voces de los juegos y diálogos.
window.addEventListener("hashchange", () => {
  const route = location.hash.replace(/^#\/?/, "");
  if (juego && !route.startsWith(`juegos/${juego.clave}`)) {
    pararJuegoTimer();
    juego = null;
  }
  if (dlg && route !== `dialogos/${dlg.id}`) dlg = null;
  if (rep && route !== "repaso") rep = null;
});

document.addEventListener("input", (e) => {
  if (e.target.id === "buscar-input") {
    busqueda = e.target.value;
    const r = document.getElementById("buscar-res");
    if (r) r.innerHTML = resultadosBusqueda(busqueda);
  } else if (e.target.id === "aj-nombre") {
    ajustes.nombre = e.target.value.trim();
    guardarAjustes();
  }
});

document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-g]");
  if (!b) return;
  const g = b.dataset.g;
  const route = location.hash.replace(/^#\/?/, "");
  if (g === "srs") {
    e.preventDefault();
    const s = srsTodo();
    if (s[b.dataset.en]) {
      delete s[b.dataset.en];
      avisar("Quitada de tu repaso");
    } else {
      s[b.dataset.en] = { es: b.dataset.es, caja: 0, vence: hoyISO(), fallos: 0 };
      avisar("⭐ Agregada a tu repaso");
    }
    guardarSrs();
    const on = !!s[b.dataset.en];
    document.querySelectorAll(`[data-g="srs"][data-en="${CSS.escape(b.dataset.en)}"]`).forEach((x) => {
      x.classList.toggle("on", on);
      x.textContent = on ? "★" : "☆";
    });
    return;
  }
  if (g === "tarjeta") {
    const vuelta = !b.classList.contains("volteada");
    b.classList.toggle("volteada");
    if (vuelta) speak(b.dataset.en);
    return;
  }
  if (g === "voltear") {
    if (!rep) return;
    b.classList.add("volteada");
    if (!rep.volteada) speak(b.dataset.en);
    rep.volteada = true;
    const bt = document.querySelector(".rep-botones");
    if (bt) bt.hidden = false;
    return;
  }
  if (g === "dlg-tr") return b.classList.toggle("ver");
  if (g === "memo") return memoTocar(Number(b.dataset.i), b);
  if (g === "proyector") {
    ajustes.proyector = !ajustes.proyector;
    guardarAjustes();
    avisar(ajustes.proyector ? "📽️ Modo proyector activado" : "Modo normal");
    return render();
  }
  if (g === "aj") {
    ajustes[b.dataset.k] = JSON.parse(b.dataset.v);
    guardarAjustes();
    return render();
  }
  if (g === "compartir") return compartirReporte();
  if (g === "rep-empezar") {
    rep = { lista: shuffle(srsPendientes()).slice(0, 20), i: 0, volteada: false, bien: 0, fin: false };
    window.scrollTo(0, 0);
    return render();
  }
  if (g === "rep-ok" || g === "rep-mal") {
    repResponder(g === "rep-ok");
    window.scrollTo(0, 0);
    return render();
  }
  if (g === "rep-salir") {
    rep = null;
    return render();
  }
  if (g === "dlg" || g === "dlg-otra") {
    const d = DIALOGOS.find((x) => x.id === route.split("/")[1]);
    if (!d) return;
    if (g === "dlg-otra") dlgIniciar(d);
    else dlgElegir(d, Number(b.dataset.k));
    return render();
  }
  // Juegos
  if (!juego) return;
  if (g === "resp") responder(b.dataset.v);
  else if (g === "sig") {
    siguientePregunta();
    window.scrollTo(0, 0);
  } else if (g === "otra") {
    const { tipo, f } = juego;
    const equipos = juego.equipos;
    iniciarJuego(tipo, f);
    if (tipo === "equipos") juego.equipos = equipos;
    window.scrollTo(0, 0);
  } else if (g === "reloj-empezar") relojEmpezar();
  else if (g === "ficha" || g === "quitar") {
    const q = juego.preguntas[juego.i];
    const k = Number(b.dataset.k);
    if (g === "ficha" && !q.elegidas.includes(k)) q.elegidas.push(k);
    if (g === "quitar") q.elegidas = q.elegidas.filter((x) => x !== k);
  } else if (g === "borrar-oracion") juego.preguntas[juego.i].elegidas = [];
  else if (g === "revisar-oracion") {
    const q = juego.preguntas[juego.i];
    const dicha = q.elegidas.map((k) => q.fichas.find((x) => x.k === k).t).join(" ");
    q.ok = normalize(dicha) === normalize(q.en);
    if (q.ok) {
      juego.aciertos++;
      ganarXP(3);
    }
    sonar(q.ok ? "bien" : "mal");
    speak(q.en);
  } else if (g === "repite-empezar") {
    juego.fase = "escucha";
    render();
    return repiteAvanzar();
  } else if (g === "repite-pausa") {
    juego.pausado = !juego.pausado;
    juego.tok++;
    if (!juego.pausado) {
      juego.fase = "escucha";
      render();
      return repiteAvanzar();
    }
    if (currentAudio) currentAudio.pause();
  } else if (g === "repite-sig") {
    juego.tok++;
    juego.i++;
    if (juego.i >= juego.preguntas.length) terminarJuego();
    else if (!juego.pausado) {
      juego.fase = "escucha";
      render();
      return repiteAvanzar();
    }
  } else if (g === "equipos-n") juego.equipos = Number(b.dataset.n);
  else if (g === "equipos-empezar") {
    const pool = juego.src.palabras;
    juego.preguntas = objetivos(pool, juego.equipos * RONDAS_EQUIPO).map((w) => preguntaDe(w, pool));
    while (juego.preguntas.length < juego.equipos * RONDAS_EQUIPO) juego.preguntas.push(preguntaDe(shuffle(pool)[0], pool));
    juego.puntos = Array(juego.equipos).fill(0);
    juego.estado = "jugando";
  } else return;
  render();
});
