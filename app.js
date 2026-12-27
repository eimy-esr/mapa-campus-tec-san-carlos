const desde = document.querySelector("#desde");
const hasta = document.querySelector("#hasta");
const resultado = document.querySelector("#resultado");
const visor = document.querySelector("#visor");
const mapa = document.querySelector("#mapa");

let lugares = [];
let rutasEjemplo = [];

// Cámara del mapa: centro y ancho visible en coordenadas del campus.
let camara = { x: 32, y: 75, ancho: 84 };

const edificios = {
  enfermeria: { w: 3.4, h: 1.9, color: "#ffd6dd", corto: "Enfermería" },
  biblioteca: { w: 5.6, h: 2.8, color: "#d7e3ff", corto: "Biblioteca" },
  comedor: { w: 4.4, h: 5.4, color: "#ffe1c7", corto: "Comedor" },
  "admision-registro": { w: 3.4, h: 1.9, color: "#ffeef2", corto: "Admisión" },
  tesoreria: { w: 3.4, h: 1.9, color: "#fff3bf", corto: "Tesorería" },
  computacion: { w: 6, h: 2.8, color: "#d3f4ff", corto: "Computación" },
  electronica: { w: 5.2, h: 2.8, color: "#d8f7ee", corto: "Electrónica" },
  "idiomas-sociales": { w: 7, h: 2.6, color: "#e4f7d0", corto: "Idiomas" },
  "arte-cultura": { w: 5.4, h: 3.4, color: "#fff0a6", corto: "Culturales" },
  gimnasio: { w: 5.4, h: 4.6, color: "#dbe4ff", corto: "Gimnasio" },
  residencias: { w: 8, h: 6, color: "#c9f2ff", corto: "Residencias" },
  "entrada-principal": { w: 4.4, h: 2.4, color: "#e9ecef", corto: "Entrada" },
  "sala-247": { w: 3.6, h: 2.4, color: "#ffd6dd", corto: "Sala 24/7" },
  devesa: { w: 4.6, h: 2, color: "#d3f9d8", corto: "DEVESA" },
  jacaranda: { w: 5.4, h: 2.6, color: "#f3d9fa", corto: "Jacaranda" },
  ctec: { w: 7.6, h: 3.6, color: "#cfe4ff", corto: "CTEC" },
  "parqueo-bola": { w: 3.8, h: 1.9, color: "#e9ecef", corto: "Parqueo Bola" },
};

function aplicarCamara() {
  const alto = camara.ancho * 1.28;
  mapa.setAttribute("preserveAspectRatio", "xMidYMid slice");
  mapa.classList.toggle("lejos", camara.ancho > 68);
  mapa.setAttribute(
    "viewBox",
    `${camara.x - camara.ancho / 2} ${camara.y - alto / 2} ${camara.ancho} ${alto}`,
  );
}

function centrarEn(x, y, ancho = camara.ancho) {
  camara = { x, y, ancho: Math.min(150, Math.max(30, ancho)) };
  aplicarCamara();
}

function nombre(id) {
  return lugares.find((lugar) => lugar.id === id)?.nombre ?? id;
}

