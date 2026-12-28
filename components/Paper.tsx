import type { PaperSheet } from "@/lib/papers";
import { cn } from "@/lib/utils";

/**
 * An example of the work: a reconciliation, a test, a weekly report. It looks
 * like the return in the homepage story, down to the three sign-offs.
 */
export default function Paper({ sheet, className }: { sheet: PaperSheet; className?: string }) {
  const [first, ...rest] = sheet.columns;

  return (
    <figure className={cn("w-full min-w-0 max-w-[34rem] lg:justify-self-end", className)}>
      <div className="rounded-[4px] border border-[#D5E0E6] bg-white px-4 pb-4 pt-5 shadow-card [@media(max-width:359px)]:px-2.5 sm:px-7 sm:pt-6">
        <p className="flex items-baseline justify-between gap-4 border-b-2 border-navy-deep pb-2.5">
          <span className="font-display text-[17px] font-bold tracking-tight text-navy-deep">{sheet.title}</span>
          <span className="text-right text-[13.5px] text-ink-muted">{sheet.ref}</span>
        </p>

        <table className="w-full border-collapse text-[13px] tabular-nums text-navy-deep sm:text-[14.5px] [@media(max-width:359px)]:text-[12px]">
          <thead className={rest.some(Boolean) ? undefined : "sr-only"}>
            <tr className="text-[12.5px] text-ink-muted [@media(max-width:359px)]:text-[11.5px]">
              <th scope="col" className="py-2.5 pr-2 text-left font-normal">{first}</th>
              {rest.map((name) => (
                <th key={name} scope="col" className="py-2.5 pl-2 text-right font-normal [@media(max-width:359px)]:pl-1">{name}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sheet.rows.map(({ cells: [label, ...cells], total, flag }) => (
              <tr
                key={label}
                className={cn(
                  total ? "border-y border-navy-deep/60 font-semibold" : "border-b border-[#EAF0F3]",
                  flag && "bg-[#FFF1CC]"
                )}
              >
                <th scope="row" className={cn("py-2 pr-2 text-left", total ? "font-semibold" : "font-normal")}>
                  {label}
                </th>
                {cells.map((cell, i) => (
                  <td key={i} className="py-2 pl-2 text-right [@media(max-width:359px)]:pl-1">{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>

        {sheet.note && (
          <p className="mt-3.5 text-[13.5px] leading-snug text-navy-deep">
            {sheet.note}
          </p>
        )}

        {!sheet.open && (
          <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-1 border-t border-[#D5E0E6] pt-3 text-[13px] text-ink-muted">
            {["Prepared", "Reviewed", "Approved"].map((step) => (
              <li key={step} className="flex items-center gap-1.5">
                {step}
                <svg viewBox="0 0 20 16" className="h-3 w-3.5" aria-hidden="true">
                  <path d="M2 9l5 5L18 2" fill="none" stroke="hsl(var(--teal))" strokeWidth="3" />
                </svg>
              </li>
            ))}
          </ul>
        )}
      </div>
      <figcaption className="mt-2.5 text-[13px] text-ink-muted">An example, with made-up figures.</figcaption>
    </figure>
  );
}
