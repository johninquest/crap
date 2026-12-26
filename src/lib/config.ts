export const BRAND = {
  namePrefix: "Cyber",
  nameSuffix: "Checklist",
  get name() {
    return this.namePrefix + this.nameSuffix;
  },
  tagline:
    "A quick, clear check to understand your cyber risk — and what actually matters right now. No jargon, no scare tactics.",
  storageKey: "cyberclar_result",
} as const;

export const GA_MEASUREMENT_ID =
  process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? "";

/**
 * Build-time flag. NEXT_PUBLIC_* values are inlined at build, so this is a
 * literal in the emitted bundle and lets disabled builds drop analytics
 * entirely — including UI that would otherwise do nothing.
 */
export const GA_ENABLED = GA_MEASUREMENT_ID !== "";

export const QUIZ_STORAGE_KEYS = {
  nis2:                  "quiz_nis2_result",
  gdpr:                  "quiz_gdpr_result",
  "ai-check":            "quiz_ai_result",
  "insurance-readiness": "quiz_insurance_readiness_result",
} as const;
