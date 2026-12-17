import { Carousel } from "../components/Carousel";
import { InventoryTable } from "../components/InventoryTable";
import { Panel } from "../components/Panel";
import { compute, networking, truenas } from "../data/inventory";

const salvage = [1, 3, 4, 5, 6].map((id) => ({ src: `/assets/hardware/optiplex-parts-${id}.jpg`, alt: `Dell OptiPlex 980 salvage photo ${id}`, caption: `OPTIPLEX SALVAGE // FRAME ${id}` }));

export default function Hardware() {
  return <><div className="page-title"><p className="eyebrow">CATALOG / LIVE HARDWARE</p><h1>HARDWARE</h1><p>Values are approximate. Some components are omitted for brevity.</p></div>
    <Panel title="COMPUTE DEVICES"><InventoryTable items={compute} /></Panel>
    <Panel title="NETWORKING"><InventoryTable items={networking} /></Panel>
    <Panel title="TRUENAS SERVER"><InventoryTable items={truenas} /></Panel>
    <Panel title="SALVAGED PARTS"><p>Dell OptiPlex 980 components recovered from UCI ICS e-waste: Radeon HD4550, 1TB WD Caviar Black, SATA cables, 4GB DDR3, optical drive, i7-860, fan, and speaker.</p><Carousel slides={salvage} /></Panel>
  </>;
}
