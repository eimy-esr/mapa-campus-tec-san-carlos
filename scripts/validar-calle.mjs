import { rutaEntre } from "../src/data.js";
import {
  puntoEnRuta, puntosCalle, girar360, limitarAltura, limitarInclinacion,
  ALTURA_DEFECTO, ALTURA_MIN, ALTURA_MAX,
} from "../src/camara3d.js";

let ok = true;
const afirmar = (cond, msg) => { if (!cond) { ok = false; console.log("FALLO:", msg); } };

// Cámara a nivel de calle en las 3 rutas confirmadas: posición sobre la
// ruta, altura de persona por defecto y nunca sobre los techos (2.3-3.4 u).
for (const [a, b] of [["enfermeria", "arte-cultura"], ["entrada-principal", "biblioteca"], ["residencias", "comedor"]]) {
  const ruta = rutaEntre(a, b, "rapida");
  afirmar(ruta, `ruta ${a}->${b}`);
  for (const progreso of [0, 0.25, 0.5, 0.75, 1]) {
    const p = puntoEnRuta(ruta.puntos, progreso);
    afirmar(p && Number.isFinite(p.rumbo), `punto ${a}->${b} @${progreso}`);
  }
  const inicio = puntoEnRuta(ruta.puntos, 0);
  const fin = puntoEnRuta(ruta.puntos, 1);
  // No nace dentro del edificio de origen ni termina en el centro del destino.
  afirmar(Math.hypot(inicio.x - ruta.puntos[0][0], inicio.y - ruta.puntos[0][1]) > 1, `inicio fuera del edificio ${a}`);
  afirmar(Math.hypot(fin.x - ruta.puntos.at(-1)[0], fin.y - ruta.puntos.at(-1)[1]) > 0.5, `fin fuera del edificio ${b}`);
  console.log(`${a} -> ${b}: ${ruta.metros} m, rumbo inicial ${inicio.rumbo.toFixed(0)}°, final ${fin.rumbo.toFixed(0)}°`);
}
afirmar(ALTURA_DEFECTO >= 1.2 && ALTURA_DEFECTO <= 1.7, "altura por defecto de persona");
afirmar(limitarAltura(99) === ALTURA_MAX && ALTURA_MAX < 2.3 + 0.4, "altura máxima sin irse al cielo");
afirmar(limitarAltura(-5) === ALTURA_MIN, "altura mínima");
afirmar(limitarInclinacion(200) === 55 && limitarInclinacion(-200) === -55, "inclinación topada");
// Giro 360 real: da la vuelta completa y sigue, sin pegarse en un tope.
let giro = 0;
for (let i = 0; i < 16; i++) giro = girar360(giro, 45);
afirmar(giro === 720, "giro 360 sin tope (720° tras dos vueltas)");
afirmar(puntosCalle([[0, 0], [10, 0]]).length === 2, "recorte de calle conserva puntos");

if (!ok) process.exit(1);
console.log("OK calle: cámara a altura de persona sobre la ruta, giro 360 libre, altura ajustable");
