import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";
import { parsePostDate } from "@/lib/utils";

export const revalidate = 3600;

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://portfolio.wxappdev.top";

const locales = ["en", "zh"] as const;
const staticPaths = ["", "/blog", "/education", "/experience", "/project", "/resume"];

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
      });
    }

    for (const post of posts) {
      const parsed = parsePostDate(String(post.post_date ?? ""));
      entries.push({
        url: `${SITE_URL}/${locale}/blog/${post.id}`,
        lastModified: parsed ?? now,
        changeFrequency: "monthly",
        priority: 0.6,
      });
    }
  }

  return entries;
}