"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { profile } from "@/content/profile";
import LocalTime from "./LocalTime";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/#about", label: "About", n: "01" },
  { href: "/#toolkit", label: "Toolkit", n: "02" },
  { href: "/#experience", label: "Experience", n: "03" },
  { href: "/#work", label: "Work", n: "04" },
  { href: "/#contact", label: "Contact", n: "05" },
];

export default function Nav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const path = usePathname();

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-[80]">
      <div
        className={cn(
          "gutter flex items-center justify-between gap-6 py-5 transition-[background,backdrop-filter] duration-500",
          scrolled && !open && "bg-ink/55 backdrop-blur-md",
        )}
      >
        <Link href="/" className="group flex items-center gap-3" aria-label={`${profile.name}, home`} onClick={() => setOpen(false)}>
          <span className="relative grid h-9 w-9 place-items-center rounded-full border border-bone/20 font-display text-lg italic transition-colors group-hover:border-signal">
            {profile.firstName[0]}
            <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-signal" />
          </span>
          <span className="hidden font-mono text-[11px] uppercase tracking-[0.16em] sm:block">{profile.name}</span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-8 lg:flex">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="group font-mono text-[11px] uppercase tracking-[0.16em] text-ash transition-colors hover:text-bone">
              <span className="mr-1.5 text-signal/80">{l.n}</span>
              <span className="link-line pb-0.5">{l.label}</span>
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-5">
          <span className="label hidden items-center gap-2 md:flex">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-signal opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-signal" />
            </span>
            <span className="text-bone">{profile.available ? "Available" : "Booked"}</span>
            <span className="text-ash/70">·</span>
            <LocalTime /> <span className="hidden xl:inline">{profile.timezoneLabel}</span>
          </span>
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event("palette:open"))}
            className="hidden rounded-full border border-bone/15 px-3 py-2 font-mono text-[11px] text-ash transition-colors hover:border-bone/50 hover:text-bone md:block"
            aria-label="Open command palette"
          >
            ⌘K
          </button>
          <Link href={path === "/" ? "#contact" : "/#contact"} className="hidden rounded-full bg-bone px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-ink transition-colors hover:bg-signal sm:block">
            Hire me
          </Link>
          <button
            type="button"
            className="relative h-10 w-10 rounded-full border border-bone/20 lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((o) => !o)}
          >
            <span className={cn("absolute left-1/2 top-1/2 h-px w-4 -translate-x-1/2 bg-bone transition-transform duration-500", open ? "rotate-45" : "-translate-y-[3px]")} />
            <span className={cn("absolute left-1/2 top-1/2 h-px w-4 -translate-x-1/2 bg-bone transition-transform duration-500", open ? "-rotate-45" : "translate-y-[3px]")} />
          </button>
        </div>
      </div>

      <div
        id="mobile-menu"
        className={cn(
          "gutter fixed inset-0 -z-10 flex flex-col justify-between bg-ink/95 pb-10 pt-28 backdrop-blur-xl transition-[clip-path] duration-700 ease-[var(--ease-expo)] lg:hidden",
          open ? "[clip-path:inset(0_0_0_0)]" : "pointer-events-none [clip-path:inset(0_0_100%_0)]",
        )}
        aria-hidden={!open}
        inert={!open}
      >
        <nav aria-label="Mobile" className="flex flex-col gap-2">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="display flex items-baseline gap-4 text-[15vw] leading-[1.05]">
              <span className="label !text-signal">{l.n}</span>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="label flex justify-between">
          <span>{profile.location}</span>
          <LocalTime />
        </div>
      </div>
    </header>
  );
}
