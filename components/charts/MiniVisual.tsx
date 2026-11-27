"use client";

import { motion } from "motion/react";

type Kind = "bars" | "scatter" | "line" | "dist" | "dag" | "funnel";
const ease = [0.16, 1, 0.3, 1] as const;
const S = "#ff6a3d", B = "rgba(237,232,223,.55)", A = "rgba(237,232,223,.18)";
const vp = { once: true, margin: "-40px" };

export default function MiniVisual({ kind }: { kind: Kind }) {
  return (
    <svg viewBox="0 0 220 110" className="h-28 w-full" aria-hidden="true">
      {kind === "bars" &&
        [38, 62, 48, 80, 56, 92, 70, 100].map((h, i) => (
          <motion.rect key={i} x={6 + i * 27} width="16" rx="2" fill={i === 7 ? S : B}
            initial={{ y: 106, height: 0 }} whileInView={{ y: 106 - h, height: h }} viewport={vp} transition={{ delay: i * 0.05, duration: 0.8, ease }} />
        ))}
      {kind === "scatter" && (
        <>
          {Array.from({ length: 34 }, (_, i) => {
            const x = 8 + (i * 6.1) % 204, y = 98 - x * 0.38 - Math.sin(i * 2.3) * 14;
            return <motion.circle key={i} cx={x} cy={y} r="2.6" fill={B} initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={vp} transition={{ delay: i * 0.02 }} />;
          })}
          <motion.line x1="4" y1="100" x2="216" y2="18" stroke={S} strokeWidth="2" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={vp} transition={{ delay: 0.6, duration: 0.9, ease }} />
        </>
      )}
      {kind === "line" && (
        <>
          <motion.path d="M4,84 C30,80 40,60 64,64 S100,40 124,48 S168,20 216,14" fill="none" stroke={S} strokeWidth="2.2" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={vp} transition={{ duration: 1.3, ease }} />
          <motion.path d="M4,96 C40,92 60,86 90,88 S150,74 216,70" fill="none" stroke={B} strokeWidth="1.4" strokeDasharray="4 4" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={vp} transition={{ delay: 0.4 }} />
        </>
      )}
      {kind === "dist" &&
        Array.from({ length: 22 }, (_, i) => {
          const h = 92 * Math.exp(-Math.pow((i - 9) / 4.2, 2)) + 4, h2 = 80 * Math.exp(-Math.pow((i - 13) / 4.2, 2)) + 4;
          return (
            <g key={i}>
              <motion.rect x={4 + i * 9.8} width="7" fill={A} initial={{ y: 106, height: 0 }} whileInView={{ y: 106 - h, height: h }} viewport={vp} transition={{ delay: i * 0.02, duration: 0.7, ease }} />
              <motion.rect x={6 + i * 9.8} width="4" fill={S} opacity=".85" initial={{ y: 106, height: 0 }} whileInView={{ y: 106 - h2, height: h2 }} viewport={vp} transition={{ delay: 0.3 + i * 0.02, duration: 0.7, ease }} />
            </g>
          );
        })}
      {kind === "dag" && (
        <>
          {[["20,55", "80,25"], ["20,55", "80,85"], ["80,25", "140,55"], ["80,85", "140,55"], ["140,55", "200,55"]].map(([a, b], i) => {
            const [x1, y1] = a.split(",").map(Number), [x2, y2] = b.split(",").map(Number);
            return <motion.line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={B} strokeWidth="1.4" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={vp} transition={{ delay: i * 0.15, duration: 0.5 }} />;
          })}
          {[[20, 55], [80, 25], [80, 85], [140, 55], [200, 55]].map(([x, y], i) => (
            <motion.circle key={i} cx={x} cy={y} r={i === 4 ? 9 : 7} fill={i === 4 ? S : "#12151e"} stroke={i === 4 ? S : B} initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={vp} transition={{ delay: i * 0.15, duration: 0.5, ease }} />
          ))}
        </>
      )}
      {kind === "funnel" &&
        [200, 150, 96, 44].map((w, i) => (
          <motion.rect key={i} x={110 - w / 2} y={6 + i * 26} height="20" rx="3" fill={i === 3 ? S : B} opacity={1 - i * 0.12}
            initial={{ width: 0, x: 110 }} whileInView={{ width: w, x: 110 - w / 2 }} viewport={vp} transition={{ delay: i * 0.12, duration: 0.8, ease }} />
        ))}
    </svg>
  );
}
