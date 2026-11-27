"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { animate, useInView } from "motion/react";
import { profile } from "@/content/profile";
import { useShape } from "@/lib/useShape";
import SectionLabel from "@/components/ui/SectionLabel";

function Counter({ value, prefix = "", suffix = "", decimals = 0 }: { value: number; prefix?: string; suffix?: string; decimals?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  useEffect(() => {
    if (!inView || !ref.current) return;
    const el = ref.current;
    const c = animate(0, value, {
      duration: 2, ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => { el.textContent = prefix + v.toFixed(decimals) + suffix; },
    });
    return () => c.stop();
  }, [inView, value, prefix, suffix, decimals]);
  return <span ref={ref}>{prefix}{(0).toFixed(decimals)}{suffix}</span>;
}

export default function About() {
  const root = useRef<HTMLElement>(null);
  useShape(root, "globe");

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(".about-word", { opacity: 0.12 }, {
        opacity: 1, ease: "none", stagger: 0.04,
        scrollTrigger: { trigger: ".about-text", start: "top 80%", end: "bottom 45%", scrub: true },
      });
    }, root);
    return () => ctx.revert();
  }, []);

  const words = profile.about.split(" ");
  return (
    <section ref={root} id="about" tabIndex={-1} aria-labelledby="about-h" className="gutter relative py-[18vh]">
      <div className="grid gap-12 md:grid-cols-12">
        <div className="md:col-span-3">
          <SectionLabel n="01">About</SectionLabel>
          <h2 id="about-h" className="display mt-6 text-5xl md:text-6xl">The analyst <em className="text-ash">behind</em> the numbers.</h2>
          <ul className="mt-8 flex flex-wrap gap-2">
            {profile.domains.map((d) => (
              <li key={d} className="rounded-full border border-bone/15 px-3 py-1.5 font-mono text-[11px] uppercase tracking-widest text-ash">{d}</li>
            ))}
          </ul>
        </div>
        <p className="about-text legible display text-[clamp(30px,3.6vw,58px)] leading-[1.08] md:col-span-8 md:col-start-5 lg:col-span-7 lg:col-start-5">
          {words.map((w, i) => (
            <span key={i} className={`about-word ${/decision/i.test(w) ? "italic text-signal" : ""}`}>{w} </span>
          ))}
        </p>
      </div>

      <dl className="mt-[14vh] grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-bone/10 bg-bone/10 lg:grid-cols-4">
        {profile.stats.map((s) => (
          <div key={s.label} className="bg-ink/85 p-6 backdrop-blur md:p-8">
            <dt className="label">{s.label}</dt>
            <dd className="display mt-6 text-[clamp(52px,6vw,104px)] tabular-nums">
              <Counter value={s.value} prefix={s.prefix} suffix={s.suffix} decimals={s.decimals} />
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
