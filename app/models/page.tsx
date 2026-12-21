import { Panel } from "../components/Panel";
import { RackModel } from "../components/RackModel";

export default function Models() {
  return <>
    <div className="page-title">
      <p className="eyebrow">FABRICATION / CAD</p>
      <h1>3D MODELS</h1>
      <p>The 10-inch Mod10 rack, modeled from installation photos and manufacturer drawings. The green mounts use the original print files. The equipment and cabling are illustrative.</p>
    </div>
    <Panel title="MOD10 / RACK OVERVIEW">
      <RackModel assembly="rack" label="Open TrueNAS build above the Omada switch, patch panel and mini PCs, with the Archer AX21 on the right" />
      <p>The ASRock Rack EPYC3151D4I-NL board and Apevia power supply sit on top. Below the Omada TL-SG2210P and patch panel are two ThinkCentres (M710q and M910q) and an HP ProDesk 600 G3.</p>
      <p>Each ThinkCentre tray has two keystone openings. An orange coupler on the left connects the rear Ethernet jack to the switch through two short cables. The right opening stays free. The HP tray has no coupler.</p>
      <p>Rotate right to see the Archer AX21 with its Ethernet ports facing up. Continue around to see the switch status lights and rear I/O on the mini PCs.</p>
      <a className="command" href="https://makerworld.com/en/models/3162243-archer-ax21-mod10-10-inch-rack-side-mount">View the Archer mount on MakerWorld ↗</a>
    </Panel>
    <details className="model-sources">
      <summary>Equipment references and scale</summary>
      <p>Dimensions describe the enclosures. Connector positions, cable routes and the placement of individual PCs are estimates. The rack view is for illustration, not fabrication.</p>
      <ul>
        <li>The rack uses simplified meshes from the Lenovo Tiny Dual Keystones and HP ProDesk trays, the 0.5U slotted blank and the Mod10 split lids.</li>
        <li><a href="https://www.tp-link.com/us/home-networking/wifi-router/archer-ax21/">Archer AX21</a> &middot; 261.1 &times; 134.5 &times; 41 mm</li>
        <li><a href="https://www.tp-link.com/us/business-networking/smart-switch/tl-sg2210p/v3/">JetStream TL-SG2210P V3</a> &middot; 209 &times; 126 &times; 26 mm</li>
        <li><a href="https://www.servethehome.com/lenovo-thinkcentre-m710q-tiny-guide-and-ce-review/">M710q teardown and underside photographs</a> from ServeTheHome. The M910q layout is inferred from this sibling model.</li>
        <li>ThinkCentre <a href="https://psref.lenovo.com/syspool/Sys/PDF/ThinkCentre/ThinkCentre_M710_Tiny/ThinkCentre_M710_Tiny_Spec.PDF">M710 Tiny</a> and <a href="https://psref.lenovo.com/syspool/Sys/PDF/ThinkCentre/ThinkCentre_M910_Tiny/ThinkCentre_M910_Tiny_Spec.PDF">M910 Tiny</a> &middot; 179 &times; 182.9 &times; 34.5 mm</li>
        <li><a href="https://h10032.www1.hp.com/ctg/Manual/c05381695.pdf">HP ProDesk 600 G3 Desktop Mini</a> &middot; front and rear panel drawings and system board photograph, page 52</li>
        <li><a href="https://download.asrock.com/Manual/EPYC3151D4I-2T.pdf">ASRock Rack EPYC series manual</a> &middot; Mini-ITX layout and dedicated management port</li>
        <li><a href="https://www.apevia.com/products-power-supply/itx-pfc500w">Apevia ITX-PFC500W</a> &middot; 160 &times; 73.66 &times; 41.2 mm</li>
        <li><a href="https://www.arctic.de/en/P8-PWM-PST/ACFAN00150A">ARCTIC P8 PWM PST</a> &middot; 80 mm fan</li>
      </ul>
    </details>
    <Panel title="RECESSED 1U PDU EARS">
      <p>The ears hold the HHSOET six-outlet strip behind the rails. The outlet housing is an approximation.</p>
      <RackModel assembly="pdu" label="A six-outlet PDU recessed between the front rails" />
      <a className="command" href="https://makerworld.com/en/@h4lf5/upload">View the PDU ears on MakerWorld ↗</a>
    </Panel>
  </>;
}
