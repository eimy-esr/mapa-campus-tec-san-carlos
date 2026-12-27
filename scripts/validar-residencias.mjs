import { LUGARES, rutaEntre, NODOS_RESIDENCIAS, esResidencia } from "../src/data.js";
const modos = ["rapida", "accesible", "techada", "esencial"];
let generales = 0, fallos = 0;
for (const a of LUGARES) for (const b of LUGARES) {
  if (a.id === b.id || esResidencia(a.id) || esResidencia(b.id)) continue;
  for (const modo of modos) {
    const r = rutaEntre(a.id, b.id, modo);
    if (!r) continue;
    generales++;
    if (r.nodos.some((n) => NODOS_RESIDENCIAS.has(n)) || r.pasaResidencias) {
      console.log(`FALLO ${a.id} -> ${b.id} (${modo}) atraviesa residencias`);
      fallos++;
    }
  }
}
const rc = rutaEntre("residencias", "comedor", "rapida");
console.log(`rutas generales revisadas: ${generales}, fallos: ${fallos}`);
console.log(`Residencias -> Comedor: ${rc?.metros} m, pasaResidencias=${rc?.pasaResidencias}`);
if (fallos || !rc || !rc.pasaResidencias) process.exit(1);
console.log("OK residencias: ninguna ruta general atraviesa la zona");
