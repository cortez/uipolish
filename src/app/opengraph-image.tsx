import { ImageResponse } from "next/og";
import { Logo } from "@/components/logo";
import { SITE_TITLE } from "@/lib/seo/site";

export const dynamic = "force-static";
export const alt = SITE_TITLE;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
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
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center" }}>
          <Logo height={48} style={{ color: "#181818" }} />
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            fontFamily: "sans-serif",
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
    size,
  );
}
