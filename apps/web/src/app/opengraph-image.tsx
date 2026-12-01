import { cacheLife } from "next/cache";
import { ImageResponse } from "next/og";

export const alt = "hi it's daniel";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const cardColors = { paper: "#f5f5f4", type: "#0a0a0a" };

async function loadFont() {
  "use cache";
  cacheLife("max");

  const css = await fetch("https://fonts.googleapis.com/css2?family=Inter:wght@500", {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Macintosh; U; Intel Mac OS X 10_6_8; de-at) AppleWebKit/533.21.1 (KHTML, like Gecko) Version/5.0.5 Safari/533.21.1",
    },
  }).then((r) => r.text());

  const url = css.match(/src: url\((.+?)\)/)?.[1];
  if (!url) throw new Error("Failed to load Inter font");
  return fetch(url).then((r) => r.arrayBuffer());
}

export default async function Image() {
  const inter = await loadFont();

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "flex-end",
        background: cardColors.paper,
        padding: "72px 80px",
        fontFamily: "Inter",
        fontSize: 96,
        fontWeight: 500,
        lineHeight: 1,
        color: cardColors.type,
        letterSpacing: "-0.03em",
      }}
    >
      {alt}
    </div>,
    {
      ...size,
      fonts: [{ name: "Inter", data: inter, style: "normal", weight: 500 }],
    },
  );
}
