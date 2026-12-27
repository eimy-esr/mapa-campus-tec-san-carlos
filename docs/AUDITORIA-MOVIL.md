# Auditoría móvil y vistas (2026-12-26)

Reporte de Abraham: en móvil el mapa quedó enorme, los de DPI alto ven y los
que no, no ven nada; modales de texto demasiado grandes.

## Causa raíz
- Cámara inicial fija (ancho 104u, alto 147u) con `preserveAspectRatio=slice`:
  en pantallas verticales se recortaban los lados y la letra fija de 1.55u
  quedaba en 6-10 px CSS según ancho/DPR.
- Tarjeta superior (título, buscador, selects, 4 modos + pisos envueltos) y
  tarjeta inferior (34dvh con pasos siempre abiertos) tapaban la mayoría de
  la pantalla; el mapa útil era una franja.

## Medidas antes → después (encuadre inicial)
| Vista | Antes: visible / letra | Después: visible / letra |
|---|---|---|
| 320×568 DPR1 | 83u / 6.0px | 48×86u / 14.1px |
| 360×740 DPR2 | 72u / 7.8px | 56×116u / 13.5px |
| 390×844 DPR3 | 68u / 8.9px | 64×138u / 13.0px |
| 430×932 DPR3 | 68u / 9.8px | 65×142u / 12.9px |
| 768×1024 DPR2 | 104u / 11.4px | 75×99u / 12.4px |
| 1280×800 DPR1 | 104u / 19.1px | 92×57u / 11.6px |

Tarjetas en móvil: superior ~340px → ~230px; inferior 34dvh siempre →
resumen colapsado (~86px) con botón «Ver pasos»; hoja de ficha con
max-height 48dvh, título 20px y botones de 46px.

## Cambios
- `src/camara.js`: encuadre inicial automático según ancho CSS y DPR
  (DPI bajo acerca más, DPI alto muestra más campus), letra proporcional al
  zoom con piso legible de 11.5px, cámara limitada al campus.
- viewBox con el aspecto real de la pantalla (sin recorte `slice`), edificios
  dimensionados desde la letra, prioridad de etiquetas por nivel de zoom,
  escala dinámica ≈100 m, botón ◎ vuelve al encuadre automático.
- Modos y pisos en fila deslizable, controles de 44px, resultado colapsable.

## Skills aplicadas
- improve-animations: auditoría y plan priorizado de vistas/movimiento.
- gestures: hoja de ficha que sigue el dedo 1:1, descarte por distancia.
- choreograph: entrada breve y solapada de tarjetas (0.35s, delay 0.07).
- animation-performance: pan/zoom solo por viewBox, ruta con pathLength.
- interrupt-ui: hoja cerrable mientras abre, pasos colapsables al instante.
- deslop-ui: mapa dominante, texto literal, un botón primario por vista.
- review-animations: revisión final de duraciones/curvas antes de mergear.

## Regla de residencias (Elizabeth)
«Por las residencias solo pueden ir los estudiantes que efectivamente tienen
beca de residencias. Ya que el portón solo les da acceso a esos estudiantes.
Y aparte si no eres estudiante residente está prohibido pasar por ahí.»
Las rutas generales nunca atraviesan la zona de residencias como atajo; solo
entra una ruta cuyo origen o destino sea de residencias, con aviso visible en
la tarjeta de ruta y en la ficha. `scripts/validar-residencias.mjs` revisa
todas las rutas generales en los 4 modos y que Residencias→Comedor sigue
funcionando con el aviso.

## Verificación
`npm test` (rutas + vistas) y `npm run build` en verde. Falta prueba en
teléfono real de Abraham/Eliza: legibilidad al cargar, tamaño de modales y
que el encuadre automático se sienta bien en su DPI.

## Lobby y recorrido guiado 3D (Abraham)
Pantalla inicial tipo lobby: 1) ubicación actual (geolocalización con permiso;
si no hay permiso/precisión, punto de partida manual) y 2) destino entre los
lugares disponibles, con modo on/off «Recorrido guiado 3D». El recorrido lleva
de la mano por la ruta: escena pseudo-3D (suelo en perspectiva), avance
automático o con deslizador, instrucción del paso actual, giroscopio del
celular si está disponible (con permiso de orientación donde aplica) y si no,
giro 360 manual arrastrando. Botón ⌂ reabre el lobby. Respeta la regla de
residencias, el zoom por DPI y los modales compactos.
Falta documentado: el mapa no está georreferenciado, así que la ubicación
detectada aún no elige sola el punto más cercano (se confirma a mano);
georreferenciar con 2-3 puntos reales de Elizabeth lo habilitaría. El 3D es
simulado sobre el calco, no edificios 3D reales.
