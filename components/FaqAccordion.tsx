"use client";

import { useId, useState } from "react";
import { motion } from "framer-motion";
import { Plus } from "lucide-react";
import { EASE } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * FAQ accordion.
 *
 * Single-open by default: with nineteen questions on /faqs, allowing everything
 * open at once produces a page the reader has to scroll past rather than read.
 * Pass `multiple` where the set is short enough to compare side by side.
 *
 * Answers stay in the DOM when collapsed (height animated to 0, not unmounted)
 * so browser find-in-page and crawlers still reach them.
 */
export default function FaqAccordion({
  items,
  multiple = false,
  defaultOpen,
  className,
}: {
  items: { q: string; a: string }[];
  multiple?: boolean;
  defaultOpen?: number;
  className?: string;
}) {
  const baseId = useId();
  const [open, setOpen] = useState<number[]>(defaultOpen === undefined ? [] : [defaultOpen]);

  const toggle = (i: number) => {
    setOpen((current) => {
      const isOpen = current.includes(i);
      if (multiple) return isOpen ? current.filter((x) => x !== i) : [...current, i];
      return isOpen ? [] : [i];
    });
  };

  return (
    <div className={cn("divide-y divide-border self-start border-y border-border", className)}>
      {items.map((item, i) => {
        const isOpen = open.includes(i);
        return (
          <div key={item.q}>
            <h3>
              <button
                type="button"
                onClick={() => toggle(i)}
                aria-expanded={isOpen}
                aria-controls={`${baseId}-panel-${i}`}
                id={`${baseId}-trigger-${i}`}
                className="flex w-full items-start justify-between gap-5 py-5 text-left underline-offset-4 hover:underline"
              >
                <span className="text-[17px] font-semibold leading-snug text-navy-deep">{item.q}</span>
                <Plus
                  className={cn(
                    "mt-0.5 h-5 w-5 shrink-0 text-teal transition-transform duration-300",
                    isOpen && "rotate-45"
                  )}
                  aria-hidden="true"
                />
              </button>
            </h3>

            <motion.div
              initial={false}
              animate={isOpen ? "open" : "closed"}
              variants={{
                open: { height: "auto", opacity: 1, visibility: "visible" },
                closed: { height: 0, opacity: 0, transitionEnd: { visibility: "hidden" } },
              }}
              transition={{ duration: 0.28, ease: EASE }}
              className="overflow-hidden"
            >
              <div
                id={`${baseId}-panel-${i}`}
                role="region"
                aria-labelledby={`${baseId}-trigger-${i}`}
                className="max-w-[42em] pb-6 pr-8 text-[16px] leading-[1.7] text-ink-muted"
              >
                {item.a}
              </div>
            </motion.div>
          </div>
        );
      })}
    </div>
  );
}
