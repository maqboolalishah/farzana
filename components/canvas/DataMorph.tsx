"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { gauss, rng } from "@/lib/utils";
import { scene } from "@/lib/scene";

/* ---------------------------------------------------------------------------
 * Six shapes built from the same N points. The vertex shader blends between
 * them, so scrolling literally re-plots one dataset:
 *   0 galaxy (raw data) · 1 globe (profile) · 2 bar city (toolkit)
 *   3 double helix (career) · 4 surface plot (work) · 5 ring → one point (decision)
 * ------------------------------------------------------------------------ */
function buildShapes(N: number) {
  const r = rng(7);
  const S = Array.from({ length: 6 }, () => new Float32Array(N * 3));
  const rand = new Float32Array(N * 3);
  const G = 9;
  const heights = Array.from({ length: G * G }, (_, b) => {
    const i = b % G, j = Math.floor(b / G);
    return 0.35 + 2.5 * Math.pow(Math.sin(i * 0.55 + 0.4) * Math.cos(j * 0.42 - 0.3) * 0.5 + 0.5, 1.6) + r() * 0.35;
  });

  for (let n = 0; n < N; n++) {
    const k = n * 3;
    rand[k] = r(); rand[k + 1] = r(); rand[k + 2] = r();

    // 0 — spiral galaxy
    {
      const arms = 4, arm = n % arms;
      const rad = Math.pow(r(), 1.7) * 3.6 + 0.04;
      const ang = (arm / arms) * Math.PI * 2 + rad * 1.25 + gauss(r) * 0.22;
      const spread = 0.1 + rad * 0.05;
      S[0][k] = Math.cos(ang) * rad + gauss(r) * spread;
      S[0][k + 1] = gauss(r) * spread * (1.2 - rad / 4);
      S[0][k + 2] = Math.sin(ang) * rad + gauss(r) * spread;
    }
    // 1 — globe (fibonacci sphere + sparse core)
    {
      const t = (n + 0.5) / N;
      const phi = Math.acos(1 - 2 * t), th = Math.PI * (1 + Math.sqrt(5)) * n;
      const R = r() < 0.1 ? r() * 1.5 : 2.15 + (r() - 0.5) * 0.05;
      S[1][k] = Math.cos(th) * Math.sin(phi) * R;
      S[1][k + 1] = Math.cos(phi) * R;
      S[1][k + 2] = Math.sin(th) * Math.sin(phi) * R;
    }
    // 2 — 3D bar chart city
    {
      const b = n % (G * G), i = b % G, j = Math.floor(b / G);
      const h = heights[b], sp = 0.46;
      const edge = r() < 0.55;
      let x = (r() - 0.5) * 0.3, z = (r() - 0.5) * 0.3;
      if (edge) { if (r() < 0.5) x = Math.sign(x || 1) * 0.15; else z = Math.sign(z || 1) * 0.15; }
      S[2][k] = (i - (G - 1) / 2) * sp + x;
      S[2][k + 1] = -1.5 + (r() < 0.12 ? h : r() * h);
      S[2][k + 2] = (j - (G - 1) / 2) * sp + z;
    }
    // 3 — rising double helix (career trajectory)
    {
      const t = r(), strand = n % 2, rung = r() < 0.16;
      const ang = t * Math.PI * 7 + strand * Math.PI;
      const lift = (t - 0.5) * 1.9 + Math.pow(t, 3) * 0.6;
      const R = 0.85;
      let y = Math.sin(ang) * R, z = Math.cos(ang) * R;
      if (rung) { const f = r() * 2 - 1; y *= f; z *= f; }
      S[3][k] = (t - 0.5) * 8.4;
      S[3][k + 1] = y + lift + gauss(r) * 0.03;
      S[3][k + 2] = z + gauss(r) * 0.03;
    }
    // 4 — surface plot with residual scatter
    {
      const u = (r() - 0.5) * 6.2, v = (r() - 0.5) * 6.2;
      const f = 0.65 * Math.sin(u * 1.1) * Math.cos(v * 0.9) + 0.35 * Math.sin(u * 0.5 + v * 0.8);
      const scatter = r() < 0.12 ? gauss(r) * 0.45 : 0;
      S[4][k] = u;
      S[4][k + 1] = f + scatter;
      S[4][k + 2] = v;
    }
    // 5 — ring collapsing toward one bright decision point
    {
      if (r() < 0.36) {
        const s = Math.pow(r(), 3) * 0.5;
        S[5][k] = gauss(r) * s; S[5][k + 1] = gauss(r) * s; S[5][k + 2] = gauss(r) * s;
      } else {
        const a = r() * Math.PI * 2, R = 2.2 + gauss(r) * 0.05 + (r() < 0.2 ? r() * 0.9 : 0);
        S[5][k] = Math.cos(a) * R; S[5][k + 1] = Math.sin(a) * R; S[5][k + 2] = gauss(r) * 0.06;
      }
    }
  }
  return { S, rand };
}

