"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Menu, Phone, X } from "lucide-react";
import Flag from "@/components/Flag";
import MegaMenu from "@/components/MegaMenu";
import { RegionDropdown, RegionTabs, useRegion } from "@/components/RegionSwitcher";
import Logo from "@/components/brand/Logo";
import { Button } from "@/components/ui/Button";
import { EASE } from "@/lib/motion";
import {
  getRegion,
  localizePath,
  regions,
  stripRegionFromPath,
  type RegionCode,
} from "@/lib/regions";
import { features, navItems, phoneForRegion, site, type NavItem } from "@/lib/site";
import { cn } from "@/lib/utils";

/**
 * Sticky header with full-width menus and a mobile drawer.
 *
 * The menus open on hover for a mouse, and on a tap or the keyboard for
 * everyone else. One white sheet sits behind all of them (see MegaMenu), so
 * moving along the menu bar changes what is on it instead of closing one box
 * and opening the next.
 *
 * Reads active region from `RegionProvider` so the switcher routes cleanly
 * between `/us/...` and `/ca/...` and every navigation link stays inside the
 * chosen country's URL prefix.
 */
export default function Header({ newYear }: { newYear: number | null }) {
  const pathname = usePathname();
  const basePath = stripRegionFromPath(pathname);
  const [scrolled, setScrolled] = useState(false);
  /* `switched`: opened from another menu, so the sheet glides to its new height. */
  const [menu, setMenu] = useState<{ name: string | null; switched: boolean }>({
    name: null,
    switched: false,
  });
  const [sheetHeight, setSheetHeight] = useState(0);
  const [drawer, setDrawer] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const menuTimer = useRef<ReturnType<typeof setTimeout>>();
  const usedMouse = useRef(false);
  const { region, routeRegion, setRegion, discovered, markDiscovered, detected } = useRegion();
  const switcher = features.regionSwitcher;
  const activePhone = phoneForRegion(routeRegion ?? region);

  /* Keep links inside `/us/...` or `/ca/...` whenever a country route is active. */
  const hrefFor = (href: string) => localizePath(href, routeRegion);

  /* With the switch off, the services menu stays on the U.S. list. */
  const linksFor = (item: NavItem) =>
    item.regional && switcher ? getRegion(region).services : item.dropdown;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* Route change closes everything — otherwise the drawer survives navigation. */
  useEffect(() => {
    setDrawer(false);
    showMenu(null);
  }, [pathname]);

  /* The drawer is a full-screen overlay; the page behind it must not scroll. */
  useEffect(() => {
    document.body.style.overflow = drawer ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawer]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      /* Keyboard users go back to the button, not to the top of the page. */
      const button = headerRef.current?.querySelector<HTMLElement>('nav [aria-expanded="true"]');
      if (button?.parentElement?.contains(document.activeElement)) button.focus();
      showMenu(null);
      setDrawer(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  /* A tap anywhere else closes the menu on a tablet, where nothing hovers. */
  useEffect(() => {
    if (!menu.name) return;
    const onDown = (e: PointerEvent) => {
      if (!headerRef.current?.contains(e.target as Node)) showMenu(null);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [menu.name]);

  useEffect(() => () => clearTimeout(menuTimer.current), []);

  function showMenu(name: string | null) {
    clearTimeout(menuTimer.current);
    setMenu((now) =>
      now.name === name ? now : { name, switched: name !== null && now.name !== null }
    );
  }
  /* A short wait, so a mouse passing over the menu bar doesn't set it off. */
  const showMenuSoon = (name: string | null, wait: number) => {
    clearTimeout(menuTimer.current);
    menuTimer.current = setTimeout(() => showMenu(name), wait);
  };

  const isActive = (item: NavItem) =>
    basePath === item.href ||
    basePath.startsWith(`${item.href}/`) ||
    !!item.dropdown?.some((sub) => sub.href === basePath);

  return (
    <>
      <header
        ref={headerRef}
        className={cn(
          "sticky top-0 z-50 w-full border-b transition-all duration-300",
          scrolled
            ? "border-border bg-white shadow-soft"
            : "border-border/60 bg-white"
        )}
      >
        <div className="container flex h-20 items-center justify-between gap-6 md:h-24">
          <Link href={hrefFor("/")} className="shrink-0" aria-label={`${site.name} home`}>
            <Logo size="md" spark={!!newYear} landing priority />
          </Link>

          <nav className="hidden h-full items-center lg:flex xl:gap-0.5" aria-label="Primary">
            {navItems.map((item) => {
              const active = isActive(item);
              const open = menu.name === item.name;
              const links = linksFor(item);

              if (!links || !item.panel) {
                return (
                  <Link
                    key={item.name}
                    href={hrefFor(item.href)}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative whitespace-nowrap rounded-md px-2.5 py-2 text-[13.5px] font-semibold transition-colors xl:px-3 xl:text-[14px]",
                      active ? "text-brand" : "text-navy-deep hover:text-brand"
                    )}
                  >
                    {item.name}
                    {active && !menu.name && (
                      <span className="absolute inset-x-2.5 -bottom-0.5 h-0.5 bg-teal xl:inset-x-3" />
                    )}
                  </Link>
                );
              }

              const panelId = `menu-${item.name.toLowerCase()}`;
              return (
                /* As tall as the header, so there's no gap to cross on the way
                   down to the menu. */
                <div
                  key={item.name}
                  className="flex h-full items-center"
                  onPointerEnter={(e) => {
                    if (e.pointerType !== "mouse") return;
                    /* On the way down to an open menu, the pointer often cuts
                       across the next button. Give it time to get there. */
                    showMenuSoon(item.name, menu.name && e.movementY > 1 ? 260 : 80);
                  }}
                  onPointerLeave={(e) => {
                    if (e.pointerType === "mouse") showMenuSoon(null, 180);
                  }}
                  onBlur={(e) => {
                    if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) showMenu(null);
                  }}
                >
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={open ? panelId : undefined}
                    onPointerDown={(e) => {
                      usedMouse.current = e.pointerType === "mouse";
                    }}
                    onClick={(e) => {
                      /* Hovering has already opened it, so a mouse click must not close it. */
                      const keepOpen = e.detail > 0 && usedMouse.current;
                      showMenu(open && !keepOpen ? null : item.name);
                    }}
                    className={cn(
                      "group relative flex items-center gap-1 whitespace-nowrap rounded-md px-2.5 py-2 text-[13.5px] font-semibold transition-colors xl:px-3 xl:text-[14px]",
                      active || open ? "text-brand" : "text-navy-deep hover:text-brand"
                    )}
                  >
                    {item.name}
                    <ChevronDown
                      className={cn("h-3.5 w-3.5 transition-transform duration-300", open && "rotate-180")}
                      aria-hidden="true"
                    />
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute inset-x-2.5 -bottom-0.5 h-0.5 origin-left bg-teal transition-transform duration-300 ease-out xl:inset-x-3",
                        open || (active && !menu.name) ? "scale-x-100" : "scale-x-0"
                      )}
                    />
                  </button>

                  <AnimatePresence>
                    {open && (
                      <MegaMenu
                        id={panelId}
                        panel={item.panel}
                        title={item.regional && switcher ? getRegion(region).tagline : item.panel.title}
                        links={[...links, ...(item.extra ?? [])]}
                        hrefFor={hrefFor}
                        onHeight={setSheetHeight}
                        onNavigate={() => showMenu(null)}
                      >
                        {item.regional && switcher && (
                          <OtherCountry region={region} onChange={setRegion} />
                        )}
                      </MegaMenu>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <a
              href={activePhone.phoneHref}
              className="hidden items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-[14px] font-semibold text-navy-deep transition-colors hover:text-brand 2xl:flex"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              {activePhone.phone}
            </a>

            {/* Country switch. Full-size from lg; beside the menu button below
                that, compact, so a phone visitor can still see it without
                opening the drawer. Narrow phones have no room for the small
                flags: they pushed the menu button off the screen. Below 350px
                the switch is only in the drawer. */}
            {switcher === "tabs" && (
              <RegionTabs
                region={region}
                onChange={setRegion}
                className="mr-1 inline-flex [@media(max-width:349px)]:hidden [@media(max-width:429px)]:[&_button>svg]:hidden [@media(max-width:379px)]:[&_button]:px-2"
              />
            )}
            {switcher === "dropdown" && (
              <>
                <RegionDropdown
                  region={region}
                  onChange={setRegion}
                  discovered={discovered}
                  onDiscovered={markDiscovered}
                  detected={detected}
                  className="mr-1 hidden lg:block"
                />
                <RegionDropdown
                  region={region}
                  onChange={setRegion}
                  discovered={discovered}
                  onDiscovered={markDiscovered}
                  detected={detected}
                  compact
                  className="lg:hidden"
                />
              </>
            )}

            <Button
              href={hrefFor("/contact")}
              size="md"
              variant="outline"
              className="hidden rounded-full border-teal/80 px-5 text-teal-deep hover:border-teal hover:bg-teal hover:text-white sm:inline-flex"
            >
              Talk to us
            </Button>
            <button
              type="button"
              onClick={() => setDrawer(true)}
              className="rounded-md p-2 text-navy-deep lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-6 w-6" />
            </button>
          </div>
        </div>

        <AnimatePresence>
          {menu.name && (
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              style={{ height: sheetHeight }}
              className={cn(
                "absolute inset-x-0 top-full hidden border-y border-border bg-white shadow-[0_28px_48px_-36px_rgba(15,27,42,0.45)] lg:block",
                menu.switched && "transition-[height] duration-300 ease-out motion-reduce:transition-none"
              )}
            />
          )}
        </AnimatePresence>
      </header>

      <MobileDrawer
        open={drawer}
        onClose={() => setDrawer(false)}
        basePath={basePath}
        hrefFor={hrefFor}
        region={region}
        onRegionChange={setRegion}
        linksFor={linksFor}
        phone={activePhone}
        newYear={newYear}
      />
    </>
  );
}

/** In the services menu: the way to the other country's list. */
function OtherCountry({
  region,
  onChange,
}: {
  region: RegionCode;
  onChange: (code: RegionCode) => void;
}) {
  return regions
    .filter((other) => other.code !== region)
    .map((other) => (
      <button
        key={other.code}
        type="button"
        onClick={() => onChange(other.code)}
        className="mt-6 flex items-center gap-2 text-[14px] text-ink-muted underline-offset-4 hover:text-navy-deep hover:underline"
      >
        <Flag code={other.iso} />
        {other.tagline}
      </button>
    ));
}

function MobileDrawer({
  open,
  onClose,
  basePath,
  hrefFor,
  region,
  onRegionChange,
  linksFor,
  phone,
  newYear,
}: {
  open: boolean;
  onClose: () => void;
  basePath: string;
  hrefFor: (href: string) => string;
  region: RegionCode;
  onRegionChange: (code: RegionCode) => void;
  linksFor: (item: NavItem) => NavItem["dropdown"];
  phone: { phone: string; phoneHref: string };
  newYear: number | null;
}) {
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 z-[60] bg-navy-deep/60 lg:hidden"
            aria-hidden="true"
          />
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.32, ease: EASE }}
            className="fixed inset-y-0 right-0 z-[70] flex w-[min(22rem,88vw)] flex-col bg-white lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
          >
            <div className="flex h-20 shrink-0 items-center justify-between border-b border-border px-5">
              <Logo size="sm" spark={!!newYear} />
              <button type="button" onClick={onClose} className="rounded-md p-2 text-navy-deep" aria-label="Close menu">
                <X className="h-5 w-5" />
              </button>
            </div>

            {features.regionSwitcher && (
              <div className="flex shrink-0 items-center justify-between gap-3 border-b border-border px-5 py-3.5">
                <span className="text-[14.5px] text-ink-muted">Country</span>
                <RegionTabs region={region} onChange={onRegionChange} />
              </div>
            )}

            <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Mobile">
              {navItems.map((item) => {
                const active =
                  basePath === item.href || (item.href !== "/" && basePath.startsWith(item.href));
                const links = linksFor(item);
                if (!links) {
                  return (
                    <Link
                      key={item.name}
                      href={hrefFor(item.href)}
                      className={cn(
                        "block rounded-lg px-3.5 py-3 text-[15px] font-semibold transition-colors",
                        active ? "bg-brand/5 text-brand" : "text-navy-deep hover:bg-slate-50"
                      )}
                    >
                      {item.name}
                    </Link>
                  );
                }

                const isOpen = expanded === item.name;
                return (
                  <div key={item.name}>
                    <button
                      type="button"
                      onClick={() => setExpanded(isOpen ? null : item.name)}
                      aria-expanded={isOpen}
                      className={cn(
                        "flex w-full items-center justify-between rounded-lg px-3.5 py-3 text-[15px] font-semibold transition-colors",
                        active ? "text-brand" : "text-navy-deep hover:bg-slate-50"
                      )}
                    >
                      {item.name}
                      <ChevronDown
                        className={cn("h-4 w-4 transition-transform duration-200", isOpen && "rotate-180")}
                        aria-hidden="true"
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.24, ease: EASE }}
                          className="overflow-hidden"
                        >
                          <div className="space-y-0.5 pb-2 pl-3.5">
                            {item.panel?.all.href === item.href && (
                              <Link
                                href={hrefFor(item.href)}
                                className="block rounded-md px-3 py-2 text-[14.5px] text-navy-deep transition-colors hover:bg-slate-50"
                              >
                                {item.panel.all.label}
                              </Link>
                            )}
                            {links.map((sub) => (
                              <Link
                                key={sub.href}
                                href={hrefFor(sub.href)}
                                className="block rounded-md px-3 py-2 text-[14.5px] text-ink-muted transition-colors hover:bg-slate-50 hover:text-navy-deep"
                              >
                                {sub.name}
                              </Link>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </nav>

            <div className="shrink-0 space-y-3 border-t border-border p-5">
              <Button href={hrefFor("/contact")} size="lg" className="w-full">
                Talk to us
              </Button>
              <a
                href={phone.phoneHref}
                className="flex items-center justify-center gap-2 text-[14px] font-semibold text-navy-deep"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                {phone.phone}
              </a>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
