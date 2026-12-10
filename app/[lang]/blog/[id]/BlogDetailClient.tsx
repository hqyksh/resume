'use client';

import React, { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import DOMPurify from 'dompurify';
import { createClient } from '@/lib/supabase/client';
import { parsePostDate } from '@/lib/utils';
import { SITE_NAME } from '@/lib/seo';

type Post = {
  id: number;
  post_title: string;
  post_date: string;
  post_content: string;
  is_markdown?: boolean;
};

function formatDate(value: string, lang: string) {
  const parsed = parsePostDate(value);
  if (!parsed) return value;
  return new Intl.DateTimeFormat(lang === 'zh' ? 'zh-CN' : 'en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(parsed);
}

const BlogDetailClient = ({ id, lang }: { id: string; lang: string }) => {
  const [post, setPost] = useState<Post | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'notfound'>('loading');

  useEffect(() => {
    let cancelled = false;
    const supabase = createClient();
    setStatus('loading');

    supabase
      .from('wp_posts')
      .select('*')
      .eq('id', id)
      .single()
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error || !data) {
          setStatus('notfound');
        } else {
          setPost(data as Post);
          setStatus('ready');
          document.title = `${data.post_title} | ${SITE_NAME}`;
        }
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (status === 'loading') {
    return (
      <div className="container mx-auto py-24 lg:w-2/3 px-8 lg:px-0 text-center">
        <span className="loading loading-spinner loading-lg text-gray-500"></span>
      </div>
    );
  }

  if (status === 'notfound' || !post) {
    return (
      <div className="container mx-auto py-24 lg:w-2/3 px-8 lg:px-0 text-center text-gray-500">
        404
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-5 py-10 sm:px-8 sm:py-14">
      <article className="overflow-hidden rounded-lg text-black min-h-screen dark:bg-transparent dark:text-white">
        <div className="p-6 sm:p-8">
          <h1 className="text-3xl font-bold mb-4">{post.post_title}</h1>
          <div className="text-gray-600 text-sm mb-8 dark:text-gray-400">
            <time dateTime={post.post_date}>{formatDate(post.post_date, lang)}</time>
          </div>
          {post.is_markdown ? (
            <div className="prose dark:prose-invert max-w-none min-h-[80vh]">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[[rehypeHighlight, { detect: true }]]}
              >
                {post.post_content}
              </ReactMarkdown>
            </div>
          ) : (
            <div
              className="leading-8 post_content min-h-[80vh]"
              dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(post.post_content) }}
            />
          )}
        </div>
      </article>
    </div>
  );
};

export default BlogDetailClient;
