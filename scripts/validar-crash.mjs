// Regresión del crash reportado: pantalla verde, zoom al máximo atrapado
// y sin salida del 3D. Prueba la lógica pura y las defensas en el código.
import { readFileSync } from "node:fs";
import {
  zoomPinza, limitarFov, normalizarGiro, factorZoomSeguro,
  FOV_DEFECTO, FOV_MIN, FOV_MAX,
} from "../src/camara3d.js";

let ok = true;
const afirmar = (c, m) => { if (!c) { ok = false; console.log("FALLO:", m); } };

// Pinza repetida nunca pasa los topes, en ninguna dirección.
let fov = FOV_DEFECTO;
for (let i = 0; i < 200; i++) fov = zoomPinza(fov, 40, 400);
afirmar(fov === FOV_MIN, "pinza abierta topa en FOV_MIN, no zoom infinito");
for (let i = 0; i < 200; i++) fov = zoomPinza(fov, 400, 40);
afirmar(fov === FOV_MAX, "pinza cerrada topa en FOV_MAX, siempre se puede deshacer");
afirmar(zoomPinza(68, 0, 100) === 68, "pinza que nace en 0 no dispara zoom");
afirmar(limitarFov(NaN) === FOV_DEFECTO, "FOV inválido vuelve al defecto");
afirmar(factorZoomSeguro(50) === 1.25 && factorZoomSeguro(0.01) === 0.8,
  "factor de zoom del mapa plano topado por evento");

// Giro acumulado de vueltas queda normalizado y recuperable.
afirmar(normalizarGiro(720) === 0 && normalizarGiro(190) === -170, "giro normalizado");
afirmar(normalizarGiro(NaN) === 0, "giro inválido vuelve a 0");

const leer = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const html = leer("index.html"), app = leer("src/App.jsx"),
  r3d = leer("src/Recorrido3D.jsx"), css = leer("src/styles.css");
afirmar(html.includes("maximum-scale=1") && html.includes("user-scalable=no"),
  "sin zoom de página que atrape la vista");
afirmar(app.includes("gesturestart"), "pinza de Safari iOS bloqueada");
afirmar(app.includes("punteros3d") && app.includes("zoomPinza"),
  "pinza de dos dedos en el 3D es zoom de cámara, no salto de giro");
afirmar(app.includes("salir-3d") && app.includes("Salir del 3D"),
  "botón salir siempre visible sobre la escena");
afirmar(app.includes("Restablecer vista") && app.includes("LimiteError3D"),
  "restablecer vista y límite de error con salida");
afirmar(r3d.includes("webglcontextlost") && r3d.includes("forceContextLoss"),
  "contexto WebGL perdido se anuncia y se libera al salir");
afirmar(css.includes(".salir-3d") && css.includes("background: #bfdff2"),
  "escena sin fondo verde trampa y salida por encima");

if (!ok) process.exit(1);
console.log("OK crash: zoom topado y deshacible, salida siempre visible, WebGL con recuperación");
