"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { STLLoader } from "three/addons/loaders/STLLoader.js";

type Assembly = "rack" | "pdu";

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
    if (assembly === "rack") camera.position.set(444, 345, 745);
    else camera.position.set(155, 140, 390);
    const controls = new OrbitControls(camera, renderer.domElement);
    orbit.current = controls;
    controls.target.set(assembly === "rack" ? 24 : 0, assembly === "rack" ? 205 : 55, 0);
    controls.minDistance = 165;
    controls.maxDistance = 1200;
    controls.enablePan = false;
    controls.update();
    controls.saveState();

    scene.add(new THREE.HemisphereLight(0xe8fff4, 0x34483c, 2.25));
    const key = new THREE.DirectionalLight(0xfff2d7, 2.6);
    key.position.set(140, 230, 170);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xc5dbff, 1.7);
    rim.position.set(200, 65, -180);
    scene.add(rim);

    const steel = new THREE.MeshStandardMaterial({ color: 0x52615d, metalness: 0.4, roughness: 0.55 });
    const black = new THREE.MeshStandardMaterial({ color: 0x202b29, roughness: 0.65 });
    const pale = new THREE.MeshStandardMaterial({ color: 0xa7b9ab, roughness: 0.8 });
    const print = new THREE.MeshStandardMaterial({ color: 0x69e888, roughness: 0.55 });
    const accent = new THREE.MeshStandardMaterial({ color: 0x101512, roughness: 0.8 });

    function box(size: [number, number, number], at: [number, number, number], material: THREE.Material = steel) {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
      mesh.position.set(...at);
      scene.add(mesh);
      return mesh;
    }
    const red = new THREE.MeshStandardMaterial({ color: 0xc42929 });
    const blue = new THREE.MeshStandardMaterial({ color: 0x245abb });
    const orange = new THREE.MeshStandardMaterial({ color: 0xff702e });
    const led = new THREE.MeshBasicMaterial({ color: 0xbcff45 });
    const silver = new THREE.MeshStandardMaterial({ color: 0xc6c9cb, metalness: .35 });
    const height = assembly === "rack" ? 310 : 110;
    for (const x of [-118, 118]) {
      for (const side of [-1, 1]) {
        box([18, height, 16], [x, height / 2, side * 117], pale);
        for (let y = 11; y < height; y += 15)
          box([8, 8, 1], [x, y, side * 125], accent);
      }
      for (const y of [5, height - 5]) box([18, 10, 218], [x, y, 0], pale);
    }
    for (const z of [-117, 117]) box([218, 10, 16], [0, 5, z], pale);

    type Point = [number, number, number];
    function cable(points: Point[], material = orange) {
      const path = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
      scene.add(new THREE.Mesh(new THREE.TubeGeometry(path, 48, 2, 8), material));
    }
    function panel(y: number, h: number) {
      box([254, h, 4], [0, y, 127], pale);
      for (const x of [-118, 118]) for (const dy of [-1, 1]) {
        const bolt = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 3, 12), silver);
        bolt.rotation.x = Math.PI / 2;
        bolt.position.set(x, y + dy * (h / 2 - 7), 131);
        scene.add(bolt);
      }
    }

    if (assembly === "rack") {
      // Front elevations in mm, with the exposed Mini-ITX build above the switch.
      for (const y of [121, 165, 209]) {
        panel(y, 43);
        box([180, 36, 180], [0, y, 40], black);
        box([178, 34, 2], [0, y, 131], y === 165 ? silver : accent);
        if (y === 165) {
          box([176, 16, 2], [0, y + 9, 133], black);
          for (let x = -80; x < 85; x += 6)
            box([2, 13, 1], [x, y + 9, 134], accent).rotation.z = -.45;
        } else {
          for (let x = 17; x < 88; x += 5)
            box([3, 29, 1], [x, y, 133], black);
          box([6, 20, 2], [10, y - 5, 133], red);
        }
        for (const x of [-41, -24]) box([13, 5, 2], [x, y - 6, 133], accent);
        box([3, 3, 2], [-76, y - 5, 133], led);
      }
      panel(243, 23);
      panel(261, 11);
      for (let x = -104; x <= 104; x += 8)
        box([4, 7, 1], [x, 261, 130], black).rotation.z = .44;
      panel(288, 41);
      box([209, 26, 150], [0, 288, 56], black);
      for (let i = 0; i < 8; i++) {
        const x = i * 26 - 91, port = i * 16 - 86;
        box([18, 17, 4], [x, 243, 131], orange);
        box([13, 12, 1], [x, 243, 134], accent);
        box([16, 15, 3], [port, 288, 133], silver);
        box([13, 11, 1], [port, 288, 135], accent);
        if (i < 3) {
          box([10, 8, 12], [port, 288, 141], pale);
          box([10, 8, 12], [x, 243, 140], pale);
          cable([[port,288,146],[port,278,169+i*9],[x,229,169+i*9],[x,243,145]]);
        }
      }
      for (const x of [60, 82]) box([17, 12, 2], [x, 288, 132], accent);

      box([222, 5, 242], [0, 312, 0], pale);
      box([170, 3, 170], [0, 317, 31], steel);
      box([100, 63, 60], [0, 347, -74], black);
      for (const z of [105, -115]) {
        for (const sign of [-1, 1]) {
          box([80, 5, 15], [0, 355 + sign * 37, z], black);
          box([5, 70, 15], [sign * 37, 355, z], black);
        }
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(13,13,16,32), black);
        hub.rotation.x = Math.PI / 2;
        hub.position.set(0,355,z);
        scene.add(hub);
        for (let i = 0; i < 7; i++) {
          const angle = i * 2 * Math.PI / 7;
          const blade = new THREE.Mesh(new THREE.SphereGeometry(1,16,10), steel);
          blade.scale.set(8,15,3);
          blade.position.set(-21*Math.sin(angle),355+21*Math.cos(angle),z);
          blade.rotation.z = angle + .4;
          scene.add(blade);
        }
      }
      for (const x of [-61, 58]) {
        box([23, x < 0 ? 36 : 72, 17], [x, x < 0 ? 337 : 355, 110], silver);
        box([15, 13, 2], [x, 345, 119], accent);
        box([10, 8, 15], [x, 345, 127], pale);
      }
      cable([[-61,345,134],[-61,340,160],[-48,303,161],[-38,288,135]]);
      box([12,48,57],[72,345,78],red);

      // AX21 on the right wall, Ethernet edge facing upward.
      box([36, 135, 260], [159, 178, 0], black);
      for (let i = 0; i < 22; i++) {
        for (const side of [-1, 1])
          box([2, 2, 110], [178, 133+i*4.3, side*66], accent).rotation.x = side*.28;
      }
      for (const z of [-122,-71,71,122])
        box([7, 169, 9], [154, 330, z], black);
      for (let z = -36; z <= 36; z += 18) {
        box([15, 3, 17], [154, 247, z], z === 36 ? blue : orange);
        box([11, 1, 13], [154, 249, z], accent);
      }
      cable([[154,249,18],[154,279,18],[149,298,78],[134,285,149],[91,265,164],[26,288,135]]);
      cable([[154,249,-36],[154,290,-36],[158,304,-137],[58,232,-153],[15,176,-56]], pale);
    } else {
      box([209, 41, 48], [0,55,54], black);
      for (let i = 0; i < 6; i++) {
        const x = (i - 2.5) * 34;
        box([29, 29, 2], [x,55,79], steel);
        for (const dx of [-5,5]) box([2.4,8,1], [x+dx,58,80.5], accent);
        box([4,4,1], [x,48,80.5], accent);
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
    const files = assembly === "rack" ? ["archer-side-mount"] : ["pdu-left-ear", "pdu-right-ear"];
    Promise.all(files.map(async (file, index) => {
      const geometry = await loader.loadAsync(`/assets/models/${file}.stl`);
      if (disposed) {
        geometry.dispose();
        return;
      }
      geometry.center();
      if (assembly === "rack") {
        for (const direction of [-1, 1]) {
          const mesh = new THREE.Mesh(geometry, print);
          mesh.rotation.y = Math.PI / 2;
          mesh.scale.x = -direction;
          mesh.position.set(134, 186, direction * 105);
          scene.add(mesh);
        }
      } else {
        const mesh = new THREE.Mesh(geometry, print);
        // The two STLs have opposite X axes and both lie flange-side up.
        mesh.rotation.y = index === 0 ? Math.PI / 2 : -Math.PI / 2;
        mesh.scale.z = -1;
        mesh.position.set(index === 0 ? -114 : 114, 60, 101);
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
      for (const material of [steel, black, pale, print, accent, orange, led, silver, red, blue]) material.dispose();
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
      {status === "loading" && <p role="status">Loading the printed parts...</p>}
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
