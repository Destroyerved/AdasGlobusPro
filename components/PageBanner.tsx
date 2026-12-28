import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { Photo } from "@/lib/photos";
import { localizePath, type RegionCode } from "@/lib/regions";
import { cn } from "@/lib/utils";

/**
 * The top of every page except the homepage.
 *
 * `photo` fills the right-hand side up to the edge of the window, or the full
 * width under the text on a phone. `aside` is anything else that belongs there.
 */
export default function PageBanner({
  title,
  strong,
  qualifier,
  lead,
  breadcrumbs = [],
  region,
  photo,
  aside,
}: {
  title?: string;
  strong?: string;
  qualifier?: string;
  lead?: string;
  breadcrumbs?: { name: string; href?: string }[];
  region?: RegionCode | null;
  photo?: Photo;
  aside?: React.ReactNode;
}) {
  return (
    <section className="relative border-b border-border/70 bg-[#F3F6F7]">
      <div
        className={cn(
          "container grid gap-10 py-10 md:py-14",
          (aside || photo) && "lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16 lg:py-16",
          photo && "lg:min-h-[33rem]"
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

      {photo && (
        <div className="relative aspect-[3/2] bg-[#DDE6EA] sm:aspect-[2/1] lg:absolute lg:inset-y-0 lg:right-0 lg:aspect-auto lg:w-[46%]">
          <Image
            src={photo.src}
            alt={photo.alt}
            fill
            priority
            sizes="(min-width: 1024px) 46vw, 100vw"
            className="object-cover"
            style={{ objectPosition: photo.focus }}
          />
          {/* The squares from the logo, cut into the corner */}
          <span className="absolute -top-px left-0 h-10 w-10 bg-[#F3F6F7] lg:bottom-0 lg:top-auto lg:h-16 lg:w-16" aria-hidden="true" />
          <span className="absolute left-10 top-[39px] h-5 w-5 bg-teal lg:bottom-16 lg:left-16 lg:top-auto lg:h-8 lg:w-8" aria-hidden="true" />
        </div>
      )}
    </section>
  );
}
