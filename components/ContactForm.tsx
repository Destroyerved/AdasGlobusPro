"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { AlertCircle, ArrowRight, Loader2 } from "lucide-react";
import Flag from "@/components/Flag";
import { trackEvent } from "@/components/GoogleAnalytics";
import { useRegion } from "@/components/RegionSwitcher";
import { Button } from "@/components/ui/Button";
import { caProvinces, getServiceInterests, usStates } from "@/lib/content";
import { getRegion, regions, type RegionCode } from "@/lib/regions";
import { cn } from "@/lib/utils";
import { contactSchema } from "@/lib/validation";

type FieldErrors = Partial<Record<string, string>>;

function SearchParamInterestSync({
  interests,
  onMatch,
}: {
  interests: string[];
  onMatch: (interest: string) => void;
}) {
  const searchParams = useSearchParams();
  const initialInterest = searchParams.get("interest");

  useEffect(() => {
    if (!initialInterest) return;
    const match = interests.find(
      (item) => item.toLowerCase() === initialInterest.toLowerCase()
    );
    if (match) onMatch(match);
  }, [initialInterest, interests, onMatch]);

  return null;
}

/**
 * The lead form.
 *
 * Validates with the same Zod schema the API route uses, so the two cannot
 * drift. Field errors are shown inline and the first invalid field is focused —
 * a summary at the top of a nine-field form makes the reader hunt.
 *
 * Country-aware: puts the active market's State/Province list first, offers
 * relevant service interests, and honours `?interest=` query parameters without
 * suspending the form's SSR output.
 */
