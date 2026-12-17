import { InventoryTable } from "../components/InventoryTable";
import { Panel } from "../components/Panel";
import { printing } from "../data/inventory";

export default function Printing() {
  return <><div className="page-title"><p className="eyebrow">OUTPUT / COLOR</p><h1>PRINTING</h1><p>Color-managed pigment printing and soft-proofing equipment.</p></div><Panel title="PRINT HARDWARE"><InventoryTable items={printing} /></Panel></>;
}
