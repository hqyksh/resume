import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";
import { parsePostDate } from "@/lib/utils";
import experienceList from "@/content/experience.json";
import { SITE_URL } from "@/lib/seo";

export const revalidate = 3600;

const locales = ["en", "zh"] as const;
const staticPaths = ["", "/blog", "/education", "/experience", "/project", "/resume"];

/** 为同一条路径生成多语言 hreflang 备用地址 */
function languagesFor(path: string) {
  return {
    languages: {
      en: `${SITE_URL}/en${path}`,
      zh: `${SITE_URL}/zh${path}`,
    },
  };
}

async function getPosts() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_OR_ANON_KEY;
  if (!url || !key) return [];

  try {
    const supabase = createClient(url, key, {
      auth: { persistSession: false },
    });
    const { data } = await supabase
      .from("post_previews")
      .select("id, post_date")
      .order("id", { ascending: false })
      .limit(1000);
    return data ?? [];
  } catch {
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getPosts();
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [];

  for (const locale of locales) {
    for (const path of staticPaths) {
      entries.push({
        url: `${SITE_URL}/${locale}${path}`,
        lastModified: now,
        changeFrequency: path === "" ? "weekly" : "monthly",
        priority: path === "" ? 1 : 0.7,
        alternates: languagesFor(path),
      });
    }

    for (const item of experienceList) {
      const path = `/experience/${item.id}`;
      entries.push({
        url: `${SITE_URL}/${locale}${path}`,
        lastModified: now,
        changeFrequency: "monthly",
        priority: 0.5,
        alternates: languagesFor(path),
      });
    }

    for (const post of posts) {
      const path = `/blog/${post.id}`;
      const parsed = parsePostDate(String(post.post_date ?? ""));
      entries.push({
        url: `${SITE_URL}/${locale}${path}`,
        lastModified: parsed ?? now,
        changeFrequency: "monthly",
        priority: 0.6,
        alternates: languagesFor(path),
      });
    }
  }

  return entries;
}
