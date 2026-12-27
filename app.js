const desde = document.querySelector("#desde");
const hasta = document.querySelector("#hasta");
const resultado = document.querySelector("#resultado");
const mapa = document.querySelector("#mapa");

let lugares = [];
let rutasEjemplo = [];
let zoom = 100;

function nombre(id) {
  return lugares.find((lugar) => lugar.id === id)?.nombre ?? id;
}

function actualizar() {
  if (!desde.value || !hasta.value) return;
  if (desde.value === hasta.value) {
    resultado.textContent = "Elige un destino distinto al punto de partida.";
    return;
  }
  const esEjemplo = rutasEjemplo.some(
    (ruta) =>
      (ruta.desde === desde.value && ruta.hasta === hasta.value) ||
      (ruta.desde === hasta.value && ruta.hasta === desde.value),
  );
  resultado.textContent = esEjemplo
    ? `Ruta ${nombre(desde.value)} → ${nombre(hasta.value)}: en validación en campo. Pronto verás aquí el caminito dibujado, la distancia y el tiempo estimado.`
    : `Ruta ${nombre(desde.value)} → ${nombre(hasta.value)}: la red de caminos peatonales está en construcción.`;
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
  mapa.style.width = `${zoom}%`;
  mapa.style.maxWidth = "none";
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
