// Encuadre automático según viewport CSS y densidad (DPR) del celular.
// Panorama inicial: todo el campus visible, sin ubicación elegida, con la
// entrada principal (sur, y≈92) como referencia de inicio en la mitad
// inferior de la pantalla. El zoom manual sigue siendo por DPI: DPI bajo
// acerca más al explorar, DPI alto muestra más campus.
export const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

// Límites del campus en el calco (x 0-100, y 0-118; lo construido 2-102).
export const PANORAMA = { x0: -2, x1: 102, y0: 2, y1: 102, entradaY: 92 };

export function encuadreInicial({ anchoPx, altoPx, dpr = 1 }) {
  const aspecto = anchoPx / Math.max(1, altoPx);
  const anchoCampus = PANORAMA.x1 - PANORAMA.x0;
  const altoCampus = PANORAMA.y1 - PANORAMA.y0;
  // Ancho que hace caber el campus entero en el aspecto real de pantalla.
  const ancho = Math.max(anchoCampus, altoCampus * aspecto);
  const alto = ancho / aspecto;
  // Campus hacia la parte baja-media: la entrada queda como inicio visible
  // y arriba queda aire para la tarjeta compacta, sin tapar el panorama.
  const fraccionEntrada = anchoPx < 760 ? 0.8 : 0.72;
  const yDeseado = PANORAMA.entradaY - (fraccionEntrada - 0.5) * alto;
  // Sin recortar el panorama: en horizontal manda que quepa entero.
  const y = clamp(yDeseado, PANORAMA.y1 - alto / 2, PANORAMA.y0 + alto / 2);
  return { x: (PANORAMA.x0 + PANORAMA.x1) / 2, y, ancho, dpr };
}

// Letra normal, proporcional al zoom (regla de Elizabeth), con piso legible:
// en panorama completo ~11 px y crece al acercar hasta ~16.5 px.
export function letraPx(anchoCamara) {
  return clamp(13.5 * Math.pow(56 / anchoCamara, 0.3), 11, 16.5);
}

export function limitarCamara(c) {
  return {
    x: clamp(c.x, -20, 120),
    y: clamp(c.y, -30, 130),
    ancho: clamp(c.ancho, 20, 190),
  };
}

// Modales más pequeños según ancho CSS y DPI: en pantallas angostas o de
// DPI bajo ocupan menos mapa; el texto nunca baja de 13.5 px.
export function escalaModal({ anchoPx, dpr = 1 }) {
  const compacto = anchoPx < 380 || dpr < 1.5;
  return {
    compacto,
    fuente: compacto ? 13.5 : 15,
    relleno: compacto ? 8 : 11,
    altoLobby: compacto ? "44dvh" : "52dvh",
    altoHoja: compacto ? "42dvh" : "48dvh",
  };
}
