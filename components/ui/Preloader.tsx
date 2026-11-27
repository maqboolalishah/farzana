"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { markLoaded } from "@/lib/scene";

/** ~1.1s intro: a row counter "loads the dataset", then the curtain lifts. */
export default function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const [n, setN] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || sessionStorage.getItem("fr-intro")) {
      markLoaded();
      // eslint-disable-next-line react-hooks/set-state-in-effect -- skip intro on repeat visits
      setDone(true);
      return;
    }
    const o = { v: 0 };
    const tl = gsap.timeline({
      onComplete: () => {
        try { sessionStorage.setItem("fr-intro", "1"); } catch {}
        setDone(true);
      },
    });
    tl.to(o, { v: 100, duration: 1.1, ease: "power3.inOut", onUpdate: () => setN(Math.round(o.v)) })
      .add(() => markLoaded(), "-=0.15")
      .to(root.current, { yPercent: -100, duration: 0.9, ease: "expo.inOut" }, "-=0.05");
    return () => { tl.kill(); };
  }, []);

  if (done) return null;
  return (
    <div ref={root} className="fixed inset-0 z-[150] flex flex-col justify-between bg-ink p-[var(--gutter)]" aria-hidden="true">
      <div className="label flex justify-between">
        <span>Loading dataset</span>
        <span>{Math.round(n * 260).toLocaleString("en-US")} / 26,000 rows</span>
      </div>
      <div className="flex items-end justify-between">
        <span className="display text-[22vw] leading-none text-bone md:text-[16vw]">{String(n).padStart(3, "0")}</span>
        <span className="label mb-6">σ {(1 - n / 103).toFixed(2)}</span>
      </div>
      <div className="h-px w-full bg-bone/10">
        <div className="h-px bg-signal" style={{ width: `${n}%` }} />
      </div>
    </div>
  );
}
