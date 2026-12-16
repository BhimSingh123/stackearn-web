import { Fragment } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, FolderKanban, Layers } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ShareArticleButtons from '@/components/ShareArticleButtons';
import {
  BlogArticleVisual,
  BlogSectionIllustration,
} from '@/components/ProjectVisual';
import {
  getPublishedBlogBySlug,
  getPublishedBlogs,
  getPublishedProjects,
  getPublishedServices,
} from '@/lib/server/cms-public';
import {
  mapBlogRecordToArticle,
  mapProjectRecordToPortfolio,
  mapServiceRecordToItem,
} from '@/lib/server/public-mappers';
import { COMPANY_INFO } from '@/lib/stackearn-data';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const record = await getPublishedBlogBySlug(slug);
  if (!record) return { title: 'Article Not Found' };
  const article = mapBlogRecordToArticle(record);

  return {
    title: article.seoTitle,
    description: article.metaDescription,
    alternates: {
      canonical: record.canonicalUrl || `/blog/${article.slug}`,
    },
    openGraph: {
      title: article.seoTitle,
      description: article.metaDescription,
      type: 'article',
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt,
      authors: [article.author],
      ...(record.ogImageUrl || article.featuredImage
        ? {
            images: [
              {
                url: record.ogImageUrl || article.featuredImage!.src,
                width: article.featuredImage?.width ?? 1376,
                height: article.featuredImage?.height ?? 768,
                alt: article.featuredImage?.alt ?? article.title,
              },
            ],
          }
        : {}),
    },
  };
}

