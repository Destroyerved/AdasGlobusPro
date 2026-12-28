"use client";

import { useEffect, useState } from "react";
import SectionHeading from "@/components/SectionHeading";
import { coverage } from "@/lib/content";
import type { RegionCode } from "@/lib/regions";
import { timeZonesForRegion } from "@/lib/site";
import { cn } from "@/lib/utils";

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
  const zones = [
    ...timeZonesForRegion(region),
    {
      label: "Ahmedabad",
      tz: "Asia/Kolkata",
      abbr: "IST",
      cities: region === "ca" ? "Our delivery centre" : "Our delivery center",
    },
  ];

  /* One timer for the whole table, and only while the page is on show. */
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => {
      if (!document.hidden) setNow(new Date());
    };
    tick();
    const id = setInterval(tick, 30_000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, []);

  return (
    <section className="section bg-[#E5F1F2]">
      <div className="container">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <SectionHeading title={coverage.title} strong={coverage.strong} lead={coverage.lead} />
            <p className="mt-4 max-w-2xl text-[16.5px] leading-[1.65] text-ink-muted">
              {coverage.overlap}
            </p>
          </div>

          <table className="w-full self-start border-collapse text-left">
            <caption className="pb-3 text-left text-[15px] text-ink-muted">The time right now</caption>
            <tbody>
              {zones.map((zone) => {
                const ours = zone.abbr === "IST";
                return (
                  <tr
                    key={zone.abbr}
                    className={cn("border-t border-navy-deep/15", ours && "border-t-2 border-navy-deep")}
                  >
                    <th scope="row" className="py-3 pr-4 text-[16px] font-semibold text-navy-deep">
                      {zone.label}
                      <span className="block text-[14px] font-normal text-ink-muted sm:ml-3 sm:inline">
                        {zone.cities}
                      </span>
                    </th>
                    <td className="whitespace-nowrap py-3 text-right font-display text-[1.35rem] font-light tabular-nums text-navy-deep sm:text-[1.6rem]">
                      {now
                        ? now.toLocaleTimeString("en-US", {
                            hour: "numeric",
                            minute: "2-digit",
                            timeZone: zone.tz,
                          })
                        : "--:--"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <dl className="mt-14 grid gap-8 border-t border-navy-deep/15 pt-9 sm:grid-cols-3">
          {[
            [clients, "Businesses and firms served"],
            [transactions, "Transactions processed monthly"],
            [accuracy, "Accuracy and on-time commitment"],
          ].map(([value, label]) => (
            <div key={label} className="flex flex-col-reverse justify-end gap-2">
              <dt className="text-[15.5px] text-ink-muted">{label}</dt>
              <dd className="font-display text-[3rem] font-light leading-none tracking-[-0.045em] text-navy-deep lg:text-[3.75rem]">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
