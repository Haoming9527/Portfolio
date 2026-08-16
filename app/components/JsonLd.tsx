import { DEFAULT_DESCRIPTION, SITE_URL } from "@/app/lib/seo";

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: "Shen Haoming",
      url: SITE_URL,
      image: `${SITE_URL}/profile.jpg`,
      jobTitle: "Software Developer",
      email: "mailto:hello@shen-haoming.com",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Singapore",
        addressCountry: "SG",
      },
      sameAs: [
        "https://www.linkedin.com/in/shen-haoming/",
        "https://github.com/Haoming9527",
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: "Shen Haoming",
      url: SITE_URL,
      description: DEFAULT_DESCRIPTION,
      publisher: { "@id": `${SITE_URL}/#person` },
    },
  ],
};

export function JsonLd() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
