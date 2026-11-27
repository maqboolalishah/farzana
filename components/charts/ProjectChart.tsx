"use client";

import { motion } from "motion/react";
import { useMemo, useState, type PointerEvent } from "react";
import type { ChartKind } from "@/content/profile";
import { gauss, rng } from "@/lib/utils";

const W = 640, H = 400, M = { t: 36, r: 22, b: 40, l: 48 };
const IW = W - M.l - M.r, IH = H - M.t - M.b;
const C = { signal: "#ff6a3d", amber: "#ffb35c", cool: "#7fd1c7", bone: "#ede8df", ash: "#8f949e" };
const ease = [0.16, 1, 0.3, 1] as const;
// Round SVG coords: Math.log/cos can differ by 1 ulp between server and browser → hydration mismatch.
const f = (v: number) => Math.round(v * 100) / 100;

const sx = (i: number, n: number) => M.l + (i / (n - 1)) * IW;
const sy = (v: number, lo: number, hi: number) => M.t + IH - ((v - lo) / (hi - lo)) * IH;
const path = (vals: number[], lo: number, hi: number, from = 0, n = vals.length) =>
  vals.map((v, i) => `${i ? "L" : "M"}${sx(i + from, n).toFixed(1)},${sy(v, lo, hi).toFixed(1)}`).join("");

function Grid({ lo, hi, fmt, xLabels }: { lo: number; hi: number; fmt: (v: number) => string; xLabels: string[] }) {
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => lo + f * (hi - lo));
  return (
    <g fontFamily="var(--font-mono)" fontSize="10" fill={C.ash}>
      {ticks.map((t) => (
        <g key={t}>
          <line x1={M.l} x2={W - M.r} y1={sy(t, lo, hi)} y2={sy(t, lo, hi)} stroke="rgba(237,232,223,.07)" />
          <text x={M.l - 10} y={sy(t, lo, hi)} dy="0.35em" textAnchor="end">{fmt(t)}</text>
        </g>
      ))}
      {xLabels.map((l, i) => (
        <text key={l + i} x={M.l + (i / (xLabels.length - 1)) * IW} y={H - 14} textAnchor="middle">{l}</text>
      ))}
    </g>
  );
}

function Legend({ items }: { items: { c: string; l: string; dashed?: boolean }[] }) {
  return (
    <g transform={`translate(${M.l},16)`} fontFamily="var(--font-mono)" fontSize="10" fill={C.ash}>
      {items.map((it, i) => (
        <g key={it.l} transform={`translate(${i * 120},0)`}>
          <line x1="0" x2="16" y1="-3" y2="-3" stroke={it.c} strokeWidth="2" strokeDasharray={it.dashed ? "4 3" : undefined} />
          <text x="22" y="0">{it.l}</text>
        </g>
      ))}
    </g>
  );
}

function useHover(n: number) {
  const [i, setI] = useState<number | null>(null);
  const onMove = (e: PointerEvent<SVGRectElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * IW;
    setI(Math.max(0, Math.min(n - 1, Math.round((x / IW) * (n - 1)))));
  };
  return { i, onMove, onLeave: () => setI(null) };
}

