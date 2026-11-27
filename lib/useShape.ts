"use client";

import { useEffect, type RefObject } from "react";
import { setShape, type ShapeName } from "./scene";

/** Re-plots the background dataset when this section crosses the middle of the viewport. */
export function useShape(ref: RefObject<HTMLElement | null>, name: ShapeName) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setShape(name)), {
      rootMargin: "-48% 0px -48% 0px",
    });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, name]);
}
