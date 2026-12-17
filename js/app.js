const $ = (sel, root = document) => root.querySelector(sel);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// ---------- Datos guardados en el celular de cada alumno ----------
const store = {
  get(key, fallback) {
    try {
      const v = localStorage.getItem(key);
      return v ? JSON.parse(v) : fallback;
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  },
};

// ---------- Niveles (docs/plan-de-estudios.md) ----------
// "color" y "color2" forman el degradado de cada nivel en las tarjetas y encabezados.
const NIVELES = [
  { code: "A1", nombre: "Principiante", temas: 25, desc: "Presentarte, hablar de tu familia, tu casa y tu rutina.", color: "#10b981", color2: "#059669" },
  { code: "A2", nombre: "Básico", temas: 25, desc: "Contar lo que hiciste, hacer planes y comparar.", color: "#06b6d4", color2: "#0891b2" },
  { code: "B1", nombre: "Intermedio", temas: 29, desc: "Experiencias, opiniones, condicionales y voz pasiva.", color: "#3b82f6", color2: "#2563eb" },
  { code: "B2", nombre: "Intermedio alto", temas: 29, desc: "Argumentar, matizar y hablar con naturalidad.", color: "#6366f1", color2: "#4f46e5" },
  { code: "C1", nombre: "Avanzado", temas: 21, desc: "Inglés formal, académico y profesional.", color: "#8b5cf6", color2: "#7c3aed" },
  { code: "C2", nombre: "Dominio", temas: 15, desc: "Estilo, matices y lectura crítica.", color: "#ec4899", color2: "#db2777" },
];
const colorNivel = (n) => `--lv:${n.color};--lv2:${n.color2}`;

// ---------- Voz en inglés ----------
// Voces de efectos o muy robóticas que traen macOS/iOS; nunca se eligen solas.
const NOVELTY_VOICES = /^(Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Wobble|Fred|Good News|Jester|Junior|Kathy|Organ|Superstar|Ralph|Trinoids|Whisper|Zarvox|Grandma|Grandpa|Rocko|Eddy|Flo|Reed|Sandy|Shelley)\b/i;
const GOOD_VOICES = /^(Ava|Samantha|Allison|Susan|Zoe|Evan|Nathan|Tom|Joelle|Noelle|Serena|Daniel|Karen|Moira|Tessa)\b/i;

function voiceScore(v) {
  let score = 0;
  if (NOVELTY_VOICES.test(v.name)) score -= 1000;
  if (/natural|neural|online/i.test(v.name)) score += 100;
  if (/google/i.test(v.name)) score += 90;
  if (/premium/i.test(v.name)) score += 80;
  if (/enhanced|mejorada/i.test(v.name)) score += 70;
  if (GOOD_VOICES.test(v.name)) score += 50;
  if (v.lang.replace("_", "-") === "en-US") score += 10;
  return score;
}

let englishVoice = null;
function loadVoices() {
  if (!("speechSynthesis" in window)) return;
  englishVoice =
    speechSynthesis
      .getVoices()
      .filter((v) => v.lang.toLowerCase().startsWith("en"))
      .sort((a, b) => voiceScore(b) - voiceScore(a))[0] || null; // solo si falta algún audio grabado
}
if ("speechSynthesis" in window) {
  loadVoices();
  speechSynthesis.onvoiceschanged = loadVoices;
}

// Audios pregrabados con la voz Ava (Premium); los genera scripts/generar_audios.py. La voz del
// celular solo suena si a una frase le faltara su audio grabado.
const RECORDED = typeof AUDIO_FILES !== "undefined" ? AUDIO_FILES : {};
let currentAudio = null;

// Hash FNV-1a del texto: es el nombre del archivo de audio (scripts/generar_audios.py usa esta misma función).
function audioKey(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, "0");
}

function speak(text, slow = false) {
  if (currentAudio) currentAudio.pause();
  if ("speechSynthesis" in window) speechSynthesis.cancel();
  const key = audioKey(text);
  if (RECORDED[key]) {
    currentAudio = new Audio(mediaUrl(`audio/${RECORDED[key]}/${key}.m4a`));
    currentAudio.playbackRate = slow ? 0.7 : 1;
    // Si falla (mala señal, o el celular no deja sonar audio mientras corre un clip), se pausan los
    // clips y se reintenta la grabación antes de recurrir a la voz del celular.
    const audio = currentAudio;
    audio.play().catch(() =>
      setTimeout(() => {
        if (currentAudio !== audio) return;
        document.querySelectorAll("video").forEach((v) => v.pause());
        audio.load();
        audio.play().catch(() => speakWithDevice(text, slow));
      }, 400)
    );
    return;
  }
  speakWithDevice(text, slow);
}

function speakWithDevice(text, slow) {
  if (!("speechSynthesis" in window)) {
    alert("Este navegador no puede leer en voz alta.");
    return;
  }
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-US";
  if (englishVoice) u.voice = englishVoice;
  u.rate = slow ? 0.65 : 0.95;
  speechSynthesis.speak(u);
}

const speakButtons = (text) => `
  <button class="icon-btn" data-speak="${esc(text)}" aria-label="Escuchar">🔊</button>
  <button class="icon-btn" data-speak="${esc(text)}" data-slow aria-label="Escuchar despacio">🐢</button>`;

// ---------- Inicio ----------
function viewHome() {
  const res = store.get("ubicacion", null);
  const enCurso = store.get("ubicacion-en-curso", null);
  const miNivel = res && NIVELES.find((n) => n.code === res.nivel);
  const examen = res
    ? `<div class="card feature" style="${colorNivel(miNivel)}">
        <div class="feature-icon">🎯</div>
        <div class="grow">
          <p class="eyebrow">Tu nivel</p>
          <h2>${res.nivel} · ${esc(miNivel.nombre)}</h2>
          <p class="muted">Examen de ubicación del ${esc(new Date(res.fecha).toLocaleDateString("es-MX"))} · <a class="link" href="#/ubicacion/resultado">ver resultado</a></p>
        </div>
      </div>
      ${TEMAS[res.nivel]?.some(tieneContenido) ? `<a class="btn full center" href="#/nivel/${res.nivel}">Continuar con ${res.nivel} →</a>` : ""}`
    : `<div class="card feature">
        <div class="feature-icon">🧭</div>
        <div class="grow">
          <h2>¿Por dónde empiezo?</h2>
          <p class="muted">Haz el examen de ubicación y la app te dirá en qué nivel empezar.</p>
        </div>
      </div>
      <a class="btn full center" href="#/ubicacion">${enCurso ? "Continuar el examen →" : "Hacer el examen de ubicación →"}</a>`;
  const niveles = NIVELES.map((n) => {
    const temas = (TEMAS[n.code] || []).filter(tieneContenido);
    const hechos = temas.filter((t) => aprobado(t.id)).length;
    const inner = `
        <div class="lv-top"><span class="lv-code">${n.code}</span>${res && res.nivel === n.code ? `<span class="lv-badge">Tu nivel</span>` : ""}</div>
        <strong class="lv-name">${esc(n.nombre)}</strong>
        <span class="lv-meta">${temas.length ? `${hechos} de ${n.temas} temas` : "Próximamente"}</span>
        <div class="lv-bar"><div style="width:${(hechos / n.temas) * 100}%"></div></div>`;
    return temas.length
      ? `<a class="lv-tile" style="${colorNivel(n)}" href="#/nivel/${n.code}">${inner}</a>`
      : `<div class="lv-tile off" style="${colorNivel(n)}">${inner}</div>`;
  }).join("");
  return `
    <header class="home-hero">
      <div class="home-hero-text">
        <p class="eyebrow light">De A1 a C2</p>
        <h1>English for Everyone</h1>
        <p>Aprende a tu ritmo con audio, imágenes, pronunciación y exámenes.</p>
      </div>
    </header>
    ${inicioMotivacion()}
    ${inicioContinuar()}
    ${examen}
    ${inicioPractica()}
    ${inicioPalabraDia()}
    <h2 class="section-title">Niveles</h2>
    <div class="lv-grid">${niveles}</div>
    ${VOC.length ? `<h2 class="section-title">Vocabulario</h2>
    <a class="card feature voc-card" style="${VOC_COLOR}" href="#/vocabulario">
      <div class="feature-icon">📚</div>
      <div class="grow">
        <h2>Vocabulario por temas</h2>
        <p class="muted">${VOC.length} categorías y ${VOC.reduce((n, c) => n + vocTotal(c), 0)} palabras, de básico a avanzado.</p>
      </div>
      <span class="voc-flecha">›</span>
    </a>` : ""}
    ${inicioPie()}`;
}

