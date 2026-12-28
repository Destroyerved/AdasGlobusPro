import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import ArrowLink from "@/components/ArrowLink";
import PageBanner from "@/components/PageBanner";
import SectionHeading from "@/components/SectionHeading";
import CTA from "@/components/sections/CTA";
import Software from "@/components/sections/Software";
import { certifications, technology } from "@/lib/content";
import { localizePath, regionAlternates, type RegionCode } from "@/lib/regions";
import { features, site } from "@/lib/site";

export function getTechnologyMetadata(region?: RegionCode | null): Metadata {
  return {
    title: "Security: How We Handle Your Clients' Data",
    description: technology.description,
    alternates: regionAlternates("/technology-and-security", region),
  };
}

export default function TechnologyPageView({ region }: { region?: RegionCode | null }) {
  const published = features.certifications ? certifications.filter((c) => c.published) : [];
  const canonicalUrl = `${site.url}${localizePath("/technology-and-security", region)}`;

  return (
    <>
      <PageBanner
        title={technology.title}
        strong={technology.strong}
        lead={technology.lead}
        breadcrumbs={[{ name: "Security" }]}
        region={region}
      />

      <section className="section bg-white">
        <dl className="container">
          {technology.controls.map((control) => (
            <div
              key={control.title}
              className="grid gap-x-10 gap-y-2 border-t border-border py-7 last:border-b lg:grid-cols-[24rem_1fr] lg:items-baseline"
            >
              <dt className="font-display text-[1.35rem] font-bold leading-snug tracking-tight text-navy-deep">
                {control.title}
              </dt>
              <dd className="max-w-[42em] text-[16.5px] leading-[1.65] text-ink-muted">{control.body}</dd>
            </div>
          ))}
        </dl>
      </section>

      {published.length > 0 && (
        <section className="section bg-[#E5F1F2]">
          <div className="container grid gap-12 lg:grid-cols-2 lg:gap-20">
            <div>
              <SectionHeading
                title="Certified,"
                strong="and audited"
                lead="If you're doing due diligence, or a client asks who handles their data, we'll send you the certificates, who has access to what, and the confidentiality agreements."
              />
              <ArrowLink href={localizePath("/contact", region)} className="mt-6">
                Ask for the documents
              </ArrowLink>
            </div>
            <dl className="divide-y divide-navy-deep/10 self-start border-y border-navy-deep/10">
              {published.map((cert) => (
                <div key={cert.name} className="py-6">
                  <dt className="font-display text-[1.35rem] font-bold tracking-tight text-navy-deep">
                    {cert.name}
                  </dt>
                  <dd className="mt-1.5 text-[16px] leading-[1.6] text-ink-muted">
                    <p className="text-navy-deep">{cert.scope}</p>
                    <p>{cert.detail}</p>
                    {(cert.certificateNo || cert.registrar) && (
                      <p className="mt-1.5">
                        {[
                          cert.certificateNo && `Certificate ${cert.certificateNo}`,
                          cert.registrar && `issued by ${cert.registrar}`,
                        ]
                          .filter(Boolean)
                          .join(", ")}
                      </p>
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      )}

      <Software region={region} />
      <CTA region={region} />

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          name: "Security & Technology",
          url: canonicalUrl,
          description: technology.description,
          isPartOf: { "@id": `${site.url}/#website` },
        }}
      />
    </>
  );
}
