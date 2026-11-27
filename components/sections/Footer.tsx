import { profile } from "@/content/profile";
import LocalTime from "@/components/ui/LocalTime";

export default function Footer() {
  return (
    <footer className="gutter relative z-10 overflow-hidden border-t border-bone/10 pb-16 pt-10">
      <div className="label flex flex-wrap justify-between gap-4">
        <span>{profile.location} · <LocalTime /> {profile.timezoneLabel}</span>
        <span>Press ⌘K to query this site</span>
        <a href="#top" className="link-line !text-bone">Back to top ↑</a>
      </div>
      <p className="display outline-text mt-10 select-none whitespace-nowrap text-[17vw] leading-none" aria-hidden="true">
        {profile.firstName} <em>{profile.lastName}</em>
      </p>
      <p className="label mt-4">© {profile.name}. Built with Next.js, three.js and an unreasonable amount of SQL.</p>
    </footer>
  );
}
