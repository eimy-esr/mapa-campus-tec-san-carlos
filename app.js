const desde = document.querySelector("#desde");
const hasta = document.querySelector("#hasta");
const resultado = document.querySelector("#resultado");
const visor = document.querySelector("#visor");
const mapa = document.querySelector("#mapa");

let lugares = [];
let rutasEjemplo = [];

// Cámara del mapa: centro y ancho visible en coordenadas del campus.
let camara = { x: 41, y: 73, ancho: 42 };

const edificios = {
  enfermeria: { w: 4.6, h: 2.2, color: "#ffd6dd", corto: "Enfermería" },
  biblioteca: { w: 6.5, h: 3.2, color: "#d7e3ff", corto: "Biblioteca" },
  comedor: { w: 5.8, h: 5.2, color: "#ffe1c7", corto: "Comedor" },
  "admision-registro": { w: 4.6, h: 2.2, color: "#ffeef2", corto: "Admisión" },
  tesoreria: { w: 4.6, h: 2.2, color: "#fff3bf", corto: "Tesorería" },
  computacion: { w: 6, h: 2.8, color: "#d3f4ff", corto: "Computación" },
  electronica: { w: 6, h: 3, color: "#d8f7ee", corto: "Electrónica" },
  "idiomas-sociales": { w: 7, h: 2.6, color: "#e4f7d0", corto: "Idiomas" },
  "arte-cultura": { w: 5.4, h: 3.4, color: "#fff0a6", corto: "Culturales" },
  gimnasio: { w: 6.4, h: 5, color: "#dbe4ff", corto: "Gimnasio" },
  residencias: { w: 8, h: 6, color: "#c9f2ff", corto: "Residencias" },
  "entrada-principal": { w: 4.4, h: 2.4, color: "#e9ecef", corto: "Entrada" },
  "sala-247": { w: 3.6, h: 2.4, color: "#ffd6dd", corto: "Sala 24/7" },
  devesa: { w: 5.4, h: 2.4, color: "#d3f9d8", corto: "DEVESA" },
  jacaranda: { w: 5.4, h: 2.6, color: "#f3d9fa", corto: "Jacaranda" },
  ctec: { w: 8.5, h: 4.2, color: "#cfe4ff", corto: "CTEC" },
  "parqueo-bola": { w: 4.8, h: 2.4, color: "#e9ecef", corto: "Parqueo Bola" },
};

function aplicarCamara() {
  const proporcion = visor.clientHeight / Math.max(1, visor.clientWidth);
  const alto = camara.ancho * proporcion;
  mapa.setAttribute(
    "viewBox",
    `${camara.x - camara.ancho / 2} ${camara.y - alto / 2} ${camara.ancho} ${alto}`,
  );
}

function centrarEn(x, y, ancho = camara.ancho) {
  camara = { x, y, ancho: Math.min(72, Math.max(18, ancho)) };
  aplicarCamara();
}

function nombre(id) {
  return lugares.find((lugar) => lugar.id === id)?.nombre ?? id;
}

function dibujarMapa() {
  const arboles = [
    [66, 46, 7], [73, 42, 9], [80, 48, 8], [68, 55, 8],
    [77, 58, 9], [84, 55, 7], [64, 62, 5],
  ]
    .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#8fd0a8"/>`)
    .join("");

  const bloques = lugares
    .filter((lugar) => lugar.coords && edificios[lugar.id])
    .map((lugar) => {
      const [x, y] = lugar.coords;
      const e = edificios[lugar.id];
      const seleccionado =
        lugar.id === desde.value || lugar.id === hasta.value ? " seleccionado" : "";
      return `
        <g class="edificio${seleccionado}" data-id="${lugar.id}">
          <rect x="${x - e.w / 2 + .55}" y="${y - e.h / 2 + .65}" width="${e.w}" height="${e.h}" rx=".7" fill="#9fb3a8" opacity=".55"/>
          <rect class="techo" x="${x - e.w / 2}" y="${y - e.h / 2}" width="${e.w}" height="${e.h}" rx=".7" fill="${e.color}" stroke="#fff" stroke-width=".28"/>
          <text class="etiqueta" x="${x}" y="${y + e.h / 2 + 1.9}">${e.corto}</text>
        </g>`;
    })
    .join("");

  mapa.innerHTML = `
    <rect x="0" y="28" width="100" height="72" fill="#dff3e4"/>
    <path d="M18 92 Q30 78 34 66 T42 48" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M18 92 Q30 78 34 66 T42 48" fill="none" stroke="#c7d0ca" stroke-width="2.5" stroke-linecap="round"/>
    ${arboles}
    <text class="etiqueta grande" x="75" y="52">Bosque ECOTEC</text>

    <rect x="29" y="55" width="7" height="9" rx=".8" fill="#a9ddb5" stroke="#fff" stroke-width=".3"/>
    <text class="etiqueta" x="32.5" y="60.2">Plaza TEC</text>
    <rect x="34.5" y="62" width="3.2" height="4.6" rx=".5" fill="#a5d8ff" stroke="#fff" stroke-width=".3"/>
    <text class="etiqueta" x="36.1" y="68.4">Piscina</text>

    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="M72 87 L64 81 L57 76 L55 68 L54 55 L53 40" stroke="#fff" stroke-width="3.6"/>
      <path d="M72 87 L64 81 L57 76 L55 68 L54 55 L53 40" stroke="#c7d0ca" stroke-width="2.7"/>
      <path d="M18 68.2 H86" stroke="#fff" stroke-width="3.6"/>
      <path d="M18 68.2 H86" stroke="#c7d0ca" stroke-width="2.7"/>
      <path d="M14 91 H90" stroke="#fff" stroke-width="3.6"/>
      <path d="M14 91 H90" stroke="#c7d0ca" stroke-width="2.7"/>
      <path d="M49 68 V91 M45.5 42 V67 M35 80 H52 M43 83.4 H49" stroke="#fff" stroke-width="1.7"/>
      <path d="M49 68 V91 M45.5 42 V67 M35 80 H52 M43 83.4 H49" stroke="#e8dcc8" stroke-width="1.15"/>
    </g>

    <g fill="#e9ecef" stroke="#fff" stroke-width=".25">
      <rect x="52" y="86.5" width="15" height="3.6" rx=".6"/>
    </g>
    <text class="etiqueta" x="59.5" y="88.8">Parqueo</text>

    ${bloques}
    <g id="capaRuta"></g>`;

  mapa.querySelectorAll(".edificio").forEach((edificio) => {
    edificio.addEventListener("click", () => {
      hasta.value = edificio.dataset.id;
      actualizar();
    });
  });
}

