import { parsePostDate } from "@/lib/utils";

export interface PostMeta {
  id: number;
  title: string;
  description: string;
  datePublished?: string;
}

function stripHtml(input: string): string {
  return input
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/(^|\n)\s{0,3}#{1,6}\s+/g, "$1")
    .replace(/(^|\n)\s{0,3}[-*+]\s+/g, "$1")
    .replace(/[#>*`]+/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#0?39;|&apos;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function truncate(input: string, max = 160): string {
  if (input.length <= max) return input;
  return `${input.slice(0, max).trimEnd()}…`;
}

/**
 * 读取博客文章的标题、摘要与发布时间，用于生成页面 TDK。
 * 走 Supabase REST 接口以避开 wp_posts 表的 RLS 限制。
 */
export async function getPostMeta(id: string): Promise<PostMeta | null> {
  if (!/^\d+$/.test(id)) return null;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_OR_ANON_KEY;
  if (!url || !key) return null;

  try {
    const res = await fetch(
      `${url}/rest/v1/wp_posts?select=id,post_title,post_content,post_date&id=eq.${id}&limit=1`,
      {
        headers: { apikey: key, Authorization: `Bearer ${key}` },
        next: { revalidate: 3600 },
      }
    );
    if (!res.ok) return null;

    const rows = (await res.json()) as Array<{
      id: number;
      post_title: string | null;
      post_content: string | null;
      post_date: string | null;
    }>;
    const post = rows[0];
    if (!post) return null;

    const title = stripHtml(post.post_title ?? "");
    const content = stripHtml(post.post_content ?? "");

    return {
      id: post.id,
      title: title || `Post ${post.id}`,
      description: truncate(content),
      datePublished: parsePostDate(post.post_date ?? "")?.toISOString(),
    };
  } catch {
    return null;
  }
}
