import { ServiceFeed } from "./components/ServiceFeed";
import Link from "next/link";
import { RackModel } from "./components/RackModel";
import { Panel } from "./components/Panel";

type Guest = [id: number, ip: number, name: string, ram: string, role: string];

const node1: Guest[] = [
  [100, 20, "Pi-hole", "512 MiB", "FTL answers DNS over TCP and UDP. Blocking is enabled for clients that use this resolver."],
  [101, 120, "Cubic Printing", "2 GiB", "Caddy proxies to Next.js on loopback. Tailscale runs alongside the storefront."],
  [102, 252, "Grafana", "512 MiB", "Dashboard server. No data source was configured at inventory time."],
  [108, 253, "NPMplus", "512 MiB", "A Docker deployment of Nginx Proxy Manager Plus on Alpine Linux. This site uses a separate tunnel."],
  [109, 121, "Roo portfolio", "2 GiB", "cloudflared and Docker share this guest. The Rust web server serves the site you’re reading."],
];

const node2: Guest[] = [
  [103, 21, "Crafty Controller", "4 GiB", "Python control panel for Minecraft servers. The panel was running with no active Java game process."],
  [104, 102, "Cubic Orders", "512 MiB", "Private HTTPS order desk. A Python standard-library service runs under systemd and stores orders in SQLite."],
  [105, 213, "Homelable", "2 GiB", "Infrastructure mapping and monitoring application served by Uvicorn and Caddy."],
  [106, 206, "Prometheus", "2 GiB", "Time-series database and metrics collector. Its own endpoint was the sole active scrape target."],
  [107, 230, "PVE exporter", "512 MiB", "Prometheus exporter for the Proxmox API. Runs independently from the collector."],
  [200, 254, "Print server", "512 MiB", "CUPS manages the XP-15k queue. Avahi advertises services on the LAN, and IPP carries jobs to the printer."],
];

function Host({ name, cpu, guests }: { name: string; cpu: string; guests: Guest[] }) {
  return <section className="host">
    <h3>{name}</h3>
    <p>{cpu}</p>
    <dl>{guests.map(([id, ip, service, ram, role]) =>
      <div key={id}>
        <dt><b>{service}</b><code>192.168.2.{ip}</code></dt>
        <dd><small>CT {id} · {ram}</small>{role}</dd>
      </div>
    )}</dl>
  </section>;
}

function Pathway({ title, steps }: { title: string; steps: string[] }) {
  return <figure className="pathway">
    <figcaption>{title}</figcaption>
    <ol>{steps.map(step => <li key={step}>{step}</li>)}</ol>
  </figure>;
}

