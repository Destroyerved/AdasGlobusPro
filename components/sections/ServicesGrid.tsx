import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { localizePath, type RegionCode } from "@/lib/regions";
import { getServices } from "@/lib/services-data";

/** The five services, one to a row. */
export default function ServicesGrid({ region }: { region?: RegionCode | null }) {
  return (
    <section className="section bg-white">
      <ul className="container">
        {getServices(region).map((service) => (
          <li key={service.slug} className="border-t border-border last:border-b">
            <Link
              href={localizePath(`/services/${service.slug}`, region)}
              className="group grid gap-x-10 gap-y-2 py-8 lg:grid-cols-[24rem_1fr_auto] lg:items-baseline"
            >
              <h2 className="text-[1.5rem] font-bold leading-snug text-navy-deep underline-offset-[6px] group-hover:underline">
                {service.name}
              </h2>
              <p className="max-w-[38em] text-[16.5px] leading-[1.6] text-ink-muted">{service.summary}</p>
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
