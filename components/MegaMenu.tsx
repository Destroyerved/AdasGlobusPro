"use client";

import Link from "next/link";
import { useLayoutEffect, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  BedDouble,
  BookOpen,
  Building2,
  ClipboardCheck,
  CodeXml,
  Factory,
  Layers,
  ReceiptText,
  ShieldCheck,
  ShoppingCart,
  UserCheck,
  Users,
  Utensils,
  type LucideIcon,
} from "lucide-react";
import ArrowLink from "@/components/ArrowLink";
import { EASE } from "@/lib/motion";
import type { RegionLink } from "@/lib/regions";
import type { NavPanel } from "@/lib/site";

const ICONS: Record<string, LucideIcon> = {
  "/services/elite-accounting-solutions": BookOpen,
  "/services/spectrum-of-taxes": ReceiptText,
  "/services/audit-excellence": ClipboardCheck,
  "/services/dedicated-offshore-professionals": UserCheck,
  "/services/dynamic-solutions-suite": Layers,
  "/accounting-roles": Users,
  "/industries/manufacturing": Factory,
  "/industries/it-software-tech-services": CodeXml,
  "/industries/hospitality": BedDouble,
  "/industries/qsr-restaurants-food-chains": Utensils,
  "/industries/e-commerce": ShoppingCart,
  "/about": Building2,
  "/team": Users,
  "/technology-and-security": ShieldCheck,
};

/**
 * What one full-width menu shows: a short introduction, then the pages.
 *
 * It has no background of its own. The header draws one white sheet behind
 * whichever menu is open and changes its height to match `onHeight`, so going
 * from Services to Industries swaps the contents and the sheet stays put.
 */
export default function MegaMenu({
  id,
  panel,
  title,
  links,
  hrefFor,
  onHeight,
  onNavigate,
  children,
}: {
  id: string;
  panel: NavPanel;
  title: string;
  links: RegionLink[];
  hrefFor: (href: string) => string;
  onHeight: (height: number) => void;
  onNavigate: () => void;
  children?: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const report = () => onHeight(el.offsetHeight);
    report();
    const watch = new ResizeObserver(report);
    watch.observe(el);
    return () => watch.disconnect();
  }, [onHeight]);

  return (
    <motion.div
      ref={ref}
      id={id}
      initial={{ opacity: 0, y: still ? 0 : -6 }}
      animate={{ opacity: 1, y: 0, transition: { duration: 0.28, ease: EASE } }}
      exit={{ opacity: 0, transition: { duration: 0.12 } }}
      className="absolute inset-x-0 top-full z-[1] cursor-default"
    >
      <div className="container grid grid-cols-[14rem_minmax(0,1fr)] gap-8 pb-10 pt-9 xl:grid-cols-[18.5rem_minmax(0,1fr)] xl:gap-14">
        <div>
          <p className="text-balance font-display text-[1.625rem] font-light leading-[1.15] tracking-[-0.02em] text-navy-deep">
            {title}
          </p>
          <p className="mt-2.5 text-[15px] leading-[1.6] text-ink-muted">{panel.text}</p>
          <div className="mt-5" onClick={onNavigate}>
            <ArrowLink href={hrefFor(panel.all.href)}>{panel.all.label}</ArrowLink>
          </div>
          {children}
        </div>

        <ul className="grid grid-cols-2 content-start gap-x-4 gap-y-1 xl:gap-x-6">
          {links.map((link) => {
            const Icon = ICONS[link.href];
            return (
              <li key={link.href}>
                <Link
                  href={hrefFor(link.href)}
                  onClick={onNavigate}
                  className="group flex gap-3.5 rounded-lg p-3.5 transition-colors hover:bg-[#F3F6F7]"
                >
                  {Icon && (
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#E5F1F2] text-teal-deep transition-colors duration-200 group-hover:bg-teal group-hover:text-white">
                      <Icon className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
                    </span>
                  )}
                  <span>
                    <span className="block text-[15.5px] font-semibold text-navy-deep">{link.name}</span>
                    {link.blurb && (
                      <span className="mt-0.5 block text-balance text-[14px] leading-[1.45] text-ink-muted">
                        {link.blurb}
                      </span>
                    )}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </motion.div>
  );
}
