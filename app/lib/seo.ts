import type { Metadata } from "next";

export const SITE_URL = "https://shen-haoming.com";
export const SITE_NAME = "Shen Haoming";
export const DEFAULT_TITLE = "Shen Haoming — Software Developer";
export const DEFAULT_DESCRIPTION =
  "Shen Haoming is a software developer in Singapore building full-stack products, AI workflows, and agentic systems.";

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
