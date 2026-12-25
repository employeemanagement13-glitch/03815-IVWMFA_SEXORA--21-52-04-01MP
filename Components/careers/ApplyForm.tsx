"use client";

import { useRef, useState } from "react";
import { CheckCircle2, Loader2, Link2 } from "lucide-react";
import SmoothSwap from "@/Components/site/SmoothSwap";

const AVAIL = ["Immediately", "Within 2 weeks", "Within 1 month", "More than 1 month"];

const field =
  "mt-1.5 w-full rounded-xl border border-line bg-surface px-4 py-3 text-[14px] text-ink placeholder:text-ink/40 transition-colors focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20";
const label = "block text-[14px] font-medium text-ink";
const hint = "mt-1 text-[13px] text-ink/60";

export default function ApplyForm({ roleSlug, roleTitle }: { roleSlug: string; roleTitle: string }) {
  const startedAt = useRef(Date.now());
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [note, setNote] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    setFormError("");
    const form = e.currentTarget;
    const fd = new FormData(form);
    const get = (k: string) => String(fd.get(k) ?? "").trim();

    const isUrl = (v: string) => {
      try {
        const u = new URL(/^https?:\/\//i.test(v) ? v : `https://${v}`);
        return u.hostname.includes(".");
      } catch {
        return false;
      }
    };
    const errs: Record<string, string> = {};
    if (get("full_name").length < 2) errs.full_name = "Please enter your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(get("email"))) errs.email = "Please enter a valid email address.";
    if (get("phone").replace(/\D/g, "").length < 7) errs.phone = "Please enter a phone number.";
    if (!get("location")) errs.location = "Please tell us where you are based.";
    if (!isUrl(get("resume_url"))) errs.resume_url = "Please paste a link to your CV or resume.";
    if (get("linkedin_url") && !isUrl(get("linkedin_url"))) errs.linkedin_url = "This link does not look right.";
    if (get("portfolio_url") && !isUrl(get("portfolio_url"))) errs.portfolio_url = "This link does not look right.";
    if (!fd.get("consent")) errs.consent = "Please confirm so we can review your application.";
    setErrors(errs);
    if (Object.keys(errs).length) {
      (form.elements.namedItem(Object.keys(errs)[0]) as HTMLElement | null)?.focus();
      return;
    }

    setBusy(true);
    try {
      const res = await fetch("/api/careers/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role_slug: roleSlug,
          full_name: get("full_name"),
          email: get("email"),
          phone: get("phone"),
          location: get("location"),
          resume_url: get("resume_url"),
          linkedin_url: get("linkedin_url"),
          portfolio_url: get("portfolio_url"),
          availability: get("availability"),
          cover_note: get("cover_note"),
          consent: true,
          website_hp: get("website_hp"),
          t: startedAt.current,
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
      <div role="status" className="rounded-2xl bg-tint p-8 text-center">
        <CheckCircle2 className="mx-auto text-brand-ink" size={44} aria-hidden />
        <h3 className="mt-4 text-lg font-semibold text-ink">Application received</h3>
        <p className="mt-2 text-[14px] leading-relaxed text-ink/80">
          Thank you for applying for <strong>{roleTitle}</strong>. We read every application and will reply by email, usually within 7 working days.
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
        <form onSubmit={onSubmit} noValidate className="space-y-5">
          <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
            <label>
              Website
              <input type="text" name="website_hp" tabIndex={-1} autoComplete="off" />
            </label>
          </div>

          <fieldset className="space-y-5">
            <legend className="mb-1 text-[13px] font-bold uppercase tracking-[0.12em] text-brand-ink">About you</legend>
            <div>
              <label htmlFor="full_name" className={label}>Full name</label>
              <input id="full_name" name="full_name" autoComplete="name" className={field} {...inv("full_name")} />
              {err("full_name")}
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="email" className={label}>Email</label>
                <input id="email" name="email" type="email" autoComplete="email" className={field} {...inv("email")} />
                {err("email")}
              </div>
              <div>
                <label htmlFor="phone" className={label}>Phone</label>
                <input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" className={field} placeholder="+92 300 1234567" {...inv("phone")} />
                {err("phone")}
              </div>
            </div>
            <div>
              <label htmlFor="location" className={label}>Where are you based?</label>
              <input id="location" name="location" autoComplete="address-level2" className={field} placeholder="City, country" {...inv("location")} />
              {err("location")}
            </div>
          </fieldset>

          <fieldset className="space-y-5">
            <legend className="mb-1 text-[13px] font-bold uppercase tracking-[0.12em] text-brand-ink">Your links</legend>
            <div>
              <label htmlFor="resume_url" className={label}>
                <span className="inline-flex items-center gap-1.5"><Link2 size={14} aria-hidden /> Link to your CV / resume</span>
              </label>
              <input id="resume_url" name="resume_url" inputMode="url" className={field} placeholder="https://drive.google.com/…" {...inv("resume_url")} />
              <p className={hint}>Google Drive, Dropbox, LinkedIn or your own site. Make sure anyone with the link can view it. We do not accept file uploads.</p>
              {err("resume_url")}
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="linkedin_url" className={label}>LinkedIn <span className="font-normal text-ink/55">(optional)</span></label>
                <input id="linkedin_url" name="linkedin_url" inputMode="url" className={field} placeholder="linkedin.com/in/…" {...inv("linkedin_url")} />
                {err("linkedin_url")}
              </div>
              <div>
                <label htmlFor="portfolio_url" className={label}>Portfolio or GitHub <span className="font-normal text-ink/55">(optional)</span></label>
                <input id="portfolio_url" name="portfolio_url" inputMode="url" className={field} placeholder="github.com/…" {...inv("portfolio_url")} />
                {err("portfolio_url")}
              </div>
            </div>
          </fieldset>

          <fieldset className="space-y-5">
            <legend className="mb-1 text-[13px] font-bold uppercase tracking-[0.12em] text-brand-ink">A little more</legend>
            <div>
              <label htmlFor="availability" className={label}>When could you start? <span className="font-normal text-ink/55">(optional)</span></label>
              <select id="availability" name="availability" defaultValue="" className={field}>
                <option value="">Select one</option>
                {AVAIL.map((a) => <option key={a} value={a}>{a}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="cover_note" className={label}>Why this role? <span className="font-normal text-ink/55">(optional)</span></label>
              <textarea
                id="cover_note"
                name="cover_note"
                rows={4}
                maxLength={1500}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className={field}
                placeholder="A few lines about what you have built or why this role fits you."
              />
              <p className={`${hint} text-right`}>{note.length}/1500</p>
            </div>
          </fieldset>

          <div>
            <label className="flex items-start gap-3 text-[14.5px] leading-snug text-ink/85">
              <input type="checkbox" name="consent" className="mt-0.5 h-4 w-4 shrink-0 accent-brand" {...inv("consent")} />
              <span>
                I agree that Aroxes Group may store these details to review my application and contact me about hiring. See our{" "}
                <a href="/privacy" target="_blank" className="font-medium text-brand-ink underline">Privacy Policy</a>.
              </span>
            </label>
            {err("consent")}
          </div>

          {formError && <p role="alert" className="rounded-xl bg-danger/10 px-4 py-3 text-[14.5px] text-danger">{formError}</p>}

          <button
            type="submit"
            disabled={busy}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand px-6 py-3.5 text-[14.5px] font-semibold text-white transition-colors hover:bg-brand-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-70"
          >
            {busy && <Loader2 size={18} className="animate-spin" aria-hidden />}
            {busy ? "Sending…" : "Submit application"}
          </button>
        </form>
      )}
    </SmoothSwap>
  );
}
