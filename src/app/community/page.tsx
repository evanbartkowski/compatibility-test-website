import type { Metadata } from "next";
import { CommunityInsightsClient } from "@/components/community/CommunityInsightsClient";

import { brandConfig } from "@/config/brand";
import {
  getGlobalCommunityAggregates,
  getCommunityReadiness,
} from "@/lib/server/store";

export const metadata: Metadata = {
  title: `Community Trends & Desire Statistics | ${brandConfig.name}`,
  description: `Explore anonymous, opted-in desire and relationship statistics with privacy thresholds on ${brandConfig.name}.`,
  alternates: {
    canonical: `${brandConfig.domain}/community`,
  },
  openGraph: {
    title: `Community Trends & Desire Statistics | ${brandConfig.name}`,
    description: `Explore anonymous, opted-in desire and relationship statistics on ${brandConfig.name}.`,
    url: `${brandConfig.domain}/community`,
    siteName: brandConfig.name,
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: `${brandConfig.name} — Community Insights` }],
  },
  twitter: {
    card: "summary_large_image",
    title: `Community Trends & Desire Statistics | ${brandConfig.name}`,
    description: `Explore anonymous, opted-in desire and relationship statistics on ${brandConfig.name}.`,
    images: ["/og-image.png"],
  },
};

export default function CommunityPage() {
  const slug = "attachment-style-discovery";
  const initial = getGlobalCommunityAggregates({
    assessmentSlug: slug,
    mode: "complete",
    includeSyntheticDemo: false,
  });

  const readiness = getCommunityReadiness("complete");

  return (
    <CommunityInsightsClient
      initialData={{
        assessmentSlug: slug,
        eligibleCohortParticipants: initial?.eligibleCohortParticipants ?? 0,
        suppressedByPrivacyThreshold:
          initial?.suppressedByPrivacyThreshold ?? true,
        minimumThreshold: brandConfig.communityMinimumThreshold,
        realOptedInCount: initial?.realOptedInCount ?? 0,
        isSyntheticDemo: false,
        questions: initial?.questions ?? [],
        readiness,
      }}
    />
  );
}
