"use client";

import { useRef, useState, type FormEvent } from "react";
import { profile } from "@/content/profile";
import { useShape } from "@/lib/useShape";
import SectionLabel from "@/components/ui/SectionLabel";
import Magnetic from "@/components/ui/Magnetic";

type Status = { kind: "idle" | "sending" | "ok" | "error"; msg: string };

export default function Contact() {
  const root = useRef<HTMLElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState<Status>({ kind: "idle", msg: "" });
  const [copied, setCopied] = useState(false);
  useShape(root, "decision");

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const data = Object.fromEntries(fd) as Record<string, string>;
    if (!data.name?.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email ?? "") || (data.message ?? "").trim().length < 10) {
      setStatus({ kind: "error", msg: "Please add your name, a valid email and a message of at least 10 characters." });
      return;
    }
    setStatus({ kind: "sending", msg: "Sending…" });
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      if (res.ok) {
        form.current?.reset();
        setStatus({ kind: "ok", msg: "1 row inserted. I’ll reply within 24 hours." });
        return;
      }
      if (res.status !== 501) throw new Error(String(res.status));
    } catch {
      /* network or provider error: fall through to the email draft */
    }
    const body = `${data.message}\n\n— ${data.name}${data.company ? `, ${data.company}` : ""} <${data.email}>`;
    window.location.href = `mailto:${profile.contact.email}?subject=${encodeURIComponent(`Hello from ${data.name}`)}&body=${encodeURIComponent(body)}`;
    setStatus({ kind: "ok", msg: "Your email app has the draft. Hit send and it’s done." });
  }

  async function copy() {
    try { await navigator.clipboard.writeText(profile.contact.email); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch {}
  }

  const field = "w-full border-b border-bone/20 bg-transparent py-4 text-lg text-bone outline-none transition-colors placeholder:text-ash/60 focus:border-signal";

  return (
    <section ref={root} id="contact" tabIndex={-1} aria-labelledby="contact-h" className="gutter relative min-h-screen py-[16vh]">
      <SectionLabel n="05">Contact</SectionLabel>
      <h2 id="contact-h" className="legible display mt-8 text-[clamp(64px,13vw,240px)] leading-[0.82]">
        Every analysis<br />ends in a <em className="text-signal">decision.</em>
      </h2>
      <p className="display mt-6 text-[clamp(28px,3vw,48px)] text-ash">Let’s make yours.</p>

      <div className="mt-[10vh] grid gap-12 lg:grid-cols-12">
        <form ref={form} onSubmit={submit} noValidate className="panel rounded-[28px] p-7 md:p-10 lg:col-span-7" aria-describedby="form-status">
          <p className="label mb-2"><span className="text-signal">INSERT INTO</span> conversations</p>
          <div className="grid gap-2 md:grid-cols-2 md:gap-x-8">
            <label className="block"><span className="sr-only">Your name</span><input name="name" autoComplete="name" placeholder="Your name" className={field} required /></label>
            <label className="block"><span className="sr-only">Email</span><input name="email" type="email" autoComplete="email" placeholder="you@company.com" className={field} required /></label>
            <label className="block md:col-span-2"><span className="sr-only">Company (optional)</span><input name="company" autoComplete="organization" placeholder="Company (optional)" className={field} /></label>
            <label className="block md:col-span-2"><span className="sr-only">Message</span><textarea name="message" rows={4} placeholder="The question you need answered…" className={`${field} resize-none`} required /></label>
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-6">
            <Magnetic>
              <button type="submit" disabled={status.kind === "sending"} className="group relative grid h-32 w-32 place-items-center overflow-hidden rounded-full bg-signal font-mono text-[11px] uppercase tracking-[0.16em] text-ink transition-transform duration-500 hover:scale-105 disabled:opacity-60 md:h-36 md:w-36">
                <span className="absolute inset-0 translate-y-full rounded-full bg-bone transition-transform duration-500 ease-[var(--ease-expo)] group-hover:translate-y-0" />
                <span className="relative">Send ↗</span>
              </button>
            </Magnetic>
            <p id="form-status" role="status" aria-live="polite" className={`max-w-xs font-mono text-xs ${status.kind === "error" ? "text-signal" : "text-bone"}`}>{status.msg}</p>
          </div>
        </form>

        <div className="panel flex flex-col justify-between gap-10 rounded-[28px] p-7 md:p-10 lg:col-span-5 lg:col-start-8">
          <div>
            <p className="label">Email</p>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <a href={`mailto:${profile.contact.email}`} className="link-line text-[clamp(20px,1.9vw,28px)]">{profile.contact.email}</a>
              <button type="button" onClick={copy} className="rounded-full border border-bone/20 px-3 py-1.5 font-mono text-[10px] uppercase tracking-widest text-ash transition-colors hover:border-signal hover:text-signal">
                {copied ? "Copied ✓" : "Copy"}
              </button>
            </div>
          </div>
          <ul className="divide-y divide-bone/10 border-y border-bone/10">
            {[
              ["Book a 30-min call", profile.contact.calendly],
              ["LinkedIn", profile.contact.linkedin],
              ["GitHub", profile.contact.github],
              ["Kaggle", profile.contact.kaggle],
              ...(profile.contact.resume ? [["Résumé (PDF)", profile.contact.resume]] : []),
            ].map(([l, h]) => (
              <li key={l}>
                <a href={h} target="_blank" rel="noopener" className="group flex items-center justify-between py-4 text-lg transition-colors hover:text-signal">
                  {l}<span className="transition-transform duration-500 group-hover:-rotate-45">→</span>
                </a>
              </li>
            ))}
          </ul>
          <p className="label">{profile.availability}</p>
        </div>
      </div>
    </section>
  );
}
