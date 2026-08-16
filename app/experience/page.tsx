import { ExperienceClient } from "@/app/components/ExperienceClient";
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
      <div className="mb-12 text-center lg:mb-16">
        <h1 className="font-display mb-4 text-4xl text-slate-950 animate-in fade-in slide-in-from-top-4 duration-700 dark:text-white sm:text-5xl lg:text-6xl">
          Experience & Education
        </h1>
        <p className="mx-auto max-w-2xl text-lg leading-relaxed text-gray-600 animate-in fade-in slide-in-from-top-4 duration-700 delay-200 dark:text-gray-400 sm:text-xl">
          The studies, projects, and practical work shaping how I build software.
        </p>
      </div>

      <ExperienceClient
        educationData={educationData}
        experienceData={experienceData}
      />
    </div>
  );
}
