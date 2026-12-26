import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary, hasLocale, type Locale } from "../dictionaries";
import { Header } from "@/components/layout/Header";
import { AssessmentFlow } from "./AssessmentFlow";
import { ShareBar } from "@/components/ui/ShareBar";
import { getLocalizedQuestions } from "@/lib/assessment/questions";
import { BRAND } from "@/lib/config";
import { buildAlternates, OG_IMAGE } from "@/lib/seo";
import {
  QuizPreview,
  QuizStructuredData,
  toPreviewQuestions,
} from "@/components/quiz/QuizPreview";

export async function generateStaticParams() {
  return [{ lang: "en" }, { lang: "de" }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dict = await getDictionary(lang as Locale);
  return {
    title: `${dict.assessment.metaTitle} – ${BRAND.name}`,
    description: dict.assessment.metaDesc,
    openGraph: {
      title: `${dict.assessment.metaTitle} – ${BRAND.name}`,
      description: dict.assessment.metaDesc,
      type: "website",
      images: OG_IMAGE,
    },
    twitter: {
      card: "summary_large_image",
    },
    alternates: buildAlternates(lang, "/risk-check"),
  };
}

export default async function AssessmentPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang as Locale);
  const localizedQuestions = getLocalizedQuestions(dict.questions);
  const previewQuestions = toPreviewQuestions(localizedQuestions);

  return (
    <>
      <QuizStructuredData
        name={dict.assessment.pageTitle}
        description={dict.assessment.metaDesc}
        path="/risk-check"
        lang={lang}
        questions={previewQuestions}
      />
      <Header lang={lang} langSwitch={dict.common.langSwitch} />
      <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-10">
        <div className="mb-8 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-text mb-2">
              {dict.assessment.pageTitle}
            </h1>
            <p className="text-text-muted">{dict.assessment.pageSubtitle}</p>
          </div>
          <ShareBar
            path={`/${lang}/risk-check`}
            title={dict.assessment.pageTitle}
            labels={dict.common.share}
            analytics={{ contentType: "quiz", slug: "risk-check", lang }}
            className="shrink-0"
          />
        </div>
        <AssessmentFlow
          lang={lang}
          localizedQuestions={localizedQuestions}
          dict={dict}
        />
        <QuizPreview title={dict.quiz.common.previewTitle} questions={previewQuestions} />
      </main>
    </>
  );
}
