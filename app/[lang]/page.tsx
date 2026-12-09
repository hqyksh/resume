import React from 'react'
import Hello from "@/components/hello/index";
import heroWall from '@/components/hello/heroWall';
import RecentProject from '@/components/hello/recentProject';
import BlogList from '@/components/hello/blogList';
import { Metadata } from 'next';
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
    path: "/",
    page: "home",
  });
}

export default async function Home({params}: {
  params: Promise<{ lang: string }>
}) {
  const { lang } = await params as { lang: 'en' | 'zh' };
  const dict = await getDictionary(lang as 'en' | 'zh');
  
  return (
    <>
      <Hello dict={dict} wall={heroWall}/>
      <BlogList dict={dict}/>
      <RecentProject dict={dict}/>
    </>
  );
}