// ---------- Examen de ubicación ----------
// Se avanza nivel por nivel; el examen termina en el primer nivel con menos de UBICACION_MINIMO aciertos.
// El avance se guarda en el celular para poder continuar si se cierra la app.
const NO_SE = "No lo sé";

function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

let exam = null; // { nivel, pregunta, aciertos: [por nivel], orden: [opciones revueltas], elegida, pausa }
const saveExam = () => store.set("ubicacion-en-curso", exam);

function startExam() {
  exam = { nivel: 0, pregunta: 0, aciertos: [0], orden: null, elegida: null, pausa: false };
  saveExam();
}

function viewExamIntro() {
  return `
    <a class="back" href="#/">‹ Inicio</a>
    <h1>Examen de ubicación</h1>
    <div class="card">
      <p>Empiezas con preguntas fáciles (nivel A1) y, si respondes bien, subes de nivel.</p>
      <p>Cada nivel tiene <strong>10 preguntas</strong>: gramática, vocabulario, una lectura y un audio para escuchar.
      Necesitas <strong>${UBICACION_MINIMO} aciertos</strong> para pasar al siguiente nivel.</p>
      <p>Si no sabes una respuesta, elige <em>${NO_SE}</em>: adivinar haría que empieces en un nivel muy difícil.</p>
      <p class="muted">Duración: de 5 a 25 minutos, según tu nivel. Ten a la mano audífonos o sube el volumen.</p>
    </div>
    <button class="btn full" data-action="start-exam">Empezar</button>`;
}

function viewQuestion() {
  const nivel = UBICACION[exam.nivel];
  const q = nivel.preguntas[exam.pregunta];
  if (!exam.orden) {
    exam.orden = shuffle(q.opciones);
    saveExam();
  }
  const done = exam.nivel * 10 + exam.pregunta;
  const total = UBICACION.length * 10;
  const pregunta = esc(q.pregunta).replace("___", '<span class="blank">&nbsp;</span>');
  const extra =
    q.tipo === "lectura"
      ? `<div class="card"><span class="tag">Lee el texto</span><p class="reading" style="margin-top:8px">${esc(q.texto)}</p></div>`
      : q.tipo === "listening"
        ? `<div class="card"><span class="tag">Escucha el audio</span>
            <div class="row">${speakButtons(q.audio)}<span class="muted">Puedes escucharlo las veces que quieras.</span></div></div>`
        : `<p class="muted">Elige la opción que completa la oración.</p>`;
  const opciones = [...exam.orden, NO_SE]
    .map(
      (o) =>
        `<button class="option${o === NO_SE ? " unknown" : ""}${exam.elegida === o ? " selected" : ""}" data-option="${esc(o)}">${esc(o)}</button>`
    )
    .join("");
  return `
    <div class="row between">
      <a class="back" href="#/">‹ Salir</a>
      <span class="tag">Nivel ${nivel.nivel} · ${exam.pregunta + 1} de 10</span>
    </div>
    <div class="progress"><div style="width:${(done / total) * 100}%"></div></div>
    ${extra}
    <p class="question">${pregunta}</p>
    <div class="options">${opciones}</div>
    <button class="btn full" data-action="next" ${exam.elegida ? "" : "disabled"}>Siguiente</button>`;
}

// Pantalla entre niveles: el alumno aprobó y pasa al siguiente.
function viewLevelPassed() {
  const prev = UBICACION[exam.nivel - 1];
  const next = UBICACION[exam.nivel];
  return `
    <div class="hero">
      <h1>¡Muy bien!</h1>
      <p>Nivel ${prev.nivel}: ${exam.aciertos[exam.nivel - 1]} de 10 aciertos.</p>
    </div>
    <div class="card">
      <p>Sigue el nivel <strong>${next.nivel} · ${esc(next.nombre)}</strong>. Las preguntas serán un poco más difíciles.</p>
    </div>
    <button class="btn full" data-action="continue">Continuar</button>
    <button class="btn ghost full" data-action="finish">Terminar aquí</button>`;
}

function answer() {
  const q = UBICACION[exam.nivel].preguntas[exam.pregunta];
  if (exam.elegida === q.opciones[0]) exam.aciertos[exam.nivel]++;
  exam.elegida = null;
  exam.orden = null;
  exam.pregunta++;
  if (exam.pregunta < 10) return saveExam();
  const aprobado = exam.aciertos[exam.nivel] >= UBICACION_MINIMO;
  if (aprobado && exam.nivel < UBICACION.length - 1) {
    exam.nivel++;
    exam.pregunta = 0;
    exam.aciertos.push(0);
    exam.pausa = true;
    return saveExam();
  }
  finishExam();
}

// Nivel recomendado: el primero que no aprobó; si aprobó todos, C2. Si termina en la pausa entre
// niveles, el nivel siguiente (sin preguntas respondidas) cuenta como no aprobado.
function finishExam() {
  const fallado = exam.aciertos.findIndex((a) => a < UBICACION_MINIMO);
  const nivel = fallado === -1 ? UBICACION.length - 1 : fallado;
  store.set("ubicacion", { fecha: new Date().toISOString(), nivel: UBICACION[nivel].nivel, aciertos: exam.aciertos.slice(0, exam.pausa ? -1 : undefined) });
  store.set("ubicacion-en-curso", null);
  exam = null;
  location.hash = "#/ubicacion/resultado";
}

function viewResult() {
  const res = store.get("ubicacion", null);
  if (!res) return viewExamIntro();
  const n = NIVELES.find((x) => x.code === res.nivel);
  const filas = res.aciertos
    .map((a, i) => {
      const ok = a >= UBICACION_MINIMO;
      return `<div class="score-row ${ok ? "ok" : "bad"}">
        <strong>${UBICACION[i].nivel}</strong>
        <div class="progress"><div style="width:${a * 10}%"></div></div>
        <span class="muted">${a}/10</span>
      </div>`;
    })
    .join("");
  const todos = res.aciertos.length === UBICACION.length && res.aciertos.every((a) => a >= UBICACION_MINIMO);
  return `
    <a class="back" href="#/">‹ Inicio</a>
    <div class="hero">
      <p>Tu nivel para empezar</p>
      <h1 style="font-size:2.6rem">${n.code}</h1>
      <p>${esc(n.nombre)}</p>
    </div>
    <div class="card">
      <p>${
        todos
          ? "¡Excelente! Aprobaste todos los niveles. Te recomendamos el nivel C2 para pulir los detalles."
          : `Empieza en el nivel <strong>${n.code}</strong>: ${esc(n.desc.charAt(0).toLowerCase() + n.desc.slice(1))}`
      }</p>
    </div>
    <div class="card">
      <h2>Aciertos por nivel</h2>
      <div class="scores">${filas}</div>
      <p class="muted" style="margin-top:10px">Se necesitan ${UBICACION_MINIMO} de 10 para pasar de nivel.</p>
    </div>
    <button class="btn ghost full" data-action="restart-exam">Repetir el examen</button>`;
}

function viewExam() {
  if (!exam) exam = store.get("ubicacion-en-curso", null);
  if (!exam) return viewExamIntro();
  return exam.pausa ? viewLevelPassed() : viewQuestion();
}

// ---------- Temas ----------
const TEMAS = {
  A1: typeof TEMAS_A1 !== "undefined" ? TEMAS_A1 : [],
  A2: typeof TEMAS_A2 !== "undefined" ? TEMAS_A2 : [],
  B1: typeof TEMAS_B1 !== "undefined" ? TEMAS_B1 : [],
  B2: typeof TEMAS_B2 !== "undefined" ? TEMAS_B2 : [],
  C1: typeof TEMAS_C1 !== "undefined" ? TEMAS_C1 : [],
  C2: typeof TEMAS_C2 !== "undefined" ? TEMAS_C2 : [],
};
const findTema = (id) => Object.values(TEMAS).flat().find((t) => t.id === id);
const nivelDe = (tema) => Object.keys(TEMAS).find((k) => TEMAS[k].includes(tema));
const tieneContenido = (t) => !!t.explicacion;
const EXAMEN_MINIMO = 8; // aciertos (de 10) para aprobar el examen final del tema

