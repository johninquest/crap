// Google Analytics 4 loader with Google Consent Mode v2.
//
// Ordering matters: consent defaults are pushed onto the dataLayer *before*
// gtag.js is fetched, so no hit is ever sent with an implied "granted" state.
// While consent is undecided or denied the property is configured with
// `storage: "none"`, which keeps sending cookieless pageviews — that is what
// preserves country-level attribution after a visitor declines.

declare global {
  interface Window {
    dataLayer?: unknown[];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    gtag?: (...args: any[]) => void;
  }
}

export type ConsentMode = "granted" | "denied";

/** `null` means no choice made yet; it behaves exactly like "denied". */
export type EffectiveConsent = ConsentMode | null;

const CONSENT_STATUSES = [
  "ad_storage",
  "ad_user_data",
  "ad_personalization",
  "analytics_storage",
] as const;

type ConsentFlags = Record<(typeof CONSENT_STATUSES)[number], ConsentMode>;

function flags(mode: ConsentMode): ConsentFlags {
  return CONSENT_STATUSES.reduce(
    (acc, status) => ({ ...acc, [status]: mode }),
    {} as ConsentFlags
  );
}

let initialized = false;

/**
 * Creates the gtag command queue, sets Consent Mode defaults, fetches gtag.js
 * and issues the first `config` for the given (effective) consent state.
 * Idempotent — safe to call from every mount of the Analytics component.
 */
export function initGA(measurementId: string, consent: EffectiveConsent): void {
  if (typeof window === "undefined" || initialized) return;
  initialized = true;

  const mode: ConsentMode = consent === "granted" ? "granted" : "denied";

  window.dataLayer = window.dataLayer ?? [];
  // Matches Google's official snippet: gtag.js reads queued dataLayer entries as
  // the `arguments` object it was called with, so this cannot use rest params.
  window.gtag ??= function gtag() {
    // eslint-disable-next-line prefer-rest-params
    (window.dataLayer = window.dataLayer ?? []).push(arguments);
  };

  // Defaults are always "denied"; a stored grant is applied via `update`.
  window.gtag("consent", "default", { ...flags("denied"), wait_for_update: 500 });
  window.gtag("js", new Date());

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
  document.head.appendChild(script);

  if (mode === "granted") window.gtag("consent", "update", flags("granted"));
  sendConfig(measurementId, mode);
}

function sendConfig(measurementId: string, mode: ConsentMode): void {
  window.gtag?.("config", measurementId, {
    storage: mode === "granted" ? "auto" : "none",
    send_page_view: false, // SPA: page_view is emitted manually by Analytics
  });
}

/** Applies a runtime consent change (accept, decline, or withdraw). */
export function applyConsent(measurementId: string, mode: ConsentMode): void {
  if (typeof window === "undefined") return;
  if (!initialized) {
    initGA(measurementId, mode);
    return;
  }
  window.gtag?.("consent", "update", flags(mode));
  sendConfig(measurementId, mode);
}

export function trackPageView(path: string, search: string): void {
  if (typeof window === "undefined") return;
  window.gtag?.("event", "page_view", {
    page_path: path + search,
    page_location: window.location.href,
  });
}
