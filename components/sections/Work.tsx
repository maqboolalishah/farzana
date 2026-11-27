"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { profile } from "@/content/profile";
import { useShape } from "@/lib/useShape";
import SectionLabel from "@/components/ui/SectionLabel";
import ProjectChart from "@/components/charts/ProjectChart";

export default function Work() {
  const root = useRef<HTMLElement>(null);
  useShape(root, "surface");

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>(".work-card");
      cards.forEach((card, i) => {
        if (i === cards.length - 1) return;
        gsap.to(card.querySelector(".work-inner"), {
          scale: 0.9, opacity: 0.35, filter: "blur(2px)", ease: "none",
          scrollTrigger: { trigger: cards[i + 1], start: "top bottom", end: "top 15%", scrub: true },
        });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} id="work" tabIndex={-1} aria-labelledby="work-h" className="gutter relative py-[16vh]">
      <div className="mb-16 flex flex-wrap items-end justify-between gap-8">
        <div>
          <SectionLabel n="04">Selected work</SectionLabel>
          <h2 id="work-h" className="display mt-6 text-[clamp(52px,8vw,140px)]">
            Questions in.<br /><em className="text-signal">Dollars</em> out.
          </h2>
        </div>
        <p className="legible max-w-sm text-bone/70">Four case files. Each one starts with a business question and ends with a number someone could put in a board deck.</p>
      </div>

      <div className="flex flex-col gap-[8vh]">
        {profile.projects.map((p, i) => (
          <article key={p.slug} className="work-card sticky" style={{ top: `calc(11vh + ${i * 18}px)` }} aria-labelledby={`w-${p.slug}`}>
            <div className="work-inner panel origin-top overflow-hidden rounded-[32px]">
              <div className="grid lg:grid-cols-12">
                <div className="flex flex-col justify-between gap-10 p-7 md:p-10 lg:col-span-5">
                  <div>
                    <p className="label flex justify-between gap-4"><span>Case {String(i + 1).padStart(2, "0")} · {p.category}</span><span>{p.year}</span></p>
                    <h3 id={`w-${p.slug}`} className="display mt-6 text-[clamp(36px,3.6vw,60px)]">{p.title}</h3>
                    <p className="mt-4 text-ash">{p.summary}</p>
                  </div>
                  <div>
                    <p className="display text-[clamp(84px,9vw,168px)] leading-[0.8] text-signal tabular-nums">{p.impact}</p>
                    <p className="label mt-3 !text-bone">{p.impactLabel}</p>
                    <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                      <Link href={`/work/${p.slug}`} data-cursor="Open" className="group inline-flex items-center gap-3 font-mono text-[12px] uppercase tracking-[0.14em]">
                        <span className="link-line pb-1">Read the case file</span>
                        <span className="grid h-9 w-9 place-items-center rounded-full border border-bone/20 transition-all duration-500 group-hover:rotate-[-45deg] group-hover:border-signal group-hover:bg-signal group-hover:text-ink">→</span>
                      </Link>
                      <span className="font-mono text-[11px] text-ash">{p.tools.join(" · ")}</span>
                    </div>
                  </div>
                </div>
                <div className="border-t border-bone/10 bg-ink/50 p-5 md:p-8 lg:col-span-7 lg:border-l lg:border-t-0">
                  <p className="label mb-4 flex justify-between"><span>Fig. 04.{i + 1}</span><span>Sample data · hover to inspect</span></p>
                  <ProjectChart kind={p.chart} />
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
