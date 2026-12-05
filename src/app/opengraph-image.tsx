import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { Logo } from "@/components/logo";
import { SITE_TITLE } from "@/lib/seo/site";

export const dynamic = "force-static";
export const alt = SITE_TITLE;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Self-hosted Overused Grotesk Medium (OFL 1.1) for the headline and DM Sans
// Regular (OFL 1.1) as the base face, bundled without runtime fetches.
let overusedGroteskMedium: Promise<Buffer> | undefined;
let dmSansRegular: Promise<Buffer> | undefined;

function loadOverusedGrotesk() {
  return (overusedGroteskMedium ??= readFile(join(process.cwd(), "src/assets/fonts/overused-grotesk-medium-og.ttf")));
}

function loadDmSans() {
  return (dmSansRegular ??= readFile(join(process.cwd(), "src/assets/fonts/dmsans-latin-400-normal.ttf")));
}

export default async function OpenGraphImage() {
  const [displayFont, bodyFont] = await Promise.all([loadOverusedGrotesk(), loadDmSans()]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "88px 96px",
          background: "#fafafa",
          color: "#181818",
          fontFamily: "DM Sans",
        }}
      >
        <div style={{ display: "flex", alignItems: "center" }}>
          <Logo height={48} style={{ color: "#181818" }} />
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            fontFamily: "Overused Grotesk",
            fontWeight: 500,
            fontSize: 64,
            lineHeight: 1.12,
            letterSpacing: "-0.02em",
            color: "#181818",
          }}
        >
          <div>Polish any frontend</div>
          <div>from your coding agent</div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Overused Grotesk", data: displayFont, weight: 500, style: "normal" },
        { name: "DM Sans", data: bodyFont, weight: 400, style: "normal" },
      ],
    },
  );
}
