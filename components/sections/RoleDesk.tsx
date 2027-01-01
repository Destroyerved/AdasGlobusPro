"use client";

import { AnimatePresence, motion, MotionConfig, useInView, type Variants } from "framer-motion";
import { Plus } from "lucide-react";
import { memo, useEffect, useId, useRef, useState } from "react";
import { EASE } from "@/lib/motion";
import type { RoleSheet } from "@/lib/role-sheets";
import { cn } from "@/lib/utils";

export type DeskRole = {
  name: string;
  body: string;
  tasks: string;
  /** Links that belong to the role, always in view. */
  links?: React.ReactNode;
  sheet: RoleSheet;
};

/*
  A sheet is laid over the last one: it comes up from below when you go down the
  list, and from above when you go up. It is solid almost at once, and the old
  one goes only when it's covered, so the two are never read through each other.
*/
const PAPER: Variants = {
  wait: (down: number) => ({ opacity: 0, y: 64 * down, rotate: -2 * down, zIndex: 1 }),
  show: {
    opacity: 1,
    y: 0,
    rotate: 0,
    zIndex: 1,
    transition: {
      type: "spring",
      stiffness: 300,
      damping: 30,
      opacity: { duration: 0.1 },
      staggerChildren: 0.045,
      delayChildren: 0.06,
    },
  },
  leave: { opacity: 0, zIndex: 0, transition: { duration: 0.12, delay: 0.2 } },
};
const LINE: Variants = {
  wait: { opacity: 0, x: 10 },
  show: { opacity: 1, x: 0, transition: { duration: 0.3, ease: EASE } },
};
const TICK: Variants = {
  wait: { pathLength: 0, opacity: 0 },
  show: { pathLength: 1, opacity: 1, transition: { duration: 0.32, ease: "easeOut", delay: 0.12 } },
};
const BAR: Variants = {
  wait: { scaleX: 0 },
  show: { scaleX: 1, transition: { duration: 0.6, ease: EASE, delay: 0.1 } },
};

/* How wide a column of figures is, when there are one, two or three. */
const WIDTHS = ["", "w-[4.2rem]", "w-[3.7rem]"];

