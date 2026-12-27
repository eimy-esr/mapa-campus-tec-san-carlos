# Mapa del Campus TEC San Carlos

Mapa interactivo peatonal del Campus Tecnológico Local San Carlos del TEC,
creado por **Eimy Salazar Rivas** para ayudar a estudiantes de primer ingreso
a ubicarse en el campus.

Elegí un punto de partida y un destino —por ejemplo, Enfermería → edificio
de Culturales— y mirá la ruta peatonal dibujada sobre el mapa, con
distancia, tiempo e instrucciones paso a paso.

## Estado

Versión React (Vite + Motion): calco vectorial del diseño original de
Eimy Salazar Rivas, elemento por elemento, sin imagen de fondo. Unos 70
lugares, buscador, fichas por edificio y piso, capa Piso 1/Piso 2 y modos
de ruta reales: más rápida, accesible sin gradas, techada por lluvia y
solo lo esencial.

Rutas de ejemplo confirmadas:

1. Enfermería → Culturales
2. Entrada principal → Biblioteca
3. Residencias estudiantiles → Comedor

Auditoría, decisiones y pendientes de campo: `docs/AUDITORIA.md`.
Recorrido guiado 3D con modelo del campus construido con Sculta:
`docs/SCULTA-3D.md`.

## Desarrollo

```bash
npm install
npm run dev
npm test
npm run build
```

Despliegue en Vercel como sitio estático generado por Vite.
