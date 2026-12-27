// Datos del mapa: inventario de ~70 lugares leídos del diseño original de
// Eimy Salazar Rivas (marzo 2026). Coordenadas en el lienzo del calco
// (x: 0-100, y: 0-141, misma proporción que la imagen original).
// estado: "confirmado" | "por-confirmar" (lectura probable, falta campo).
// prioridad: 1 = siempre visible, 2 = zoom medio, 3 = zoom cercano.

const P = (id, nombre, x, y, tipo, extra = {}) => ({
  id, nombre, x, y, tipo, piso: 1, prioridad: 2, estado: "confirmado",
  descripcion: `${nombre} del Campus TEC San Carlos.`, alias: [], ...extra,
});

export const LUGARES = [
  // Norte — residencias y servicios
  P("genfores", "GENFORES", 57, 9, "servicios", { prioridad: 2 }),
  P("residencias-personal", "Residencias Personal Institucional", 50, 18, "residencias", { corto: "Res. Personal" }),
  P("contenedor-residencias", "Contenedor de Residencias", 43, 27, "residencias", { corto: "Contenedor" }),
  P("r9", "Residencia R9", 43, 30, "residencias", { corto: "R9", prioridad: 3 }),
  P("r8", "Residencia R8", 50, 32, "residencias", { corto: "R8", prioridad: 3 }),
  P("r10", "Residencia R10", 55, 35, "residencias", { corto: "R10", prioridad: 3 }),
  P("r7", "Residencia R7", 43, 36, "residencias", { corto: "R7", prioridad: 3 }),
  P("r6", "Residencia R6", 50, 39, "residencias", { corto: "R6", prioridad: 3 }),
  P("r5", "Residencia R5", 43, 42, "residencias", { corto: "R5", prioridad: 3 }),
  P("r4", "Residencia R4", 50, 45, "residencias", { corto: "R4", prioridad: 3 }),
  P("r3", "Residencia R3", 43, 48, "residencias", { corto: "R3", prioridad: 3 }),
  P("residencias", "Residencias estudiantiles", 47, 40, "residencias", { prioridad: 1, corto: "Residencias", alias: ["resis", "residencias"] }),
  P("cancha-residencias", "Cancha de residencias", 43, 53, "deporte", { corto: "Cancha", prioridad: 3 }),
  P("r2", "Residencia R2", 50, 57, "residencias", { corto: "R2", prioridad: 3 }),
  P("r1", "Residencia R1", 50, 63, "residencias", { corto: "R1", prioridad: 3 }),
  P("casa-esmeralda", "Casa Esmeralda", 62, 34, "servicios"),
  P("bosque-ecotec", "Bosque Ecotec", 82, 42, "naturaleza", { prioridad: 1, corto: "Bosque ECOTEC" }),
  // Oeste — producción y deporte
  P("planta-tratamiento", "Planta de Tratamiento", 17, 42, "produccion", { corto: "Planta Tratamiento" }),
  P("porqueriza", "Porqueriza", 12, 47, "produccion"),
  P("lecheria", "Lechería", 10, 63, "produccion"),
  P("plaza-tec", "Plaza TEC", 35, 57, "deporte", { prioridad: 2 }),
  // Centro — deporte, cultura y servicios este
  P("arte-cultura", "Unidad de Arte y Cultura (Culturales)", 33, 68, "cultura", { prioridad: 1, corto: "Culturales", alias: ["culturales", "arte", "cultura"] }),
  P("piscina", "Piscina", 37, 69, "deporte"),
  P("gimnasio", "Gimnasio", 44, 67, "deporte", { prioridad: 1 }),
  P("labs-computacion", "Labs de Computación", 52, 66, "academico", { corto: "Labs Computación" }),
  P("idiomas-sociales", "Escuela de Idiomas y Ciencias Sociales", 36, 72, "academico", { corto: "Idiomas y Sociales", alias: ["idiomas", "sociales"] }),
  P("zonas-verdes", "Persona de Zonas Verdes", 63, 64, "servicios", { corto: "Zonas Verdes", estado: "por-confirmar", prioridad: 3 }),
  P("jacaranda", "Jacaranda", 67, 64, "servicios", { estado: "por-confirmar", prioridad: 3 }),
  P("psicologia-clinica", "Oficina Psicología Clínica", 71, 64, "servicios", { corto: "Psicología Clínica", prioridad: 3 }),
  P("colegio-cientifico", "Colegio Científico", 75, 64, "academico", { prioridad: 3 }),
  P("transportes", "Unidad de Transportes", 79, 64, "servicios", { corto: "Transportes", prioridad: 3 }),
  P("mariposario", "Mariposario", 85, 62, "naturaleza", { prioridad: 3 }),
  P("protec", "PROTEC / ELAB", 90, 65, "academico", { estado: "por-confirmar", prioridad: 3 }),
  P("biotec", "BIOTEC", 95, 66, "academico", { prioridad: 3 }),
  P("teatro", "Teatro", 66, 71, "cultura", { estado: "por-confirmar", prioridad: 3 }),
  P("lab-suelos", "Lab. de Suelos Agronómicos", 72, 71, "academico", { corto: "Lab. Suelos", estado: "por-confirmar", prioridad: 3 }),
  P("mantenimiento", "Mantenimiento", 67, 76, "servicios", { prioridad: 3 }),
  P("maquinaria-agronomia", "Maquinaria Agronomía", 73, 76, "produccion", { corto: "Maquinaria", prioridad: 3 }),
  P("planta-mantanza", "Planta de Mantanza", 92, 81, "produccion", { estado: "por-confirmar" }),
  // Sur — núcleo académico, primera planta
  P("comedor", "Comedor", 50, 74, "servicios", { prioridad: 1, alias: ["soda", "comedor"] }),
  P("anexo-comedor", "Anexo del Comedor", 50, 77, "servicios", { corto: "Anexo", prioridad: 3 }),
  P("aulas-a16", "Aulas A16–A19", 54, 72, "academico", { corto: "A16–A19", estado: "por-confirmar", prioridad: 3 }),
  P("dibujo-tecnico", "Dibujo Técnico", 54, 74, "academico", { estado: "por-confirmar", prioridad: 3 }),
  P("tesoreria", "Tesorería", 55, 76, "administrativo", { prioridad: 3, alias: ["pagos"] }),
  P("proveeduria", "Proveeduría", 55, 77.5, "administrativo", { prioridad: 3 }),
  P("fundatec", "FUNDATEC", 55, 79, "administrativo", { estado: "por-confirmar", prioridad: 3 }),
  P("servicios-generales", "Servicios Generales", 55, 80.5, "administrativo", { corto: "Serv. Generales", prioridad: 3 }),
  P("enfermeria", "Enfermería", 55, 82, "salud", { prioridad: 1, alias: ["salud", "enfermeria"], simbolos: ["enfermeria"] }),
  P("admision-registro", "Admisión y Registro", 55, 83.5, "administrativo", { prioridad: 1, corto: "Admisión", alias: ["admision", "registro"] }),
  P("devesa", "DEVESA", 55, 85, "administrativo", { estado: "por-confirmar", prioridad: 3 }),
  P("electronica", "Escuela de Electrónica", 42, 75, "academico", { corto: "Electrónica", simbolos: ["gradas", "elevador"] }),
  P("sala-lactancia", "Sala de Lactancia", 41, 72, "servicios", { prioridad: 3 }),
  P("horticultura", "Horticultura", 45, 77, "academico", { prioridad: 3 }),
  P("lab-fitopatologia", "Lab. de Fitopatología", 45, 78.5, "academico", { corto: "Fitopatología", estado: "por-confirmar", prioridad: 3 }),
  P("lab-agroindustria", "Lab. de Agroindustria", 45, 80, "academico", { corto: "Agroindustria", estado: "por-confirmar", prioridad: 3 }),
  P("labs-quimica", "Laboratorios de Química", 43, 81, "academico", { corto: "Labs Química", prioridad: 3 }),
  P("labs-biologia", "Laboratorios de Biología", 43, 82.5, "academico", { corto: "Labs Biología", estado: "por-confirmar", prioridad: 3 }),
  P("labs-fisica", "Laboratorios de Física", 43, 84, "academico", { corto: "Labs Física", prioridad: 3 }),
  P("biblioteca", "Biblioteca", 45, 87, "academico", { prioridad: 1, alias: ["biblio"] }),
  P("cubiculos", "Cubículos Grupales", 48, 86, "academico", { corto: "Cubículos", prioridad: 3 }),
  P("sala-247", "Sala 24/7", 43, 89, "academico", { alias: ["24/7", "sala de estudio"], prioridad: 3 }),
  P("ctec", "CTEC", 58, 88, "academico", { prioridad: 1 }),
  P("parqueo-principal", "Parqueo principal", 60, 93, "servicios", { corto: "Parqueo" }),
  P("parqueo-bola", "El Parqueo de la Bola", 64, 90, "servicios", { corto: "Parqueo Bola", alias: ["bola"] }),
  P("casetilla", "Casetilla de Seguridad", 68, 90, "servicios", { corto: "Casetilla", prioridad: 3 }),
  P("entrada-principal", "Entrada principal", 70, 92, "servicios", { prioridad: 1, corto: "Entrada", alias: ["entrada", "casetilla", "seguridad"] }),
  P("atm", "Cajero automático (ATM)", 66, 92, "servicios", { corto: "ATM", simbolos: ["atm"], prioridad: 3 }),
  // Segunda planta
  P("computacion", "Escuela de Computación", 42, 73, "academico", { piso: 2, corto: "Computación", alias: ["compu"], simbolos: ["gradas", "elevador"] }),
  P("produccion-industrial", "Escuela de Producción Industrial", 40, 76, "academico", { piso: 2, corto: "Prod. Industrial", prioridad: 3 }),
  P("ciencias-naturales", "Escuela de Ciencias Naturales y Exactas", 42, 79, "academico", { piso: 2, corto: "Ciencias Nat. y Exactas", prioridad: 3 }),
  P("administracion", "Escuela de Administración de Empresas", 50, 80, "academico", { piso: 2, corto: "Administración", alias: ["ade"], prioridad: 3 }),
  P("agronomia", "Escuela de Agronomía", 50, 83, "academico", { piso: 2, corto: "Agronomía", alias: ["agro"], prioridad: 3 }),
  P("direccion-sede", "Dirección de Sede", 52, 78, "administrativo", { piso: 2, estado: "por-confirmar", prioridad: 3 }),
  P("feitec", "FEITEC", 44, 74, "servicios", { piso: 2, estado: "por-confirmar", alias: ["federacion"], prioridad: 3 }),
  P("lab-ingles", "Lab. de Inglés", 40, 74, "academico", { piso: 2, prioridad: 3 }),
  P("salud-ocupacional", "Salud Ocupacional", 52, 81, "salud", { piso: 2, prioridad: 3 }),
  // Sur exterior
  P("ebais", "Ebais Santa Clara", 58, 97, "exterior", { estado: "por-confirmar", prioridad: 3 }),
  P("farmacia", "Farmacia (fuera del campus)", 46, 97, "exterior", { corto: "Farmacia", estado: "por-confirmar", prioridad: 3 }),
];

