"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { SITE_URL } from "@/lib/seo";
import { trackEvent } from "@/lib/analytics";

interface ShareBarProps {
  path: string;
  title: string;
  labels: {
    copyLink: string;
    copied: string;
    nativeShare: string;
  };
  analytics: {
    contentType: string;
    slug: string;
    lang: string;
  };
  className?: string;
}

async function copyText(text: string): Promise<boolean> {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to the legacy fallback for non-secure contexts.
    }
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();

  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  document.body.removeChild(textarea);
  return ok;
}

const subscribeNoop = () => () => {};

const buttonClass =
  "group relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-text-muted transition-colors hover:border-primary/40 hover:bg-primary-soft hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

const tooltipClass =
  "pointer-events-none absolute bottom-full left-1/2 z-20 mb-1.5 -translate-x-1/2 whitespace-nowrap rounded-md bg-text px-2 py-1 text-xs font-medium text-bg opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100";

export function ShareBar({
  path,
  title,
  labels,
  analytics,
  className = "",
}: ShareBarProps) {
  const [copied, setCopied] = useState(false);
  const canNativeShare = useSyncExternalStore(
    subscribeNoop,
    () => typeof navigator.share === "function",
    () => false
  );
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const url = `${SITE_URL}${path}`;

  useEffect(() => {
    return () => {
      if (resetTimer.current) clearTimeout(resetTimer.current);
    };
  }, []);

  async function handleCopy() {
    const ok = await copyText(url);
    if (!ok) return;

    setCopied(true);
    trackEvent("share_clicked", {
      method: "copy",
      content_type: analytics.contentType,
      slug: analytics.slug,
      lang: analytics.lang,
    });

    if (resetTimer.current) clearTimeout(resetTimer.current);
    resetTimer.current = setTimeout(() => setCopied(false), 2000);
  }

  async function handleNativeShare() {
    try {
      await navigator.share({ title, url });
      trackEvent("share_clicked", {
        method: "native",
        content_type: analytics.contentType,
        slug: analytics.slug,
        lang: analytics.lang,
      });
    } catch {
      // User dismissed the share sheet or sharing failed — nothing to do.
    }
  }

  return (
    <div className={`inline-flex items-center gap-1 ${className}`}>
      <button
        type="button"
        onClick={handleCopy}
        aria-label={labels.copyLink}
        className={buttonClass}
      >
        {copied ? (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-[18px] w-[18px]"
            aria-hidden="true"
          >
            <path d="M20 6 9 17l-5-5" />
          </svg>
        ) : (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-[18px] w-[18px]"
            aria-hidden="true"
          >
            <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
            <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
          </svg>
        )}
        <span className={tooltipClass} aria-hidden="true">
          {copied ? labels.copied : labels.copyLink}
        </span>
      </button>

      {canNativeShare && (
        <button
          type="button"
          onClick={handleNativeShare}
          aria-label={labels.nativeShare}
          className={buttonClass}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-[18px] w-[18px]"
            aria-hidden="true"
          >
            <circle cx="18" cy="5" r="3" />
            <circle cx="6" cy="12" r="3" />
            <circle cx="18" cy="19" r="3" />
            <path d="m8.59 13.51 6.83 3.98" />
            <path d="m15.41 6.51-6.82 3.98" />
          </svg>
          <span className={tooltipClass} aria-hidden="true">
            {labels.nativeShare}
          </span>
        </button>
      )}

      <span className="sr-only" role="status" aria-live="polite">
        {copied ? labels.copied : ""}
      </span>
    </div>
  );
}
