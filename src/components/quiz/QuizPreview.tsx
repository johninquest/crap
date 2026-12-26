import { SITE_URL } from "@/lib/seo";

export interface PreviewQuestion {
  text: string;
  options: string[];
}

interface QuizPreviewProps {
  title: string;
  questions: PreviewQuestion[];
}

/**
 * Server-rendered question list so the full check content is visible in the
 * initial HTML. The interactive flow (QuizFlow) only renders questions after
 * the client-side "Start" click, which leaves AI agents and text browsers
 * with just the intro copy. This preview makes the content readable.
 */
export function QuizPreview({ title, questions }: QuizPreviewProps) {
  return (
    <details className="mt-12 rounded-2xl border border-border bg-surface p-6">
      <summary className="cursor-pointer text-sm font-semibold text-text">
        {title}
      </summary>
      <ol className="mt-5 space-y-5">
        {questions.map((q, i) => (
          <li key={i}>
            <p className="text-sm font-medium text-text leading-relaxed">
              {i + 1}. {q.text}
            </p>
            <ul className="mt-1.5 space-y-1 pl-5 text-sm text-text-muted list-disc">
              {q.options.map((opt, j) => (
                <li key={j}>{opt}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </details>
  );
}

interface QuizJsonLdProps {
  name: string;
  description: string;
  /** Route path after the locale segment, e.g. "/gdpr-check" */
  path: string;
  lang: string;
  questions: PreviewQuestion[];
}

/** Emits schema.org Quiz JSON-LD describing all questions of a check. */
export function QuizStructuredData({
  name,
  description,
  path,
  lang,
  questions,
}: QuizJsonLdProps) {
  const url = `${SITE_URL}/${lang}${path}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Quiz",
    name,
    description,
    url,
    inLanguage: lang,
    isAccessibleForFree: true,
    hasPart: questions.map((q, i) => ({
      "@type": "Question",
      "@id": `${url}#question-${i + 1}`,
      name: q.text,
      answerCount: q.options.length,
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}

/** Maps localized quiz/assessment questions to the preview shape. */
export function toPreviewQuestions(
  questions: Array<{ text: string; options: Array<{ label: string }> }>
): PreviewQuestion[] {
  return questions.map((q) => ({
    text: q.text,
    options: q.options.map((o) => o.label),
  }));
}
