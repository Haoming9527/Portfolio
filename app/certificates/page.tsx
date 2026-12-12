import { Certificate } from "../lib/interface";
import { Suspense } from "react";
import { client } from "../lib/sanity";
import CertificatesClient from "../components/portfolio/CertificatesClient";
import { PageHeading } from "@/app/components/layout/PageHeading";
import { pageMeta } from "@/app/lib/seo";

export const metadata = pageMeta({
  title: "Certificates",
  description:
    "Certificates and credentials earned by Shen Haoming in software development, cloud platforms, and AI tools.",
  path: "/certificates",
});

async function getData() {
  const query = `*[_type == 'certificate'] | order(orderRank asc) {
    title,
    _id,
    description,
    tags,
    company,
    orderRank,
    "imageUrl": image.asset->url,
    "dimensions": image.asset->metadata.dimensions
  }`;

  const data = await client.fetch(query, {}, { next: { revalidate: 30 } });
  return data;
}

export default async function CertificatesPage() {
  const data: Certificate[] = await getData();

  return (
    <div className="mx-auto max-w-7xl px-6 pt-16 lg:pt-20">
      <PageHeading
        title="Certificates"
        description="A record of my coursework, technical certifications and hackathons."
      />

      <Suspense
        fallback={
          <div role="status" className="py-16 text-muted-foreground">
            Loading certificates…
          </div>
        }
      >
        <CertificatesClient certificates={data} />
      </Suspense>
    </div>
  );
}
