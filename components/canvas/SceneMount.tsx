"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const Scene = dynamic(() => import("./Scene"), { ssr: false });

function webglAvailable() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/** Mounts the WebGL scene after hydration, or a static glow if WebGL is unavailable. */
export default function SceneMount() {
  const [mode, setMode] = useState<"pending" | "gl" | "fallback">("pending");
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- feature detection must run on the client
    setMode(webglAvailable() ? "gl" : "fallback");
  }, []);
  if (mode === "gl") return <Scene />;
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0"
      style={{
        background:
          "radial-gradient(40% 35% at 68% 45%, rgba(255,106,61,.22), transparent 70%), radial-gradient(30% 30% at 75% 55%, rgba(127,209,199,.12), transparent 70%), #05060a",
      }}
    />
  );
}
