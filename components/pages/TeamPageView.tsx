import type { Metadata } from "next";
import Image from "next/image";
import JsonLd from "@/components/JsonLd";
import PageBanner from "@/components/PageBanner";
import SectionHeading from "@/components/SectionHeading";
import CTA from "@/components/sections/CTA";
import { team } from "@/lib/content";
import { localizePath, regionAlternates, type RegionCode } from "@/lib/regions";
import { features, site } from "@/lib/site";

export function getTeamMetadata(region?: RegionCode | null): Metadata {
  return {
    title: "Our Team: Who Runs the Firm and Who Checks Your Work",
    description:
      "The Chartered Accountants and Directors who run ADAS Globus Pro, how the team is set up, and the three checks every piece of work passes before it reaches your firm.",
    alternates: regionAlternates("/team", region),
  };
}

export default function TeamPageView({ region }: { region?: RegionCode | null }) {
  const canonicalUrl = `${site.url}${localizePath("/team", region)}`;

  return (
    <>
      <PageBanner
        title={team.hero.title}
        strong={team.hero.strong}
        lead={team.hero.lead}
        breadcrumbs={[{ name: "About", href: "/about" }, { name: "Our team" }]}
        region={region}
      />

      <section className="section bg-white">
        <ul className="container">
          {team.leadership.map((leader) => (
            <li
              key={leader.name}
              className="grid gap-x-10 gap-y-5 border-t border-border py-9 last:border-b sm:grid-cols-[11rem_1fr] lg:grid-cols-[13rem_18rem_1fr] lg:gap-x-14"
            >
              {features.leadershipProfiles && (
                <Image
                  src={leader.photo}
                  alt={`${leader.name}, ${leader.role} at ${site.name}`}
                  width={480}
                  height={640}
                  sizes="13rem"
                  className="aspect-[3/4] w-44 bg-slate-100 object-cover object-top sm:row-span-2 sm:w-full lg:row-span-1"
                />
              )}
              <div className="lg:pt-1">
                <h2 className="text-[1.5rem] font-bold leading-snug text-navy-deep">
                  {features.leadershipProfiles ? leader.name : leader.focus}
                </h2>
                <p className="mt-1 text-[16px] text-navy-deep">{leader.role}</p>
                {features.leadershipProfiles && (
                  <p className="mt-0.5 text-[16px] text-ink-muted">{leader.focus}</p>
                )}
                {leader.chartered && (
                  <p className="mt-0.5 text-[16px] text-ink-muted">
                    {"credential" in leader && leader.credential
                      ? leader.credential
                      : "Chartered Accountant"}
                  </p>
                )}
                {features.leadershipProfiles && leader.linkedin && (
                  <a
                    href={leader.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-block text-[15.5px] font-semibold text-teal-deep underline-offset-4 hover:underline"
                  >
                    LinkedIn<span className="sr-only"> profile for {leader.name}</span>
                  </a>
                )}
              </div>
              <p className="max-w-[38em] text-[17px] leading-[1.7] text-ink-muted lg:pt-1.5">{leader.bio}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="section bg-[#E5F1F2]">
        <div className="container">
          <SectionHeading
            title="Three checks"
            strong="before you see it"
            lead="Then your own reviewer looks at it, and has the final say."
          />
          <ol className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {team.reviewLayers.map((layer) => (
              <li key={layer.step} className="border-t-2 border-navy-deep pt-4">
                <h3 className="text-[1.2rem] font-bold text-navy-deep">{layer.step}</h3>
                <p className="mt-2 text-[15.5px] leading-[1.6] text-ink-muted">{layer.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section bg-white">
        <div className="container grid gap-14 lg:grid-cols-2 lg:gap-20">
          <div>
            <SectionHeading title="How the team" strong="is set up" />
            <dl className="mt-9 divide-y divide-border border-y border-border">
              {team.composition.map((grade) => (
                <div key={grade.grade} className="py-4">
                  <dt className="text-[16.5px] font-semibold text-navy-deep">{grade.grade}</dt>
                  <dd className="mt-0.5 text-[16px] leading-[1.55] text-ink-muted">{grade.detail}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div>
            <SectionHeading title="What they" strong="are trained on" />
            <ul className="mt-9 divide-y divide-border border-y border-border">
              {team.credentials.map((credential) => (
                <li key={credential} className="py-4 text-[16.5px] leading-[1.55] text-navy-deep">
                  {credential}
                </li>
              ))}
            </ul>
            <p className="mt-6 text-[16px] leading-[1.65] text-ink-muted">
              Everyone on your work signs a confidentiality agreement before they get access to anything.
            </p>
          </div>
        </div>
      </section>

      <CTA region={region} />

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "AboutPage",
          name: "Our Team",
          url: canonicalUrl,
          mainEntity: {
            "@id": `${site.url}/#organization`,
            "@type": "Organization",
            name: site.name,
            ...(features.leadershipProfiles
              ? {
                  employee: team.leadership.map((leader) => ({
                    "@type": "Person",
                    name: leader.name,
                    jobTitle: leader.role,
                    image: `${site.url}${leader.photo}`,
                    knowsAbout: leader.focus,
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
