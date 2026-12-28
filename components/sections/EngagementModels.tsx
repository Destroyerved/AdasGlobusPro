import SectionHeading from "@/components/SectionHeading";
import { getEngagementModels } from "@/lib/content";
import type { RegionCode } from "@/lib/regions";

export default function EngagementModels({ region }: { region?: RegionCode | null }) {
  return (
    <section id="engagement-models" className="section scroll-mt-28 bg-[#F3F6F7]">
      <div className="container">
        <SectionHeading title="Part-time, full-time, seasonal" strong="or a whole team" />

        <ul className="mt-12 divide-y divide-navy-deep/10 border-y border-navy-deep/10">
          {getEngagementModels(region).map((model) => (
            <li key={model.name} className="grid gap-x-10 gap-y-2 py-6 lg:grid-cols-[17rem_1fr_19rem]">
              <h3 className="font-display text-[1.2rem] font-bold tracking-tight text-navy-deep">
                {model.name}
              </h3>
              <p className="text-[16px] leading-[1.6] text-ink-muted">{model.body}</p>
              <p className="text-[15px] leading-[1.6] text-navy-deep">
                <span className="text-ink-muted">Good for: </span>
                {model.bestFor.charAt(0).toLowerCase() + model.bestFor.slice(1)}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