function Recovery() {
  const n = 24, cp = 8;
  const base = useMemo(() => Array.from({ length: n }, (_, i) => 40 + i * 1.1 + Math.sin(i * 0.9) * 1.6), []);
  const model = useMemo(() => base.map((v, i) => (i < cp ? v : v + (i - cp) * 2.3 + Math.sin(i) * 1.2)), [base]);
  const lo = 30, hi = 110, h = useHover(n);
  const area = `${path(model.slice(cp), lo, hi, cp, n)}L${f(sx(n - 1, n))},${f(sy(base[n - 1], lo, hi))}${base.slice(cp).reverse().map((v, k) => `L${f(sx(n - 1 - k, n))},${f(sy(v, lo, hi))}`).join("")}Z`;
  return (
    <>
      <Grid lo={lo} hi={hi} fmt={(v) => `$${Math.round(v)}k`} xLabels={["W1", "W6", "W12", "W18", "W24"]} />
      <Legend items={[{ c: C.signal, l: "smart retry" }, { c: C.cool, l: "fixed 3-day retry", dashed: true }]} />
      <motion.path d={area} fill={C.signal} initial={{ opacity: 0 }} whileInView={{ opacity: 0.12 }} viewport={{ once: true }} transition={{ delay: 1.1, duration: 0.8 }} />
      <motion.path d={path(base, lo, hi)} fill="none" stroke={C.cool} strokeWidth="1.5" strokeDasharray="5 4" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: 0.8 }} />
      <motion.path d={path(model, lo, hi)} fill="none" stroke={C.signal} strokeWidth="2.4" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 1.6, ease }} />
      <line x1={sx(cp, n)} x2={sx(cp, n)} y1={M.t} y2={H - M.b} stroke={C.signal} strokeOpacity=".5" strokeDasharray="2 4" />
      <text x={sx(cp, n) + 8} y={M.t + 12} fill={C.signal} fontFamily="var(--font-mono)" fontSize="10">model live · W9</text>
      <text x={W - M.r} y={f(sy((model[n - 1] + base[n - 1]) / 2, lo, hi))} dy="0.35em" textAnchor="end" dx="-8" fill={C.bone} fontFamily="var(--font-display)" fontSize="26">+$1.2M/yr</text>
      <HoverLayer h={h} n={n} rows={(i) => [`week ${i + 1}`, `smart $${model[i].toFixed(0)}k`, `fixed $${base[i].toFixed(0)}k`]} y={(i) => sy(model[i], lo, hi)} />
    </>
  );
}

function Clusters() {
  const pts = useMemo(() => {
    const r = rng(21);
    const centers = [
      { x: 0.22, y: 0.3, c: C.cool, n: "Bargain hunters" },
      { x: 0.5, y: 0.68, c: C.bone, n: "Loyal regulars" },
      { x: 0.78, y: 0.32, c: C.amber, n: "Big-basket" },
      { x: 0.3, y: 0.74, c: C.ash, n: "One-and-done" },
      { x: 0.74, y: 0.76, c: C.signal, n: "Lapsed loyalists" },
    ];
    const out: { x: number; y: number; c: string; k: number }[] = [];
    centers.forEach((ct, k) => {
      const m = k === 4 ? 46 : 70;
      for (let i = 0; i < m; i++) out.push({ x: ct.x + gauss(r) * 0.065, y: ct.y + gauss(r) * 0.06, c: ct.c, k });
    });
    return { out, centers };
  }, []);
  const X = (v: number) => M.l + v * IW, Y = (v: number) => M.t + IH - v * IH;
  const [hk, setHk] = useState<number | null>(null);
  return (
    <>
      <Grid lo={0} hi={100} fmt={(v) => `${Math.round(v)}`} xLabels={["low", "recency →", "high"]} />
      <text x={M.l} y={20} fontFamily="var(--font-mono)" fontSize="10" fill={C.ash}>frequency × recency · 5 segments (k-means)</text>
      {pts.out.map((p, i) => (
        <motion.circle
          key={i}
          cx={f(X(p.x))} cy={f(Y(p.y))} r={p.k === 4 ? 4 : 3}
          fill={p.c}
          initial={{ opacity: 0, scale: 0 }}
          whileInView={{ opacity: hk === null || hk === p.k ? (p.k === 4 ? 0.95 : 0.55) : 0.12, scale: 1 }}
          viewport={{ once: false }}
          transition={{ delay: hk === null ? (i % 70) * 0.008 : 0, duration: 0.5, ease }}
          onPointerEnter={() => setHk(p.k)}
          onPointerLeave={() => setHk(null)}
        />
      ))}
      {pts.centers.map((c, k) => (
        <text key={c.n} x={X(c.x)} y={Y(c.y) - 34} textAnchor="middle" fontFamily="var(--font-mono)" fontSize="10" fill={k === 4 ? C.signal : C.ash} fontWeight={k === 4 ? 600 : 400} opacity={hk === null || hk === k ? 1 : 0.3}>
          {c.n}{k === 4 ? " · 31% of win-back" : ""}
        </text>
      ))}
    </>
  );
}

