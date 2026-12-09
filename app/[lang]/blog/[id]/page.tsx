import React from "react";
import type { Metadata } from "next";
import BlogDetailClient from "./BlogDetailClient";
import { getPostMeta } from "@/lib/posts";
import {
  absoluteUrl,
  buildPageMetadata,
  DEFAULT_OG_IMAGE,
  normalizeLocale,
  SITE_NAME,
  SITE_URL,
  stringifyJsonLd,
} from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; id: string }>;
}): Promise<Metadata> {
  const { lang, id } = await params;
  const locale = normalizeLocale(lang);
  const post = await getPostMeta(id);

  return buildPageMetadata({
    lang: locale,
    path: `/blog/${id}`,
    page: "blog",
    title: post?.title,
    description: post?.description || undefined,
    keywords: post ? [post.title] : undefined,
    type: "article",
    publishedTime: post?.datePublished,
    modifiedTime: post?.datePublished,
  });
}

const ArticleDetail = async ({ params }: { params: Promise<{ lang: string; id: string }> }) => {
  const { lang, id } = await params;
  const locale = normalizeLocale(lang);
  const post = await getPostMeta(id);

  const jsonLd = post
    ? {
        "@context": "https://schema.org",
        "@type": "BlogPosting",
        headline: post.title,
        description: post.description,
        datePublished: post.datePublished,
        dateModified: post.datePublished,
        inLanguage: locale === "zh" ? "zh-CN" : "en",
        mainEntityOfPage: absoluteUrl(locale, `/blog/${id}`),
        image: [`${SITE_URL}${DEFAULT_OG_IMAGE}`],
        author: { "@type": "Person", name: SITE_NAME, url: SITE_URL },
        publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
      }
    : null;

  return (
    <div className="min-h-screen flex">
      {jsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: stringifyJsonLd(jsonLd) }}
        />
      ) : null}
      <BlogDetailClient id={id} lang={lang} />
    </div>
  );
};

export default ArticleDetail;
