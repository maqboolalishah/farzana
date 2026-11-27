"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { profile } from "@/content/profile";
import { useShape } from "@/lib/useShape";
import { LOADED_EVENT, scene } from "@/lib/scene";
import Button from "@/components/ui/Button";
import LocalTime from "@/components/ui/LocalTime";

function Chars({ text, className }: { text: string; className?: string }) {
  return (
    <span className={className} aria-hidden="true">
      {[...text].map((c, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
          <span className="hero-char inline-block will-change-transform">{c === " " ? " " : c}</span>
        </span>
      ))}
    </span>
  );
}

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  useShape(root, "galaxy");

  useEffect(() => {
    const el = root.current!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = gsap.context(() => {
      gsap.set(".hero-char", { yPercent: 115, rotate: 6 });
      gsap.set(".hero-fade", { autoAlpha: 0, y: 24 });
      const play = () => {
        if (reduced) { gsap.set(".hero-char, .hero-fade", { yPercent: 0, y: 0, rotate: 0, autoAlpha: 1 }); return; }
        gsap.timeline()
          .to(".hero-char", { yPercent: 0, rotate: 0, duration: 1.3, ease: "expo.out", stagger: 0.035 })
          .to(".hero-fade", { autoAlpha: 1, y: 0, duration: 1, ease: "expo.out", stagger: 0.08 }, "-=0.9");
      };
      if (scene.loaded) play();
      else window.addEventListener(LOADED_EVENT, play, { once: true });

      if (!reduced) {
        gsap.to(".hero-name", {
          yPercent: -18, opacity: 0.15, ease: "none",
          scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true },
        });
      }
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} id="top" aria-labelledby="hero-title" className="gutter relative flex min-h-[100svh] flex-col justify-between pb-10 pt-28 md:pt-32">
      <div className="hero-fade label flex flex-wrap justify-between gap-4">
        <span>{profile.title} — Portfolio ’26</span>
        <span className="hidden md:inline">{profile.location} · <LocalTime /> local</span>
        <span>Scroll to re-plot the data ↓</span>
      </div>

      <h1 id="hero-title" className="hero-name display my-10 select-none text-[22vw] md:my-0 md:text-[15.5vw]">
        <span className="sr-only">{profile.name}, {profile.title}</span>
        <Chars text={profile.firstName} className="block" />
        <Chars text={profile.lastName} className="block pl-[8vw] italic text-bone md:pl-[18vw]" />
      </h1>

      <div className="grid gap-10 md:grid-cols-12 md:items-end">
        <div className="md:col-span-6 lg:col-span-5">
          <p className="hero-fade legible display text-[clamp(34px,4.2vw,64px)] leading-[0.95]">
            I turn messy data into <em className="text-signal">decisions</em> executives act on.
          </p>
        </div>
        <div className="md:col-span-5 md:col-start-8 lg:col-span-4 lg:col-start-9">
          <p className="hero-fade legible max-w-md text-[15px] leading-relaxed text-bone/75">{profile.intro}</p>
          <div className="hero-fade mt-7 flex flex-wrap items-center gap-3">
            <Button href="#work">View case studies <span aria-hidden="true">↘</span></Button>
            <Button href="#contact" variant="ghost">Let’s talk</Button>
            {profile.contact.resume && (
              <a href={profile.contact.resume} download className="label link-line ml-2 !text-bone">Résumé ↓</a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