const vertex = /* glsl */ `
uniform float uTime, uMorph, uSize, uPixelRatio, uAspect, uDim;
uniform vec2 uPointer;
attribute vec3 aS1; attribute vec3 aS2; attribute vec3 aS3; attribute vec3 aS4; attribute vec3 aS5;
attribute vec3 aRand;
varying vec3 vColor; varying float vAlpha;

const vec3 SIGNAL = vec3(1.0, 0.416, 0.239);
const vec3 AMBER  = vec3(1.0, 0.70, 0.36);
const vec3 COOL   = vec3(0.50, 0.82, 0.78);
const vec3 BONE   = vec3(0.93, 0.91, 0.87);

vec3 shapePos(float i){
  if (i < 0.5) return position;
  if (i < 1.5) return aS1;
  if (i < 2.5) return aS2;
  if (i < 3.5) return aS3;
  if (i < 4.5) return aS4;
  return aS5;
}
vec3 shapeCol(float i, vec3 p){
  if (i < 0.5) { float r = length(p.xz); return mix(mix(AMBER, SIGNAL, smoothstep(0.2, 1.6, r)), COOL, smoothstep(2.0, 3.6, r)); }
  if (i < 1.5) return mix(COOL, BONE, smoothstep(-2.0, 2.0, p.y)) * (length(p) < 1.6 ? 1.25 : 1.0);
  if (i < 2.5) return mix(COOL, SIGNAL, smoothstep(-1.2, 1.2, p.y));
  if (i < 3.5) return mix(COOL, SIGNAL, smoothstep(-4.0, 4.0, p.x));
  if (i < 4.5) return mix(COOL, AMBER, smoothstep(-0.9, 0.9, p.y));
  return length(p) < 0.6 ? SIGNAL * 1.4 : BONE;
}
// divergence-free swirl used while points travel between shapes
vec3 swirl(vec3 p){
  return vec3(sin(p.y * 1.3 + uTime) + cos(p.z * 0.9), sin(p.z * 1.1 - uTime) + cos(p.x * 1.2), sin(p.x * 0.8 + uTime) + cos(p.y * 1.4));
}
void main(){
  float a = floor(uMorph);
  float f = fract(uMorph);
  float t = clamp((f - aRand.z * 0.35) / 0.65, 0.0, 1.0);
  t = t * t * (3.0 - 2.0 * t);
  vec3 p0 = shapePos(a), p1 = shapePos(min(a + 1.0, 5.0));
  vec3 p = mix(p0, p1, t);
  float travel = sin(t * 3.14159);
  p += swirl(p * 0.7 + aRand * 3.0) * travel * 0.55;
  p += vec3(sin(uTime * 0.7 + aRand.x * 6.28), cos(uTime * 0.6 + aRand.y * 6.28), sin(uTime * 0.5 + aRand.z * 6.28)) * 0.018;

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vec4 clip = projectionMatrix * mv;
  vec2 ndc = clip.xy / clip.w;
  vec2 d = (ndc - uPointer) * vec2(uAspect, 1.0);
  float push = smoothstep(0.32, 0.0, length(d));
  mv.xy += normalize(d + 1e-4) * push * 0.45;
  gl_Position = projectionMatrix * mv;

  float size = uSize * (0.55 + aRand.y * 0.9) * (1.0 + push * 0.8);
  gl_PointSize = size * uPixelRatio / -mv.z;

  vColor = mix(shapeCol(a, p0), shapeCol(min(a + 1.0, 5.0), p1), t);
  vColor = mix(vColor, SIGNAL * 1.3, push * 0.8);
  vAlpha = (0.5 + aRand.x * 0.5) * uDim;
}
`;

