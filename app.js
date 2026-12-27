const desde = document.querySelector("#desde");
const hasta = document.querySelector("#hasta");
const resultado = document.querySelector("#resultado");
const visor = document.querySelector("#visor");
const escenario = document.querySelector("#escenario");
const rutaSvg = document.querySelector("#ruta");
const marcadores = document.querySelector("#marcadores");

let lugares = [];
let rutasEjemplo = [];

// Vista inicial centrada en la zona central del campus.
let escala = 2.15;
let tx = 0;
let ty = 0;

function aplicarVista() {
  const ancho = escenario.offsetWidth;
  const alto = escenario.offsetHeight;
  escenario.style.transform =
    `translate(${tx - ancho / 2}px, ${ty - alto / 2}px) scale(${escala})`;
  escenario.style.setProperty("--inv", String(1 / escala));
}

function centrarEn(xPorcentaje, yPorcentaje, nuevaEscala = escala) {
  escala = Math.min(5, Math.max(0.85, nuevaEscala));
  const ancho = escenario.offsetWidth;
  const alto = escenario.offsetHeight;
  tx = ancho / 2 - (xPorcentaje / 100) * ancho * escala;
  ty = alto / 2 - (yPorcentaje / 100) * alto * escala;
  aplicarVista();
}

function nombre(id) {
  return lugares.find((lugar) => lugar.id === id)?.nombre ?? id;
}

function actualizarMarcadores() {
  marcadores.querySelectorAll(".marcador").forEach((boton) => {
    boton.classList.toggle(
      "seleccionado",
      boton.dataset.id === desde.value || boton.dataset.id === hasta.value,
    );
  });
}

function actualizar() {
  actualizarMarcadores();
  if (!desde.value || !hasta.value) return;
  if (desde.value === hasta.value) {
    rutaSvg.innerHTML = "";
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
    const coords = puntos.map(([x, y]) => `${x * 24},${y * 33.94}`).join(" ");
    const [x0, y0] = puntos[0];
    const [x1, y1] = puntos[puntos.length - 1];
    rutaSvg.innerHTML =
      `<polyline class="casing" points="${coords}"></polyline>` +
      `<polyline class="linea" points="${coords}"></polyline>` +
      `<circle class="inicio" cx="${x0 * 24}" cy="${y0 * 33.94}" r="42"></circle>` +
      `<circle class="fin" cx="${x1 * 24}" cy="${y1 * 33.94}" r="42"></circle>`;
    resultado.textContent =
      `${nombre(desde.value)} → ${nombre(hasta.value)}. ` +
      "Sigue la línea azul; es la ruta peatonal validada sobre tu mapa.";
    const xs = puntos.map(([x]) => x);
    const ys = puntos.map(([, y]) => y);
    centrarEn(
      (Math.min(...xs) + Math.max(...xs)) / 2,
      (Math.min(...ys) + Math.max(...ys)) / 2,
      Math.max(...ys) - Math.min(...ys) > 25 ? 1.55 : 2.15,
    );
  } else {
    rutaSvg.innerHTML = "";
    resultado.textContent =
      `${nombre(desde.value)} → ${nombre(hasta.value)}: esta ruta aún no está digitalizada. ` +
      "Prueba Enfermería → Culturales, Entrada principal → Biblioteca o Residencias → Comedor.";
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

  marcadores.innerHTML = lugares
    .filter((lugar) => lugar.coords)
    .map(
      (lugar) =>
        `<button type="button" class="marcador" data-id="${lugar.id}" ` +
        `style="left:${lugar.coords[0]}%;top:${lugar.coords[1]}%">${lugar.nombre}</button>`,
    )
    .join("");

  marcadores.querySelectorAll(".marcador").forEach((boton) => {
    boton.addEventListener("click", (evento) => {
      evento.stopPropagation();
      hasta.value = boton.dataset.id;
      actualizar();
    });
  });

  actualizar();
}

desde.addEventListener("change", actualizar);
hasta.addEventListener("change", actualizar);
document.querySelector("#intercambiar").addEventListener("click", () => {
  [desde.value, hasta.value] = [hasta.value, desde.value];
  actualizar();
});

function zoom(factor) {
  escala = Math.min(5, Math.max(0.85, escala * factor));
  aplicarVista();
}

document.querySelector("#acercar").addEventListener("click", () => zoom(1.3));
document.querySelector("#alejar").addEventListener("click", () => zoom(1 / 1.3));
document.querySelector("#centrar").addEventListener("click", () =>
  centrarEn(48, 74, 2.15),
);

// Arrastrar con un dedo o el mouse; pinza con dos dedos.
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
    tx += evento.clientX - anterior.x;
    ty += evento.clientY - anterior.y;
    aplicarVista();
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

window.addEventListener("resize", aplicarVista);
iniciar();
