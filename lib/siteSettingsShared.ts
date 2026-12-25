// lib/siteSettingsShared.ts — types, defaults and helpers that are safe to import in browser code.
// Site-wide settings that the admin controls from /admin/settings and /admin/careers:
//   pages    -> which pages are switched on
//   contact  -> the one phone / email / address used everywhere
//   careers  -> the editable sections of the Careers page
// Values live in the `site_settings` table. Defaults below are used until the admin saves something.

export type PageKey = "about" | "services" | "products" | "blogs" | "publications" | "careers";

export const PAGE_META: { key: PageKey; label: string; path: string; description: string }[] = [
  { key: "services", label: "Services", path: "/services", description: "Services overview and the four service pages." },
  { key: "products", label: "Products", path: "/products", description: "Distroline, Avoeline and every product page." },
  { key: "about", label: "About", path: "/about", description: "Company story, beliefs, mission and vision." },
  { key: "careers", label: "Careers", path: "/careers", description: "Open roles and the job application forms." },
  { key: "blogs", label: "Blog", path: "/blogs", description: "Articles and insights." },
  { key: "publications", label: "Publications", path: "/publications", description: "Downloadable papers and reports." },
];

export type PagesSettings = Record<PageKey, boolean>;

export type ContactSettings = {
  email: string;
  phone: string; // one number, used for the text, the tap-to-call link and WhatsApp
  address: string;
  hours: string;
  linkedin_url: string;
  instagram_url: string;
  whatsapp_message: string;
};

export type CareersHero = { headline: string; subheadline: string; button_label: string };
export type CareersBenefit = { icon: string; title: string; description: string };
export type CareersStep = { title: string; description: string };
export type CareersImage = { url: string; alt: string };

export type CareersSettings = {
  hero: CareersHero;
  roles_title: string;
  roles_empty: string;
  why_title: string;
  benefits: CareersBenefit[];
  process_title: string;
  process: CareersStep[];
  culture_title: string;
  culture_subtitle: string;
  culture_images: CareersImage[];
  open_title: string;
  open_text: string;
  open_button_label: string;
};

export type SiteSettings = {
  pages: PagesSettings;
  contact: ContactSettings;
  careers: CareersSettings;
  /** Button text on each service card, by service slug. Empty means the built-in text. */
};

export const DEFAULT_SETTINGS: SiteSettings = {
  pages: { about: true, services: true, products: true, blogs: true, publications: true, careers: true },
  contact: {
    email: "info@aroxes.com",
    phone: "+923174399609",
    address: "1636 C Block, DHA Phase 9, Lahore, Pakistan",
    hours: "Monday to Friday, 9 am to 5 pm PKT",
    linkedin_url: "https://www.linkedin.com/in/aroxes-group-496029453/",
    instagram_url: "https://www.instagram.com/aroxesgroup/",
    whatsapp_message: "Hello Aroxes Group, I would like to talk about my business.",
  },
  careers: {
    hero: {
      headline: "Build systems that real businesses use every day.",
      subheadline:
        "We are a technology company in Lahore building mobile ERPs, retail systems, AI automation agents and SaaS products for businesses in Pakistan and the UAE. If you like building solutions people actually use, you will fit in.",
      button_label: "See open roles",
    },
    roles_title: "Open roles",
    roles_empty: "We have no open roles right now. You can still send us your details below, and we will be in touch when something fits.",
    why_title: "Why work with us",
    benefits: [
      { icon: "Rocket", title: "Real impact", description: "Your work goes live with real clients within weeks, not years." },
      { icon: "GraduationCap", title: "Learn fast", description: "Work across mobile, backend, automation and AI, close to the founder and the clients." },
      { icon: "Hammer", title: "Ownership", description: "It is a small team, so you own features from the first idea to the day they go live." },
      { icon: "Laptop", title: "Flexible", description: "Hybrid work from Lahore, with remote options for the right role." },
      { icon: "TrendingUp", title: "Growth", description: "Clear feedback, and room to grow as the Group grows." },
    ],
    process_title: "Our hiring process",
    process: [
      { title: "Apply", description: "Send your CV link and a link to work you are proud of." },
      { title: "Intro call", description: "A 15-minute call to get to know each other." },
      { title: "Practical task", description: "A short task, close to the real work, that takes a few hours at most." },
      { title: "Final conversation", description: "Meet the co-founders, then we make an offer." },
    ],
    culture_title: "Life at Aroxes Group",
    culture_subtitle: "A small team that ships, learns and celebrates together.",
    culture_images: [],
    open_title: "Don't see your role?",
    open_text: "We are always happy to hear from good people. Tell us what you do best and where you would fit.",
    open_button_label: "Send an open application",
  },
};

// ---------- contact helpers (one number everywhere) ----------

export function phoneDigits(phone: string): string {
  return phone.replace(/\D/g, "");
}

export function phoneTelHref(phone: string): string {
  return `tel:+${phoneDigits(phone)}`;
}

export function whatsappHref(phone: string, message?: string): string {
  const base = `https://wa.me/${phoneDigits(phone)}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

/** +923174399609 -> +92 317 4399609 */
export function formatPhone(phone: string): string {
  const d = phoneDigits(phone);
  if (d.startsWith("92") && d.length === 12) return `+92 ${d.slice(2, 5)} ${d.slice(5)}`;
  return phone;
}
