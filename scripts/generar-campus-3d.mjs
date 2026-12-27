// Genera modelos/campus.sculta desde los datos del calco (src/data.js).
// Uso: node scripts/generar-campus-3d.mjs
// Luego: npx -y sculta-3d eval --strict --scene --out public/campus.glb modelos/campus.sculta
// Coordenadas: lienzo x 0-100, y 0-118 (sur abajo) -> Sculta X este, Y norte, Z arriba.
import { writeFileSync, mkdirSync } from "node:fs";
import { LUGARES, NODOS, ARISTAS } from "../src/data.js";

const X = (x) => +(x - 50).toFixed(2);
const Y = (y) => +(55 - y).toFixed(2);
const f = (n) => +n.toFixed(3);
const lineas = [
  "# Campus TEC San Carlos — generado desde src/data.js (calco de Eimy Salazar Rivas).",
  "# No editar a mano: node scripts/generar-campus-3d.mjs",
  'units("m")',
];

const grupos = { paredes: [], techos: [], ventanas: [], puertas: [], vias: [],
  aceras: [], cebra: [], parqueo: [], lineas: [], techosPasillo: [], muros: [] };
const caja = (g, sx, sy, sz, x, y, z, rotZ = 0) =>
  grupos[g].push(`box(${f(sx)},${f(sy)},${f(sz)})${rotZ ? ` | rot(0,0,${f(rotZ)})` : ""} | move(${f(x)},${f(y)},${f(z)})`);
const segmento = (g, [x1, y1], [x2, y2], ancho, z, alto = 0.08) => {
  const dx = X(x2) - X(x1), dy = Y(y2) - Y(y1);
  caja(g, Math.hypot(dx, dy) + ancho * 0.6, ancho, alto,
    (X(x1) + X(x2)) / 2, (Y(y1) + Y(y2)) / 2, z, Math.atan2(dy, dx) * 180 / Math.PI);
};

// Suelo y bosque
lineas.push(`suelo = box(112,132,0.2) | move(0,-4,-0.1) | mat("cesped", color=(0.62,0.78,0.55), roughness=1)`);
lineas.push(`bosque_suelo = cyl(24,0.12,segs=28) | move(${X(88)},${Y(38)},0.03) | mat("bosque", color=(0.42,0.64,0.42), roughness=1)`);

// Vías del diseño original y aceras/techados del grafo
const vias = [[[58,12],[58,64],[64,88],[70,94]], [[6,66],[98,66]], [[2,95],[100,95]],
  [[6,66],[10,52],[17,42]], [[74,66],[90,84]]];
for (const via of vias) for (let i = 1; i < via.length; i++) segmento("vias", via[i-1], via[i], 2.6, 0.05);
const postes = [];
for (const [a, b, tipo] of ARISTAS) {
  if (tipo === "techado") {
    segmento("techosPasillo", NODOS[a], NODOS[b], 1.7, 2.55, 0.14);
    segmento("aceras", NODOS[a], NODOS[b], 1.5, 0.07);
    const [x1,y1]=NODOS[a],[x2,y2]=NODOS[b], n=Math.max(1,Math.round(Math.hypot(x2-x1,y2-y1)/4));
    for (let i=0;i<=n;i++) postes.push([X(x1+(x2-x1)*i/n), Y(y1+(y2-y1)*i/n)]);
  } else if (tipo !== "carretera") segmento("aceras", NODOS[a], NODOS[b], 1.3, 0.06);
}
// Pasos de cebra en la vía central
for (const x of [46,52,58]) for (let i=0;i<4;i++) caja("cebra",0.55,2.4,0.1,X(x+i*0.9),Y(66),0.11);
// Parqueo principal con marcas
caja("parqueo",16,5,0.1,X(60),Y(92.5),0.06);
for (let i=0;i<9;i++) caja("lineas",0.14,4.4,0.12,X(53+i*1.75),Y(92.5),0.09);

