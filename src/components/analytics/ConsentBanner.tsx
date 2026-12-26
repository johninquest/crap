"use client";

import { useEffect } from "react";
import type { ConsentDict } from "@/lib/types/dictionary";

interface ConsentBannerProps {
  dict: ConsentDict;
  lang: string;
  onAccept: () => void;
  onDecline: () => void;
  onClose: () => void;
}

/**
 * Bottom sheet that slides up from below. Mounting is the only signal needed —
 * the entrance animation comes from the `animate-slide-up` theme token, so this
 * component holds no state and cannot desync from the stored consent.
 */
export function ConsentBanner({
  dict,
  lang,
  onAccept,
  onDecline,
  onClose,
}: ConsentBannerProps) {
  useEffect(() => {
    // Keep the page behind the dialog from scrolling.
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  return (
    <div
      role="region"
      aria-labelledby="consent-title"
      className="fixed inset-x-0 bottom-0 z-50 animate-slide-up bg-surface border-t border-border shadow-[0_-4px_24px_rgba(17,24,39,0.10)]"
    >
      <div className="max-w-3xl mx-auto px-4 py-5 sm:py-6">
        <h2 id="consent-title" className="text-base font-semibold text-text mb-2">
          {dict.title}
        </h2>
        <p className="text-sm text-text-muted mb-4">{dict.body}</p>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              autoFocus
              onClick={onAccept}
              className="inline-flex items-center justify-center font-semibold rounded-xl bg-primary text-bg px-5 py-2.5 text-sm transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              {dict.accept}
            </button>
            <button
              type="button"
              onClick={onDecline}
              className="inline-flex items-center justify-center font-semibold rounded-xl border-2 border-primary text-primary px-5 py-2.5 text-sm transition-colors hover:bg-primary-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              {dict.decline}
            </button>
          </div>

          <div className="sm:ml-auto flex items-center gap-3">
            <a
              href={`/${lang}/privacy`}
              className="text-sm text-primary underline underline-offset-2 hover:text-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              {dict.privacyLink}
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label={dict.close}
              className="text-text-subtle hover:text-text px-1 py-1 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              &#10005;
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
