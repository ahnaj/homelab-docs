import type { Metadata } from "next";
import Link from "next/link";
import "./terminal.css";

export const metadata: Metadata = {
  title: "Homelab Terminal",
  description: "Personal homelab infrastructure documentation",
};

const links = [
  ["/", "overview"],
  ["/hardware", "hardware"],
  ["/models", "3d models"],
  ["/printing", "printing"],
];

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <div className="tube" aria-hidden="true" />
        <header>
          <Link className="brand" href="/">ROO-HOMELAB // VT-01</Link>
          <nav aria-label="Primary navigation">
            {links.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}
          </nav>
        </header>
        <main>{children}</main>
        <footer>STATUS: ONLINE // DOCUMENTATION NODE // {new Date().getFullYear()}</footer>
      </body>
    </html>
  );
}
