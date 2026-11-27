"use client";

import { useEffect } from "react";
import { setShape, type ShapeName } from "@/lib/scene";

export default function ShapeSetter({ shape }: { shape: ShapeName }) {
  useEffect(() => { setShape(shape); window.scrollTo(0, 0); }, [shape]);
  return null;
}
