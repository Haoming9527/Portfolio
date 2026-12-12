import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { DEFAULT_TITLE, SITE_NAME, SITE_ROLE } from "./lib/seo";

export const alt = DEFAULT_TITLE;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const [iris, font] = await Promise.all([
    readFile(join(process.cwd(), "public/iris.png")),
    readFile(join(process.cwd(), "node_modules/geist/dist/fonts/geist-sans/Geist-Medium.ttf")),
  ]);

  return new ImageResponse(
    <div style={{
      display: "flex", width: "100%", height: "100%", padding: "0 36px 0 72px",
      alignItems: "center", justifyContent: "space-between", backgroundColor: "#050509",
      fontFamily: "Geist", color: "#fafaff",
    }}>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <span style={{ fontSize: 32, letterSpacing: "-0.03em", color: "#bcbaff", marginBottom: 24 }}>
          {SITE_ROLE} · Singapore
        </span>
        {SITE_NAME.split(" ").map(word => (
          <span style={{ fontSize: 139, letterSpacing: "-0.07em", lineHeight: 0.94 }} key={word}>{word}</span>
        ))}
      </div>
      {/* next/og embeds a static frame of the WebGL sculpture. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`data:image/png;base64,${iris.toString("base64")}`} alt="" width={570} height={570} />
    </div>,
    { ...size, fonts: [{ name: "Geist", data: font }] },
  );
}