function Forecast() {
  const n = 30, split = 20;
  const { actual, fc } = useMemo(() => {
    const r = rng(4);
    const actual = Array.from({ length: n }, (_, i) => 120 + 30 * Math.sin(i / 3.2) + i * 1.4 + (i === 9 || i === 22 ? 38 : 0) + gauss(r) * 5);
    const fc = actual.map((v, i) => v + gauss(r) * (i < split ? 4 : 6));
    return { actual, fc };
  }, []);
  const lo = 60, hi = 220, h = useHover(n);
  const band = `${fc.map((v, i) => `${i ? "L" : "M"}${f(sx(i, n))},${f(sy(v + 14 + i * 0.25, lo, hi))}`).join("")}${fc.slice().reverse().map((v, k) => `L${f(sx(n - 1 - k, n))},${f(sy(v - 14 - (n - 1 - k) * 0.25, lo, hi))}`).join("")}Z`;
  return (
    <>
      <Grid lo={lo} hi={hi} fmt={(v) => `${Math.round(v)}`} xLabels={["D1", "D8", "D15", "D22", "D30"]} />
      <Legend items={[{ c: C.bone, l: "actual units" }, { c: C.signal, l: "forecast" }]} />
      <motion.path d={band} fill={C.amber} initial={{ opacity: 0 }} whileInView={{ opacity: 0.12 }} viewport={{ once: true }} transition={{ delay: 0.6, duration: 0.8 }} />
      <motion.path d={path(actual.slice(0, split + 1), lo, hi, 0, n)} fill="none" stroke={C.bone} strokeWidth="1.8" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 1.3, ease }} />
      <motion.path d={path(fc, lo, hi)} fill="none" stroke={C.signal} strokeWidth="2.2" strokeDasharray="1 0" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ delay: 0.3, duration: 1.6, ease }} />
      <rect x={sx(split, n)} y={M.t} width={W - M.r - sx(split, n)} height={IH} fill="rgba(237,232,223,.03)" />
      <text x={sx(split, n) + 8} y={H - M.b - 10} fontFamily="var(--font-mono)" fontSize="10" fill={C.ash}>next 10 days →</text>
      {[9, 22].map((i) => (
        <g key={i}>
          <circle cx={sx(i, n)} cy={f(sy(actual[i], lo, hi))} r="5" fill="none" stroke={C.signal} />
          <text x={sx(i, n)} y={f(sy(actual[i], lo, hi) - 12)} textAnchor="middle" fontFamily="var(--font-mono)" fontSize="10" fill={C.signal}>promo</text>
        </g>
      ))}
      <HoverLayer h={h} n={n} rows={(i) => [`day ${i + 1}`, i <= split ? `actual ${actual[i].toFixed(0)}` : "actual —", `forecast ${fc[i].toFixed(0)}`]} y={(i) => sy(fc[i], lo, hi)} />
    </>
  );
}

