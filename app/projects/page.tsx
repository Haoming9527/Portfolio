import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { pageMeta } from "../lib/seo";
import { profiles } from "../lib/navigation";
import { getProjects } from "../actions/getProjects";
import { PageHeading } from "../components/layout/PageHeading";

export const metadata = pageMeta({
  title: "Projects",
  description: "Explore Shen Haoming’s work on AI agents, workflow automation and full-stack applications.",
  path: "/projects",
});

export default async function ProjectsPage() {
  const projects = await getProjects();

  return (
    <div className="mx-auto max-w-7xl px-6 pt-16 lg:pt-20">
      <PageHeading title="Projects" description="AI tools, experiments with agents and web apps I’ve built." />
      {!projects.length && (
        <p>Projects are temporarily unavailable. <a href={profiles.github} className="underline">Browse my GitHub repositories</a>.</p>
      )}
      {projects.map(({ _id, title, description, tags, link, imageUrl }, index) => (
        <a className="group grid items-center gap-7 border-t py-9 lg:grid-cols-[1fr_1.1fr] lg:gap-[7%] lg:py-14"
          href={link} key={_id} target="_blank" rel="noopener noreferrer">
          {imageUrl && (
            <div className="relative aspect-2/1 overflow-hidden rounded-xl border bg-white">
              <Image src={imageUrl} alt="" fill sizes="(max-width: 1023px) 100vw, 40vw"
                loading={index === 0 ? "eager" : "lazy"}
                className="object-contain transition-transform duration-500 group-hover:scale-[1.025]" />
            </div>
          )}
          <div>
            <h2 className="flex items-start justify-between gap-6 text-3xl group-hover:text-primary md:text-4xl">
              {title}
              <ArrowUpRight className="size-[0.9em] shrink-0" aria-hidden />
            </h2>
            <p className="mt-4 max-w-prose text-lg leading-relaxed text-muted-foreground">{description}</p>
            <ul className="mt-6 flex flex-wrap gap-x-4 gap-y-2 font-mono text-sm">
              {tags?.map((tag) => <li key={tag}>{tag}</li>)}
            </ul>
          </div>
        </a>
      ))}
    </div>
  );
}
