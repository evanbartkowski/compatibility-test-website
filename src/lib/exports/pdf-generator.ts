import {
  PDFDocument,
  StandardFonts,
  rgb,
  type PDFFont,
  type PDFPage,
} from "pdf-lib";
import { brandConfig } from "@/config/brand";
import { getCategoryTheme } from "@/lib/assessment/category-themes";
import { buildPersonalizedAnalysis } from "@/lib/assessment/personalized-analysis";
import type {
  CompatibilityReport,
  ScoredAssessmentResult,
} from "@/lib/assessment/types";

function sanitizeWinAnsi(input: string): string {
  return (input || "")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\u2026/g, "...")
    .replace(/\u2265/g, ">=")
    .replace(/\u2264/g, "<=")
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, " ");
}

function wrapText(
  text: string,
  font: PDFFont,
  size: number,
  maxWidth: number,
): string[] {
  const safe = sanitizeWinAnsi(text);
  const words = safe.split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = words[0];
  for (let i = 1; i < words.length; i++) {
    const candidate = `${current} ${words[i]}`;
    if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  lines.push(current);
  return lines;
}

class PdfWriter {
  private doc: PDFDocument;
  private page!: PDFPage;
  private y = 740;
  private serif!: PDFFont;
  private sans!: PDFFont;
  private sansBold!: PDFFont;
  private primaryRgb: [number, number, number];
  private secondaryRgb: [number, number, number];
  private categoryLabel: string;

  constructor(
    doc: PDFDocument,
    theme?: {
      primaryRgb?: [number, number, number];
      secondaryRgb?: [number, number, number];
      categoryLabel?: string;
    },
  ) {
    this.doc = doc;
    this.primaryRgb = theme?.primaryRgb ?? [0.46, 0.26, 0.82];
    this.secondaryRgb = theme?.secondaryRgb ?? [0.85, 0.17, 0.45];
    this.categoryLabel = theme?.categoryLabel ?? "Private Self-Discovery";
  }

  async init() {
    this.serif = await this.doc.embedFont(StandardFonts.HelveticaBold);
    this.sans = await this.doc.embedFont(StandardFonts.Helvetica);
    this.sansBold = await this.doc.embedFont(StandardFonts.HelveticaBold);
    this.addPage();
  }

  addPage() {
    this.page = this.doc.addPage([612, 792]);
    this.y = 716;
    // Deep obsidian SoulFlame branded header bar
    this.page.drawRectangle({
      x: 0,
      y: 746,
      width: 612,
      height: 46,
      color: rgb(0.05, 0.04, 0.09),
    });
    // Signature 3-segment violet / rose / cyan trim band
    this.page.drawRectangle({
      x: 0,
      y: 743,
      width: 215,
      height: 3,
      color: rgb(0.66, 0.33, 0.97),
    });
    this.page.drawRectangle({
      x: 215,
      y: 743,
      width: 215,
      height: 3,
      color: rgb(0.96, 0.25, 0.44),
    });
    this.page.drawRectangle({
      x: 430,
      y: 743,
      width: 182,
      height: 3,
      color: rgb(0.13, 0.83, 0.93),
    });
    this.page.drawText(sanitizeWinAnsi(brandConfig.name.toUpperCase()), {
      x: 52,
      y: 764,
      size: 10.5,
      font: this.sansBold,
      color: rgb(0.95, 0.93, 1),
    });
    const subtitle = sanitizeWinAnsi(
      `${this.categoryLabel}  |  Private Report`,
    );
    this.page.drawText(subtitle, {
      x: 560 - this.sans.widthOfTextAtSize(subtitle, 8.5),
      y: 765,
      size: 8.5,
      font: this.sans,
      color: rgb(0.76, 0.72, 0.88),
    });
  }

  drawCalloutCard(title: string, body: string) {
    const bodyLines = wrapText(body, this.sans, 9.5, 482);
    const height = 28 + bodyLines.length * 13.5 + 10;
    this.ensureSpace(height + 12);
    const top = this.y;
    const bottom = top - height;
    this.page.drawRectangle({
      x: 52,
      y: bottom,
      width: 508,
      height,
      color: rgb(0.96, 0.95, 0.99),
      borderColor: rgb(0.86, 0.83, 0.93),
      borderWidth: 0.6,
    });
    this.page.drawRectangle({
      x: 52,
      y: bottom,
      width: 3.5,
      height,
      color: rgb(...this.primaryRgb),
    });
    this.page.drawText(sanitizeWinAnsi(title), {
      x: 66,
      y: top - 18,
      size: 10.5,
      font: this.sansBold,
      color: rgb(...this.primaryRgb),
    });
    let lineY = top - 34;
    for (const line of bodyLines) {
      this.page.drawText(line, {
        x: 66,
        y: lineY,
        size: 9.5,
        font: this.sans,
        color: rgb(0.18, 0.15, 0.22),
      });
      lineY -= 13.5;
    }
    this.y = bottom - 14;
  }

  ensureSpace(heightNeeded: number) {
    if (this.y - heightNeeded < 64) {
      this.addPage();
    }
  }

  drawHeading(text: string, size = 20) {
    const lines = wrapText(text, this.serif, size, 508);
    this.ensureSpace(lines.length * (size + 5) + 12);
    for (const line of lines) {
      this.page.drawText(line, {
        x: 52,
        y: this.y,
        size,
        font: this.serif,
        color: rgb(0.14, 0.1, 0.12),
      });
      this.y -= size + 5;
    }
    this.y -= 4;
  }

  drawSubheading(text: string) {
    this.ensureSpace(26);
    this.page.drawText(sanitizeWinAnsi(text), {
      x: 52,
      y: this.y,
      size: 12,
      font: this.sansBold,
      color: rgb(...this.primaryRgb),
    });
    this.y -= 18;
  }

  drawParagraph(text: string, size = 10, muted = false) {
    const lines = wrapText(text, this.sans, size, 508);
    this.ensureSpace(lines.length * (size + 4) + 6);
    const color = muted ? rgb(0.42, 0.36, 0.39) : rgb(0.18, 0.15, 0.17);
    for (const line of lines) {
      this.page.drawText(line, {
        x: 52,
        y: this.y,
        size,
        font: this.sans,
        color,
      });
      this.y -= size + 4;
    }
    this.y -= 6;
  }

  drawScoreRow(label: string, scoreText: string, pct: number | null) {
    const labelLines = wrapText(label, this.sansBold, 10, 350);
    this.ensureSpace(labelLines.length * 14 + 20);
    const rowTop = this.y;
    for (const line of labelLines) {
      this.page.drawText(line, {
        x: 52,
        y: this.y,
        size: 10,
        font: this.sansBold,
        color: rgb(0.18, 0.15, 0.23),
      });
      this.y -= 14;
    }
    const safeScore = sanitizeWinAnsi(scoreText);
    this.page.drawText(safeScore, {
      x: 560 - this.sansBold.widthOfTextAtSize(safeScore, 10),
      y: rowTop,
      size: 10,
      font: this.sansBold,
      color: rgb(0.44, 0.25, 0.78),
    });
    this.y -= 9;
    this.page.drawRectangle({
      x: 52,
      y: this.y,
      width: 508,
      height: 5,
      color: rgb(0.92, 0.91, 0.96),
    });
    if (pct !== null && pct > 0) {
      this.page.drawRectangle({
        x: 52,
        y: this.y,
        width: Math.max(4, Math.min(508, (pct / 100) * 508)),
        height: 5,
        color: pct >= 70 ? rgb(...this.secondaryRgb) : rgb(...this.primaryRgb),
      });
    }
    this.y -= 15;
  }

  drawFooterNote(text: string) {
    const pages = this.doc.getPages();
    const safe = sanitizeWinAnsi(text);
    pages.forEach((pg, idx) => {
      pg.drawLine({
        start: { x: 52, y: 46 },
        end: { x: 560, y: 46 },
        thickness: 0.5,
        color: rgb(0.81, 0.79, 0.87),
      });
      const lines = wrapText(safe, this.sans, 7, 425).slice(0, 2);
      lines.forEach((line, i) =>
        pg.drawText(line, {
          x: 52,
          y: 32 - i * 9,
          size: 7,
          font: this.sans,
          color: rgb(0.4, 0.38, 0.45),
        }),
      );
      pg.drawText("Page " + (idx + 1) + " of " + pages.length, {
        x: 502,
        y: 32,
        size: 8,
        font: this.sans,
        color: rgb(0.4, 0.38, 0.45),
      });
    });
  }
}

export async function generateResultPdf(
  result: ScoredAssessmentResult,
  options?: { includeQaSummary?: boolean },
): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const catTheme = getCategoryTheme(result.assessmentCategory);
  const writer = new PdfWriter(doc, {
    primaryRgb: catTheme.pdfRgbPrimary,
    secondaryRgb: catTheme.pdfRgbSecondary,
    categoryLabel: catTheme.label,
  });
  await writer.init();

  writer.drawHeading(`${result.assessmentTitle} - Personal Report`, 22);
  writer.drawParagraph(
    `Result Archetype: ${result.profile.archetypeName} | Answered ${result.answeredCount}/${result.totalEligibleInMode} (${result.coveragePercent}%) | Completed ${result.createdAt.slice(0, 10)}`,
    9.5,
    true,
  );
  writer.drawCalloutCard(
    `Your Archetype: ${result.profile.archetypeName}`,
    result.profile.summaryParagraph,
  );

  const personalized = buildPersonalizedAnalysis(result);
  if (personalized.subDimensions.length > 0) {
    writer.drawCalloutCard(
      "Personalized Pattern & Recommendation",
      `${personalized.strongestPattern.text} ${personalized.interestingContrast.text} Recommendation: ${personalized.personalRecommendation}`,
    );
  }

  if (result.whatYouAreInto) {
    writer.drawSubheading(
      result.whatYouAreInto.headline || "What You Are Into",
    );
    if (result.whatYouAreInto.roleOrDynamicLean) {
      writer.drawParagraph(
        `Role & Dynamic Lean: ${result.whatYouAreInto.roleOrDynamicLean.label} - ${result.whatYouAreInto.roleOrDynamicLean.detail}`,
        9.5,
      );
    }
    if (result.whatYouAreInto.coreTurnOns.length > 0) {
      writer.drawParagraph("Core Turn-Ons & Anchors:", 9.5);
      for (const item of result.whatYouAreInto.coreTurnOns.slice(0, 8)) {
        const dimNote =
          item.linkedDimensions.length > 0
            ? ` [${item.linkedDimensions.map((d) => d.label).join(", ")}]`
            : "";
        writer.drawParagraph(
          `- ${item.shortLabel}: ${item.answerLabel}${dimNote}`,
          9,
        );
      }
    }
    if (result.whatYouAreInto.wantMoreOf.length > 0) {
      writer.drawParagraph("High Desire / Want More Of:", 9.5);
      for (const item of result.whatYouAreInto.wantMoreOf.slice(0, 5)) {
        writer.drawParagraph(
          `- ${item.shortLabel} (${item.detail || item.answerLabel})`,
          9,
        );
      }
    }
    if (result.whatYouAreInto.curiousExplorations.length > 0) {
      writer.drawParagraph("Curious To Explore:", 9.5);
      for (const item of result.whatYouAreInto.curiousExplorations.slice(
        0,
        5,
      )) {
        writer.drawParagraph(`- ${item.shortLabel}`, 9);
      }
    }
  }

  writer.drawSubheading("Dimension Scores");
  for (const dim of result.radar) {
    writer.drawScoreRow(
      dim.label,
      dim.answeredCount ? `${dim.score} / 100` : "Not measured",
      dim.answeredCount ? dim.score : null,
    );
  }

  for (const dim of result.radar.filter(d => d.answeredCount > 0 && d.interpretation)) {
    writer.drawSubheading(`${dim.label} - Category Detail`);
    writer.drawParagraph(`${dim.answeredCount} of ${dim.eligibleCount} category statements answered. ${dim.answeredCount < 3 ? "Tentative reading with limited answers." : "An exploratory reading, not a diagnostic result."}`, 9);
    writer.drawParagraph(dim.interpretation!.meaning, 10);
    writer.drawParagraph(`A tension to notice: ${dim.interpretation!.possibleTradeoff}`, 9.5);
    writer.drawParagraph(`Something to try: ${dim.interpretation!.experiment}`, 9.5);
    writer.drawParagraph(`Reflection: ${dim.interpretation!.reflection}`, 9.5);
  }

  if (result.dimensionInteractions && result.dimensionInteractions.length > 0) {
    writer.drawSubheading("How Your Scores Connect");
    for (const inter of result.dimensionInteractions) {
      writer.drawParagraph(`${inter.title}: ${inter.summary}`, 9.5);
    }
  }

  if (result.dualChannelScores && result.dualChannelScores.length > 0) {
    writer.drawSubheading("Receiving vs. Expressing Balance");
    for (const ch of result.dualChannelScores) {
      writer.drawScoreRow(
        `${ch.label} (Need ${ch.receiveOrNeedScore} vs Offer ${ch.expressOrOfferScore})`,
        `Gap ${ch.gap}`,
        ch.receiveOrNeedScore,
      );
    }
  }

  if (result.priorityRanking && result.priorityRanking.length > 0) {
    writer.drawSubheading("Top Ranked Priorities & Non-Negotiables");
    for (const pr of result.priorityRanking.slice(0, 10)) {
      writer.drawParagraph(
        `#${pr.rank} ${pr.label} (${pr.tier.toUpperCase()} - ${pr.score}/100)`,
        9.5,
      );
    }
  }

  writer.drawSubheading("Key Personalized Insights");
  for (const ins of result.groundedInsights) {
    writer.drawParagraph(`- ${ins}`, 9.5);
  }

  if (result.unmetPreferences.length > 0) {
    writer.drawSubheading("High-Desire, Low-Frequency Opportunities");
    for (const u of result.unmetPreferences.slice(0, 6)) {
      writer.drawParagraph(`- ${u.message}`, 9.5);
    }
  }

  if (result.buckets.firmBoundaries.length > 0) {
    writer.drawSubheading(
      "Explicit Firm Boundaries (Protected Private Anchor)",
    );
    for (const b of result.buckets.firmBoundaries) {
      writer.drawParagraph(`- ${b.prompt}`, 9.5);
    }
  }

  if (
    options?.includeQaSummary &&
    result.qaSummary &&
    result.qaSummary.length > 0
  ) {
    writer.addPage();
    writer.drawHeading("Question & Answer Record", 18);
    for (const row of result.qaSummary) {
      writer.drawParagraph(`[${row.sectionTitle}] ${row.prompt}`, 9.5);
      writer.drawParagraph(
        `Response: ${row.answerLabel}${row.firmBoundary ? " (Firm Boundary)" : ""}`,
        9,
        true,
      );
    }
  }

  writer.drawFooterNote(`${result.profile.disclaimer}`);
  return await doc.save();
}

