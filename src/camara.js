// Encuadre automático según viewport CSS y densidad (DPR) del celular.
// DPI bajo (DPR 1): se acerca más, porque cada píxel CSS es más grande.
// DPI alto: puede mostrar más campus sin perder legibilidad.
export const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

export function encuadreInicial({ anchoPx, altoPx, dpr = 1 }) {
  const ancho = clamp(34 + anchoPx * 0.045 + (Math.min(dpr, 3) - 1) * 6, 48, 104);
  return { x: 50, y: anchoPx < 760 ? 60 : 62, ancho };
}

// Letra normal, proporcional al zoom (regla de Elizabeth), pero con piso
// legible en pantalla: crece al acercar y nunca baja de ~11.5 px CSS.
export function letraPx(anchoCamara) {
  return clamp(13.5 * Math.pow(56 / anchoCamara, 0.3), 11.5, 16.5);
}

export function limitarCamara(c) {
  return {
    x: clamp(c.x, 0, 100),
    y: clamp(c.y, 0, 118),
    ancho: clamp(c.ancho, 22, 118),
  };
}
