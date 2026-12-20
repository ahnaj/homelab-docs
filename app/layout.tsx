import type { Metadata } from "next";
import Link from "next/link";
import "./terminal.css";

export const metadata: Metadata = {
  title: "Roo / Homelab",
  icons: { icon: "/roo.svg" },
  description: "A 10-inch rack running a two-node Proxmox cluster, print services and a self-hosted portfolio.",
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
          <Link className="brand" href="/"><img src="/roo.svg" alt="" width="42" height="42" />ROO / HOMELAB</Link>
          <nav aria-label="Primary navigation">
            {links.map(([href, label]) => <Link key={href} href={href} prefetch={false}>{label}</Link>)}
          </nav>
        </header>
        <main>{children}</main>
        <footer>Kangaroo adapted in green from <a href="https://github.com/twitter/twemoji/blob/master/assets/svg/1f998.svg">Twemoji by Twitter and contributors</a> ? <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></footer>
      </body>
    </html>
  );
}
