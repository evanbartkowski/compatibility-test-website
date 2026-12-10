import type {
  AssessmentDefinition,
  QuestionDefinition,
} from "@/lib/assessment/types";
import { publishCandidRevision } from "./index";
import { deepPersonalityBanks } from "./deep-core-personality";
import {
  deepLongTermVisionBank,
  deepRelationshipBanks,
} from "./deep-core-relationships";

const deepCoreBanks: Record<string, Record<string, string[]>> = {
  ...deepPersonalityBanks,
  ...deepRelationshipBanks,
};

const refinedHooks: Record<string, string> = {
  "big-five-personality-profile":
    "Explore how you recognize patterns, reason through complex choices, weigh evidence, and stay composed under pressure. Reflective exercise, not a clinical IQ score.",
  "emotional-availability-reflection":
    "Explore emotional awareness, selective vulnerability, loyalty, reciprocity, and sustainable boundaries in close friendships.",
  "attachment-style-discovery":
    "Map emotional security, reassurance triggers, independence, trust repair, sexual chemistry, and long term partner priorities.",
  "love-affection-preferences":
    "Discover how you both give and receive verbal appreciation, undivided presence, practical care, physical comfort, and thoughtful romantic gestures.",
  "conflict-communication-personality":
    "Examine subtle defensive habits, avoidance, reactivity, accountability, and repair patterns under relationship stress.",
  "relationship-dealbreakers-boundaries":
    "Separate mild surface turn offs from non negotiable boundaries around attentiveness, privacy, life alignment, shared effort, and personal growth.",
  "long-term-dynamic-vision":
    "Compare what you want and naturally offer in a long term partnership across intimacy, shared roles, everyday life, adaptability, and independence.",
};

const refinedSectionLabels: Record<string, Record<string, string>> = {
  "big-five-personality-profile": {
    openness: "Pattern & Adaptive Thinking",
    conscientiousness: "Precision & Follow-Through",
    extraversion: "Verbal Clarity & Perspective",
    agreeableness: "Critical Reasoning & Humility",
    stress_sensitivity: "Composure Under Pressure",
  },
  "emotional-availability-reflection": {
    awareness: "Reading Friends & Self-Honesty",
    openness: "Vulnerability & Honest Talk",
    presence: "Showing Up & Listening",
    reciprocity: "Loyalty & Shared Effort",
    capacity: "Emotional Bandwidth & Boundaries",
  },
  "attachment-style-discovery": {
    reassurance: "Reassurance & Uncertainty",
    closeness: "Everyday Closeness & Bonding",
    autonomy: "Autonomy & Personal Freedom",
    trust: "Trust, Honesty & Repair",
    direct_needs: "Directness & Unspoken Needs",
    sexual_desire: "Desire & Responsive Spark",
    sexual_chemistry: "Chemistry, Pacing & Touch",
    sexual_communication: "Intimate Honesty & Aftercare",
    partner_priorities: "Long-Term Partner Standards",
  },
  "love-affection-preferences": {
    appreciation: "Words of Appreciation",
    shared_attention: "Undivided Presence",
    practical_care: "Practical Care & Support",
    comfort: "Physical Warmth & Touch",
    playful_connection: "Thoughtful Gestures & Romance",
  },
  "relationship-dealbreakers-boundaries": {
    reliability: "Attentiveness & Mutual Care",
    autonomy_privacy: "Privacy & Social Respect",
    future_alignment: "Life & Values Alignment",
    shared_responsibility: "Shared Effort & Mental Load",
    growth: "Personal Standards & Growth",
  },
  "long-term-dynamic-vision": {
    rhythm: "Lasting Passion & Intimacy",
    roles: "Fair Roles & Shared Decisions",
    ordinary: "Everyday Warmth & Teamwork",
    flexibility: "Growing Through Change",
    independence: "Devotion & Personal Freedom",
  },
};

export const deeplyRevisedCoreSlugs = new Set(Object.keys(deepCoreBanks));
export const deeplyRevisedIntimacySlugs = new Set(["long-term-dynamic-vision"]);

/**
 * Publishes materially deepened v7.0.0 (core) and v4.0.0 (long-term vision) banks
 * with fresh question IDs while leaving prior v6.0.0 / v3.0.0 banks archived intact.
 */
