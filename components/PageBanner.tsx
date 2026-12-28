import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { localizePath, type RegionCode } from "@/lib/regions";
import { cn } from "@/lib/utils";

/**
 * The top of every page except the homepage.
 *
 * `aside` is the picture. On the service and industry pages it is an example of
 * the work itself (see Paper.tsx), because the photographs that used to sit
 * here were generated and showed nobody at the firm.
 */
export default function PageBanner({
  title,
  strong,
  qualifier,
  lead,
  breadcrumbs = [],
  region,
  aside,
}: {
  title?: string;
  strong?: string;
  qualifier?: string;
  lead?: string;
  breadcrumbs?: { name: string; href?: string }[];
  region?: RegionCode | null;
  aside?: React.ReactNode;
}) {
  return (
    <section className="border-b border-border/70 bg-[#F3F6F7]">
      <div
        className={cn(
          "container grid gap-10 py-10 md:py-14",
          aside && "lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16 lg:py-16"
        )}
      >
        <div className="min-w-0 max-w-2xl">
          {breadcrumbs.length > 0 && (
            <nav aria-label="Breadcrumb" className="mb-7">
              <ol className="flex flex-wrap items-center gap-1.5 text-[13.5px] text-ink-muted">
                <li>
                  <Link href={localizePath("/", region)} className="hover:text-navy-deep hover:underline">
                    Home
                  </Link>
                </li>
                {breadcrumbs.map((crumb, i) => (
                  <li key={crumb.name} className="flex items-center gap-1.5">
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                    {crumb.href && i < breadcrumbs.length - 1 ? (
                      <Link
                        href={localizePath(crumb.href, region)}
                        className="hover:text-navy-deep hover:underline"
                      >
                        {crumb.name}
                      </Link>
                    ) : (
                      <span className="text-navy-deep" aria-current="page">
                        {crumb.name}
                      </span>
                    )}
                  </li>
                ))}
              </ol>
            </nav>
          )}

          <h1 className="text-[2.15rem] font-light leading-[1.08] tracking-[-0.03em] sm:text-[2.75rem] lg:text-[3.25rem]">
            {title}
            {title && strong ? " " : null}
            {strong && <strong className="font-bold">{strong}</strong>}
          </h1>
          {qualifier && <p className="mt-3 text-[16px] text-ink-muted">{qualifier}</p>}
          {lead && (
            <p className="mt-5 max-w-[36em] text-[16.5px] leading-[1.65] text-ink-muted sm:text-[17.5px]">
              {lead}
            </p>
          )}
        </div>

        {aside}
      </div>
    </section>
  );
}
