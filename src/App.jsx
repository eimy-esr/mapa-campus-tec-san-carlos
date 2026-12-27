import { Component, Suspense, lazy, useEffect, useMemo, useRef, useState } from "react";
const Recorrido3D = lazy(() => import("./Recorrido3D.jsx"));
import { encuadreInicial, letraPx, limitarCamara, escalaModal } from "./camara.js";
import { puntoEnRuta, girar360, limitarAltura, limitarInclinacion, ALTURA_DEFECTO, FOV_DEFECTO, limitarFov, zoomPinza, normalizarGiro, factorZoomSeguro } from "./camara3d.js";
import { AnimatePresence, motion } from "motion/react";
import { LUGARES, ESENCIALES, rutaEntre, instrucciones, esResidencia, AVISO_RESIDENCIAS } from "./data.js";

const MODOS = [
  ["rapida", "Ruta más rápida"],
  ["accesible", "Accesible, sin gradas"],
  ["techada", "Techada, por lluvia"],
  ["esencial", "Solo lo esencial"],
];

const COLOR = {
  academico: "#bcd7ff", administrativo: "#ffd9e2", cultura: "#fff0a6",
  deporte: "#c3e8c8", residencias: "#a8e2f5", servicios: "#e6e2d3",
  salud: "#ffc9c9", produccion: "#d8e6b8", naturaleza: "#9fd3a8", exterior: "#d9d9d9",
};

const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

// Si el 3D truena (WebGL, modelo, memoria), mensaje literal y salida al
// mapa plano: nunca una pantalla verde sin botón.
class LimiteError3D extends Component {
  state = { fallo: false };
  static getDerivedStateFromError() { return { fallo: true }; }
  render() {
    if (!this.state.fallo) return this.props.children;
    return (
      <div className="escena-error" role="alert">
        <p>El recorrido 3D se detuvo en este celular.</p>
        <div className="acciones">
          <button type="button" className="primario" onClick={this.props.onSalir}>Volver al mapa plano</button>
          <button type="button" onClick={() => { this.setState({ fallo: false }); this.props.onReintentar(); }}>Reintentar el 3D</button>
        </div>
      </div>
    );
  }
}