export const ESENCIALES = ["entrada-principal", "admision-registro", "enfermeria", "comedor", "biblioteca", "residencias", "ctec", "casetilla", "arte-cultura", "gimnasio"];

// Grafo peatonal: nodos en cruces de pasillo techado / acera / carretera
// del diseño original. Aristas con tipo para los modos de ruta.
export const NODOS = {
  "n-genfores": [56, 13], "n-res-personal": [50, 21], "n-res-norte": [47, 28],
  "n-res-centro": [47, 40], "n-res-sur": [47, 52], "n-r1": [50, 64],
  "n-via-central": [52, 66], "n-gimnasio": [44, 66], "n-culturales": [34, 67],
  "n-oeste": [20, 55], "n-lecheria": [12, 62], "n-plaza": [35, 60],
  "n-este": [72, 66], "n-biotec": [90, 66], "n-complejo-este": [70, 73],
  "n-comedor": [50, 72], "n-nucleo": [48, 78], "n-admin": [54, 81],
  "n-biblioteca": [46, 86], "n-ctec": [58, 86], "n-entrada": [68, 91],
  "n-parqueo": [60, 91], "n-mantanza": [86, 76], "n-casa-esmeralda": [60, 34],
  "n-planta": [17, 45],
};

// [desde, hasta, tipo] tipo: techado | acera | carretera | gradas
export const ARISTAS = [
  ["n-genfores", "n-res-personal", "carretera"], ["n-res-personal", "n-res-norte", "acera"],
  ["n-res-norte", "n-res-centro", "techado"], ["n-res-centro", "n-res-sur", "techado"],
  ["n-res-sur", "n-r1", "techado"], ["n-r1", "n-via-central", "acera"],
  ["n-res-centro", "n-casa-esmeralda", "acera"], ["n-casa-esmeralda", "n-via-central", "carretera"],
  ["n-via-central", "n-gimnasio", "acera"], ["n-gimnasio", "n-culturales", "acera"],
  ["n-culturales", "n-plaza", "acera"], ["n-plaza", "n-oeste", "carretera"],
  ["n-oeste", "n-lecheria", "carretera"], ["n-oeste", "n-planta", "carretera"],
  ["n-via-central", "n-este", "acera"], ["n-este", "n-biotec", "acera"],
  ["n-este", "n-complejo-este", "acera"], ["n-complejo-este", "n-mantanza", "carretera"],
  ["n-via-central", "n-comedor", "techado"], ["n-comedor", "n-nucleo", "techado"],
  ["n-nucleo", "n-admin", "techado"], ["n-nucleo", "n-biblioteca", "techado"],
  ["n-biblioteca", "n-ctec", "acera"], ["n-admin", "n-ctec", "acera"],
  ["n-ctec", "n-parqueo", "acera"], ["n-parqueo", "n-entrada", "acera"],
  ["n-comedor", "n-admin", "gradas"], ["n-gimnasio", "n-comedor", "acera"],
  ["n-culturales", "n-nucleo", "acera"],
];

