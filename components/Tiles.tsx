import { cn } from "@/lib/utils";

/** The squares in the corner of the contact band, for other dark bands. */
export default function Tiles({ className }: { className?: string }) {
  return (
    <span
      className={cn("pointer-events-none absolute grid h-[132px] w-[132px] grid-cols-3 grid-rows-3", className)}
      aria-hidden="true"
    >
      <i className="col-start-3 row-start-1 bg-[#0A2B52]" />
      <i className="col-start-2 row-start-1 bg-[#63DFE9]/15" />
      <i className="col-start-2 row-start-2 border border-[#63DFE9]/30" />
      <i className="col-start-1 row-start-2 bg-[#0A2B52]" />
      <i className="col-start-1 row-start-3 border border-white/15" />
    </span>
  );
}
