"use client";

import { Suspense, useEffect, useSyncExternalStore } from "react";
import { ConsentBanner } from "./ConsentBanner";
import { PageViewTracker } from "./PageViewTracker";
import { applyConsent, initGA } from "@/lib/gtag";
import { GA_MEASUREMENT_ID } from "@/lib/config";
import {
  closeConsentDialog,
  getConsentServerSnapshot,
  getConsentSnapshot,
  initConsent,
  persistConsent,
  subscribeConsent,
  type ConsentDecision,
} from "@/lib/consent";
import type { ConsentDict } from "@/lib/types/dictionary";

interface AnalyticsProps {
  lang: string;
  consent: ConsentDict;
}

/**
 * Owns the GA4 lifecycle: consent state, script injection, pageviews, and the
 * consent banner. Mounted once by the locale layout.
 */
export function Analytics({ lang, consent }: AnalyticsProps) {
  const id = GA_MEASUREMENT_ID;
  const state = useSyncExternalStore(
    subscribeConsent,
    getConsentSnapshot,
    getConsentServerSnapshot
  );

  // Once per page load: read the stored choice, then load gtag.js with the
  // Consent Mode defaults queued ahead of it.
  useEffect(() => {
    if (!id) return;
    initGA(id, initConsent());
  }, [id]);

  if (!id) return null;

  const choose = (decision: ConsentDecision) => {
    persistConsent(decision);
    applyConsent(id, decision);
  };

  return (
    <>
      {/* Pageviews must keep flowing after the banner closes, so the tracker
          stays mounted independently of the dialog. */}
      <Suspense fallback={null}>
        <PageViewTracker enabled={state.ready} />
      </Suspense>

      {/* Declining persists "denied"; closing persists nothing, so the dialog
          returns on the next visit until a real choice is made. */}
      {state.dialogOpen && (
        <ConsentBanner
          dict={consent}
          lang={lang}
          onAccept={() => choose("granted")}
          onDecline={() => choose("denied")}
          onClose={closeConsentDialog}
        />
      )}
    </>
  );
}