// Edificios, casas y paredes desde cada lugar del calco
const TAM = { residencias:[4.2,3.6,2.3], academico:[5.4,4,3], administrativo:[5,3.8,2.8],
  servicios:[4.6,3.6,2.5], salud:[4.6,3.6,2.5], cultura:[5.6,4.2,3], produccion:[5.4,4,2.6],
  deporte:[6,4.4,2.8] };
for (const l of LUGARES) {
  if (l.piso === 2 || l.tipo === "exterior" || l.tipo === "naturaleza") continue;
  if (["residencias","bosque-ecotec","parqueo-principal","parqueo-bola","entrada-principal","plaza-tec","cancha-residencias","piscina"].includes(l.id)) continue;
  let [w,d,h] = TAM[l.tipo] ?? [4.6,3.6,2.5];
  if (l.prioridad === 1) { w *= 1.25; d *= 1.2; h *= 1.15; }
  const x=X(l.x), y=Y(l.y);
  caja("paredes",w,d,h,x,y,h/2);
  caja("techos",w+0.55,d+0.55,0.28,x,y,h+0.14);               // losa de techo
  caja("muros",w+0.2,0.16,0.5,x,y+d/2+0.1,h+0.35);            // parapeto
  caja("muros",w+0.2,0.16,0.5,x,y-d/2-0.1,h+0.35);
  const nv = Math.max(2, Math.round(w/1.4));
  for (let i=0;i<nv;i++) { const wx=x-w/2+(i+0.5)*w/nv;
    caja("ventanas",0.85,0.1,0.95,wx,y-d/2-0.04,h*0.58);
    caja("ventanas",0.85,0.1,0.95,wx,y+d/2+0.04,h*0.58); }
  caja("puertas",0.95,0.12,1.7,x,y-d/2-0.05,0.85);
}
// Losas especiales: piscina, plaza, cancha
lineas.push(`piscina = box(5.5,3.6,0.35) | move(${X(37)},${Y(69)},0.18) | mat("agua", color=(0.25,0.65,0.85), roughness=0.15)`);
lineas.push(`plaza = box(10,13,0.14) | move(${X(35)},${Y(57)},0.07) | mat("cancha", color=(0.55,0.8,0.58), roughness=1)`);
lineas.push(`cancha_res = box(7,5,0.14) | move(${X(43)},${Y(53)},0.07) | mat("cancha2", color=(0.6,0.82,0.6), roughness=1)`);
// Muro perimetral de residencias con portón al sur (acceso solo becados)
caja("muros",0.25,40,1.5,X(39.5),Y(44),0.75); caja("muros",0.25,40,1.5,X(58),Y(44),0.75);
caja("muros",18.5,0.25,1.5,X(48.75),Y(24),0.75);
caja("muros",7,0.25,1.5,X(43),Y(64),0.75); caja("muros",7,0.25,1.5,X(54.5),Y(64),0.75);
caja("puertas",4.5,0.18,1.7,X(48.75),Y(64),0.85); // portón
// Entrada principal: postes y viga
caja("paredes",0.5,0.5,3.4,X(67),Y(92),1.7); caja("paredes",0.5,0.5,3.4,X(73),Y(92),1.7);
caja("techos",7.4,0.7,0.5,X(70),Y(92),3.6);

const MAT = { paredes:'mat("paredes", color=(0.93,0.89,0.8), roughness=0.9)',
  techos:'mat("techos", color=(0.62,0.3,0.2), roughness=0.85)',
  ventanas:'mat("ventanas", color=(0.16,0.3,0.45), roughness=0.2, metallic=0.3)',
  puertas:'mat("puertas", color=(0.35,0.22,0.14), roughness=0.8)',
  vias:'mat("asfalto", color=(0.42,0.44,0.44), roughness=1)',
  aceras:'mat("aceras", color=(0.9,0.88,0.8), roughness=1)',
  cebra:'mat("cebra", color=(0.97,0.97,0.95), roughness=0.9)',
  parqueo:'mat("parqueo", color=(0.72,0.72,0.7), roughness=1)',
  lineas:'mat("marcas", color=(0.97,0.97,0.95), roughness=0.9)',
  techosPasillo:'mat("pasillo_techado", color=(0.55,0.32,0.18), roughness=0.85)',
  muros:'mat("muros", color=(0.85,0.8,0.72), roughness=0.95)' };
