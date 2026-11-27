"use client";

import { Canvas } from "@react-three/fiber";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import { useEffect, useState } from "react";
import DataMorph from "./DataMorph";
import { scene } from "@/lib/scene";

export default function Scene() {
  const [cfg] = useState(() => {
    const mobile = window.innerWidth < 820;
    return {
      count: mobile ? 9000 : 26000,
      reduced: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      bloom: !mobile,
    };
  });
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const move = (e: PointerEvent) => {
      scene.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      scene.pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    const leave = () => { scene.pointer.x = 10; scene.pointer.y = 10; };
    const vis = () => setVisible(!document.hidden);
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("mouseleave", leave);
    document.addEventListener("visibilitychange", vis);
    return () => {
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("mouseleave", leave);
      document.removeEventListener("visibilitychange", vis);
    };
  }, []);

  return (
    <Canvas
      className="!fixed inset-0 !h-screen !w-screen"
      style={{ position: "fixed", zIndex: 0, pointerEvents: "none" }}
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 7.5], fov: 45 }}
      gl={{ antialias: false, powerPreference: "high-performance", alpha: false }}
      frameloop={visible ? "always" : "never"}
      onCreated={({ gl }) => gl.setClearColor("#05060a")}
      aria-hidden="true"
    >
      <DataMorph count={cfg.count} reduced={cfg.reduced} />
      {cfg.bloom && (
        <EffectComposer multisampling={0}>
          <Bloom intensity={0.85} luminanceThreshold={0.18} luminanceSmoothing={0.4} mipmapBlur radius={0.7} />
        </EffectComposer>
      )}
    </Canvas>
  );
}
