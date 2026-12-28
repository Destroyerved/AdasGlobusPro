import Link from "next/link";
import { Button } from "@/components/ui/Button";
import Logo from "@/components/brand/Logo";
import Tiles from "@/components/Tiles";
import { navItems } from "@/lib/site";

/**
 * Root 404.
 *
 * Standalone rather than inside the marketing layout: a notFound() thrown from
 * an admin route would otherwise render the public header, footer and WhatsApp
 * button around it, which is a confusing place to land from behind a login.
 */
export default function NotFound() {
  return (
    <div className="relative flex min-h-screen items-center overflow-hidden bg-navy-deep py-20 text-white">
      <Tiles className="right-0 top-0 hidden sm:grid" />
      <div className="container relative">
        <Link href="/" className="flex w-fit" aria-label="Home">
          <Logo size="lg" tone="dark" />
        </Link>

        <h1 className="mt-14 text-[2.15rem] font-light leading-[1.1] tracking-[-0.03em] text-white sm:text-5xl">
          We can&apos;t find <strong className="font-bold">that page</strong>
        </h1>
        <p className="mt-5 max-w-lg text-[17px] leading-[1.65] text-white/75">
          The link may be old, or the address may have a typo in it.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Button href="/" size="lg" variant="teal">
            Go to the homepage
          </Button>
          <Button href="/contact" size="lg" variant="onDark">
            Talk to us
          </Button>
        </div>

        <nav className="mt-12" aria-label="Site sections">
          <ul className="flex flex-wrap gap-x-7 gap-y-3 text-[16px]">
            {navItems.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="text-white/80 underline-offset-4 hover:text-white hover:underline">
                  {item.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
}
