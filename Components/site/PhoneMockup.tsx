// Illustrative phone screen drawn with CSS. The figures are examples, not real client data;
// the page that uses it labels it as such.
import { Bell, Check, TrendingUp, Wallet, Package } from "lucide-react";

export default function PhoneMockup() {
  return (
    <div aria-hidden className="relative mx-auto w-[270px] sm:w-[300px]">
      <div className="rounded-[2.4rem] border-[7px] border-[#1c2a26] bg-soft p-3 shadow-2xl shadow-brand/20">
        <div className="mx-auto mb-3 h-1.5 w-16 rounded-full bg-[#1c2a26]/80" aria-hidden />
        <div className="flex items-center justify-between px-1">
          <div>
            <p className="text-[11px] text-ink/60">Good morning</p>
            <p className="text-[14px] font-semibold text-ink">Today</p>
          </div>
          <span className="relative flex h-8 w-8 items-center justify-center rounded-full bg-surface shadow-sm">
            <Bell size={15} className="text-brand-ink" aria-hidden />
            <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#e5484d]" aria-hidden />
          </span>
        </div>

        <div className="mt-3 rounded-2xl bg-brand p-3.5 text-white">
          <p className="text-[11px] text-white/70">Sales today</p>
          <p className="mt-0.5 text-xl font-semibold tracking-tight">Rs 248,500</p>
          <p className="mt-1 flex items-center gap-1 text-[11px] text-white/80">
            <TrendingUp size={12} aria-hidden /> 12% more than yesterday
          </p>
        </div>

        <div className="mt-2.5 grid grid-cols-2 gap-2.5">
          <div className="rounded-xl bg-surface p-3 shadow-sm">
            <Wallet size={15} className="text-brand-ink" aria-hidden />
            <p className="mt-1.5 text-[11px] text-ink/60">Collected</p>
            <p className="text-[14px] font-semibold text-ink">Rs 112,000</p>
          </div>
          <div className="rounded-xl bg-surface p-3 shadow-sm">
            <Package size={15} className="text-brand-ink" aria-hidden />
            <p className="mt-1.5 text-[11px] text-ink/60">Low stock</p>
            <p className="text-[14px] font-semibold text-ink">3 items</p>
          </div>
        </div>

        <div className="mt-2.5 rounded-xl bg-surface p-3 shadow-sm">
          <p className="text-[11px] font-medium text-brand-ink">Needs your approval</p>
          <p className="mt-1 text-[13px] font-medium text-ink">7% discount for Al-Noor Mart</p>
          <p className="text-[11px] text-ink/60">Balance Rs 84,000 · Last 3 orders on time</p>
          <div className="mt-2.5 flex gap-2">
            <span className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-brand py-1.5 text-[12px] font-semibold text-white">
              <Check size={13} aria-hidden /> Approve
            </span>
            <span className="flex flex-1 items-center justify-center rounded-lg border border-line py-1.5 text-[12px] font-medium text-ink">
              Decline
            </span>
          </div>
        </div>
        <div className="h-2" />
      </div>
    </div>
  );
}
