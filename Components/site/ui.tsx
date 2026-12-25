// Small, server-friendly building blocks shared by the public pages.
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import Icon from "./Icon";

type Variant = "primary" | "secondary" | "lime" | "light";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-brand text-white hover:bg-brand-strong focus-visible:outline-brand",
  lime: "bg-brand text-white hover:bg-brand-strong focus-visible:outline-brand",
  secondary: "border border-brand/40 bg-transparent text-brand-ink hover:bg-soft focus-visible:outline-brand",
  // used on the green bands
  light: "bg-[#161819] text-white hover:bg-[#25282a] focus-visible:outline-white",
};

// Same look as the original aroxes.com buttons: a pill with a round arrow badge that turns on hover.
export function ButtonLink({
  href,
  children,
  variant = "primary",
  external = false,
  arrow = true,
  className = "",
}: {
  href: string;
  children: React.ReactNode;
  variant?: Variant;
  external?: boolean;
  arrow?: boolean;
  className?: string;
}) {
  const withBadge = arrow && variant !== "secondary";
  const cls = `group inline-flex items-center justify-center gap-4 rounded-full py-2.5 text-[14px] font-semibold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 ${withBadge ? "pl-6 pr-2.5" : "px-6"} ${VARIANTS[variant]} ${className}`;
  const inner = (
    <>
      {children}
      {withBadge && (
        <span
          aria-hidden
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-transform duration-200 group-hover:rotate-45 ${variant === "light" ? "bg-brand text-white" : "bg-white text-brand"}`}
        >
          <ArrowUpRight size={17} />
        </span>
      )}
    </>
  );
  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
        {inner}
      </a>
    );
  }
  return (
    <Link href={href} className={cls}>
      {inner}
    </Link>
  );
}

export function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-4 flex items-center gap-3">
      <span className="h-4 w-[3px] bg-brand" aria-hidden />
      <span className="text-xs font-bold uppercase tracking-[0.15em] text-brand-ink">{children}</span>
    </div>
  );
}

export function SectionTitle({
  title,
  subtitle,
  center = true,
  as: Tag = "h2",
  className = "",
}: {
  title: string;
  subtitle?: string;
  center?: boolean;
  as?: "h1" | "h2";
  className?: string;
}) {
  return (
    <div className={`${center ? "mx-auto text-center" : ""} max-w-3xl ${className}`}>
      <Tag className="text-2xl font-medium tracking-tight text-ink md:text-[30px] md:leading-[1.15]">{title}</Tag>
      {subtitle && <p className="mt-4 text-[15px] leading-relaxed text-ink/80">{subtitle}</p>}
    </div>
  );
}

export function IconBox({ name, tone = "soft" }: { name: string; tone?: "soft" | "solid" }) {
  return (
    <span
      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
        tone === "solid" ? "bg-brand text-white" : "bg-brand/10 text-brand-ink"
      }`}
    >
      <Icon name={name} size={22} />
    </span>
  );
}

export function Section({
  children,
  className = "",
  id,
  tone = "white",
}: {
  children: React.ReactNode;
  className?: string;
  id?: string;
  tone?: "white" | "soft";
}) {
  return (
    <section id={id} data-tone={tone} className={`bg-surface ${className}`}>
      <div className="mx-auto w-full max-w-6xl px-5 py-12 sm:px-8 md:py-16">{children}</div>
    </section>
  );
}

/** Accessible FAQ list with a smooth open and close animation. */
export { default as FaqList } from "./Faq";

/** Closing call-to-action band used at the bottom of most pages. */
export function CtaBand({
  headline,
  text,
  primary,
  whatsappHref,
}: {
  headline: string;
  text?: string;
  primary: { label: string; href: string };
  whatsappHref?: string;
}) {
  return (
    <section className="relative overflow-hidden bg-brand">
      <div className="relative mx-auto max-w-4xl px-5 py-16 text-center sm:px-8 md:py-20">
        <h2 className="text-2xl font-medium tracking-tight text-white md:text-3xl">{headline}</h2>
        {text && <p className="mx-auto mt-4 max-w-2xl text-[15px] leading-relaxed text-white/85">{text}</p>}
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <ButtonLink href={primary.href} variant="light">
            {primary.label}
          </ButtonLink>
          {whatsappHref && (
            <ButtonLink href={whatsappHref} variant="light" external>
              Chat on WhatsApp
            </ButtonLink>
          )}
        </div>
      </div>
    </section>
  );
}

export function PageHero({
  eyebrow,
  title,
  subtitle,
  children,
  image,
  visual,
  align = "center",
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  children?: React.ReactNode;
  image?: { src: string; alt: string };
  visual?: React.ReactNode;
  align?: "center" | "top";
}) {
  if (image || visual) {
    return (
      <section className="page-hero bg-surface">
        <div className={`mx-auto grid max-w-6xl gap-10 px-5 sm:px-8 lg:grid-cols-2 lg:gap-14 ${align === "top" ? "items-start pt-6 md:pt-8" : "items-center pt-12 md:pt-16"}`}>
          <div className={align === "top" ? "lg:pt-16" : ""}>
            {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
            <h1 className="text-balance text-[28px] font-semibold leading-[1.1] tracking-tight text-ink sm:text-4xl">{title}</h1>
            {subtitle && <p className="mt-6 max-w-xl text-[15.5px] leading-relaxed text-ink/80">{subtitle}</p>}
            {children && <div className="mt-8 flex flex-col gap-3 sm:flex-row">{children}</div>}
          </div>
          {visual ?? (image && <AnimatedImage src={image.src} alt={image.alt} />)}
        </div>
      </section>
    );
  }
  return (
    <section className="page-hero bg-surface">
      <div className="mx-auto max-w-4xl px-5 pt-12 text-center sm:px-8 md:pt-16">
        {eyebrow && (
          <div className="flex justify-center">
            <Eyebrow>{eyebrow}</Eyebrow>
          </div>
        )}
        <h1 className="text-balance text-[28px] font-semibold leading-[1.1] tracking-tight text-ink sm:text-4xl md:text-[42px]">{title}</h1>
        {subtitle && <p className="mx-auto mt-6 max-w-2xl text-[15.5px] leading-relaxed text-ink/80">{subtitle}</p>}
        {children && <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">{children}</div>}
      </div>
    </section>
  );
}

/** Animated picture in a rounded frame. */
export function AnimatedImage({ src, alt, priority = false }: { src: string; alt: string; priority?: boolean }) {
  return (
    <div className="overflow-hidden rounded-3xl border border-line bg-[#0f1b17]">
      <Image src={src} alt={alt} width={800} height={600} unoptimized={/\.(gif|webp)(\?|$)/i.test(src)} sizes="(min-width: 1024px) 560px, 100vw" priority={priority} className="h-auto w-full" />
    </div>
  );
}
