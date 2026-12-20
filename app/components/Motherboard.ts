import type * as THREE from "three";

export const boards = {
  EPYC: ["ASRock EPYC3151D4I-NL", "ASRock’s 170 mm layout with four RDIMMs, AST2500, PCIe and the NL rear I/O. Cooling and the add-in NIC are removed for inspection."],
  M710q: ["ThinkCentre M710q", "B250 platform. The cooler and drive carrier are removed. Rotate underneath to see the SO-DIMM and M.2 bays from the M710q teardown."],
  M910q: ["ThinkCentre M910q", "Q270 platform. This uses the M710q teardown as a layout reference. The exact M910q board revision and underside are unverified."],
  HP: ["ProDesk 600 G3 Mini", "HP service guide, page 52. The socket, SO-DIMM slots, battery and expansion sockets are shown with the cooler and removable modules lifted out."],
} as const;
export type Board = keyof typeof boards;

type Point = [number, number, number];
type Material = THREE.MeshStandardMaterial;
type Parts = {
  box: (size: Point, at: Point, material: Material) => THREE.Mesh;
  disc: (radius: number, at: Point, material: Material, length: number) => THREE.Mesh;
  label: (text: string, width: number, at: Point) => THREE.Mesh;
  mask: Material; copper: Material; pcb: Material; gold: Material; silver: Material; black: Material;
  steel: Material; pale: Material; blue: Material; accent: Material;
};