export default function App() {
  const [desde, setDesde] = useState("");
  const [hasta, setHasta] = useState("");
  const [modo, setModo] = useState("rapida");
  const [piso, setPiso] = useState(1);
  const [busqueda, setBusqueda] = useState("");
  const [ficha, setFicha] = useState(null);
  const [pasosAbiertos, setPasosAbiertos] = useState(false);
  const [lobby, setLobby] = useState(false);
  const [ubicacion, setUbicacion] = useState("");
  const [guiado, setGuiado] = useState(false);
  const [giroscopio, setGiroscopio] = useState(false);
  const [progreso, setProgreso] = useState(0);
  const [giro, setGiro] = useState(0);
  const [inclinacion, setInclinacion] = useState(0);
  const [alturaCamara, setAlturaCamara] = useState(ALTURA_DEFECTO);
  const [fov, setFov] = useState(FOV_DEFECTO);
  const [sesion3d, setSesion3d] = useState(0);
  const punteros3d = useRef(new Map());
  const pinza3d = useRef(0);
  const ultimoGiroSensor = useRef(0);
  const baseGiroscopio = useRef(null);
  const [reproduciendo, setReproduciendo] = useState(false);
  const giroRef = useRef(null);
  const [vp, setVp] = useState(() => ({
    anchoPx: window.innerWidth, altoPx: window.innerHeight,
    dpr: window.devicePixelRatio || 1,
  }));
  const [camara, setCamara] = useState(() => encuadreInicial({
    anchoPx: window.innerWidth, altoPx: window.innerHeight,
    dpr: window.devicePixelRatio || 1,
  }));
  useEffect(() => {
    const alCambiar = () => setVp({
      anchoPx: window.innerWidth, altoPx: window.innerHeight,
      dpr: window.devicePixelRatio || 1,
    });
    window.addEventListener("resize", alCambiar);
    window.addEventListener("orientationchange", alCambiar);
    return () => {
      window.removeEventListener("resize", alCambiar);
      window.removeEventListener("orientationchange", alCambiar);
    };
  }, []);
  const punteros = useRef(new Map());
  const pinza = useRef(0);
  const hojaY = useRef(null);
  const [arrastre, setArrastre] = useState(0);

  useEffect(() => {
    // Safari iOS ignora user-scalable: sin esto la pinza hace zoom de
    // página al máximo y los botones quedan fuera de pantalla.
    const sinZoomPagina = (e) => e.preventDefault();
    document.addEventListener("gesturestart", sinZoomPagina);
    document.addEventListener("gesturechange", sinZoomPagina);
    document.addEventListener("dblclick", sinZoomPagina);
    return () => {
      document.removeEventListener("gesturestart", sinZoomPagina);
      document.removeEventListener("gesturechange", sinZoomPagina);
      document.removeEventListener("dblclick", sinZoomPagina);
    };
  }, []);

  useEffect(() => {
    if (!guiado || !giroscopio) return;
    baseGiroscopio.current = null;
    const alGirar = (e) => {
      if (e.alpha == null) return;
      // El sensor puede disparar 60 veces/s y cada aviso re-renderiza
      // todo el mapa: topado a ~20/s para no saturar celulares modestos.
      const ahora = performance.now();
      if (ahora - ultimoGiroSensor.current < 50) return;
      ultimoGiroSensor.current = ahora;
      // Calibrado al encender: el celular no salta a un rumbo absoluto,
      // girar el cuerpo gira la vista 360 desde donde estaba mirando.
      if (!baseGiroscopio.current) {
        baseGiroscopio.current = { alpha: e.alpha, beta: e.beta ?? 45, giro, inclinacion };
        return;
      }
      const b = baseGiroscopio.current;
      let dAlpha = e.alpha - b.alpha;
      if (dAlpha > 180) dAlpha -= 360;
      if (dAlpha < -180) dAlpha += 360;
      setGiro(normalizarGiro(b.giro - dAlpha));
      if (e.beta != null) setInclinacion(limitarInclinacion(b.inclinacion + (e.beta - b.beta) * 0.7));
    };
    window.addEventListener("deviceorientation", alGirar);
    return () => window.removeEventListener("deviceorientation", alGirar);
    // giro/inclinacion solo se leen para calibrar al encender.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [guiado, giroscopio]);

  useEffect(() => {
    if (!guiado || !reproduciendo) return;
    const id = setInterval(() =>
      setProgreso((v) => Math.min(1, v + 0.008)), 100);
    return () => clearInterval(id);
  }, [guiado, reproduciendo]);

  const pedirUbicacion = () => {
    if (!navigator.geolocation) {
      setUbicacion("Este celular no da ubicación: elegí tu punto de partida.");
      return;
    }
    setUbicacion("Buscando tu ubicación…");
    navigator.geolocation.getCurrentPosition(
      (pos) => setUbicacion(
        `Ubicación detectada (±${Math.round(pos.coords.accuracy)} m). ` +
        "El mapa aún no está georreferenciado: confirmá tu punto de partida más cercano."),
      () => setUbicacion("Sin permiso de ubicación: elegí tu punto de partida."),
      { enableHighAccuracy: true, timeout: 8000 },
    );
  };

  const alternarGiroscopio = async () => {
    if (!giroscopio && typeof DeviceOrientationEvent !== "undefined" &&
        typeof DeviceOrientationEvent.requestPermission === "function") {
      try {
        if (await DeviceOrientationEvent.requestPermission() !== "granted") return;
      } catch { return; }
    }
    setGiroscopio(!giroscopio);
  };

  const lugarDesde = LUGARES.find((l) => l.id === desde);
  const lugarHasta = LUGARES.find((l) => l.id === hasta);
  const ruta = useMemo(
    () => (!desde || !hasta || desde === hasta ? null : rutaEntre(desde, hasta, modo)),
    [desde, hasta, modo],
  );
  const pasos = useMemo(
    () => (ruta ? instrucciones(ruta, lugarDesde, lugarHasta) : []),
    [ruta, lugarDesde, lugarHasta],
  );

  const visibles = LUGARES.filter((l) => {
    if (l.piso !== piso && l.prioridad > 1) return false;
    if (modo === "esencial" && !ESENCIALES.includes(l.id) && l.id !== desde && l.id !== hasta) return false;
    if (camara.ancho > 88 && !(l.prioridad === 1 && ESENCIALES.includes(l.id))) return false;
    if (camara.ancho > 70 && l.prioridad > 1) return false;
    if (camara.ancho > 50 && l.prioridad > 2) return false;
    return true;
  });

  const resultados = busqueda.trim()
    ? LUGARES.filter((l) =>
        norm(l.nombre).includes(norm(busqueda)) ||
        l.alias.some((a) => norm(a).includes(norm(busqueda))),
      ).slice(0, 6)
    : [];

  const zoom = (factor) =>
    setCamara((c) => limitarCamara({ ...c, ancho: c.ancho / factorZoomSeguro(factor) }));

  const salirRecorrido = () => {
    setGuiado(false); setReproduciendo(false); setGiroscopio(false);
    setGiro(0); setInclinacion(0); setFov(FOV_DEFECTO);
    punteros3d.current.clear(); pinza3d.current = 0; giroRef.current = null;
    setCamara(encuadreInicial(vp));
  };
  const restablecerVista3d = () => {
    setGiro(0); setInclinacion(0); setFov(FOV_DEFECTO);
    setAlturaCamara(ALTURA_DEFECTO);
    punteros3d.current.clear(); pinza3d.current = 0; giroRef.current = null;
  };

  const enMapa = {
    onPointerDown(e) {
      e.currentTarget.setPointerCapture(e.pointerId);
      punteros.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    },
    onPointerMove(e) {
      const prev = punteros.current.get(e.pointerId);
      if (!prev) return;
      punteros.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const rect = e.currentTarget.getBoundingClientRect();
      if (punteros.current.size === 1) {
        const upp = camara.ancho / rect.width;
        setCamara((c) => limitarCamara({
          ...c,
          x: c.x - (e.clientX - prev.x) * upp,
          y: c.y - (e.clientY - prev.y) * upp,
        }));
      } else if (punteros.current.size === 2) {
        const [a, b] = [...punteros.current.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinza.current) zoom(d / pinza.current);
        pinza.current = d;
      }
    },
    onPointerUp(e) { punteros.current.delete(e.pointerId); pinza.current = 0; },
    onPointerCancel(e) { punteros.current.delete(e.pointerId); pinza.current = 0; },
    onWheel(e) { zoom(e.deltaY < 0 ? 1.12 : 1 / 1.12); },
  };

  // viewBox con el aspecto real de la pantalla: sin recorte «slice» que
  // en móvil escondía los lados y dejaba la letra en 6-10 px.
  const alto = camara.ancho * vp.altoPx / vp.anchoPx;
  const viewBox = `${camara.x - camara.ancho / 2} ${camara.y - alto / 2} ${camara.ancho} ${alto}`;
  // Letra normal, proporcional al zoom, con piso legible según DPI/ancho.
  const letra = letraPx(camara.ancho) * camara.ancho / vp.anchoPx;

  const abrirFicha = (lugar) => { setFicha(lugar); setArrastre(0); };

  const puntoGuiado = (() => {
    if (!ruta) return null;
    const p = puntoEnRuta(ruta.puntos, progreso);
    return p && { ...p, paso: Math.min(pasos.length - 1, p.segmento + 1) };
  })();
  const modal = escalaModal(vp);

  return (
    <main className={`app${modal.compacto ? " compacto" : ""}`} style={{ "--modal-fuente": `${modal.fuente}px`, "--modal-relleno": `${modal.relleno}px`, "--alto-lobby": modal.altoLobby, "--alto-hoja": modal.altoHoja }}>
      <section className="visor" aria-label="Mapa interactivo del campus" {...enMapa}>
        <svg viewBox={viewBox} preserveAspectRatio="xMidYMid meet" role="img"
          aria-label="Mapa ilustrado del Campus Tecnológico Local San Carlos">
          {/* Calco del diseño original: fondo, bosque, vías, pasillos */}
          <rect x="-10" y="-6" width="120" height="155" fill="#cfe6c8" />
          <g fill="#7fb98a">
            <circle cx="86" cy="16" r="17" /><circle cx="94" cy="34" r="19" />
            <circle cx="84" cy="50" r="17" /><circle cx="92" cy="66" r="14" />
            <circle cx="78" cy="60" r="11" /><circle cx="76" cy="30" r="12" />
          </g>
          <text className="etiqueta grande" x="85" y="42" fontSize={letra * 1.5}>Bosque ECOTEC</text>
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            {/* Carreteras del diseño original */}
            <path d="M58 12 V64 Q58 78 64 88 L70 94" stroke="#8a8f8a" strokeWidth="2.2" />
            <path d="M6 66 H98" stroke="#8a8f8a" strokeWidth="2.2" />
            <path d="M6 66 Q4 54 14 48 Q24 42 19 34" stroke="#8a8f8a" strokeWidth="1.8" />
            <path d="M2 95 H100" stroke="#8a8f8a" strokeWidth="2.4" />
            <path d="M74 66 L90 84" stroke="#8a8f8a" strokeWidth="1.6" />
            {/* Pasillo techado troncal */}
            <path d="M47 26 V64 M47 40 H55 M47 52 H43 M50 66 V86 M48 72 H55 M46 80 H54" stroke="#7a4a2b" strokeWidth="1.1" />
            {/* Aceras */}
            <path d="M44 66 H34 M52 66 H90 M58 86 H68 M46 86 H58" stroke="#f4f1e6" strokeWidth="1" />
            {/* Pasos de cebra en la vía central */}
            {[46, 52, 58].map((x) => (
              <g key={x} stroke="#fff" strokeWidth=".55">
                <path d={`M${x} 64.6 V67.4 M${x + 1.2} 64.6 V67.4`} />
              </g>
            ))}
          </g>
          {/* Parqueo principal y cancha, como en el original */}
          <rect x="53" y="90" width="15" height="4.5" rx=".5" fill="#e8e8e0" stroke="#fff" strokeWidth=".3" />
          <rect x="30" y="51" width="10" height="13" rx=".6" fill="#a9ddb5" stroke="#fff" strokeWidth=".3" />
          <text className="etiqueta" x="35" y="58" fontSize={letra}>Plaza TEC</text>

          {visibles.map((l) => {
            const w = Math.min(17, Math.max(letra * 2.6, (l.corto ?? l.nombre).length * letra * .58 + letra * .7));
            const h = Math.min(6.4, letra * (l.prioridad === 1 ? 2.5 : 2.15));
            const sel = l.id === desde || l.id === hasta;
            return (
              <g key={l.id} className="edificio" tabIndex="0" role="button"
                aria-label={l.nombre}
                onClick={() => abrirFicha(l)}
                onKeyDown={(e) => e.key === "Enter" && abrirFicha(l)}>
                <rect x={l.x - w / 2} y={l.y - h / 2} width={w} height={h} rx=".7"
                  fill={COLOR[l.tipo] ?? "#e6e2d3"}
                  stroke={sel ? "#1d4ed8" : "#ffffff"} strokeWidth={sel ? ".55" : ".3"} />
                <text className="etiqueta" x={l.x} y={l.y + letra * .34} fontSize={letra}>
                  {l.corto ?? l.nombre}
                </text>
                {l.simbolos?.includes("enfermeria") && (
                  <text className="simbolo" x={l.x + w / 2} y={l.y - h / 2} fontSize={letra * 1.2}>✚</text>
                )}
                {l.simbolos?.includes("atm") && (
                  <text className="simbolo" x={l.x + w / 2} y={l.y - h / 2} fontSize={letra}>ATM</text>
                )}
              </g>
            );
          })}

          {!desde && !hasta && (
            <g aria-hidden="true">
              <circle cx="70" cy="92" r="2.6" fill="none" stroke="#137547" strokeWidth=".55" />
              <circle cx="70" cy="92" r=".8" fill="#137547" />
            </g>
          )}
          {ruta && (
            <g fill="none" strokeLinecap="round" strokeLinejoin="round">
              <polyline points={ruta.puntos.map((p) => p.join(",")).join(" ")}
                stroke="#fff" strokeWidth="2.3" />
              <motion.polyline points={ruta.puntos.map((p) => p.join(",")).join(" ")}
                stroke="#1d4ed8" strokeWidth="1.45"
                initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
                transition={{ duration: .7, ease: [0.22, 1, 0.36, 1] }} />
              <circle cx={lugarDesde.x} cy={lugarDesde.y} r="1.7" fill="#fff" stroke="#137547" strokeWidth=".6" />
              <circle cx={lugarHasta.x} cy={lugarHasta.y} r="1.7" fill="#fff" stroke="#e11d48" strokeWidth=".6" />
            </g>
          )}
        </svg>

        <div className="norte" aria-hidden="true">N ↑</div>
        <div className="escala" aria-hidden="true"><span style={{ width: Math.round(13.7 * vp.anchoPx / camara.ancho) }} />≈ 100 m</div>
        <nav className="controles" aria-label="Controles del mapa">
          <button type="button" aria-label="Acercar mapa" onClick={() => zoom(1.35)}>+</button>
          <button type="button" aria-label="Alejar mapa" onClick={() => zoom(1 / 1.35)}>−</button>
          <button type="button" aria-label="Abrir inicio" onClick={() => setLobby(true)}>⌂</button>
          <button type="button" aria-label="Centrar mapa"
            onClick={() => setCamara(encuadreInicial(vp))}>◎</button>
        </nav>
      </section>

      {!lobby && !(guiado && ruta) && (<>
      <motion.header className="tarjeta buscador"
        initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: .35, ease: [0.22, 1, 0.36, 1] }}>
        <h1>Mapa del Campus <span>TEC San Carlos</span></h1>
        <input type="search" value={busqueda} placeholder="Buscar un lugar"
          aria-label="Buscar un lugar" onChange={(e) => setBusqueda(e.target.value)} />
        {resultados.length > 0 && (
          <ul className="resultados">
            {resultados.map((l) => (
              <li key={l.id}>
                <button type="button" onClick={() => {
                  setHasta(l.id); setBusqueda("");
                  setCamara({ x: l.x, y: l.y, ancho: 44 }); abrirFicha(l);
                }}>{l.nombre}{l.piso === 2 ? " · Piso 2" : ""}</button>
              </li>
            ))}
          </ul>
        )}
        <div className="fila-ruta">
          <label><span className="punto origen" />
            <select aria-label="Punto de partida" value={desde} onChange={(e) => setDesde(e.target.value)}>
              <option value="">Punto de partida</option>
              {LUGARES.map((l) => <option key={l.id} value={l.id}>{l.nombre}</option>)}
            </select>
          </label>
          <button type="button" className="intercambiar" aria-label="Intercambiar origen y destino"
            onClick={() => { setDesde(hasta); setHasta(desde); }}>⇅</button>
          <label><span className="punto destino" />
            <select aria-label="Destino" value={hasta} onChange={(e) => setHasta(e.target.value)}>
              <option value="">Destino</option>
              {LUGARES.map((l) => <option key={l.id} value={l.id}>{l.nombre}</option>)}
            </select>
          </label>
        </div>
        {desde && hasta && (<>
        <div className="modos" role="radiogroup" aria-label="Modo de ruta">
          {MODOS.map(([valor, texto]) => (
            <button key={valor} type="button" role="radio" aria-checked={modo === valor}
              className={modo === valor ? "activo" : ""} onClick={() => setModo(valor)}>
              {texto}
            </button>
          ))}
        </div>
        <div className="pisos" role="radiogroup" aria-label="Piso">
          {[1, 2].map((p) => (
            <button key={p} type="button" role="radio" aria-checked={piso === p}
              className={piso === p ? "activo" : ""} onClick={() => setPiso(p)}>
              Piso {p}
            </button>
          ))}
        </div>
        </>)}
      </motion.header>

      <motion.section className="tarjeta resultado" aria-live="polite"
        initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: .35, delay: .07, ease: [0.22, 1, 0.36, 1] }}>
        {!desde || !hasta ? (
          <p className="resumen"><strong>Panorama del campus</strong>
            <span>Desde la entrada principal, sin ubicación elegida.</span>
            <button type="button" className="ver-pasos" onClick={() => setLobby(true)}>Ubicación y destino</button></p>
        ) : desde === hasta ? (
          <p>Elegí un destino distinto al punto de partida.</p>
        ) : ruta ? (
          <>
            <p className="resumen"><strong>{lugarDesde.nombre} → {lugarHasta.nombre}</strong>
              <span>≈ {ruta.metros} m · {ruta.minutos} min · {MODOS.find(([v]) => v === modo)[1]}</span>
              <button type="button" className="ver-pasos" aria-expanded={pasosAbiertos}
                onClick={() => setPasosAbiertos(!pasosAbiertos)}>
                {pasosAbiertos ? "Ocultar pasos" : "Ver pasos"}
              </button></p>
            {ruta.pasaResidencias && <p className="aviso-residencias" role="note">{AVISO_RESIDENCIAS}</p>}
            {pasosAbiertos && (
              <ol className="pasos">
                {pasos.map((paso, i) => <li key={i}>{paso}</li>)}
              </ol>
            )}
          </>
        ) : <p>No se encontró ruta peatonal entre esos lugares.</p>}
        {pasosAbiertos && <p className="leyenda">
          <span className="muestra carretera" /> Carretera
          <span className="muestra techado" /> Pasillo techado
          <span className="muestra acera" /> Acera
          <span className="muestra ruta" /> Tu ruta
        </p>}
        <p className="credito">Elaborado por Eimy Salazar Rivas</p>
      </motion.section>
      </>)}

      {lobby && (
        <motion.section className="lobby" role="dialog" aria-label="Inicio del mapa"
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: .35, ease: [0.22, 1, 0.36, 1] }}>
          <h1>Mapa del Campus <span>TEC San Carlos</span></h1>
          <p className="lobby-paso">1 · ¿Dónde estás?</p>
          <button type="button" className="lobby-ubicacion" onClick={pedirUbicacion}>
            Usar mi ubicación actual
          </button>
          {ubicacion && <p className="lobby-nota">{ubicacion}</p>}
          <select aria-label="Punto de partida" value={desde}
            onChange={(e) => setDesde(e.target.value)}>
            <option value="">Elegí tu punto de partida</option>
            {LUGARES.map((l) => <option key={l.id} value={l.id}>{l.nombre}</option>)}
          </select>
          <p className="lobby-paso">2 · ¿A dónde vas?</p>
          <select aria-label="Destino" value={hasta}
            onChange={(e) => setHasta(e.target.value)}>
            <option value="">Elegí tu destino</option>
            {LUGARES.map((l) => <option key={l.id} value={l.id}>{l.nombre}</option>)}
          </select>
          {ruta?.pasaResidencias && <p className="aviso-residencias">{AVISO_RESIDENCIAS}</p>}
          <label className="lobby-toggle">
            <input type="checkbox" checked={guiado}
              onChange={(e) => setGuiado(e.target.checked)} />
            Recorrido guiado 3D
          </label>
          <div className="acciones">
            <button type="button" className="primario" disabled={!desde || !hasta || desde === hasta}
              onClick={() => { setLobby(false); setProgreso(0); setGiro(0); setInclinacion(0); }}>
              {guiado ? "Empezar recorrido" : "Ver ruta en el mapa"}
            </button>
            <button type="button" onClick={() => { setLobby(false); setCamara(encuadreInicial(vp)); }}>Solo explorar</button>
          </div>
          <p className="credito">Elaborado por Eimy Salazar Rivas</p>
        </motion.section>
      )}

      {!lobby && guiado && ruta && puntoGuiado && (
        <section className="recorrido" aria-label="Recorrido guiado 3D">
          <div className="escena"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              punteros3d.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
              if (punteros3d.current.size === 1) giroRef.current = { x: e.clientX, y: e.clientY };
              if (punteros3d.current.size === 2) {
                const [a, b] = [...punteros3d.current.values()];
                pinza3d.current = Math.hypot(a.x - b.x, a.y - b.y);
                giroRef.current = null;
              }
            }}
            onPointerMove={(e) => {
              if (!punteros3d.current.has(e.pointerId)) return;
              punteros3d.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
              if (punteros3d.current.size === 2) {
                // Pinza en el 3D = zoom de cámara topado, no zoom de
                // página ni salto de giro al meter el segundo dedo.
                const [a, b] = [...punteros3d.current.values()];
                const d = Math.hypot(a.x - b.x, a.y - b.y);
                if (pinza3d.current) setFov((f) => zoomPinza(f, pinza3d.current, d));
                pinza3d.current = d;
                return;
              }
              if (!giroRef.current || giroscopio) return;
              setGiro((g) => normalizarGiro(girar360(g, (e.clientX - giroRef.current.x) * 0.45)));
              setInclinacion((v) => limitarInclinacion(v - (e.clientY - giroRef.current.y) * 0.3));
              giroRef.current = { x: e.clientX, y: e.clientY };
            }}
            onPointerUp={(e) => {
              punteros3d.current.delete(e.pointerId);
              pinza3d.current = 0;
              const [restante] = [...punteros3d.current.values()];
              giroRef.current = restante ? { ...restante } : null;
            }}
            onPointerCancel={(e) => {
              punteros3d.current.delete(e.pointerId);
              pinza3d.current = 0; giroRef.current = null;
            }}
            onWheel={(e) => setFov((f) => limitarFov(f + (e.deltaY < 0 ? -4 : 4)))}>
            <LimiteError3D key={sesion3d} onSalir={salirRecorrido}
              onReintentar={() => setSesion3d((v) => v + 1)}>
              <Suspense fallback={<p className="escena-cargando">Cargando el campus 3D…</p>}>
                <Recorrido3D key={sesion3d} ruta={ruta} punto={puntoGuiado} giro={giro}
                  inclinacion={inclinacion} altura={alturaCamara} fov={fov}
                  onSalir={salirRecorrido}
                  onReintentar={() => setSesion3d((v) => v + 1)} />
              </Suspense>
            </LimiteError3D>
            <button type="button" className="salir-3d"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={salirRecorrido}>✕ Salir del 3D</button>
            <button type="button" className="restablecer-3d"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={restablecerVista3d}>◎ Restablecer vista</button>
            <p className="escena-ayuda">
              {giroscopio ? "Girá el celular para mirar alrededor, como en la calle"
                : "Arrastrá para mirar 360° · Pinza para acercar o alejar"}
            </p>
          </div>
          <p className="recorrido-paso">{pasos[puntoGuiado.paso]}</p>
          <input type="range" min="0" max="1" step="0.01" value={progreso}
            aria-label="Avance del recorrido"
            onChange={(e) => setProgreso(Number(e.target.value))} />
          <div className="altura-camara">
            <span>Altura de la cámara</span>
            <button type="button" aria-label="Bajar altura de la cámara"
              onClick={() => setAlturaCamara((a) => limitarAltura(a - 0.2))}>−</button>
            <input type="range" min="0.6" max="2.6" step="0.1" value={alturaCamara}
              aria-label="Altura de la cámara 3D"
              onChange={(e) => setAlturaCamara(limitarAltura(Number(e.target.value)))} />
            <button type="button" aria-label="Subir altura de la cámara"
              onClick={() => setAlturaCamara((a) => limitarAltura(a + 0.2))}>+</button>
            <strong>{alturaCamara <= 0.9 ? "Baja" : alturaCamara >= 2.1 ? "Alta" : "Persona"}</strong>
          </div>
          <div className="acciones">
            <button type="button" className="primario"
              onClick={() => setReproduciendo(!reproduciendo)}>
              {reproduciendo ? "Pausar" : "Avanzar"}
            </button>
            <button type="button" aria-pressed={giroscopio} onClick={alternarGiroscopio}>
              Giroscopio {giroscopio ? "on" : "off"}
            </button>
            <button type="button" onClick={salirRecorrido}>
              Salir del recorrido
            </button>
          </div>
          {ruta.pasaResidencias && <p className="aviso-residencias">{AVISO_RESIDENCIAS}</p>}
        </section>
      )}

      <AnimatePresence>
        {ficha && (
          <motion.section className="hoja" role="dialog" aria-label={`Ficha de ${ficha.nombre}`}
            initial={{ y: "110%" }} animate={{ y: arrastre }}
            exit={{ y: "110%" }}
            transition={{ type: "spring", stiffness: 420, damping: 38 }}
            onPointerDown={(e) => { hojaY.current = e.clientY; }}
            onPointerMove={(e) => {
              if (hojaY.current == null) return;
              setArrastre(Math.max(0, e.clientY - hojaY.current));
            }}
            onPointerUp={() => {
              if (arrastre > 90) setFicha(null); else setArrastre(0);
              hojaY.current = null;
            }}>
            <div className="asa" aria-hidden="true" />
            <h2>{ficha.nombre}</h2>
            <p>{ficha.descripcion}</p>
            {esResidencia(ficha.id) && <p className="aviso-residencias" role="note">{AVISO_RESIDENCIAS}</p>}
            <p className="meta">
              Piso {ficha.piso}
              {ficha.simbolos?.length ? ` · ${ficha.simbolos.join(", ")}` : ""}
              {ficha.estado === "por-confirmar" ? " · Nombre por confirmar en campo" : ""}
            </p>
            <div className="acciones">
              <button type="button" onClick={() => { setDesde(ficha.id); setFicha(null); }}>
                Salir desde aquí
              </button>
              <button type="button" className="primario"
                onClick={() => { setHasta(ficha.id); setFicha(null); }}>
                Ir hasta aquí
              </button>
              <button type="button" onClick={() => setFicha(null)}>Cerrar</button>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </main>
  );
}