function BeforeAfter() {
  const clinics = useMemo(() => {
    const r = rng(9);
    return Array.from({ length: 12 }, (_, i) => { const b = 14 + r() * 9; return { n: `C${i + 1}`, b, a: b * (0.86 + r() * 0.08) }; });
  }, []);
  const hi = 26, bw = IW / clinics.length;
  const [hv, setHv] = useState<number | null>(null);
  return (
    <>
      <Grid lo={0} hi={hi} fmt={(v) => `${Math.round(v)}%`} xLabels={clinics.filter((_, i) => i % 3 === 0 || i === 11).map((c) => c.n)} />
      <Legend items={[{ c: C.ash, l: "no-show · before" }, { c: C.signal, l: "after test" }]} />
      {clinics.map((c, i) => {
        const x = M.l + i * bw + bw * 0.14, w = bw * 0.34;
        return (
          <g key={c.n} onPointerEnter={() => setHv(i)} onPointerLeave={() => setHv(null)} opacity={hv === null || hv === i ? 1 : 0.35}>
            <rect x={M.l + i * bw} y={M.t} width={bw} height={IH} fill="transparent" />
            <motion.rect x={x} width={w} fill="rgba(143,148,158,.45)" rx="2" initial={{ y: sy(0, 0, hi), height: 0 }} whileInView={{ y: sy(c.b, 0, hi), height: sy(0, 0, hi) - sy(c.b, 0, hi) }} viewport={{ once: true }} transition={{ delay: i * 0.04, duration: 0.9, ease }} />
            <motion.rect x={x + w + 3} width={w} fill={C.signal} rx="2" initial={{ y: sy(0, 0, hi), height: 0 }} whileInView={{ y: sy(c.a, 0, hi), height: sy(0, 0, hi) - sy(c.a, 0, hi) }} viewport={{ once: true }} transition={{ delay: 0.15 + i * 0.04, duration: 0.9, ease }} />
            {hv === i && (
              <text x={x + w} y={sy(c.b, 0, hi) - 10} textAnchor="middle" fontFamily="var(--font-mono)" fontSize="10" fill={C.bone}>
                {c.b.toFixed(1)}% → {c.a.toFixed(1)}%
              </text>
            )}
          </g>
        );
      })}
    </>
  );
}

function HoverLayer({ h, n, rows, y }: { h: ReturnType<typeof useHover>; n: number; rows: (i: number) => string[]; y: (i: number) => number }) {
  return (
    <>
      {h.i !== null && (
        <g pointerEvents="none">
          <line x1={sx(h.i, n)} x2={sx(h.i, n)} y1={M.t} y2={H - M.b} stroke="rgba(237,232,223,.25)" />
          <circle cx={sx(h.i, n)} cy={y(h.i)} r="4.5" fill={C.signal} />
          <g transform={`translate(${Math.min(sx(h.i, n) + 12, W - 150)},${M.t + 26})`}>
            <rect width="138" height={rows(h.i).length * 16 + 12} rx="6" fill="#0b0d13" stroke="rgba(237,232,223,.15)" />
            {rows(h.i).map((t, k) => (
              <text key={k} x="10" y={20 + k * 16} fontFamily="var(--font-mono)" fontSize="10" fill={k ? C.bone : C.ash}>{t}</text>
            ))}
          </g>
        </g>
      )}
      <rect x={M.l} y={M.t} width={IW} height={IH} fill="transparent" onPointerMove={h.onMove} onPointerLeave={h.onLeave} />
    </>
  );
}

const SUMMARY: Record<ChartKind, string> = {
  recovery: "Weekly recovered revenue: the smart-retry model pulls away from the fixed 3-day retry after it goes live in week 9.",
  clusters: "Customers plotted by frequency and recency fall into five segments; the small Lapsed loyalists cluster drives 31% of win-back revenue.",
  forecast: "Forecast tracks actual daily units closely, including promotion spikes, and extends ten days ahead with an uncertainty band.",
  beforeAfter: "No-show rate fell in all 12 clinics after the two-step reminder test.",
};

export default function ProjectChart({ kind, className }: { kind: ChartKind; className?: string }) {
  const Body = { recovery: Recovery, clusters: Clusters, forecast: Forecast, beforeAfter: BeforeAfter }[kind];
  return (
    <figure className={className}>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full overflow-visible" role="img" aria-label={SUMMARY[kind]}>
        <Body />
      </svg>
      <figcaption className="sr-only">{SUMMARY[kind]} Sample data.</figcaption>
    </figure>
  );
}
