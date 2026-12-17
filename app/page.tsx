import Link from "next/link";
import { Panel } from "./components/Panel";

export default function Home() {
  return <>
    <div className="hero"><p className="eyebrow">SYSTEM BOOT COMPLETE</p><h1>PERSONAL<br />HOMELAB</h1><p>Self-hosted services, network management, resilient storage, and the hardware that keeps it running.</p></div>
    <div className="grid">
      <Panel title="COMPUTE"><p>Three micro PCs, one TrueNAS server, and a Raspberry Pi provide the core compute layer.</p><Link className="command" href="/hardware">$ open hardware inventory</Link></Panel>
      <Panel title="FABRICATION"><p>Custom CAD models support the rack, printing setup, and ongoing builds.</p><Link className="command" href="/models">$ open model archive</Link></Panel>
    </div>
  </>;
}
