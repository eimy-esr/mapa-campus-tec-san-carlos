// Mapa plano fiel al diseño original de Eimy Salazar Rivas (marzo 2026).
// No es una imagen: es el calco vectorial elemento por elemento —huellas
// con entrantes, bosque en capas, vías con curvas, pasillo techado,
// aceras, cebra, parqueo con marcas— con los colores muestreados de la
// imagen original (fondo #8da66f, bosque #247d39/#358a46/#1d6b2f,
// carretera #737373, gimnasio #1800ae, comedor #884445, CTEC #003380).
// La huella de cada edificio es independiente de su etiqueta: en panorama
// se dibuja todo el campus y las etiquetas entran por prioridad/zoom.
// Los mismos datos (src/data.js) alimentan el modelo 3D de Sculta, así el
// plano y el recorrido comparten posiciones sin inventar nada.
import { motion } from "motion/react";

// [ancho, alto, forma, color, rotación] en unidades del lienzo (x 0-100).
const HUELLA = {
  genfores: [9, 5, "genfores", "#e8e8e6", -18],
  "residencias-personal": [13, 4.4, "personal", "#8b8f8c", 0],
  "contenedor-residencias": [3.4, 2, "rect", "#7a4a2b", 0],
  r9: [3.6, 3.4, "l", "#35b6dd", 0], r8: [4.6, 4, "h", "#2fb2dc", 0],
  r10: [3.4, 4.6, "rect", "#35b6dd", 0], r7: [3.4, 5, "u", "#2fb2dc", 0],
  r6: [4.2, 3.6, "h", "#35b6dd", 0], r5: [3.4, 4.6, "rect", "#2fb2dc", 0],
  r4: [4.6, 3.8, "h", "#35b6dd", 0], r3: [3.6, 5, "u", "#2fb2dc", 0],
  residencias: [0, 0, "ninguna", "#35b6dd", 0],
  "cancha-residencias": [4.4, 3.4, "cancha-azul", "#2f6fd0", 0],
  r2: [4.4, 5.4, "rect", "#35b6dd", 0], r1: [4.4, 5.8, "rect", "#2fb2dc", 0],
  "casa-esmeralda": [3, 3.4, "rect", "#1e4d2a", 0],
  "bosque-ecotec": [0, 0, "ninguna", "#247d39", 0],
  "planta-tratamiento": [11, 4, "rect", "#32590a", -24],
  porqueriza: [5.4, 3, "rect", "#b08a94", -24],
  lecheria: [7.5, 6.5, "l", "#375612", 0],
  "plaza-tec": [10.5, 13, "cancha", "#6b8f38", 0],
  "arte-cultura": [4.6, 4.2, "rect", "#f2c94c", 0],
  piscina: [3.6, 4.6, "piscina", "#35a7dd", 0],
  gimnasio: [7.6, 6.4, "rect", "#2438c9", 0],
  "labs-computacion": [5.6, 3.2, "rect", "#e07b39", 0],
  "idiomas-sociales": [9.5, 2.2, "rect", "#2e7d4f", 0],
  "zonas-verdes": [4.6, 1.8, "rect", "#7fae5a", 0],
  jacaranda: [3.6, 2.6, "rect", "#e8a2b4", 0],
  "psicologia-clinica": [3.6, 2.6, "rect", "#f6d365", 0],
  "colegio-cientifico": [3.6, 2.6, "rect", "#f2c94c", 0],
  transportes: [3.8, 2.6, "rect", "#3d7bd9", 0],
  mariposario: [3.2, 3.2, "circulo", "#9fd8ef", 0],
  protec: [4.2, 5.4, "rect", "#2e6b46", 0],
  biotec: [4.6, 5.8, "l", "#35a7dd", 0],
  teatro: [5.5, 4.5, "l", "#a34a4a", 0],
  "lab-suelos": [6.5, 5, "rect", "#9c4a4a", 0],
  mantenimiento: [7, 3.4, "rect", "#8e4444", 0],
  "maquinaria-agronomia": [8.5, 3.4, "rect", "#a34a4a", 0],
  "planta-mantanza": [5.5, 6.5, "l", "#32590a", 0],
  comedor: [6.2, 5.6, "rect", "#884445", 0],
  "anexo-comedor": [6.2, 3.4, "rect", "#7c3a3e", 0],
  "aulas-a16": [4.6, 2.2, "rect", "#7a4a2b", 0],
  "dibujo-tecnico": [3.4, 2.6, "rect", "#7b6fd0", 0],
  tesoreria: [3.2, 1.7, "rect", "#f6e3e3", 0],
  proveeduria: [3.2, 1.7, "rect", "#f2d7d7", 0],
  fundatec: [3.2, 1.7, "rect", "#e9d8f2", 0],
  "servicios-generales": [3.2, 1.7, "rect", "#f6e3e3", 0],
  enfermeria: [3.2, 1.7, "rect", "#ffffff", 0],
  "admision-registro": [3.4, 1.9, "rect", "#dceeff", 0],
  devesa: [3.2, 1.7, "rect", "#e3f2e3", 0],
  electronica: [4.8, 4.4, "u", "#7fd0e8", 0],
  "sala-lactancia": [3.4, 2.2, "rect", "#f2a7c3", 0],
  horticultura: [4.2, 2, "rect", "#c9a7eb", 0],
  "lab-fitopatologia": [4.2, 2, "rect", "#b794e0", 0],
  "lab-agroindustria": [4.2, 2, "rect", "#c9a7eb", 0],
  "labs-quimica": [5, 2.2, "rect", "#a7d8a7", 0],
  "labs-biologia": [5, 2.2, "rect", "#8fce8f", 0],
  "labs-fisica": [5, 2.4, "rect", "#6faf6f", 0],
  biblioteca: [6.4, 3.6, "l", "#262a57", 0],
  cubiculos: [4.4, 2.6, "rect", "#3d4479", 0],
  "sala-247": [3.4, 3, "rect", "#c0392b", 0],
  ctec: [11.5, 4.6, "trapecio", "#003380", 0],
  "parqueo-principal": [0, 0, "ninguna", "#9a9a94", 0],
  "parqueo-bola": [3.4, 2.4, "rect", "#b9b9b0", 0],
  casetilla: [2.4, 1.9, "rect", "#e8e8e0", 0],
  "entrada-principal": [0, 0, "ninguna", "#137547", 0],
  atm: [2, 1.6, "rect", "#3d7bd9", 0],
  ebais: [5, 2.4, "rect", "#8f8f8f", 0],
  farmacia: [5, 2.4, "rect", "#9a9a9a", 0],
};
const POR_TIPO = {
  academico: [4.6, 3.2, "rect", "#bcd7ff"], administrativo: [4.2, 3, "rect", "#ffd9e2"],
  cultura: [4.6, 3.4, "rect", "#fff0a6"], deporte: [5, 3.6, "rect", "#c3e8c8"],
  residencias: [4, 4, "rect", "#35b6dd"], servicios: [4.2, 3.2, "rect", "#e6e2d3"],
  salud: [4.2, 3, "rect", "#ffc9c9"], produccion: [5, 3.4, "rect", "#5a7d3c"],
  naturaleza: [4, 3, "circulo", "#7fb98a"], exterior: [5, 2.4, "rect", "#8f8f8f"],
};

