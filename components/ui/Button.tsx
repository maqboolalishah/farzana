import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import Magnetic from "./Magnetic";

type Props = { href: string; children: ReactNode; variant?: "solid" | "ghost"; external?: boolean; className?: string; download?: boolean };

export default function Button({ href, children, variant = "solid", external, className, download }: Props) {
  const cls = cn(
    "group relative inline-flex items-center gap-3 overflow-hidden rounded-full px-7 py-4 font-mono text-[12px] uppercase tracking-[0.14em] transition-colors duration-500",
    variant === "solid" ? "bg-bone text-ink" : "border border-bone/20 text-bone hover:border-bone/60",
    className,
  );
  const inner = (
    <>
      {variant === "solid" && (
        <span className="absolute inset-0 translate-y-full rounded-full bg-signal transition-transform duration-500 ease-[var(--ease-expo)] group-hover:translate-y-0" />
      )}
      <span className="relative z-10 flex items-center gap-3">{children}</span>
    </>
  );
  return (
    <Magnetic>
      {external || download ? (
        <a href={href} className={cls} target={download ? undefined : "_blank"} rel="noopener" download={download || undefined}>{inner}</a>
      ) : (
        <Link href={href} className={cls}>{inner}</Link>
      )}
    </Magnetic>
  );
}
