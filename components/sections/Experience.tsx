"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { profile } from "@/content/profile";
import { useShape } from "@/lib/useShape";
import SectionLabel from "@/components/ui/SectionLabel";

export default function Experience() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  useShape(root, "helix");
  const roles = [...profile.experience].reverse(); // oldest → newest, left → right

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const t = track.current!;
      const dist = () => t.scrollWidth - window.innerWidth;
      gsap.to(t, {
        x: () => -dist(), ease: "none",
        scrollTrigger: {
          trigger: root.current, start: "top top", end: () => `+=${dist()}`, pin: true, scrub: 0.8, invalidateOnRefresh: true,
          onUpdate: (s) => { if (bar.current) bar.current.style.transform = `scaleX(${s.progress})`; },
        },
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} id="experience" tabIndex={-1} aria-labelledby="exp-h" className="relative overflow-hidden lg:h-screen">
      <div ref={track} className="flex flex-col gap-6 py-[14vh] lg:h-full lg:flex-row lg:items-center lg:gap-0 lg:py-0">
        <div className="gutter shrink-0 lg:w-[42vw]">
          <SectionLabel n="03">Experience</SectionLabel>
          <h2 id="exp-h" className="display mt-6 text-[clamp(52px,7vw,124px)]">
            A career,<br /><em className="text-signal">compounding.</em>
          </h2>
          <p className="legible mt-6 max-w-sm text-bone/70">
            {profile.experience.length} roles, {profile.domains.slice(0, 3).join(", ").toLowerCase()}. Each one measured in outcomes.
          </p>
        </div>

        {roles.map((r, i) => (
          <article key={r.company} className="gutter shrink-0 lg:w-[58vw] lg:pl-0 xl:w-[48vw]">
            <div className="panel relative overflow-hidden rounded-[28px] p-7 md:p-10">
              <span className="display outline-text pointer-events-none absolute -bottom-10 -right-4 select-none opacity-60 text-[clamp(120px,16vw,260px)] leading-none" aria-hidden="true">
                {r.start}
              </span>
              <p className="label relative">{String(i + 1).padStart(2, "0")} · {r.start} — {r.end} · {r.sector}</p>
              <h3 className="display relative mt-5 text-[clamp(38px,4vw,64px)]">{r.role}</h3>
              <p className="relative mt-1 text-lg text-ash">{r.company}</p>
              <ul className="relative mt-10 grid gap-6 sm:grid-cols-3">
                {r.outcomes.map((o) => (
                  <li key={o.text} className="border-t border-bone/15 pt-4">
                    <p className="display text-[clamp(44px,4.4vw,72px)] text-bone tabular-nums">{o.value}</p>
                    <p className="mt-2 text-sm leading-snug text-ash">{o.text}</p>
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ))}
        <div className="hidden w-[10vw] shrink-0 lg:block" />
      </div>
      <div className="gutter absolute inset-x-0 bottom-8 hidden lg:block" aria-hidden="true">
        <div className="h-px bg-bone/10"><div ref={bar} className="h-px origin-left scale-x-0 bg-signal" /></div>
      </div>
    </section>
  );
}
