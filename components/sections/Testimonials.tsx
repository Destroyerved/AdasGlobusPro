import SectionHeading from "@/components/SectionHeading";
import ArrowLink from "@/components/ArrowLink";
import { reference, testimonials } from "@/lib/content";
import { localizePath, type RegionCode } from "@/lib/regions";

/**
 * Quotes from named clients, then the offer of a reference call. With no quotes
 * in lib/content.ts, only the offer shows.
 */
export default function Testimonials({ region }: { region?: RegionCode | null }) {
  return (
    <section className="section-tight bg-[#F3F6F7]">
      <div className="container">
        {testimonials.length > 0 && (
          <ul className="mb-16 grid gap-12 lg:grid-cols-2 lg:gap-20">
            {testimonials.map(({ quote, person, role, firm, location }) => (
              <li key={person}>
                <figure>
                  <blockquote className="text-[1.35rem] font-light leading-[1.45] text-navy-deep">
                    “{quote}”
                  </blockquote>
                  <figcaption className="mt-5 text-[15.5px] text-ink-muted">
                    <strong className="font-semibold text-navy-deep">{person}</strong>,{" "}
                    {[role, firm, location].filter(Boolean).join(", ")}
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        )}

        <SectionHeading title={reference.title} strong={reference.strong} lead={reference.body} />
        <ArrowLink href={localizePath(reference.cta.href, region)} className="mt-6">
          {reference.cta.label}
        </ArrowLink>
      </div>
    </section>
  );
}
