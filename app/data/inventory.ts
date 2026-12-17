import type { Item } from "../components/InventoryTable";

export const compute: Item[] = [
  { name: "Lenovo ThinkCentre M710q", specs: "i5-7500T, 16GB DDR4 SODIMM, 256GB SSD", value: "$60", notes: "Purchased from an IT professional in Irvine." },
  { name: "Lenovo ThinkCentre M910q", specs: "i7-6700T, 32GB DDR4 SODIMM, 480GB SSD", value: "$123", notes: "Previously used in a Ceph cluster." },
  { name: "HP ProDesk 600 G3 Micro", specs: "i7-6700T, 16GB DDR4 SODIMM, 512GB SSD", value: "$100", notes: "Purchased from Refurb Technologies." },
  { name: "Raspberry Pi 4", specs: "8GB RAM", value: "$50", notes: "Used to prototype a building-management system." },
];

export const networking: Item[] = [
  { name: "TP-Link Archer AX21 V5", specs: "AX1800 Wi-Fi 6 router", value: "$60", notes: "Apartment router." },
  { name: "TP-Link Omada TL-SG2210P JetStream", specs: "8-port Gigabit Smart PoE switch, version 3+", value: "$65", notes: "Managed rack switch." },
];

export const truenas: Item[] = [
  { name: "ASRock Rack EPYC3151D4I-NL", specs: "AMD EPYC 3151, Mini-ITX", value: "$54", notes: "Pulled from a previous server." },
  { name: "Micron MTA36ASF4G72PZ-2G6D1QK", specs: "4 × 32GB ECC RDIMM DDR4-2666; 128GB", value: "$520", notes: "Purchased below market price." },
  { name: "Intel I210-T1 clone NIC", specs: "Gigabit PCIe network adapter", value: "$18", notes: "Host networking separate from IPMI." },
  { name: "Apevia ITX-PFC500W", specs: "Fully modular ITX 500W PSU", value: "$50", notes: "—" },
  { name: "ASRock Server MiniFit adapter", specs: "4-pin to ATX 24-pin", value: "$25", notes: "Required for an ATX PSU." },
  { name: "Intel SSD Pro 1500", specs: "2 × 180GB 2.5-inch SATA SSD", value: "$41", notes: "Mirrored TrueNAS boot pool." },
  { name: "Seagate IronWolf ST8000VN0022", specs: "2 × 8TB, 7200 RPM", value: "$260", notes: "Storage pool." },
  { name: "WD Red Plus WD101EFBX", specs: "10TB, 7200 RPM, CMR", value: "$375", notes: "Storage pool." },
  { name: "Thermalright TL-B6B", specs: "60mm CPU fan", value: "$9", notes: "—" },
  { name: "ARCTIC P8 PWM PST", specs: "5 × 80mm fans", value: "$25", notes: "—" },
  { name: "OCuLink SFF-8611 cable", specs: "PCIe SAS 4i to 4 × SATA", value: "$20", notes: "—" },
  { name: "Thermalright HR09 2280", specs: "M.2 SSD heatsink", value: "$10", notes: "—" },
  { name: "StarTech PYO2LSATA", specs: "2 × SATA power Y-splitters", value: "$17", notes: "—" },
  { name: "LED push-button switches", specs: "6 × 12mm, IP65, latching", value: "$10", notes: "—" },
  { name: "ONTEN VGA-to-HDMI adapter", specs: "1080p", value: "$10", notes: "Troubleshooting when KVM is unavailable." },
];

export const printing: Item[] = [
  { name: "X-Rite i1Pro 2 Rev E", specs: "Spectrophotometer; ISO 13655 M0/M1/M2", value: "$700", notes: "Color management and soft-proofing." },
  { name: "Epson XP-15000", specs: "CISS with InkOwl pigmented inks", value: "$350", notes: "Photo and document printing." },
];
