import { LUGARES, rutaEntre } from "../src/data.js";

let fallos = 0;
const ok = (cond, msg) => { console.log(cond ? "OK " : "FALLO ", msg); if (!cond) fallos++; };

ok(LUGARES.length >= 65, `inventario: ${LUGARES.length} lugares`);
ok(new Set(LUGARES.map((l) => l.id)).size === LUGARES.length, "ids únicos");
ok(LUGARES.every((l) => l.nombre && l.descripcion), "sin descripciones vacías (sin undefined)");

// Las 3 rutas confirmadas por Elizabeth, en los 4 modos.
const confirmadas = [
  ["enfermeria", "arte-cultura"],
  ["entrada-principal", "biblioteca"],
  ["residencias", "comedor"],
];
for (const [a, b] of confirmadas) {
  for (const modo of ["rapida", "accesible", "techada", "esencial"]) {
    const r = rutaEntre(a, b, modo);
    ok(!!r && r.metros > 0, `${a} → ${b} (${modo}): ${r?.metros} m`);
    if (modo === "accesible") ok(!r.tipos.includes("gradas"), `${a} → ${b} accesible sin gradas`);
  }
}
// Los modos deben producir trazados o costos distintos en algún caso real.
const rapida = rutaEntre("enfermeria", "comedor", "rapida");
const techada = rutaEntre("enfermeria", "comedor", "techada");
ok(rapida.nodos.join() !== techada.nodos.join() || rapida.metros !== techada.metros,
  "modo techada difiere de rápida (Enfermería → Comedor)");

process.exit(fallos ? 1 : 0);
