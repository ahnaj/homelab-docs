"use client";

import { boards, motherboard, type Board } from "./Motherboard";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { STLLoader } from "three/addons/loaders/STLLoader.js";

type Assembly = "rack" | "pdu";

export function RackModel({ assembly, label }: { assembly: Assembly; label: string }) {
  const [view, setView] = useState<Board | "rack">("rack");
  const inspect = view !== "rack";
  const host = useRef<HTMLDivElement>(null);
  const orbit = useRef<OrbitControls | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    const element = host.current!;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      setStatus("error");
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = .94;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.autoUpdate = false;
    renderer.domElement.setAttribute("aria-hidden", "true");
    element.append(renderer.domElement);

    const scene = new THREE.Scene();
    const room = new RoomEnvironment();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const studio = pmrem.fromScene(room, .04, .1, 100, { size: 128 });
    scene.environment = studio.texture;
    scene.environmentIntensity = .36;
    room.dispose();
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(38, 1, 1, 2000);
    if (inspect) camera.position.set(24, 327, 103);
    else if (assembly === "rack") camera.position.set(375, 405, 730);
    else camera.position.set(148, 161, 395);
    const controls = new OrbitControls(camera, renderer.domElement);
    orbit.current = controls;
    controls.target.set(assembly === "rack" ? 24 : 0, assembly === "rack" ? 205 : 55, 0);
    if (inspect) controls.target.set(0, 3, 0);
    controls.minDistance = inspect ? 18 : 165;
    controls.maxDistance = 1200;
    controls.enablePan = inspect;
    controls.update();
    controls.saveState();

    const key = new THREE.DirectionalLight(0xffedd6, 2.7);
    key.position.set(-310, 690, 410);
    key.target.position.copy(controls.target);
    key.castShadow = true;
    const extent = inspect ? 145 : assembly === "rack" ? 348 : 205;
    key.shadow.mapSize.setScalar(1024);
    Object.assign(key.shadow.camera, {
      left: -extent, right: extent, top: extent, bottom: -extent, near: 100, far: 1250,
    });
    key.shadow.camera.updateProjectionMatrix();
    key.shadow.normalBias = .65;
    key.shadow.bias = -.0002;
    key.shadow.radius = 4;
    scene.add(key, key.target);
    const rim = new THREE.DirectionalLight(0xc1e0ff, 1.65);
    rim.position.set(200, 95, -180);
    scene.add(rim);
    if (inspect) {
      const underside = new THREE.DirectionalLight(0xe2ecff, 2.6);
      underside.position.set(-1,-3,-1);
      scene.add(underside);
    }

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(2400,2400),
      new THREE.ShadowMaterial({ opacity: .31 }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -.15;
    floor.receiveShadow = true;
    if (!inspect) scene.add(floor);
    else { floor.geometry.dispose(); floor.material.dispose(); }

    // A small mipmapped grain keeps layer lines from shimmering at rack scale.
    const grain = new Uint8Array(256 * 256);
    for (let i = 0; i < grain.length; i++)
      grain[i] = (i & 256 ? 138 : 85) + ((i * 16807 ^ (i * i >> 4)) & 63);
    const texture = new THREE.DataTexture(grain, 256, 256, THREE.RedFormat);
    texture.generateMipmaps = true;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.needsUpdate = true;

    const steel = new THREE.MeshStandardMaterial({ color: 0x707782, metalness: .82, roughness: .34 });
    const black = new THREE.MeshStandardMaterial({ color: 0x30333a, roughness: .43, metalness: .25 });
    const pale = new THREE.MeshStandardMaterial({ color: 0xacaaa6, roughness: .72, bumpMap: texture, bumpScale: .18 });
    const print = new THREE.MeshStandardMaterial({ color: 0x29ae57, roughness: .6, bumpMap: texture, bumpScale: .14 });
    const accent = new THREE.MeshStandardMaterial({ color: 0x101114, roughness: .6 });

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
    const orange = new THREE.MeshStandardMaterial({ color: 0xff621c, roughness: .43 });
    const led = new THREE.MeshBasicMaterial({ color: 0xbcff45 });
    const silver = new THREE.MeshStandardMaterial({ color: 0xe2e3e5, metalness: .9, roughness: .26 });
    const height = assembly === "rack" ? 310 : 110;
    if (!inspect) for (const x of [-118, 118]) {
      for (const side of [-1, 1]) {
        const z = side * 117;
        for (const dx of [-6.75, 6.75])
          box([4.5, height, 16], [x + dx, height / 2, z], steel);
        for (let y = 3; y < height; y += 15)
          box([9, 6, 16], [x, y, z], steel);
        box([18, 7, 16], [x, height - 3.5, z], steel);
      }
      for (const y of [5, height - 5]) box([18, 10, 218], [x, y, 0], steel);
    }
    if (!inspect) for (const z of [-117, 117]) box([218, 10, 16], [0, 5, z], steel);

    type Point = [number, number, number];
    function cable(points: Point[], material = orange) {
      const path = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
      scene.add(new THREE.Mesh(new THREE.TubeGeometry(path, 48, 2, 8), material));
    }
    const chrome = new THREE.MeshStandardMaterial({
      color: 0xf3f4f6, metalness: 1, roughness: .19, envMapIntensity: 2.6,
    });
    const white = new THREE.MeshStandardMaterial({color: 0xf2f0e9, roughness: .69, bumpMap: texture, bumpScale: .14});
    function screw(x: number, y: number, z: number) {
      disc(5.9, [x,y,z+.5], steel);
      const head = new THREE.Mesh(new THREE.SphereGeometry(5,24,12), chrome);
      head.scale.z = .52;
      head.position.set(x,y,z+1);
      scene.add(head);
      for (const angle of [.4, .4 + Math.PI / 2])
        box([5.1,1,.5],[x,y,z+3.43],accent).rotation.z = angle;
    }
    function panel(y: number, h: number, open = false) {
      if (!open) rounded([254, h, 4], [0, y, 127], 1.8, pale);
      for (const x of [-118,118]) for (const dy of h < 25 ? [0] : [-1,1])
        screw(x, y + dy * (h / 2 - 7), 129);
    }

    const pcb = new THREE.MeshStandardMaterial({ color: 0x24523f });
    const gold = new THREE.MeshStandardMaterial({ color: 0xffac32 });
    const glass = new THREE.MeshStandardMaterial({ color: 0xdce7ef, roughness: .17, transparent: true, opacity: .62 });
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
      return mesh;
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
    function plug(x: number, y: number, z: number) {
      box([11, 9, 16], [x, y, z], glass);
      box([5, 1, 12], [x, y + 5, z + 1], glass).rotation.x = -.18;
      for (let i = 0; i < 4; i++) disc(3.3 - i * .25, [x, y, z + 7 + i], orange, 1.1);
      for (let dx = -3.5; dx <= 3.5; dx++) box([.55, 1, 6], [x + dx, y - 3, z - 4], gold);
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

    const mask = new THREE.MeshStandardMaterial({color: view === "HP" ? 0x10284c : 0x16472e, roughness: .5});
    const copper = new THREE.MeshStandardMaterial({color: view === "HP" ? 0x1e3b60 : 0x28573c, roughness: .48});
    const parts = {box, disc, label, pcb, gold, silver, black, steel, pale, blue, accent, mask, copper};
    if (view !== "rack") {
      motherboard(view, parts);
    } else if (assembly === "rack") {
      for (const side of [-1,1]) {
        box([218,10,12],[0,305,side*103],steel);
        box([218,10,12],[0,5,side*103],steel);
      }
      // The switch occupies the top unit, with two half-unit panels below.
      for (const y of [109, 153.5, 198]) {
        const hp = y === 153.5;
        const front = 130;
        const depth = hp ? 175 : 182.9;
        const rear = front - depth;
        panel(y, 44, true);
        if (!hp) {
          // The Tiny tray has 14.9 x 16.6 mm openings centered 101.2 mm from its midline.
          const x = -101.2, jack = y - 9.2;
          rounded([16.5,18,27], [x,jack,119], 1, orange);
          box([12,10,1], [x,jack,133], accent);
          plug(x,jack,141);
          const port = y === 198 ? -86 : -70;
          plug(port,288,142);
          cable([[x,jack,149],[x-4,jack-5,170],[x-12,jack+8,187],
            [port-7,264,182],[port,288,151]]);
          // A separate patch lead runs inside the rack from the coupler to the PC.
          cable([[x,jack,106],[x,y,73],[x,y,-42],[x,y,-83],
            [-70,y-4,-86],[-66,y-4,rear-9]]);
          box([11,9,14],[-66,y-4,rear-6],glass);
        }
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
          rounded([178, 34, 2], [0, y, front], 1, black);
          const grille = new THREE.CylinderGeometry(1.22,1.22,.75,10);
          for (let row=0; row<8; row++) for (let col=0; col<20; col++) {
            const hole = new THREE.Mesh(grille, accent);
            hole.rotation.x = Math.PI/2;
            hole.position.set(13+col*3.7+(row%2)*1.85,y-13+row*3.65,front+1);
            scene.add(hole);
          }
          for (let x=-76; x<5; x+=5) box([2,.55,7],[x,y+17,front-6],accent);
          rounded([6, 20, 2], [8, y - 5, front + 1], 1, red);
          label("ThinkCentre", 34, [46, y + 8, front + 2]);
          disc(4, [-76, y + 2, front + 1], steel);
          box([2, 1, 1], [-67, y + 2, front + 1], led);
          for (const x of [-54,-43]) disc(2.2, [x, y - 4, front + 1], steel);
          for (const x of [-26,-8]) usb(x, y - 4, front + 1);
        }
        // Left and right reverse when looking at the rear of the rack.
        for (const x of hp ? [67,41] : [44,5]) {
          box([17, 6, 2], [x,y-5,rear], silver);
          box([15, 4, 1], [x,y-5,rear-1], accent);
        }
        if (hp) {
          for (const x of [-43,-26]) for (const dy of [-5,5]) usb(x,y+dy,rear,-1);
          disc(4,[-79,y-3,rear],accent);
        } else {
          for (const x of [24,-14,-32,-50]) usb(x,y-5,rear,-1);
          box([13,6,2],[65,y-5,rear],gold);
          box([10,3,1],[65,y-5,rear-1],accent);
          disc(3,[-80,y-5,rear],steel,6);
        }
        ethernet(-66,y-4,rear,-1);
        for (let x=18;x<76;x+=5) box([3,9,1],[x,y+7,rear],accent);
      }

      panel(231.5, 22);
      panel(254, 22, true);
      panel(288, 41);
      // The JetStream is installed backwards so the patch leads face the aisle.
      rounded([209, 26, 126], [0, 288, 69], 1.4);
      label("tp-link", 44, [77,288,5], true);
      for (let i = 0; i < 8; i++) {
        const x = i * 26 - 91, port = 26 - i * 16;
        rounded([18, 17, 4], [x, 231.5, 131], 1, gold);
        box([13, 11, 1], [x, 231.5, 133], accent);
        box([6, 3, 1], [x, 225.5, 133], accent);
        ethernet(port, 288, 133);
        for (const dy of [-3,3]) box([2,1.5,1], [port,288+dy,6], [0,2,6,7].includes(i) ? led : steel);
      }
      plug(26,288,142);
      for (const x of [60, 82]) {
        box([18, 13, 2], [x, 288, 132], steel);
        box([16, 11, 1], [x, 288, 133], accent);
      }
      for (const side of [-1,1]) for (let z=18;z<114;z+=4)
        box([1,16,2], [side*104.5,288,z], accent);
      plug(-6,288,142);
      plug(-39,231.5,141);
      cable([[-6,288,151],[-6,278,173],[-39,217,183],[-39,231.5,150]]);

      motherboard("EPYC", parts, true);
      for (const x of [-102,102]) {
        box([10,10,168],[x,344,0],pale);
        for (const sign of [-1,1]) box([10,42,12],[x,328,sign*94],pale).rotation.x=-sign*.62;
      }
      fan(21,103,1);
      box([2,64,85],[77,351,65],pcb);
      box([19,79,2],[76,353,116],silver);
      ethernet(76,345,118);
      for (let z=60;z<98;z+=4) box([13,29,2],[85,349,z],red);
      for (const x of [-14,76]) plug(x,343,127);
      for (const x of [-13,13]) plug(x,231.5,141);
      cable([[-14,343,129],[-22,338,159],[-91,298,188],[-72,208,198],[-13,215,170],[-13,231.5,148]]);
      cable([[76,343,129],[76,338,172],[27,259,205],[-7,185,209],[12,189,183],[13,231.5,148]]);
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
      cable([[154,258,-36],[154,290,-36],[158,304,-137],[104,206,-160],[99,67,-135],[82,26,-77],[-66,149.5,-117],[-66,149.5,-46]], pale);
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
        screw(x,y,129);
      }
      cable([[90,55,31],[90,55,8],[61,47,-25],[29,18,-89],[39,4,-142],[64,3,-153]],black);
      rounded([25,15,18],[76,8,-153],4);
      for (const dz of [-5,5]) box([12,5,1.6],[94,8,-153+dz],silver);
      disc(2,[94,4,-153],silver,12).rotation.set(0,0,Math.PI/2);

    }

    // Instance repeated slots and connectors, and merge the other fixed fittings.
    const batches = new Map<THREE.Material, THREE.Mesh[]>();
    for (const part of scene.children) {
      if (!(part instanceof THREE.Mesh) || part === floor || part.material.map) continue;
      if (!batches.has(part.material)) batches.set(part.material, []);
      batches.get(part.material)!.push(part);
      part.updateMatrix();
    }
    for (const [material, parts] of batches) {
      const boxes = parts.filter(part => part.geometry === cube);
      if (boxes.length) {
        const batch = new THREE.InstancedMesh(cube, material, boxes.length);
        boxes.forEach((part, i) => batch.setMatrixAt(i, part.matrix));
        batch.castShadow = batch.receiveShadow = !material.transparent;
        scene.remove(...boxes);
        scene.add(batch);
      }
      const fittings = parts.filter(part => part.geometry !== cube);
      if (!fittings.length) continue;
      const surfaces = fittings.map(part => {
        const geometry = part.geometry.index ? part.geometry.toNonIndexed() : part.geometry.clone();
        return geometry.applyMatrix4(part.matrix);
      });
      const combined = new THREE.Mesh(mergeGeometries(surfaces), material);
      combined.castShadow = combined.receiveShadow = true;
      scene.remove(...fittings);
      scene.add(combined);
      surfaces.forEach(surface => surface.dispose());
      fittings.forEach(part => part.geometry.dispose());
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
    const files = inspect ? [] : assembly === "rack"
      ? ["archer-side-mount","lenovo-tray","hp-tray","filler","lid-vented","lid-solid"]
      : ["pdu-left-ear", "pdu-right-ear"];
    Promise.all(files.map(async (file, index) => {
      const geometry = await loader.loadAsync(`/assets/models/${file}.stl`);
      if (disposed) {
        geometry.dispose();
        return;
      }
      geometry.center();
      function place(material: THREE.Material, position: Point, rotation: Point) {
        const part = new THREE.Mesh(geometry, material);
        part.position.set(...position);
        part.rotation.set(...rotation);
        part.castShadow = part.receiveShadow = true;
        scene.add(part);
      }
      if (file === "lenovo-tray" || file === "hp-tray") {
        const hp = file === "hp-tray";
        for (const y of hp ? [153.5] : [109,198])
          place(hp ? white : pale, [0,y,hp ? 77.5 : 34], [Math.PI,0,0]);
      } else if (file === "filler") {
        place(white,[0,254,127.5],[0,0,0]);
      } else if (file.startsWith("lid-")) {
        const top = file === "lid-vented";
        // The interlocking tab extends 4.83 mm beyond each 97 mm plate.
        for (const side of [-1,1]) {
          const flip = top ? side < 0 : side > 0;
          place(top ? white : black, [0,top ? 311.8 : 1.8,side*46.2],
            [top ? -Math.PI/2 : Math.PI/2,0,flip ? Math.PI : 0]);
        }
      } else if (assembly === "rack") {
        for (const direction of [-1, 1]) {
          const mesh = new THREE.Mesh(geometry, print);
          mesh.castShadow = mesh.receiveShadow = true;
          mesh.rotation.y = Math.PI / 2;
          mesh.scale.x = -direction;
          mesh.position.set(134, 186, direction * 105);
          scene.add(mesh);
        }
      } else {
        const mesh = new THREE.Mesh(geometry, print);
        mesh.castShadow = mesh.receiveShadow = true;
        // The two STLs have opposite X axes and both lie flange-side up.
        mesh.rotation.y = index === 0 ? Math.PI / 2 : -Math.PI / 2;
        mesh.scale.z = -1;
        mesh.position.set(index === 0 ? -114 : 114, 60, 101);
        scene.add(mesh);
      }
    })).then(() => {
      if (!disposed) {
        // Only the camera moves after the STL files load.
        renderer.shadowMap.needsUpdate = true;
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
      for (const material of [steel, black, pale, print, accent, orange, led, silver, red, blue, pcb, gold, glass, mask, copper, chrome, white]) material.dispose();
      for (const decal of decals) { decal.map?.dispose(); decal.dispose(); }
      texture.dispose();
      if (!inspect) floor.material.dispose();
      key.shadow.dispose();
      studio.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [assembly, view, inspect]);

  function flipBoard() {
    const controls = orbit.current;
    if (!controls) return;
    const { position } = controls.object;
    const distance = position.distanceTo(controls.target);
    const side = position.y >= controls.target.y ? -1 : 1;
    position.copy(controls.target).addScaledVector(new THREE.Vector3(0, side, .18).normalize(), distance);
    controls.update();
  }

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
    <figure className="rack-model" aria-label={inspect ? boards[view][0] : label}>
      {assembly === "rack" && <div className="rack-model-controls board-picker" role="group" aria-label="Inspect hardware">
        {(["rack", "EPYC", "M710q", "M910q", "HP"] as const).map(id =>
          <button type="button" key={id} aria-pressed={view === id}
            onClick={() => { if (view !== id) { setStatus("loading"); setView(id); } }}>
            {id === "rack" ? "Full rack" : id === "EPYC" ? "EPYC" : id === "HP" ? "ProDesk" : id}
          </button>)}
      </div>}
      {inspect && <p className="board-note" role="status"><strong>{boards[view][0]}</strong> {boards[view][1]} Small components, solder pads and traces are illustrative. Exact placement and counts are unverified.</p>}
      <div ref={host} className="rack-model-view" />
      {status === "loading" && <p role="status">Loading the printed parts...</p>}
      {status === "error" && <p role="status">3D preview unavailable. See the original model on MakerWorld.</p>}
      <figcaption>
        <span>{inspect ? "Right-drag or use two fingers to pan." : "Green highlights the printed mounts."} Drag to orbit or scroll to zoom.</span>
        <div className="rack-model-controls">
          {inspect && <button type="button" disabled={status !== "ready"} onClick={flipBoard}>Flip board</button>}
          <button type="button" disabled={status !== "ready"} onClick={() => turn(-1)}>Rotate left</button>
          <button type="button" disabled={status !== "ready"} onClick={() => turn(1)}>Rotate right</button>
          <button type="button" disabled={status !== "ready"} onClick={() => orbit.current?.reset()}>Reset view</button>
        </div>
      </figcaption>
    </figure>
  );
}
