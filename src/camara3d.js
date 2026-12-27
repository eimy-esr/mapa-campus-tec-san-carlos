// Cámara del recorrido 3D a nivel de calle: la persona camina por la ruta
// y mira a través de la cámara, no flota sobre el campus. Funciones puras
// para poder probarlas sin WebGL.
import { clamp } from "./camara.js";

// Altura de ojos en unidades del modelo Sculta (puerta = 1.7 u, techos
// 2.3-3.4 u): por defecto altura de persona, ajustable sin salir a cielo.
export const ALTURA_DEFECTO = 1.4;
export const ALTURA_MIN = 0.6;
export const ALTURA_MAX = 2.6;
export const limitarAltura = (a) => clamp(a, ALTURA_MIN, ALTURA_MAX);
export const limitarInclinacion = (g) => clamp(g, -55, 55);

// Recorta el primer y último tramo: el origen/destino es el centro del
// edificio y la cámara no debe nacer dentro de la estructura.
export function puntosCalle(puntos) {
  if (!puntos || puntos.length < 2) return puntos ?? [];
  // Avanza desde cada extremo hasta salir de la huella del edificio
  // (semiancho ~3 u), aunque el primer nodo esté pegado al lugar.
  const recortar = (pts, distancia) => {
    let queda = distancia;
    const salida = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      const [x1, y1] = pts[i - 1], [x2, y2] = pts[i];
      const l = Math.hypot(x2 - x1, y2 - y1);
      if (queda > 0 && l <= queda) { queda -= l; salida[0] = pts[i]; continue; }
      if (queda > 0) {
        const t = queda / l;
        salida[0] = [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t];
        queda = 0;
      }
      salida.push(pts[i]);
    }
    return salida.length > 1 ? salida : pts;
  };
  const sinOrigen = recortar(puntos.map((p) => [...p]), 3.2);
  const invertido = recortar([...sinOrigen].reverse(), 2.6);
  return invertido.reverse();
}

// Posición y rumbo sobre la ruta por longitud de arco (velocidad pareja,
// no por cantidad de segmentos). rumbo en grados del lienzo: 0 = este,
// crece hacia el sur (y del calco crece hacia abajo).
export function puntoEnRuta(puntos, progreso) {
  const pts = puntosCalle(puntos);
  if (pts.length < 2) return null;
  const largos = [];
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    largos.push(l); total += l;
  }
  let meta = clamp(progreso, 0, 1) * total;
  let i = 0;
  while (i < largos.length - 1 && meta > largos[i]) { meta -= largos[i]; i++; }
  const t = largos[i] ? meta / largos[i] : 0;
  const [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
  return {
    x: x1 + (x2 - x1) * t,
    y: y1 + (y2 - y1) * t,
    rumbo: Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI,
    segmento: i,
    total,
  };
}

// Giro 360 real: el ángulo no se topa, da la vuelta completa y sigue.
export const girar360 = (giro, deltaGrados) => giro + deltaGrados;

// Diferencia angular corta para suavizar el rumbo entre tramos.
export function diferenciaAngular(desde, hasta) {
  let d = (hasta - desde) % 360;
  if (d > 180) d -= 360;
  if (d < -180) d += 360;
  return d;
}

// Zoom 3D por pinza/rueda: campo de visión topado, nunca zoom infinito
// ni atrapado. Pinza abierta acerca (FOV menor), cerrada aleja.
export const FOV_DEFECTO = 68;
export const FOV_MIN = 42;
export const FOV_MAX = 82;
export const limitarFov = (f) => clamp(Number.isFinite(f) ? f : FOV_DEFECTO, FOV_MIN, FOV_MAX);
export function zoomPinza(fov, distanciaAnterior, distanciaNueva) {
  if (!(distanciaAnterior > 8) || !(distanciaNueva > 8)) return limitarFov(fov);
  const factor = clamp(distanciaNueva / distanciaAnterior, 0.82, 1.22);
  return limitarFov(fov / factor);
}
// Giro siempre en -180..180: arrastrar vueltas no acumula números enormes
// ni deja la vista en un estado irrecuperable.
export function normalizarGiro(g) {
  if (!Number.isFinite(g)) return 0;
  return ((g + 540) % 360) - 180;
}
// Factor de zoom del mapa plano topado por evento: una pinza que nace con
// los dedos juntos no dispara un zoom al máximo de un solo movimiento.
export const factorZoomSeguro = (f) => clamp(Number.isFinite(f) ? f : 1, 0.8, 1.25);