// Huella con entrantes: rectángulo, H, L, U, T o trapecio, centrada en 0,0.
function formaPath(forma, w, h) {
  const x = w / 2, y = h / 2, t = Math.min(w, h) * 0.34;
  switch (forma) {
    case "h": return `M${-x} ${-y} H${-x + t} V${-t / 2} H${x - t} V${-y} H${x} V${y} H${x - t} V${t / 2} H${-x + t} V${y} H${-x} Z`;
    case "l": return `M${-x} ${-y} H${x} V${y - t} H${-x + t * 1.4} V${y} H${-x} Z`;
    case "u": return `M${-x} ${-y} H${-x + t} V${y - t} H${x - t} V${-y} H${x} V${y} H${-x} Z`;
    case "t": return `M${-x} ${-y} H${x} V${-y + t} H${t / 2} V${y} H${-t / 2} V${-y + t} H${-x} Z`;
    case "trapecio": return `M${-x + 0.8} ${-y} H${x - 0.8} L${x} ${y} H${-x} Z`;
    default: {
      const r = Math.min(0.35, w * 0.06);
      return `M${-x + r} ${-y} H${x - r} Q${x} ${-y} ${x} ${-y + r} V${y - r} Q${x} ${y} ${x - r} ${y} H${-x + r} Q${-x} ${y} ${-x} ${y - r} V${-y + r} Q${-x} ${-y} ${-x + r} ${-y} Z`;
    }
  }
}

