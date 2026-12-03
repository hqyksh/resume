"use client";

import SectionTitle from "../SectionTitle";
import { Dictionary } from '@/types';
import { createClient } from "@/lib/supabase/client";
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useLang } from '@/hooks/useLang';

interface BlogPost {
  id: number;
  post_title: string;
  post_date: string;
  post_content_preview?: string;
}

export default function BlogList({dict}: {dict: Dictionary}) {
  const contentLang = dict.home;
  const [lang] = useLang();
  const [books, setBooks] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const itemsPerPage = 6;

  // supabase 搜索
  async function fetchBooks() {
    setLoading(true);
    try {
      const supabase = createClient();
      const query = supabase
        .from('post_previews')
        .select('*', { count: 'exact' })
        .order('id', { ascending: false })
        .limit(itemsPerPage);

      const { data, error } = await query;
      if (error) {
        throw error;
      }

      setBooks(data || []);
    } catch (error) {
      console.error('Error fetching books:', error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchBooks();
  }, []);

  return (
    <section className="mx-auto mt-16 mb-16 w-full max-w-5xl px-5 sm:mt-24 sm:px-8">
      <SectionTitle
        title={contentLang.title1}
        preTitle=""
        subTitle={contentLang.subTitle1}
      />

      {loading ? (
        <div className="flex items-center gap-3 py-16 text-sm text-muted-foreground">
          <span className="loading loading-spinner loading-sm"></span>
          {contentLang.loading}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {books.map((blog) => (
              <Link
                key={blog.id}
                href={`/${lang}/blog/${blog.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="group block min-w-0"
              >
                <article className="flex h-full min-h-[108px] flex-col justify-between gap-3 rounded-xl border border-border bg-card p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
                  <h3 className="line-clamp-2 break-words text-base font-medium leading-6 text-card-foreground transition-colors group-hover:text-brand">
                    {blog.post_title}
                  </h3>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-code text-xs text-muted-foreground">
                      {blog.post_date && !Number.isNaN(new Date(blog.post_date).getTime())
                        ? new Date(blog.post_date).toISOString().slice(0, 10)
                        : ''}
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-colors group-hover:text-brand" />
                  </div>
                </article>
              </Link>
            ))}
          </div>

          {books.length === 0 && (
            <p className="py-8 text-sm text-muted-foreground">{contentLang.empty}</p>
          )}
        </>
      )}

      <Link
        href={`/${lang}/blog`}
        className="mt-8 inline-flex items-center gap-1.5 text-sm font-medium text-brand transition-opacity hover:opacity-80"
      >
        {contentLang.viewAll}
        <ArrowRight className="h-4 w-4" />
      </Link>
    </section>
  );
}