const SECCIONES = [
  { id: "explicacion", nombre: "Explicación", icon: "📖" },
  { id: "vocabulario", nombre: "Vocabulario y ejemplos", icon: "🗣️" },
  { id: "pronunciacion", nombre: "Pronunciación", icon: "🎤" },
  { id: "listening", nombre: "Listening", icon: "🎧" },
  { id: "lectura", nombre: "Lectura", icon: "📄" },
  { id: "escritura", nombre: "Escritura", icon: "✍️" },
  { id: "examen", nombre: "Examen final", icon: "🏁" },
];

// Avance del alumno: { "a1-01": { explicacion: true, …, examen: 9 } }
let progreso = store.get("progreso", {});
function marcar(temaId, seccion, valor = true) {
  const p = (progreso[temaId] = progreso[temaId] || {});
  const yaAprobado = (p.examen || 0) >= EXAMEN_MINIMO;
  if (seccion === "examen") valor = Math.max(p.examen || 0, valor);
  else if (p[seccion]) return;
  p[seccion] = valor;
  store.set("progreso", progreso);
  // Puntos: 10 por cada parte nueva del tema; 30 y confeti al aprobar el examen por primera vez.
  if (seccion !== "examen") ganarXP(10);
  else if (!yaAprobado && valor >= EXAMEN_MINIMO) {
    sonar("fin");
    confeti();
    ganarXP(30);
  } else ganarXP(5);
}
const aprobado = (temaId) => (progreso[temaId]?.examen || 0) >= EXAMEN_MINIMO;
const partesHechas = (temaId) => SECCIONES.filter((s) => (s.id === "examen" ? aprobado(temaId) : progreso[temaId]?.[s.id])).length;

