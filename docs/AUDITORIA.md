# Auditoría y migración a React — Mapa del Campus TEC San Carlos

Fecha: 2026-12-26. Autorizada por Abraham como colaborador; Elizabeth aceptó
React y que lo construyera Ataraxia en sincronía. Regla de Elizabeth: calcar
su diseño original en vector, elemento por elemento, sin inventar nada; solo
cambia el estilo a ilustrado limpio; letra en tamaño normal, proporcional al
zoom. Mapa separado de TEC101.

## Auditoría previa (skill improve-animations)

Estado anterior: sitio estático (`index.html`, `styles.css`, `app.js`,
`data/lugares.json`, 32 lugares). Nana ya había corregido los «undefined» y
trabajado el calco fiel en commits recientes; ese trabajo se respeta: se
conservan datos, créditos y las 3 rutas confirmadas.

Hallazgos priorizados:

1. **Modos de ruta cosméticos**: cambiaban el texto, no el trazado. No había
   grafo peatonal; la ruta era una «L» ortogonal o puntos de ejemplo.
2. **Etiquetas sin prioridad**: escalaban con el SVG sin límite útil; al
   alejar desaparecían y al acercar tapaban edificios.
3. **Edificios no tocables de verdad**: sin fichas por edificio/piso.
4. **32 lugares** frente a ~70 del inventario del diseño original; lugares
   seleccionables sin edificio dibujado.
5. Sin buscador, sin capa Piso 1/Piso 2, sin leyenda/norte/escala,
   reencuadre que escondía origen o destino, texto seleccionable al arrastrar.

## Decisión: Vite + React (no Next.js)

Una sola página interactiva, sin rutas de servidor ni SEO por tema: Vite
compila a estático y Vercel lo despliega igual. Next.js aportaría peso sin
beneficio aquí. Animación con Motion (`motion/react`).

## Qué se construyó

- Calco vectorial SVG desde el diseño original: bosque Ecotec al este,
  residencias R1–R10 al norte, vía central con pasos de cebra, pasillo
  techado troncal, núcleo sur, CTEC, parqueo, casetilla y entrada, en su
  posición y forma relativas. Sin imagen de fondo: todo vector.
- Datos JSON en `src/data.js`: ~70 lugares con tipo, piso, prioridad de
  etiqueta, símbolos y estado de confirmación. Lo leído como probable va
  marcado «por confirmar en campo», nunca como hecho.
- Grafo peatonal (nodos en cruces, aristas techado/acera/carretera/gradas)
  con Dijkstra y modos reales: más rápida, accesible sin gradas, techada
  por lluvia y solo lo esencial. Validado contra las 3 rutas confirmadas
  con `npm test`.
- Instrucciones paso a paso en texto grande, buscador con sinónimos,
  fichas tocables por edificio/piso, capa Piso 1/Piso 2, leyenda, norte y
  escala. Letra en tamaño normal proporcional al zoom, con prioridad:
  al alejar solo lo esencial, al acercar el detalle.

## Qué skill guió qué decisión

- **improve-animations**: esta auditoría y el plan priorizado.
- **gestures**: hoja de ficha que sigue el dedo 1:1 al arrastrar, con
  descarte por distancia y resorte al soltar; agarrable a mitad de camino.
- **choreograph**: entrada de tarjetas en una sola capa, solape corto y
  no uniforme; el contenido no espera a la animación.
- **animation-performance**: pan/zoom por `viewBox` y solo
  transform/opacity en UI; ruta con `pathLength` compuesto.
- **interrupt-ui**: la hoja se puede cerrar mientras abre; el estado cambia
  al tocar, no al terminar la animación.
- **animate / motion-framer**: curva de salida suave y resorte de la hoja
  con Motion; `prefers-reduced-motion` respetado.
- **deslop-ui**: un elemento dominante (el mapa), texto literal, botones
  que nombran la acción, sin gradientes ni emojis como iconos.
- **review-animations**: revisión final contra estándar antes de mergear.
- **muse_active_learning**: si algo se atasca, buscar método antes de bajar
  el estándar.

## Pendientes de campo de Elizabeth

- Nombres exactos de etiquetas ilegibles del núcleo sur y segunda planta.
- Si «Planta de Mantanza» es nombre real o errata.
- Entradas reales por edificio, pasos de cebra, atajos, gradas y rampas.
- Horarios de Enfermería, Admisión y Biblioteca 24/7.
- Validar distancias del grafo caminando las 3 rutas confirmadas.
