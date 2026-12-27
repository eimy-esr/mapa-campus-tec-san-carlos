import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { puntosCalle, diferenciaAngular, limitarAltura, limitarFov, FOV_DEFECTO } from "./camara3d.js";

// Lienzo del calco (x 0-100, y sur abajo) -> mundo GLB de Sculta.
// En el GLB, Sculta exporta Y arriba y el norte del calco hacia -Z.
const aMundo = ([x, y], alto = 0) => new THREE.Vector3(x - 50, alto, y - 55);

// Cinta plana sobre el suelo para que la ruta se lea caminando, no una
// línea de 1 px vista desde el cielo.
function cintaRuta(puntos, ancho, alto, color) {
  const pos = [];
  const idx = [];
  puntos.forEach(([x, y], i) => {
    const prev = puntos[Math.max(0, i - 1)];
    const next = puntos[Math.min(puntos.length - 1, i + 1)];
    let dx = next[0] - prev[0], dy = next[1] - prev[1];
    const l = Math.hypot(dx, dy) || 1;
    dx /= l; dy /= l;
    const px = -dy * ancho / 2, py = dx * ancho / 2;
    pos.push(x - 50 + px, alto, y - 55 + py, x - 50 - px, alto, y - 55 - py);
    if (i > 0) {
      const a = (i - 1) * 2;
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, new THREE.MeshBasicMaterial({
    color, side: THREE.DoubleSide, depthWrite: false,
  }));
}

export default function Recorrido3D({ ruta, punto, giro, inclinacion = 0, altura = 1.4, fov = FOV_DEFECTO, onSalir, onReintentar }) {
  const caja = useRef(null);
  const estado = useRef({});
  const [error, setError] = useState(false);
  estado.current = { ruta, punto, giro, inclinacion, altura, fov };

  useEffect(() => {
    const el = caja.current;
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    // Tope de densidad: en celulares modestos, DPR 2+ con antialias es la
    // receta para que el GPU pierda el contexto WebGL a los segundos.
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    el.appendChild(renderer.domElement);
    const escena = new THREE.Scene();
    escena.background = new THREE.Color(0xbfdff2);
    escena.fog = new THREE.Fog(0xbfdff2, 45, 150);
    const camara = new THREE.PerspectiveCamera(FOV_DEFECTO, 1, 0.15, 320);
    escena.add(new THREE.HemisphereLight(0xffffff, 0x7a9a6a, 1.2));
    const sol = new THREE.DirectionalLight(0xfff2dd, 1.7);
    sol.position.set(35, 55, -25);
    escena.add(sol);

    let grupoRuta = null, destino = null, rutaDibujada = null;
    let rumboSuave = null;
    let cancelado = false;
    // Contexto WebGL perdido (memoria/GPU): sin esto el canvas queda
    // transparente sobre el fondo verde y parece un crash sin salida.
    const alPerderContexto = (e) => { e.preventDefault(); setError(true); };
    renderer.domElement.addEventListener("webglcontextlost", alPerderContexto);
    new GLTFLoader().load("/campus.glb",
      (gltf) => { if (!cancelado) escena.add(gltf.scene); },
      undefined,
      () => { if (!cancelado) setError(true); });

    const redimensionar = () => {
      const { clientWidth: w, clientHeight: h } = el;
      renderer.setSize(w, h);
      camara.aspect = w / Math.max(1, h);
      camara.updateProjectionMatrix();
    };
    redimensionar();
    const observador = new ResizeObserver(redimensionar);
    observador.observe(el);

    let vivo = true;
    let cuadro = 0;
    const animar = () => {
      if (!vivo) return;
      cuadro = requestAnimationFrame(animar);
      const { ruta: r, punto: p, giro: g, inclinacion: inc, altura: alt, fov: f } = estado.current;
      const fovSeguro = limitarFov(f);
      if (Math.abs(camara.fov - fovSeguro) > 0.01) {
        camara.fov = fovSeguro;
        camara.updateProjectionMatrix();
      }
      if (r && r !== rutaDibujada) {
        rutaDibujada = r;
        rumboSuave = null;
        if (grupoRuta) {
          escena.remove(grupoRuta);
          grupoRuta.children.forEach((m) => { m.geometry.dispose(); m.material.dispose(); });
        }
        const pts = puntosCalle(r.puntos);
        grupoRuta = new THREE.Group();
        grupoRuta.add(cintaRuta(pts, 0.62, 0.1, 0xffffff));
        grupoRuta.add(cintaRuta(pts, 0.42, 0.13, 0x1d4ed8));
        escena.add(grupoRuta);
        if (!destino) {
          destino = new THREE.Group();
          const poste = new THREE.Mesh(
            new THREE.CylinderGeometry(0.07, 0.07, 3.2, 10),
            new THREE.MeshStandardMaterial({ color: 0xe11d48 }));
          poste.position.y = 1.6;
          const bola = new THREE.Mesh(
            new THREE.SphereGeometry(0.42, 18, 12),
            new THREE.MeshStandardMaterial({ color: 0xe11d48 }));
          bola.position.y = 3.35;
          destino.add(poste, bola);
          escena.add(destino);
        }
        const fin = pts[pts.length - 1];
        destino.position.set(fin[0] - 50, 0, fin[1] - 55);
      }
      if (r && p) {
        // A nivel de calle: ojos sobre el sendero, a altura de persona
        // (ajustable), mirando hacia adelante por el tramo. Nunca detrás
        // ni encima de las casas.
        const ojos = aMundo([p.x, p.y], limitarAltura(alt));
        camara.position.copy(ojos);
        if (rumboSuave == null) rumboSuave = p.rumbo;
        rumboSuave += diferenciaAngular(rumboSuave, p.rumbo) * 0.12;
        // Rumbo del lienzo (0=este, +sur) + giro 360 del usuario.
        const yaw = THREE.MathUtils.degToRad(rumboSuave + (g || 0));
        const pitch = THREE.MathUtils.degToRad(inc || 0);
        const mirada = new THREE.Vector3(
          Math.cos(yaw) * Math.cos(pitch),
          Math.sin(pitch),
          Math.sin(yaw) * Math.cos(pitch),
        );
        camara.lookAt(ojos.clone().addScaledVector(mirada, 10));
      }
      renderer.render(escena, camara);
    };
    animar();
    return () => {
      vivo = false;
      cancelado = true;
      cancelAnimationFrame(cuadro);
      observador.disconnect();
      renderer.domElement.removeEventListener("webglcontextlost", alPerderContexto);
      // Liberar GPU de verdad al salir: entrar/salir varias veces sin
      // esto agota contextos WebGL y el siguiente intento nace en verde.
      escena.traverse((o) => {
        o.geometry?.dispose?.();
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        mats.forEach((m) => {
          if (!m) return;
          Object.values(m).forEach((v) => v?.isTexture && v.dispose());
          m.dispose?.();
        });
      });
      renderer.dispose();
      renderer.forceContextLoss?.();
      if (renderer.domElement.parentNode === el) el.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <div className="escena-3d" ref={caja} role="img"
      aria-label="Recorrido 3D a nivel de calle del campus construido con Sculta">
      {error && (
        <div className="escena-error" role="alert">
          <p>El recorrido 3D se detuvo en este celular. El mapa plano sigue disponible.</p>
          <div className="acciones">
            <button type="button" className="primario"
              onPointerDown={(e) => e.stopPropagation()} onClick={onSalir}>
              Volver al mapa plano
            </button>
            <button type="button"
              onPointerDown={(e) => e.stopPropagation()} onClick={onReintentar}>
              Reintentar el 3D
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