const NODO_DE = {
  genfores: "n-genfores", "residencias-personal": "n-res-personal",
  "contenedor-residencias": "n-res-norte", r9: "n-res-norte", r8: "n-res-norte",
  r10: "n-res-centro", r7: "n-res-centro", r6: "n-res-centro", r5: "n-res-centro",
  r4: "n-res-sur", r3: "n-res-sur", residencias: "n-res-centro",
  "cancha-residencias": "n-res-sur", r2: "n-r1", r1: "n-r1",
  "casa-esmeralda": "n-casa-esmeralda", "bosque-ecotec": "n-casa-esmeralda",
  "planta-tratamiento": "n-planta", porqueriza: "n-planta", lecheria: "n-lecheria",
  "plaza-tec": "n-plaza", "arte-cultura": "n-culturales", piscina: "n-culturales",
  gimnasio: "n-gimnasio", "labs-computacion": "n-via-central",
  "idiomas-sociales": "n-culturales", "zonas-verdes": "n-este", jacaranda: "n-este",
  "psicologia-clinica": "n-este", "colegio-cientifico": "n-este", transportes: "n-este",
  mariposario: "n-biotec", protec: "n-biotec", biotec: "n-biotec",
  teatro: "n-complejo-este", "lab-suelos": "n-complejo-este", mantenimiento: "n-complejo-este",
  "maquinaria-agronomia": "n-complejo-este", "planta-mantanza": "n-mantanza",
  comedor: "n-comedor", "anexo-comedor": "n-comedor", "aulas-a16": "n-comedor",
  "dibujo-tecnico": "n-comedor", tesoreria: "n-admin", proveeduria: "n-admin",
  fundatec: "n-admin", "servicios-generales": "n-admin", enfermeria: "n-admin",
  "admision-registro": "n-admin", devesa: "n-admin", electronica: "n-nucleo",
  "sala-lactancia": "n-nucleo", horticultura: "n-nucleo", "lab-fitopatologia": "n-nucleo",
  "lab-agroindustria": "n-nucleo", "labs-quimica": "n-nucleo", "labs-biologia": "n-nucleo",
  "labs-fisica": "n-biblioteca", biblioteca: "n-biblioteca", cubiculos: "n-biblioteca",
  "sala-247": "n-biblioteca", ctec: "n-ctec", "parqueo-principal": "n-parqueo",
  "parqueo-bola": "n-parqueo", casetilla: "n-entrada", "entrada-principal": "n-entrada",
  atm: "n-entrada", computacion: "n-nucleo", "produccion-industrial": "n-nucleo",
  "ciencias-naturales": "n-nucleo", administracion: "n-admin", agronomia: "n-admin",
  "direccion-sede": "n-admin", feitec: "n-nucleo", "lab-ingles": "n-nucleo",
  "salud-ocupacional": "n-admin", ebais: "n-entrada", farmacia: "n-entrada",
};

