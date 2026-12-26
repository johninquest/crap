"use client";

import { useReportWebVitals } from "next/web-vitals";
import { getConsentSnapshot } from "@/lib/consent";

// Module-level callback: useReportWebVitals re-reports previously collected
// metrics whenever the function reference changes, so it must stay stable.
const sendToGA = (metric: {
  name: string;
  value: number;
  id: string;
  rating?: string;
}) => {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return;

  // Performance data is not needed for the cookieless attribution that a
  // declined visitor still gets, so it is only sent once analytics is granted.
  if (getConsentSnapshot().decision !== "granted") return;

  window.gtag("event", `web_vitals_${metric.name}`, {
    // GA requires integer values; CLS is a ratio so it is scaled.
    value: Math.round(metric.name === "CLS" ? metric.value * 1000 : metric.value),
    event_label: metric.id,
    metric_rating: metric.rating,
    non_interaction: true,
  });
};

export function WebVitals() {
  useReportWebVitals(sendToGA);
  return null;
}
