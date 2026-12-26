"use client";

import { openConsentDialog } from "@/lib/consent";

/** Reopens the consent banner so a choice can be changed (GDPR withdrawal). */
export function CookiePreferencesLink({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={openConsentDialog}
      className="hover:text-primary transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      {label}
    </button>
  );
}
