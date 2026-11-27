"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { profile } from "@/content/profile";
import { scrollToTarget, lenis } from "./SmoothScroll";

type Cmd = { id: string; group: string; label: string; hint?: string; run: () => void };

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const [toast, setToast] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const show = () => { setQ(""); setActive(0); setOpen(true); };
  const go = (hash: string) => {
    if (window.location.pathname !== "/") router.push("/" + hash);
    else scrollToTarget(hash);
  };

  const cmds: Cmd[] = useMemo(() => [
    { id: "about", group: "Navigate", label: "About", hint: "01", run: () => go("#about") },
    { id: "toolkit", group: "Navigate", label: "Toolkit", hint: "02", run: () => go("#toolkit") },
    { id: "experience", group: "Navigate", label: "Experience", hint: "03", run: () => go("#experience") },
    { id: "work", group: "Navigate", label: "Selected work", hint: "04", run: () => go("#work") },
    { id: "contact", group: "Navigate", label: "Contact — hire Farzana", hint: "05", run: () => go("#contact") },
    ...profile.projects.map((p) => ({
      id: p.slug, group: "Case studies", label: p.title, hint: p.impact, run: () => router.push(`/work/${p.slug}`),
    })),
    {
      id: "copy", group: "Actions", label: "Copy email address", hint: profile.contact.email,
      run: async () => {
        try { await navigator.clipboard.writeText(profile.contact.email); setToast("Copied · 1 row affected"); }
        catch { setToast(profile.contact.email); }
        setTimeout(() => setToast(""), 2000);
      },
    },
    { id: "book", group: "Actions", label: "Book a 30-minute call", hint: "Calendly", run: () => window.open(profile.contact.calendly, "_blank", "noopener") },
    { id: "linkedin", group: "Actions", label: "Open LinkedIn", run: () => window.open(profile.contact.linkedin, "_blank", "noopener") },
    ...(profile.contact.resume ? [{ id: "cv", group: "Actions", label: "Download résumé", run: () => window.open(profile.contact.resume, "_blank") }] : []),
  // eslint-disable-next-line react-hooks/exhaustive-deps
  ], []);

  const list = useMemo(() => {
    const s = q.trim().toLowerCase().replace(/^select\s+\*?\s*(from\s+)?/, "");
    return s ? cmds.filter((c) => (c.label + " " + c.group + " " + (c.hint ?? "")).toLowerCase().includes(s)) : cmds;
  }, [q, cmds]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement).closest("input, textarea");
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); if (open) setOpen(false); else show(); }
      else if (e.key === "/" && !typing && !open) { e.preventDefault(); show(); }
    };
    const ext = () => show();
    window.addEventListener("keydown", key);
    window.addEventListener("palette:open", ext);
    return () => { window.removeEventListener("keydown", key); window.removeEventListener("palette:open", ext); };
   
  }, [open]);

  useEffect(() => {
    if (open) {
      lenis?.stop();
      requestAnimationFrame(() => input.current?.focus());
    } else lenis?.start();
  }, [open]);

  const run = (c?: Cmd) => { if (!c) return; setOpen(false); c.run(); };

  return (
    <>
      {open && (
        <div className="fixed inset-0 z-[250] flex items-start justify-center bg-ink/70 px-4 pt-[14vh] backdrop-blur-sm" onMouseDown={() => setOpen(false)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            className="panel w-full max-w-xl overflow-hidden rounded-2xl"
            onMouseDown={(e) => e.stopPropagation()}
            onKeyDown={(e) => {
              if (e.key === "Escape") setOpen(false);
              else if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(list.length - 1, a + 1)); }
              else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
              else if (e.key === "Enter") { e.preventDefault(); run(list[active]); }
            }}
          >
            <div className="flex items-center gap-3 border-b border-bone/10 px-5 py-4">
              <span className="font-mono text-xs text-signal">sql&gt;</span>
              <input
                ref={input}
                value={q}
                onChange={(e) => { setQ(e.target.value); setActive(0); }}
                placeholder="SELECT * FROM work, or type to search…"
                className="w-full bg-transparent font-mono text-sm text-bone outline-none placeholder:text-ash/60"
                role="combobox"
                aria-expanded="true"
                aria-controls="palette-list"
                aria-activedescendant={list[active] ? `cmd-${list[active].id}` : undefined}
              />
              <kbd className="label rounded border border-bone/15 px-1.5 py-0.5">esc</kbd>
            </div>
            <ul id="palette-list" role="listbox" className="max-h-[50vh] overflow-y-auto p-2" data-lenis-prevent>
              {list.length === 0 && <li className="px-4 py-6 font-mono text-xs text-ash">0 rows. Try “work” or “contact”.</li>}
              {list.map((c, i) => (
                <li
                  key={c.id}
                  id={`cmd-${c.id}`}
                  role="option"
                  aria-selected={i === active}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => run(c)}
                  className={`flex cursor-pointer items-center justify-between gap-4 rounded-lg px-4 py-3 text-sm ${i === active ? "bg-bone/[0.07] text-bone" : "text-ash"}`}
                >
                  <span className="flex items-center gap-3">
                    <span className="label w-24 shrink-0 !text-[10px]">{c.group}</span>
                    <span className="truncate">{c.label}</span>
                  </span>
                  {c.hint && <span className="shrink-0 font-mono text-[11px] text-signal/90">{c.hint}</span>}
                </li>
              ))}
            </ul>
            <div className="label flex justify-between border-t border-bone/10 px-5 py-3 !text-[10px]">
              <span>{list.length} rows</span><span>↑↓ navigate · ↵ run</span>
            </div>
          </div>
        </div>
      )}
      <div role="status" aria-live="polite" className={`fixed bottom-16 left-1/2 z-[260] -translate-x-1/2 rounded-full bg-bone px-4 py-2 font-mono text-[11px] uppercase tracking-widest text-ink transition-all duration-500 ${toast ? "opacity-100" : "pointer-events-none translate-y-3 opacity-0"}`}>
        {toast}
      </div>
    </>
  );
}
