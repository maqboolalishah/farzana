"use client";

import { useRef, type PointerEvent } from "react";
import { profile } from "@/content/profile";
import { useShape } from "@/lib/useShape";
import SectionLabel from "@/components/ui/SectionLabel";
import MiniVisual from "@/components/charts/MiniVisual";
import { cn } from "@/lib/utils";

function tilt(e: PointerEvent<HTMLElement>) {
  if (e.pointerType !== "mouse") return;
  const el = e.currentTarget, r = el.getBoundingClientRect();
  const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
  el.style.setProperty("--mx", `${px * 100}%`);
  el.style.setProperty("--my", `${py * 100}%`);
  el.style.transform = `perspective(900px) rotateX(${(0.5 - py) * 7}deg) rotateY(${(px - 0.5) * 9}deg) translateZ(0)`;
}
const untilt = (e: PointerEvent<HTMLElement>) => { e.currentTarget.style.transform = ""; };

const SPANS = ["lg:col-span-7", "lg:col-span-5", "lg:col-span-4", "lg:col-span-4", "lg:col-span-4", "lg:col-span-12"];

export default function Toolkit() {
  const root = useRef<HTMLElement>(null);
  useShape(root, "bars");
  return (
    <section ref={root} id="toolkit" tabIndex={-1} aria-labelledby="toolkit-h" className="gutter relative py-[16vh]">
      <div className="mb-14 flex flex-wrap items-end justify-between gap-8">
        <div>
          <SectionLabel n="02">Toolkit</SectionLabel>
          <h2 id="toolkit-h" className="display mt-6 max-w-4xl text-[clamp(48px,7vw,120px)]">
            Tools are cheap. <em className="text-signal">Judgement</em> isn’t.
          </h2>
        </div>
        <p className="legible max-w-sm text-bone/70">Six capabilities, each measured by what it shipped, not by a progress bar.</p>
      </div>

      <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-12">
        {profile.toolkit.map((t, i) => (
          <li
            key={t.title}
            onPointerMove={tilt}
            onPointerLeave={untilt}
            className={cn(
              "panel spot group flex flex-col justify-between gap-8 overflow-hidden rounded-3xl p-7 transition-transform duration-300 ease-out md:p-9",
              SPANS[i],
              i === 5 && "lg:flex-row lg:items-end",
            )}
          >
            <div className={cn(i === 5 && "lg:max-w-xl")}>
              <p className="label">0{i + 1}</p>
              <h3 className="display mt-4 text-4xl md:text-5xl">{t.title}</h3>
              <p className="mt-4 max-w-md text-[15px] text-ash">{t.blurb}</p>
            </div>
            <div className={cn(i === 5 && "lg:w-[38%]")}>
              <MiniVisual kind={t.visual} />
              <ul className="mt-5 flex flex-wrap gap-2">
                {t.tools.map((x) => (
                  <li key={x} className="rounded-full bg-bone/[0.06] px-3 py-1 font-mono text-[11px] text-bone/80">{x}</li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
