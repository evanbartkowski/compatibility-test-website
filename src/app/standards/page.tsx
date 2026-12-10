import type { Metadata } from "next";
import { brandConfig } from "@/config/brand";
import { StandardsCalculator } from "@/components/standards/StandardsCalculator";

const PAGE_URL = `${brandConfig.domain}/standards`;

export const metadata: Metadata = {
  title: `The Delusional Standards Test — Dating Reality Calculator | ${brandConfig.name}`,
  description:
    "Calculate what share of adult men or women actually match your age, height, income, relationship status, and lifestyle standards using transparent population estimates.",
  keywords: [
    "the delusional standards test",
    "delusional standards calculator",
    "dating standards calculator",
    "female delusion calculator",
    "male delusion calculator",
    "partner height income calculator",
    "dating reality check",
    "SoulFlame standards test",
  ],
  alternates: {
    canonical: PAGE_URL,
  },
  openGraph: {
    title: `The Delusional Standards Test | ${brandConfig.name}`,
    description:
      "See what percentage of adult men or women match the age, height, income, and lifestyle filters you set.",
    url: PAGE_URL,
    siteName: brandConfig.name,
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: `The Delusional Standards Test — ${brandConfig.name}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `The Delusional Standards Test | ${brandConfig.name}`,
    description:
      "See what share of adult men or women match the age, height, income, and lifestyle filters you set.",
    images: ["/og-image.png"],
  },
};

const STANDARDS_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      name: "The Delusional Standards Test",
      url: PAGE_URL,
      applicationCategory: "LifestyleApplication",
      operatingSystem: "Any",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      description:
        "Interactive dating standards calculator estimating what share of adults match your age, height, income, and lifestyle preferences.",
      isPartOf: { "@id": `${brandConfig.domain}/#website` },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${brandConfig.domain}/` },
        { "@type": "ListItem", position: 2, name: "Explore Tests", item: `${brandConfig.domain}/explore` },
        { "@type": "ListItem", position: 3, name: "The Delusional Standards Test", item: PAGE_URL },
      ],
    },
    {
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "How does The Delusional Standards Test calculate my match percentage?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "It combines demographic filters like age range, minimum height, income bracket, and relationship status with transparent U.S. adult population distributions, including an expandable methodology note.",
          },
        },
      ],
    },
  ],
};

export default function StandardsPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(STANDARDS_JSON_LD) }}
      />
      <StandardsCalculator />
    </>
  );
}
