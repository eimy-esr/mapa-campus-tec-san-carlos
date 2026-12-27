# Mapa plano fiel a la imagen original

Pedido de Abraham (2026-12-26): el plano se veía tosco y demasiado plano;
debe verse realista y fiel a la imagen de Eimy Salazar Rivas, aprovechando
que el zoom creció.

## Qué cambió (`src/MapaPlano.jsx`)
- La huella de cada edificio ya no es un rectángulo del tamaño de su
  etiqueta: tabla de huellas con entrantes (H, L, U, T, trapecio) por
  edificio, residencias R1–R10 con su forma, GENFORES y residencias de
  personal como conjuntos de módulos.
- Todo el campus se dibuja siempre, también en panorama; las etiquetas
  siguen entrando por prioridad y zoom, letra normal proporcional al zoom.
- Bosque Ecotec como masa orgánica en capas de copas (semilla fija) con
  los verdes del original; árboles dispersos con sombra.
- Colores muestreados de la imagen original: fondo `#8da66f`, bosque
  `#247d39/#358a46/#1d6b2f`, carretera `#737373`, gimnasio azul profundo,
  comedor `#884445`, CTEC `#003380`, residencias celestes `#35b6dd`.
- Vías con curvas y acera clara bajo el asfalto, eje punteado, pasillo
  techado marrón con ramales, aceras, pasos de cebra, malla metálica de
  residencias con portón, parqueo con cajones y carros, cancha Plaza TEC
  con líneas y franjas, piscina con carriles, comercios grises al sur.
- Sombras suaves desplazadas y losa de techo interior: profundidad sutil
  sin filtros SVG caros; detalle de cumbrera solo al acercar.
- Segunda planta como capa punteada sobre la misma huella (Piso 2).

## Sculta
No hizo falta regenerar modelos: plano y 3D comparten `src/data.js`
(posiciones del calco), así que huellas y colores del plano salen de la
misma fuente que alimenta `modelos/campus.sculta`. Nada inventado: lo
probable sigue marcado por confirmar en campo en las fichas.

## Se mantiene
Panorama completo sin ubicación elegida empezando por la entrada, zoom
automático por DPI, modales pequeños, fichas tocables, grafo peatonal y
regla de residencias solo para estudiantes con beca.

## Pruebas
`scripts/validar-plano.mjs` en `npm test`: colores del original, capas del
calco, formas con entrantes, huellas R1–R10 y campus siempre dibujado.