// Copas del bosque y árboles dispersos: semilla fija, sin azar por render.
function copasBosque() {
  let s = 7; const rnd = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
  const copas = [];
  for (let i = 0; i < 130; i++) {
    const cx = 66 + rnd() * 36, cy = 4 + rnd() * 64;
    // Silueta orgánica del original: masa ancha al norte, cola al sureste.
    const dentro = cx > 64 + Math.max(0, cy - 46) * 0.55 && cx < 103 - Math.max(0, 14 - cy) * 0.5;
    if (!dentro) continue;
    copas.push({ cx, cy, r: 2.6 + rnd() * 3.4, tono: i % 4 });
  }
  return copas;
}
const COPAS = copasBosque();
const TONOS_BOSQUE = ["#1d6b2f", "#247d39", "#358a46", "#2e7d43"];
const ARBOLES = [
  [24, 40], [27, 47], [22, 66], [17, 72], [26, 76], [30, 84], [38, 90],
  [62, 58], [64, 62], [60, 44], [61, 26], [40, 20], [36, 30], [38, 58],
  [28, 58], [44, 63], [56, 62], [66, 78], [78, 80], [84, 74], [52, 96],
  [14, 84], [20, 90], [34, 94], [90, 92], [96, 84], [12, 30], [30, 24],
];

function Arbol({ x, y, r = 1.15 }) {
  return (
    <g aria-hidden="true">
      <circle cx={x + 0.22} cy={y + 0.3} r={r} fill="#1e3c23" fillOpacity={.25} />
      <circle cx={x} cy={y} r={r} fill="#2e7d43" />
      <circle cx={x - r * 0.35} cy={y - r * 0.3} r={r * 0.62} fill="#3f9a52" />
      <circle cx={x + r * 0.3} cy={y + r * 0.25} r={r * 0.5} fill="#247d39" />
    </g>
  );
}

function Cebra({ x, y, rot = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} fill="#f7f7f2" aria-hidden="true">
      {[-1.5, -0.5, 0.5, 1.5].map((dx) => (
        <rect key={dx} x={dx - 0.32} y="-1.15" width="0.64" height="2.3" rx="0.12" />
      ))}
    </g>
  );
}

