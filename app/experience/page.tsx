import { ExperienceClient } from "@/app/components/ExperienceClient";
import { PageHeading } from "@/app/components/PageHeading";
import { client } from "../lib/sanity";
import { pageMeta } from "@/app/lib/seo";

export const metadata = pageMeta({
  title: "Experience",
  description:
    "Work experience and education of Shen Haoming, a software developer in Singapore focused on full-stack and AI engineering.",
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
    <div className="container mx-auto px-6 py-16 lg:py-20">
      <PageHeading
        title="Experience & Education"
        description="The studies, projects, and practical work shaping how I build software."
      />

      <ExperienceClient
        educationData={educationData}
        experienceData={experienceData}
      />
    </div>
  );
}