export async function generateCompatibilityPdf(
  report: CompatibilityReport,
): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const catTheme = getCategoryTheme("compatibility");
  const writer = new PdfWriter(doc, {
    primaryRgb: catTheme.pdfRgbPrimary,
    secondaryRgb: catTheme.pdfRgbSecondary,
    categoryLabel: "Couples Compatibility",
  });
  await writer.init();

  writer.drawHeading(`${report.assessmentTitle} - Couples Compatibility`, 22);
  writer.drawCalloutCard(
    `Overall Alignment: ${report.overallScore}/100 (${report.label})`,
    `Measured across ${report.bothAnsweredCount} of ${report.totalEligibleCount} matched pairs (${report.coveragePercent}% coverage) on ${report.createdAt.slice(0, 10)}. ${report.disclaimer}`,
  );
  if (report.fundamentalIncompatibilities?.length) {
    writer.drawCalloutCard(
      "Important Watchpoints Kept Visible",
      report.fundamentalIncompatibilities
        .map((f) => `${f.topic}: ${f.detail}`)
        .join(" | "),
    );
  }

  writer.drawSubheading("Dimension Alignment Breakdown");
  for (const dim of report.dimensionScores) {
    writer.drawScoreRow(
      dim.dimension,
      dim.score !== null ? `${dim.score} / 100` : "Private",
      dim.score,
    );
  }

  writer.drawSubheading("Couple Insights");
  for (const ins of report.coupleInsights) {
    writer.drawParagraph(`- ${ins}`, 9.5);
  }

  if (report.conversationStarters.length > 0) {
    writer.drawSubheading("Recommended Conversation Starters");
    for (const cs of report.conversationStarters) {
      writer.drawParagraph(`- "${cs}"`, 9.5);
    }
  }

  if (report.whereYouAlign.length > 0) {
    writer.drawSubheading("Strongest Alignments");
    for (const a of report.whereYouAlign.slice(0, 12)) {
      writer.drawParagraph(`- ${a.promptSummary}: ${a.explanation}`, 9.5);
    }
  }

  if (report.boundaryConsiderations.length > 0) {
    writer.drawSubheading("Boundary Considerations (Zero-Leak Protected)");
    for (const b of report.boundaryConsiderations) {
      writer.drawParagraph(`- ${b.promptSummary}: ${b.explanation}`, 9.5);
    }
  }

  if (report.fantasyReveals) {
    writer.drawSubheading(
      "Mutually Matched Fantasy Items (Zero-Exposure Protocol)",
    );
    for (const m of report.fantasyReveals.mutuallySelected) {
      writer.drawParagraph(`- [${m.category}] ${m.label}`, 9.5);
    }
  }

  if (report.bucketListMatches) {
    writer.drawSubheading("Shared Couples Bucket List");
    for (const item of report.bucketListMatches.sharedItems) {
      writer.drawParagraph(
        `- [${item.completed ? "DONE" : "TODO"}] ${item.label} (${item.category})`,
        9.5,
      );
    }
  }

  writer.drawFooterNote(
    `Generated deterministically by ${brandConfig.name} · Private couple report`,
  );
  return await doc.save();
}

