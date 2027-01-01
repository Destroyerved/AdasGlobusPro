import Image from "next/image";
import { ArrowRight } from "lucide-react";
import ArrowLink from "@/components/ArrowLink";
import { BEFORE_TAX } from "@/components/sections/AccountingRoles";
import RoleDesk, { type DeskRole } from "@/components/sections/RoleDesk";
import SectionHeading from "@/components/SectionHeading";
import { Button } from "@/components/ui/Button";
import { getAccountingRoles, getTaxDesk, rolesIntro } from "@/lib/content";
import { homePhotos } from "@/lib/photos";
import { localizePath, type RegionCode } from "@/lib/regions";
import { getRoleSheets } from "@/lib/role-sheets";

/** The roles with their sheets, in the same order as the plain list. */
function deskRoles(region?: RegionCode | null): DeskRole[] {
  const sheets = getRoleSheets(region);
  const tax = getTaxDesk(region);
  const several = tax.countries.length > 1;
  const list: DeskRole[] = getAccountingRoles(region).map((role) => ({ ...role, sheet: sheets[role.name] }));
  list.splice(BEFORE_TAX, 0, {
    name: tax.name,
    body: tax.body,
    tasks: tax.countries.map((c) => (several ? `${c.title}: ${c.forms}` : c.forms)).join(". "),
    links: tax.countries.map((c) => (
      <ArrowLink key={c.code} href={localizePath("/services/spectrum-of-taxes", c.region)} className="text-[15px]">
        {c.title}
      </ArrowLink>
    )),
    sheet: sheets[tax.name],
  });
  return list;
}

/**
 * The roles on the homepage, with a sample of each one's work beside the list.
 * The roles page has the plain list instead (`AccountingRoles`), so it doesn't
 * load the script for this one.
 */
export default function HomeRoles({ region }: { region?: RegionCode | null }) {
  return (
    <section id="roles" className="section scroll-mt-24 bg-white">
      <div className="container">
        {/* The photo has no frame: the two of them stand on the line above the list. */}
        <div className="grid gap-x-10 gap-y-6 lg:grid-cols-2 lg:items-end">
          <SectionHeading title={rolesIntro.title} strong={rolesIntro.strong} lead={rolesIntro.lead} className="lg:pb-14" />
          <div className="photo-stand relative mx-auto aspect-[11/10] w-full max-w-[26rem] lg:-mt-10 lg:mr-0">
            <Image
              src={homePhotos.roles.src}
              alt={homePhotos.roles.alt}
              fill
              sizes="(min-width: 460px) 416px, 92vw"
              className="object-cover"
            />
          </div>
        </div>

        <RoleDesk roles={deskRoles(region)} />

        <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-5">
          <Button href={localizePath("/contact", region)} variant="teal" size="lg">
            Tell us which role you need
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
          <ArrowLink href={localizePath("/accounting-roles#engagement-models", region)}>
            Part-time, full-time, seasonal or a team
          </ArrowLink>
        </div>
      </div>
    </section>
  );
}
