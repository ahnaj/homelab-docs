"use client";

import { useEffect, useState } from "react";

type Snapshot = [number, Record<number, boolean>];

export function ServiceFeed({ services }: { services: { id: number; name: string }[] }) {
  const [snapshot, setSnapshot] = useState<Snapshot>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let stopped = false;
    let timer: number;
    async function refresh() {
      try {
        const response = await fetch("/api/services", { cache: "no-store", signal: AbortSignal.timeout(6000) });
        if (!response.ok) throw new Error();
        const [time, results] = await response.json();
        if (!Number.isSafeInteger(time) || !time || !results) throw new Error();
        if (!stopped) {
          setSnapshot([time, results]);
          setFailed(Math.abs(Date.now() - time * 1000) > 75000);
        }
      } catch {
        if (!stopped) setFailed(true);
      }
      if (!stopped) timer = window.setTimeout(refresh, 15000);
    }
    refresh();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, []);

  const current = failed ? undefined : snapshot?.[1];
  const count = services.filter(({ id }) => current?.[id] === true).length;
  return <aside className="feed" aria-label="Service reachability">
    <h2>Services <span role="status">{current ? count + " / " + services.length : failed ? "Unavailable" : "Checking"}</span></h2>
    <ul>{services.map(({ id, name }) => {
      const up = current?.[id];
      return <li key={id}><span>{name}</span><b data-up={up}>
        {up === true ? "Online" : up === false ? "Unreachable" : "Unknown"}
      </b></li>;
    })}</ul>
    <small>TCP checks every 30s<br />
      {snapshot && <>Last sample · {new Date(snapshot[0] * 1000).toLocaleTimeString()}</>}
    </small>
  </aside>;
}
