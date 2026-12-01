import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen max-w-7xl flex-col justify-center px-4">
      <p className="text-5xl font-bold text-aoc-green">404</p>
      <h1 className="mt-4 text-2xl font-bold text-white">Nothing here</h1>
      <p className="mt-2 max-w-xl text-muted">This day isn&apos;t solved yet, or the page doesn&apos;t exist.</p>
      <Link
        href="/"
        className="mt-8 inline-flex items-center gap-2 text-aoc-green transition-colors hover:text-aoc-gold"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to Calendar
      </Link>
    </main>
  );
}
