import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary, hasLocale, type Locale } from "../dictionaries";
import { Header } from "@/components/layout/Header";
import { BRAND } from "@/lib/config";
import { SYSTEM_INFO } from "@/lib/system";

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
    title: `${dict.sys.metaTitle} – ${BRAND.name}`,
    description: dict.sys.metaDesc,
    robots: { index: false, follow: false },
  };
}

export default async function SysPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang as Locale);
  const { sys } = dict;

  const rows = [
    { label: sys.version, value: SYSTEM_INFO.version },
    { label: sys.nextVersion, value: SYSTEM_INFO.nextVersion },
    { label: sys.reactVersion, value: SYSTEM_INFO.reactVersion },
    { label: sys.nodeVersion, value: SYSTEM_INFO.nodeVersion },
    { label: sys.environment, value: SYSTEM_INFO.environment },
  ];

  return (
    <>
      <Header lang={lang} langSwitch={dict.common.langSwitch} />
      <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-10">
        <h1 className="text-2xl font-bold text-text mb-8">{sys.pageTitle}</h1>
        <dl className="bg-surface rounded-2xl border border-border divide-y divide-border">
          {rows.map((row) => (
            <div
              key={row.label}
              className="flex items-center justify-between gap-4 px-6 py-4"
            >
              <dt className="text-sm text-text-muted">{row.label}</dt>
              <dd className="text-sm font-medium text-text font-mono">
                {row.value}
              </dd>
            </div>
          ))}
        </dl>
      </main>
    </>
  );
}
