import type { Metadata } from "next";
import { CompareClient } from "@/components/compare/CompareClient";
import { brandConfig } from "@/config/brand";

export const metadata: Metadata = {
  title: `Compare Profiles & Relationship Compatibility | ${brandConfig.name}`,
  description:
    "Compare your interests with sourced population research, see community averages, and review past test attempts.",
  keywords: [
    "compatibility test",
    "compare tests",
    "partner compare",
    "kink compatibility compare",
    "love language comparison",
    "SoulFlame compare",
  ],
  alternates: {
    canonical: `${brandConfig.domain}/compare`,
  },
  openGraph: {
    title: `Compare Profiles & Relationship Compatibility | ${brandConfig.name}`,
    description:
      "Explore population research, community averages, offline SF1 partner compare codes, and your result history.",
    url: `${brandConfig.domain}/compare`,
    siteName: brandConfig.name,
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: `${brandConfig.name} — Compare Results` }],
  },
  twitter: {
    card: "summary_large_image",
    title: `Compare Profiles & Relationship Compatibility | ${brandConfig.name}`,
    description:
      "Explore population research, community averages, partner compare codes, and your result history.",
    images: ["/og-image.png"],
  },
};

export default function ComparePage() {
  return <CompareClient />;
}
