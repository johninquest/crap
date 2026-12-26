import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary, hasLocale, type Locale } from "../dictionaries";
import { Header } from "@/components/layout/Header";
import { RulesFinder } from "./RulesFinder";
import { ShareBar } from "@/components/ui/ShareBar";
import { BRAND } from "@/lib/config";
import { buildAlternates, OG_IMAGE } from "@/lib/seo";
import {
  QuizPreview,
  QuizStructuredData,
  type PreviewQuestion,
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
    title: `${dict.rulesFinder.metaTitle} – ${BRAND.name}`,
    description: dict.rulesFinder.metaDesc,
    openGraph: {
      title: `${dict.rulesFinder.metaTitle} – ${BRAND.name}`,
      description: dict.rulesFinder.metaDesc,
      type: "website",
      images: OG_IMAGE,
    },
    twitter: {
      card: "summary_large_image",
    },
    alternates: buildAlternates(lang, "/rules-finder"),
  };
}

export default async function RulesFinderPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang as Locale);

  const previewQuestions: PreviewQuestion[] = (
    ["q1", "q2", "q3"] as const
  ).map((id) => {
    const q = dict.rulesFinder.questions[id];
    return { text: q.text, options: [q.yes, q.no, q.unsure] };
  });

  return (
    <>
      <QuizStructuredData
        name={dict.rulesFinder.pageTitle}
        description={dict.rulesFinder.metaDesc}
        path="/rules-finder"
        lang={lang}
        questions={previewQuestions}
      />
      <Header lang={lang} langSwitch={dict.common.langSwitch} />
      <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-10">
        <div className="mb-8 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-text mb-2">
              {dict.rulesFinder.pageTitle}
            </h1>
            <p className="text-text-muted">{dict.rulesFinder.pageSubtitle}</p>
          </div>
          <ShareBar
            path={`/${lang}/rules-finder`}
            title={dict.rulesFinder.pageTitle}
            labels={dict.common.share}
            analytics={{ contentType: "quiz", slug: "rules-finder", lang }}
            className="shrink-0"
          />
        </div>
        <RulesFinder lang={lang} dict={dict} />
        <QuizPreview title={dict.quiz.common.previewTitle} questions={previewQuestions} />
      </main>
    </>
  );
}