export function publishDeepRevision(
  previous: AssessmentDefinition,
): AssessmentDefinition {
  const base = publishCandidRevision(previous);
  const slug = base.slug;

  if (!deeplyRevisedCoreSlugs.has(slug) && !deeplyRevisedIntimacySlugs.has(slug)) {
    return base;
  }

  const a = structuredClone(base);
  const isIntimacySuite = a.collection === "intimacy-suite";
  a.version = isIntimacySuite ? "4.0.0" : "7.0.0";
  a.id = `${a.slug}-v${isIntimacySuite ? 4 : 7}`;
  a.editorialRevision = "nuance-2026-12";
  a.futureExtensibilityNote =
    "Psychologically nuanced, situationally grounded items with versioned IDs. Earlier v6/v3 answers remain pinned to their archived definitions.";

  if (refinedHooks[slug]) {
    a.audienceNote = refinedHooks[slug];
    a.purpose = refinedHooks[slug];
    a.marketingBlurb = refinedHooks[slug];
  }

  const sectionMap = refinedSectionLabels[slug];
  if (sectionMap) {
    for (const s of a.sections) {
      if (sectionMap[s.id]) s.title = sectionMap[s.id];
    }
    for (const d of a.dimensions || []) {
      if (sectionMap[d.key]) d.label = sectionMap[d.key];
    }
    a.discoverPoints = a.sections.map((s) => s.title);
  }

  const revision = isIntimacySuite ? "rev4" : "rev7";
  let order = 0;

  if (!isIntimacySuite) {
    const bank = deepCoreBanks[slug];
    a.questions = a.sections.flatMap((section) => {
      const prototype = base.questions.find((q) => q.sectionId === section.id)!;
      const statements = bank[section.id];
      if (!statements) {
        throw new Error(`Missing deep core bank: ${slug}/${section.id}`);
      }
      return statements.map((statement, index): QuestionDefinition => {
        const prompt = statement.replace(/^!/, "");
        return {
          ...prototype,
          id: `${revision}-${section.id}-${index + 1}`,
          order: ++order,
          sectionTitle: section.title,
          prompt,
          partnerPrompt: prompt,
          helperText:
            "Rate how closely this reflects your actual behavior and reactions, not how you wish you felt. Skip is always a valid answer.",
          quickDiscovery: index < 2,
          reverseScored: statement.startsWith("!"),
          dimensionWeights: { [section.id]: 1 },
          editorialNote:
            "Nuanced behavioral situation; reverse-scored items align to the stated dimension direction.",
        };
      });
    });
  } else {
    a.questions = a.sections.flatMap((section) => {
      const prototype = base.questions.find((q) => q.sectionId === section.id)!;
      const pairs = deepLongTermVisionBank[section.id];
      if (!pairs) {
        throw new Error(`Missing deep long-term vision bank: ${section.id}`);
      }
      return pairs.flatMap((pair, index) =>
        (["receive", "offer"] as const).map(
          (role, side): QuestionDefinition => ({
            ...prototype,
            id: `${revision}-${section.id}-${index + 1}-${role}`,
            order: ++order,
            sectionTitle: section.title,
            prompt: pair[side],
            partnerPrompt: pair[side],
            helperText:
              "Rate how much this matters to you. Wanting it from a partner and naturally offering it yourself are rated separately.",
            quickDiscovery: index === 0,
            intimacyRole: role,
            directionality: role === "receive" ? "receive_give" : "give_receive",
            complementaryPartnerId: `${revision}-${section.id}-${index + 1}-${role === "receive" ? "offer" : "receive"}`,
            topicTags: [a.slug, section.id, role, `role:${section.id}`],
            dimensionWeights: { [section.id]: 1 },
            editorialNote:
              "Paired receive/offer long-term partnership item; receiving and offering remain independent channels.",
          }),
        ),
      );
    });
  }

  const quick = a.questions.filter((q) => q.quickDiscovery).length;
  a.estimatedMinutesQuick = Math.ceil((quick * (isIntimacySuite ? 24 : 15)) / 60);
  a.estimatedMinutesComplete = Math.ceil(
    (a.questions.length * (isIntimacySuite ? 24 : 15)) / 60,
  );
  a.quickDescription = `${quick} questions sample every category.`;
  a.deepDescription = `${a.questions.length} distinct questions explore ${a.sections.map((s) => s.title.toLowerCase()).join(", ")}.`;

  return a;
}
