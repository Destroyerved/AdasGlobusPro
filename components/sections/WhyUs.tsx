import { getWhyUs } from "@/lib/content";
import type { RegionCode } from "@/lib/regions";

/** Who runs the firm, the software and the training: one to a row, no heading. */
export default function WhyUs({ region }: { region?: RegionCode | null }) {
  return (
    <section className="section bg-white">
      <ul className="container">
        {getWhyUs(region).map((item) => (
          <li
            key={item.title}
            className="grid gap-x-10 gap-y-2.5 border-t border-border py-8 last:border-b lg:grid-cols-[27rem_1fr] lg:items-baseline lg:gap-x-12"
          >
            <h2 className="text-[1.5rem] font-bold leading-snug text-navy-deep">{item.title}</h2>
            <p className="max-w-[42em] text-[17px] leading-[1.65] text-ink-muted">{item.body}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
