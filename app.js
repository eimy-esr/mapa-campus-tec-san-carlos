const desde = document.querySelector("#desde");
const hasta = document.querySelector("#hasta");
const modo = document.querySelector("#modo");
const resultado = document.querySelector("#resultado");
const visor = document.querySelector("#visor");
const mapa = document.querySelector("#mapa");

let lugares = [];
let rutasEjemplo = [];

// Cámara del mapa: centro y ancho visible en coordenadas del campus.
let camara = { x: 50, y: 55, ancho: 78 };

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
  mapa.classList.toggle("lejos", camara.ancho > 62);
  mapa.setAttribute(
    "viewBox",
    `${camara.x - camara.ancho / 2} ${camara.y - alto / 2} ${camara.ancho} ${alto}`,
  );
}

function centrarEn(x, y, ancho = camara.ancho) {
  camara = { x, y, ancho: Math.min(110, Math.max(22, ancho)) };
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
      const etiquetaX = { enfermeria: 4, tesoreria: 4, "admision-registro": 4, devesa: 4.5, "parqueo-bola": 5 }[lugar.id] ?? 0;
      const etiquetaY = .4;
      return `
        <g class="edificio${seleccionado}" data-id="${lugar.id}">
          <rect x="${x - e.w/2 + .8}" y="${y - e.h/2 + .9}" width="${e.w}" height="${e.h}" rx=".7" fill="#9fb3a8" opacity=".55"/>
          <rect class="techo" x="${x - e.w/2}" y="${y - e.h/2}" width="${e.w}" height="${e.h}" rx=".7" fill="${e.color}" stroke="#fff" stroke-width=".28"/>
          <text class="etiqueta" x="${x + etiquetaX}" y="${y + etiquetaY}">${e.corto}</text>
        </g>`;
    })
    .join("");

  mapa.innerHTML = `    <rect x="-20" y="-10" width="140" height="125" fill="#dff3e4"/>
    <g fill="#8fd0a8">
      <circle cx="78" cy="22" r="13"/><circle cx="88" cy="32" r="14"/>
      <circle cx="76" cy="42" r="12"/><circle cx="87" cy="50" r="11"/>
      <circle cx="72" cy="55" r="8"/>
    </g>
    <text class="etiqueta grande" x="80" y="40">Bosque ECOTEC</text>
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="M52 8 V58 Q52 72 58 82 L66 92" stroke="#fff" stroke-width="2.6"/>
      <path d="M52 8 V58 Q52 72 58 82 L66 92" stroke="#c7d0ca" stroke-width="1.8"/>
      <path d="M8 68 H52 M8 68 Q6 56 14 50 Q22 42 18 34" stroke="#fff" stroke-width="2.6"/>
      <path d="M8 68 H52 M8 68 Q6 56 14 50 Q22 42 18 34" stroke="#c7d0ca" stroke-width="1.8"/>
      <path d="M2 92 H98" stroke="#fff" stroke-width="2.6"/>
      <path d="M2 92 H98" stroke="#c7d0ca" stroke-width="1.8"/>
      <path d="M62 68 L86 84" stroke="#fff" stroke-width="2.2"/>
      <path d="M62 68 L86 84" stroke="#c7d0ca" stroke-width="1.5"/>
      <path d="M38 58 V86 M44 68 V88 M30 76 H52 M34 82 H48" stroke="#fff" stroke-width="1.5"/>
      <path d="M38 58 V86 M44 68 V88 M30 76 H52 M34 82 H48" stroke="#e8dcc8" stroke-width="1"/>
    </g>
    <rect x="24" y="52" width="7" height="11" rx=".6" fill="#a9ddb5" stroke="#fff" stroke-width=".25"/>
    <text class="etiqueta" x="27.5" y="58">Cancha</text>
    <rect x="54" y="86" width="16" height="4" rx=".4" fill="#e9ecef" stroke="#fff" stroke-width=".25"/>
    <text class="etiqueta" x="62" y="88.6">Parqueo</text>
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
      Math.max(42, (Math.max(...xs) - Math.min(...xs)) * 1.35),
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
      centrarEn((x0+x1)/2,(y0+y1)/2,Math.max(42,Math.abs(x1-x0)*1.35));
    }
  }
}

async function iniciar() {
  const respuesta = await fetch("data/lugares.json");
  const datos = await respuesta.json();
  const X = (x) => x;
  const Y = (y) => y;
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
  camara.ancho = Math.min(110, Math.max(22, camara.ancho / factor));
  aplicarCamara();
}

document.querySelector("#acercar").addEventListener("click", () => zoom(1.3));
document.querySelector("#alejar").addEventListener("click", () => zoom(1 / 1.3));
document.querySelector("#centrar").addEventListener("click", () =>
  centrarEn(50, 55, 78),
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
