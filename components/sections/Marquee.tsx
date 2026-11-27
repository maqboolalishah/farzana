"use client";

import { useEffect, useRef } from "react";
import { scene } from "@/lib/scene";

const ROW1 = ["SQL", "Python", "dbt", "Snowflake", "Power BI", "Tableau", "BigQuery", "Airflow"];
const ROW2 = ["Forecasting", "Segmentation", "A/B testing", "Causal inference", "Storytelling", "Dashboards"];

function Row({ items, dir, outline }: { items: string[]; dir: 1 | -1; outline?: boolean }) {
  const track = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let x = 0, raf = 0, skew = 0;
    const loop = () => {
      const el = track.current;
      if (el) {
        const v = scene.velocity || 0;
        x -= (0.6 + Math.min(Math.abs(v) * 0.25, 9)) * dir;
        const half = el.scrollWidth / 2;
        if (x <= -half) x += half;
        if (x > 0) x -= half;
        skew += (Math.max(-8, Math.min(8, v * 0.35)) - skew) * 0.1;
        el.style.transform = `translate3d(${x}px,0,0) skewX(${-skew}deg)`;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [dir]);
  const all = [...items, ...items, ...items, ...items];
  return (
    <div className="overflow-hidden whitespace-nowrap py-2">
      <div ref={track} className="inline-flex will-change-transform">
        {all.map((t, i) => (
          <span key={i} className={`display flex items-center px-6 text-[clamp(56px,9vw,150px)] leading-none ${outline ? "outline-text italic" : ""}`}>
            {t}
            <span className="ml-12 inline-block h-3 w-3 rounded-full bg-signal md:h-4 md:w-4" />
          </span>
        ))}
      </div>
    </div>
  );
}

export default function Marquee() {
  return (
    <section aria-label="Tools and methods" className="relative border-y border-bone/10 bg-ink/40 py-8 backdrop-blur-[2px]">
      <Row items={ROW1} dir={1} />
      <Row items={ROW2} dir={-1} outline />
    </section>
  );
}
