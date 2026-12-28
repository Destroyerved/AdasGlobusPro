import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import ArrowLink from "@/components/ArrowLink";
import PageBanner from "@/components/PageBanner";
import CTA from "@/components/sections/CTA";
import { getPosts } from "@/lib/posts";
import { localizePath, regionAlternates, type RegionCode } from "@/lib/regions";
import { features } from "@/lib/site";
import { formatDate, readingTime } from "@/lib/utils";

export function getBlogMetadata(region?: RegionCode | null): Metadata {
  return {
    title: "Articles for CPA Firms",
    description:
      "Articles on offshore accounting, tax season, month-end close and U.S. and Canadian compliance, for CPA firms and finance teams.",
    alternates: regionAlternates("/blog", region),
  };
}

export default async function BlogPageView({ region }: { region?: RegionCode | null }) {
  if (!features.insights) notFound();

  const posts = await getPosts();

  return (
    <>
      <PageBanner
        title="Articles"
        strong="for CPA firms"
        lead="On offshore accounting, tax season, month-end close and the rules in the U.S. and Canada."
        breadcrumbs={[{ name: "Articles" }]}
        region={region}
      />

      <section className="section bg-white">
        <div className="container">
          {posts.length === 0 ? (
            <div>
              <h2 className="text-[1.5rem] font-bold text-navy-deep">Nothing here yet</h2>
              <p className="mt-3 max-w-xl text-[17px] leading-[1.65] text-ink-muted">
                We&apos;re still writing the first articles. The FAQs answer most of what firms ask us.
              </p>
              <ArrowLink href={localizePath("/faqs", region)} className="mt-6">
                Read the FAQs
              </ArrowLink>
            </div>
          ) : (
            <ul>
              {posts.map((post, i) => (
                <li key={post.id} className="border-t border-border last:border-b">
                  <Link
                    href={localizePath(`/blog/${post.slug}`, region)}
                    className="group grid gap-x-10 gap-y-5 py-9 md:grid-cols-[17rem_1fr] lg:grid-cols-[21rem_1fr] lg:gap-x-14"
                  >
                    {post.cover_url ? (
                      <span className="relative block aspect-[16/10] bg-slate-100">
                        <Image
                          src={post.cover_url}
                          alt={post.cover_alt ?? ""}
                          fill
                          sizes="(min-width: 1024px) 21rem, (min-width: 768px) 17rem, 100vw"
                          className="object-cover"
                          priority={i === 0}
                        />
                      </span>
                    ) : (
                      <span className="hidden text-[15.5px] text-ink-muted md:block">{post.category}</span>
                    )}
                    <span className="block">
                      <span className="block text-[15px] text-ink-muted">
                        {[
                          post.cover_url && post.category,
                          post.published_at && formatDate(post.published_at),
                          `${readingTime(post.content)} min read`,
                        ]
                          .filter(Boolean)
                          .join(", ")}
                      </span>
                      <h2 className="mt-2 text-[1.5rem] font-bold leading-snug text-navy-deep underline-offset-[6px] group-hover:underline">
                        {post.title}
                      </h2>
                      <span className="mt-3 block max-w-[42em] text-[16.5px] leading-[1.65] text-ink-muted">
                        {post.excerpt}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <CTA region={region} />
    </>
  );
}
