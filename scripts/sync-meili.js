/**
 * 从 Supabase 同步博客文章到 Meilisearch。
 *
 * 用法（PowerShell，主密钥只在当前终端会话中生效，不写入文件）：
 *   $env:MEILISEARCH_ADMIN_KEY="<master key>"
 *   npm run sync:meili
 *
 * 环境变量（优先读进程环境，其次读 .env）：
 *   MEILISEARCH_HOST / MEILISEARCH_ADMIN_KEY
 *   NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_PUBLISHABLE_OR_ANON_KEY
 */
const fs = require('fs');
const path = require('path');

const INDEX_UID = 'articles';
const PAGE_SIZE = 100;

// 读取 .env（仅补齐缺失项，不覆盖已有的进程环境变量）
function loadEnv() {
  const file = path.join(process.cwd(), '.env');
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!m) continue;
    let value = m[2].trim().replace(/^['"]|['"]$/g, '');
    if (!process.env[m[1]]) process.env[m[1]] = value;
  }
}

// WordPress 正文是 HTML，索引前转为纯文本，避免搜索命中的是无意义的标签
function stripHtml(html) {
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

async function fetchAllPosts(supabaseUrl, supabaseKey) {
  const headers = {
    apikey: supabaseKey,
    Authorization: `Bearer ${supabaseKey}`,
  };
  const posts = [];
  for (let offset = 0; ; offset += PAGE_SIZE) {
    const url = `${supabaseUrl}/rest/v1/wp_posts?select=id,post_title,post_content&order=id.desc&limit=${PAGE_SIZE}&offset=${offset}`;
    const res = await fetch(url, { headers });
    if (!res.ok) throw new Error(`Supabase ${res.status}: ${await res.text()}`);
    const batch = await res.json();
    posts.push(...batch);
    if (batch.length < PAGE_SIZE) break;
  }
  return posts;
}

async function waitTask(host, key, taskUid) {
  const deadline = Date.now() + 60000;
  while (Date.now() < deadline) {
    const res = await fetch(`${host}/tasks/${taskUid}`, {
      headers: { Authorization: `Bearer ${key}` },
    });
    const task = await res.json();
    if (task.status === 'succeeded') return task;
    if (task.status === 'failed' || task.status === 'canceled') {
      throw new Error(`Meilisearch task failed: ${JSON.stringify(task.error)}`);
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error('等待 Meilisearch 任务超时');
}

async function meili(host, key, method, path, body) {
  const res = await fetch(`${host}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Meilisearch ${res.status}: ${await res.text()}`);
  return res.json();
}

async function main() {
  loadEnv();

  const host = process.env.MEILISEARCH_HOST;
  const adminKey = process.env.MEILISEARCH_ADMIN_KEY;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_OR_ANON_KEY;

  if (!host || !adminKey || !supabaseUrl || !supabaseKey) {
    console.error('缺少环境变量：MEILISEARCH_HOST / MEILISEARCH_ADMIN_KEY / NEXT_PUBLIC_SUPABASE_*');
    process.exit(1);
  }

  console.log('读取 Supabase 文章...');
  const posts = await fetchAllPosts(supabaseUrl, supabaseKey);

  const documents = posts
    .map((post) => ({
      id: post.id,
      post_title: stripHtml(post.post_title),
      post_content: stripHtml(post.post_content),
    }))
    .filter((doc) => doc.post_title || doc.post_content);

  console.log(`共 ${posts.length} 篇，转换为 ${documents.length} 条索引文档`);

  // 搜索字段与返回字段：只暴露卡片需要的字段
  const settingsTask = await meili(host, adminKey, 'PATCH', `/indexes/${INDEX_UID}/settings`, {
    searchableAttributes: ['post_title', 'post_content'],
    displayedAttributes: ['id', 'post_title', 'post_content'],
  });
  await waitTask(host, adminKey, settingsTask.taskUid);

  const addTask = await meili(host, adminKey, 'POST', `/indexes/${INDEX_UID}/documents`, documents);
  await waitTask(host, adminKey, addTask.taskUid);

  const stats = await meili(host, adminKey, 'GET', `/indexes/${INDEX_UID}/stats`);
  console.log(`完成：索引 ${INDEX_UID} 现有 ${stats.numberOfDocuments} 条文档`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
