import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        // Everyone (browsers, search engines, AI assistants acting on a
        // user's behalf) may crawl the public pages.
        userAgent: "*",
        allow: "/",
        disallow: [
          // System info page is not intended for indexing
          "/en/sys",
          "/de/sys",
          // Result pages are personal, session-bound and noindexed
          "/en/risk-check/result",
          "/de/risk-check/result",
          "/en/ai-check/result",
          "/de/ai-check/result",
          "/en/gdpr-check/result",
          "/de/gdpr-check/result",
          "/en/nis2-check/result",
          "/de/nis2-check/result",
          "/en/insurance-readiness-check/result",
          "/de/insurance-readiness-check/result",
          "/en/rules-finder/result",
          "/de/rules-finder/result",
        ],
      },
      {
        // Bulk training-data harvesters are not welcome. AI *search* and
        // agent crawlers (OAI-SearchBot, Google-Extended, PerplexityBot,
        // ClaudeBot…) intentionally stay under the allow-all "*" rule above.
        userAgent: [
          "GPTBot",
          "CCBot",
          "ai2bot",
          "Amazonbot",
          "Applebot-Extended",
          "Bytespider",
          "Meta-ExternalAgent",
          "Timpibot",
        ],
        disallow: "/",
      },
    ],
    sitemap: "https://cyberchecklist.app/sitemap.xml",
  };
}
