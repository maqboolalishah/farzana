import { profile } from "@/content/profile";

export default function SampleBadge() {
  if (!profile.isSample) return null;
  return (
    <p className="label pointer-events-none fixed bottom-4 left-4 z-[70] rounded-full border border-bone/15 bg-ink/80 px-3 py-1.5 !text-[10px] backdrop-blur">
      Sample content · edit content/profile.ts
    </p>
  );
}
