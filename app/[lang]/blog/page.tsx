import React, { Suspense } from "react";
import FramerWrapper from "@/components/animation/FramerWrapper";
import Heading from "@/components/Heading";
import { ClientSearch } from "./client-search";
import { Metadata } from "next";
import { getDictionary } from "@/dictionaries";

export const metadata: Metadata = {
  title: "Blog | Evan Zhou",
  description: 'Notes on front-end engineering, Node.js and building products.'
};

const BlogPage = async ({
  params
}: {
  params: Promise<{ lang: string; slug?: string[] }>
}) => {
  const { lang } = await params as { lang: 'en' | 'zh' };
  const dict = await getDictionary(lang as 'en' | 'zh');

  const content = dict.blog;

  return (
    <div className='mx-auto mb-20 w-full max-w-5xl px-5 sm:px-8'>
      <Heading>{dict.navLink.find((l) => l.path === '/blog')?.title}</Heading>
      <div className="mb-8 mt-4 flex flex-col gap-3">
        <FramerWrapper y={0} x={200}>
          <p className="text-lg text-muted-foreground max-sm:text-base">
            {content.subTitle}
          </p>
        </FramerWrapper>
      </div>

      <Suspense>
        <ClientSearch lang={lang} dict={content}/>
      </Suspense>
    </div>
  );
};

export default BlogPage;