for (const [g, piezas] of Object.entries(grupos))
  if (piezas.length) lineas.push(`${g} = [${piezas.join(", ")}] | ${MAT[g]}`);

// Postes del pasillo techado y árboles como instancias de un prototipo
const inst = (proto, pts) => pts.map(([x,y])=>`(${f(x)},${f(y)},0)`).join(", ");
lineas.push(`poste = cyl(0.09,2.55,segs=8) | move(${f(postes[0][0])},${f(postes[0][1])},1.27) | mat("postes", color=(0.4,0.28,0.18), roughness=0.9)`);
lineas.push(`postes = inst(poste, at=[${postes.slice(1).map(([x,y])=>`(${f(x-postes[0][0])},${f(y-postes[0][1])},0)`).join(", ")}])`);

// Árboles: bosque ECOTEC denso + dispersos, deterministas (semilla fija)
let semilla = 42; const rnd = () => (semilla = (semilla * 1103515245 + 12345) % 2147483648) / 2147483648;
const arboles = [];
for (let i=0;i<150;i++){ const a=rnd()*Math.PI*2, r=Math.sqrt(rnd())*21;
  arboles.push([X(88)+Math.cos(a)*r, Y(38)+Math.sin(a)*r*1.15]); }
// Árboles dispersos fuera de edificios y de los senderos: a nivel de
// calle ningún tronco/copa debe tapar la ruta ni la cámara.
const distSegmento = (x, y, [x1, y1], [x2, y2]) => {
  const dx = x2-x1, dy = y2-y1, l2 = dx*dx + dy*dy || 1;
  const t = Math.max(0, Math.min(1, ((x-x1)*dx + (y-y1)*dy) / l2));
  return Math.hypot(x-(x1+t*dx), y-(y1+t*dy));
};
const senderos = ARISTAS.map(([a,b]) => [NODOS[a], NODOS[b]]);
for (let i=0;i<70;i++){ const x=6+rnd()*88, y=8+rnd()*86;
  if (LUGARES.some(l=>Math.hypot(l.x-x,l.y-y)<4.5)) continue;
  if (senderos.some(([a,b]) => distSegmento(x,y,a,b) < 2.4)) continue;
  arboles.push([X(x),Y(y)]); }
lineas.push(`tronco = cyl(0.14,1.5,segs=7) | move(${f(arboles[0][0])},${f(arboles[0][1])},0.75) | mat("troncos", color=(0.42,0.3,0.18), roughness=1)`);
lineas.push(`troncos = inst(tronco, at=[${arboles.slice(1).map(([x,y])=>`(${f(x-arboles[0][0])},${f(y-arboles[0][1])},0)`).join(", ")}])`);
lineas.push(`copa = sphere(1.2,segs=9,rings=6) | move(${f(arboles[0][0])},${f(arboles[0][1])},2.85) | mat("copas", color=(0.24,0.52,0.28), roughness=1)`);
lineas.push(`copas = inst(copa, at=[${arboles.slice(1).map(([x,y])=>`(${f(x-arboles[0][0])},${f(y-arboles[0][1])},0)`).join(", ")}])`);

mkdirSync(new URL("../modelos", import.meta.url), { recursive: true });
writeFileSync(new URL("../modelos/campus.sculta", import.meta.url), lineas.join("\n") + "\n");
console.log(`campus.sculta: ${lineas.length} líneas, ${arboles.length} árboles, ${postes.length} postes`);
