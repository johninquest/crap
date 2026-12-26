"use client";

import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { trackPageView } from "@/lib/gtag";

/**
 * Emits a GA4 `page_view` on every client-side navigation.
 *
 * Kept as its own component so the `useSearchParams` call sits behind a Suspense
 * boundary — required for these pages to prerender statically.
 */
export function PageViewTracker({ enabled }: { enabled: boolean }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (!enabled) return;
    const search = searchParams.toString();
    trackPageView(pathname ?? "", search ? `?${search}` : "");
  }, [enabled, pathname, searchParams]);

  return null;
}
