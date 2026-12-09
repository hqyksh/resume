import { Metadata } from "next";
import Resume from "./resume";
import { getDictionary } from "@/dictionaries";
import { buildPageMetadata, normalizeLocale } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  return buildPageMetadata({
    lang: normalizeLocale(lang),
    path: "/resume",
    page: "resume",
  });
}

export default async function ResumePage({
  params
}: {
  params: Promise<{ lang: string; slug?: string[] }>
}) {
  const { lang } = await params as { lang: 'en' | 'zh' };
  const dict = await getDictionary(lang as 'en' | 'zh');
  const content = dict.home
    
  return (
    <div className='min-h-screen'>
      <Resume content={content}/>
    </div>
  );
}