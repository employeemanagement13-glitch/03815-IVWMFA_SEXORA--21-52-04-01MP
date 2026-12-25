"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import SmoothSwap from "@/Components/site/SmoothSwap";
import { CONTACT_PAGE as C } from "@/lib/siteContent";

type Errors = Record<string, string>;

const field =
  "mt-1.5 w-full rounded-xl border border-line bg-surface px-4 py-3 text-[14px] text-ink placeholder:text-ink/40 transition-colors focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20";
const label = "block text-[14px] font-medium text-ink";

export default function ContactForm({ whatsapp, options }: { whatsapp: string; options: { value: string; label: string; topic?: string }[] }) {
  const startedAt = useRef(Date.now());
  const [busy, setBusy] = useState(false);
  const service = useRef<HTMLSelectElement>(null);
  // A link such as /contact?topic=mobile-erp picks that service. Read here so the page itself can be cached.
  useEffect(() => {
    const topic = new URLSearchParams(window.location.search).get("topic");
    const match = topic && options.find((o) => o.topic === topic);
    if (match && service.current) service.current.value = match.value;
  }, [options]);
  const [done, setDone] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    setFormError("");
    const fd = new FormData(e.currentTarget);
    const get = (k: string) => String(fd.get(k) ?? "").trim();

    // Quick checks in the browser so people get instant, specific feedback.
    const errs: Errors = {};
    if (get("full_name").length < 2) errs.full_name = "Please enter your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(get("email"))) errs.email = "Please enter a valid email address.";
    if (get("phone").replace(/\D/g, "").length < 7) errs.phone = "Please enter a phone or WhatsApp number.";
    if (!get("company_name")) errs.company_name = "Please enter your company name.";
    if (!get("country")) errs.country = "Please choose your country.";
    if (!get("business_type")) errs.business_type = "Please choose your type of business.";
    if (!get("required_service")) errs.required_service = "Please tell us what you would like help with.";
    setErrors(errs);
    if (Object.keys(errs).length) {
      const first = Object.keys(errs)[0];
      (e.currentTarget.elements.namedItem(first) as HTMLElement | null)?.focus();
      return;
    }

    setBusy(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...Object.fromEntries(fd.entries()),
          source: "contact",
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        if (data.field) setErrors({ [data.field]: data.error });
        setFormError(data.error || "Something went wrong. Please try again.");
        return;
      }
      setDone(true);
    } catch {
      setFormError("We could not reach the server. Please check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  const received = (
      <div role="status" className="mt-6 rounded-2xl bg-tint p-8 text-center">
        <CheckCircle2 className="mx-auto text-brand-ink" size={44} aria-hidden />
        <p className="mt-4 text-lg font-semibold text-ink">{C.success}</p>
        <p className="mt-2 text-[14.5px] text-ink/75">
          Want to talk sooner?{" "}
          <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-ink underline">
            Message us on WhatsApp.
          </a>
        </p>
      </div>
  );

  const err = (k: string) =>
    errors[k] ? (
      <p id={`${k}-err`} role="alert" className="mt-1.5 text-[13px] text-danger">
        {errors[k]}
      </p>
    ) : null;
  const inv = (k: string) => ({ "aria-invalid": !!errors[k], "aria-describedby": errors[k] ? `${k}-err` : undefined });

  return (
    <SmoothSwap state={done ? "received" : "form"}>
      {done ? received : (
        <form onSubmit={onSubmit} noValidate className="mt-6 space-y-5">
          {/* honeypot: hidden from people, bots fill it in */}
          <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
            <label>
              Website
              <input type="text" name="website_hp" tabIndex={-1} autoComplete="off" />
            </label>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="full_name" className={label}>Full name</label>
              <input id="full_name" name="full_name" autoComplete="name" className={field} placeholder="Your name" {...inv("full_name")} />
              {err("full_name")}
            </div>
            <div>
              <label htmlFor="company_name" className={label}>Company name</label>
              <input id="company_name" name="company_name" autoComplete="organization" className={field} placeholder="Your company" {...inv("company_name")} />
              {err("company_name")}
            </div>
            <div>
              <label htmlFor="phone" className={label}>Phone / WhatsApp</label>
              <input id="phone" name="phone" type="tel" autoComplete="tel" inputMode="tel" className={field} placeholder="+92 300 1234567" {...inv("phone")} />
              {err("phone")}
            </div>
            <div>
              <label htmlFor="email" className={label}>Email</label>
              <input id="email" name="email" type="email" autoComplete="email" className={field} placeholder="you@company.com" {...inv("email")} />
              {err("email")}
            </div>
            <div>
              <label htmlFor="country" className={label}>Country</label>
              <select id="country" name="country" defaultValue="" className={field} {...inv("country")}>
                <option value="" disabled>Select your country</option>
                {C.countries.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              {err("country")}
            </div>
            <div>
              <label htmlFor="business_type" className={label}>Type of business</label>
              <select id="business_type" name="business_type" defaultValue="" className={field} {...inv("business_type")}>
                <option value="" disabled>Select one</option>
                {C.businessTypes.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              {err("business_type")}
            </div>
            <div>
              <label htmlFor="team_size" className={label}>
                Team size <span className="font-normal text-ink/55">(optional)</span>
              </label>
              <select id="team_size" name="team_size" defaultValue="" className={field}>
                <option value="">Select one</option>
                {C.teamSizes.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="required_service" className={label}>What would you like help with?</label>
              <select id="required_service" name="required_service" ref={service} defaultValue="" className={field} {...inv("required_service")}>
                <option value="" disabled>Select one</option>
                {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
              {err("required_service")}
            </div>
          </div>

          <div>
            <label htmlFor="details" className={label}>
              Anything else we should know? <span className="font-normal text-ink/55">(optional)</span>
            </label>
            <textarea id="details" name="details" rows={4} maxLength={2000} className={field} placeholder="For example: how many salesmen you have, what slows you down most." />
          </div>

          {formError && (
            <p role="alert" className="rounded-xl bg-danger/10 px-4 py-3 text-[14.5px] text-danger">{formError}</p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand px-6 py-3.5 text-[14.5px] font-semibold text-white transition-colors hover:bg-brand-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
          >
            {busy && <Loader2 size={18} className="animate-spin" aria-hidden />}
            {busy ? "Sending…" : C.button}
          </button>
          <p className="text-[14px] text-ink/65">{C.reassurance}</p>
        </form>
      )}
    </SmoothSwap>
  );
}
