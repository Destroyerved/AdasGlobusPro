import Flag from "@/components/Flag";
import { officesForRegion } from "@/lib/site";
import type { RegionCode } from "@/lib/regions";
import { cn } from "@/lib/utils";

/** Every office with its address, the visitor's own country first. */
export default function Offices({ region, className }: { region?: RegionCode | null; className?: string }) {
  return (
    <ul className={cn("grid gap-x-8 gap-y-9 text-[15.5px] leading-[1.6]", className)}>
      {officesForRegion(region).map((office) => (
        <li key={office.id} className="border-t border-navy-deep/20 pt-4">
          <h3 className="flex items-center gap-2 text-[1.05rem] font-bold text-navy-deep">
            <Flag code={office.code} className="h-3" />
            {office.role}
          </h3>
          <p className="mt-1.5 text-ink-muted">
            {office.address}
            {office.code === "IN" && ", India"}
          </p>
          {office.phone && (
            <a href={office.phoneHref} className="mt-1.5 inline-block text-teal-deep underline-offset-4 hover:underline">
              {office.phone}
            </a>
          )}
        </li>
      ))}
    </ul>
  );
}
