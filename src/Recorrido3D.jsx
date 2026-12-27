import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

// Lienzo del calco (x 0-100, y sur abajo) -> mundo GLB de Sculta.
const aMundo = ([x, y], alto = 0) => new THREE.Vector3(x - 50, alto, y - 55);

export default function Recorrido3D({ ruta, punto, giro }) {
  const caja = useRef(null);
  const estado = useRef({});
  const [error, setError] = useState(false);
  estado.current = { ruta, punto, giro };

  useEffect(() => {
    const el = caja.current;
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    el.appendChild(renderer.domElement);
    const escena = new THREE.Scene();
    escena.background = new THREE.Color(0xcfe6c8);
    escena.fog = new THREE.Fog(0xcfe6c8, 55, 140);
    const camara = new THREE.PerspectiveCamera(58, 1, 0.1, 300);
    escena.add(new THREE.HemisphereLight(0xffffff, 0x7a9a6a, 1.15));
    const sol = new THREE.DirectionalLight(0xfff2dd, 1.6);
    sol.position.set(35, 55, -25);
    escena.add(sol);

    let linea = null, marcador = null, rutaDibujada = null;
    new GLTFLoader().load("/campus.glb",
      (gltf) => escena.add(gltf.scene),
      undefined,
      () => setError(true));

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
    const animar = () => {
      if (!vivo) return;
      requestAnimationFrame(animar);
      const { ruta: r, punto: p, giro: g } = estado.current;
      if (r && r !== rutaDibujada) {
        rutaDibujada = r;
        if (linea) { escena.remove(linea); linea.geometry.dispose(); }
        const pts = r.puntos.map((pt) => aMundo(pt, 0.45));
        linea = new THREE.Line(
          new THREE.BufferGeometry().setFromPoints(pts),
          new THREE.LineBasicMaterial({ color: 0x1d4ed8 }));
        escena.add(linea);
        if (!marcador) {
          marcador = new THREE.Mesh(
            new THREE.SphereGeometry(0.65, 18, 12),
            new THREE.MeshStandardMaterial({ color: 0xe11d48 }));
          escena.add(marcador);
        }
      }
      if (r && p) {
        const pts = r.puntos;
        const i = Math.min(pts.length - 2,
          Math.max(0, Math.floor((p.paso ?? 1) - 1)));
        const dir = aMundo(pts[i + 1]).sub(aMundo(pts[i]));
        dir.y = 0;
        if (dir.lengthSq() < 0.01) dir.set(0, 0, -1);
        dir.normalize().applyAxisAngle(new THREE.Vector3(0, 1, 0),
          THREE.MathUtils.degToRad(g || 0));
        const aqui = aMundo([p.x, p.y]);
        marcador?.position.copy(aqui).setY(0.8);
        const destinoCam = aqui.clone().addScaledVector(dir, -10).setY(6);
        camara.position.lerp(destinoCam, 0.08);
        if (camara.position.lengthSq() === 0) camara.position.copy(destinoCam);
        camara.lookAt(aqui.clone().addScaledVector(dir, 7).setY(1.2));
      }
      renderer.render(escena, camara);
    };
    animar();
    return () => {
      vivo = false;
      observador.disconnect();
      renderer.dispose();
      el.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <div className="escena-3d" ref={caja} role="img"
      aria-label="Recorrido 3D del campus construido con Sculta">
      {error && <p className="escena-error">
        No se pudo cargar el modelo 3D. Revisá tu conexión e intentá de nuevo.
      </p>}
    </div>
  );
}
