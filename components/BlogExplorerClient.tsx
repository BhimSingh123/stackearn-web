'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Search } from 'lucide-react';
import type { ComputedBlogArticle } from '@/lib/stackearn-data';
import { BlogArticleVisual } from './ProjectVisual';

const BLOG_CATEGORIES = [
  'All Articles',
  'Website & SEO',
  'Mobile & Flutter',
  'Software & CRM',
  'Project Spotlights',
] as const;

const ITEMS_PER_PAGE = 6;

export default function BlogExplorerClient({
  articles,
}: {
  articles: ComputedBlogArticle[];
}) {
  const [category, setCategory] =
    useState<(typeof BLOG_CATEGORIES)[number]>('All Articles');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);

  const featured = articles.find((a) => a.featured) ?? articles[0];

  const filteredArticles = useMemo(() => {
    const q = query.trim().toLowerCase();
    return articles.filter((art) => {
      const matchesCategory =
        category === 'All Articles' || art.category === category;
      const matchesQuery =
        !q ||
        art.title.toLowerCase().includes(q) ||
        art.excerpt.toLowerCase().includes(q) ||
        art.author.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [articles, category, query]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredArticles.length / ITEMS_PER_PAGE)
  );
  const safePage = Math.min(page, totalPages);
  const paginated = filteredArticles.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  const handleCategoryChange = (cat: (typeof BLOG_CATEGORIES)[number]) => {
    setCategory(cat);
    setPage(1);
  };

  const handleQueryChange = (val: string) => {
    setQuery(val);
    setPage(1);
  };

  return (
    <div className="space-y-12">
      {/* Featured Article Spotlight */}
      {featured &&
        !query.trim() &&
        category === 'All Articles' &&
        safePage === 1 && (
          <article className="glass-card-elevated overflow-hidden rounded-xl p-6 sm:p-8 lg:p-10">
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#4C6285]">
                  <span className="font-semibold text-[#FF6C00]">
                    Featured Guide
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-medium text-[#1274C0]">
                    {featured.category}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{featured.publishedAt}</span>
                  <span aria-hidden="true">·</span>
                  <span>{featured.readingTime}</span>
                </div>

                <h2 className="mt-3 font-display text-2xl font-extrabold leading-snug text-[#002060] sm:text-3xl">
                  <Link
                    href={`/blog/${featured.slug}`}
                    className="transition-colors hover:text-[#1274C0]"
                  >
                    {featured.title}
                  </Link>
                </h2>

                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#4C6285] sm:text-base">
                  {featured.excerpt}
                </p>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                  <div className="text-xs text-[#4C6285]">
                    By{' '}
                    <span className="font-semibold text-[#002060]">
                      {featured.author}
                    </span>{' '}
                    · {featured.authorRole}
                  </div>

                  <Link
                    href={`/blog/${featured.slug}`}
                    className="inline-flex items-center gap-2 rounded-lg btn-glow-primary px-5 py-2.5 text-sm font-semibold text-white"
                  >
                    <span>Read More</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-5">
                <Link
                  href={`/blog/${featured.slug}`}
                  className="group block overflow-hidden rounded-xl border border-[#DCE7F5] bg-[#EFF6FE]"
                >
                  <BlogArticleVisual article={featured} priority />
                </Link>
              </div>
            </div>
          </article>
        )}

      {/* Search & Category Filter Bar */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div
          role="tablist"
          aria-label="Filter articles by category"
          className="inline-flex flex-wrap gap-1.5 rounded-xl border border-[#DCE7F5] bg-white p-1.5 shadow-[0_6px_18px_rgba(0,32,96,0.04)]"
        >
          {BLOG_CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleCategoryChange(cat)}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-all duration-150 whitespace-nowrap shrink-0 sm:text-sm ${
                  active
                    ? 'bg-[#1274C0] text-white shadow-[0_6px_16px_-4px_rgba(18,116,192,0.42)]'
                    : 'text-[#4C6285] hover:bg-[#F2F7FE] hover:text-[#002060]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4C6285]" />
          <label htmlFor="blog-search" className="sr-only">
            Search articles
          </label>
          <input
            id="blog-search"
            type="search"
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            placeholder="Search articles..."
            className="w-full rounded-lg border border-[#DCE7F5] bg-white py-2.5 pr-4 pl-10 text-sm text-[#002060] placeholder:text-[#6E84A3] shadow-xs focus:border-[#1274C0] focus:outline-none focus:ring-1 focus:ring-[#1274C0]"
          />
        </div>
      </div>

      {/* Article Cards Grid */}
      {paginated.length === 0 ? (
        <div className="glass-card rounded-xl p-10 text-center">
          <p className="font-display text-lg font-bold text-[#002060]">
            No matching articles found
          </p>
          <p className="mt-1.5 text-sm text-[#4C6285]">
            Try clearing your search filter or switching to All Articles.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory('All Articles');
              setQuery('');
              setPage(1);
            }}
            className="mt-4 rounded-lg border border-[#DCE7F5] bg-[#F7FAFF] px-4 py-2 text-xs font-semibold text-[#002060] transition-colors hover:border-[#1274C0] hover:text-[#1274C0]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {paginated.map((article) => (
            <article
              key={article.slug}
              className="glass-card group flex flex-col overflow-hidden rounded-xl transition-all duration-150 hover:-translate-y-0.5 hover:border-[#1274C0]/55 hover:shadow-[0_16px_34px_rgba(18,116,192,0.12)]"
            >
              <Link
                href={`/blog/${article.slug}`}
                className="block border-b border-[#DCE7F5]"
              >
                <BlogArticleVisual article={article} />
              </Link>

              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#4C6285]">
                    <span className="font-semibold text-[#1274C0]">
                      {article.category}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{article.readingTime}</span>
                  </div>

                  <h3 className="mt-3 font-display text-lg font-bold leading-snug text-[#002060] transition-colors group-hover:text-[#1274C0]">
                    <Link href={`/blog/${article.slug}`}>{article.title}</Link>
                  </h3>

                  <p className="mt-2.5 text-sm leading-relaxed text-[#4C6285]">
                    {article.excerpt}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[#DCE7F5] pt-4 text-xs text-[#4C6285]">
                  <div>
                    <span className="font-semibold text-[#002060]">
                      {article.author}
                    </span>
                    <div>{article.publishedAt}</div>
                  </div>
                  <Link
                    href={`/blog/${article.slug}`}
                    className="inline-flex items-center gap-1 font-semibold text-[#1274C0] transition-colors hover:text-[#FF6C00]"
                  >
                    <span>Read More</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <nav
          aria-label="Blog pagination"
          className="flex items-center justify-center gap-2 pt-4"
        >
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="rounded-lg border border-[#DCE7F5] bg-white px-4 py-2 text-xs font-semibold text-[#002060] transition-colors hover:border-[#1274C0] hover:text-[#1274C0] disabled:cursor-not-allowed disabled:opacity-45"
          >
            Previous
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => setPage(num)}
              aria-current={num === safePage ? 'page' : undefined}
              className={`h-9 w-9 rounded-lg text-xs font-semibold transition-colors ${
                num === safePage
                  ? 'bg-[#1274C0] text-white shadow-xs'
                  : 'border border-[#DCE7F5] bg-white text-[#4C6285] hover:border-[#1274C0] hover:text-[#002060]'
              }`}
            >
              {num}
            </button>
          ))}

          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="rounded-lg border border-[#DCE7F5] bg-white px-4 py-2 text-xs font-semibold text-[#002060] transition-colors hover:border-[#1274C0] hover:text-[#1274C0] disabled:cursor-not-allowed disabled:opacity-45"
          >
            Next
          </button>
        </nav>
      )}
    </div>
  );
}
