import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import FaqAccordion from "@/components/FaqAccordion";
import JsonLd from "@/components/JsonLd";
import PageBanner from "@/components/PageBanner";
import Paper from "@/components/Paper";
import SectionHeading from "@/components/SectionHeading";
import CTA from "@/components/sections/CTA";
import { getIndustries, getIndustry } from "@/lib/industries-data";
import { paperFor } from "@/lib/papers";
import {
  localizePath,
  regionAlternates,
  schemaAreaServed,
  type RegionCode,
} from "@/lib/regions";
import { site } from "@/lib/site";

export function getIndustryDetailMetadata(
  slug: string,
  region?: RegionCode | null
): Metadata {
  const industry = getIndustry(slug, region);
  if (!industry) return {};
  const urlPath = localizePath(`/industries/${industry.slug}`, region);
  return {
    title: industry.meta.title,
    description: industry.meta.description,
    alternates: regionAlternates(`/industries/${industry.slug}`, region),
    openGraph: {
      title: industry.meta.title,
      description: industry.meta.description,
      url: `${site.url}${urlPath}`,
    },
  };
}

export default function IndustryDetailPageView({
  slug,
  region,
}: {
  slug: string;
  region?: RegionCode | null;
}) {
  const industry = getIndustry(slug, region);
  if (!industry) notFound();

  const others = getIndustries(region).filter((i) => i.slug !== industry.slug);
  const paper = paperFor(slug, region);
  const url = `${site.url}${localizePath(`/industries/${industry.slug}`, region)}`;

  return (
    <>
      <PageBanner
        title={industry.heading.title}
        strong={industry.heading.strong}
        qualifier={industry.qualifier}
        lead={industry.summary}
        breadcrumbs={[{ name: "Industries", href: "/industries" }, { name: industry.name }]}
        region={region}
        aside={paper && <Paper sheet={paper} />}
      />

      <section className="section bg-white">
        <div className="container">
          <div className="max-w-3xl space-y-5 text-[17.5px] leading-[1.7] text-ink-muted">
            {industry.intro.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>

          <h2 className="mt-16 text-[1.9rem] font-light leading-[1.12] tracking-[-0.025em] sm:text-4xl">
            What <strong className="font-bold">usually goes wrong</strong>
          </h2>
          <dl className="mt-9 grid border-t border-border sm:grid-cols-2 sm:gap-x-12 lg:gap-x-20">
            {industry.challenges.map((challenge) => (
              <div key={challenge.title} className="border-b border-border py-6">
                <dt className="text-[1.15rem] font-bold leading-snug text-navy-deep">{challenge.title}</dt>
                <dd className="mt-2 text-[16px] leading-[1.65] text-ink-muted">{challenge.body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="section bg-[#F3F6F7]">
        <div className="container grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <SectionHeading title="What" strong="we take care of" />
          <ul className="divide-y divide-navy-deep/10 border-y border-navy-deep/10">
            {industry.scope.map((item) => (
              <li key={item} className="py-3 text-[16.5px] leading-[1.5] text-navy-deep">
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section bg-white">
        <div className="container grid gap-x-20 gap-y-10 lg:grid-cols-[0.8fr_1.2fr] lg:grid-rows-[auto_1fr]">
          <SectionHeading title="Questions" strong="we get asked" />
          <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <FaqAccordion items={industry.faqs} defaultOpen={0} />
          </div>
          <nav aria-label="Other industries">
            <h3 className="text-[16px] font-bold text-navy-deep">Other industries</h3>
            <ul className="mt-3 space-y-2">
              {others.map((other) => (
                <li key={other.slug}>
                  <Link
                    href={localizePath(`/industries/${other.slug}`, region)}
                    className="text-[16px] text-teal-deep underline-offset-4 hover:underline"
                  >
                    {other.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </section>

      <CTA region={region} />

      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "Service",
            name: `${industry.name} accounting outsourcing`,
            description: industry.meta.description,
            url,
            provider: { "@id": `${site.url}/#organization` },
            areaServed: schemaAreaServed(region),
            audience: { "@type": "BusinessAudience", name: industry.name },
          },
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: industry.faqs.map((faq) => ({
              "@type": "Question",
              name: faq.q,
              acceptedAnswer: { "@type": "Answer", text: faq.a },
            })),
          },
        ]}
      />
    </>
  );
}
