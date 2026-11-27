export default function SectionLabel({ n, children }: { n: string; children: string }) {
  return (
    <p className="label flex items-center gap-3">
      <span className="text-signal">({n})</span>
      <span className="h-px w-10 bg-bone/20" />
      {children}
    </p>
  );
}
