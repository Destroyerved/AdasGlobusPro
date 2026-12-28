import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import ArrowLink from "@/components/ArrowLink";
import JsonLd from "@/components/JsonLd";
import Offices from "@/components/Offices";
import PageBanner from "@/components/PageBanner";
import SectionHeading from "@/components/SectionHeading";
import CTA from "@/components/sections/CTA";
import { about, team } from "@/lib/content";
import { localizePath, regionAlternates, type RegionCode } from "@/lib/regions";
import { figure, getSettings } from "@/lib/settings";
import { features, site } from "@/lib/site";

export function getAboutMetadata(region?: RegionCode | null): Metadata {
  if (region === "us") {
    return {
      title: "About Us: Offshore Accountants for U.S. CPA Firms",
      description:
        "ADAS Globus Pro was founded in 2020 by three Chartered Accountants to give U.S. CPA firms accounting staff they cannot hire locally.",
      alternates: regionAlternates("/about", "us"),
    };
  }
  if (region === "ca") {
    return {
      title: "About Us: Offshore Accountants for Canadian CPA Firms",
      description:
        "ADAS Globus Pro was founded in 2020 by three Chartered Accountants to give Canadian CPA firms accounting staff they cannot hire locally.",
      alternates: regionAlternates("/about", "ca"),
    };
  }
  return {
    title: "About Us: Offshore Accountants for U.S. and Canadian CPA Firms",
    description:
      "ADAS Globus Pro was founded in 2020 by three Chartered Accountants to give CPA firms accounting staff they cannot hire locally. Our story, our people and our offices.",
    alternates: regionAlternates("/about", null),
  };
}

export default async function AboutPageView({ region }: { region?: RegionCode | null }) {
  const settings = await getSettings();
  const live: Record<string, string> = {
    "Accounting professionals": figure(settings.employees),
    "Transactions processed monthly": figure(settings.transactions),
  };
  const canonicalUrl = region ? `${site.url}/${region}/about` : `${site.url}/about`;
  const country = region === "us" ? "U.S. " : region === "ca" ? "Canadian " : "U.S. and Canadian ";

  return (
    <>
      <PageBanner
        title="Accountants in Ahmedabad,"
        strong="working for CPA firms"
        lead={`ADAS Globus Pro hires, trains and supervises accountants in India who work for ${country}CPA and accounting firms.`}
        breadcrumbs={[{ name: "About" }]}
        region={region}
        aside={
          <dl className="w-full max-w-[34rem] divide-y divide-navy-deep/10 border-y border-navy-deep/10 lg:justify-self-end">
            {about.facts.map((fact) => (
              <div key={fact.label} className="flex items-baseline justify-between gap-6 py-3">
                <dt className="text-[15.5px] text-ink-muted">{fact.label}</dt>
                <dd className="font-display text-[1.6rem] font-light tabular-nums tracking-[-0.03em] text-navy-deep">
                  {live[fact.label] ?? fact.value}
                </dd>
              </div>
            ))}
          </dl>
        }
      />

      <section className="section bg-white">
        <div className="container grid gap-10 lg:grid-cols-2 lg:gap-20">
          <SectionHeading title={about.story.title} strong={about.story.strong} />
          <div className="space-y-5 text-[17px] leading-[1.7] text-ink-muted">
            {about.story.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>
      </section>

      <section className="section bg-[#F3F6F7]">
        <div className="container">
          <SectionHeading
            title={features.leadershipProfiles ? "The people" : "Practice areas,"}
            strong={features.leadershipProfiles ? "who run the firm" : "each with its own head"}
          />
          <ul className="mt-12 grid grid-cols-2 gap-x-5 gap-y-9 sm:grid-cols-3 lg:grid-cols-5">
            {team.leadership.map((leader) => (
              <li key={leader.name}>
                <Link href={localizePath("/team", region)} className="group block">
                  {features.leadershipProfiles && (
                    <Image
                      src={leader.photo}
                      alt={`${leader.name}, ${leader.role} at ${site.name}`}
                      width={480}
                      height={640}
                      sizes="(min-width: 1024px) 15rem, (min-width: 640px) 30vw, 45vw"
                      className="mb-4 aspect-[3/4] w-full bg-slate-100 object-cover object-top"
                    />
                  )}
                  <h3 className="text-[1.05rem] font-bold leading-snug text-navy-deep underline-offset-4 group-hover:underline">
                    {features.leadershipProfiles ? leader.name : leader.focus}
                  </h3>
                  <p className="mt-1 text-[15px] text-ink-muted">{leader.role}</p>
                </Link>
              </li>
            ))}
          </ul>
          <ArrowLink href={localizePath("/team", region)} className="mt-10">
            Who does what, and who checks your work
          </ArrowLink>
        </div>
      </section>

      <section className="section bg-white">
        <div className="container">
          <div className="grid gap-10 lg:grid-cols-2 lg:gap-20">
            {[
              ["Our vision", about.vision],
              ["Our mission", about.mission],
            ].map(([heading, body]) => (
              <div key={heading}>
                <h2 className="text-[1.05rem] font-bold text-navy-deep">{heading}</h2>
                <p className="mt-3 text-[1.35rem] font-light leading-[1.45] text-navy-deep">{body}</p>
              </div>
            ))}
          </div>

          <h2 className="mt-16 text-[1.5rem] font-bold text-navy-deep">Our values</h2>
          <dl className="mt-6 grid border-t border-border sm:grid-cols-2 sm:gap-x-12 lg:gap-x-20">
            {about.values.map((value) => (
              <div key={value.name} className="border-b border-border py-4">
                <dt className="text-[16.5px] font-semibold text-navy-deep">{value.name}</dt>
                <dd className="mt-0.5 text-[16px] leading-[1.55] text-ink-muted">{value.body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="section bg-[#E5F1F2]">
        <div className="container">
          <SectionHeading title="Where" strong="to find us" />
          <Offices region={region} className="mt-11 sm:grid-cols-2 lg:grid-cols-4" />
        </div>
      </section>

      <CTA region={region} />

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "AboutPage",
          url: canonicalUrl,
          mainEntity: {
            "@id": `${site.url}/#organization`,
            "@type": "Organization",
            name: site.name,
            foundingDate: String(site.founded),
            ...(features.leadershipProfiles
              ? {
                  employee: team.leadership.map((leader) => ({
                    "@type": "Person",
                    name: leader.name,
                    jobTitle: leader.role,
                    image: `${site.url}${leader.photo}`,
                    ...(leader.linkedin ? { sameAs: [leader.linkedin] } : {}),
                  })),
                }
              : {}),
            knowsAbout: team.leadership.map((leader) => leader.focus),
          },
        }}
      />
    </>
  );
}