function escapeCsvCell(val: unknown): string {
  const s = String(val ?? "");
  return `"${s.replace(/"/g, '""')}"`;
}

export function generateResultCsv(result: ScoredAssessmentResult): string {
  const header = [
    "Section",
    "Dimension/Item",
    "Response/Score",
    "Importance",
    "Boundary",
  ];
  const rows: string[][] = [];
  for (const d of result.radar) {
    rows.push([
      "Dimension Score",
      d.label,
      d.answeredCount ? `${d.score}/100` : "Not measured",
      `${d.answeredCount} items`,
      "",
    ]);
  }
  for (const qa of result.qaSummary || []) {
    rows.push([
      qa.sectionTitle,
      qa.prompt,
      qa.answerLabel,
      qa.importance,
      qa.firmBoundary ? "Yes" : "No",
    ]);
  }
  return [
    header.map(escapeCsvCell).join(","),
    ...rows.map((r) => r.map(escapeCsvCell).join(",")),
  ].join("\r\n");
}

export function generateCompatibilityCsv(report: CompatibilityReport): string {
  const header = ["Group", "Topic", "Note/Explanation", "Score"];
  const rows: string[][] = [];
  for (const d of report.dimensionScores) {
    rows.push([
      "Dimension",
      d.dimension,
      d.note,
      d.score !== null ? String(d.score) : "Private",
    ]);
  }
  for (const a of report.whereYouAlign) {
    rows.push(["Aligned", a.promptSummary, a.explanation, "Match"]);
  }
  for (const c of report.whereYouComplement) {
    rows.push([
      "Complementary",
      c.promptSummary,
      c.explanation,
      "Complementary",
    ]);
  }
  for (const d of report.whereYouDiffer) {
    rows.push(["Difference", d.promptSummary, d.explanation, "Discuss"]);
  }
  for (const b of report.boundaryConsiderations) {
    rows.push(["Boundary", b.promptSummary, b.explanation, "Protected"]);
  }
  return [
    header.map(escapeCsvCell).join(","),
    ...rows.map((r) => r.map(escapeCsvCell).join(",")),
  ].join("\r\n");
}