export default function Home() {
  return <article className="portfolio">
    <h1 className="visually-hidden">Roo infrastructure portfolio</h1>
    <div className="overview">
      <RackModel assembly="rack" label="Interactive 10-inch rack with TrueNAS, Omada switch, patch panel, mini PCs and side-mounted Archer router" />
      <ServiceFeed services={[...node1, ...node2].map(([id, , name]) => ({ id, name }))} />
    </div>
    <div className="index-links">
      <a href="#cluster">01 / Cluster</a><a href="#web">02 / Web</a>
      <a href="#print">03 / Print</a><a href="#storage">04 / Storage</a>
      <a href="#metrics">05 / Monitoring</a>
    </div>
    <section id="cluster">
      <p className="eyebrow">01 / KANGAROOARMY · 17 DEC 2026</p>
      <h2>Two hosts, eleven containers</h2>
      <p>I use a pair of compact office PCs to run the services behind a small print shop and this portfolio. The 10-inch rack also holds a third mini PC and an open TrueNAS build. I printed a side mount for the Archer AX21 so its antennas and Ethernet ports face up without taking a rack bay.</p>
      <p>The two active Proxmox VE 9.2 hosts have 32 GiB of installed memory between them. Each gets one Corosync vote. With two votes required for quorum, taking either machine offline leaves the other without a majority. That matters when scheduling maintenance, even if its containers keep running.</p>
      <figure className="topology">
        <figcaption>LAN / 192.168.2.0/24 · Logical placement</figcaption>
        <div className="gateway">Archer AX21 V5 · Wi-Fi 6<br />Gateway 192.168.2.1</div>
        <div className="switch">Omada TL-SG2210P · Gigabit PoE<br />vmbr0 on each Proxmox host</div>
        <div className="branches">
          <Host name="node1 / 192.168.2.10" cpu="ThinkCentre M710q · i5-7500T · 16 GiB" guests={node1} />
          <Host name="node2 / 192.168.2.11" cpu="HP ProDesk 600 G3 · i7-6700T · 16 GiB" guests={node2} />
        </div>
      </figure>
      <p>Each entry is an unprivileged LXC guest with its own LAN address. Ten use Debian 13 and one uses Alpine. Addresses and memory allocations are a snapshot of the running cluster. DHCP leases can change. Both hosts also run Tailscale for private connectivity.</p>
      <Link className="command" href="/models">Inspect the printed mounts ↗</Link>
    </section>
    <section id="web">
      <p className="eyebrow">02 / WEB DELIVERY</p>
      <h2>How this page reached you</h2>
      <Pathway title="Public request · CT 109" steps={["Browser", "Cloudflare edge", "Tunnel to cloudflared", "Docker · :3000", "Axum / static files"]} />
      <p>The connector opens an outbound connection from the lab to Cloudflare. Requests travel back over that tunnel to the origin at 192.168.2.121. This route needs no inbound router port forward. GitHub holds the source, and the rack serves the site.</p>
      <Pathway title="Image build · two independent stages feed the runtime" steps={["Next.js 16 → static export + Rust → release binary", "Alpine Linux image", "Non-root web process"]} />
      <p>React 19 and TypeScript define the pages. Node.js builds the HTML, CSS and JavaScript ahead of time. Rust compiles a small Axum server using Tokio and Tower HTTP for directory indexes and request tracing. The final Docker image contains the compiled server and exported files, so it runs without a Node.js process.</p>
      <p>The browser does the 3D work. Three.js loads the STL geometry for the green mounts, adds simplified hardware and redraws the scene when the camera moves or the viewport changes. The cable paths and equipment dimensions are illustrative.</p>
      <a className="command" href="https://github.com/ahnaj/homelab-docs">Browse the site source ↗</a>
    </section>
    <section id="print">
      <p className="eyebrow">03 / CUBIC PRINTING</p>
      <h2>From artwork to pigment</h2>
      <Pathway title="Storefront · CT 101" steps={["Caddy", "Next.js · 127.0.0.1:3000", "Sticker and photocard ordering"]} />
      <p>The storefront supports artwork previews, saved drafts and holographic stock availability. It uses the Next.js App Router, React, TypeScript, Tailwind CSS, Radix UI, Lucide and Sharp. Google Forms handles submissions. Apps Script and Sheets provide availability and inventory information.</p>
      <p>I keep order management in a separate guest on the HP. The Python service and its SQLite database have a 512 MiB memory budget. The public storefront, private order desk and print queue can each restart independently.</p>
      <Pathway title="LAN printing · CT 200" steps={["Client", "CUPS · XP-15k", "IPP", "Epson XP-15000"]} />
      <p>Avahi handles local discovery. The Debian print server includes Gutenprint drivers, ArgyllCMS and colord. The Epson uses a continuous supply of InkOwl pigment inks. An X-Rite i1Pro 2 measures printed color patches for profiling and soft-proofing across ink and paper combinations.</p>
      <Link className="command" href="/printing">See the print equipment ↗</Link>
    </section>
    <section id="storage">
      <p className="eyebrow">04 / STORAGE</p>
      <h2>Local compute, separate storage</h2>
      <p>Both Proxmox nodes use local directory storage and thin-provisioned LVM. The ThinkCentre M910q in the rack previously participated in Ceph. The current cluster inventory shows two nodes and no shared Ceph pool.</p>
      <div className="grid">
        <Panel title="TRUENAS / BOOT"><p>Two 180 GB Intel SSD Pro 1500 drives form the boot mirror. The Mini-ITX ASRock Rack board pairs an embedded EPYC 3151 with four 32 GB ECC RDIMMs. A separate Intel I210-T1-compatible adapter keeps host traffic off the IPMI interface.</p></Panel>
        <Panel title="TRUENAS / DATA"><p>Two 8 TB Seagate IronWolf disks and one 10 TB WD Red Plus provide 26 TB of raw disk capacity. Usable capacity depends on the ZFS layout. An OCuLink breakout provides four SATA connections, and an Apevia 500 W supply powers the build.</p></Panel>
      </div>
      <p>Outside the cluster, I used an 8 GB Raspberry Pi 4 to prototype a building-management system. It?s listed separately from the Proxmox hosts so its resources don?t count toward cluster capacity.</p>
      <Link className="command" href="/hardware">Explore the hardware inventory ↗</Link>
    </section>
    <section id="metrics">
      <p className="eyebrow">05 / MONITORING</p>
      <h2>What the dashboards can see</h2>
      <Pathway title="Verified scrape · CT 106" steps={["Prometheus", "localhost:9090", "Prometheus process metrics"]} />
      <p>The collector’s self-scrape was healthy when I checked the targets. The PVE exporter was running on node2, but it was absent from the active scrape targets. Grafana on node1 had no configured data source. The diagram below shows the remaining integration work.</p>
      <Pathway title="Planned query path · not connected" steps={["Grafana", "Prometheus", "PVE exporter", "Proxmox API"]} />
      <p>Grafana would query stored time series. Prometheus would periodically scrape the exporter, which would read the Proxmox API. That would let me compare guest memory use against the allocations above and track free space on each local thin pool.</p>
    </section>
  </article>;
}
