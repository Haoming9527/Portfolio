import type { Metadata } from "next";

export const SITE_URL = "https://shen-haoming.com";
export const SITE_NAME = "Shen Haoming";
export const SITE_ROLE = "AI Engineer";
export const DEFAULT_TITLE = `${SITE_NAME} — ${SITE_ROLE}`;
export const DEFAULT_DESCRIPTION =
  "Shen Haoming is an AI engineer in Singapore. He builds agents that use tools to find data and automate workflows.";

export function pageMeta({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  const url = path === "/" ? SITE_URL : `${SITE_URL}${path}`;
  const ogTitle = `${title} | ${SITE_NAME}`;

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: ogTitle,
      description,
      url,
      type: "website",
    },
    twitter: {
      title: ogTitle,
      description,
    },
  };
}
