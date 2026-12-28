import Image from "next/image";
import SectionHeading from "@/components/SectionHeading";
import { getSoftwareStack, technologyTeaser } from "@/lib/content";
import type { RegionCode } from "@/lib/regions";

export default function Software({ region }: { region?: RegionCode | null }) {
  return (
    <section className="section bg-white">
      <div className="container">
        <SectionHeading
          title={technologyTeaser.title}
          strong={technologyTeaser.strong}
          lead={technologyTeaser.body}
        />

        <dl className="mt-12 divide-y divide-border border-y border-border">
          {Object.entries(getSoftwareStack(region)).map(([category, tools]) => (
            <div key={category} className="grid gap-x-10 gap-y-5 py-7 md:grid-cols-[13rem_1fr] md:items-center">
              <dt className="text-[16px] text-ink-muted">{category}</dt>
              <dd>
                <ul className="flex flex-wrap items-center gap-x-9 gap-y-5">
                  {tools.map((tool) => (
                    <li key={tool.name} className="flex h-9 items-center">
                      {tool.logo ? (
                        <Image
                          src={tool.logo}
                          alt={tool.name}
                          width={220}
                          height={80}
                          className="h-8 w-auto max-w-[7.5rem] object-contain"
                        />
                      ) : (
                        <span className="whitespace-nowrap font-display text-[1.05rem] font-bold text-navy-deep">
                          {tool.name}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
