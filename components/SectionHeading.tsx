import { cn } from "@/lib/utils";

/**
 * The heading above a section: a light lead-in, the point of it in bold, and an
 * optional line of explanation. Always on the left, like the homepage headline.
 */
export default function SectionHeading({
  title,
  strong,
  lead,
  onDark = false,
  className,
}: {
  title: string;
  strong?: string;
  lead?: React.ReactNode;
  onDark?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("max-w-3xl", className)}>
      <h2
        className={cn(
          "text-[1.9rem] font-light leading-[1.12] tracking-[-0.025em] sm:text-4xl lg:text-[2.75rem]",
          onDark && "text-white"
        )}
      >
        {title}
        {strong && (
          <>
            {" "}
            <strong className="font-bold">{strong}</strong>
          </>
        )}
      </h2>
      {lead && (
        <p
          className={cn(
            "mt-5 max-w-2xl text-[16.5px] leading-[1.65]",
            onDark ? "text-white/75" : "text-ink-muted"
          )}
        >
          {lead}
        </p>
      )}
    </div>
  );
}
