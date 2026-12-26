// Analytics helper — dispatches custom events to Google Analytics 4.
//
// The gtag command queue is created by src/lib/gtag.ts; if GA is disabled (no
// NEXT_PUBLIC_GA_MEASUREMENT_ID) this is a no-op, so call sites never need to
// guard.

export function trackEvent(
  eventName: string,
  params?: Record<string, string | number | boolean>
): void {
  if (typeof window === "undefined") return;
  if (typeof window.gtag !== "function") return;

  window.gtag("event", eventName, params ?? {});
}
