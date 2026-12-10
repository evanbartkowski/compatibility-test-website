import { Suspense } from "react";
import type { Metadata } from "next";
import { ExploreCatalogClient } from "@/components/explore/ExploreCatalogClient";
import { brandConfig } from "@/config/brand";
import { listPublishedAssessments } from "@/lib/server/store";
import { summarizeAssessment } from "@/lib/assessment/catalog-summary";

export const metadata: Metadata = {
  title: `Explore Viral Tests | ${brandConfig.name}`,
  description: `Take the viral BDSM test, The Freak Test (kinks), sex toy test, partner compatibility test, IQ test, friendship test, love language test, the racism/homophobia test, the delusional standards test, and deep assessments on ${brandConfig.name}.`,
  keywords: [
    "SoulFlame tests",
    "BDSM test",
    "The Freak Test (kinks)",
    "the freak test",
    "the sex toy test",
    "partner compatibility test",
    "would you rather (spicy) test",
    "IQ test",
    "friendship test",
    "love language test",
    "the racism/homophobia test",
    "the delusional standards test",
    "delusional standards test",
    "husband wife test",
    "icks test",
    "compatibility test",
    "relationship quiz",
  ],
  alternates: {
    canonical: `${brandConfig.domain}/explore`,
  },
  openGraph: {
    title: `Explore Viral Tests | ${brandConfig.name}`,
    description: `Take the viral BDSM test, The Freak Test (kinks), sex toy test, partner compatibility test, IQ test, friendship test, and relationship assessments on ${brandConfig.name}.`,
    url: `${brandConfig.domain}/explore`,
    siteName: brandConfig.name,
    images: ["/og-image.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: `Explore Viral Tests | ${brandConfig.name}`,
    description: `Take the viral BDSM test, The Freak Test (kinks), sex toy test, partner compatibility test, IQ test, friendship test, and relationship assessments on ${brandConfig.name}.`,
    images: ["/og-image.png"],
  },
};

export default function ExplorePage() {
  const summaries = listPublishedAssessments()
    .filter((a) => a.status === "published")
    .map(summarizeAssessment);

  const exploreJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: `Explore Tests | ${brandConfig.name}`,
        url: `${brandConfig.domain}/explore`,
        description: `Browse all ${summaries.length} personality, romance, intimacy, BDSM, kink, and couples compatibility tests on ${brandConfig.name}.`,
        isPartOf: { "@id": `${brandConfig.domain}/#website` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${brandConfig.domain}/` },
          { "@type": "ListItem", position: 2, name: "Explore Tests", item: `${brandConfig.domain}/explore` },
        ],
      },
      {
        "@type": "ItemList",
        name: `${brandConfig.name} Assessment Library`,
        numberOfItems: summaries.length + 1,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "The Delusional Standards Test",
            url: `${brandConfig.domain}/standards`,
          },
          ...summaries.map((item, idx) => ({
            "@type": "ListItem",
            position: idx + 2,
            name: item.title,
            url: `${brandConfig.domain}/assess/${item.slug}`,
          })),
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(exploreJsonLd) }}
      />
      <Suspense fallback={<div className="site-shell py-12" />}>
        <ExploreCatalogClient initialAssessments={summaries} />
      </Suspense>
    </>
  );
}
