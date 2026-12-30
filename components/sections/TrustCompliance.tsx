import Image from "next/image";
import { Check } from "lucide-react";
import ArrowLink from "@/components/ArrowLink";
import SectionHeading from "@/components/SectionHeading";
import { certifications, trustStrip } from "@/lib/content";
import { homePhotos } from "@/lib/photos";
import { localizePath, type RegionCode } from "@/lib/regions";
import { features } from "@/lib/site";

export default function TrustCompliance({ region }: { region?: RegionCode | null }) {
  const published = features.certifications ? certifications.filter((c) => c.published) : [];

  return (
    <section className="section bg-[#F3F6F7]">
      <div className="container grid gap-x-10 lg:grid-cols-[6fr_5fr]">
        {/* As tall as the heading and list beside it. The side next to the text
            fades into the page instead of ending in a line. */}
        <div className="photo-melt relative mb-8 aspect-[3/2] lg:col-start-2 lg:row-start-1 lg:mb-0 lg:aspect-auto">
          <Image
            src={homePhotos.security.src}
            alt={homePhotos.security.alt}
            fill
            sizes="(min-width: 1536px) 560px, (min-width: 1024px) 42vw, 92vw"
            className="object-cover"
            style={{ objectPosition: homePhotos.security.focus }}
          />
        </div>
        <div className="lg:col-start-1 lg:row-start-1">
          <SectionHeading title={trustStrip.title} strong={trustStrip.strong} lead={trustStrip.lead} />
          <ul className="mt-8 divide-y divide-navy-deep/10 border-y border-navy-deep/10">
            {trustStrip.items.map((item) => (
              <li key={item} className="flex gap-3.5 py-3.5 text-[16.5px] text-navy-deep">
                <Check className="mt-1 h-4 w-4 shrink-0 text-teal" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="lg:col-start-1">
          {published.length > 0 && (
            <p className="mt-6 text-[16px] leading-[1.6] text-ink-muted">
              Certified to{" "}
              {published.map((cert, i) => (
                <span key={cert.name}>
                  {i > 0 && (i === published.length - 1 ? " and " : ", ")}
                  <strong className="font-semibold text-navy-deep">{cert.name}</strong>
                </span>
              ))}
              . Ask, and we&apos;ll send the documents for your file.
            </p>
          )}
          <ArrowLink href={localizePath(trustStrip.cta.href, region)} className="mt-7">
            {trustStrip.cta.label}
          </ArrowLink>
        </div>
      </div>
    </section>
  );
}
