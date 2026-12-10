import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Fraunces, Figtree } from "next/font/google";
import { brandConfig } from "@/config/brand";
import { builtInAssessments } from "@/data/assessments/catalog";
import { AuthProvider } from "@/components/auth/AuthProvider";
import { ThemeProvider } from "@/components/theme-provider";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { LivingBackdrop } from "@/components/home/LivingBackdrop";
import "./globals.css";
import "./light-mobile.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#07050f" },
    { media: "(prefers-color-scheme: light)", color: "#f5f4f8" },
  ],
};

const figtree = Figtree({
  subsets: ["latin"],
  variable: "--font-figtree",
  display: "swap",
});

const display = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
  axes: ["opsz", "SOFT"],
});

const PUBLISHED_TEST_COUNT = builtInAssessments.length;

export const metadata: Metadata = {
  metadataBase: new URL(brandConfig.domain),
  title: {
    default: `${brandConfig.name} | Viral Tests: BDSM, Kink, IQ, Love & Compatibility`,
    template: `%s · ${brandConfig.name}`,
  },
  description: `Explore ${PUBLISHED_TEST_COUNT} free personality, intimacy, and relationship reflections. Save your results privately and choose what to share.`,
  keywords: [
    "SoulFlame",
    "soulflame",
    "soulflame test",
    "BDSM test",
    "The Freak Test (kinks)",
    "the freak test",
    "the kink test",
    "the sex toy test",
    "partner compatibility test",
    "love compatibility test",
    "IQ test",
    "friendship test",
    "love language test",
    "the racism/homophobia test",
    "the delusional standards test",
    "delusional standards test",
    "husband wife test",
    "would you rather (spicy) test",
    "icks test",
    "personality type test",
    "gay test",
    "couples test",
    "compatibility test",
    "personality quiz",
    "relationship assessments",
  ],
  authors: [{ name: brandConfig.name, url: brandConfig.domain }],
  creator: brandConfig.name,
  publisher: brandConfig.name,
  applicationName: brandConfig.name,
  category: "lifestyle",
  classification: "Personality, Love & Compatibility Discovery",
  alternates: {
    canonical: brandConfig.domain,
  },
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: brandConfig.domain,
    siteName: brandConfig.name,
    title: `${brandConfig.name} | Viral Tests: BDSM, Kink, IQ, Love & Compatibility`,
    description: `Explore ${PUBLISHED_TEST_COUNT} personality, intimacy, and relationship reflections, with private results and optional sharing.`,
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: `${brandConfig.name} - Viral Personality, Intimacy & Compatibility Tests`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${brandConfig.name} | Viral Tests: BDSM, Kink, IQ, Love & Compatibility`,
    description: `Explore ${PUBLISHED_TEST_COUNT} personality, intimacy, and relationship reflections, with private results and optional sharing.`,
    images: ["/og-image.png"],
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "16x16 32x32 48x48" },
      { url: "/icon-16.png", sizes: "16x16", type: "image/png" },
      { url: "/icon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icon-48.png", sizes: "48x48", type: "image/png" },
      { url: "/icon-96.png", sizes: "96x96", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    shortcut: [{ url: "/favicon.ico" }],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  manifest: "/manifest.webmanifest",
  verification: {
    ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
      ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
      : {}),
    ...(process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION
      ? { other: { "msvalidate.01": process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION } }
      : {}),
  },
};

const FEATURED_SCHEMA_ITEMS = [
  ...builtInAssessments.slice(0, 12).map((a) => ({
    name: a.title,
    url: `${brandConfig.domain}/assess/${a.slug}`,
  })),
  {
    name: "The Delusional Standards Test",
    url: `${brandConfig.domain}/standards`,
  },
];

const SCHEMA_ORG_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${brandConfig.domain}/#website`,
      url: `${brandConfig.domain}/`,
      name: brandConfig.name,
      alternateName: [
        `${brandConfig.name} Tests`,
        `${brandConfig.name} Compatibility`,
        `${brandConfig.name} Quizzes`,
      ],
      description:
        "Personality, love compatibility, kink, BDSM, and intimacy assessments for couples and individuals.",
      inLanguage: "en-US",
      publisher: { "@id": `${brandConfig.domain}/#organization` },
      potentialAction: {
        "@type": "SearchAction",
        target: `${brandConfig.domain}/explore?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@type": "Organization",
      "@id": `${brandConfig.domain}/#organization`,
      name: brandConfig.name,
      url: `${brandConfig.domain}/`,
      logo: {
        "@type": "ImageObject",
        url: `${brandConfig.domain}/icon-512.png`,
        width: 512,
        height: 512,
      },
    },
    {
      "@type": "ItemList",
      name: `Popular Tests on ${brandConfig.name}`,
      numberOfItems: FEATURED_SCHEMA_ITEMS.length,
      itemListElement: FEATURED_SCHEMA_ITEMS.map((item, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: item.name,
        url: item.url,
      })),
    },
  ],
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("between_us_theme");var next=(t==="light"||t==="dark")?t:"dark";var r=document.documentElement;r.setAttribute("data-theme",next);if(next==="dark"){r.classList.add("dark")}else{r.classList.remove("dark")}}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`dark ${figtree.variable} ${display.variable}`}
    >
      <body className="min-h-screen flex flex-col antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(SCHEMA_ORG_JSON_LD),
          }}
        />
        <Script id="between-us-theme-init" strategy="beforeInteractive">
          {THEME_INIT_SCRIPT}
        </Script>
        <ThemeProvider>
          <LivingBackdrop className="global-living-backdrop" moving={true} />
          <AuthProvider>
            <a href="#main-content" className="skip-link">
              Skip to content
            </a>
            <SiteHeader />
            <main id="main-content" tabIndex={-1} className="flex-1">
              {children}
            </main>
            <SiteFooter />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