export default function ContactForm({ region: propRegion }: { region?: RegionCode | null }) {
  const pathname = usePathname();
  const { region: ctxRegion, routeRegion, setRegion } = useRegion();
  const activeRegion = propRegion ?? routeRegion ?? ctxRegion;
  const interests = useMemo(() => getServiceInterests(activeRegion), [activeRegion]);

  const [state, setState] = useState<"idle" | "submitting" | "sent" | "error">("idle");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [selected, setSelected] = useState<string[]>([]);

  const applyInitialInterest = useMemo(
    () => (match: string) =>
      setSelected((current) => (current.includes(match) ? current : [...current, match])),
    []
  );

  const toggleService = (value: string) =>
    setSelected((current) =>
      current.includes(value) ? current.filter((s) => s !== value) : [...current, value]
    );

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrors({});
    setFormError(null);

    const form = event.currentTarget;
    const data = new FormData(form);
    const payload = {
      name: String(data.get("name") ?? ""),
      email: String(data.get("email") ?? ""),
      company: String(data.get("company") ?? ""),
      phone: String(data.get("phone") ?? ""),
      state: String(data.get("state") ?? ""),
      services: selected,
      message: String(data.get("message") ?? ""),
      sourcePage: pathname,
      website: String(data.get("website") ?? ""),
    };

    const parsed = contactSchema.safeParse(payload);
    if (!parsed.success) {
      const fieldErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0]);
        if (!fieldErrors[key]) fieldErrors[key] = issue.message;
      }
      setErrors(fieldErrors);
      const firstKey = Object.keys(fieldErrors)[0];
      form.querySelector<HTMLElement>(`[name="${firstKey}"]`)?.focus();
      return;
    }

    setState("submitting");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.error ?? "Something went wrong. Please try again.");
      }

      // Only after the server accepted it. No form contents go to Analytics.
      trackEvent("form_sent", { form_name: "contact" });
      setState("sent");
    } catch (error) {
      setState("error");
      setFormError(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    }
  }

  if (state === "sent") {
    return (
      <div className="self-start border-t-2 border-teal pt-6" role="status">
        <h2 className="text-[1.6rem] font-bold text-navy-deep">Thanks, we&apos;ve got it</h2>
        <p className="mt-3 max-w-md text-[17px] leading-[1.65] text-ink-muted">
          One of our senior people will reply within one business day.
        </p>
      </div>
    );
  }

  const currentMarket = getRegion(activeRegion);
  const otherMarket = regions.find((r) => r.code !== activeRegion) ?? regions[1];
  const isCanada = activeRegion === "ca";

  const canadaOptgroup = (
    <optgroup key="ca" label="Canada">
      {caProvinces.map((province) => (
        <option key={province} value={`${province}, Canada`}>
          {province}
        </option>
      ))}
      <option value="Multiple provinces, Canada">Multiple provinces</option>
    </optgroup>
  );

  const usOptgroup = (
    <optgroup key="us" label="United States">
      {usStates.map((st) => (
        <option key={st} value={st}>
          {st}
        </option>
      ))}
      <option value="Multiple states">Multiple states</option>
    </optgroup>
  );

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <Suspense fallback={null}>
        <SearchParamInterestSync interests={interests} onMatch={applyInitialInterest} />
      </Suspense>
      <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[15.5px] text-ink-muted">
        <span className="flex items-center gap-2">
          <Flag code={currentMarket.iso} />
          For a firm in {currentMarket.code === "us" ? "the U.S." : currentMarket.name}
        </span>
        <button
          type="button"
          onClick={() => setRegion(otherMarket.code)}
          className="text-teal-deep underline underline-offset-4 hover:text-teal"
        >
          Switch to {otherMarket.short}
        </button>
      </p>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Full name" name="name" required error={errors.name} autoComplete="name" />
        <Field
          label="Work email"
          name="email"
          type="email"
          required
          error={errors.email}
          autoComplete="email"
        />
        <Field label="Firm or company" name="company" error={errors.company} autoComplete="organization" />
        <Field label="Phone" name="phone" type="tel" error={errors.phone} autoComplete="tel" />
      </div>

      <div>
        <label htmlFor="state" className="mb-2 block text-[14.5px] font-semibold text-navy-deep">
          {isCanada ? "Province or state" : "State or province"}
        </label>
        <select
          id="state"
          name="state"
          defaultValue=""
          className="h-12 w-full rounded-lg border border-input bg-white px-4 text-[16px] text-ink transition-colors focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/25"
        >
          <option value="">
            Choose one
          </option>
          {isCanada ? [canadaOptgroup, usOptgroup] : [usOptgroup, canadaOptgroup]}
          <optgroup label="Other">
            <option value="Both the U.S. and Canada">Both the U.S. and Canada</option>
            <option value="Outside the U.S. and Canada">Outside the U.S. and Canada</option>
          </optgroup>
        </select>
      </div>

      <fieldset>
        <legend className="mb-3 text-[14.5px] font-semibold text-navy-deep">
          What do you need?
        </legend>
        <div className="flex flex-wrap gap-2">
          {interests.map((service) => {
            const active = selected.includes(service);
            return (
              <button
                key={service}
                type="button"
                onClick={() => toggleService(service)}
                aria-pressed={active}
                className={cn(
                  "rounded-full border px-4 py-2 text-[14.5px] transition-colors",
                  active
                    ? "border-teal bg-teal text-white"
                    : "border-input bg-white text-navy-deep hover:border-teal"
                )}
              >
                {service}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div>
        <label htmlFor="message" className="mb-2 block text-[14.5px] font-semibold text-navy-deep">
          Anything we should know
        </label>
        <textarea
          id="message"
          name="message"
          rows={5}
          placeholder={
            isCanada
              ? "For example: 120 T1s and 30 T2s in Taxprep, starting in February"
              : "For example: 120 individual returns and 30 1120-S returns in Drake, starting in January"
          }
          className="w-full rounded-lg border border-input bg-white px-4 py-3 text-[16px] text-ink transition-colors placeholder:text-ink-muted/70 focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/25"
        />
        {errors.message && <FieldError>{errors.message}</FieldError>}
      </div>

      {/* Honeypot. Hidden from sight and from the accessibility tree, and
          excluded from the tab order — a real visitor can never fill it. */}
      <div className="absolute h-0 w-0 overflow-hidden" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {formError && (
        <p className="flex items-start gap-2.5 rounded-lg border border-destructive/25 bg-destructive/5 p-4 text-[13.5px] text-destructive">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {formError}
        </p>
      )}

      <Button type="submit" size="lg" className="w-full sm:w-auto sm:px-12" disabled={state === "submitting"}>
        {state === "submitting" ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            Sending…
          </>
        ) : (
          <>
            Send
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </>
        )}
      </Button>

      <p className="text-[14px] leading-relaxed text-ink-muted">
        We only use your details to answer you, and don&apos;t share them with third parties.
      </p>
    </form>
  );
}

function Field({
  label,
  name,
  type = "text",
  required,
  error,
  autoComplete,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  error?: string;
  autoComplete?: string;
}) {
  return (
    <div>
      <label htmlFor={name} className="mb-2 block text-[14.5px] font-semibold text-navy-deep">
        {label}
        {required && <span className="ml-1 text-destructive">*</span>}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        autoComplete={autoComplete}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${name}-error` : undefined}
        className={cn(
          "h-12 w-full rounded-lg border bg-white px-4 text-[16px] text-ink transition-colors placeholder:text-ink-muted/70 focus:outline-none focus:ring-2",
          error
            ? "border-destructive focus:border-destructive focus:ring-destructive/20"
            : "border-input focus:border-teal focus:ring-teal/25"
        )}
      />
      {error && <FieldError id={`${name}-error`}>{error}</FieldError>}
    </div>
  );
}

function FieldError({ children, id }: { children: React.ReactNode; id?: string }) {
  return (
    <p id={id} className="mt-1.5 text-[14px] text-destructive">
      {children}
    </p>
  );
}
