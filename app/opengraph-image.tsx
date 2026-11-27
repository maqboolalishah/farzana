import { ImageResponse } from "next/og";
import { profile } from "@/content/profile";

export const alt = `${profile.name} — ${profile.title}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OG() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "radial-gradient(60% 70% at 78% 45%, #3a1a10 0%, #05060a 70%)", color: "#ede8df", fontFamily: "serif" }}>
        <div style={{ display: "flex", fontSize: 22, letterSpacing: 4, color: "#8f949e", textTransform: "uppercase" }}>{profile.title} · Portfolio</div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 150, lineHeight: 0.9, letterSpacing: -4 }}>
          <span>{profile.firstName}</span>
          <span style={{ fontStyle: "italic", color: "#ff6a3d" }}>{profile.lastName}</span>
        </div>
        <div style={{ display: "flex", fontSize: 32, color: "#ede8df" }}>{profile.positioning}</div>
      </div>
    ),
    size,
  );
}
