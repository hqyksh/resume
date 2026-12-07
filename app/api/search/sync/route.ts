import { NextRequest, NextResponse } from 'next/server';

const INDEX_UID = 'articles';
const FALLBACK_BATCH = 20;

// 与 scripts/sync-meili.js 保持一致：索引纯文本，避免把 HTML 标签写进搜索索引
function stripHtml(html: string | null) {
  return (html || '')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#0?39;|&apos;/gi, "'")
    .replace(/&amp;/gi, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * 发布文章后增量同步到 Meilisearch。
 * body: { id?: number | string }，缺省时同步最近 20 篇（覆盖 RPC 不返回 id 的情况）。
 * 文档内容一律从数据库重新读取，不接受客户端传入的正文。
 */
export async function POST(req: NextRequest) {
  const host = process.env.MEILISEARCH_HOST;
  const adminKey = process.env.MEILISEARCH_ADMIN_KEY;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_OR_ANON_KEY;

  if (!host || !adminKey || !supabaseUrl || !supabaseKey) {
    console.error('sync:search 缺少环境变量');
    return NextResponse.json({ error: 'Search sync is not configured' }, { status: 503 });
  }

  let id: number | null = null;
  try {
    const body = await req.json();
    const raw = Number(body?.id);
    if (Number.isInteger(raw) && raw > 0) id = raw;
  } catch {
    // 无 body 时走最近文章兜底
  }

  const query = id
    ? `id=eq.${id}`
    : `order=id.desc&limit=${FALLBACK_BATCH}`;

  const postsRes = await fetch(
    `${supabaseUrl}/rest/v1/wp_posts?select=id,post_title,post_content&${query}`,
    {
      headers: { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}` },
      cache: 'no-store',
    }
  );

  if (!postsRes.ok) {
    console.error('sync:search 读取文章失败', postsRes.status, await postsRes.text());
    return NextResponse.json({ error: 'Failed to read posts' }, { status: 502 });
  }

  const posts: Array<{ id: number; post_title: string | null; post_content: string | null }> =
    await postsRes.json();

  const documents = posts
    .map((post) => ({
      id: post.id,
      post_title: stripHtml(post.post_title),
      post_content: stripHtml(post.post_content),
    }))
    .filter((doc) => doc.post_title || doc.post_content);

  if (!documents.length) {
    return NextResponse.json({ synced: 0 });
  }

  const addRes = await fetch(`${host}/indexes/${INDEX_UID}/documents`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${adminKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(documents),
  });

  if (!addRes.ok) {
    console.error('sync:search 写入索引失败', addRes.status, await addRes.text());
    return NextResponse.json({ error: 'Failed to index posts' }, { status: 502 });
  }

  return NextResponse.json({ synced: documents.length });
}
