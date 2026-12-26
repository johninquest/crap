import { notFound } from "next/navigation";

/**
 * Unknown localized paths must return a real 404, not a redirect to the
 * home page — soft-404s confuse crawlers and AI agents. Locale-less paths
 * are still handled (redirected to /en|/de) by the proxy.
 */
export default function CatchAll() {
  notFound();
}
