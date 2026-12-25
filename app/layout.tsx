import type { Metadata } from "next";
import { getServices } from "@/lib/services";
import { getContentVersion } from "@/lib/contentVersion";
import { Poppins } from "next/font/google";
import "./globals.css";
import Footer from "@/Components/Footer";
import Navbar from "@/Components/Navbar";
import LiveRefresh from "@/Components/site/LiveRefresh";
import Providers from "./providers";
import WhatsAppFloat from "@/Components/site/WhatsAppFloat";
import { getSiteSettings, whatsappHref } from "@/lib/siteSettings";
import { getPublicProducts } from "@/lib/products";
import { BRAND, PAGE_SEO } from "@/lib/siteContent";

const poppins = Poppins({
  weight: ["300", "400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-poppins",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(BRAND.siteUrl),
  title: {
    default: PAGE_SEO.home.title,
    template: "%s | Aroxes Group",
  },
  description: PAGE_SEO.home.description,
  applicationName: "Aroxes Group",
  authors: [{ name: "Aroxes Group", url: BRAND.siteUrl }],
  creator: "Aroxes Group",
  publisher: "Aroxes Group",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-48x48.png", type: "image/png", sizes: "48x48" },
      { url: "/icon-192.png", type: "image/png", sizes: "192x192" },
      { url: "/icon-512.png", type: "image/png", sizes: "512x512" },
    ],
    shortcut: "/favicon.ico",
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "Aroxes Group",
    title: PAGE_SEO.home.title,
    description: PAGE_SEO.home.description,
    images: [{ url: "/og-image.png", width: 2400, height: 1260, alt: "Aroxes Group" }],
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_SEO.home.title,
    description: PAGE_SEO.home.description,
    images: ["/twitter-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    // Let search engines show large image and video previews and full text snippets.
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-video-preview": -1, "max-snippet": -1 },
  },
};

export const viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0e0f10" },
  ],
};

// Sets the theme before the first paint, so dark mode never flashes white.
const themeScript = `try{var t=localStorage.getItem("theme");document.documentElement.classList.toggle("dark",t==="dark"||(t!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches))}catch(e){}`;

// "<" is escaped so no stored text can close the script tag early.
const jsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [settings, products, allServices, version] = await Promise.all([getSiteSettings(), getPublicProducts(), getServices(), getContentVersion()]);
  const services = allServices.map(({ slug, name, hook }) => ({ slug, name, hook }));
  const { contact } = settings;

  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Aroxes Group",
    url: BRAND.siteUrl,
    logo: `${BRAND.siteUrl}/Aroxes%20Logo.png`,
    description: "Mobile ERPs, retail & enterprise systems, AI automation agents and custom SaaS applications for businesses in Pakistan and the UAE.",
    email: contact.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: contact.address,
      addressLocality: "Lahore",
      addressCountry: "PK",
    },
    sameAs: [contact.linkedin_url, contact.instagram_url].filter(Boolean),
    contactPoint: {
      "@type": "ContactPoint",
      telephone: contact.phone,
      email: contact.email,
      contactType: "sales",
      areaServed: ["PK", "AE"],
      availableLanguage: ["English", "Urdu"],
    },
  };

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Aroxes Group",
    url: BRAND.siteUrl,
  };

  return (
      <html lang="en" suppressHydrationWarning>
        <head>
          <script dangerouslySetInnerHTML={{ __html: themeScript }} />
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(organizationSchema) }} />
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(websiteSchema) }} />
        </head>
        <body
          className={`${poppins.variable} ${poppins.className} antialiased overflow-x-hidden`}
        >
          <Navbar pages={settings.pages} products={products} services={services} />
          <Providers>
            <div id="main-content" tabIndex={-1} className="outline-none">
              {children}
            </div>
          </Providers>
          <Footer pages={settings.pages} products={products} services={services} contact={contact} year={new Date().getFullYear()} />
          <WhatsAppFloat href={whatsappHref(contact.phone, contact.whatsapp_message)} />
          <LiveRefresh version={version} />
        </body>
      </html>
  );
}
