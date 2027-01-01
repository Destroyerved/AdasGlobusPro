import ArrowLink from "@/components/ArrowLink";
import Flag from "@/components/Flag";
import { getAccountingRoles, getTaxDesk } from "@/lib/content";
import { localizePath, type RegionCode } from "@/lib/regions";

/* Tax sits after the senior accountants, where the client's mockup had it. */
export const BEFORE_TAX = 3;

const ROW = "grid gap-x-10 gap-y-2 py-6 lg:grid-cols-[17rem_1fr_19rem] lg:py-7";
const NAME = "font-display text-[1.2rem] font-bold leading-snug tracking-tight text-navy-deep";
const BODY = "text-[16px] leading-[1.6] text-ink-muted";
const TASKS = "text-[15px] leading-[1.55] text-navy-deep";

/** Every role as plain text, for the roles page. The homepage has `HomeRoles`. */
export default function AccountingRoles({ region }: { region?: RegionCode | null }) {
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
      </div>
    </section>
  );
}
