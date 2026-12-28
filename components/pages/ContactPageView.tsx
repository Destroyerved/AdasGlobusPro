import type { Metadata } from "next";
import ContactForm from "@/components/ContactForm";
import JsonLd from "@/components/JsonLd";
import Offices from "@/components/Offices";
import PageBanner from "@/components/PageBanner";
import { Button } from "@/components/ui/Button";
import {
  localizePath,
  regionAlternates,
  type RegionCode,
} from "@/lib/regions";
import { bookingPageExists, bookingUrl, getSettings } from "@/lib/settings";
import { phoneForRegion, site } from "@/lib/site";

export function getContactMetadata(region?: RegionCode | null): Metadata {
  const title =
    region === "us"
      ? "Talk to Us: Staffing for U.S. CPA and Accounting Firms"
      : region === "ca"
        ? "Talk to Us: Staffing for Canadian CPA and Accounting Firms"
        : "Talk to Us: Staffing for U.S. and Canadian CPA and Accounting Firms";

  return {
    title,
    description:
      "Tell us which role you need and which software you use. We reply within one business day with a price and a start date.",
    alternates: regionAlternates("/contact", region),
  };
}

export default async function ContactPageView({ region }: { region?: RegionCode | null }) {
  const settings = await getSettings();
  const phoneLines = region
    ? [phoneForRegion(region, settings.phone)]
    : [phoneForRegion("us", settings.phone), phoneForRegion("ca")];
  const canonicalUrl = `${site.url}${localizePath("/contact", region)}`;

  const candidate = bookingUrl(settings.calendly);
  const booking = candidate && (await bookingPageExists(candidate)) ? candidate : null;

  return (
    <>
      <PageBanner
        title="Tell us which role"
        strong="you can't fill"
        lead="We'll come back within one business day with a price and a start date, or tell you if we're not the right fit. Then you can try us for three days, free."
        breadcrumbs={[{ name: "Contact" }]}
        region={region}
      />

      <section className="section bg-white">
        <div className="container grid gap-14 lg:grid-cols-[1.25fr_0.75fr] lg:gap-20">
          <ContactForm region={region} />

          <aside>
            {booking && (
              <div className="mb-10">
                <h2 className="text-[1.35rem] font-bold text-navy-deep">Rather talk?</h2>
                <p className="mt-2 text-[16px] leading-[1.6] text-ink-muted">
                  Pick a time, and one of the people who run the firm will call you.
                </p>
                <Button href={booking} variant="outline" className="mt-5 rounded-full border-teal/80 text-teal-deep">
                  Book a call
                </Button>
              </div>
            )}

            <h2 className="text-[1.35rem] font-bold text-navy-deep">Call or write</h2>
            <ul className="mt-4 divide-y divide-border border-y border-border text-[16.5px]">
              {phoneLines.map((line) => (
                <li key={line.phoneHref} className="py-3">
                  <a href={line.phoneHref} className="text-teal-deep underline-offset-4 hover:underline">
                    {line.phone}
                  </a>
                  {phoneLines.length > 1 && <span className="ml-2.5 text-ink-muted">{line.label}</span>}
                </li>
              ))}
              <li className="py-3">
                <a href={site.emailHref} className="text-teal-deep underline-offset-4 hover:underline">
                  {site.email}
                </a>
              </li>
              <li className="py-3">
                <a
                  href={site.whatsapp}
                  target="_blank"
                  rel="noreferrer"
                  className="text-teal-deep underline-offset-4 hover:underline"
                >
                  WhatsApp
                </a>
              </li>
            </ul>

            <h2 className="mt-12 text-[1.35rem] font-bold text-navy-deep">Offices</h2>
            <Offices region={region} className="mt-5 gap-y-6" />
          </aside>
        </div>
      </section>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ContactPage",
          url: canonicalUrl,
          mainEntity: {
            "@id": `${site.url}/#organization`,
            "@type": "Organization",
            name: site.name,
            contactPoint: phoneLines.map((line, i) => ({
              "@type": "ContactPoint",
              telephone: line.phone,
              email: site.email,
              contactType: "sales",
              areaServed: region ? (region === "ca" ? ["CA"] : ["US"]) : i === 0 ? ["US"] : ["CA"],
              availableLanguage: "English",
            })),
          },
        }}
      />
    </>
  );
}
