import type { Metadata } from "next";
import experienceList from "@/content/experience.json";
import { buildPageMetadata, normalizeLocale } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; id: string }>;
}): Promise<Metadata> {
  const { lang, id } = await params;
  const locale = normalizeLocale(lang);
  const idNum = Number(id);
  const item = Number.isInteger(idNum)
    ? experienceList.find((entry) => entry.id === idNum)
    : undefined;

  return buildPageMetadata({
    lang: locale,
    path: item ? `/experience/${item.id}` : "/experience",
    page: "experience",
    title: item?.title ?? (locale === "zh" ? "工作经历详情" : "Experience Detail"),
    description: item ? `${item.job} · ${item.industry}` : undefined,
    keywords: item ? [item.title, item.job, item.industry] : undefined,
  });
}

export default function ExperienceDetailLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
