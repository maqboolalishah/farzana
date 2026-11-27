import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import "./globals.css";
import { profile } from "@/content/profile";
import SmoothScroll from "@/components/ui/SmoothScroll";
import SceneMount from "@/components/canvas/SceneMount";
import Cursor from "@/components/ui/Cursor";
import Nav from "@/components/ui/Nav";
import Preloader from "@/components/ui/Preloader";
import CommandPalette from "@/components/ui/CommandPalette";
import SampleBadge from "@/components/ui/SampleBadge";

const geist = Geist({ variable: "--font-geist", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const instrument = Instrument_Serif({
  variable: "--font-instrument",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

const description = `${profile.name}, ${profile.title}. ${profile.positioning} Case studies in fintech, e-commerce and healthcare analytics.`;

export const metadata: Metadata = {
  metadataBase: new URL(profile.siteUrl),
  title: { default: `${profile.name} — ${profile.title}`, template: `%s — ${profile.name}` },
  description,
  openGraph: {
    type: "profile",
    title: `${profile.name} — ${profile.title}`,
    description,
    url: profile.siteUrl,
  },
  twitter: { card: "summary_large_image", title: `${profile.name} — ${profile.title}`, description },
};

export const viewport: Viewport = { themeColor: "#05060a" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geist.variable} ${geistMono.variable} ${instrument.variable} antialiased`}>
      <body className="grain min-h-screen">
        <a
          href="#main"
          className="fixed left-4 top-[-80px] z-[200] rounded-md bg-signal px-4 py-3 font-mono text-xs uppercase tracking-widest text-ink focus:top-4"
        >
          Skip to content
        </a>
        <SceneMount />
        <div className="vignette" aria-hidden="true" />
        <Preloader />
        <SmoothScroll />
        <Nav />
        <main id="main" tabIndex={-1} className="relative z-10">
          {children}
        </main>
        <CommandPalette />
        <Cursor />
        <SampleBadge />
      </body>
    </html>
  );
}