function dibujarMapa() {
  const arboles = [
    [82.0, 29.2, 11.9], [96.0, 22.4, 15.3], [110.0, 32.6, 13.6], [86.0, 44.5, 13.6],
    [104.0, 49.6, 15.3], [118.0, 44.5, 11.9], [78.0, 56.4, 8.5],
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
      const etiquetaX = { enfermeria: 7, tesoreria: 7, "admision-registro": 7, devesa: 7.5, "parqueo-bola": 7.5, biblioteca: 0, "sala-247": -1 }[lugar.id] ?? 0;
      return `
        <g class="edificio${seleccionado}" data-id="${lugar.id}">
          <rect x="${x - e.w*1.35/2 + .8}" y="${y - e.h*1.35/2 + .9}" width="${e.w*1.35}" height="${e.h*1.35}" rx=".7" fill="#9fb3a8" opacity=".55"/>
          <rect class="techo" x="${x - e.w*1.35/2}" y="${y - e.h*1.35/2}" width="${e.w*1.35}" height="${e.h*1.35}" rx=".7" fill="${e.color}" stroke="#fff" stroke-width=".28"/>
          <text class="etiqueta" x="${x + etiquetaX}" y="${y + .55}">${e.corto}</text>
        </g>`;
    })
    .join("");

  mapa.innerHTML = `
    <rect x="-50.0" y="-1.4" width="200.0" height="122.4" fill="#dff3e4"/>
    <path d="M-14.0 107.4 Q10.0 83.6 18.0 63.2 T34.0 32.6" fill="none" stroke="#fff" stroke-width="6.8" stroke-linecap="round"/>
    <path d="M-14.0 107.4 Q10.0 83.6 18.0 63.2 T34.0 32.6" fill="none" stroke="#c7d0ca" stroke-width="5.0" stroke-linecap="round"/>
    ${arboles}
    <text class="etiqueta grande" x="100.0" y="39.4">Bosque ECOTEC</text>

    <rect x="8.0" y="44.5" width="14.0" height="15.3" rx=".8" fill="#a9ddb5" stroke="#fff" stroke-width=".3"/>
    <text class="etiqueta" x="15.0" y="53.34">Plaza TEC</text>
    <rect x="19.0" y="56.4" width="6.4" height="7.82" rx=".5" fill="#a5d8ff" stroke="#fff" stroke-width=".3"/>
    <text class="etiqueta" x="22.2" y="67.28">Piscina</text>

    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="M94.0 98.9 L78.0 88.7 L64.0 80.2 L60.0 66.6 L58.0 44.5 L56.0 19.0" stroke="#fff" stroke-width="7.2"/>
      <path d="M94.0 98.9 L78.0 88.7 L64.0 80.2 L60.0 66.6 L58.0 44.5 L56.0 19.0" stroke="#c7d0ca" stroke-width="5.4"/>
      <path d="M-14.0 66.94 H122.0" stroke="#fff" stroke-width="7.2"/>
      <path d="M-14.0 66.94 H122.0" stroke="#c7d0ca" stroke-width="5.4"/>
      <path d="M-22.0 105.7 H130.0" stroke="#fff" stroke-width="7.2"/>
      <path d="M-22.0 105.7 H130.0" stroke="#c7d0ca" stroke-width="5.4"/>
      <path d="M48.0 66.6 V105.7 M41.0 22.4 V64.9 M20.0 87.0 H54.0 M36.0 92.78 H48.0" stroke="#fff" stroke-width="3.4"/>
      <path d="M48.0 66.6 V105.7 M41.0 22.4 V64.9 M20.0 87.0 H54.0 M36.0 92.78 H48.0" stroke="#e8dcc8" stroke-width="2.3"/>
    </g>

    <g fill="#e9ecef" stroke="#fff" stroke-width=".25">
      <rect x="54.0" y="98.05" width="30.0" height="6.12" rx=".6"/>
    </g>
    <text class="etiqueta" x="69.0" y="101.96">Parqueo</text>

    <g stroke="#fff" stroke-width=".22">
      <rect x="51.6" y="68.3" width="9.6" height="3.06" rx=".35" fill="#e7c6a5"/>
      <rect x="51.6" y="71.7" width="6.8" height="2.89" rx=".35" fill="#d0bfff"/>
      <rect x="35.6" y="67.96" width="4.4" height="4.76" rx=".35" fill="#ffe8a3"/>
      <rect x="40.4" y="73.74" width="4.8" height="10.88" rx=".35" fill="#f3d9fa"/>
      <rect x="29.6" y="81.9" width="4.4" height="11.56" rx=".35" fill="#d3f9d8"/>
      <rect x="34.4" y="82.24" width="6.4" height="4.42" rx=".35" fill="#e6fcf5"/>
      <rect x="34.8" y="98.56" width="6.0" height="3.4" rx=".35" fill="#dbe4ff"/>
    </g>
    <g fill="#fff" opacity=".92">
      ${[0,1,2,3].map(i=>`<rect x="${45.6+i*1.5}" y="65.83" width=".42" height="2.21" rx=".12"/>`).join("")}
      ${[0,1,2,3].map(i=>`<rect x="${59.2+i*1.5}" y="65.83" width=".42" height="2.21" rx=".12"/>`).join("")}
      ${Array.from({length:9},(_,i)=>`<rect x="${55.2+i*3.1}" y="98.98" width=".18" height="1.95"/>`).join("")}
      ${Array.from({length:9},(_,i)=>`<rect x="${55.2+i*3.1}" y="101.88" width=".18" height="1.95"/>`).join("")}
    </g>
    <g fill="#74c69d">
      <circle cx="39.6" cy="70.34" r=".85"/><circle cx="66.0" cy="70.0" r=".8"/>
      <circle cx="30.0" cy="90.4" r=".75"/><circle cx="76.0" cy="91.25" r=".8"/>
      <circle cx="22.0" cy="73.4" r=".8"/><circle cx="82.0" cy="63.2" r=".75"/>
    </g>
    <circle cx="58.4" cy="82.24" r=".62" fill="#adb5bd" stroke="#fff" stroke-width=".25"/>
    <text class="etiqueta" x="58.4" y="80.03">Bola</text>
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
      <polyline points="${coords}" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
      <polyline points="${coords}" fill="none" stroke="#2563eb" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="${x0}" cy="${y0}" r="1.9" fill="#fff" stroke="#137547" stroke-width=".55"/>
      <circle cx="${x1}" cy="${y1}" r="1.9" fill="#fff" stroke="#e11d48" stroke-width=".55"/>`;
    resultado.textContent =
      `${nombre(desde.value)} → ${nombre(hasta.value)}. Sigue la línea azul.`;
    const xs = puntos.map(([x]) => x);
    const ys = puntos.map(([, y]) => y);
    centrarEn(
      (Math.min(...xs) + Math.max(...xs)) / 2,
      (Math.min(...ys) + Math.max(...ys)) / 2,
      Math.max(54, (Math.max(...xs) - Math.min(...xs)) * 1.35),
    );
  } else {
    resultado.textContent =
      `${nombre(desde.value)} → ${nombre(hasta.value)}: esta ruta aún no está digitalizada.`;
  }
}

async function iniciar() {
  const respuesta = await fetch("data/lugares.json");
  const datos = await respuesta.json();
  const X = (x) => 50 + (x - 50) * 2;
  const Y = (y) => 70 + (y - 70) * 1.7;
  lugares = datos.lugares.map((lugar) =>
    lugar.coords ? { ...lugar, coords: [X(lugar.coords[0]), Y(lugar.coords[1])] } : lugar,
  );
  rutasEjemplo = datos.rutasEjemplo.map((ruta) => ({
    ...ruta,
    puntos: ruta.puntos.map(([x, y]) => [X(x), Y(y)]),
  }));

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
  camara.ancho = Math.min(150, Math.max(30, camara.ancho / factor));
  aplicarCamara();
}

document.querySelector("#acercar").addEventListener("click", () => zoom(1.3));
document.querySelector("#alejar").addEventListener("click", () => zoom(1 / 1.3));
document.querySelector("#centrar").addEventListener("click", () =>
  centrarEn(46, 77, 84),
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
