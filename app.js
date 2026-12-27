const desde = document.querySelector("#desde");
const hasta = document.querySelector("#hasta");
const modo = document.querySelector("#modo");
const resultado = document.querySelector("#resultado");
const visor = document.querySelector("#visor");
const mapa = document.querySelector("#mapa");

let lugares = [];
let rutasEjemplo = [];

// Cámara del mapa: centro y ancho visible en coordenadas del campus.
let camara = { x: 21, y: 78, ancho: 134 };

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
  mapa.classList.toggle("lejos", camara.ancho > 108);
  mapa.setAttribute(
    "viewBox",
    `${camara.x - camara.ancho / 2} ${camara.y - alto / 2} ${camara.ancho} ${alto}`,
  );
}

function centrarEn(x, y, ancho = camara.ancho) {
  camara = { x, y, ancho: Math.min(240, Math.max(45, ancho)) };
  aplicarCamara();
}

function nombre(id) {
  return lugares.find((lugar) => lugar.id === id)?.nombre ?? id;
}

function dibujarMapa() {
  const arboles = [
    [101.2, 7.58, 18.21], [123.6, -2.83, 23.41], [146.0, 12.78, 20.81], [107.6, 30.98, 20.81],
    [136.4, 38.79, 23.41], [158.8, 30.98, 18.21], [94.8, 49.19, 13.01],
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
      const etiquetaX = { enfermeria: -10, tesoreria: 11, "admision-registro": -10, devesa: 11, "parqueo-bola": 13, biblioteca: 0, "sala-247": -4, comedor: -9 }[lugar.id] ?? 0;
      const etiquetaY = { tesoreria: -2, devesa: 3, "parqueo-bola": 5, biblioteca: -3, "sala-247": 4 }[lugar.id] ?? .55;
      return `
        <g class="edificio${seleccionado}" data-id="${lugar.id}">
          <rect x="${x - e.w*1.35/2 + .8}" y="${y - e.h*1.35/2 + .9}" width="${e.w*1.35}" height="${e.h*1.35}" rx=".7" fill="#9fb3a8" opacity=".55"/>
          <rect class="techo" x="${x - e.w*1.35/2}" y="${y - e.h*1.35/2}" width="${e.w*1.35}" height="${e.h*1.35}" rx=".7" fill="${e.color}" stroke="#fff" stroke-width=".28"/>
          <text class="etiqueta" x="${x + etiquetaX}" y="${y + etiquetaY}">${e.corto}</text>
        </g>`;
    })
    .join("");

  mapa.innerHTML = `
    <rect x="-110.0" y="-39.24" width="320.0" height="187.27" fill="#dff3e4"/>
    <path d="M-52.4 127.22 Q-14.0 90.81 -1.2 59.6 T24.4 12.78" fill="none" stroke="#fff" stroke-width="10.88" stroke-linecap="round"/>
    <path d="M-52.4 127.22 Q-14.0 90.81 -1.2 59.6 T24.4 12.78" fill="none" stroke="#c7d0ca" stroke-width="8.0" stroke-linecap="round"/>
    ${arboles}
    <text class="etiqueta grande" x="130.0" y="23.18">Bosque ECOTEC</text>

    <rect x="-17.2" y="30.98" width="22.4" height="23.41" rx=".8" fill="#a9ddb5" stroke="#fff" stroke-width=".3"/>
    <text class="etiqueta" x="-6.0" y="44.51">Plaza TEC</text>
    <rect x="0.4" y="49.19" width="10.24" height="11.96" rx=".5" fill="#a5d8ff" stroke="#fff" stroke-width=".3"/>
    <text class="etiqueta" x="5.52" y="65.84">Piscina</text>

    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="M120.4 114.22 L94.8 98.61 L72.4 85.61 L66.0 64.8 L62.8 30.98 L59.6 -8.03" stroke="#fff" stroke-width="11.52"/>
      <path d="M120.4 114.22 L94.8 98.61 L72.4 85.61 L66.0 64.8 L62.8 30.98 L59.6 -8.03" stroke="#c7d0ca" stroke-width="8.64"/>
      <path d="M-52.4 65.32 H165.2" stroke="#fff" stroke-width="11.52"/>
      <path d="M-52.4 65.32 H165.2" stroke="#c7d0ca" stroke-width="8.64"/>
      <path d="M-65.2 124.62 H178.0" stroke="#fff" stroke-width="11.52"/>
      <path d="M-65.2 124.62 H178.0" stroke="#c7d0ca" stroke-width="8.64"/>
      <path d="M46.8 64.8 V124.62 M35.6 -2.83 V62.2 M2.0 96.01 H56.4 M27.6 104.85 H46.8" stroke="#fff" stroke-width="5.44"/>
      <path d="M46.8 64.8 V124.62 M35.6 -2.83 V62.2 M2.0 96.01 H56.4 M27.6 104.85 H46.8" stroke="#e8dcc8" stroke-width="3.68"/>
    </g>

    <g fill="#e9ecef" stroke="#fff" stroke-width=".25">
      <rect x="56.4" y="112.92" width="48.0" height="9.36" rx=".6"/>
    </g>
    <text class="etiqueta" x="80.4" y="118.9">Parqueo</text>

    <g stroke="#fff" stroke-width=".22">
      <rect x="52.56" y="67.4" width="15.36" height="4.68" rx=".35" fill="#e7c6a5"/>
      <rect x="52.56" y="72.6" width="10.88" height="4.42" rx=".35" fill="#d0bfff"/>
      <rect x="26.96" y="66.88" width="7.04" height="7.28" rx=".35" fill="#ffe8a3"/>
      <rect x="34.64" y="75.72" width="7.68" height="16.65" rx=".35" fill="#f3d9fa"/>
      <rect x="17.36" y="88.21" width="7.04" height="17.69" rx=".35" fill="#d3f9d8"/>
      <rect x="25.04" y="88.73" width="10.24" height="6.76" rx=".35" fill="#e6fcf5"/>
      <rect x="25.68" y="113.7" width="9.6" height="5.2" rx=".35" fill="#dbe4ff"/>
    </g>
    <g fill="#fff" opacity=".92">
      ${[0,1,2,3].map(i=>`<rect x="${45.6+i*1.5}" y="63.62" width=".42" height="3.38" rx=".12"/>`).join("")}
      ${[0,1,2,3].map(i=>`<rect x="${59.2+i*1.5}" y="63.62" width=".42" height="3.38" rx=".12"/>`).join("")}
      ${Array.from({length:9},(_,i)=>`<rect x="${55.2+i*3.1}" y="114.34" width=".18" height="2.98"/>`).join("")}
      ${Array.from({length:9},(_,i)=>`<rect x="${55.2+i*3.1}" y="118.78" width=".18" height="2.98"/>`).join("")}
    </g>
    <g fill="#74c69d">
      <circle cx="33.36" cy="70.52" r=".85"/><circle cx="75.6" cy="70.0" r=".8"/>
      <circle cx="18.0" cy="101.21" r=".75"/><circle cx="91.6" cy="102.51" r=".8"/>
      <circle cx="5.2" cy="75.2" r=".8"/><circle cx="101.2" cy="59.6" r=".75"/>
    </g>
    <circle cx="63.44" cy="88.73" r=".62" fill="#adb5bd" stroke="#fff" stroke-width=".25"/>
    
    ${bloques}
    <g fill="none" stroke="#fff" stroke-width=".45" opacity=".85">
      <path d="M40 68 H49 M40 75 H49 M44 68 V82"/>
      <path d="M29 103 H42 M29 110 H42 M35 103 V110"/>
      <path d="M65 104 H86 M65 114 H86 M75 104 V114"/>
      <path d="M8 51 H22 M8 63 H22 M15 51 V63"/>
      <path d="M19 79 H33 M19 87 H33"/>
    </g>
    <g fill="#1b4332" stroke="#fff" stroke-width=".4">
      <circle cx="49" cy="75" r="1.1"/><circle cx="53" cy="89" r="1.1"/>
      <circle cx="42" cy="107" r="1.1"/><circle cx="65" cy="109" r="1.1"/>
      <circle cx="22" cy="57" r="1.1"/>
    </g>
    <g stroke="#fff" stroke-width=".5">
      <rect x="-78" y="18" width="18" height="10" rx="1.2" fill="#ffe3e3"/>
      <rect x="-78" y="33" width="18" height="10" rx="1.2" fill="#ffe3e3"/>
      <rect x="-52" y="18" width="14" height="25" rx="1.2" fill="#fff3bf"/>
      <rect x="-30" y="92" width="20" height="13" rx="1.2" fill="#d3f9d8"/>
      <rect x="112" y="70" width="24" height="16" rx="1.2" fill="#e5dbff"/>
      <rect x="96" y="118" width="34" height="12" rx="1.2" fill="#ffe8cc"/>
      <rect x="-18" y="122" width="30" height="14" rx="1.2" fill="#d0ebff"/>
    </g>
    <g fill="#74c69d">
      <circle cx="-88" cy="52" r="4"/><circle cx="-70" cy="58" r="3.4"/>
      <circle cx="128" cy="46" r="4"/><circle cx="142" cy="96" r="3.6"/>
      <circle cx="-38" cy="72" r="3.4"/><circle cx="104" cy="140" r="3.8"/>
    </g>
    <g fill="#fff" opacity=".92">
      ${[0,1,2,3,4].map(i=>`<rect x="${-6+i*3}" y="64" width="1.5" height="5" rx=".4"/>`).join("")}
      ${[0,1,2,3,4].map(i=>`<rect x="${88+i*3}" y="64" width="1.5" height="5" rx=".4"/>`).join("")}
      ${[0,1,2,3].map(i=>`<rect x="${30+i*3}" y="96" width="1.5" height="5" rx=".4"/>`).join("")}
    </g>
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
    let distancia = 0;
    for (let i=1;i<puntos.length;i++) distancia += Math.hypot(puntos[i][0]-puntos[i-1][0], puntos[i][1]-puntos[i-1][1]);
    const metros = Math.round(distancia * 4);
    const minutos = Math.max(1, Math.round(metros / 75));
    const destino = lugares.find((l) => l.id === hasta.value);
    resultado.innerHTML = `<strong>${nombre(desde.value)} → ${nombre(hasta.value)}</strong><br>≈ ${metros} m · ${minutos} min caminando. Sigue la línea azul. Modo: ${modo.options[modo.selectedIndex].text}.<br><span>${destino?.descripcion ?? ""}</span>`;
    const xs = puntos.map(([x]) => x);
    const ys = puntos.map(([, y]) => y);
    centrarEn(
      (Math.min(...xs) + Math.max(...xs)) / 2,
      (Math.min(...ys) + Math.max(...ys)) / 2,
      Math.max(86, (Math.max(...xs) - Math.min(...xs)) * 1.35),
    );
  } else {
    const origen = lugares.find((l) => l.id === desde.value);
    const destino = lugares.find((l) => l.id === hasta.value);
    if (origen?.coords && destino?.coords) {
      const [x0, y0] = origen.coords;
      const [x1, y1] = destino.coords;
      const puntos = [[x0,y0],[x0,65],[x1,65],[x1,y1]];
      const coords = puntos.map(([x,y])=>`${x},${y}`).join(" ");
      mapa.querySelector("#capaRuta").innerHTML = `
        <polyline points="${coords}" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
        <polyline points="${coords}" fill="none" stroke="#2563eb" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="${x0}" cy="${y0}" r="1.9" fill="#fff" stroke="#137547" stroke-width=".55"/>
        <circle cx="${x1}" cy="${y1}" r="1.9" fill="#fff" stroke="#e11d48" stroke-width=".55"/>`;
      let distancia = 0;
      for (let i=1;i<puntos.length;i++) distancia += Math.hypot(puntos[i][0]-puntos[i-1][0], puntos[i][1]-puntos[i-1][1]);
      const metros = Math.round(distancia * 4);
      const minutos = Math.max(1, Math.round(metros / 75));
      resultado.innerHTML = `<strong>${origen.nombre} → ${destino.nombre}</strong><br>≈ ${metros} m · ${minutos} min caminando. Sigue la línea azul. Modo: ${modo.options[modo.selectedIndex].text}.<br><span>${destino.descripcion}</span>`;
      centrarEn((x0+x1)/2,(y0+y1)/2,Math.max(86,Math.abs(x1-x0)*1.35));
    }
  }
}

async function iniciar() {
  const respuesta = await fetch("data/lugares.json");
  const datos = await respuesta.json();
  const X = (x) => 50 + (x - 50) * 3.2;
  const Y = (y) => 70 + (y - 70) * 2.6;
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
  modo.addEventListener("change", actualizar);
hasta.addEventListener("change", actualizar);
document.querySelector("#intercambiar").addEventListener("click", () => {
  [desde.value, hasta.value] = [hasta.value, desde.value];
  actualizar();
});

function zoom(factor) {
  camara.ancho = Math.min(240, Math.max(45, camara.ancho / factor));
  aplicarCamara();
}

document.querySelector("#acercar").addEventListener("click", () => zoom(1.3));
document.querySelector("#alejar").addEventListener("click", () => zoom(1 / 1.3));
document.querySelector("#centrar").addEventListener("click", () =>
  centrarEn(44, 81, 134),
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