// **negritas** y *cursivas* en las explicaciones; plain() es el texto que se lee en voz alta.
const md = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/\*(.+?)\*/g, "<em>$1</em>");
const plain = (s) => s.replace(/\*/g, "");
// Para comparar lo que escribe el alumno: sin mayúsculas, puntuación ni espacios de más.
const normalize = (s) => s.toLowerCase().replace(/[’‘`´]/g, "'").replace(/[.,!?¡¿;:"«»]/g, "").replace(/\s+/g, " ").trim();
const esCorrecta = (texto, respuestas) => respuestas.some((r) => normalize(r) === normalize(texto));
const conHueco = (s) => esc(s).replace("___", '<span class="blank">&nbsp;</span>');

function viewLevel(code) {
  const nivel = NIVELES.find((n) => n.code === code);
  const temas = TEMAS[code] || [];
  // Camino: los aprobados en verde, el siguiente resaltado («Vas aquí») y los demás más tenues.
  const actual = temas.find((t) => tieneContenido(t) && !aprobado(t.id));
  const filas = temas
    .map((t) => {
      const listo = tieneContenido(t);
      const hecho = aprobado(t.id);
      const partes = partesHechas(t.id);
      const cls = !listo ? "off" : hecho ? "hecho" : t === actual ? "actual" : partes ? "empezado" : "pendiente";
      const nota = !listo
        ? "Pronto"
        : hecho
          ? `✓ Aprobado · ${progreso[t.id].examen}/10`
          : t === actual
            ? partes ? `Vas aquí · ${partes} de ${SECCIONES.length} partes` : "Empieza aquí"
            : partes ? `${partes} de ${SECCIONES.length} partes` : esc(t.contexto);
      const inner = `
        <span class="paso-bola">${hecho ? "✓" : t.num}</span>
        <span class="paso-info"><strong>${esc(t.titulo)}</strong><span class="paso-nota">${nota}</span>
          ${listo && !hecho && partes ? `<span class="mini-bar"><span style="width:${(partes / SECCIONES.length) * 100}%"></span></span>` : ""}</span>`;
      return listo ? `<a class="paso ${cls}" href="#/tema/${t.id}">${inner}</a>` : `<div class="paso ${cls}">${inner}</div>`;
    })
    .join("");
  const listos = temas.filter(tieneContenido);
  const hechos = listos.filter((t) => aprobado(t.id)).length;
  return `
    <a class="back" href="#/">‹ Inicio</a>
    <div class="hero lv-hero" style="${colorNivel(nivel)}">
      <p class="eyebrow light">Nivel ${code}</p>
      <h1>${esc(nivel.nombre)}</h1>
      <p>${esc(nivel.desc)}</p>
      <div class="hero-progress"><div style="width:${(hechos / nivel.temas) * 100}%"></div></div>
      <p class="hero-note">${hechos} de ${nivel.temas} temas aprobados</p>
    </div>
    ${actual ? `<a class="btn full center" style="margin-bottom:18px" href="#/tema/${actual.id}">${partesHechas(actual.id) ? "Continuar" : "Empezar"}: Tema ${actual.num} →</a>` : ""}
    <div class="camino" style="${colorNivel(nivel)}">${filas}</div>
    <a class="btn ghost full center" href="#/juegos/que-es/nivel-${code}">🎮 Jugar con las palabras de ${code}</a>`;
}

function viewTopic(tema) {
  const code = nivelDe(tema);
  const nivel = NIVELES.find((n) => n.code === code);
  const filas = SECCIONES.map((s) => {
    const hecho = s.id === "examen" ? aprobado(tema.id) : progreso[tema.id]?.[s.id];
    const extra = s.id === "examen" && progreso[tema.id]?.examen != null ? `<span class="tile-note">${progreso[tema.id].examen}/10</span>` : "";
    return `<a class="tile${hecho ? " done" : ""}" href="#/tema/${tema.id}/${s.id}">
      <span class="tile-icon">${s.icon}</span>
      <strong>${s.nombre}</strong>
      ${extra}<span class="check${hecho ? " on" : ""}">${hecho ? "✓" : ""}</span>
    </a>`;
  }).join("");
  const siguiente = SECCIONES.find((s) => !(s.id === "examen" ? aprobado(tema.id) : progreso[tema.id]?.[s.id]));
  return `
    <a class="back" href="#/nivel/${code}">‹ Nivel ${code}</a>
    <div class="hero lv-hero" style="${colorNivel(nivel)}">
      <p class="eyebrow light">Tema ${tema.num} · ${code}</p>
      <h1>${esc(tema.titulo)}</h1>
      <p>${esc(tema.contexto)}</p>
      <div class="hero-progress"><div style="width:${(partesHechas(tema.id) / SECCIONES.length) * 100}%"></div></div>
      <p class="hero-note">${partesHechas(tema.id)} de ${SECCIONES.length} partes</p>
    </div>
    <div class="tiles" style="${colorNivel(nivel)}">${filas}</div>
    ${siguiente ? `<a class="btn full center" href="#/tema/${tema.id}/${siguiente.id}">${partesHechas(tema.id) ? "Continuar" : "Empezar"}: ${siguiente.nombre}</a>` : `<p class="center muted">¡Terminaste este tema! 🎉</p>`}`;
}

// Encabezado y botón "Siguiente" de cada parte del tema.
function sectionHeader(tema, sec) {
  const i = SECCIONES.findIndex((s) => s.id === sec);
  return `
    <div class="row between">
      <a class="back" href="#/tema/${tema.id}">‹ ${esc(tema.titulo)}</a>
      <span class="tag">${i + 1} de ${SECCIONES.length}</span>
    </div>
    <div class="partes">${SECCIONES.map((s) => {
      const hecho = s.id === "examen" ? aprobado(tema.id) : progreso[tema.id]?.[s.id];
      return `<a class="parte${s.id === sec ? " on" : ""}${hecho ? " ok" : ""}" href="#/tema/${tema.id}/${s.id}" title="${s.nombre}">${s.icon}<span>${hecho ? "✓" : ""}</span></a>`;
    }).join("")}</div>
    <h1 class="page-title"><span class="title-icon">${SECCIONES[i].icon}</span>${SECCIONES[i].nombre}</h1>`;
}
function sectionNext(tema, sec) {
  const i = SECCIONES.findIndex((s) => s.id === sec);
  const next = SECCIONES[i + 1];
  return `<a class="btn full center" href="#/tema/${tema.id}/${next.id}">Siguiente: ${next.nombre}</a>`;
}

function viewExplicacion(tema) {
  const x = tema.explicacion;
  const tabla = `<div class="table-wrap"><table>
    <thead><tr>${x.tabla.columnas.map((c) => `<th>${esc(c)}</th>`).join("")}</tr></thead>
    <tbody>${x.tabla.filas.map((f) => `<tr>${f.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody>
  </table></div>`;
  const video = x.video
    ? `<video class="video-tema" src="${esc(mediaUrl(x.video))}" poster="${esc(mediaUrl(poster(x.video)))}" controls playsinline preload="none"></video>`
    : "";
  return `
    ${video}
    <div class="card prose">${x.es.map((p) => `<p>${md(p)}</p>`).join("")}</div>
    <div class="card">${tabla}</div>
    <div class="card warn"><h2>¡Ojo!</h2><ul>${x.ojo.map((p) => `<li>${md(p)}</li>`).join("")}</ul></div>
    <div class="card"><h2>In English</h2>
      ${x.en.map((p) => `<div class="line"><p class="grow">${md(p)}</p>${speakButtons(plain(p))}</div>`).join("")}
    </div>`;
}

// Imágenes y clips de Canva (scripts/importar_imagenes_canva.py), por texto en inglés.
const FOTOS = typeof IMAGENES !== "undefined" ? IMAGENES : {};
// Un clip (.mp4) se reproduce solo, en silencio y en bucle, donde iría la imagen. Cada clip tiene al
// lado su primer cuadro en .jpg (poster), que es lo que se muestra en las listas: muchos videos a la vez
// saturan el celular y no dejan sonar los audios.
const esClip = (src) => /\.mp4$/i.test(src);
const poster = (src) => src.replace(/\.mp4$/i, ".jpg");
const media = (src, attrs = "") =>
  esClip(src)
    ? `<video src="${esc(mediaUrl(src))}" poster="${esc(mediaUrl(poster(src)))}" autoplay muted loop playsinline preload="metadata" ${attrs}></video>`
    : `<img src="${esc(mediaUrl(src))}" alt="" loading="lazy" ${attrs}>`;
const miniatura = (src, attrs = "") =>
  esClip(src)
    ? `<span class="thumb-clip" ${attrs}><img class="thumb" src="${esc(mediaUrl(poster(src)))}" alt="" loading="lazy"><span class="play">▶</span></span>`
    : `<img class="thumb" src="${esc(mediaUrl(src))}" alt="" loading="lazy" ${attrs}>`;

// Listas de vocabulario del tema; cada una es un recuadro del menú y se abre en su propia pantalla.
function vocabListas(tema) {
  return [
    { id: "principal", titulo: "Vocabulario", icono: "🗣️", palabras: tema.vocabulario },
    ...(tema.grupos || []),
    { id: "ejemplos", titulo: "Ejemplos", icono: "💬", palabras: tema.ejemplos },
  ];
}

const PORTADAS = typeof PORTADAS_MENU !== "undefined" ? PORTADAS_MENU : {};
// Menú en recuadros (vocabulario y pronunciación); con imagen si la tiene (scripts/importar_portadas.py).
const recuadros = (tema, items, ruta) => {
  const nivel = NIVELES.find((n) => n.code === nivelDe(tema));
  return `<div class="tiles" style="${colorNivel(nivel)}">${items
    .map((l) => {
      const foto = PORTADAS[`${tema.id}/${l.id === "principal" ? "vocabulario" : l.id}`];
      return `<a class="tile${foto ? " con-foto" : ""}" href="#/tema/${tema.id}/${ruta}/${l.id}">
      ${foto ? `<img class="tile-foto" src="${esc(mediaUrl(foto))}" alt="" loading="lazy">` : `<span class="tile-icon">${l.icono}</span>`}
      <strong>${esc(l.titulo)}</strong>
      <span class="tile-note">${l.lista.length}</span>
    </a>`;
    })
    .join("")}</div>`;
};

function viewVocabulario(tema) {
  return recuadros(tema, vocabListas(tema).map((l) => ({ ...l, lista: l.palabras })), "vocabulario");
}

// Un renglón de vocabulario: foto (si la tiene), palabra, traducción, audio y ejemplo.
function filaPalabra(w) {
  const foto = FOTOS[w.en] ? miniatura(FOTOS[w.en], `data-zoom="${esc(w.en)}"`) : "";
  const ejemplo = w.ejemplo
    ? `<div class="word-ej"><div class="grow"><p class="ej-en">${esc(w.ejemplo[0])}</p><p class="es">${esc(w.ejemplo[1])}</p></div>${speakButtons(w.ejemplo[0])}</div>`
    : "";
  return `<div class="line"><div class="word-top">${foto}<div class="grow"><p class="en">${esc(w.en)}</p>${w.es ? `<p class="es">${esc(w.es)}</p>` : ""}</div>${speakButtons(w.en)}${botonRepaso(w)}</div>${ejemplo}</div>`;
}

// Atajos de una lista de palabras: tarjetas que se voltean, juegos y (en Vocabulario) pronunciación.
const accionesLista = (f, pronunciar) => `<div class="acciones">
    <a class="accion" href="#/tarjetas/${f}"><span>🃏</span>Tarjetas</a>
    <a class="accion" href="#/jugar/${f}"><span>🎮</span>Jugar</a>
    ${pronunciar ? `<a class="accion" href="#/pronunciar/${f}"><span>🎤</span>Pronunciar</a>` : ""}
  </div>`;

// ---------- Sección «Vocabulario»: palabras por categorías (js/vocabulario.js) ----------
const VOC = typeof VOCABULARIO !== "undefined" ? VOCABULARIO : [];
const VOC_COLOR = "--lv:#f59e0b;--lv2:#d97706";
const vocTotal = (c) => c.grupos.reduce((n, g) => n + g.palabras.length, 0);
const VOC_NIVELES = [["basico", "Básico", "A1–A2"], ["intermedio", "Intermedio", "B1–B2"], ["avanzado", "Avanzado", "C1–C2"]];
const vocCat = (id) => VOC.find((c) => c.id === `voc-${id}`);

function vocTiles(items) {
  return `<div class="tiles" style="${VOC_COLOR}">${items
    .map(({ href, foto, icono, titulo, nota }) => `<a class="tile${foto ? " con-foto" : ""}" href="${href}">
      ${foto ? `<img class="tile-foto" src="${esc(mediaUrl(foto))}" alt="" loading="lazy">` : `<span class="tile-icon">${icono}</span>`}
      <strong>${esc(titulo)}</strong>
      <span class="tile-note">${nota}</span>
    </a>`)
    .join("")}</div>`;
}

function viewVocCategorias() {
  return `
    <a class="back" href="#/">‹ Inicio</a>
    <div class="hero lv-hero" style="${VOC_COLOR}">
      <p class="eyebrow light">Para todos los niveles</p>
      <h1>Vocabulario</h1>
      <p>Palabras por temas, con imagen, audio y un ejemplo.</p>
    </div>
    ${VOC_NIVELES.map(([nv, nombre, cefr]) => {
      const cats = VOC.filter((c) => (c.nivel || "intermedio") === nv);
      return cats.length ? `<h2 class="section-title">${nombre} <span class="muted">· ${cefr}</span></h2>
    ${vocTiles(cats.map((c) => ({ href: `#/vocabulario/${c.id.slice(4)}`, foto: PORTADAS[`vocabulario/${c.id}`], icono: c.icono, titulo: c.titulo, nota: `${vocTotal(c)} palabras` })))}` : "";
    }).join("")}`;
}

function viewVocCategoria(c) {
  const corto = c.id.slice(4);
  if (c.grupos.length === 1) return viewVocGrupo(c, c.grupos[0]);
  return `
    <a class="back" href="#/vocabulario">‹ Vocabulario</a>
    <h1 class="page-title"><span class="title-icon">${c.icono}</span>${esc(c.titulo)}</h1>
    <p class="muted">${esc(c.desc)}</p>
    ${vocTiles(c.grupos.map((g) => ({ href: `#/vocabulario/${corto}/${g.id}`, foto: PORTADAS[`${c.id}/${g.id}`], icono: g.icono, titulo: g.titulo, nota: g.palabras.length })))}`;
}

function viewVocGrupo(c, g) {
  const corto = c.id.slice(4);
  const i = c.grupos.indexOf(g);
  const sig = c.grupos[i + 1];
  const atras = c.grupos.length > 1 ? `<a class="back" href="#/vocabulario/${corto}">‹ ${esc(c.titulo)}</a>` : `<a class="back" href="#/vocabulario">‹ Vocabulario</a>`;
  return `
    <div class="row between">${atras}<span class="tag">${g.palabras.length}</span></div>
    <h1 class="page-title"><span class="title-icon">${g.icono}</span>${esc(g.titulo)}</h1>
    ${accionesLista(`voc-${corto}~${g.id}`, true)}
    <div class="card">${g.palabras.map(filaPalabra).join("")}</div>
    ${sig ? `<a class="btn full center" href="#/vocabulario/${corto}/${sig.id}">Siguiente: ${esc(sig.titulo)}</a>` : `<a class="btn full center" href="#/vocabulario">Más vocabulario</a>`}`;
}

function viewVocabLista(tema, id) {
  const listas = vocabListas(tema);
  const i = listas.findIndex((l) => l.id === id);
  if (i < 0) return sectionHeader(tema, "vocabulario") + viewVocabulario(tema) + sectionNext(tema, "vocabulario");
  const l = listas[i];
  const fila = filaPalabra;
  const patron = l.patron
    ? `<div class="pattern">${l.patron.map((p) => `<div class="line"><p class="grow en">${esc(p)}</p>${speakButtons(p)}</div>`).join("")}</div>`
    : "";
  const sig = listas[i + 1];
  return `
    <div class="row between">
      <a class="back" href="#/tema/${tema.id}/vocabulario">‹ Vocabulario</a>
      <span class="tag">${l.palabras.length}</span>
    </div>
    <h1 class="page-title"><span class="title-icon">${l.icono}</span>${esc(l.titulo)}</h1>
    ${patron}
    ${l.id === "ejemplos" ? "" : accionesLista(`tema-${tema.id}~${l.id}`, false)}
    <div class="card">${l.palabras.map(fila).join("")}</div>
    ${sig ? `<a class="btn full center" href="#/tema/${tema.id}/vocabulario/${sig.id}">Siguiente: ${esc(sig.titulo)}</a>` : `<a class="btn full center" href="#/tema/${tema.id}/vocabulario">Volver al menú</a>`}`;
}

// Práctica de opción múltiple (listening y lectura): al tocar una opción se ve si es correcta.
let practica = { key: null, resp: {}, orden: {} };
function usePractica(key) {
  if (practica.key !== key) practica = { key, resp: {}, orden: {} };
  return practica;
}

function viewOpciones(tema, sec, preguntas, antes = {}) {
  const p = usePractica(`${tema.id}/${sec}`);
  const tarjetas = preguntas
    .map((q, i) => {
      if (!p.orden[i]) p.orden[i] = shuffle(q.opciones);
      const elegida = p.resp[i];
      const opciones = p.orden[i]
        .map((o) => {
          const cls = elegida == null ? "" : o === q.opciones[0] ? " correct" : o === elegida ? " wrong" : "";
          return `<button class="option${cls}" data-mc="${i}" data-value="${esc(o)}"${o === q.opciones[0] ? " data-ok" : ""}>${esc(o)}</button>`;
        })
        .join("");
      const feedback =
        elegida == null
          ? ""
          : `<p class="feedback ${elegida === q.opciones[0] ? "ok" : "bad"}">${elegida === q.opciones[0] ? "✓ ¡Correcto!" : `✗ La respuesta es: ${esc(q.opciones[0])}`}</p>
             ${q.audio ? `<p class="muted">Audio: “${esc(q.audio)}”</p>` : ""}`;
      return `${antes[i] || ""}<div class="card">
        ${q.audio ? `<div class="row" style="margin:0 0 10px">${speakButtons(q.audio)}</div>` : ""}
        <p class="question small">${i + 1}. ${esc(q.pregunta)}</p>
        <div class="options">${opciones}</div>
        ${feedback}
      </div>`;
    })
    .join("");
  const hechas = Object.keys(p.resp).length;
  let resumen = "";
  if (hechas === preguntas.length) {
    marcar(tema.id, sec);
    const bien = preguntas.filter((q, i) => p.resp[i] === q.opciones[0]).length;
    resumen = `<div class="card tip center"><p class="big">${bien} de ${preguntas.length} correctas</p>
      <button class="btn ghost full" data-action="practica-reset">Repetir</button></div>`;
  }
  return tarjetas + resumen;
}

// Listening: los audios y, si el tema lo tiene, un video con una historia y sus preguntas. Los subtítulos en
// inglés aparecen solo cuando ya se contestaron las preguntas del video.
function viewListening(tema) {
  const intro = `<p class="muted" style="margin-bottom:12px">Escucha cada audio (🐢 para oírlo despacio) y elige la respuesta.</p>`;
  const vl = tema.videoListening;
  if (!vl) return intro + viewOpciones(tema, "listening", tema.listening);
  const desde = tema.listening.length;
  const p = usePractica(`${tema.id}/listening`);
  const listo = vl.preguntas.every((_, j) => p.resp[desde + j] != null);
  const subs = listo && vl.subtitulos ? `<track kind="subtitles" srclang="en" label="English" src="${esc(mediaUrl(vl.subtitulos))}" default>` : "";
  const video = `<div class="card">
      <h2 style="margin:0 0 6px">🎬 Video: ${esc(vl.titulo)}</h2>
      <p class="muted" style="margin:0 0 10px">${
        listo
          ? "Ya contestaste. Vuelve a verlo, ahora con subtítulos en inglés, para comprobar lo que entendiste."
          : `Mira el video (puedes verlo las veces que quieras) y contesta las ${vl.preguntas.length} preguntas. Al terminar podrás verlo con subtítulos.`
      }</p>
      <video class="video-tema" src="${esc(mediaUrl(vl.video))}" poster="${esc(mediaUrl(poster(vl.video)))}" crossorigin="anonymous" controls playsinline preload="metadata">${subs}</video>
    </div>`;
  return intro + viewOpciones(tema, "listening", [...tema.listening, ...vl.preguntas], { [desde]: video });
}

function viewLectura(tema) {
  const l = tema.lectura;
  return `
    <div class="card">
      <div class="row between" style="margin:0 0 8px"><h2 style="margin:0">${esc(l.titulo)}</h2><div class="row" style="margin:0">${speakButtons(l.texto)}</div></div>
      <p class="reading">${esc(l.texto)}</p>
    </div>
    ${viewOpciones(tema, "lectura", l.preguntas)}`;
}

function viewEscritura(tema) {
  const p = usePractica(`${tema.id}/escritura`);
  const items = tema.escritura
    .map((q, i) => {
      const r = p.resp[i];
      const estado = r ? (r.ok ? "ok" : "bad") : "";
      return `<div class="card">
        <p class="muted">${i + 1}. ${esc(q.instruccion)}</p>
        <p class="question small">${conHueco(q.pregunta)}</p>
        <input class="answer ${estado}" data-w="${i}" value="${esc(r ? r.valor : "")}" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Escribe aquí">
        ${r ? `<p class="feedback ${estado}">${r.ok ? "✓ ¡Correcto!" : `✗ Respuesta: ${esc(q.respuestas[0])}`}</p>` : ""}
      </div>`;
    })
    .join("");
  const revisadas = Object.keys(p.resp).length === tema.escritura.length;
  const bien = Object.values(p.resp).filter((r) => r.ok).length;
  return `
    <p class="muted" style="margin-bottom:12px">Escribe tus respuestas y luego toca <strong>Revisar</strong>. No importan las mayúsculas ni los signos de puntuación.</p>
    ${items}
    ${revisadas ? `<div class="card tip center"><p class="big">${bien} de ${tema.escritura.length} correctas</p><p class="muted">Corrige las que fallaste y vuelve a revisar.</p></div>` : ""}
    <button class="btn full" data-action="check-writing">Revisar</button>`;
}

function checkWriting(tema) {
  const p = usePractica(`${tema.id}/escritura`);
  document.querySelectorAll("[data-w]").forEach((input) => {
    const i = Number(input.dataset.w);
    if (input.value.trim()) p.resp[i] = { valor: input.value, ok: esCorrecta(input.value, tema.escritura[i].respuestas) };
  });
  if (Object.keys(p.resp).length === tema.escritura.length) marcar(tema.id, "escritura");
}

// Examen final del tema: una pregunta a la vez y la calificación al final.
let examenTema = null; // { id, i, resp: [], orden, elegida, fin }

function viewExamenTema(tema) {
  const preguntas = tema.examen;
  if (!examenTema || examenTema.id !== tema.id) {
    const prev = progreso[tema.id]?.examen;
    return `
      <div class="card">
        <p>${preguntas.length} preguntas: gramática, vocabulario, listening y escritura.</p>
        <p>Necesitas <strong>${EXAMEN_MINIMO} aciertos</strong> para aprobar el tema. Al final verás tus errores.</p>
        ${prev != null ? `<p class="muted">Tu mejor calificación: ${prev}/10.</p>` : ""}
      </div>
      <button class="btn full" data-action="tex-start">${prev != null ? "Volver a presentar" : "Empezar el examen"}</button>`;
  }
  if (examenTema.fin) return viewExamenResultado(tema);
  const q = preguntas[examenTema.i];
  if (q.tipo !== "escribir" && !examenTema.orden) examenTema.orden = shuffle(q.opciones);
  const cuerpo =
    q.tipo === "escribir"
      ? `<p class="question">${conHueco(q.pregunta)}</p>
         <input class="answer" id="tex-input" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Escribe tu respuesta">`
      : `${q.audio ? `<div class="card"><span class="tag">Escucha el audio</span><div class="row">${speakButtons(q.audio)}</div></div>` : ""}
         <p class="question">${conHueco(q.pregunta)}</p>
         <div class="options">${examenTema.orden
           .map((o) => `<button class="option${examenTema.elegida === o ? " selected" : ""}" data-tex="${esc(o)}">${esc(o)}</button>`)
           .join("")}</div>`;
  return `
    <div class="row between"><span class="tag">Pregunta ${examenTema.i + 1} de ${preguntas.length}</span></div>
    <div class="progress"><div style="width:${(examenTema.i / preguntas.length) * 100}%"></div></div>
    ${cuerpo}
    <button class="btn full" data-action="tex-next" ${q.tipo === "escribir" || examenTema.elegida ? "" : "disabled"}>Siguiente</button>`;
}

function examenNext(tema) {
  const q = tema.examen[examenTema.i];
  const valor = q.tipo === "escribir" ? $("#tex-input").value : examenTema.elegida;
  if (!valor || !valor.trim()) return;
  examenTema.resp.push(valor);
  examenTema.elegida = null;
  examenTema.orden = null;
  examenTema.i++;
  if (examenTema.i === tema.examen.length) {
    examenTema.fin = true;
    marcar(tema.id, "examen", tema.examen.filter((q, i) => examenCorrecta(q, examenTema.resp[i])).length);
  }
}
const examenCorrecta = (q, valor) => (q.tipo === "escribir" ? esCorrecta(valor, q.respuestas) : valor === q.opciones[0]);

function viewExamenResultado(tema) {
  const bien = tema.examen.filter((q, i) => examenCorrecta(q, examenTema.resp[i])).length;
  const ok = bien >= EXAMEN_MINIMO;
  const errores = tema.examen
    .map((q, i) => ({ q, r: examenTema.resp[i] }))
    .filter(({ q, r }) => !examenCorrecta(q, r))
    .map(
      ({ q, r }) => `<div class="line"><div class="grow">
        <p>${conHueco(q.pregunta)}${q.audio ? ` <span class="muted">(audio: “${esc(q.audio)}”)</span>` : ""}</p>
        <p class="feedback bad">✗ Tu respuesta: ${esc(r)}</p>
        <p class="feedback ok">✓ Correcta: ${esc(q.tipo === "escribir" ? q.respuestas[0] : q.opciones[0])}</p>
      </div></div>`
    )
    .join("");
  const code = nivelDe(tema);
  return `
    <div class="hero">
      <p>${ok ? "¡Aprobaste el tema!" : "Todavía no apruebas"}</p>
      <h1 style="font-size:2.6rem">${bien}/10</h1>
      <p>${ok ? "Muy bien, puedes pasar al siguiente tema." : `Necesitas ${EXAMEN_MINIMO}. Repasa y vuelve a intentarlo.`}</p>
    </div>
    ${errores ? `<div class="card"><h2>Tus errores</h2>${errores}</div>` : ""}
    ${ok ? `<a class="btn full center" href="#/nivel/${code}">Volver al nivel ${code}</a>` : `<a class="btn full center" href="#/tema/${tema.id}">Repasar el tema</a>`}
    <button class="btn ghost full" data-action="tex-start">Volver a presentar</button>`;
}

// ---------- Pronunciación ----------
// El alumno ve la imagen (palabras) o escucha la oración, la dice y el reconocimiento de voz del
// navegador la compara con el texto. Si la dijo bien, pasa sola a la siguiente.
const Reconocimiento = window.SpeechRecognition || window.webkitSpeechRecognition;

// Conjuntos para practicar: el vocabulario y cada grupo (con imagen), los ejemplos y las frases largas.
function pronSets(tema) {
  return [
    { id: "vocabulario", titulo: "Vocabulario", icono: "🗣️", modo: "palabra", lista: tema.vocabulario },
    ...(tema.grupos || []).map((g) => ({ id: g.id, titulo: g.titulo, icono: g.icono, modo: "palabra", lista: g.palabras })),
    { id: "ejemplos", titulo: "Ejemplos", icono: "💬", modo: "oracion", lista: tema.ejemplos },
    ...(tema.frases ? [{ id: "frases", titulo: "Oraciones largas", icono: "📝", modo: "oracion", lista: tema.frases }] : []),
  ];
}

const CONTRACCIONES = {
  "i'm": "i am", "you're": "you are", "he's": "he is", "she's": "she is", "it's": "it is", "we're": "we are",
  "they're": "they are", "isn't": "is not", "aren't": "are not", "what's": "what is", "where's": "where is",
  "that's": "that is", "there's": "there is", "who's": "who is", "how's": "how is", "don't": "do not",
  "doesn't": "does not", "can't": "cannot", "i'll": "i will", "let's": "let us",
  "i've": "i have", "you've": "you have", "we've": "we have", "they've": "they have", "haven't": "have not", "hasn't": "has not",
};
// Lo que el reconocimiento de voz escribe distinto aunque se pronuncie igual: da lo mismo cuál salga.
const MISMO_SONIDO = {
  your: "you are", youre: "you are", their: "they are", there: "they are", were: "we are", its: "it is", his: "he is",
  two: "to", too: "to", four: "for", won: "one", ate: "eight", okay: "ok", mister: "mr", missus: "mrs",
};
const UNIDADES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" ");
const DECENAS = "x x twenty thirty forty fifty sixty seventy eighty ninety".split(" ");
const ORDINALES = { one: "first", two: "second", three: "third", five: "fifth", eight: "eighth", nine: "ninth", twelve: "twelfth", twenty: "twentieth", thirty: "thirtieth" };
function numeroEnPalabras(n) {
  if (n < 20) return UNIDADES[n];
  if (n < 100) return DECENAS[Math.floor(n / 10)] + (n % 10 ? ` ${UNIDADES[n % 10]}` : "");
  if (n < 1000) return `${UNIDADES[Math.floor(n / 100)]} hundred` + (n % 100 ? ` ${numeroEnPalabras(n % 100)}` : "");
  if (n < 1000000) return `${numeroEnPalabras(Math.floor(n / 1000))} thousand` + (n % 1000 ? ` ${numeroEnPalabras(n % 1000)}` : "");
  return n === 1000000 ? "one million" : String(n);
}
// 18 → eighteen; 21st → twenty first: el navegador suele escribir los números con cifras.
function cifrasEnPalabras(w) {
  const m = w.match(/^(\d+)(st|nd|rd|th)?$/);
  if (!m) return w;
  const texto = numeroEnPalabras(Number(m[1]));
  if (!m[2]) return texto;
  const partes = texto.split(" ");
  const ultima = partes.pop();
  return [...partes, ORDINALES[ultima] || `${ultima}th`].join(" ");
}
// Palabras de un texto para comparar lo que se dijo: sin mayúsculas ni signos, con las contracciones abiertas.
const palabrasDe = (s) =>
  s.toLowerCase().replace(/[’‘`´]/g, "'").replace(/,(?=\d)/g, "").replace(/[-–—…]/g, " ").replace(/[^a-z0-9' ]/g, " ")
    .split(/\s+/).filter(Boolean)
    .flatMap((w) => (CONTRACCIONES[w] || w.replace(/'/g, "")).split(" "))
    .flatMap((w) => cifrasEnPalabras(w).split(" "))
    .flatMap((w) => (MISMO_SONIDO[w] || w).split(" "));

// Qué palabras del texto aparecen, en orden, en lo que se dijo (subsecuencia común más larga).
function coincidencias(objetivo, dicho) {
  const n = objetivo.length, m = dicho.length;
  const L = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--) L[i][j] = objetivo[i] === dicho[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const ok = new Array(n).fill(false);
  for (let i = 0, j = 0; i < n && j < m; ) {
    if (objetivo[i] === dicho[j]) { ok[i] = true; i++; j++; }
    else if (L[i + 1][j] >= L[i][j + 1]) i++;
    else j++;
  }
  return ok;
}

// Califica lo que entendió el navegador (varias alternativas) contra la palabra u oración.
// Frases cortas (hasta 3 palabras) deben salir completas; las largas, al menos el 80 %.
function calificar(item, modo, alternativas) {
  let objetivo = palabrasDe(item.en);
  if (modo === "palabra" && objetivo.length > 1 && ["a", "an", "the"].includes(objetivo[0])) objetivo = objetivo.slice(1);
  const aceptadas = (item.acepta || []).map((a) => palabrasDe(a).join(" "));
  let mejor = { ok: false, marcas: objetivo.map(() => false), oido: alternativas[0] || "" };
  for (const alt of alternativas) {
    const dicho = palabrasDe(alt);
    if (aceptadas.includes(dicho.join(" "))) return { ok: true, marcas: objetivo.map(() => true), oido: alt };
    const marcas = coincidencias(objetivo, dicho);
    const parte = marcas.filter(Boolean).length / objetivo.length;
    const ok = objetivo.length <= 3 ? parte === 1 : parte >= 0.8;
    if (ok) return { ok, marcas, oido: alt };
    if (marcas.filter(Boolean).length > mejor.marcas.filter(Boolean).length) mejor = { ok: false, marcas, oido: alt };
  }
  return mejor;
}

let pron = null; // { key, set, i, estado, intentos, primera, revelado, resultado, error }

function usePron(key, set) {
  if (!pron || pron.key !== key) {
    pararEscucha();
    pron = { key, i: 0, estado: "listo", intentos: 0, primera: 0, revelado: false, resultado: null, error: "", sinVoz: false };
  }
  pron.set = set;
  return pron;
}

function viewPronunciacion(tema) {
  return `
    <div class="card tip">
      <p>Toca 🎤 y di en voz alta la palabra o la oración en inglés. Si la pronuncias bien, pasas a la siguiente.</p>
      ${Reconocimiento ? "" : `<p class="muted" style="margin-top:8px">Este navegador no reconoce la voz. Puedes practicar escuchando y repitiendo, y marcar tú mismo cuando te salga bien. Para que la app te califique, usa Chrome o Safari.</p>`}
    </div>
    ${recuadros(tema, pronSets(tema), "pronunciacion")}`;
}

function viewPronPractica(tema, setId) {
  const set = pronSets(tema).find((s) => s.id === setId);
  if (!set) return viewPronunciacion(tema);
  return viewPronSet(set, `${tema.id}/${set.id}`, `#/tema/${tema.id}/pronunciacion`, () => marcar(tema.id, "pronunciacion"));
}

// Práctica de pronunciación de cualquier lista (temas y sección Vocabulario).
function viewPronSet(set, key, volver, alTerminar) {
  const p = usePron(key, set);
  const back = `<div class="row between"><a class="back" href="${volver}">‹ Volver</a><span class="tag">${Math.min(p.i + 1, set.lista.length)} de ${set.lista.length}</span></div>`;
  if (p.i >= set.lista.length) {
    alTerminar();
    return `${back}
      <div class="hero"><p>${set.icono} ${esc(set.titulo)}</p><h1>¡Terminaste!</h1>
        <p>${p.primera} de ${set.lista.length} bien a la primera.</p></div>
      <button class="btn full" data-action="pron-reset">Practicar otra vez</button>
      <a class="btn ghost full center" href="${volver}">Volver</a>`;
  }
  const item = set.lista[p.i];
  const foto = FOTOS[item.en];
  const mostrarTexto = set.modo === "oracion" || p.revelado || p.estado === "bien";
  // En las oraciones, cada palabra escrita se pinta verde si se dijo bien (todas sus partes, p. ej. I'm = i am).
  let textoEn = `<p class="pron-text">${mostrarTexto ? esc(item.en) : "• • •"}</p>`;
  if (p.resultado && set.modo === "oracion") {
    let k = 0;
    const tokens = item.en.split(/\s+/).map((t) => {
      const n = palabrasDe(t).length;
      const ok = p.resultado.marcas.slice(k, k + n).every(Boolean);
      k += n;
      return `<span class="${ok ? "w-ok" : "w-bad"}">${esc(t)}</span>`;
    });
    textoEn = `<p class="pron-text">${tokens.join(" ")}</p>`;
  }
  const figura = foto
    ? media(foto, `class="pron-img${set.modo === "oracion" ? " small" : ""}"`)
    : set.modo === "palabra"
      ? `<div class="pron-img pron-noimg">${esc(item.es)}</div>`
      : "";
  const mensaje = {
    listo: set.modo === "palabra" ? "¿Cómo se dice en inglés?" : "Escucha la oración y luego repítela.",
    escuchando: "🎙️ Te escucho… habla ahora",
    bien: "✓ ¡Muy bien!",
    mal: "✗ Casi. Escucha y vuelve a intentarlo.",
    error: p.error,
  }[p.estado];
  const oido = p.resultado && p.estado !== "bien" && p.resultado.oido ? `<p class="muted center">Escuché: “${esc(p.resultado.oido)}”</p>` : "";
  const mic = Reconocimiento
    ? `<button class="mic${p.estado === "escuchando" ? " on" : ""}" data-action="pron-mic" aria-label="Hablar" ${p.estado === "bien" ? "disabled" : ""}>🎤</button>
       ${p.sinVoz ? `<button class="btn full" data-action="pron-ok">✓ Me salió bien</button>` : ""}`
    : `<button class="btn full" data-action="pron-ok">✓ Me salió bien</button>`;
  return `${back}
    <div class="progress"><div style="width:${(p.i / set.lista.length) * 100}%"></div></div>
    <div class="card center pron-card">
      ${figura}
      ${item.es ? `<p class="es" style="font-size:1.05rem">${esc(item.es)}</p>` : ""}
      ${textoEn}
      <div class="row center">
        ${speakButtons(item.en)}
        ${set.modo === "palabra" && !mostrarTexto ? `<button class="btn ghost" data-action="pron-reveal">👀 Ver palabra</button>` : ""}
      </div>
    </div>
    <p class="pron-msg ${p.estado}">${esc(mensaje)}</p>
    ${oido}
    <div class="center">${mic}</div>
    <button class="btn ghost full" data-action="pron-next">${p.estado === "bien" ? "Siguiente" : "Saltar"}</button>`;
}

function pronSiguiente() {
  pararEscucha();
  Object.assign(pron, { i: pron.i + 1, estado: "listo", intentos: 0, revelado: false, resultado: null, error: "", sinVoz: false });
}

// Solo un reconocimiento a la vez; lo que llegue de uno anterior se ignora (ya no es la misma palabra).
let reconocedor = null;
function pararEscucha() {
  const r = reconocedor;
  reconocedor = null;
  if (r) r.abort();
  if (pron?.estado === "escuchando") pron.estado = "listo";
}

function pronEscuchar(reintento = false) {
  const p = pron;
  const set = p.set;
  const item = set.lista[p.i];
  pararEscucha();
  const r = new Reconocimiento();
  reconocedor = r;
  r.lang = "en-US";
  r.continuous = false;
  r.interimResults = false;
  r.maxAlternatives = 5;
  const fallar = (msg, sinVoz = false) => {
    reconocedor = null;
    p.estado = "error";
    p.error = msg;
    p.sinVoz = sinVoz;
    render();
  };
  r.onresult = (e) => {
    if (reconocedor !== r) return;
    reconocedor = null;
    const alternativas = [...e.results[0]].map((a) => a.transcript);
    p.resultado = calificar(item, set.modo, alternativas);
    p.estado = p.resultado.ok ? "bien" : "mal";
    if (p.resultado.ok) {
      if (p.intentos === 0) p.primera++;
      sonar("bien");
      act().pron = (act().pron || 0) + 1;
      ganarXP(3);
      speak(item.en);
      const actual = p.i;
      setTimeout(() => {
        if (pron === p && p.i === actual && p.estado === "bien") { pronSiguiente(); render(); }
      }, 2200);
    } else p.intentos++;
    render();
  };
  r.onerror = (e) => {
    if (reconocedor !== r) return;
    // A veces el navegador interrumpe al arrancar: se reintenta una vez sin que el alumno haga nada.
    if (e.error === "aborted" && !reintento) {
      reconocedor = null;
      setTimeout(() => {
        if (pron === p && p.estado === "escuchando") pronEscuchar(true);
      }, 400);
      return;
    }
    if (e.error === "not-allowed" || e.error === "service-not-allowed")
      fallar("Permite el uso del micrófono en los ajustes del navegador. Mientras tanto, escucha, repite y marca tú mismo.", true);
    else if (e.error === "no-speech") fallar("No te escuché. Toca 🎤 y habla un poco más fuerte.");
    else if (e.error === "audio-capture") fallar("No se encontró el micrófono. Revisa que esté conectado.", true);
    else if (e.error === "network") fallar("El reconocimiento de voz necesita internet. Revisa tu conexión o marca tú mismo.", true);
    else fallar(`No se pudo usar el reconocimiento de voz (código: ${e.error}). Inténtalo de nuevo o marca tú mismo.`, true);
  };
  r.onend = () => {
    if (reconocedor === r) fallar("No te escuché. Toca 🎤 y habla un poco más fuerte.");
  };
  if (currentAudio) currentAudio.pause();
  if ("speechSynthesis" in window) speechSynthesis.cancel();
  document.querySelectorAll("video").forEach((v) => v.pause()); // algunos celulares no escuchan si hay un video corriendo
  p.estado = "escuchando";
  p.resultado = null;
  p.sinVoz = false;
  try {
    r.start();
  } catch {
    fallar("No se pudo usar el micrófono. Inténtalo de nuevo.");
  }
}

function viewSection(tema, sec, sub) {
  if (sec === "pronunciacion" && sub) return viewPronPractica(tema, sub);
  if (sec === "vocabulario" && sub) {
    marcar(tema.id, sec);
    return viewVocabLista(tema, sub);
  }
  const body = {
    explicacion: viewExplicacion,
    vocabulario: viewVocabulario,
    pronunciacion: viewPronunciacion,
    listening: viewListening,
    lectura: viewLectura,
    escritura: viewEscritura,
    examen: viewExamenTema,
  }[sec];
  if (!body) return viewTopic(tema);
  if (sec === "explicacion" || sec === "vocabulario") marcar(tema.id, sec);
  return sectionHeader(tema, sec) + body(tema) + (sec === "examen" ? "" : sectionNext(tema, sec));
}

// ---------- Navegación ----------
function render() {
  const route = location.hash.replace(/^#\/?/, "");
  const [a, b, c, d] = route.split("/");
  const tema = a === "tema" && findTema(b);
  const extra = viewExtra(route);
  const html =
    extra != null
      ? extra
      : route === "ubicacion"
      ? viewExam()
      : route === "ubicacion/resultado"
        ? viewResult()
        : a === "vocabulario" && !b
          ? viewVocCategorias()
          : a === "vocabulario" && vocCat(b)
            ? c && vocCat(b).grupos.find((g) => g.id === c)
              ? viewVocGrupo(vocCat(b), vocCat(b).grupos.find((g) => g.id === c))
              : viewVocCategoria(vocCat(b))
        : a === "nivel" && TEMAS[b]
          ? viewLevel(b)
          : tema && tieneContenido(tema)
            ? c
              ? viewSection(tema, c, d)
              : viewTopic(tema)
            : viewHome();
  $("#app").innerHTML = html;
  recordarUltima(route);
  despuesDeRender(route);
}

const temaActual = () => findTema(location.hash.replace(/^#\/?/, "").split("/")[1]);

document.addEventListener("input", (e) => {
  if (e.target.id === "tex-input") $('[data-action="tex-next"]').disabled = !e.target.value.trim();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && e.target.id === "tex-input") $('[data-action="tex-next"]').click();
});

document.addEventListener("click", (e) => {
  const speakBtn = e.target.closest("[data-speak]");
  if (speakBtn) {
    if (reconocedor) {
      pararEscucha(); // que el micrófono no oiga la voz de la app y la tome por la del alumno
      render();
    }
    return speak(speakBtn.dataset.speak, speakBtn.hasAttribute("data-slow"));
  }

  // Imagen en grande: se abre al tocar la miniatura y se cierra al tocar cualquier parte.
  const zoom = e.target.closest("[data-zoom]");
  if (zoom) {
    const box = document.createElement("div");
    box.className = "zoom";
    box.innerHTML = `${media(FOTOS[zoom.dataset.zoom])}<p>${esc(zoom.dataset.zoom)}</p>`;
    document.body.appendChild(box);
    speak(zoom.dataset.zoom);
    return;
  }
  const abierta = e.target.closest(".zoom");
  if (abierta) return abierta.remove();

  const mc = e.target.closest("[data-mc]");
  if (mc) {
    if (practica.resp[mc.dataset.mc] == null) {
      practica.resp[mc.dataset.mc] = mc.dataset.value;
      const ok = mc.hasAttribute("data-ok");
      sonar(ok ? "bien" : "mal");
      if (ok) ganarXP(2);
    }
    return render();
  }

  const tex = e.target.closest("[data-tex]");
  if (tex && examenTema) {
    examenTema.elegida = tex.dataset.tex;
    return render();
  }

  const opt = e.target.closest("[data-option]");
  if (opt && exam) {
    exam.elegida = opt.dataset.option;
    saveExam();
    return render();
  }

  const action = e.target.closest("[data-action]")?.dataset.action;
  if (!action) return;
  if (action === "start-exam") {
    startExam();
  } else if (action === "next" && exam?.elegida) {
    answer();
    window.scrollTo(0, 0);
  } else if (action === "continue") {
    exam.pausa = false;
    saveExam();
  } else if (action === "finish") {
    return finishExam();
  } else if (action === "restart-exam") {
    store.set("ubicacion", null);
    startExam();
    location.hash = "#/ubicacion";
    return;
  } else if (action === "pron-mic") {
    if (pron.estado === "escuchando") reconocedor?.stop(); // segundo toque: ya terminé de hablar
    else pronEscuchar();
  } else if (action === "pron-reveal") {
    pron.revelado = true;
  } else if (action === "pron-ok") {
    if (pron.intentos === 0 && !pron.revelado) pron.primera++;
    pronSiguiente();
  } else if (action === "pron-next") {
    pronSiguiente();
  } else if (action === "pron-reset") {
    pararEscucha();
    pron = null;
  } else if (action === "practica-reset") {
    practica = { key: null, resp: {}, orden: {} };
  } else if (action === "check-writing") {
    checkWriting(temaActual());
  } else if (action === "tex-start") {
    examenTema = { id: temaActual().id, i: 0, resp: [], orden: null, elegida: null, fin: false };
    window.scrollTo(0, 0);
  } else if (action === "tex-next") {
    examenNext(temaActual());
    window.scrollTo(0, 0);
  }
  render();
});

window.addEventListener("hashchange", () => {
  pararEscucha();
  render();
  window.scrollTo(0, 0);
});
render();

// Actualización automática: al abrir la app (o volver a ella) se busca una versión nueva; cuando la
// versión nueva toma el control, la página se recarga una vez para mostrar los cambios.
if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
  const habiaVersion = !!navigator.serviceWorker.controller;
  let recargando = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!habiaVersion || recargando) return;
    recargando = true;
    location.reload();
  });
  navigator.serviceWorker
    .register("sw.js")
    .then((reg) => {
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") reg.update().catch(() => {});
      });
    })
    .catch(() => {});
}
