const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

const PUBLIC_DIR = path.resolve(__dirname, "..", "public");
fs.mkdirSync(PUBLIC_DIR, { recursive: true });

const svgBackdrop = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" fill="none">
  <defs>
    <radialGradient id="og-bg" cx="25%" cy="50%" r="72%">
      <stop offset="0%" stop-color="#1E0E36" />
      <stop offset="55%" stop-color="#0B0716" />
      <stop offset="100%" stop-color="#05030B" />
    </radialGradient>
    <radialGradient id="og-glow-pink" cx="85%" cy="20%" r="48%">
      <stop offset="0%" stop-color="#FF2A85" stop-opacity="0.22" />
      <stop offset="100%" stop-color="#FF2A85" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="og-glow-cyan" cx="22%" cy="62%" r="42%">
      <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.20" />
      <stop offset="100%" stop-color="#38BDF8" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="og-text-grad" x1="0" y1="0" x2="520" y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#93C5FD" />
      <stop offset="45%" stop-color="#E879F9" />
      <stop offset="100%" stop-color="#FF5C9E" />
    </linearGradient>
    <linearGradient id="og-line" x1="0" y1="0" x2="620" y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#38BDF8" stop-opacity="0" />
      <stop offset="50%" stop-color="#FF4D97" stop-opacity="0.9" />
      <stop offset="100%" stop-color="#FF4D97" stop-opacity="0" />
    </linearGradient>
  </defs>

  <rect width="1200" height="630" fill="url(#og-bg)" />
  <rect width="1200" height="630" fill="url(#og-glow-pink)" />
  <rect width="1200" height="630" fill="url(#og-glow-cyan)" />
  <rect x="24" y="24" width="1152" height="582" rx="28" fill="none" stroke="#3B255E" stroke-width="1.5" />

  <g transform="translate(455, 142)">
    <text x="0" y="76" font-family="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="82" font-weight="800" fill="url(#og-text-grad)" letter-spacing="-2">SoulFlame</text>
    <rect x="0" y="96" width="560" height="2" fill="url(#og-line)" />
    <text x="0" y="146" font-family="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-size="27" font-weight="500" fill="#ECE6FA" letter-spacing="-0.3">Personality, Love, Kink, BDSM &amp; Compatibility Tests</text>

    <g transform="translate(0, 192)">
      <g>
        <rect x="0" y="0" width="175" height="42" rx="21" fill="#18102A" stroke="#FF3B8D" stroke-width="1.3" stroke-opacity="0.7" />
        <text x="87.5" y="26" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="600" fill="#FFFFFF">The BDSM Test</text>
      </g>
      <g transform="translate(190, 0)">
        <rect x="0" y="0" width="170" height="42" rx="21" fill="#18102A" stroke="#C084FC" stroke-width="1.3" stroke-opacity="0.7" />
        <text x="85" y="26" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="600" fill="#FFFFFF">The Freak Test</text>
      </g>
      <g transform="translate(375, 0)">
        <rect x="0" y="0" width="235" height="42" rx="21" fill="#18102A" stroke="#38BDF8" stroke-width="1.3" stroke-opacity="0.7" />
        <text x="117.5" y="26" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="600" fill="#FFFFFF">Partner Compatibility</text>
      </g>

      <g transform="translate(0, 56)">
        <rect x="0" y="0" width="175" height="42" rx="21" fill="#18102A" stroke="#F472B6" stroke-width="1.3" stroke-opacity="0.7" />
        <text x="87.5" y="26" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="600" fill="#FFFFFF">Red Flags Test</text>
      </g>
      <g transform="translate(190, 56)">
        <rect x="0" y="0" width="170" height="42" rx="21" fill="#18102A" stroke="#A855F7" stroke-width="1.3" stroke-opacity="0.7" />
        <text x="85" y="26" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="600" fill="#FFFFFF">Love Languages</text>
      </g>
      <g transform="translate(375, 56)">
        <rect x="0" y="0" width="235" height="42" rx="21" fill="#18102A" stroke="#FB7185" stroke-width="1.3" stroke-opacity="0.7" />
        <text x="117.5" y="26" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="600" fill="#FFFFFF">Delusional Standards</text>
      </g>
    </g>

    <text x="0" y="362" font-family="sans-serif" font-size="18" font-weight="500" fill="#B6ABD1">Free Full Assessments · Private By Default · Partner Compare Ready</text>
  </g>
</svg>`;

const svgPath = path.join(PUBLIC_DIR, "og-image.svg");
fs.writeFileSync(svgPath, svgBackdrop);

(async () => {
  const logoMarkPath = path.join(PUBLIC_DIR, "logo-mark.png");
  const roundedMask = Buffer.from(
    `<svg width="310" height="310" xmlns="http://www.w3.org/2000/svg"><rect width="310" height="310" rx="64" fill="#fff"/></svg>`,
  );
  const emblem = await sharp(logoMarkPath)
    .resize(310, 310, { kernel: sharp.kernel.lanczos3, fit: "cover" })
    .composite([{ input: roundedMask, blend: "dest-in" }])
    .png()
    .toBuffer();

  await sharp(Buffer.from(svgBackdrop))
    .composite([{ input: emblem, left: 92, top: 160 }])
    .png({ compressionLevel: 9 })
    .toFile(path.join(PUBLIC_DIR, "og-image.png"));

  console.log("Rendered SoulFlame social preview PNG with new emblem.");
})().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