function actualizar() {
  dibujarMapa();
  if (!desde.value || !hasta.value) return;
  if (desde.value === hasta.value) {
    resultado.textContent = "Elige un destino distinto al punto de partida.";
    return;
  }

  const ruta = rutasEjemplo.find(
    (r) =>
      (r.desde === desde.value && r.hasta === hasta.value) ||
      (r.desde === hasta.value && r.hasta === desde.value),
  );

  if (ruta?.puntos?.length) {
    const puntos =
      ruta.desde === desde.value ? ruta.puntos : [...ruta.puntos].reverse();
    const coords = puntos.map(([x, y]) => `${x},${y}`).join(" ");
    const [x0, y0] = puntos[0];
    const [x1, y1] = puntos[puntos.length - 1];
    mapa.querySelector("#capaRuta").innerHTML = `
      <polyline points="${coords}" fill="none" stroke="#fff" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/>
      <polyline points="${coords}" fill="none" stroke="#2563eb" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="${x0}" cy="${y0}" r="1.15" fill="#fff" stroke="#137547" stroke-width=".55"/>
      <circle cx="${x1}" cy="${y1}" r="1.15" fill="#fff" stroke="#e11d48" stroke-width=".55"/>`;
    resultado.textContent =
      `${nombre(desde.value)} → ${nombre(hasta.value)}. Sigue la línea azul.`;
    const xs = puntos.map(([x]) => x);
    const ys = puntos.map(([, y]) => y);
    centrarEn(
      (Math.min(...xs) + Math.max(...xs)) / 2,
      (Math.min(...ys) + Math.max(...ys)) / 2,
      Math.max(34, (Math.max(...xs) - Math.min(...xs)) * 1.7),
    );
  } else {
    resultado.textContent =
      `${nombre(desde.value)} → ${nombre(hasta.value)}: esta ruta aún no está digitalizada.`;
  }
}

async function iniciar() {
  const respuesta = await fetch("data/lugares.json");
  const datos = await respuesta.json();
  lugares = datos.lugares;
  rutasEjemplo = datos.rutasEjemplo;

  for (const select of [desde, hasta]) {
    select.innerHTML = lugares
      .map((lugar) => `<option value="${lugar.id}">${lugar.nombre}</option>`)
      .join("");
  }
  desde.value = "enfermeria";
  hasta.value = "arte-cultura";
  aplicarCamara();
  actualizar();
}

desde.addEventListener("change", actualizar);
hasta.addEventListener("change", actualizar);
document.querySelector("#intercambiar").addEventListener("click", () => {
  [desde.value, hasta.value] = [hasta.value, desde.value];
  actualizar();
});

function zoom(factor) {
  camara.ancho = Math.min(72, Math.max(18, camara.ancho / factor));
  aplicarCamara();
}

document.querySelector("#acercar").addEventListener("click", () => zoom(1.3));
document.querySelector("#alejar").addEventListener("click", () => zoom(1 / 1.3));
document.querySelector("#centrar").addEventListener("click", () =>
  centrarEn(48, 74, 42),
);

const punteros = new Map();
let distanciaPinza = 0;

visor.addEventListener("pointerdown", (evento) => {
  visor.setPointerCapture(evento.pointerId);
  punteros.set(evento.pointerId, { x: evento.clientX, y: evento.clientY });
});

visor.addEventListener("pointermove", (evento) => {
  const anterior = punteros.get(evento.pointerId);
  if (!anterior) return;
  punteros.set(evento.pointerId, { x: evento.clientX, y: evento.clientY });

  if (punteros.size === 1) {
    const unidadesPorPixel = camara.ancho / visor.clientWidth;
    camara.x -= (evento.clientX - anterior.x) * unidadesPorPixel;
    camara.y -= (evento.clientY - anterior.y) * unidadesPorPixel;
    aplicarCamara();
  } else if (punteros.size === 2) {
    const [a, b] = [...punteros.values()];
    const distancia = Math.hypot(a.x - b.x, a.y - b.y);
    if (distanciaPinza) zoom(distancia / distanciaPinza);
    distanciaPinza = distancia;
  }
});

function soltar(evento) {
  punteros.delete(evento.pointerId);
  if (punteros.size < 2) distanciaPinza = 0;
}

visor.addEventListener("pointerup", soltar);
visor.addEventListener("pointercancel", soltar);
visor.addEventListener(
  "wheel",
  (evento) => {
    evento.preventDefault();
    zoom(evento.deltaY < 0 ? 1.12 : 1 / 1.12);
  },
  { passive: false },
);

window.addEventListener("resize", aplicarCamara);
iniciar();
