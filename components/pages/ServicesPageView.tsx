import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import PageBanner from "@/components/PageBanner";
import Paper from "@/components/Paper";
import SectionHeading from "@/components/SectionHeading";
import CTA from "@/components/sections/CTA";
import ServicesGrid from "@/components/sections/ServicesGrid";
import Workflow from "@/components/sections/Workflow";
import { paperFor } from "@/lib/papers";
import { localizePath, regionAlternates, schemaAreaServed, type RegionCode } from "@/lib/regions";
import { getServices, getServicesIntro } from "@/lib/services-data";
import { site } from "@/lib/site";

export function getServicesMetadata(region?: RegionCode | null): Metadata {
  const title =
    region === "us"
      ? "Services for U.S. CPA Firms: Accounting, Tax, Audit and Staffing"
      : region === "ca"
        ? "Services for Canadian CPA Firms: Accounting, Tax, Assurance and Staffing"
        : "Services: Accounting, Tax, Audit and Staffing for CPA Firms";

  const firms =
    region === "us"
      ? "U.S. CPA firms"
      : region === "ca"
        ? "Canadian CPA firms"
        : "U.S. and Canadian CPA firms";

  return {
    title,
    description: `Bookkeeping and close, tax preparation, audit support and dedicated accountants for ${firms}. Our own staff, in your software, checked three times.`,
    alternates: regionAlternates("/services", region),
  };
}

export default function ServicesPageView({ region }: { region?: RegionCode | null }) {
  const intro = getServicesIntro(region);
  const list = getServices(region);
  const paper = paperFor("dynamic-solutions-suite", region);

  return (
    <>
      <PageBanner
        title="Accounting, tax and audit work"
        strong="for CPA firms"
        lead={intro.body}
        breadcrumbs={[{ name: "Services" }]}
        region={region}
        aside={paper && <Paper sheet={paper} />}
      />

      <ServicesGrid region={region} />

      <section className="section bg-[#E5F1F2]">
        <div className="container grid gap-10 lg:grid-cols-2 lg:gap-20">
          <SectionHeading title="What comes" strong="with every service" />
          <ul className="divide-y divide-navy-deep/10 border-y border-navy-deep/10">
            {intro.included.map((point) => (
              <li key={point} className="py-3.5 text-[16.5px] text-navy-deep">
                {point}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Workflow />
      <CTA region={region} />

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "ADAS Globus Pro services",
          itemListElement: list.map((service, i) => ({
            "@type": "ListItem",
            position: i + 1,
            item: {
              "@type": "Service",
              name: service.name,
              alternateName: service.brandName,
              description: service.summary,
              url: `${site.url}${localizePath(`/services/${service.slug}`, region)}`,
              areaServed: schemaAreaServed(region),
              provider: { "@id": `${site.url}/#organization` },
            },
          })),
        }}
      />
    </>
  );
}
