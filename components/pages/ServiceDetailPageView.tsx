import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import PageBanner from "@/components/PageBanner";
import Paper from "@/components/Paper";
import CTA from "@/components/sections/CTA";
import { paperFor } from "@/lib/papers";
import {
  localizePath,
  regionAlternates,
  schemaAreaServed,
  type RegionCode,
} from "@/lib/regions";
import { getService, getServices } from "@/lib/services-data";
import { site } from "@/lib/site";

export function getServiceDetailMetadata(
  slug: string,
  region?: RegionCode | null
): Metadata {
  const service = getService(slug, region);
  if (!service) return {};
  const urlPath = localizePath(`/services/${service.slug}`, region);
  return {
    title: service.meta.title,
    description: service.meta.description,
    alternates: regionAlternates(`/services/${service.slug}`, region),
    openGraph: {
      title: service.meta.title,
      description: service.meta.description,
      url: `${site.url}${urlPath}`,
    },
  };
}

export default function ServiceDetailPageView({
  slug,
  region,
}: {
  slug: string;
  region?: RegionCode | null;
}) {
  const service = getService(slug, region);
  if (!service) notFound();

  const others = getServices(region).filter((s) => s.slug !== service.slug);
  const paper = paperFor(slug, region);
  const serviceUrl = `${site.url}${localizePath(`/services/${service.slug}`, region)}`;

  return (
    <>
      <PageBanner
        title={service.heading.title}
        strong={service.heading.strong}
        lead={service.summary}
        breadcrumbs={[{ name: "Services", href: "/services" }, { name: service.name }]}
        region={region}
        aside={paper && <Paper sheet={paper} />}
      />

      <section className="section bg-white">
        <div className="container grid gap-14 lg:grid-cols-[1.4fr_1fr] lg:gap-20">
          <div>
            <div className="space-y-5 text-[17.5px] leading-[1.7] text-ink-muted">
              {service.intro.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>

            {service.scope.map((group) => (
              <div key={group.name} className="mt-11">
                <h2 className="text-[1.35rem] font-bold text-navy-deep">{group.name}</h2>
                <ul className="mt-4 divide-y divide-border border-y border-border">
                  {group.items.map((item) => (
                    <li key={item} className="py-3 text-[16.5px] leading-[1.5] text-navy-deep">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="space-y-12 lg:border-l lg:border-border lg:pl-12">
            <div>
              <h2 className="text-[1.35rem] font-bold text-navy-deep">What you get</h2>
              <dl className="mt-4 space-y-4">
                {service.deliverables.map((deliverable) => (
                  <div key={deliverable.item}>
                    <dt className="text-[16.5px] leading-snug text-navy-deep">{deliverable.item}</dt>
                    <dd className="mt-0.5 text-[15.5px] text-ink-muted">{deliverable.cadence}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div>
              <h2 className="text-[1.35rem] font-bold text-navy-deep">Who it&apos;s for</h2>
              <ul className="mt-4 list-disc space-y-2.5 pl-5 text-[16.5px] leading-[1.5] text-navy-deep marker:text-teal">
                {service.whoItsFor.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <nav aria-label="Other services">
              <h2 className="text-[1.35rem] font-bold text-navy-deep">Other services</h2>
              <ul className="mt-4 space-y-2.5">
                {others.map((other) => (
                  <li key={other.slug}>
                    <Link
                      href={localizePath(`/services/${other.slug}`, region)}
                      className="text-[16.5px] text-teal-deep underline-offset-4 hover:underline"
                    >
                      {other.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
      </section>

      <CTA region={region} />

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: service.name,
          alternateName: service.brandName,
          description: service.meta.description,
          url: serviceUrl,
          provider: { "@id": `${site.url}/#organization` },
          serviceType: service.name,
          areaServed: schemaAreaServed(region),
          hasOfferCatalog: {
            "@type": "OfferCatalog",
            name: `${service.name} scope`,
            itemListElement: service.scope.flatMap((group) => group.items).map((item) => ({
              "@type": "Offer",
              itemOffered: { "@type": "Service", name: item },
            })),
          },
        }}
      />
    </>
  );
}
