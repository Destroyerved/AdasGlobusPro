import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import PageBanner from "@/components/PageBanner";
import Paper from "@/components/Paper";
import CTA from "@/components/sections/CTA";
import IndustriesGrid from "@/components/sections/IndustriesGrid";
import { getIndustries, industriesIntro } from "@/lib/industries-data";
import { paperFor } from "@/lib/papers";
import { localizePath, regionAlternates, type RegionCode } from "@/lib/regions";
import { site } from "@/lib/site";

export function getIndustriesMetadata(region?: RegionCode | null): Metadata {
  return {
    title: "Industries: Manufacturing, SaaS, Hospitality, Restaurants and E-commerce",
    description:
      "Outsourced accounting for manufacturers, software companies, hotels, restaurant groups and online brands, by accountants who know each industry's rules and reports.",
    alternates: regionAlternates("/industries", region),
  };
}

export default function IndustriesPageView({ region }: { region?: RegionCode | null }) {
  const list = getIndustries(region);
  const paper = paperFor("qsr-restaurants-food-chains", region);

  return (
    <>
      <PageBanner
        title="Industries"
        strong="we know well"
        lead={industriesIntro}
        breadcrumbs={[{ name: "Industries" }]}
        region={region}
        aside={paper && <Paper sheet={paper} />}
      />

      <IndustriesGrid region={region} />
      <CTA region={region} />

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "Industries served by ADAS Globus Pro",
          itemListElement: list.map((industry, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: industry.name,
            url: `${site.url}${localizePath(`/industries/${industry.slug}`, region)}`,
          })),
        }}
      />
    </>
  );
}
