import React from 'react'
import Hello from "@/components/hello/index";
import heroWall from '@/components/hello/heroWall';
import RecentProject from '@/components/hello/recentProject';
import BlogList from '@/components/hello/blogList';
import { Metadata } from 'next';
import { getDictionary } from "@/dictionaries";

export const metadata: Metadata = {
  title: "Evan Zhou's portfolio page",
  description: 'This is a portfolio page about Evan Zhou, contain experience blog project etc.'
};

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
