import { brandConfig } from "@/config/brand";
import { getCategoryTheme } from "./category-themes";
import type { AssessmentCategorySlug, ScoredAssessmentResult } from "./types";
export type ShareCardLayout = "landscape" | "story";
export interface ResultShareSelection {
  dimensionKeys: string[];
  includeArchetype: boolean;
  includeAssessmentTitle: boolean;
  allowSensitive: boolean;
}
export interface SharedResultSummary {
  assessmentTitle?: string;
  assessmentCategory?: AssessmentCategorySlug;
  archetype?: { name: string; tagline: string };
  dimensions: Array<{ key: string; label: string; score: number }>;
  assessmentVersion: string;
  scoringEngineVersion: string;
}
export interface SharedProfileView {
  displayName: string;
  createdAt: string;
  expiresAt: string;
  results: SharedResultSummary[];
}
export function projectResultForSharing(
  result: ScoredAssessmentResult,
  selection: ResultShareSelection,
): SharedResultSummary {
  if (
    !selection.dimensionKeys.length &&
    !selection.includeArchetype &&
    !selection.includeAssessmentTitle
  )
    throw new Error("Select the result fields you want to share.");
  if (
    (result.assessmentCategory === "sexuality-intimacy" || result.adultsOnly) &&
    !selection.allowSensitive
  )
    throw new Error(
      "Confirm that you want to include selected sensitive result information.",
    );
  const keys = [...new Set(selection.dimensionKeys)];
  const measured = result.radar.filter((d) => d.answeredCount > 0);
  if (keys.some((key) => !measured.some((d) => d.dimension === key)))
    throw new Error("Only measured dimensions can be shared.");
  return {
    ...(selection.includeAssessmentTitle
      ? { assessmentTitle: result.assessmentTitle }
      : {}),
    ...(result.assessmentCategory
      ? { assessmentCategory: result.assessmentCategory }
      : {}),
    ...(selection.includeArchetype && measured.length
      ? {
          archetype: {
            name: result.profile.archetypeName,
            tagline: result.profile.archetypeTagline,
          },
        }
      : {}),
    dimensions: measured
      .filter((d) => keys.includes(d.dimension))
      .map((d) => ({ key: d.dimension, label: d.label, score: d.score })),
    assessmentVersion: result.assessmentVersion,
    scoringEngineVersion: result.scoringEngineVersion,
  };
}

