import { Pathway } from "./Pathway";

const ports = [
  ["1", "Archer AX21", "192.168.2.1", "42,758,279", "0"],
  ["3", "Unidentified", "No learned MAC", "308,979", "322"],
  ["7", "HP · node2", "192.168.2.11", "423,352,427", "0"],
  ["8", "Lenovo · node1", "192.168.2.10", "424,230,236", "0"],
];

const latency = [
  ["Mean round trip", 130.66, 15.15],
  ["95th percentile", 247, 19.4],
  ["Standard deviation", 86.73, 2.4],
] as const;

export function NetworkStudy() {
  return <section id="network">
    <p className="eyebrow">06 / NETWORK · 17 DEC 2026</p>
    <h2>Keeping the rack responsive during uploads</h2>
    <p>When the uplink was busy, one in twenty internet probes took about a quarter of a second or longer. I moved queue management onto the Archer and brought that threshold down to 19.4 ms. The switch kept its existing configuration.</p>

    <Pathway title="Internet-bound probe from the rack" steps={["node1 · port 8", "Omada · port 1", "Archer · CAKE", "5 GHz to 192.168.1.1", "Internet"]} />
    <p>The Archer’s wired WAN port was idle. OpenWrt used a Wi-Fi 6 uplink on channel 44 at 80 MHz, sharing the radio with the local 5 GHz access point. Signal strength was −58 dBm. In a simultaneous 300-probe baseline, average round trips took 0.83 ms to the Archer, 3.65 ms to the upstream gateway and 83.6 ms to Cloudflare.</p>

    <h3>Where the delay built up</h3>
    <p>A large upload can fill a queue upstream. A small packet, such as a reply from this site, then waits behind the queued data. This is called bufferbloat. I set CAKE on the Archer’s wireless uplink to pace outgoing traffic and share capacity between local senders. The setting reapplies when the uplink reconnects.</p>
    <figure className="latency">
      <figcaption>Internet latency during upload · milliseconds · lower is better</figcaption>
      {latency.map(([label, before, after]) => <div key={label}>
        <strong>{label}</strong>
        {[before, after].map((value, i) => <div className="sample" key={i}>
          <span>{i ? "CAKE" : "Before"}</span>
          <span className="track"><span style={{width: value / 250 * 100 + "%"}} /></span>
          <span>{value.toFixed(2)}</span>
        </div>)}
      </div>)}
    </figure>
    <p>Each run paired a 40 MB synthetic upload from a wired PC with 100 pings each from node1 to Cloudflare (1.1.1.1) and Google (8.8.8.8), spaced 100 ms apart. Across two runs per configuration, 397 of 400 replies arrived before tuning and 399 of 400 with CAKE. The chart pools the replies for each configuration.</p>
    <p><strong>The tradeoff was upload speed.</strong> The original connection delivered 23.7 Mbps on the first run and timed out waiting for the second response. With a 24.5 Mbps shaping rate, the two uploads delivered 21.7 and 18.2 Mbps. I chose that rate because it kept latency close to a more restrictive 22.5 Mbps trial. Background traffic varied during testing.</p>

    <h3>Inside the rack</h3>
    <Pathway title="Local transfer · same VLAN" steps={["HP · node2", "Port 7", "Omada switching fabric", "Port 8", "Lenovo · node1"]} />
    <p>A file transfer between the Proxmox hosts stays on the switch and bypasses the Archer’s upload limit. Three 128 MiB single-stream TCP transfers per direction averaged 791 Mbps from node2 to node1 and 783 Mbps in reverse. The desktop’s USB Ethernet path averaged 314 Mbps to node1 and 334 Mbps back. Testing another cable and a direct USB 3 port would help isolate that difference.</p>

    <figure className="port-map">
      <figcaption>Omada TL-SG2210P · 192.168.2.2 · active ports</figcaption>
      <div>{ports.map(([port, device, address, received, undersized]) =>
        <div key={port}>
          <strong>Gi1/0/{port}</strong>
          <b>{device}</b>
          <span>{address}</span>
          <span>{received} RX</span>
          <span>{undersized} undersized</span>
        </div>)}</div>
    </figure>
    <p>All four links negotiated 1 Gbps full duplex. No port had a bandwidth cap. The active ports reported zero collisions and alignment errors. The counters are cumulative snapshots taken after 93 days of switch uptime.</p>
    <p>Port 3 recorded 322 undersized frames. Its receive count stayed flat during the follow-up, so the next check is to identify the device and watch the counter under traffic before replacing a cable. The switch also needs a firmware compatibility review before upgrading its legacy management software.</p>
  </section>;
}
