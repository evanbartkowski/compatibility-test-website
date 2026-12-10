import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { consolidatedSlugRedirects } from "@/data/assessments/curated";
import { brandConfig } from "@/config/brand";
import { resolveAssessment } from "@/lib/server/store";
import { AssessmentRunner } from "@/components/assessment/AssessmentRunner";
import { builtInAssessments } from "@/data/assessments/catalog";

export const dynamic = "force-static";

export function generateStaticParams() {
  return builtInAssessments.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const assessment = resolveAssessment(slug);
  if (!assessment || assessment.status !== "published") {
    return { title: `Assessment Not Found | ${brandConfig.name}` };
  }
  const canonicalUrl = `${brandConfig.domain}/assess/${assessment.slug}`;
  const title = `${assessment.title} | ${brandConfig.name}`;
  const description = `${assessment.marketingBlurb || assessment.audienceNote} Take the free, candid ${assessment.title} on ${brandConfig.name}.`;
  return {
    title,
    description,
    keywords: [
      assessment.title,
      assessment.shortTitle,
      `${assessment.shortTitle} quiz`,
      `${brandConfig.name} test`,
      "compatibility test",
      "relationship assessment",
      assessment.category,
      ...assessment.sections.slice(0, 5).map((s) => s.title),
    ],
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: brandConfig.name,
      type: "website",
      images: [
        {
          url: "/og-image.png",
          width: 1200,
          height: 630,
          alt: `${assessment.title} - ${brandConfig.name}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/og-image.png"],
    },
  };
}

export default async function AssessPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const assessment = resolveAssessment(slug);
  if (!assessment && Object.hasOwn(consolidatedSlugRedirects, slug)) {
    redirect(`/assess/${consolidatedSlugRedirects[slug]}`);
  }

  if (
    !assessment ||
    assessment.status !== "published" ||
    assessment.questions.length === 0
  ) {
    notFound();
  }

  const previous =
    assessment.version === "4.0.0"
      ? resolveAssessment(assessment.slug, "3.0.0")
      : undefined;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        name: `${assessment.title} | ${brandConfig.name}`,
        url: `${brandConfig.domain}/assess/${assessment.slug}`,
        description: assessment.marketingBlurb || assessment.audienceNote,
        isPartOf: { "@id": `${brandConfig.domain}/#website` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${brandConfig.domain}/` },
          { "@type": "ListItem", position: 2, name: "Explore Tests", item: `${brandConfig.domain}/explore` },
          { "@type": "ListItem", position: 3, name: assessment.title, item: `${brandConfig.domain}/assess/${assessment.slug}` },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: [
          {
            "@type": "Question",
            name: `How long does ${assessment.title} take?`,
            acceptedAnswer: {
              "@type": "Answer",
              text: `${assessment.title} includes ${assessment.questions.length} full questions and takes roughly ${assessment.estimatedMinutesComplete} minutes. Your progress saves automatically in your browser.`,
            },
          },
          {
            "@type": "Question",
            name: `Are my answers on ${assessment.title} private?`,
            acceptedAnswer: {
              "@type": "Answer",
              text: `Yes. Answers are private by default, require no account, are scored without third-party AI tools, and are never exposed to a partner without your explicit consent.`,
            },
          },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <AssessmentRunner
        assessment={assessment}
        previousDraftVersion={
          previous
            ? {
                version: previous.version,
                quickIds: previous.questions
                  .filter((q) => q.quickDiscovery)
                  .map((q) => q.id),
                completeIds: previous.questions.map((q) => q.id),
              }
            : undefined
        }
        initialCommunityOptIn={false}
      />
    </>
  );
}