function escapeXml(value: string) {
  return value.replace(
    /[&<>"']/g,
    (char) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&apos;",
      })[char]!,
  );
}
function lines(value: string, max: number) {
  const words = value.split(/\s+/),
    rows: string[] = [];
  let row = "";
  for (const word of words) {
    if (row.length + word.length > max && row) {
      rows.push(row);
      row = "";
    }
    row += (row ? " " : "") + word;
  }
  if (row) rows.push(row);
  return rows;
}
export function buildShareCardSvg(
  summary: SharedResultSummary,
  brand = brandConfig.name,
  layout: ShareCardLayout = "landscape",
): string {
  const title = summary.archetype?.name || "Your chosen patterns";
  const subtitle =
    summary.archetype?.tagline ||
    "Shared by choice. A small window into a bigger picture.";
  const theme = getCategoryTheme(summary.assessmentCategory);
  const c1 = theme.hexPrimary;
  const c2 = theme.hexSecondary;
  const c3 = theme.hexTertiary;

  // Mini SoulFlame heart-flame vector mark (coordinates normalized around 0..32)
  const flameMark = (tx: number, ty: number, scale: number, gradId: string) =>
    `<g transform="translate(${tx} ${ty}) scale(${scale})"><path d="M16 28 C8 22 4 16 6 10 C8 6 12 6 16 11 C20 6 24 6 26 10 C28 16 24 22 16 28 Z" fill="none" stroke="url(#${gradId})" stroke-width="2.6" stroke-linejoin="round"/><path d="M16 4 L17.6 8.2 L21.8 9.8 L17.6 11.4 L16 15.6 L14.4 11.4 L10.2 9.8 L14.4 8.2 Z" fill="#ffffff" opacity="0.92"/></g>`;

  if (layout === "story") {
    const titleRows = lines(title, 22).slice(0, 3);
    const subtitleRows = lines(subtitle, 44).slice(0, 3);
    const shownDims = summary.dimensions.slice(0, 8);
    const headerBottom = 380 + titleRows.length * 76 + subtitleRows.length * 40;
    const barStart = Math.max(660, headerBottom + 70);
    const barStep = 128;
    const bars = shownDims
      .map((dimension, index) => {
        const y = barStart + index * barStep;
        const clamped = Math.max(0, Math.min(100, dimension.score));
        const fill =
          clamped >= 80
            ? c1
            : clamped >= 60
              ? c2
              : clamped >= 40
                ? "#f59e0b"
                : c3;
        return `<text x="96" y="${y}" fill="#f1edff" font-size="30" font-weight="600">${escapeXml(dimension.label.slice(0, 28))}</text><text x="984" y="${y}" fill="${fill}" font-size="34" font-weight="700" text-anchor="end">${Math.round(clamped)}%</text><rect x="96" y="${y + 24}" width="888" height="16" rx="8" fill="#1e1b2e"/><rect x="96" y="${y + 24}" width="${Math.max(12, (888 * clamped) / 100)}" height="16" rx="8" fill="url(#storyBarGrad)"/>`;
      })
      .join("");
    return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920" role="img"><title>${escapeXml(title)}</title><defs><linearGradient id="storyRim" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="${c2}"/><stop offset="52%" stop-color="${c1}"/><stop offset="100%" stop-color="${c3}"/></linearGradient><linearGradient id="storyBarGrad" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="${c2}"/><stop offset="55%" stop-color="${c1}"/><stop offset="100%" stop-color="${c3}"/></linearGradient><radialGradient id="storyHaloA" cx="85%" cy="14%" r="48%"><stop stop-color="${c1}" stop-opacity=".26"/><stop offset="1" stop-color="${c1}" stop-opacity="0"/></radialGradient><radialGradient id="storyHaloB" cx="16%" cy="84%" r="46%"><stop stop-color="${c2}" stop-opacity=".22"/><stop offset="1" stop-color="${c2}" stop-opacity="0"/></radialGradient><radialGradient id="storyHaloC" cx="52%" cy="4%" r="36%"><stop stop-color="${c3}" stop-opacity=".16"/><stop offset="1" stop-color="${c3}" stop-opacity="0"/></radialGradient></defs><rect width="1080" height="1920" fill="#06050b"/><rect width="1080" height="1920" fill="url(#storyHaloA)"/><rect width="1080" height="1920" fill="url(#storyHaloB)"/><rect width="1080" height="1920" fill="url(#storyHaloC)"/><rect x="38" y="38" width="1004" height="1844" rx="44" fill="#0f0d18" stroke="url(#storyRim)" stroke-width="2.5"/><g fill="#e9d5ff" opacity=".45"><circle cx="148" cy="240" r="2.5"/><circle cx="720" cy="142" r="2"/><circle cx="940" cy="480" r="3"/><circle cx="130" cy="1580" r="2.2"/><circle cx="930" cy="1660" r="2.6"/></g><g fill="none" stroke="${c1}" stroke-width="1.6" opacity=".48"><ellipse cx="860" cy="240" rx="150" ry="52" transform="rotate(24 860 240)"/><ellipse cx="860" cy="240" rx="150" ry="52" transform="rotate(84 860 240)"/><ellipse cx="860" cy="240" rx="150" ry="52" transform="rotate(144 860 240)"/><circle cx="860" cy="240" r="62" stroke="${c3}" opacity=".7"/></g>${flameMark(92, 108, 1.55, "storyRim")}<g font-family="system-ui,-apple-system,sans-serif"><text x="154" y="146" fill="url(#storyRim)" font-size="36" font-weight="700" letter-spacing="0.5">${escapeXml(brand)}</text>${summary.assessmentTitle ? `<text x="96" y="210" fill="#c5c0d8" font-size="26">${escapeXml(summary.assessmentTitle.slice(0, 46))}</text>` : ""}${titleRows.map((row, i) => `<text x="96" y="${334 + i * 78}" fill="#f8f6ff" font-size="68" font-weight="700" letter-spacing="-1.6">${escapeXml(row)}</text>`).join("")}${subtitleRows.map((row, i) => `<text x="96" y="${364 + titleRows.length * 78 + i * 42}" fill="#c5c0d8" font-size="30">${escapeXml(row)}</text>`).join("")}<line x1="96" y1="${barStart - 64}" x2="984" y2="${barStart - 64}" stroke="#2d293e" stroke-width="2"/>${bars}<line x1="96" y1="1748" x2="984" y2="1748" stroke="#2d293e" stroke-width="2"/><text x="96" y="1802" fill="#b4b1c5" font-size="24">Selected self-report highlights · v${escapeXml(summary.assessmentVersion)}</text><text x="984" y="1802" fill="${c1}" font-size="24" font-weight="600" text-anchor="end">Compare at ${escapeXml(brand)}</text></g></svg>`;
  }

  const titleRows = lines(title, 38).slice(0, 2),
    subtitleRows = lines(subtitle, 85).slice(0, 2);
  const rows = Math.ceil(summary.dimensions.length / 2),
    height = Math.max(630, 350 + rows * 68 + 60);
  const bars = summary.dimensions
    .map((dimension, index) => {
      const x = index % 2 ? 650 : 72,
        y = 345 + Math.floor(index / 2) * 68;
      const pct = Math.max(0, Math.min(100, dimension.score));
      return `<text x="${x}" y="${y}" fill="#e6e2f5" font-size="17" font-weight="500">${escapeXml(dimension.label.slice(0, 38))}</text><text x="${x + 465}" y="${y}" fill="${index % 2 ? c3 : c1}" font-size="18" font-weight="700" text-anchor="end">${Math.round(pct)}%</text><rect x="${x}" y="${y + 13}" width="465" height="8" rx="4" fill="#1e1b2e"/><rect x="${x}" y="${y + 13}" width="${Math.max(8, (465 * pct) / 100)}" height="8" rx="4" fill="${index % 2 ? "url(#landBarAlt)" : "url(#landBarMain)"}"/>`;
    })
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="${height}" viewBox="0 0 1200 ${height}" role="img"><title>${escapeXml(title)}</title><defs><linearGradient id="landRim" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="${c2}"/><stop offset="52%" stop-color="${c1}"/><stop offset="100%" stop-color="${c3}"/></linearGradient><linearGradient id="landBarMain" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="${c2}"/><stop offset="100%" stop-color="${c1}"/></linearGradient><linearGradient id="landBarAlt" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="${c2}"/><stop offset="100%" stop-color="${c3}"/></linearGradient><radialGradient id="haloA"><stop stop-color="${c1}" stop-opacity=".22"/><stop offset="1" stop-color="${c1}" stop-opacity="0"/></radialGradient><radialGradient id="haloB"><stop stop-color="${c3}" stop-opacity=".16"/><stop offset="1" stop-color="${c3}" stop-opacity="0"/></radialGradient></defs><rect width="1200" height="${height}" rx="28" fill="#06050b"/><rect x="22" y="22" width="1156" height="${height - 44}" rx="20" fill="#0f0d18" stroke="url(#landRim)" stroke-width="1.8"/><circle cx="1010" cy="155" r="220" fill="url(#haloA)"/><circle cx="180" cy="${height - 110}" r="200" fill="url(#haloB)"/><g fill="#e9d5ff" opacity=".45"><circle cx="840" cy="74" r="1.8"/><circle cx="1110" cy="260" r="2.2"/><circle cx="96" cy="${height - 96}" r="1.6"/><circle cx="580" cy="84" r="1.5"/></g><g fill="none" stroke="${c2}" stroke-width="1.5" opacity=".62"><ellipse cx="1010" cy="155" rx="112" ry="38" transform="rotate(20 1010 155)"/><ellipse cx="1010" cy="155" rx="112" ry="38" transform="rotate(80 1010 155)"/><ellipse cx="1010" cy="155" rx="112" ry="38" transform="rotate(140 1010 155)"/><circle cx="1010" cy="155" r="45" stroke="${c3}" opacity=".75"/></g>${flameMark(68, 52, 0.95, "landRim")}<g font-family="system-ui,-apple-system,sans-serif"><text x="106" y="76" fill="url(#landRim)" font-size="22" font-weight="700">${escapeXml(brand)}</text>${summary.assessmentTitle ? `<text x="72" y="114" fill="#a8a2bf" font-size="15">${escapeXml(summary.assessmentTitle.slice(0, 75))}</text>` : ""}${titleRows.map((row, i) => `<text x="72" y="${178 + i * 52}" fill="#f8f6ff" font-size="43" font-weight="700" letter-spacing="-1.4">${escapeXml(row)}</text>`).join("")}${subtitleRows.map((row, i) => `<text x="72" y="${252 + i * 27}" fill="#c5c0d8" font-size="18">${escapeXml(row)}</text>`).join("")}<line x1="72" y1="304" x2="1128" y2="304" stroke="#292633"/>${bars}<text x="72" y="${height - 52}" fill="#9b95b3" font-size="13">Selected self-report patterns · Assessment v${escapeXml(summary.assessmentVersion)} · Exploratory, not diagnostic</text><text x="1128" y="${height - 52}" fill="${c1}" font-size="13" font-weight="600" text-anchor="end">${escapeXml(brand)}</text></g></svg>`;
}
