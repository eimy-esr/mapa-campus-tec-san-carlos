# Campus 3D con Sculta

El recorrido guiado 3D usa un modelo sólido del campus construido con
[Sculta](https://github.com/wrong-nebula/sculta) (motor 3D headless en Rust
para agentes, licencia GPL-3.0-or-later), en vez del suelo plano anterior.

## Cómo se generó

```bash
node scripts/generar-campus-3d.mjs          # src/data.js -> modelos/campus.sculta
npx -y sculta-3d eval --strict --scene \
  --out public/campus.glb modelos/campus.sculta
```

El GLB no se commitea: `npm run build` lo regenera en el prebuild
(Sculta como devDependency), también en Vercel.

- Sculta verificado en la práctica: paquete npm `sculta-3d` 0.5.1 (WASM de
  2.99 MB, paquete instalado 3.3 MB; sin Rust en la máquina se usó el WASM
  oficial, mismo motor). Eval estricto del campus: ~1.1 s, 19 partes,
  429 instancias, todo watertight (`WT=ok NM=0`).
- `public/campus.glb`: 1.03 MB, ~157 KB comprimido (gzip/brotli de Vercel).
  Se carga solo al activar el recorrido 3D (chunk diferido de Three.js,
  ~162 KB gzip), nunca en la vista del mapa.
- Contenido, desde el calco sin inventar posiciones: edificios y casas de
  los lugares del inventario con paredes, losa de techo, parapeto, ventanas
  y puerta; residencias R1–R10 con muro perimetral y portón (acceso solo
  becados); 204 árboles instanciados (bosque ECOTEC denso); vías, aceras,
  pasos de cebra, parqueo con marcas, piscina, plaza, cancha, pasillo
  techado con 24 postes y viga de entrada. Los lugares de piso 2 no duplican
  huella: viven dentro de su edificio.
- Alturas y tamaños son proporciones de lectura, no medidas de campo:
  pendientes de validar con Elizabeth igual que el resto del inventario.

## Visor

`src/Recorrido3D.jsx` (Three.js, carga diferida): cámara detrás del punto
del recorrido mirando hacia adelante por la ruta, línea de ruta y marcador;
giroscopio del celular o giro 360 manual arrastrando, modo on/off desde el
lobby. Pixel ratio limitado a 2 para rendimiento móvil.

## Decisiones por skill

- animation-performance: modelo y visor fuera del bundle inicial; instancias
  GPU para árboles/postes; pixel ratio con tope.
- gestures / interrupt-ui: el giro manual sigue el dedo y el recorrido se
  puede salir en cualquier momento; la hoja de ficha sigue igual.
- choreograph / animate: entradas existentes con curva única, sin cambios.
- deslop-ui: escena dominante, sin gradiente decorativo, texto literal de
  carga/error.
- review-animations / improve-animations: revisión final de la pasada;
  el pseudo-3D plano era el punto débil y quedó reemplazado por 3D sólido.

## Cámara a nivel de calle (ajuste de Abraham)

El primer visor iba detrás y encima del punto (10 u atrás, 6 u de alto):
se quedaba flotando sobre las casas y el giro no era 360 real. Ahora:

- Ojos sobre el sendero, a altura de persona (1.4 u; puerta 1.7 u, techos
  2.3-3.4 u), mirando hacia adelante según el rumbo del tramo, suavizado
  entre tramos. La posición avanza por longitud de arco sobre el grafo
  peatonal, recortada para no nacer dentro del edificio de origen/destino.
- Giro 360 sin tope arrastrando (horizontal) e inclinación de mirada
  (vertical, ±55°); giroscopio calibrado al encender para no saltar a un
  rumbo absoluto. Modo on/off como antes.
- Control de altura de cámara: botones −/+ y deslizador, 0.6-2.6 u
  (Baja / Persona / Alta), sin salir al cielo.
- Ruta como cinta plana sobre el suelo (blanco + azul) y poste de destino,
  legibles caminando. Árboles dispersos fuera de senderos y copas más
  altas para no tapar la vista de calle; modelo regenerado con Sculta en
  el prebuild (200 árboles, 421 instancias, watertight).
- Lógica pura en `src/camara3d.js`, probada por `scripts/validar-calle.mjs`.

## Panorama inicial y modales por DPI

- El mapa plano abre en panorama completo (x -2..102, y 2..102 dentro del
  encuadre en todos los tamaños probados), sin ubicación elegida y con la
  entrada principal como inicio en la mitad inferior en móvil. Etiquetas
  solo esenciales en panorama, letra ~11 px que crece al acercar.
- Lobby ubicación → destino se abre desde «Ubicación y destino» o ⌂, con
  selects vacíos; modales compactos según ancho/DPI (`escalaModal`):
  fuente 13.5-15 px, lobby ≤44-52 dvh, hoja ≤42-48 dvh.