function toAnchorId(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [record, allBlogRecords, serviceRecords, projectRecords] =
    await Promise.all([
      getPublishedBlogBySlug(slug),
      getPublishedBlogs(),
      getPublishedServices(),
      getPublishedProjects(),
    ]);

  if (!record) notFound();
  const article = mapBlogRecordToArticle(record);

  const related = allBlogRecords
    .filter((a) => a.slug !== article.slug)
    .slice(0, 3)
    .map(mapBlogRecordToArticle);
  const allServices = serviceRecords.map(mapServiceRecordToItem);
  const allProjects = projectRecords.map(mapProjectRecordToPortfolio);
  const relatedService = allServices.find(
    (s) => s.slug === article.relatedServiceSlug
  );
  const relatedProject = article.relatedProjectSlug
    ? allProjects.find((p) => p.slug === article.relatedProjectSlug)
    : undefined;

  const blogPostingJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: article.title,
    description: article.metaDescription,
    url: `https://stackearn.com/blog/${article.slug}`,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
    ...(article.featuredImage
      ? { image: `https://stackearn.com${article.featuredImage.src}` }
      : {}),
    author: {
      '@type': 'Person',
      name: article.author,
    },
    publisher: {
      '@type': 'Organization',
      name: COMPANY_INFO.name,
      url: 'https://stackearn.com',
    },
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: 'https://stackearn.com/',
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Blog',
        item: 'https://stackearn.com/blog',
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: article.title,
        item: `https://stackearn.com/blog/${article.slug}`,
      },
    ],
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F7FAFF] text-[#002060]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([blogPostingJsonLd, breadcrumbJsonLd]),
        }}
      />
      <Navbar />

      <main className="flex-1">
        {/* Article Hero */}
        <section className="atmospheric-bg border-b border-[#DCE7F5] py-16">
          <div className="mx-auto max-w-5xl px-6">
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#1274C0] transition-colors hover:text-[#FF6C00]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>All Articles</span>
            </Link>

            <div className="mt-6 flex flex-wrap items-center gap-2 text-xs text-[#4C6285]">
              <span className="font-semibold text-[#FF6C00]">
                {article.category}
              </span>
              <span aria-hidden="true">·</span>
              <span>Published {article.publishedAt}</span>
              <span aria-hidden="true">·</span>
              <span>Updated {article.updatedAt}</span>
              <span aria-hidden="true">·</span>
              <span>{article.readingTime}</span>
            </div>

            <h1 className="mt-3 font-display text-[clamp(1.9rem,3.4vw,2.85rem)] font-extrabold leading-[1.18] tracking-tight text-[#002060] [text-wrap:balance]">
              {article.title}
            </h1>

            <p className="mt-4 max-w-3xl text-base leading-relaxed text-[#4C6285]">
              {article.excerpt}
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#DCE7F5] pt-6">
              <div>
                <div className="text-sm font-bold text-[#002060]">
                  {article.author}
                </div>
                <div className="text-xs text-[#4C6285]">
                  {article.authorRole}
                </div>
              </div>

              <ShareArticleButtons title={article.title} slug={article.slug} />
            </div>

            {/* Article Hero Visual */}
            <div className="mt-8 overflow-hidden rounded-xl border border-[#DCE7F5] bg-white shadow-[0_18px_40px_rgba(0,32,96,0.09)]">
              <BlogArticleVisual article={article} priority />
            </div>
          </div>
        </section>

        {/* Article Content + Table of Contents */}
        <section className="border-b border-[#DCE7F5] bg-white py-16">
          <div className="mx-auto grid max-w-5xl grid-cols-1 gap-10 px-6 lg:grid-cols-12">
            {/* Table of Contents & Internal Links */}
            <aside className="space-y-6 lg:col-span-4">
              <div className="glass-card sticky top-28 space-y-6 rounded-xl p-5">
                <div>
                  <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[#1274C0]">
                    Table of Contents
                  </h2>
                  <nav aria-label="Article Table of Contents" className="mt-4">
                    <ul className="space-y-2.5 text-sm">
                      {article.toc.map((item, idx) => (
                        <li key={item}>
                          <a
                            href={`#${toAnchorId(item)}`}
                            className="flex items-start gap-2 text-[#4C6285] transition-colors hover:text-[#1274C0]"
                          >
                            <span className="font-mono text-xs font-semibold text-[#FF6C00]">
                              0{idx + 1}.
                            </span>
                            <span>{item}</span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  </nav>
                </div>

                {(relatedService || relatedProject) && (
                  <div className="space-y-3 border-t border-[#DCE7F5] pt-5">
                    <div className="text-xs font-semibold uppercase tracking-wider text-[#4C6285]">
                      Related Resources
                    </div>
                    {relatedService && (
                      <Link
                        href={`/services/${relatedService.slug}`}
                        className="flex items-center gap-2.5 rounded-lg border border-[#DCE7F5] bg-[#F7FAFF] p-3 text-xs font-semibold text-[#002060] transition-colors hover:border-[#1274C0] hover:text-[#1274C0]"
                      >
                        <Layers className="h-4 w-4 shrink-0 text-[#1274C0]" />
                        <span>{relatedService.title}</span>
                      </Link>
                    )}
                    {relatedProject && (
                      <Link
                        href={`/portfolio/${relatedProject.slug}`}
                        className="flex items-center gap-2.5 rounded-lg border border-[#DCE7F5] bg-[#F7FAFF] p-3 text-xs font-semibold text-[#002060] transition-colors hover:border-[#1274C0] hover:text-[#1274C0]"
                      >
                        <FolderKanban className="h-4 w-4 shrink-0 text-[#FF6C00]" />
                        <span>Case Study: {relatedProject.title}</span>
                      </Link>
                    )}
                  </div>
                )}
              </div>
            </aside>

            {/* Long-Form Readable Article Body with H2 and H3 hierarchy */}
            <article className="space-y-10 lg:col-span-8">
              {article.sections.map((section, idx) => (
                <Fragment key={section.heading}>
                  <section
                    id={toAnchorId(section.heading)}
                    className="scroll-mt-28 space-y-5"
                  >
                    <h2 className="font-display text-2xl font-bold text-[#002060]">
                      {section.heading}
                    </h2>
                    <div className="space-y-4">
                      {section.paragraphs.map((p) => (
                        <p
                          key={p}
                          className="max-w-[68ch] text-base leading-[1.75] text-[#385073]"
                        >
                          {p}
                        </p>
                      ))}
                    </div>

                    {section.subsections && section.subsections.length > 0 && (
                      <div className="space-y-4 pt-2">
                        {section.subsections.map((sub) => (
                          <div
                            key={sub.subheading}
                            className="rounded-xl border border-[#DCE7F5] bg-[#F7FAFF] p-5"
                          >
                            <h3 className="font-display text-lg font-bold text-[#1274C0]">
                              {sub.subheading}
                            </h3>
                            <div className="mt-2 space-y-3">
                              {sub.paragraphs.map((sp) => (
                                <p
                                  key={sp}
                                  className="text-sm leading-[1.7] text-[#385073]"
                                >
                                  {sp}
                                </p>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>

                  {idx === 0 && <BlogSectionIllustration article={article} />}
                </Fragment>
              ))}

              <div className="glass-card mt-10 flex flex-col justify-between gap-4 rounded-xl border-b-4 border-b-[#1274C0] p-6 sm:flex-row sm:items-center">
                <div>
                  <h3 className="font-display text-lg font-bold text-[#002060]">
                    Planning a digital product or campaign?
                  </h3>
                  <p className="mt-1 text-sm text-[#4C6285]">
                    Discuss your requirements directly with {COMPANY_INFO.name}.
                  </p>
                </div>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 rounded-lg btn-orange-primary px-5 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0"
                >
                  <span>Request Consultation</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </article>
          </div>
        </section>

        {/* Related Articles (with unique thumbnails) */}
        <section className="atmospheric-bg border-b border-[#DCE7F5] py-16">
          <div className="mx-auto max-w-5xl px-6">
            <h2 className="font-display text-2xl font-extrabold text-[#002060]">
              Related Articles
            </h2>
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
              {related.map((item) => (
                <Link
                  key={item.slug}
                  href={`/blog/${item.slug}`}
                  className="glass-card group overflow-hidden rounded-xl transition-all hover:border-[#1274C0]/55 hover:shadow-[0_14px_30px_rgba(18,116,192,0.12)]"
                >
                  <div className="border-b border-[#DCE7F5]">
                    <BlogArticleVisual article={item} />
                  </div>
                  <div className="p-5">
                    <div className="text-xs font-semibold text-[#1274C0]">
                      {item.category}
                    </div>
                    <h3 className="mt-2 font-display text-base font-bold leading-snug text-[#002060] group-hover:text-[#1274C0]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-xs text-[#4C6285]">
                      {item.publishedAt} · {item.readingTime}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