export const nodoDe = (id) => NODO_DE[id] ?? "n-nucleo";

// Regla de Elizabeth: por las residencias solo pueden ir los estudiantes
// con beca de residencias; el portón solo les da acceso a ellos y está
// prohibido pasar por ahí si no sos estudiante residente. Las rutas
// generales nunca usan la zona como atajo; solo entran si el origen o el
// destino es de residencias, con aviso en la interfaz.
export const NODOS_RESIDENCIAS = new Set([
  "n-genfores", "n-res-personal", "n-res-norte", "n-res-centro", "n-res-sur", "n-r1",
]);
export const esResidencia = (id) => {
  const lugar = LUGARES.find((l) => l.id === id);
  return lugar?.tipo === "residencias" || id === "genfores" ||
    id === "contenedor-residencias" || id === "cancha-residencias";
};
export const AVISO_RESIDENCIAS =
  "Acceso solo para estudiantes con beca de residencias: el portón solo les da acceso a ellos y está prohibido pasar por ahí si no sos estudiante residente.";

// 1 unidad del lienzo ≈ 7 m (campus ~700 m norte-sur en el diseño).
export const METROS_POR_UNIDAD = 7;

const PESO = {
  rapida: { techado: 1, acera: 1, carretera: 1.15, gradas: 1 },
  accesible: { techado: 1, acera: 1, carretera: 1.4, gradas: Infinity },
  techada: { techado: 1, acera: 2.6, carretera: 3.2, gradas: 2.6 },
  esencial: { techado: 1, acera: 1, carretera: 1.15, gradas: 1 },
};

