"use client";

import { useRef, useState } from "react";
import { CheckCircle2, Loader2, ShieldCheck } from "lucide-react";
import SmoothSwap from "@/Components/site/SmoothSwap";
import { CONTACT_PAGE as C } from "@/lib/siteContent";

type Errors = Record<string, string>;

const field =
  "mt-1 w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-[14px] text-ink placeholder:text-ink/40 transition-colors focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20";
const label = "block text-[13.5px] font-medium text-ink";

/** Short "request a service" form shown at the top of the Services page. It sends to the same inbox as the Contact page. */
export default function RequestServiceForm({ services }: { services: { value: string; label: string }[] }) {
  const startedAt = useRef(Date.now());
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    setFormError("");
    const fd = new FormData(e.currentTarget);
    const get = (k: string) => String(fd.get(k) ?? "").trim();

    const errs: Errors = {};
    if (get("full_name").length < 2) errs.full_name = "Please enter your full name.";
    if (!get("company_name")) errs.company_name = "Please enter your company name.";
    if (!/^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(get("email"))) errs.email = "Please enter a valid email address.";
    if (get("phone").replace(/\D/g, "").length < 7) errs.phone = "Please enter a phone or WhatsApp number.";
    if (!get("required_service")) errs.required_service = "Please choose a service.";
    if (!get("country")) errs.country = "Please choose your country.";
    if (!get("business_type")) errs.business_type = "Please choose your type of business.";
    setErrors(errs);
    if (Object.keys(errs).length) {
      (e.currentTarget.elements.namedItem(Object.keys(errs)[0]) as HTMLElement | null)?.focus();
      return;
    }
    if (Date.now() - startedAt.current < 3000) {
      setFormError("Please take a moment to check your details, then send again.");
      return;
    }

    setBusy(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...Object.fromEntries(fd.entries()), source: "services" }),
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
      <div role="status" className="rounded-3xl border border-line bg-surface p-8 text-center shadow-sm">
        <CheckCircle2 size={44} className="mx-auto text-brand-ink" aria-hidden />
        <h2 className="mt-4 text-xl font-semibold text-ink">Request received</h2>
        <p className="mt-2 text-[14.5px] leading-relaxed text-ink/75">{C.success}</p>
      </div>
  );

  const err = (k: string) => (errors[k] ? <p className="mt-1 text-[13px] text-danger" role="alert">{errors[k]}</p> : null);
  const inv = (k: string) => ({ "aria-invalid": errors[k] ? true : undefined, "aria-describedby": errors[k] ? `rs-${k}-err` : undefined });

  return (
    <SmoothSwap state={done ? "received" : "form"}>
      {done ? received : (
        <form onSubmit={onSubmit} noValidate className="rounded-3xl border border-line bg-surface p-6 shadow-sm sm:p-8">
          <h2 className="text-xl font-semibold text-ink">Request your service</h2>
          <p className="mt-1 text-[14.5px] text-ink/70">Tell us what you need. We reply within one working day.</p>

          <input type="text" name="website_hp" tabIndex={-1} autoComplete="off" aria-hidden className="absolute left-[-9999px] h-0 w-0 opacity-0" />

          <div className="mt-5 grid gap-x-4 gap-y-3.5 sm:grid-cols-2">
            <div>
              <label htmlFor="rs-name" className={label}>Full name</label>
              <input id="rs-name" name="full_name" autoComplete="name" placeholder="Your name" className={field} {...inv("full_name")} />
              {err("full_name")}
            </div>
            <div>
              <label htmlFor="rs-company" className={label}>Company</label>
              <input id="rs-company" name="company_name" autoComplete="organization" placeholder="Your company" className={field} {...inv("company_name")} />
              {err("company_name")}
            </div>
            <div>
              <label htmlFor="rs-email" className={label}>Email</label>
              <input id="rs-email" name="email" type="email" autoComplete="email" placeholder="you@company.com" className={field} {...inv("email")} />
              {err("email")}
            </div>
            <div>
              <label htmlFor="rs-phone" className={label}>Phone / WhatsApp</label>
              <input id="rs-phone" name="phone" type="tel" autoComplete="tel" placeholder="+92 300 1234567" className={field} {...inv("phone")} />
              {err("phone")}
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="rs-service" className={label}>Service you need</label>
              <select id="rs-service" name="required_service" defaultValue="" className={field} {...inv("required_service")}>
                <option value="" disabled>Select a service</option>
                {services.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
                <option value="Not sure yet">Not sure yet</option>
              </select>
              {err("required_service")}
            </div>
            <div>
              <label htmlFor="rs-country" className={label}>Country</label>
              <select id="rs-country" name="country" defaultValue="" className={field} {...inv("country")}>
                <option value="" disabled>Select</option>
                {C.countries.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              {err("country")}
            </div>
            <div>
              <label htmlFor="rs-type" className={label}>Type of business</label>
              <select id="rs-type" name="business_type" defaultValue="" className={field} {...inv("business_type")}>
                <option value="" disabled>Select</option>
                {C.businessTypes.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              {err("business_type")}
            </div>
          </div>

          {formError && <p role="alert" className="mt-4 rounded-xl bg-danger/10 px-4 py-3 text-[14px] text-danger">{formError}</p>}

          <button
            type="submit"
            disabled={busy}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand px-6 py-3.5 text-[14px] font-semibold text-white transition-colors hover:bg-brand-strong disabled:opacity-60"
          >
            {busy ? <Loader2 size={18} className="animate-spin" aria-hidden /> : null}
            {busy ? "Sending…" : "Request my service"}
          </button>
          <p className="mt-3 flex items-center justify-center gap-1.5 text-[13px] text-ink/60">
            <ShieldCheck size={14} aria-hidden /> No spam. We never share your details.
          </p>
        </form>
      )}
    </SmoothSwap>
  );
}
