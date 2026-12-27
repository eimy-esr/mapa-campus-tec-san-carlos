const desde = document.querySelector("#desde");
const hasta = document.querySelector("#hasta");
const resultado = document.querySelector("#resultado");
const visor = document.querySelector("#visor");
const mapa = document.querySelector("#mapa");

let lugares = [];
let rutasEjemplo = [];

// Cámara del mapa: centro y ancho visible en coordenadas del campus.
let camara = { x: -2, y: 84, ancho: 241 };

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
  mapa.classList.toggle("lejos", camara.ancho > 194);
  mapa.setAttribute(
    "viewBox",
    `${camara.x - camara.ancho / 2} ${camara.y - alto / 2} ${camara.ancho} ${alto}`,
  );
}

function centrarEn(x, y, ancho = camara.ancho) {
  camara = { x, y, ancho: Math.min(430, Math.max(70, ancho)) };
  aplicarCamara();
}

function nombre(id) {
  return lugares.find((lugar) => lugar.id === id)?.nombre ?? id;
}

function dibujarMapa() {
  const arboles = [
    [142.16, -42.36, 32.78], [182.48, -61.09, 42.14], [222.8, -33.0, 37.46], [153.68, -0.24, 37.46],
    [205.52, 13.82, 42.14], [245.84, -0.24, 32.78], [130.64, 32.54, 23.42],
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
    <rect x="-238.0" y="-126.63" width="576.0" height="337.09" fill="#dff3e4"/>
    <path d="M-134.32 173.0 Q-65.2 107.46 -42.16 51.28 T3.92 -33.0" fill="none" stroke="#fff" stroke-width="19.58" stroke-linecap="round"/>
    <path d="M-134.32 173.0 Q-65.2 107.46 -42.16 51.28 T3.92 -33.0" fill="none" stroke="#c7d0ca" stroke-width="14.4" stroke-linecap="round"/>
    ${arboles}
    <text class="etiqueta grande" x="194.0" y="-14.28">Bosque ECOTEC</text>

    <rect x="-70.96" y="-0.24" width="40.32" height="42.14" rx=".8" fill="#a9ddb5" stroke="#fff" stroke-width=".3"/>
    <text class="etiqueta" x="-50.8" y="24.12">Plaza TEC</text>
    <rect x="-39.28" y="32.54" width="18.43" height="21.53" rx=".5" fill="#a5d8ff" stroke="#fff" stroke-width=".3"/>
    <text class="etiqueta" x="-30.06" y="62.51">Piscina</text>

    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="M176.72 149.6 L130.64 121.5 L90.32 98.1 L78.8 60.64 L73.04 -0.24 L67.28 -70.45" stroke="#fff" stroke-width="20.74"/>
      <path d="M176.72 149.6 L130.64 121.5 L90.32 98.1 L78.8 60.64 L73.04 -0.24 L67.28 -70.45" stroke="#c7d0ca" stroke-width="15.55"/>
      <path d="M-134.32 61.58 H257.36" stroke="#fff" stroke-width="20.74"/>
      <path d="M-134.32 61.58 H257.36" stroke="#c7d0ca" stroke-width="15.55"/>
      <path d="M-157.36 168.32 H280.4" stroke="#fff" stroke-width="20.74"/>
      <path d="M-157.36 168.32 H280.4" stroke="#c7d0ca" stroke-width="15.55"/>
      <path d="M44.24 60.64 V168.32 M24.08 -61.09 V55.96 M-36.4 116.82 H61.52 M9.68 132.73 H44.24" stroke="#fff" stroke-width="9.79"/>
      <path d="M44.24 60.64 V168.32 M24.08 -61.09 V55.96 M-36.4 116.82 H61.52 M9.68 132.73 H44.24" stroke="#e8dcc8" stroke-width="6.62"/>
    </g>

    <g fill="#e9ecef" stroke="#fff" stroke-width=".25">
      <rect x="61.52" y="147.26" width="86.4" height="16.85" rx=".6"/>
    </g>
    <text class="etiqueta" x="104.72" y="158.02">Parqueo</text>

    <g stroke="#fff" stroke-width=".22">
      <rect x="54.61" y="65.32" width="27.65" height="8.42" rx=".35" fill="#e7c6a5"/>
      <rect x="54.61" y="74.68" width="19.58" height="7.96" rx=".35" fill="#d0bfff"/>
      <rect x="8.53" y="64.38" width="12.67" height="13.1" rx=".35" fill="#ffe8a3"/>
      <rect x="22.35" y="80.3" width="13.82" height="29.97" rx=".35" fill="#f3d9fa"/>
      <rect x="-8.75" y="102.78" width="12.67" height="31.84" rx=".35" fill="#d3f9d8"/>
      <rect x="5.07" y="103.71" width="18.43" height="12.17" rx=".35" fill="#e6fcf5"/>
      <rect x="6.22" y="148.66" width="17.28" height="9.36" rx=".35" fill="#dbe4ff"/>
    </g>
    <g fill="#fff" opacity=".92">
      ${[0,1,2,3].map(i=>`<rect x="${45.6+i*1.5}" y="58.52" width=".42" height="6.08" rx=".12"/>`).join("")}
      ${[0,1,2,3].map(i=>`<rect x="${59.2+i*1.5}" y="58.52" width=".42" height="6.08" rx=".12"/>`).join("")}
      ${Array.from({length:9},(_,i)=>`<rect x="${55.2+i*3.1}" y="149.81" width=".18" height="5.36"/>`).join("")}
      ${Array.from({length:9},(_,i)=>`<rect x="${55.2+i*3.1}" y="157.8" width=".18" height="5.36"/>`).join("")}
    </g>
    <g fill="#74c69d">
      <circle cx="20.05" cy="70.94" r=".85"/><circle cx="96.08" cy="70.0" r=".8"/>
      <circle cx="-7.6" cy="126.18" r=".75"/><circle cx="124.88" cy="128.52" r=".8"/>
      <circle cx="-30.64" cy="79.36" r=".8"/><circle cx="142.16" cy="51.28" r=".75"/>
    </g>
    <circle cx="74.19" cy="103.71" r=".62" fill="#adb5bd" stroke="#fff" stroke-width=".25"/>
    <text class="etiqueta" x="74.19" y="97.63">Bola</text>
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
      Math.max(155, (Math.max(...xs) - Math.min(...xs)) * 1.35),
    );
  } else {
    resultado.textContent =
      `${nombre(desde.value)} → ${nombre(hasta.value)}: esta ruta aún no está digitalizada.`;
  }
}

async function iniciar() {
  const respuesta = await fetch("data/lugares.json");
  const datos = await respuesta.json();
  const X = (x) => 50 + (x - 50) * 5.76;
  const Y = (y) => 70 + (y - 70) * 4.68;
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
  camara.ancho = Math.min(430, Math.max(70, camara.ancho / factor));
  aplicarCamara();
}

document.querySelector("#acercar").addEventListener("click", () => zoom(1.3));
document.querySelector("#alejar").addEventListener("click", () => zoom(1 / 1.3));
document.querySelector("#centrar").addEventListener("click", () =>
  centrarEn(39, 90, 241),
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
