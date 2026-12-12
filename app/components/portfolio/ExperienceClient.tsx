import Image from "next/image";
import { ArrowUpRight, BriefcaseBusiness, GraduationCap } from "lucide-react";
import type { Education, Experience } from "../../lib/interface";

interface ExperienceProps {
  educationData: Education[];
  experienceData: Experience[];
}

function Timeline({
  title,
  entries,
}: {
  title: string;
  entries: (Education | Experience)[];
}) {
  return (
    <section aria-label={title}>
      <h2 className="mb-8 border-b pb-4 text-2xl font-semibold tracking-tight sm:text-3xl">
        {title}
      </h2>
      {!entries.length && (
        <p className="text-muted-foreground">No entries have been published yet.</p>
      )}
      <ol>
        {entries.map((entry) => {
          const isRole = "organization" in entry;
          const Icon = isRole ? BriefcaseBusiness : GraduationCap;
          return (
            <li
              key={entry._id}
              className="relative grid grid-cols-[auto_1fr] items-start gap-x-4 gap-y-3 pb-10 last:pb-0 sm:gap-x-6 sm:before:absolute sm:before:inset-y-0 sm:before:left-7 sm:before:w-px sm:before:bg-border sm:last:before:hidden"
            >
              <div className="relative grid size-12 place-items-center rounded-[12px] border bg-white p-1.5 text-slate-500 ring-8 ring-background sm:size-14">
                {entry.logoUrl ? (
                  <Image
                    src={entry.logoUrl}
                    alt=""
                    width={56}
                    height={56}
                    className="size-full object-contain"
                  />
                ) : (
                  <Icon aria-hidden="true" />
                )}
              </div>
              <div className="min-w-0">
                <p className="mb-1 font-mono text-[13px] text-muted-foreground">
                  {entry.period}
                </p>
                <h3 className="text-xl font-semibold leading-tight tracking-tight sm:text-2xl">
                  {entry.url ? (
                    <a
                      href={entry.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex items-start gap-2 transition-colors after:absolute after:inset-0 hover:text-primary focus-visible:text-primary"
                    >
                      {entry.title}
                      <ArrowUpRight
                        className="mt-1 size-[18px] shrink-0 text-muted-foreground group-hover:text-primary"
                        aria-hidden="true"
                      />
                    </a>
                  ) : entry.title}
                </h3>
                {isRole && (
                  <p className="mt-1 font-medium text-primary">{entry.organization}</p>
                )}
              </div>
              <p className="col-span-2 max-w-prose leading-relaxed text-muted-foreground sm:col-span-1 sm:col-start-2">
                {entry.description}
              </p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export function ExperienceClient({ educationData, experienceData }: ExperienceProps) {
  return (
    <div className="grid gap-14 lg:grid-cols-2 lg:gap-16 xl:gap-24">
      <Timeline title="Work and leadership" entries={experienceData} />
      <Timeline title="Education" entries={educationData} />
    </div>
  );
}
