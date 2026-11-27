"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { scene } from "@/lib/scene";

gsap.registerPlugin(ScrollTrigger);

export let lenis: Lenis | null = null;

export function scrollToTarget(target: string | HTMLElement | number, onDone?: () => void) {
  if (lenis) lenis.scrollTo(target, { duration: 1.5, offset: 0, onComplete: onDone });
  else {
    const el = typeof target === "string" ? document.querySelector(target) : target;
    if (typeof el === "number") window.scrollTo({ top: el });
    else el?.scrollIntoView();
    onDone?.();
  }
}

export default function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const l = new Lenis({ duration: 1.2, easing: (t) => 1 - Math.pow(1 - t, 4), smoothWheel: true, wheelMultiplier: 0.95 });
    lenis = l;
    l.on("scroll", (e: Lenis) => {
      scene.velocity = e.velocity;
      ScrollTrigger.update();
    });
    const tick = (t: number) => l.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"], a[href^="/#"]');
      if (!a || window.location.pathname !== "/") return;
      const hash = a.getAttribute("href")!.replace(/^\//, "");
      const el = hash.length > 1 ? document.querySelector<HTMLElement>(hash) : null;
      if (!el) return;
      e.preventDefault();
      l.scrollTo(el, { duration: 1.5, onComplete: () => el.focus({ preventScroll: true }) });
      history.replaceState(null, "", hash);
    };
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      gsap.ticker.remove(tick);
      l.destroy();
      lenis = null;
    };
  }, []);
  return null;
}
