import { encuadreInicial, letraPx } from "../src/camara.js";
const vistas = [
  [320, 568, 1], [360, 740, 2], [390, 844, 3], [430, 932, 3],
  [768, 1024, 2], [1280, 800, 1],
];
let ok = true;
for (const [w, h, dpr] of vistas) {
  const c = encuadreInicial({ anchoPx: w, altoPx: h, dpr });
  const alto = c.ancho * h / w;
  const letra = letraPx(c.ancho);
  console.log(`${w}x${h} DPR${dpr}: ancho ${c.ancho.toFixed(1)}u alto ${alto.toFixed(1)}u letra ${letra.toFixed(1)}px x ${c.x-c.ancho/2}..${c.x+c.ancho/2}`);
  if (letra < 11.5) ok = false;
  if (w < 760 && (c.ancho < 48 || c.ancho > 70)) ok = false;
}
if (!ok) process.exit(1);
console.log("OK vistas: letra legible y encuadre móvil contenido");
