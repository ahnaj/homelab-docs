import { Panel } from "../components/Panel";
import { RackModel } from "../components/RackModel";

export default function Models() {
  return <>
    <div className="page-title">
      <p className="eyebrow">FABRICATION / CAD</p>
      <h1>3D MODELS</h1>
      <p>A simplified view of the 10-inch Mod10 rack. The green parts use the original print files. Equipment and cable routes are approximate.</p>
    </div>
    <Panel title="MOD10 / RACK OVERVIEW">
      <RackModel assembly="rack" label="Open TrueNAS build above the Omada switch, patch panel and mini PCs, with the Archer AX21 on the right" />
      <p>The ASRock Rack EPYC3151D4I-NL board and Apevia power supply sit on top. Below the Omada TL-SG2210P and patch panel are two ThinkCentres (M710q and M910q) and an HP ProDesk 600 G3.</p>
      <p>Rotate to the right side to see the Archer AX21 with its Ethernet ports facing up.</p>
      <a className="command" href="https://makerworld.com/en/models/3162243-archer-ax21-mod10-10-inch-rack-side-mount">View the Archer mount on MakerWorld ↗</a>
    </Panel>
    <Panel title="RECESSED 1U PDU EARS">
      <p>The ears hold the HHSOET six-outlet strip behind the rails. This separate detail shows how the ears fit.</p>
      <RackModel assembly="pdu" label="A six-outlet PDU recessed between the front rails" />
      <a className="command" href="https://makerworld.com/en/@h4lf5/upload">View the PDU ears on MakerWorld ↗</a>
    </Panel>
  </>;
}
