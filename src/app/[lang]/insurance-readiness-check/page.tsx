import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary, hasLocale, type Locale } from "../dictionaries";
import { Header } from "@/components/layout/Header";
import { QuizFlow } from "@/components/quiz/QuizFlow";
import { ShareBar } from "@/components/ui/ShareBar";
import { getLocalizedQuiz } from "@/lib/quiz/registry";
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
    title: `${dict.quiz.insuranceReadiness.metaTitle} – ${BRAND.name}`,
    description: dict.quiz.insuranceReadiness.metaDesc,
    openGraph: {
      title: `${dict.quiz.insuranceReadiness.metaTitle} – ${BRAND.name}`,
      description: dict.quiz.insuranceReadiness.metaDesc,
      type: "website",
      images: OG_IMAGE,
    },
    twitter: {
      card: "summary_large_image",
    },
    alternates: buildAlternates(lang, "/insurance-readiness-check"),
  };
}

export default async function InsuranceReadinessCheckPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang as Locale);
  const localizedQuiz = getLocalizedQuiz("insurance-readiness", dict);
  const previewQuestions = toPreviewQuestions(localizedQuiz.questions);

  return (
    <>
      <QuizStructuredData
        name={dict.quiz.insuranceReadiness.title}
        description={dict.quiz.insuranceReadiness.metaDesc}
        path="/insurance-readiness-check"
        lang={lang}
        questions={previewQuestions}
      />
      <Header lang={lang} langSwitch={dict.common.langSwitch} />
      <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-10">
        <div className="mb-8 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-text mb-2">
              {dict.quiz.insuranceReadiness.title}
            </h1>
            <p className="text-text-muted">{dict.quiz.insuranceReadiness.subtitle}</p>
          </div>
          <ShareBar
            path={`/${lang}/insurance-readiness-check`}
            title={dict.quiz.insuranceReadiness.title}
            labels={dict.common.share}
            analytics={{ contentType: "quiz", slug: "insurance-readiness-check", lang }}
            className="shrink-0"
          />
        </div>
        <QuizFlow lang={lang} localizedQuiz={localizedQuiz} dict={dict} />
        <QuizPreview title={dict.quiz.common.previewTitle} questions={previewQuestions} />
      </main>
    </>
  );
}
