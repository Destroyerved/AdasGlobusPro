import EarthClock from "@/components/sections/EarthClock";
import SectionHeading from "@/components/SectionHeading";
import { coverage } from "@/lib/content";
import type { RegionCode } from "@/lib/regions";

export default function Coverage({
  clients,
  transactions,
  accuracy,
  region,
}: {
  clients: string;
  transactions: string;
  accuracy: string;
  region?: RegionCode | null;
}) {
  return (
    <section className="overflow-hidden bg-[#E5F1F2] pt-20 lg:pt-28">
      <div className="container mb-8 grid gap-x-20 gap-y-5 lg:mb-10 lg:grid-cols-2">
        <SectionHeading title={coverage.title} strong={coverage.strong} />
        <div className="max-w-2xl space-y-3 text-[16.5px] leading-[1.65] text-ink-muted">
          <p>{coverage.lead}</p>
          <p>{coverage.together}</p>
        </div>
      </div>

      <EarthClock region={region}>
        <dl className="mt-12 grid gap-8 border-t border-white/20 pt-9 sm:grid-cols-3">
          {[
            [clients, "Businesses and firms served"],
            [transactions, "Transactions processed monthly"],
            [accuracy, "Accuracy and on-time commitment"],
          ].map(([value, label]) => (
            <div key={label} className="flex flex-col-reverse justify-end gap-2">
              <dt className="text-[15.5px] text-white/75">{label}</dt>
              <dd className="font-display text-[3rem] font-light leading-none tracking-[-0.045em] lg:text-[3.75rem]">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </EarthClock>
    </section>
  );
}
