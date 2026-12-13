import type { MetadataRoute } from "next";
import { DEFAULT_DESCRIPTION, SITE_NAME } from "./lib/seo";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE_NAME} Portfolio`,
    short_name: SITE_NAME,
    description: DEFAULT_DESCRIPTION,
    start_url: "/",
    display: "standalone",
    background_color: "#050817",
    theme_color: "#050817",
    icons: [
      { src: "/icon_light.png", sizes: "1500x1500", type: "image/png" },
      { src: "/icon_dark.png", sizes: "1500x1500", type: "image/png" },
    ],
  };
}
