import { ExperienceClient } from "@/app/components/portfolio/ExperienceClient";
import { PageHeading } from "@/app/components/layout/PageHeading";
import { client } from "../lib/sanity";
import { pageMeta } from "@/app/lib/seo";

export const metadata = pageMeta({
  title: "Experience",
  description:
    "Work experience and education of Shen Haoming, an AI engineer in Singapore.",
  path: "/experience",
});

async function getEducationData() {
  const query = `*[_type == 'education'] | order(orderRank asc) {
    title,
    _id,
    period,
    description,
    color,
    url,
    logo,
    "logoUrl": logo.asset->url
  }`;

  const data = await client.fetch(query, {}, { next: { revalidate: 30 } });
  return data;
}

async function getExperienceData() {
  const query = `*[_type == 'experience'] | order(orderRank asc) {
    title,
    _id,
    organization,
    period,
    description,
    url,
    logo,
    "logoUrl": logo.asset->url
  }`;

  const data = await client.fetch(query, {}, { next: { revalidate: 30 } });
  return data;
}

export default async function ExperiencePage() {
  const [educationData, experienceData] = await Promise.all([
    getEducationData(),
    getExperienceData()
  ]);
  
  return (
    <div className="mx-auto max-w-7xl px-6 pt-16 lg:pt-20">
      <PageHeading
        title="Experience"
        description="My work in AI engineering and automation, student leadership roles and education in Singapore."
      />

      <ExperienceClient
        educationData={educationData}
        experienceData={experienceData}
      />
    </div>
  );
}