export function rutaEntre(desdeId, hastaId, modo = "rapida") {
  const inicio = nodoDe(desdeId), fin = nodoDe(hastaId);
  const puedeEntrar = esResidencia(desdeId) || esResidencia(hastaId);
  const pesos = PESO[modo] ?? PESO.rapida;
  const dist = { [inicio]: 0 }, prev = {}, visitados = new Set();
  const cola = [[0, inicio]];
  while (cola.length) {
    cola.sort((a, b) => a[0] - b[0]);
    const [d, n] = cola.shift();
    if (visitados.has(n)) continue;
    visitados.add(n);
    if (n === fin) break;
    for (const [a, b, tipo] of ARISTAS) {
      const otro = a === n ? b : b === n ? a : null;
      if (!otro || pesos[tipo] === Infinity) continue;
      if (!puedeEntrar && NODOS_RESIDENCIAS.has(otro)) continue;
      const [x1, y1] = NODOS[n], [x2, y2] = NODOS[otro];
      const nd = d + Math.hypot(x2 - x1, y2 - y1) * pesos[tipo];
      if (nd < (dist[otro] ?? Infinity)) {
        dist[otro] = nd; prev[otro] = { de: n, tipo }; cola.push([nd, otro]);
      }
    }
  }
  if (!(fin in dist)) return null;
  const nodos = [fin]; const tipos = [];
  while (nodos[0] !== inicio) {
    tipos.unshift(prev[nodos[0]].tipo);
    nodos.unshift(prev[nodos[0]].de);
  }
  const desde = LUGARES.find((l) => l.id === desdeId);
  const hasta = LUGARES.find((l) => l.id === hastaId);
  const puntos = [[desde.x, desde.y], ...nodos.map((n) => NODOS[n]), [hasta.x, hasta.y]];
  let unidades = 0;
  for (let i = 1; i < puntos.length; i++)
    unidades += Math.hypot(puntos[i][0] - puntos[i-1][0], puntos[i][1] - puntos[i-1][1]);
  const metros = Math.round(unidades * METROS_POR_UNIDAD);
  return {
    nodos, tipos, puntos, metros,
    minutos: Math.max(1, Math.round(metros / 75)),
    pasaResidencias: nodos.some((n) => NODOS_RESIDENCIAS.has(n)),
  };
}

const REFERENCIA = {
  "n-res-norte": "las residencias del norte", "n-res-centro": "las residencias estudiantiles",
  "n-res-sur": "la cancha de residencias", "n-r1": "las residencias R1 y R2",
  "n-via-central": "la vía central", "n-gimnasio": "el Gimnasio",
  "n-culturales": "Culturales y la Piscina", "n-comedor": "el Comedor",
  "n-nucleo": "el núcleo de aulas y laboratorios", "n-admin": "la columna administrativa",
  "n-biblioteca": "la Biblioteca", "n-ctec": "el CTEC", "n-entrada": "la entrada principal",
  "n-este": "los servicios del este", "n-biotec": "BIOTEC", "n-plaza": "la Plaza TEC",
  "n-oeste": "el camino del oeste", "n-lecheria": "la Lechería",
};

export function instrucciones(ruta, desde, hasta) {
  if (!ruta) return [];
  const pasos = [`Salí de ${desde.nombre}.`];
  ruta.tipos.forEach((tipo, i) => {
    const ref = REFERENCIA[ruta.nodos[i + 1]] ?? "el siguiente cruce";
    const via = tipo === "techado" ? "Seguí el pasillo techado"
      : tipo === "carretera" ? "Seguí la acera junto a la carretera"
      : tipo === "gradas" ? "Subí por las gradas"
      : "Seguí la acera";
    pasos.push(`${via} hasta ${ref}.`);
  });
  pasos.push(`Llegás a ${hasta.nombre}.`);
  return pasos;
}
