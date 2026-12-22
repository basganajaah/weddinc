import { ImageResponse } from "next/og";
import { SITE_DESCRIPTION, SITE_TITLE } from "@/features/marketing/content/site";

export const alt = SITE_TITLE;

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          alignItems: "center",
          background: "#faf6ef",
          color: "#2e2a24",
          display: "flex",
          flexDirection: "column",
          height: "100%",
          justifyContent: "center",
          padding: "84px 96px",
          textAlign: "center",
          width: "100%",
        }}
      >
        <div
          style={{
            color: "#7c5b3b",
            display: "flex",
            fontSize: 26,
            letterSpacing: 10,
            marginBottom: 32,
            textTransform: "uppercase",
          }}
        >
          Weddinc
        </div>
        <div
          style={{
            color: "#2e2a24",
            display: "flex",
            fontSize: 76,
            lineHeight: 1.1,
            maxWidth: 900,
          }}
        >
          Elegant digital wedding invitations
        </div>
        <div
          style={{
            alignItems: "center",
            display: "flex",
            marginTop: 36,
            marginBottom: 36,
          }}
        >
          <div
            style={{
              background: "#a98653",
              display: "flex",
              height: 1,
              opacity: 0.55,
              width: 170,
            }}
          />
          <div
            style={{
              background: "#a98653",
              display: "flex",
              height: 8,
              marginLeft: 18,
              marginRight: 18,
              transform: "rotate(45deg)",
              width: 8,
            }}
          />
          <div
            style={{
              background: "#a98653",
              display: "flex",
              height: 1,
              opacity: 0.55,
              width: 170,
            }}
          />
        </div>
        <div
          style={{
            color: "#5e564c",
            display: "flex",
            fontSize: 27,
            lineHeight: 1.5,
            maxWidth: 820,
          }}
        >
          {SITE_DESCRIPTION}
        </div>
      </div>
    ),
    size,
  );
}
