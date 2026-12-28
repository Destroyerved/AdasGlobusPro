import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getIndustries } from "@/lib/industries-data";
import { localizePath, type RegionCode } from "@/lib/regions";

/** The five industries, each with the first things we do for it. */
export default function IndustriesGrid({ region }: { region?: RegionCode | null }) {
  return (
    <section className="section bg-white">
      <ul className="container">
        {getIndustries(region).map((industry) => (
          <li key={industry.slug} className="border-t border-border last:border-b">
            <Link
              href={localizePath(`/industries/${industry.slug}`, region)}
              className="group grid gap-x-10 gap-y-3 py-8 lg:grid-cols-[20rem_1fr_auto] lg:items-baseline"
            >
              <div>
                <h2 className="text-[1.5rem] font-bold leading-snug text-navy-deep underline-offset-[6px] group-hover:underline">
                  {industry.name}
                </h2>
                {industry.qualifier && (
                  <p className="mt-1 text-[15px] text-ink-muted">{industry.qualifier}</p>
                )}
              </div>
              <div className="text-[16px] leading-[1.6]">
                <p className="text-navy-deep">{industry.summary}</p>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-ink-muted marker:text-teal">
                  {industry.scope.slice(0, 3).map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </div>
              <ArrowRight
                className="hidden h-5 w-5 text-teal transition-transform duration-300 group-hover:translate-x-1 lg:block"
                aria-hidden="true"
              />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