export default function MapaPlano({ lugares, visibles, letra, detalle, piso, desde, hasta, ruta, lugarDesde, lugarHasta, onFicha }) {
  const idsVisibles = new Set(visibles.map((l) => l.id));
  const huellaDe = (l) => HUELLA[l.id] ?? [...(POR_TIPO[l.tipo] ?? POR_TIPO.servicios), 0];

  const edificio = (l, capa2 = false) => {
    const [w, h, forma, color, rot] = huellaDe(l);
    if (!w || forma === "ninguna") return null;
    const sel = l.id === desde || l.id === hasta;
    const d = formaPath(forma, w, h);
    return (
      <g key={`${capa2 ? "p2-" : ""}${l.id}`} className="edificio" tabIndex="0" role="button"
        aria-label={l.nombre} onClick={() => onFicha(l)}
        onKeyDown={(e) => e.key === "Enter" && onFicha(l)}>
        <title>{l.nombre}</title>
        <g transform={`translate(${l.x} ${l.y}) rotate(${rot})`}>
          <path d={d} transform="translate(.38 .48)" fill="#23371e" fillOpacity={.30} />
          {forma === "genfores" ? (
            <g fill={color} stroke="#5a5a5a" strokeOpacity={.45} strokeWidth=".16">
              <rect x="-4.6" y="-1.8" width="4.4" height="2" /><rect x="0.2" y="-2.4" width="4.6" height="2.1" />
              <rect x="-3.4" y="0.7" width="4" height="1.9" /><rect x="1.2" y="0.5" width="3.6" height="1.8" />
            </g>
          ) : forma === "personal" ? (
            <g fill={color} stroke="#464646" strokeOpacity={.5} strokeWidth=".16">
              {[-5.4, -2.7, 0, 2.7, 5.4].map((dx) => (
                <path key={dx} d={formaPath("u", 2.35, 2.5)} transform={`translate(${dx} 0)`} />
              ))}
            </g>
          ) : forma === "cancha" ? (
            <g>
              <rect x={-w / 2} y={-h / 2} width={w} height={h} rx=".5" fill={color} />
              {[-3.15, -1.05, 1.05, 3.15].map((dx) => (
                <rect key={dx} x={dx - 1.05} y={-h / 2} width="2.1" height={h} fill="#ffffff" fillOpacity={.13} />
              ))}
              <g fill="none" stroke="#f7f7f2" strokeWidth=".22">
                <rect x={-w / 2 + .5} y={-h / 2 + .5} width={w - 1} height={h - 1} />
                <path d={`M${-w / 2 + .5} 0 H${w / 2 - .5}`} />
                <circle r="1.7" />
                <rect x="-2.2" y={-h / 2 + .5} width="4.4" height="1.9" />
                <rect x="-2.2" y={h / 2 - 2.4} width="4.4" height="1.9" />
              </g>
            </g>
          ) : forma === "cancha-azul" ? (
            <g>
              <rect x={-w / 2} y={-h / 2} width={w} height={h} rx=".4" fill={color} />
              <g fill="none" stroke="#f7f7f2" strokeWidth=".18">
                <rect x={-w / 2 + .35} y={-h / 2 + .35} width={w - .7} height={h - .7} />
                <circle r=".85" /><path d={`M0 ${-h / 2 + .35} V${h / 2 - .35}`} />
              </g>
            </g>
          ) : forma === "piscina" ? (
            <g>
              <rect x={-w / 2 - .45} y={-h / 2 - .45} width={w + .9} height={h + .9} rx=".5" fill="#e8e2cf" />
              <rect x={-w / 2} y={-h / 2} width={w} height={h} rx=".45" fill={color} />
              {[-1.2, -0.4, 0.4, 1.2].map((dx) => (
                <path key={dx} d={`M${dx} ${-h / 2 + .3} V${h / 2 - .3}`} stroke="#ffffff" strokeOpacity={.75} strokeWidth=".16" />
              ))}
            </g>
          ) : forma === "circulo" ? (
            <g>
              <circle r={w / 2} fill={color} stroke="#ffffff" strokeOpacity={.8} strokeWidth=".2" />
              <circle r={w / 3.1} fill="none" stroke="#1e5a78" strokeOpacity={.45} strokeWidth=".18" />
            </g>
          ) : (
            <>
              <path d={d} fill={capa2 ? "rgba(255,255,255,.55)" : color}
                stroke={sel ? "#1d4ed8" : capa2 ? "#1d4ed8" : "rgba(255,255,255,.85)"}
                strokeWidth={sel ? ".5" : ".2"} strokeDasharray={capa2 ? ".55 .4" : undefined} />
              {/* Techo: losa interior y cumbrera, profundidad sutil */}
              <path d={d} transform="scale(.8)" fill="#ffffff" fillOpacity={.16}
                stroke="#000000" strokeOpacity={.14} strokeWidth=".14" />
              {detalle && w >= 3.4 && (
                <path d={`M${-w / 2 + .5} 0 H${w / 2 - .5}`} stroke="#000000" strokeOpacity={.18} strokeWidth=".16" />
              )}
            </>
          )}
        </g>
      </g>
    );
  };

  return (
    <>
      <defs>
        <pattern id="textura-cesped" width="3.2" height="3.2" patternUnits="userSpaceOnUse">
          <circle cx=".7" cy=".9" r=".16" fill="#ffffff" fillOpacity={.10} />
          <circle cx="2.3" cy="2.4" r=".13" fill="#285028" fillOpacity={.12} />
          <path d="M1.6 2.9 l.25 -.6 M2.8 .7 l.2 -.5" stroke="#326432" strokeOpacity={.16} strokeWidth=".12" />
        </pattern>
      </defs>

      {/* Suelo: el verde olivo del original, con parches y textura */}
      <rect x="-14" y="-10" width="128" height="128" fill="#8da66f" />
      <rect x="-14" y="-10" width="128" height="128" fill="url(#textura-cesped)" />
      <g fill="#ffffff" fillOpacity={.07} aria-hidden="true">
        <ellipse cx="22" cy="24" rx="17" ry="11" /><ellipse cx="30" cy="82" rx="15" ry="10" />
        <ellipse cx="76" cy="84" rx="14" ry="8" /><ellipse cx="48" cy="58" rx="12" ry="7" />
      </g>
      <g fill="#325a2d" fillOpacity={.10} aria-hidden="true">
        <ellipse cx="14" cy="54" rx="11" ry="8" /><ellipse cx="44" cy="14" rx="13" ry="7" />
        <ellipse cx="88" cy="76" rx="12" ry="7" />
      </g>

      {/* Bosque Ecotec: masa orgánica en capas, como la copa del original */}
      <g aria-hidden="true">
        <path d="M70 6 Q84 -2 94 8 Q104 18 100 32 Q105 46 97 58 Q99 70 88 72 Q76 74 70 64 Q62 54 65 40 Q60 24 66 14 Q67 8 70 6 Z"
          fill="#1d6b2f" />
        {COPAS.map((c, i) => (
          <circle key={i} cx={c.cx} cy={c.cy} r={c.r} fill={TONOS_BOSQUE[c.tono]} opacity=".92" />
        ))}
        {COPAS.filter((_, i) => i % 3 === 0).map((c, i) => (
          <circle key={`luz-${i}`} cx={c.cx - c.r * .3} cy={c.cy - c.r * .32} r={c.r * .45}
            fill="#4da65c" opacity=".55" />
        ))}
      </g>

      {/* Vías: acera clara bajo asfalto gris del original, con eje punteado */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {[
          "M57 13 Q58 30 58 48 Q58 62 61 72 Q65 83 69 91 Q70 94 70 96",
          "M27 68.5 H101", "M1 96 H101",
          "M27 68.5 Q21 64 20 56 Q19.5 48 23 45.5 Q26 48 27.5 56 Q29 63 30 66.5",
          "M20 56 Q11 57 9 64 Q7.5 72 14 74.5 Q21 76 26 71",
          "M82 68.5 L92 83", "M44 20 H58", "M58 34 H62",
        ].map((d, i) => (
          <g key={i}>
            <path d={d} stroke="#e9e4d2" strokeWidth="3.5" />
            <path d={d} stroke="#737373" strokeWidth="2.7" />
            <path d={d} stroke="#ffffff" strokeOpacity={.65} strokeWidth=".22" strokeDasharray="1.6 1.5" />
          </g>
        ))}
        {/* Aceras internas */}
        <path d="M34 68.5 V72 M44 68.5 V71 M52 68.5 V71 M62 68.5 H90 M46 88 H58 M58 86 V90 M40 72 H58"
          stroke="#f4f1e6" strokeWidth="1.05" />
        {/* Pasillo techado troncal y ramales, marrón del original */}
        <path d="M47 25 V66 M47 34 H55 M47 45 H43 M47 56 H50 M50 68.5 V88 M48 74 H55 M46 82 H54 M50 72 H44 M48 86 H58"
          stroke="#5d3a20" strokeWidth="1.5" />
        <path d="M47 25 V66 M47 34 H55 M47 45 H43 M47 56 H50 M50 68.5 V88 M48 74 H55 M46 82 H54 M50 72 H44 M48 86 H58"
          stroke="#7a4a2b" strokeWidth="1.15" />
        <path d="M47 25 V66 M50 68.5 V88" stroke="#ffdcb4" strokeOpacity={.5} strokeWidth=".3" strokeDasharray=".8 .9" />
      </g>
      <Cebra x={47} y={68.5} /><Cebra x={58} y={68.5} />
      <Cebra x={34} y={68.5} /><Cebra x={69.5} y={93.5} rot={24} />

      {/* Malla metálica de residencias con portón al sur */}
      <path d="M39.5 24 H57.5 V66 H51 M45 66 H39.5 Z" fill="none"
        stroke="#d9c84a" strokeWidth=".32" strokeDasharray=".9 .7" aria-hidden="true" />

      {/* Parqueo principal: asfalto, cajones y carros como el original */}
      <g aria-hidden="true">
        <rect x="51.5" y="90.3" width="16.5" height="5" rx=".5" fill="#8a8a84" />
        <g stroke="#f7f7f2" strokeWidth=".18">
          {Array.from({ length: 10 }, (_, i) => 52.3 + i * 1.65).map((x) => (
            <path key={x} d={`M${x} 90.6 V95 M${x} 92.8 H${x + 1.65}`} />
          ))}
        </g>
        {[[53.2, 91.4, "#c0392b"], [56.5, 91.4, "#3d7bd9"], [61.4, 91.4, "#e8e8e0"],
          [54.8, 94, "#f2c94c"], [59.8, 94, "#5a7d3c"], [64.7, 94, "#8e6bbf"]].map(([x, y, c], i) => (
          <rect key={i} x={x - .62} y={y - .42} width="1.24" height=".84" rx=".28" fill={c}
            stroke="#000000" strokeOpacity={.25} strokeWidth=".1" />
        ))}
      </g>

      {/* Comercios grises fuera del campus, cruzando la carretera sur */}
      <g fill="#8f8f8f" aria-hidden="true">
        {[40, 47, 52, 59, 67, 72, 77, 82].map((x, i) => (
          <rect key={x} x={x} y={98.6 + (i % 2) * 1.6} width="4.4" height="2" rx=".25" />
        ))}
      </g>

      {/* Huellas de todo el campus, siempre; etiquetas por prioridad */}
      {lugares.filter((l) => l.piso === 1).map((l) => edificio(l))}
      {piso === 2 && lugares.filter((l) => l.piso === 2).map((l) => edificio(l, true))}
      {ARBOLES.map(([x, y], i) => <Arbol key={i} x={x} y={y} r={i % 3 === 0 ? 1.45 : 1.1} />)}

      {ruta && (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <polyline points={ruta.puntos.map((p) => p.join(",")).join(" ")}
            stroke="#fff" strokeWidth="2.3" />
          <motion.polyline points={ruta.puntos.map((p) => p.join(",")).join(" ")}
            stroke="#1d4ed8" strokeWidth="1.45"
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
            transition={{ duration: .7, ease: [0.22, 1, 0.36, 1] }} />
          <circle cx={lugarDesde.x} cy={lugarDesde.y} r="1.7" fill="#fff" stroke="#137547" strokeWidth=".6" />
          <circle cx={lugarHasta.x} cy={lugarHasta.y} r="1.7" fill="#fff" stroke="#e11d48" strokeWidth=".6" />
        </g>
      )}

      {/* Etiquetas: dentro de la huella si cabe, encima si no; letra
          normal proporcional al zoom con halo para astigmatismo. */}
      <text className="etiqueta grande" x="84" y="40" fontSize={letra * 1.45}>Bosque</text>
      <text className="etiqueta grande" x="84" y={40 + letra * 1.7} fontSize={letra * 1.45}>ECOTEC</text>
      {visibles.filter((l) => l.id !== "bosque-ecotec").map((l) => {
        const [w, h] = huellaDe(l);
        const texto = l.corto ?? l.nombre;
        const dentro = ["gimnasio", "comedor", "ctec"].includes(l.id) ||
          (w >= texto.length * letra * .58 && h >= letra * 1.5);
        const dx = { enfermeria: 4.4, "admision-registro": 4.4, biblioteca: -3.4,
          "entrada-principal": 3.6, residencias: 0 }[l.id] ?? 0;
        const y = dentro ? l.y + letra * .34 : l.y - h / 2 - letra * .32;
        return (
          <g key={`et-${l.id}`} aria-hidden="true">
            <text className={`etiqueta${dentro && ["gimnasio", "comedor", "ctec", "biblioteca"].includes(l.id) ? " blanca" : ""}`}
              x={l.x + dx} y={y} fontSize={letra}>
              {texto}
            </text>
            {l.simbolos?.includes("enfermeria") && (
              <text className="simbolo" x={l.x + w / 2 + .6} y={l.y - h / 2} fontSize={letra * 1.25}>✚</text>
            )}
            {l.simbolos?.includes("atm") && (
              <text className="simbolo atm" x={l.x} y={l.y + letra * .34} fontSize={letra * .8}>ATM</text>
            )}
          </g>
        );
      })}

      {!desde && !hasta && (
        <g aria-hidden="true">
          <circle cx="70" cy="92" r="2.6" fill="none" stroke="#137547" strokeWidth=".55" />
          <circle cx="70" cy="92" r=".8" fill="#137547" />
        </g>
      )}
    </>
  );
}
