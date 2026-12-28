import { Check } from "lucide-react";
import ArrowLink from "@/components/ArrowLink";
import SectionHeading from "@/components/SectionHeading";
import { certifications, trustStrip } from "@/lib/content";
import { localizePath, type RegionCode } from "@/lib/regions";
import { features } from "@/lib/site";

export default function TrustCompliance({ region }: { region?: RegionCode | null }) {
  const published = features.certifications ? certifications.filter((c) => c.published) : [];

  return (
    <section className="section bg-[#F3F6F7]">
      <div className="container grid gap-12 lg:grid-cols-2 lg:gap-20">
        <div>
          <SectionHeading title={trustStrip.title} strong={trustStrip.strong} lead={trustStrip.lead} />
          <ArrowLink href={localizePath(trustStrip.cta.href, region)} className="mt-7">
            {trustStrip.cta.label}
          </ArrowLink>
        </div>

        <div>
          <ul className="divide-y divide-navy-deep/10 border-y border-navy-deep/10">
            {trustStrip.items.map((item) => (
              <li key={item} className="flex gap-3.5 py-3.5 text-[16.5px] text-navy-deep">
                <Check className="mt-1 h-4 w-4 shrink-0 text-teal" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
          {published.length > 0 && (
            <p className="mt-6 text-[16px] leading-[1.6] text-ink-muted">
              Certified to{" "}
              {published.map((cert, i) => (
                <span key={cert.name}>
                  {i > 0 && " and "}
                  <strong className="font-semibold text-navy-deep">{cert.name}</strong>
                </span>
              ))}
              . Ask, and we&apos;ll send the documents for your file.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