const fragment = /* glsl */ `
varying vec3 vColor; varying float vAlpha;
void main(){
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.0, d);
  gl_FragColor = vec4(vColor, a * a * vAlpha);
}
`;

// where each shape sits relative to the viewport (desktop / mobile)
const LAYOUT = [
  { x: 0.24, y: -0.02, s: 1.05, tilt: 0.42, dim: 1 },
  { x: 0.36, y: 0.0, s: 0.85, tilt: 0.1, dim: 0.6 },
  { x: 0.0, y: -0.04, s: 0.95, tilt: 0.5, dim: 0.5 },
  { x: 0.0, y: -0.06, s: 1.0, tilt: 0.12, dim: 0.75 },
  { x: 0.18, y: -0.02, s: 0.9, tilt: 0.55, dim: 0.42 },
  { x: 0.24, y: 0.1, s: 0.9, tilt: 0.0, dim: 0.9 },
];

export default function DataMorph({ count, reduced }: { count: number; reduced: boolean }) {
  const group = useRef<THREE.Group>(null);
  const points = useRef<THREE.Points>(null);
  const morph = useRef(0);
  const { size, viewport, gl } = useThree();

  const { geometry, material } = useMemo(() => {
    const { S, rand } = buildShapes(count);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(S[0], 3));
    S.slice(1).forEach((arr, i) => g.setAttribute(`aS${i + 1}`, new THREE.BufferAttribute(arr, 3)));
    g.setAttribute("aRand", new THREE.BufferAttribute(rand, 3));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 10);
    const m = new THREE.ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uMorph: { value: 0 },
        uSize: { value: 46 },
        uPixelRatio: { value: 1 },
        uAspect: { value: 1 },
        uDim: { value: 1 },
        uPointer: { value: new THREE.Vector2(10, 10) },
      },
    });
    return { geometry: g, material: m };
  }, [count]);

  useFrame((_, dt) => {
    if (!points.current) return;
    const u = (points.current.material as THREE.ShaderMaterial).uniforms;
    const mobile = size.width < 820;
    const step = Math.min(dt, 0.05);
    if (!reduced) u.uTime.value += step;
    u.uPixelRatio.value = gl.getPixelRatio();
    u.uAspect.value = size.width / size.height;
    u.uSize.value = mobile ? 34 : 46;

    // ease the morph toward the section's shape
    const target = scene.target;
    morph.current = reduced ? target : THREE.MathUtils.damp(morph.current, target, 1.6, step);
    if (Math.abs(morph.current - target) < 0.0005) morph.current = target;
    u.uMorph.value = morph.current;

    // pointer: shader repulsion + group parallax
    const p = scene.pointer;
    (u.uPointer.value as THREE.Vector2).lerp(new THREE.Vector2(p.x, p.y), 0.15);

    const g = group.current;
    if (!g) return;
    const i = Math.round(morph.current);
    const L = LAYOUT[Math.max(0, Math.min(5, i))];
    const k = 1 - Math.exp(-step * 2.2);
    const tx = mobile ? 0 : L.x * viewport.width;
    const ty = mobile ? viewport.height * 0.12 : L.y * viewport.height;
    const ts = L.s * (mobile ? 0.62 : 1);
    g.position.x += (tx - g.position.x) * k;
    g.position.y += (ty - g.position.y) * k;
    g.scale.setScalar(g.scale.x + (ts - g.scale.x) * k);
    g.rotation.x += (L.tilt + p.y * 0.12 - g.rotation.x) * k;
    if (i === 3) {
      // the helix reads as a time axis, so face it front-on
      const base = Math.round(g.rotation.y / (Math.PI * 2)) * Math.PI * 2;
      g.rotation.y += (base + p.x * 0.15 - g.rotation.y) * k;
    } else if (!reduced) g.rotation.y += step * 0.06 + p.x * 0.004;
    u.uDim.value += ((mobile ? L.dim * (i === 0 || i === 5 ? 0.75 : 0.38) : L.dim) - u.uDim.value) * k;
  });

  return (
    <group ref={group}>
      <points ref={points} geometry={geometry} material={material} frustumCulled={false} />
    </group>
  );
}
