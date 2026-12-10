import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { brandConfig } from "@/config/brand";
import { scoreAssessmentSubmission } from "@/lib/assessment/scoring";
import { builtInAssessments, getAssessmentBySlug } from "@/data/assessments/catalog";
import { HomeExperience } from "@/components/home/HomeExperience";
import { TestCard } from "@/components/explore/TestCard";
import { standardsCard, summarizeAssessment } from "@/lib/assessment/catalog-summary";

export const metadata: Metadata = {
  title: `${brandConfig.name} | Free BDSM, Kink, Love, Personality & Compatibility Tests`,
  description: `Take ${builtInAssessments.length} free, private adult assessments — including the BDSM Test, The Freak Test (kinks), Red Flags Test, Partner Compatibility, and The Delusional Standards Calculator.`,
  alternates: {
    canonical: `${brandConfig.domain}/`,
  },
  openGraph: {
    title: `${brandConfig.name} | Free BDSM, Kink, Love, Personality & Compatibility Tests`,
    description: `Explore ${builtInAssessments.length} private personality, romance, intimacy, and partner compatibility tests with instant scoring and optional partner comparisons.`,
    url: `${brandConfig.domain}/`,
    siteName: brandConfig.name,
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: `${brandConfig.name} — Personality, Intimacy & Compatibility Tests` }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${brandConfig.name} | Free BDSM, Kink, Love, Personality & Compatibility Tests`,
    description: `Explore ${builtInAssessments.length} private personality, romance, intimacy, and partner compatibility tests with instant scoring.`,
    images: ["/og-image.png"],
  },
};

export default function HomePage() {
  const assessment = getAssessmentBySlug("emotional-availability-reflection")!;
  const example = (offset: number) => {
    const result = scoreAssessmentSubmission({
      assessment,
      resultId: "example",
      mode: "complete",
      perspective: "primary",
      createdAt: "2026-11-20T00:00:00Z",
      answers: Object.fromEntries(
        assessment.questions.map((q, index) => {
          const category = assessment.dimensions!.findIndex(
            (d) => d.key === q.sectionId,
          );
          const value = Math.max(
            1,
            Math.min(
              7,
              [6, 5, 4, 6, 3][category] +
                (index % 5 === 1 ? 1 : index % 5 === 4 ? -1 : 0) -
                offset,
            ),
          );
          return [
            q.id,
            {
              questionId: q.id,
              customValue: q.reverseScored ? 8 - value : value,
              updatedAt: "",
            },
          ];
        }),
      ),
    });
    return {
      archetype: result.profile.archetypeName,
      tagline: result.profile.archetypeTagline,
      answered: result.answeredCount,
      dimensions: result.radar.map((d) => ({
        key: d.dimension,
        label: d.label,
        score: d.score,
        shortLabel: assessment.dimensions?.find(
          (meta) => meta.key === d.dimension,
        )?.shortLabel,
      })),
    };
  };
  const featured = [
    "bdsm-power-dynamics-test",
    "sexual-interests-curiosity-map",
    "toys-tools-gear-preferences",
    "attachment-style-discovery",
    "love-affection-preferences",
    "long-term-dynamic-vision",
    "relationship-dealbreakers-boundaries",
    "big-five-personality-profile",
    "emotional-availability-reflection",
    "myers-briggs-type-test",
    "gay-lgbt-attraction-test",
    "bias-self-check",
  ]
    .map((slug) => getAssessmentBySlug(slug))
    .filter((a): a is NonNullable<typeof a> => Boolean(a));
  const homeFaqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: `Are ${brandConfig.name} tests free and private?`,
        acceptedAnswer: {
          "@type": "Answer",
          text: `Yes. All ${builtInAssessments.length} assessments and The Delusional Standards Calculator are free, require no account, keep answers private by default, and never send intimate responses to third-party AI providers.`,
        },
      },
      {
        "@type": "Question",
        name: "How can I compare compatibility results with my partner?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "After completing a supported test, you can send a private expiring partner invitation link or generate an offline SF1 summary compare code. Individual raw answers stay hidden unless mutually shared.",
        },
      },
      {
        "@type": "Question",
        name: "What tests are most popular on SoulFlame?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Top assessments include The BDSM Test, The Freak Test (kinks), The Red Flags Test, Partner Compatibility Test, The Love Language Test, The Sex Toy Test, Big Five Personality, and The Delusional Standards Test calculator.",
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeFaqJsonLd) }}
      />
      <HomeExperience example={example(0)} partner={example(1)}>
        <section className="home-start" aria-labelledby="home-start-title">
          <div className="section-heading">
            <div>
              <h2 id="home-start-title" className="font-display">
                Which test are you actually curious about?
              </h2>
              <p>
                The BDSM test, The Freak Test (kinks), the partner compatibility test, the personality type test, the gay test, the racism/homophobia test, and The Delusional Standards Test calculator. Every test includes the full question set.
              </p>
            </div>
            <Link href="/explore" className="text-link">
              Explore all {builtInAssessments.length} tests <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>
          <div className="home-start-grid">
            <TestCard assessment={standardsCard} href="/standards" featured />
            {featured.map((a) => (
              <TestCard key={a.slug} assessment={summarizeAssessment(a)} />
            ))}
          </div>
        </section>
      </HomeExperience>
    </>
  );
}
