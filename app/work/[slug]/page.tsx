import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { profile } from "@/content/profile";
import ProjectChart from "@/components/charts/ProjectChart";
import ShapeSetter from "@/components/canvas/ShapeSetter";
import Footer from "@/components/sections/Footer";

export function generateStaticParams() {
  return profile.projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = profile.projects.find((x) => x.slug === slug);
  if (!p) return {};
  return { title: p.title, description: `${p.summary} Impact: ${p.impact} ${p.impactLabel}.` };
}

export default async function CaseStudy({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const i = profile.projects.findIndex((x) => x.slug === slug);
  if (i < 0) notFound();
  const p = profile.projects[i];
  const next = profile.projects[(i + 1) % profile.projects.length];
  const steps = [
    ["01", "The question", p.question],
    ["02", "The data", p.data],
    ["03", "The method", p.method],
    ["04", "The insight", p.insight],
  ];

  return (
    <>
      <ShapeSetter shape="surface" />
      <article className="gutter relative pb-[12vh] pt-36">
        <Link href="/#work" className="label link-line !text-bone">← All case studies</Link>
        <p className="label mt-12">Case {String(i + 1).padStart(2, "0")} · {p.client} · {p.year} · {p.category}</p>
        <h1 className="display mt-6 max-w-6xl text-[clamp(52px,8vw,140px)]">{p.title}</h1>

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          <div className="panel rounded-3xl p-8 md:col-span-1">
            <p className="label">Impact</p>
            <p className="display mt-4 text-[clamp(88px,10vw,180px)] leading-[0.8] text-signal">{p.impact}</p>
            <p className="label mt-3 !text-bone">{p.impactLabel}</p>
          </div>
          {p.secondary.map((s) => (
            <div key={s.label} className="panel rounded-3xl p-8">
              <p className="label">Also</p>
              <p className="display mt-4 text-[clamp(64px,6vw,110px)] leading-[0.85]">{s.value}</p>
              <p className="label mt-3">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="panel mt-6 rounded-[32px] p-5 md:p-10">
          <p className="label mb-4 flex justify-between"><span>Fig. 1 · {p.summary}</span><span>Sample data</span></p>
          <ProjectChart kind={p.chart} />
        </div>

        <ol className="mt-[12vh] grid gap-y-16">
          {steps.map(([n, h, body]) => (
            <li key={n} className="grid gap-6 border-t border-bone/10 pt-8 md:grid-cols-12">
              <p className="label md:col-span-2"><span className="text-signal">({n})</span></p>
              <h2 className="display text-4xl md:col-span-3 md:text-5xl">{h}</h2>
              <p className="text-[clamp(20px,1.7vw,26px)] leading-snug text-bone/85 md:col-span-6 md:col-start-7">{body}</p>
            </li>
          ))}
        </ol>

        <div className="mt-[10vh] flex flex-wrap items-center gap-3">
          {p.tools.map((t) => <span key={t} className="rounded-full border border-bone/15 px-4 py-2 font-mono text-xs text-ash">{t}</span>)}
        </div>

        <div className="mt-[14vh] grid gap-8 border-t border-bone/10 pt-10 md:grid-cols-2">
          <Link href="/#contact" className="group">
            <p className="label">Have a question like this?</p>
            <p className="display mt-4 text-[clamp(44px,5vw,84px)] transition-colors group-hover:text-signal">Discuss this project →</p>
          </Link>
          <Link href={`/work/${next.slug}`} className="group md:text-right" data-cursor="Next">
            <p className="label">Next case</p>
            <p className="display mt-4 text-[clamp(32px,3.4vw,56px)] transition-colors group-hover:text-signal">{next.title}</p>
          </Link>
        </div>
      </article>
      <Footer />
    </>
  );
}
