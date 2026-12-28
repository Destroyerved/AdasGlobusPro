import Image from "next/image";
import Marquee from "@/components/Marquee";
import SectionHeading from "@/components/SectionHeading";
import { getSoftware, technologyTeaser } from "@/lib/content";
import type { RegionCode } from "@/lib/regions";

export default function Software({ region }: { region?: RegionCode | null }) {
  return (
    <section className="section overflow-hidden bg-white">
      <div className="container">
        <SectionHeading
          title={technologyTeaser.title}
          strong={technologyTeaser.strong}
          lead={technologyTeaser.body}
        />
      </div>

      <div className="mx-auto mt-12 max-w-[1760px] space-y-9 sm:mt-14 sm:space-y-12">
        {getSoftware(region).map((row, i) => (
          <Marquee key={i} reverse={i === 1} seconds={row.length * 6}>
            {row.map((tool) => (
              <li key={tool.name} className="mx-6 flex h-10 shrink-0 items-center gap-2.5 sm:mx-9">
                <Image
                  src={tool.logo}
                  alt={tool.symbol ? "" : tool.name}
                  width={tool.width}
                  height={tool.height}
                  unoptimized
                  className="max-w-none [@media(max-width:639px)]:[zoom:0.86]"
                />
                {tool.symbol && (
                  <span className="whitespace-nowrap font-display text-[1.3rem] font-semibold tracking-[-0.02em] text-navy-deep [@media(max-width:639px)]:text-[1.15rem]">
                    {tool.name}
                  </span>
                )}
              </li>
            ))}
          </Marquee>
        ))}
      </div>
    </section>
  );
}