// Dimensions in mm, origin on the upper copper layer. Component envelopes are visual references.
export function motherboard(model: Board, parts: Parts, mounted = false) {
  const { box, disc, label, pcb, gold, silver, black, steel, pale, blue, accent } = parts;
  const y0 = mounted ? 319 : 0;
  const z0 = mounted ? 31 : 0;
  const server = model === "EPYC";
  const hp = model === "HP";
  const { mask, copper } = parts;
  function block(x: number, z: number, w: number, d: number, h: number, mat: Material, base = 0) {
    return box([w,h,d], [x,y0+base+h/2,z+z0], mat);
  }
  function round(x: number, z: number, r: number, h: number, mat: Material, base = 0) {
    disc(r,[x,y0+base+h/2,z+z0],mat,h).rotation.x = 0;
  }
  function ink(text: string, x: number, z: number, w: number, y = .08) {
    if (!mounted) label(text,w,[x,y+y0,z+z0]).rotation.x = -Math.PI/2;
  }
  function header(x: number,z: number,n: number,rows = 2,mat = black) {
    block(x,z,n*2.54,rows*2.54,2,mat);
    for (let i=0;i<n;i++) for (let j=0;j<rows;j++) {
      const px = x+(i-(n-1)/2)*2.54, pz = z+(j-(rows-1)/2)*2.54;
      block(px,pz,.62,.62,5,gold,2);
      block(px,pz,1.2,1.2,.6,silver,-2.2);
    }
  }
  function chip(x: number,z: number,size: number,pins = 0) {
    block(x,z,size,size,1.5,accent);
    round(x-size*.34,z-size*.34,.35,.1,pale,1.5);
    for (let i=0;i<pins;i++) for (const side of [-1,1]) {
      const offset = (i-(pins-1)/2)*size/(pins+1);
      block(x+offset,z+side*size/2,.28,1.6,.45,silver);
      block(x+side*size/2,z+offset,1.6,.28,.45,silver);
    }
  }
  function capacitor(x: number,z: number) {
    block(x,z,5.5,5.5,1,black);
    round(x,z,2.5,5,silver,1);
    block(x,z,3,.4,.1,steel,6);
    block(x,z,.4,3,.1,steel,6);
  }
  function mount(x: number,z: number) {
    round(x,z,3.2,.2,gold);
    round(x,z,2,.3,accent);
    round(x,z,3.2,.2,silver,-1.8);
  }
  // shortcut: typical passive packages in visible clusters, replace with measured footprints when board files are available.
  function bank(x: number,z: number,cols: number,rows: number) {
    if (mounted) return;
    for (let i=0;i<cols;i++) for (let j=0;j<rows;j++) {
      const type = Math.abs((i*13 + j*19 + i*j + x + z) % 17);
      if (type < 5) continue;
      const px=x+i*2.5,pz=z+j*1.5;
      const width = type<9 ? 1.1 : 1.8;
      block(px,pz,width,.78,.24,silver);
      block(px,pz,width*.61,.72,.45,type===12 ? gold : type<10 ? steel : accent);
      if (type === 16) block(px,pz,1.15,.7,.16,silver,-1.76);
    }
  }
  // Fan-outs suggest the solder-mask finish only. They are not electrical net data.
  function fanout(x: number,z: number,count: number,length: number,dir: number) {
    if (mounted) return;
    for (let j=0;j<count;j++) {
      const dx=x+j*.55;
      const run=length-j*.25;
      for (const base of [.01,-1.65]) {
        block(dx,z+dir*run/2,.21,run,.04,copper,base);
        block(dx+3,z+dir*(run+3),.21,8.5,.04,copper,base).rotation.y=dir*Math.PI/4;
        block(dx+6,z+dir*(run+9),.21,6,.04,copper,base);
        block(dx+6,z+dir*(run+12),.36,.36,.04,steel,base);
      }
    }
  }
  function port(x: number,z: number,w: number,h: number,kind: Material) {
    const dir=Math.sign(z);
    block(x,z,w,13,h,silver);
    block(x,z+dir*6.5,w-1,.5,h-1.5,accent,.75);
    block(x,z+dir*6.8,w-3,.5,1.35,kind,h*.57);
    for(const side of [-1,1]) block(x+side*(w/2-1),z,1.8,4,.65,silver,-2.25);
  }
  block(0,0,170,server ? 170 : 158,1.6,mask,-1.6);
  if (!mounted) {
    for (const x of [-76,-59,-42,-25,-8,9,26,43,60]) {
      for (let j=0;j<12;j++) block(x+j*1.2,-75,.75,1,.25,silver,-1.85);
    }
    for (const x of [-70, -36, 0, 30, 60]) {
      fanout(x,-41,14,25,1);
      fanout(x,65,12,23,-1);
    }
    for (const z of [-52,-18,17,48]) {
      for(let i=0;i<20;i++) {
        block(-72+i*7,z,.7,.7,.14,gold,-1.74);
        block(-72+i*7,z,.4,.4,.18,mask,-1.79);
      }
    }
  }
  if (server) {
    // ASRock manual section 1.4, rotated so the I/O edge faces the viewer.
    fanout(-19,9,20,21,1);
    fanout(20,10,18,30,1);
    block(6,-19,58,56,2,steel,-3.6);
    block(6,-19,40,39,2.1,mask,-3.7);
    for (const [x,z] of [[-78,74],[78,74],[-78,-47],[78,-47]]) mount(x,z);
    for (const [i,x] of [-60,-50,-40,-30].entries()) {
      block(x,-10,6,139,7,i%2 ? pale : blue);
      for (const end of [-79,59]) block(x,end,6,5,13,pale);
      block(x,-10,1.4,133,29,pcb,6);
      for (const side of [-1,1]) {
        for (let j=0;j<9;j++) block(x+side*1.1,-68+j*14.5,1.2,11,13,black,14);
        for (let j=0;j<144;j++) {
          if (!mounted) block(x+side*1.9,-75+j*.91,.7,.45,.4,silver,-2);
        }
      }
    }
    block(6,-19,53,53,2.5,black);
    block(6,-19,44,44,1,silver,2.5);
    if (mounted) {
      block(6,-19,60,60,3,silver,3.5);
      for (let x=-22;x<=34;x+=2) block(x,-19,.85,59,23,steel,6.5);
    }
    ink("AMD EPYC 3151",6,-19,35,3.6);
    for (const x of [-18,30]) for (const z of [-43,5]) mount(x,z);
    chip(69,62,15);
    for(const x of [57,81]) for(let i=0;i<5;i++) {
      block(x,54+i*3,2,1,.3,silver);
      block(x,54+i*3,1,1,.7,accent);
    }
    ink("AST2500",69,62,13,1.55);
    block(77,4,8,89,10,accent);
    block(77,4,2,86,1,black,9.2);
    for (let j=0;j<82;j++) {
      block(77,46-j,1.6,.36,.4,gold,10);
      if (!mounted) for (const x of [75,79]) block(x,46-j,.9,.55,.4,silver,-2);
    }
    ink("PCIE7",76,55,11);
    for (const [z,n] of [[-65,9],[-45,5],[-29,5],[-10,7],[7,5]]) header(67,z,n);
    for (const z of [-32,12,42]) {
      for (let j=0;j<7;j++) block(55+j*1.35,z,.74,1.1,.15,silver,-1.75);
    }
    for (const x of [-22,-13]) header(x,-76,4,1,pale);
    header(-78,68,4,1,pale);
    header(-69,68,4,1);
    for (const [z,columns] of [[-37,4],[-54,2]]) {
      block(-77,z,10,columns*4.2+1,9,pale);
      for (let i=0;i<columns;i++) for(const x of [-79,-75]) {
        const pz=z+4.2*(i-(columns-1)/2);
        block(x,pz,3.25,3.25,.3,accent,9);
        block(x,pz,.9,.9,.5,gold,9.3);
        block(x,pz,1.6,1.6,.7,silver,-2.3);
      }
    }
    header(-77,-70,5,1);
    header(56,-74,2,2,pale);
    header(40,-74,3);
    for (const x of [22,30]) {
      block(x,-71,7,16,8,black);
      block(x,-71,4,13,.6,accent,8);
      for (let k=0;k<7;k++) block(x,-75+k*1.25,1.6,.5,.2,gold,8.6);
    }
    block(1,-74,5,15,6,silver);
    block(1,-74,2,12,.5,accent,6);
    block(51,-58,21,5,3,black);
    for (let k=0;k<40;k++) block(41+k*.5,-56,.25,3,.2,gold,3);
    for (const z of [30,53]) mount(51,z);
    ink("M.2",51,-49,13);
    ink("OCU1",1,-62,11);
    ink("SATA 4 / 5",26,-59,21);
    ink("EPYC3151D4I-NL",9,32,38);
    for (let i=0;i<6;i++) {
      block(-18+i*10,-54,7,7,5,steel);
      capacitor(-18+i*10,-61);
      chip(-18+i*10,-69,5);
    }
    for (const [x,z] of [[42,22],[42,40],[22,58],[-3,62]]) chip(x,z,8,10);
    for (const x of [-18,-9,0,9,18,27]) capacitor(x,17);
    bank(-21,38,20,7);
    bank(-21,70,21,6);
    bank(39,-38,8,13);
    bank(39,-14,7,15);
    bank(59,26,6,15);
    bank(-81,-21,5,30);
    block(-73,55,3,20,3,black);
    disc(9,[-73,y0+10,z0+55],silver,2).rotation.set(0,0,Math.PI/2);
    // NL omits the two X550 jacks shown on the 2T variant.
    block(-56,80,30,13,12,silver);
    block(-56,86.6,17,1,7,blue,2.5);
    for (let i=0;i<15;i++) block(-62+(i%5)*3,87.2,1,1,1,accent,3.6+Math.floor(i/5)*2);
    for (const x of [-68,-44]) disc(2,[x,y0+6,z0+88],steel,4);
    block(-14,78,18,18,32,silver);
    for (const h of [4,12]) {
      block(-14,87.4,14,1,6,accent,h-3);
      block(-14,88,12,1,1.6,blue,h);
    }
    block(-14,87.5,14,1,11,accent,18);
    return;
  }

  // HP service guide p.52 and M710q teardown, front I/O toward +Z.
  const cx=hp?34:36, cz=hp?-31:-30;
  for (const x of [-79,79]) for (const z of [-73,73]) mount(x,z);
  block(cx,cz,48,46,3,black);
  block(cx,cz,36,36,1,pcb,3);
  block(cx,cz,31,31,1,silver,4);
  for (const side of [-1,1]) {
    block(cx+side*21,cz,6,46,2,silver,3);
    block(cx,cz+side*21,38,5,2,silver,3);
    for (const dx of [-29,29]) mount(cx+dx,cz+side*27);
  }
  block(cx+26,cz,1.6,49,1.6,silver,5);
  ink(model==="M710q"?"i5-7500T":"i7-6700T",cx,cz,25,5.15);
  for (let j=0;j<4;j++) {
    const x=12+j*14;
    capacitor(x,-63);
    block(x,-70,7,6,4,steel);
    chip(x+7,-66,4);
  }
  for (const z of [-48,-33,-18,-3]) capacitor(-8,z);
  block(cx,cz,51,47,1.6,steel,-3.2);
  block(cx,cz,32,31,1.7,mask,-3.3);
  for (const dx of [-20,20]) for (const dz of [-18,18]) round(cx+dx,cz+dz,2,1.6,silver,-4);
  for (let i=0;i<12;i++) for(let j=0;j<9;j++) {
    block(cx-12+i*2.2,cz-10+j*2.45,1.7,1,.4,silver,-3.7);
    block(cx-12+i*2.2,cz-10+j*2.45,.92,1,.5,accent,-3.9);
  }
  fanout(-44,6,20,17,1);
  fanout(12,-6,21,15,1);
  const chipset = model==="M710q"?"B250":"Q270";
  chip(-29,-6,18);
  ink(chipset,-29,-6,16,1.6);
  const battery = hp ? -14 : -60;
  round(battery,53,10.5,3,black);
  round(battery,53,9.6,1,silver,3);
  block(battery,53,4,.5,.12,steel,4);
  block(battery,53,.5,4,.12,steel,4);
  for (const side of [-1,1]) block(battery+side*9,53,2,4,1,silver,3.8);
  block(cx+22,cz+22,10,2,2,silver,5);
  block(cx-21,cz-3,4,24,2,steel,5);
  for (const z of [-16,16]) round(cx-21,cz+z,1.6,1.2,black,5);
  port(-66,-76,16,14,black);
  for (const x of hp ? [-43,-26] : [-50,-32,-14,24]) {
    port(x,-76,14,7,blue);
    if (hp) {
      block(x,-76,14,13,7,silver,7);
      block(x,-82.5,13,1,5,accent,8);
      block(x,-83,11,1,1.5,blue,10);
    }
  }
  for (const x of hp ? [41,65] : [5,44]) port(x,-76,16,7,black);
  if (!hp) port(65,-76,13,6,gold);
  for (const [x,z] of [[-50,-40],[-65,13],[-38,28],[-76,-16]]) chip(x,z,7,9);
  header(-68,-52,4,1,pale);
  header(-21,-58,4,1,pale);
  header(-40,-56,5,1);
  for (const x of [-58,-28]) mount(x,-34);
  bank(-78,-30,8,5);
  bank(-64,-16,9,15);
  bank(-52,7,14,4);
  bank(-30,-49,5,8);
  bank(-79,24,12,9);
  bank(-26,22,8,9);
  bank(68,-49,5,26);
  if (hp) {
    for (const z of [28,44]) {
      block(34,z,68,6,5,black);
      block(34,z,65,2,.5,accent,5);
      for(let i=0;i<130;i++) block(2+i*.49,z,.27,1.8,.24,gold,5.5);
      for (const x of [1,67]) block(x,z+5,2,12,1,silver,5);
    }
    for (const x of [-69,-36]) {
      block(x,54,22,6,4,black);
      for(let i=0;i<42;i++) block(x-10+i*.48,51,.26,2,.25,gold,4);
    }
    ink("WLAN",-69,63,15);
    ink("SSD",-36,63,14);
    ink("DIMM3    DIMM1",34,59,35);
    for (const x of [-1,20]) port(x,77,14,7,blue);
    port(-21,77,10,5,accent);
    for (const x of [39,51]) block(x,77,8,12,7,accent);
    for (const [x,z] of [[-58,-7],[-40,-48],[-72,2],[-26,-64]]) capacitor(x,z);
    bank(-4,-54,2,34);
    bank(-79,40,17,4);
    bank(-66,62,12,6);
    for (const [x,z,n] of [[-74,-46,4],[-47,-56,3],[-9,66,3],[-39,69,3]]) header(x,z,n,1,pale);
    for (const [x,z] of [[-60,-55],[-12,-53],[-67,34],[-54,65],[75,-40]]) chip(x,z,4,5);
    ink("SATA1",-51,-58,12);
    ink("CPU FAN",-21,-52,16);
    bank(5,64,20,4);
  } else {
    // The Tiny memory and M.2 access door faces the underside.
    for (const z of [-51,-8]) {
      block(36,z,70,5,5,black,-6.6);
      block(36,z+13,67,27,1.3,pcb,-6);
      for(let j=0;j<8;j++) block(8+j*8,z+14,6,11,1.4,accent,-7.4);
      for(let i=0;i<130;i++) block(4+i*.49,z,.25,3,.3,gold,-6.9);
    }
    block(-46,9,25,6,5,black,-6.6);
    block(-46,-29,22,78,1.5,pcb,-6);
    for (let j=0;j<3;j++) block(-46,-12-j*21,17,16,1.4,accent,-7.4);
    round(-46,-66,2,1.8,silver,-7.8);
    block(-58,14,23,4,3,black);
    for (const x of [-22,-5]) port(x,76,14,7,blue);
    for (const x of [-53,-39]) block(x,76,7,11,6,black);
    for (const x of [5,57]) for (const z of [5,58]) mount(x,z);
    for (const x of [16,37,58]) chip(x,37,8,8);
    bank(6,12,23,10);
    bank(7,48,24,9);
    header(1,37,4);
    header(-15,60,4,1,pale);
    ink("ThinkCentre "+model,33,70,47);
  }
}
