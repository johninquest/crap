import Link from "next/link";
import { BRAND } from "@/lib/config";

/**
 * Real 404 page (status comes from notFound() / unmatched routes).
 * Previously this redirected to "/", which made every unknown URL look like
 * the home page to crawlers and AI agents (soft-404).
 */
export default function NotFound() {
  return (
    <main className="flex-1 flex flex-col items-center justify-center text-center px-4 py-24">
      <p className="text-sm font-semibold text-primary mb-3">404</p>
      <h1 className="text-3xl font-extrabold text-text tracking-tight mb-4">
        Page not found · Seite nicht gefunden
      </h1>
      <p className="text-text-muted max-w-md mb-8">
        The page you were looking for doesn’t exist. / Diese Seite existiert
        nicht.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-4 text-sm font-semibold">
        <Link href="/en" className="text-primary hover:underline underline-offset-2">
          {BRAND.name} (EN)
        </Link>
        <span className="text-border">|</span>
        <Link href="/de" className="text-primary hover:underline underline-offset-2">
          {BRAND.name} (DE)
        </Link>
        <span className="text-border">|</span>
        <Link href="/en/blog" className="text-primary hover:underline underline-offset-2">
          Blog
        </Link>
      </div>
    </main>
  );
}
