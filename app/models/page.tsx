import { Panel } from "../components/Panel";
import { RackModel } from "../components/RackModel";

export default function Models() {
  return <>
    <div className="page-title">
      <p className="eyebrow">FABRICATION / CAD</p>
      <h1>3D MODELS</h1>
      <p>Two printed mounts shown installed in a 10-inch rack. The mounts use the original meshes; the rack and equipment are illustrative.</p>
    </div>
    <Panel title="ARCHER AX21 MOD10 SIDE MOUNT">
      <p>The clips hold the router vertically beside the rack, leaving the rack bays free.</p>
      <RackModel assembly="router" label="Archer AX21 attached to the side of the rack" />
      <a className="command" href="https://makerworld.com/en/models/3162243-archer-ax21-mod10-10-inch-rack-side-mount">View the Archer mount on MakerWorld ↗</a>
    </Panel>
    <Panel title="RECESSED 1U PDU EARS">
      <p>The ears hold the HHSOET six-outlet strip behind the front rail face.</p>
      <RackModel assembly="pdu" label="A six-outlet PDU recessed between the front rails" />
      <a className="command" href="https://makerworld.com/en/@h4lf5/upload">View the PDU ears on MakerWorld ↗</a>
    </Panel>
  </>;
}
