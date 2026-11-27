import Link from "next/link";

export default function NotFound() {
  return (
    <section className="gutter flex min-h-screen flex-col justify-center">
      <p className="label">Error 404 · 0 rows returned</p>
      <h1 className="display mt-6 text-[18vw]">Null.</h1>
      <Link href="/" className="label link-line mt-8 w-fit !text-bone">← Back to the dataset</Link>
    </section>
  );
}
