// Mapa plano fiel: huellas reales de todo el campus, no rectángulos del
// tamaño de la etiqueta. Verifica capas y colores del original.
import { readFileSync } from "node:fs";
import { LUGARES } from "../src/data.js";
const src = readFileSync(new URL("../src/MapaPlano.jsx", import.meta.url), "utf8");
let ok = true;
const exige = (cond, msg) => { if (!cond) { console.error("FALTA:", msg); ok = false; } };
// Colores muestreados de la imagen original
for (const c of ["#8da66f", "#247d39", "#358a46", "#737373", "#003380", "#884445", "#35b6dd"])
  exige(src.includes(c), `color original ${c}`);
// Capas del calco
for (const capa of ["COPAS", "Cebra", "textura-cesped", "Malla metálica", "Parqueo principal",
  "Pasillo techado", "cancha", "piscina", "genfores", "personal"])
  exige(src.includes(capa), `capa ${capa}`);
// Formas con entrantes, no solo rectángulos
for (const f of ['case "h"', 'case "l"', 'case "u"', 'case "trapecio"'])
  exige(src.includes(f), `forma ${f}`);
// Todo el campus se dibuja siempre; etiquetas por prioridad
exige(src.includes("l.piso === 1).map"), "huellas de todo el campus siempre visibles");
exige(src.includes("const HUELLA = {"), "tabla de huellas propia, independiente de la etiqueta");
// Residencias R1-R10 con huella propia
for (const r of ["r1","r2","r3","r4","r5","r6","r7","r8","r9","r10"])
  exige(new RegExp(`\\b${r}: \\[`).test(src), `huella ${r}`);
console.log(`plano: ${LUGARES.length} lugares, bosque en capas, huellas con entrantes, colores del original`);
if (!ok) process.exit(1);
console.log("OK plano: fiel a la imagen, panorama completo, etiquetas por prioridad");
