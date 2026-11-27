"use client";

import { useEffect, useRef, useState } from "react";

/** Dot + trailing ring. Grows over links; shows a label over [data-cursor] elements. */
export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState("");
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- pointer capability is client-only
    setEnabled(true);
    document.documentElement.classList.add("has-cursor");
    const pos = { x: -100, y: -100 }, cur = { x: -100, y: -100 };
    let hot = false, hidden = false, raf = 0;
    const move = (e: PointerEvent) => {
      pos.x = e.clientX; pos.y = e.clientY;
      const t = e.target as HTMLElement;
      const field = t.closest("input, textarea");
      const labelled = t.closest<HTMLElement>("[data-cursor]");
      hot = !!t.closest("a, button, [role='button'], label") || !!labelled;
      hidden = !!field;
      setLabel(labelled?.dataset.cursor ?? "");
    };
    const loop = () => {
      cur.x += (pos.x - cur.x) * 0.18; cur.y += (pos.y - cur.y) * 0.18;
      if (dot.current) dot.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
      if (ring.current) {
        ring.current.style.transform = `translate3d(${cur.x}px, ${cur.y}px, 0) scale(${hot ? 1.8 : 1})`;
        ring.current.style.opacity = hidden ? "0" : "1";
      }
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener("pointermove", move, { passive: true });
    raf = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener("pointermove", move);
      cancelAnimationFrame(raf);
      document.documentElement.classList.remove("has-cursor");
    };
  }, []);

  if (!enabled) return null;
  return (
    <>
      <div ref={dot} aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-[300] -ml-[3px] -mt-[3px] h-1.5 w-1.5 rounded-full bg-signal" />
      <div
        ref={ring}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[299] -ml-5 -mt-5 flex h-10 w-10 items-center justify-center rounded-full border border-bone/40 mix-blend-difference transition-[opacity,scale] duration-300"
      >
        {label && <span className="whitespace-nowrap rounded-full bg-bone px-3 py-1 font-mono text-[9px] uppercase tracking-widest text-ink mix-blend-normal">{label}</span>}
      </div>
    </>
  );
}
