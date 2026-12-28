import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import sanitizeHtml from "sanitize-html";
import JsonLd from "@/components/JsonLd";
import CTA from "@/components/sections/CTA";
import { getPost, getRelatedPosts } from "@/lib/posts";
import { localizePath, regionAlternates, type RegionCode } from "@/lib/regions";
import { features, site } from "@/lib/site";
import { formatDate, readingTime } from "@/lib/utils";

function sanitizePostHtml(html: string) {
  return sanitizeHtml(html, {
    allowedTags: [
      "p", "br", "hr", "h1", "h2", "h3", "h4", "h5", "h6",
      "strong", "b", "em", "i", "u", "s", "strike", "code", "pre", "blockquote",
      "ul", "ol", "li", "a", "img", "span", "mark", "sub", "sup",
    ],
    allowedAttributes: {
      a: ["href", "target", "rel", "title"],
      img: ["src", "alt", "title", "width", "height", "loading"],
      ol: ["start"],
      "*": ["style"],
    },
    allowedStyles: {
      "*": { "text-align": [/^(left|right|center|justify)$/] },
    },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    allowedSchemesByTag: { img: ["http", "https"] },
    allowProtocolRelative: false,
  });
}

/**
 * Question-and-answer pairs from an article's FAQ section, for FAQPage schema.
 *
 * Articles write their FAQ as an <h2> or <h3> heading containing "FAQ" or
 * "Frequently asked", followed by paragraphs that open with the question in
 * bold: <p><strong>Question?</strong> Answer.</p>. The section ends at the
 * next <h2>. Only the visible text is used, so the schema always matches what
 * the reader sees. Returns [] when there is no such section or fewer than two
 * pairs, and nothing is emitted.
 */
function extractFaqs(html: string): { q: string; a: string }[] {
  const text = (s: string) =>
    s
      .replace(/<[^>]+>/g, " ")
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/&quot;/g, '"')
      .replace(/&#39;|&#x27;/g, "'")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/\s+/g, " ")
      .trim();
  const heading = /<h([23])[^>]*>((?:(?!<\/h[23]>).)*?(?:FAQ|Frequently asked)(?:(?!<\/h[23]>).)*?)<\/h\1>/i.exec(html);
  if (!heading) return [];
  const rest = html.slice(heading.index + heading[0].length);
  const end = rest.search(/<h2[\s>]/i);
  const section = end === -1 ? rest : rest.slice(0, end);
  const pairs: { q: string; a: string }[] = [];
  const para = /<p[^>]*>\s*<(strong|b)>([\s\S]*?)<\/\1>([\s\S]*?)<\/p>/gi;
  let m: RegExpExecArray | null;
  while ((m = para.exec(section))) {
    const q = text(m[2]);
    const a = text(m[3]);
    if (q.endsWith("?") && a.length > 20) pairs.push({ q, a });
  }
  return pairs.length >= 2 ? pairs : [];
}

export async function getBlogPostMetadata(
  slug: string,
  region?: RegionCode | null
): Promise<Metadata> {
  const post = await getPost(slug);
  if (!post) return {};

  const title = post.meta_title || post.title;
  const description = post.meta_description || post.excerpt;
  const urlPath = localizePath(`/blog/${post.slug}`, region);

  return {
    title,
    description,
    alternates: regionAlternates(`/blog/${post.slug}`, region),
    openGraph: {
      type: "article",
      title,
      description,
      url: `${site.url}${urlPath}`,
      publishedTime: post.published_at ?? undefined,
      modifiedTime: post.updated_at,
      authors: [post.author],
      images: post.cover_url ? [{ url: post.cover_url }] : undefined,
    },
  };
}

export default async function BlogPostPageView({
  slug,
  region,
}: {
  slug: string;
  region?: RegionCode | null;
}) {
  if (!features.insights) notFound();

  const post = await getPost(slug);
  if (!post) notFound();

  const related = await getRelatedPosts(post);
  const clean = sanitizePostHtml(post.content);
  const postUrl = `${site.url}${localizePath(`/blog/${post.slug}`, region)}`;
  const faqs = extractFaqs(clean);

  return (
    <>
      <article>
        <header className="border-b border-border/70 bg-[#F3F6F7]">
          <div className="container py-10 md:py-14">
            <Link
              href={localizePath("/blog", region)}
              className="text-[15px] text-teal-deep underline-offset-4 hover:underline"
            >
              All articles
            </Link>

            <h1 className="mt-7 max-w-4xl text-[2rem] font-bold leading-[1.15] tracking-[-0.025em] [text-wrap:pretty] sm:text-[2.6rem]">
              {post.title}
            </h1>
            {post.excerpt && (
              <p className="mt-5 max-w-[38em] text-[17.5px] leading-[1.65] text-ink-muted">{post.excerpt}</p>
            )}
            <p className="mt-6 text-[15px] text-ink-muted">
              {[
                post.author,
                post.published_at && formatDate(post.published_at),
                `${readingTime(post.content)} min read`,
              ]
                .filter(Boolean)
                .join(", ")}
            </p>
          </div>
        </header>

        <div className="section bg-white">
          <div className="container">
            <div className="mx-auto max-w-[46rem]">
              {post.cover_url && (
                <div className="relative mb-12 aspect-[16/9] bg-slate-100">
                  <Image
                    src={post.cover_url}
                    alt={post.cover_alt ?? ""}
                    fill
                    sizes="(min-width: 768px) 46rem, 100vw"
                    className="object-cover"
                    priority
                  />
                </div>
              )}

              <div className="prose-adas" dangerouslySetInnerHTML={{ __html: clean }} />
            </div>
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section className="section-tight bg-[#F3F6F7]">
          <div className="container">
            <h2 className="text-[1.5rem] font-bold text-navy-deep">More on this</h2>
            <ul className="mt-6 divide-y divide-navy-deep/10 border-y border-navy-deep/10">
              {related.map((item) => (
                <li key={item.id}>
                  <Link
                    href={localizePath(`/blog/${item.slug}`, region)}
                    className="group flex flex-wrap items-baseline justify-between gap-x-10 gap-y-1 py-4"
                  >
                    <span className="text-[17px] font-semibold text-navy-deep underline-offset-4 group-hover:underline">
                      {item.title}
                    </span>
                    {item.published_at && (
                      <span className="text-[15px] text-ink-muted">{formatDate(item.published_at)}</span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <CTA region={region} />

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: post.title,
          description: post.meta_description || post.excerpt,
          url: postUrl,
          datePublished: post.published_at ?? undefined,
          dateModified: post.updated_at,
          author: { "@type": "Organization", name: post.author },
          publisher: { "@id": `${site.url}/#organization` },
          image: post.cover_url ? [post.cover_url] : undefined,
          mainEntityOfPage: { "@type": "WebPage", "@id": postUrl },
          inLanguage: region === "ca" ? "en-CA" : "en-US",
          articleSection: post.category || undefined,
        }}
      />

      {faqs.length > 0 && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "FAQPage",
            url: postUrl,
            mainEntity: faqs.map((f) => ({
              "@type": "Question",
              name: f.q,
              acceptedAnswer: { "@type": "Answer", text: f.a },
            })),
          }}
        />
      )}
    </>
  );
}
