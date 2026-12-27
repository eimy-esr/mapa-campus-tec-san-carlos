import { encuadreInicial, letraPx, escalaModal, PANORAMA } from "../src/camara.js";
const vistas = [
  [320, 568, 1], [360, 740, 2], [390, 844, 3], [430, 932, 3],
  [768, 1024, 2], [1280, 800, 1],
];
let ok = true;
for (const [w, h, dpr] of vistas) {
  const c = encuadreInicial({ anchoPx: w, altoPx: h, dpr });
  const alto = c.ancho * h / w;
  const letra = letraPx(c.ancho);
  const x0 = c.x - c.ancho / 2, x1 = c.x + c.ancho / 2;
  const y0 = c.y - alto / 2, y1 = c.y + alto / 2;
  const entradaFraccion = (PANORAMA.entradaY - y0) / alto;
  const modal = escalaModal({ anchoPx: w, dpr });
  console.log(`${w}x${h} DPR${dpr}: panorama x ${x0.toFixed(0)}..${x1.toFixed(0)} y ${y0.toFixed(0)}..${y1.toFixed(0)} letra ${letra.toFixed(1)}px entrada ${(entradaFraccion * 100).toFixed(0)}% alto modal ${modal.compacto ? "compacto" : "normal"} fuente ${modal.fuente}px lobby≤${modal.altoLobby}`);
  // Panorama completo: todo el campus dentro del encuadre inicial.
  if (x0 > PANORAMA.x0 + 0.01 || x1 < PANORAMA.x1 - 0.01) ok = false;
  if (y0 > PANORAMA.y0 + 0.01 || y1 < PANORAMA.y1 - 0.01) ok = false;
  if (letra < 11) ok = false;
  // Comienza por la entrada: visible en la mitad inferior.
  if (w < 760 && (entradaFraccion < 0.5 || entradaFraccion > 0.92)) ok = false;
  if (modal.fuente < 13.5) ok = false;
}
if (!ok) process.exit(1);
console.log("OK vistas: panorama completo desde la entrada, letra legible, modales por DPI");
