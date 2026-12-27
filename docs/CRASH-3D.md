# Crash del recorrido 3D: pantalla verde y zoom atrapado

Reporte de Abraham (2026-12-26): al entrar al 3D y moverse unos segundos,
el sitio se quedó en verde, hizo zoom al máximo, no dejaba deshacer el zoom
ni salir del modo 3D.

## Causa raíz (combinación, no una sola)
1. **Zoom de página sin tope**: el viewport permitía zoom del navegador.
   La pinza fuera de la escena (controles/panel) o en Safari iOS hacía zoom
   de página al máximo; los botones, incluido «Salir», quedaban fuera de
   pantalla y no había forma evidente de deshacerlo.
2. **Pinza de dos dedos sin manejar en la escena**: solo se seguía un dedo;
   el segundo sobrescribía la referencia y el giro saltaba.
3. **Contexto WebGL sin recuperación**: sin `webglcontextlost`, si el GPU
   del celular pierde el contexto (DPR alto + antialias + modelo), el canvas
   queda transparente sobre el fondo verde de la escena: la «pantalla verde».
   Al salir tampoco se liberaba el contexto, así que reentrar empeoraba.
4. **Re-render por sensor**: el giroscopio podía avisar 60 veces/s y cada
   aviso re-renderizaba todo el mapa, saturando celulares modestos.

## Corrección
- Viewport sin zoom de página + bloqueo de `gesturestart` (Safari iOS) y
  doble toque. El zoom del mapa plano y del 3D sigue existiendo, topado.
- Pinza en el 3D = zoom de cámara (FOV 42-82), siempre deshacible;
  botón «◎ Restablecer vista» vuelve giro/inclinación/zoom/altura.
- Botón «✕ Salir del 3D» fijo sobre la escena, siempre visible; salir
  restablece giro, zoom, giroscopio y el panorama plano.
- `webglcontextlost` muestra mensaje literal con «Volver al mapa plano» y
  «Reintentar el 3D»; límite de error de React con la misma salida.
- Al salir se cancelan animación y observadores y se liberan geometrías,
  materiales, texturas y el contexto WebGL. Densidad de píxeles topada a 1.75.
- Giroscopio topado a ~20 avisos/s; giro normalizado a -180..180.
- Fondo de escena celeste (cielo), no verde.

## Pruebas
`scripts/validar-crash.mjs` en `npm test`: topes de pinza en ambas
direcciones, factores seguros, giro normalizado y presencia de las defensas.
