import type { Metadata } from "next";
import FaqAccordion from "@/components/FaqAccordion";
import JsonLd from "@/components/JsonLd";
import PageBanner from "@/components/PageBanner";
import CTA from "@/components/sections/CTA";
import { allFaqs, faqs } from "@/lib/content";
import { localizePath, regionAlternates, type RegionCode } from "@/lib/regions";
import { site } from "@/lib/site";

export function getFaqsMetadata(region?: RegionCode | null): Metadata {
  return {
    title: "FAQs: How We Work, Security, Quality and Pricing",
    description:
      "What ADAS Globus Pro does, who we work with, how onboarding, busy season and reviews work, how client data is protected, and how we charge.",
    alternates: regionAlternates("/faqs", region),
  };
}

export default function FaqsPageView({ region }: { region?: RegionCode | null }) {
  const canonicalUrl = `${site.url}${localizePath("/faqs", region)}`;

  return (
    <>
      <PageBanner
        title="Questions firms ask"
        strong="before they start"
        lead="If yours isn't here, send it to us. We answer within one business day."
        breadcrumbs={[{ name: "FAQs" }]}
        region={region}
      />

      <section className="section bg-white">
        <div className="container">
          <div className="grid gap-12 lg:grid-cols-[16rem_1fr] lg:gap-16">
            <aside className="lg:sticky lg:top-28 lg:self-start">
                <nav aria-label="FAQ sections">
                  <ul className="flex flex-wrap gap-x-6 gap-y-2.5 lg:block lg:space-y-2.5">
                    {faqs.map((group) => (
                      <li key={group.group}>
                        <a
                          href={`#${slug(group.group)}`}
                          className="text-[16px] text-teal-deep underline-offset-4 hover:underline"
                        >
                          {group.group}
                        </a>
                      </li>
                    ))}
                  </ul>
                </nav>
            </aside>

            <div className="space-y-14">
              {faqs.map((group) => (
                <section key={group.group} id={slug(group.group)} className="scroll-mt-32">
                  <h2 className="mb-5 text-[1.5rem] font-bold text-navy-deep">{group.group}</h2>
                  <FaqAccordion items={group.items} />
                </section>
              ))}
            </div>
          </div>
        </div>
      </section>

      <CTA region={region} />

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          url: canonicalUrl,
          mainEntity: allFaqs.map((faq) => ({
            "@type": "Question",
            name: faq.q,
            acceptedAnswer: { "@type": "Answer", text: faq.a },
          })),
        }}
      />
    </>
  );
}

function slug(value: string) {
  return value
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