function Tick({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={cn("h-4 w-4 shrink-0 text-teal", className)} fill="none">
      <motion.path
        variants={TICK}
        d="M3 8.6 6.4 12 13 4.6"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** One piece of work. A picture of it: the words beside it say the same, so it is hidden from screen readers. */
const Sheet = memo(function Sheet({ sheet }: { sheet: RoleSheet }) {
  const width = WIDTHS[(sheet.heads?.length ?? 1) - 1];
  return (
    <>
      <p className="flex items-baseline justify-between gap-4 border-b border-border pb-3.5">
        <b className="font-display text-[1.1rem] font-bold tracking-tight text-navy-deep">{sheet.title}</b>
        <span className="whitespace-nowrap text-[14px] text-ink-muted">Sample, {sheet.of}</span>
      </p>
      {sheet.heads && (
        <p className="flex justify-end gap-2 pt-3 text-right text-[13px] text-ink-muted">
          {sheet.heads.map((head) => (
            <span key={head} className={width}>
              {head}
            </span>
          ))}
        </p>
      )}
      <div className={sheet.heads ? "pt-1" : "pt-2.5"}>
        {sheet.lines.map((line) => (
          <motion.div
            key={line.label}
            variants={LINE}
            className={cn(
              "relative flex items-center gap-2 py-[0.45rem] text-[14.5px] leading-[1.45] text-navy-deep",
              line.total && "border-t border-navy-deep/30 font-semibold"
            )}
          >
            {!line.cells && <Tick className="mr-1" />}
            <span className="min-w-0 flex-1">{line.label}</span>
            {line.cells?.map((cell, i) => (
              <span key={i} className={cn("shrink-0 whitespace-nowrap text-right tabular-nums", width)}>
                {cell}
              </span>
            ))}
            {line.bar !== undefined && (
              <span className="absolute inset-x-0 bottom-0 h-[3px]" style={{ width: `${Math.max(line.bar, 0.03) * 100}%` }}>
                <motion.i variants={BAR} className="block h-full origin-left bg-accent" />
              </span>
            )}
          </motion.div>
        ))}
      </div>
      <motion.p
        variants={LINE}
        className="mt-auto flex items-center gap-2.5 border-t border-border pt-3.5 text-[14.5px] font-semibold text-teal-deep"
      >
        <Tick />
        {sheet.check}
      </motion.p>
    </>
  );
});

/**
 * The list of roles on the homepage, and the work each one hands over.
 *
 * On a wide screen the sheet stays beside the list and changes with the role
 * under the pointer. On a phone it opens under the role you tap, and the others
 * stay as they are, so nothing above your finger moves.
 *
 * Every word about a role is in the page from the start, for search engines and
 * without scripts. What moves is the sheet, which is only a picture.
 */
export default function RoleDesk({ roles }: { roles: DeskRole[] }) {
  const id = useId();
  /** The role on the desk, and which way down the list we went to get there. */
  const [{ at, down }, setDesk] = useState({ at: 0, down: 1 });
  /** The roles open on a phone, and those opened at least once, which have their sheet in the page. */
  const [open, setOpen] = useState<number[]>([0]);
  const [met, setMet] = useState<number[]>([0]);
  const toggle = (i: number) => {
    setOpen((now) => (now.includes(i) ? now.filter((x) => x !== i) : [...now, i]));
    setMet((now) => (now.includes(i) ? now : [...now, i]));
  };
  /** Whether the sheet stands beside the list: Tailwind's `md`, as in the classes below. */
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(min-width: 768px)");
    const look = () => setWide(query.matches);
    look();
    query.addEventListener("change", look);
    return () => query.removeEventListener("change", look);
  }, []);

  /* The first sheet is in the page as it is. If it's still out of sight when the
     page starts, it waits, and is dealt when you reach it. */
  const desk = useRef<HTMLDivElement>(null);
  const seen = useInView(desk, { once: true, amount: 0.25 });
  const [waiting, setWaiting] = useState(false);
  useEffect(() => {
    if (desk.current && desk.current.getBoundingClientRect().top > window.innerHeight) setWaiting(true);
  }, []);
  const shown = seen || !waiting;

  const pick = (to: number) => setDesk((now) => (now.at === to ? now : { at: to, down: to > now.at ? 1 : -1 }));

  /* A pointer on its way somewhere else doesn't turn every sheet it crosses. */
  const rest = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => () => clearTimeout(rest.current), []);

  return (
    <MotionConfig reducedMotion="user">
      <noscript>
        <style>{".role-panel{height:auto!important;opacity:1!important;visibility:visible!important}"}</style>
      </noscript>

      <div ref={desk} className="border-y border-border md:grid md:grid-cols-[1fr_22.5rem] lg:grid-cols-[1fr_26rem]">
        <ul className="divide-y divide-border md:border-r md:border-border" onPointerLeave={() => clearTimeout(rest.current)}>
          {roles.map((role, i) => {
            const isOpen = open.includes(i);
            return (
              <li
                key={role.name}
                onPointerEnter={(e) => {
                  if (e.pointerType !== "mouse") return;
                  clearTimeout(rest.current);
                  rest.current = setTimeout(() => pick(i), 90);
                }}
                className="relative py-5 md:py-6 md:pr-8 lg:pr-12 xl:grid xl:grid-cols-[15.5rem_1fr] xl:gap-x-8"
              >
                {wide && at === i && (
                  <motion.span
                    layoutId={`${id}-mark`}
                    transition={{ type: "spring", stiffness: 420, damping: 38 }}
                    className="absolute -right-px inset-y-0 hidden w-[3px] bg-teal md:block"
                    aria-hidden="true"
                  />
                )}
                <h3 className="font-display text-[1.2rem] font-bold leading-snug tracking-tight">
                  <button
                    type="button"
                    aria-expanded={wide ? at === i : isOpen}
                    aria-controls={`${id}-${i}`}
                    onClick={() => (wide ? pick(i) : toggle(i))}
                    onFocus={(e) => wide && e.currentTarget.matches(":focus-visible") && pick(i)}
                    className={cn(
                      "flex w-full items-start justify-between gap-5 text-left transition-colors duration-200 after:absolute after:inset-0",
                      at === i ? "text-navy-deep md:text-teal-deep" : "text-navy-deep"
                    )}
                  >
                    {role.name}
                    <Plus
                      className={cn(
                        "mt-0.5 h-5 w-5 shrink-0 text-teal transition-transform duration-300 md:hidden",
                        isOpen && "rotate-45"
                      )}
                      aria-hidden="true"
                    />
                  </button>
                </h3>
                <div className="mt-1.5 xl:mt-0">
                  <p className="pr-8 text-[16px] leading-[1.6] text-ink-muted md:pr-0">{role.body}</p>
                  {role.links && <div className="relative z-10 mt-1 flex w-fit flex-wrap gap-x-6">{role.links}</div>}
                </div>

                <motion.div
                  id={`${id}-${i}`}
                  initial={false}
                  animate={isOpen ? "open" : "closed"}
                  variants={{
                    open: { height: "auto", opacity: 1, visibility: "visible" },
                    closed: { height: 0, opacity: 0, transitionEnd: { visibility: "hidden" } },
                  }}
                  transition={{ duration: 0.36, ease: EASE }}
                  className="role-panel -mx-5 overflow-hidden px-5 md:sr-only md:!visible"
                >
                  <p className="pt-2 text-[15px] leading-[1.55] text-navy-deep">{role.tasks}</p>
                  {met.includes(i) && (
                    <motion.div
                      initial={i > 0 && "wait"}
                      animate={isOpen && (i > 0 || shown) ? "show" : "wait"}
                      custom={1}
                      variants={PAPER}
                      className="mb-3 mt-5 flex min-h-[19rem] flex-col rounded-[6px] border border-border bg-white px-5 py-4 shadow-soft md:hidden"
                      aria-hidden="true"
                      data-nosnippet
                    >
                      <Sheet sheet={role.sheet} />
                    </motion.div>
                  )}
                </motion.div>
              </li>
            );
          })}
        </ul>

        <div className="hidden pl-8 md:block lg:pl-12" aria-hidden="true" data-nosnippet>
          <div className="sticky top-32 py-8">
            <div className="relative h-[23.5rem]">
              {/* The rest of the pile. */}
              <i className="absolute inset-0 rotate-[2.2deg] rounded-[6px] border border-border bg-white" />
              <i className="absolute inset-0 -rotate-[1.3deg] rounded-[6px] border border-border bg-white" />
              <AnimatePresence initial={false} custom={down}>
                <motion.div
                  key={at}
                  custom={down}
                  variants={PAPER}
                  initial="wait"
                  animate={shown ? "show" : "wait"}
                  exit="leave"
                  className="absolute inset-0 flex flex-col rounded-[6px] border border-border bg-white px-5 py-5 shadow-card lg:px-6"
                >
                  <Sheet sheet={roles[at].sheet} />
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="mt-7 grid text-[15px] leading-[1.55] text-navy-deep">
              {roles.map((role, i) => (
                <p
                  key={role.name}
                  className={cn(
                    "col-start-1 row-start-1 transition-opacity duration-300",
                    i === at ? "opacity-100" : "invisible opacity-0"
                  )}
                >
                  {role.tasks}
                </p>
              ))}
            </div>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}
