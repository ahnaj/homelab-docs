"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { STLLoader } from "three/addons/loaders/STLLoader.js";

type Assembly = "router" | "pdu";

export function RackModel({ assembly, label }: { assembly: Assembly; label: string }) {
  const host = useRef<HTMLDivElement>(null);
  const orbit = useRef<OrbitControls | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    const element = host.current!;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true });
    } catch {
      setStatus("error");
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x09130e);
    renderer.domElement.setAttribute("aria-hidden", "true");
    element.append(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 1, 2000);
    if (assembly === "router") camera.position.set(390, 240, 280);
    else camera.position.set(255, 155, 345);
    const controls = new OrbitControls(camera, renderer.domElement);
    orbit.current = controls;
    controls.target.set(assembly === "router" ? 30 : 0, 55, 0);
    controls.minDistance = 165;
    controls.maxDistance = 750;
    controls.enablePan = false;
    controls.update();
    controls.saveState();

    scene.add(new THREE.HemisphereLight(0xe8fff4, 0x34483c, 2.25));
    const key = new THREE.DirectionalLight(0xfff2d7, 2.6);
    key.position.set(140, 230, 170);
    scene.add(key);

    const steel = new THREE.MeshStandardMaterial({ color: 0x52615d, metalness: 0.4, roughness: 0.55 });
    const black = new THREE.MeshStandardMaterial({ color: 0x202b29, roughness: 0.65 });
    const pale = new THREE.MeshStandardMaterial({ color: 0xa7b9ab, roughness: 0.8 });
    const print = new THREE.MeshStandardMaterial({ color: 0x69e888, roughness: 0.55 });
    const accent = new THREE.MeshStandardMaterial({ color: 0x101512, roughness: 0.8 });

    function box(size: [number, number, number], at: [number, number, number], material = steel) {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
      mesh.position.set(...at);
      scene.add(mesh);
      return mesh;
    }
    for (const x of [-116, 116]) {
      for (const z of [-88, 50]) box([16, 126, 18], [x, 63, z]);
      for (const y of [5, 121]) box([15, 10, 145], [x, y, -19]);
      for (let y = 17; y < 120; y += 15) box([5, 5, 0.5], [x, y, 59.3], accent);
    }
    for (const y of [5, 121]) {
      for (const z of [-88, 50]) box([218, 10, 13], [0, y, z]);
    }

    if (assembly === "router") {
      box([26, 126, 163], [155, 68, -7], black);
      for (let i = 0; i < 8; i++) box([0.7, 2, 105], [168.2, 96 - i * 4, -6], pale);
      for (const z of [-71, -26, 21, 66]) {
        box([6, 52, 6], [157, 151, z], black).rotation.x = z * 0.004;
      }
    } else {
      box([173, 32, 43], [0, 63, 8], black);
      box([172, 29, 2], [0, 63, 30], pale);
      for (let i = 0; i < 6; i++) {
        const x = (i - 2.5) * 27;
        box([22, 22, 1], [x, 63, 31.5], black);
        box([2.4, 7, 0.8], [x - 4.5, 65, 32.4], accent);
        box([2.4, 7, 0.8], [x + 4.5, 65, 32.4], accent);
        box([3, 3, 0.8], [x, 57, 32.4], accent);
      }
    }

    let disposed = false;
    const render = () => renderer.render(scene, camera);
    const resize = () => {
      const { clientWidth: width, clientHeight: height } = element;
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.zoom = Math.min(1, camera.aspect);
      camera.updateProjectionMatrix();
      render();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    controls.addEventListener("change", render);
    resize();

    const loader = new STLLoader();
    const files = assembly === "router" ? ["archer-side-mount"] : ["pdu-left-ear", "pdu-right-ear"];
    Promise.all(files.map(async (file, index) => {
      const geometry = await loader.loadAsync(`/assets/models/${file}.stl`);
      if (disposed) {
        geometry.dispose();
        return;
      }
      geometry.center();
      if (assembly === "router") {
        for (const direction of [-1, 1]) {
          const mesh = new THREE.Mesh(geometry, print);
          mesh.rotation.y = Math.PI / 2;
          mesh.scale.x = direction;
          mesh.position.set(130, 55, direction * 55 - 7);
          scene.add(mesh);
        }
      } else {
        const mesh = new THREE.Mesh(geometry, print);
        mesh.rotation.x = -Math.PI / 2;
        mesh.position.set(index === 0 ? -101 : 101, 62, 23);
        scene.add(mesh);
      }
    })).then(() => {
      if (!disposed) {
        setStatus("ready");
        render();
      }
    }).catch(() => {
      if (!disposed) setStatus("error");
    });

    return () => {
      disposed = true;
      orbit.current = null;
      observer.disconnect();
      controls.dispose();
      const geometries = new Set<THREE.BufferGeometry>();
      scene.traverse(object => {
        if (object instanceof THREE.Mesh) geometries.add(object.geometry);
      });
      geometries.forEach(geometry => geometry.dispose());
      for (const material of [steel, black, pale, print, accent]) material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [assembly]);

  function turn(direction: number) {
    const controls = orbit.current;
    if (!controls) return;
    const camera = controls.object;
    const offset = camera.position.clone().sub(controls.target);
    offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), direction * Math.PI / 6);
    camera.position.copy(controls.target).add(offset);
    controls.update();
  }

  return (
    <figure className="rack-model" aria-label={label}>
      <div ref={host} className="rack-model-view" />
      {status === "loading" && <p role="status">Loading the printed parts…</p>}
      {status === "error" && <p role="status">3D preview unavailable. See the original model on MakerWorld.</p>}
      <figcaption>
        <span>Green highlights the printed mounts. Drag to orbit or scroll to zoom.</span>
        <div className="rack-model-controls">
          <button type="button" disabled={status !== "ready"} onClick={() => turn(-1)}>Rotate left</button>
          <button type="button" disabled={status !== "ready"} onClick={() => turn(1)}>Rotate right</button>
          <button type="button" disabled={status !== "ready"} onClick={() => orbit.current?.reset()}>Reset view</button>
        </div>
      </figcaption>
    </figure>
  );
}
