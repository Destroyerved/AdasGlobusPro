import { ArrowRight } from "lucide-react";
import ArrowLink from "@/components/ArrowLink";
import Flag from "@/components/Flag";
import SectionHeading from "@/components/SectionHeading";
import { Button } from "@/components/ui/Button";
import { getAccountingRoles, getTaxDesk, rolesIntro } from "@/lib/content";
import { localizePath, type RegionCode } from "@/lib/regions";

/* Tax sits after the senior accountants, where the client's mockup had it. */
const BEFORE_TAX = 3;

const ROW = "grid gap-x-10 gap-y-2 py-6 lg:grid-cols-[17rem_1fr_19rem] lg:py-7";
const NAME = "font-display text-[1.2rem] font-bold leading-snug tracking-tight text-navy-deep";
const BODY = "text-[16px] leading-[1.6] text-ink-muted";
const TASKS = "text-[15px] leading-[1.55] text-navy-deep";

/** On the homepage the list has its own heading; the roles page has one already. */
export default function AccountingRoles({
  standalone = true,
  region,
}: {
  standalone?: boolean;
  region?: RegionCode | null;
}) {
  const roles = getAccountingRoles(region);
  const tax = getTaxDesk(region);

  const row = (role: (typeof roles)[number]) => (
    <li key={role.name} className={ROW}>
      <h3 className={NAME}>{role.name}</h3>
      <p className={BODY}>{role.body}</p>
      <p className={TASKS}>{role.tasks}</p>
    </li>
  );

  return (
    <section id="roles" className="section scroll-mt-24 bg-white">
      <div className="container">
        {standalone && (
          <SectionHeading
            title={rolesIntro.title}
            strong={rolesIntro.strong}
            lead={rolesIntro.lead}
            className="mb-12"
          />
        )}

        <ul className="divide-y divide-border border-y border-border">
          {roles.slice(0, BEFORE_TAX).map(row)}
          <li className={ROW}>
            <h3 className={NAME}>{tax.name}</h3>
            <p className={BODY}>{tax.body}</p>
            <div className="space-y-3">
              {tax.countries.map((country) => (
                <p key={country.code} className={TASKS}>
                  {tax.countries.length > 1 && (
                    <Flag code={country.code} className="mr-2 inline-block h-3.5 align-[-2px]" />
                  )}
                  {country.forms}
                  <ArrowLink
                    href={localizePath("/services/spectrum-of-taxes", country.region)}
                    className="mt-1 flex w-fit text-[15px]"
                  >
                    {country.title}
                  </ArrowLink>
                </p>
              ))}
            </div>
          </li>
          {roles.slice(BEFORE_TAX).map(row)}
        </ul>

        {standalone && (
          <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-5">
            <Button href={localizePath("/contact", region)} variant="teal" size="lg">
              Tell us which role you need
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <ArrowLink href={localizePath("/accounting-roles#engagement-models", region)}>
              Part-time, full-time, seasonal or a team
            </ArrowLink>
          </div>
        )}
      </div>
    </section>
  );
}
