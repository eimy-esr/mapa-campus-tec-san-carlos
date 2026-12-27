const desde = document.querySelector("#desde");
const hasta = document.querySelector("#hasta");
const resultado = document.querySelector("#resultado");
const escenario = document.querySelector("#escenario");
const rutaSvg = document.querySelector("#ruta");

let lugares = [];
let rutasEjemplo = [];
let zoom = 100;

function nombre(id) {
  return lugares.find((lugar) => lugar.id === id)?.nombre ?? id;
}

function actualizar() {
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
      `<polyline points="${coords}"></polyline>` +
      `<circle cx="${x0 * 24}" cy="${y0 * 33.94}" r="46"></circle>` +
      `<circle cx="${x1 * 24}" cy="${y1 * 33.94}" r="46"></circle>`;
    resultado.textContent = `Ruta provisional ${nombre(desde.value)} → ${nombre(hasta.value)}: sigue el caminito rojo punteado. La validaremos en campo antes de darla por definitiva.`;
  } else {
    rutaSvg.innerHTML = "";
    resultado.textContent = `Ruta ${nombre(desde.value)} → ${nombre(hasta.value)}: todavía no está digitalizada. Por ahora prueba Enfermería → Culturales, Entrada principal → Biblioteca o Residencias → Comedor.`;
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
  actualizar();
}

desde.addEventListener("change", actualizar);
hasta.addEventListener("change", actualizar);
document.querySelector("#intercambiar").addEventListener("click", () => {
  [desde.value, hasta.value] = [hasta.value, desde.value];
  actualizar();
});

function aplicarZoom() {
  escenario.style.width = `${zoom}%`;
}

document.querySelector("#acercar").addEventListener("click", () => {
  zoom = Math.min(300, zoom + 50);
  aplicarZoom();
});
document.querySelector("#alejar").addEventListener("click", () => {
  zoom = Math.max(100, zoom - 50);
  aplicarZoom();
});

iniciar();
