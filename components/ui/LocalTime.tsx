"use client";

import { useEffect, useState } from "react";
import { profile } from "@/content/profile";

export default function LocalTime({ withSeconds = false }: { withSeconds?: boolean }) {
  const [t, setT] = useState("--:--");
  useEffect(() => {
    const f = new Intl.DateTimeFormat("en-GB", {
      timeZone: profile.timezone, hour: "2-digit", minute: "2-digit", ...(withSeconds ? { second: "2-digit" } : {}),
    });
    const tick = () => setT(f.format(new Date()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [withSeconds]);
  return <span suppressHydrationWarning>{t}</span>;
}
