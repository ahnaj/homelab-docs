"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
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

    const steel = new THREE.MeshStandardMaterial({ color: 0x50535b, metalness: 0.4, roughness: 0.55 });
    const black = new THREE.MeshStandardMaterial({ color: 0x272b32, roughness: 0.65 });
    const pale = new THREE.MeshStandardMaterial({ color: 0xc6c8c6, roughness: 0.8 });
    const print = new THREE.MeshStandardMaterial({ color: 0x69e888, roughness: 0.55 });
    const accent = new THREE.MeshStandardMaterial({ color: 0x090b10, roughness: 0.8 });

    const cube = new THREE.BoxGeometry();
    function box(size: [number, number, number], at: [number, number, number], material: THREE.Material = steel) {
      const mesh = new THREE.Mesh(cube, material);
      mesh.scale.set(...size);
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

    const pcb = new THREE.MeshStandardMaterial({ color: 0x24523f });
    const gold = new THREE.MeshStandardMaterial({ color: 0xffac32 });
    const glass = new THREE.MeshStandardMaterial({ color: 0xa9bdc7, transparent: true, opacity: .68 });
    const decals: THREE.MeshBasicMaterial[] = [];

    function rounded(size: Point, at: Point, radius: number, material = black) {
      const mesh = new THREE.Mesh(new RoundedBoxGeometry(...size, 2, radius), material);
      mesh.position.set(...at);
      scene.add(mesh);
      return mesh;
    }
    function disc(radius: number, at: Point, material = accent, length = 1) {
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, length, 24), material);
      mesh.rotation.x = Math.PI / 2;
      mesh.position.set(...at);
      scene.add(mesh);
      return mesh;
    }
    function label(text: string, width: number, at: Point, reverse = false) {
      const canvas = document.createElement("canvas");
      canvas.width = 512;
      canvas.height = 80;
      const ctx = canvas.getContext("2d")!;
      ctx.fillStyle = "#dce3eb";
      ctx.font = "bold 64px Arial";
      ctx.textAlign = "center";
      ctx.fillText(text, 256, 62, 500);
      const map = new THREE.CanvasTexture(canvas);
      const ink = new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false });
      decals.push(ink);
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, width / 6.4), ink);
      mesh.position.set(...at);
      if (reverse) mesh.rotation.y = Math.PI;
      scene.add(mesh);
    }
    function usb(x: number, y: number, z: number, direction = 1) {
      box([14, 6, 1], [x, y, z], silver);
      box([12.5, 5, 1], [x, y, z + direction * .3], accent);
      box([11, 1.4, 1], [x, y + 1, z + direction * .6], blue);
    }
    function ethernet(x: number, y: number, z: number, direction = 1) {
      box([15.8, 14, 2], [x, y, z], silver);
      box([13, 10, 1], [x, y - 1, z + direction], accent);
      box([6, 3, 1], [x, y + 4, z + direction], accent);
      for (const dx of [-5, 5]) box([3, 1.5, 1], [x + dx, y + 5, z + direction], dx < 0 ? led : gold);
    }
    function fan(x: number, z: number, direction: number) {
      const y = 356;
      for (const sign of [-1, 1]) {
        box([80, 5, 25], [x, y + sign * 37.5, z], black);
        box([5, 70, 25], [x + sign * 37.5, y, z], black);
        for (const dx of [-35, 35]) disc(2.3, [x + dx, y + sign * 35, z + direction * 12.5]);
      }
      const ring = new THREE.Mesh(new THREE.TorusGeometry(36, 2.2, 8, 48), black);
      ring.position.set(x, y, z + direction * 10);
      scene.add(ring);
      const profile = new THREE.Shape();
      profile.moveTo(-7, 10);
      profile.bezierCurveTo(-23, 22, -10, 36, 11, 33);
      profile.quadraticCurveTo(1, 27, 7, 11);
      profile.lineTo(-7, 10);
      const blade = new THREE.ExtrudeGeometry(profile, { depth: 1, bevelEnabled: false });
      for (let i = 0; i < 5; i++) {
        const vane = new THREE.Mesh(blade, black);
        vane.position.set(x, y, z);
        vane.rotation.set(0, .44, i * Math.PI * 2 / 5, "ZYX");
        scene.add(vane);
      }
      disc(14, [x, y, z], black, 21);
      disc(11, [x, y, z + direction * 11], accent);
      label("ARCTIC", 20, [x, y, z + direction * 12], direction < 0);
    }

    if (assembly === "rack") {
      // Front faces point toward +Z. The lower Tiny sits farther back in its tray.
      for (const y of [121, 165, 209]) {
        const hp = y === 165;
        const front = y === 121 ? 91 : 132;
        const depth = hp ? 175 : 182.9;
        const rear = front - depth;
        if (y !== 121) panel(y, 43);
        else {
          for (const x of [-109,109]) box([36,43,4],[x,y,127],pale);
          for (const dy of [-19,19]) box([182,5,4],[0,y+dy,127],pale);
        }
        box([214, 3, 218], [0, y - 19, 16], pale);
        rounded([hp ? 177 : 179, hp ? 34 : 34.5, depth], [0, y, front - depth / 2], 2.5);
        if (hp) {
          rounded([176, 17, 4], [0, y - 8, front], 2, silver);
          for (let x = -82; x <= 82; x += 5)
            box([2.6, 17, 1], [x, y + 8, front], accent).rotation.z = -.65;
          disc(6, [-74, y - 8, front + 2], black);
          label("hp", 17, [-74, y - 8, front + 2.6]);
          rounded([9, 3, 1], [-21, y - 8, front + 2], 1, accent);
          for (const x of [-1, 20]) usb(x, y - 8, front + 2);
          for (const x of [39, 51]) disc(2.4, [x, y - 8, front + 2]);
          rounded([15, 7, 2], [73, y - 8, front + 2], 1, steel);
          disc(1.2, [77, y - 8, front + 3], silver);
        } else {
          rounded([178, 34, 2], [0, y, front], 1, accent);
          for (let x = 14; x < 87; x += 4)
            for (let dy = -13; dy < 15; dy += 4)
              box([2.7, 2.7, 1], [x, y + dy, front + 1], black);
          rounded([6, 20, 2], [8, y - 5, front + 1], 1, red);
          label("ThinkCentre", 34, [46, y + 8, front + 2]);
          disc(4, [-76, y + 2, front + 1], steel);
          box([2, 1, 1], [-67, y + 2, front + 1], led);
          for (const x of [-54,-43]) disc(2.2, [x, y - 4, front + 1], steel);
          for (const x of [-26,-8]) usb(x, y - 4, front + 1);
        }
        for (const x of [-45,-20]) box([17, 6, 2], [x,y-4,rear], accent);
        for (const x of [27,44]) for (const dy of [-5,5]) usb(x,y+dy,rear,-1);
        ethernet(64,y,rear,-1);
        disc(4,[80,y,rear],accent);
        for (let x=-74;x<-25;x+=5) box([2,8,1],[x,y+8,rear],accent).rotation.z=-.4;
      }

      panel(243, 23);
      panel(261, 11);
      for (let x = -104; x <= 104; x += 8)
        box([4, 7, 1], [x, 261, 130], black).rotation.z = .44;
      panel(288, 41);
      // The JetStream is installed backwards so the patch leads face the aisle.
      rounded([209, 26, 126], [0, 288, 69], 1.4);
      label("tp-link", 44, [77,288,5], true);
      for (let i = 0; i < 8; i++) {
        const x = i * 26 - 91, port = 26 - i * 16;
        rounded([18, 17, 4], [x, 243, 131], 1, gold);
        box([13, 11, 1], [x, 243, 133], accent);
        box([6, 3, 1], [x, 237, 133], accent);
        ethernet(port, 288, 133);
        for (const dy of [-3,3]) box([2,1.5,1], [port,288+dy,6], [0,2,6,7].includes(i) ? led : steel);
      }
      for (const x of [60, 82]) {
        box([18, 13, 2], [x, 288, 132], steel);
        box([16, 11, 1], [x, 288, 133], accent);
      }
      for (const side of [-1,1]) for (let z=18;z<114;z+=4)
        box([1,16,2], [side*104.5,288,z], accent);
      for (const [port, patch] of [[-86,-91],[-70,-65],[-6,-39]]) {
        box([11, 9, 16], [port, 288, 142], glass);
        box([11, 9, 16], [patch, 243, 141], glass);
        cable([[port,288,145],[port,278,173],[patch,227,183],[patch,243,144]]);
      }

      box([222, 5, 242], [0, 312, 0], pale);
      box([170, 2, 170], [0, 318, 31], pcb);
      for (const x of [-102,102]) {
        box([10,10,168],[x,344,0],pale);
        for (const sign of [-1,1]) box([10,42,12],[x,328,sign*94],pale).rotation.x=-sign*.62;
      }
      // Four DIMMs run perpendicular to the I/O edge on the EPYC Mini-ITX board.
      for (const x of [-62,-52,-42,-32]) {
        box([4,7,140],[x,322,21],accent);
        box([1.5,26,133],[x,337,21],pcb);
        for (let z=-37;z<85;z+=16) box([3,14,11],[x,338,z],black);
      }
      for (let z=3;z<64;z+=3) box([58,26,1.5],[7,332,z],steel);
      for (const x of [-75,75]) for (const z of [-44,104]) disc(3,[x,319,z],silver,6).rotation.x=0;
      box([32,14,15],[-76,327,110],silver);
      rounded([21,9,2],[-76,327,118],1,accent);
      for (const dx of [-13,13]) disc(2,[-76+dx,327,119],silver);
      box([18,33,16],[-50,336,110],silver);
      usb(-50,324,119);
      usb(-50,332,119);
      ethernet(-50,345,119);
      fan(0,103,1);
      box([2,64,85],[63,351,65],pcb);
      box([19,79,2],[58,353,116],silver);
      ethernet(58,345,118);
      for (let z=60;z<98;z+=4) box([13,29,2],[71,349,z],red);
      for (const x of [-50,58]) box([11,9,16],[x,345,128],glass);
      for (const x of [-13,13]) box([11,9,17],[x,243,141],glass);
      cable([[-50,345,129],[-52,338,159],[-91,298,188],[-72,208,198],[-13,215,170],[-13,243,138]]);
      cable([[58,345,129],[58,338,172],[27,259,205],[-7,185,209],[12,189,183],[13,243,139]]);
      rounded([160,74,41],[-26,352,-77],2);
      for (let x=-97;x<40;x+=5) box([2,20,1],[x,368,-98],accent);
      label("APEVIA", 58, [-22,341,-98],true);
      for (let y=324;y<386;y+=12) box([9,10,14],[-104,y,-101], y===324 ? red : accent);
      fan(67,-110,-1);

      // AX21 Ethernet edge faces up. The outer cover has a raised angular insert.
      rounded([37, 134.5, 261.1], [159.5, 178, 0], 5);
      for (let i=0;i<26;i++) for (const side of [-1,1])
        box([2,2,106],[178,132+i*3.7,side*68],accent).rotation.x=side*.32;
      const cover = new THREE.Shape();
      cover.moveTo(-121,62);
      cover.lineTo(25,62);
      cover.lineTo(41,8);
      cover.lineTo(6,-42);
      cover.closePath();
      const insert = new THREE.Mesh(new THREE.ExtrudeGeometry(cover,{ depth:3, bevelEnabled:false }),accent);
      insert.rotation.y=Math.PI/2;
      insert.position.set(179,178,0);
      scene.add(insert);
      for (const z of [-92,-48,48,92]) {
        const base=disc(5,[155,248,z],black,15);
        base.rotation.x=0;
        rounded([7,155,12],[155,332,z],3,accent);
      }
      for (let z = -36; z <= 36; z += 18) {
        box([15, 3, 17], [154, 246, z], z === 36 ? blue : orange);
        box([11, 1, 13], [154, 248, z], accent);
      }
      for (const z of [-36,18]) box([11,18,12],[154,256,z],glass);
      for (let z=-30; z<=30; z+=12) box([2,1,2],[169,111,z],led);
      cable([[154,258,18],[154,279,18],[149,298,78],[134,285,149],[91,265,164],[26,288,135]]);
      cable([[154,258,-36],[154,290,-36],[158,304,-137],[104,206,-160],[100,92,-154],[132,22,-182]], pale);
    } else {
      rounded([209, 41, 48], [0,55,54], 2);
      for (let i = 0; i < 6; i++) {
        const x = (i - 2.5) * 34;
        rounded([30, 31, 3], [x,55,79], 1.4, steel);
        for (const dx of [-5,5]) rounded([dx<0?2.8:2,8,1], [x+dx,59,81], .6, accent);
        disc(2.6, [x,49,81]);
        box([5,2,1], [x,48,81], accent);
      }
      for (const x of [-117,117]) for (const y of [39,71]) {
        disc(5,[x,y,130],silver,3);
        box([6,1,1],[x,y,132],accent);
      }
      cable([[90,55,31],[90,55,8],[61,47,-25],[29,18,-89],[39,14,-142]],black);
    }

    // Batch the repeated grille slots and connector details by material.
    const batches = new Map<THREE.Material, THREE.Mesh[]>();
    for (const child of scene.children) {
      if (!(child instanceof THREE.Mesh) || child.geometry !== cube) continue;
      if (!batches.has(child.material)) batches.set(child.material, []);
      batches.get(child.material)!.push(child);
    }
    for (const [material, parts] of batches) {
      const batch = new THREE.InstancedMesh(cube, material, parts.length);
      parts.forEach((part, i) => {
        part.updateMatrix();
        batch.setMatrixAt(i, part.matrix);
        scene.remove(part);
      });
      scene.add(batch);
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
        if (object instanceof THREE.InstancedMesh) object.dispose();
        if (object instanceof THREE.Mesh) geometries.add(object.geometry);
      });
      geometries.forEach(geometry => geometry.dispose());
      for (const material of [steel, black, pale, print, accent, orange, led, silver, red, blue, pcb, gold, glass]) material.dispose();
      for (const decal of decals) { decal.map?.dispose(); decal.dispose(); }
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
