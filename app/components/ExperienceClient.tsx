import Image from "next/image";
import type { ReactNode } from "react";
import { Education, Experience as ExperienceType } from "../lib/interface";

interface ExperienceProps {
  educationData: Education[];
  experienceData: ExperienceType[];
}

function getAccent(color?: string) {
  const map: Record<string, { dot: string; badge: string }> = {
    blue: {
      dot: "bg-blue-500",
      badge:
        "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800",
    },
    purple: {
      dot: "bg-purple-500",
      badge:
        "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/40 dark:text-purple-300 dark:border-purple-800",
    },
    indigo: {
      dot: "bg-indigo-500",
      badge:
        "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-300 dark:border-indigo-800",
    },
    green: {
      dot: "bg-emerald-500",
      badge:
        "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800",
    },
    red: {
      dot: "bg-red-500",
      badge:
        "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-800",
    },
    orange: {
      dot: "bg-orange-500",
      badge:
        "bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/40 dark:text-orange-300 dark:border-orange-800",
    },
  };
  return map[color || ""] || map.blue;
}

function PeriodBadge({
  period,
  className = "",
}: {
  period: string;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold tracking-wide ${className}`}
    >
      <svg
        className="h-3.5 w-3.5 shrink-0 opacity-70"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
        />
      </svg>
      {period}
    </span>
  );
}

function TimelineRail({ children }: { children: ReactNode }) {
  return (
    <div className="relative">
      <div
        className="pointer-events-none absolute bottom-3 left-[15px] top-3 z-0 w-px overflow-hidden rounded-full bg-border sm:left-[19px]"
        aria-hidden="true"
      >
        <div className="beam-light absolute left-0 top-0 h-24 w-full bg-primary/80 will-change-transform" />
      </div>
      <ul className="relative z-10 space-y-5">{children}</ul>
    </div>
  );
}

function TimelineItem({
  children,
  dotClass,
}: {
  children: ReactNode;
  dotClass: string;
}) {
  return (
    <li className="relative pl-12 sm:pl-14">
      <span
        className={`absolute left-[10px] top-7 z-10 h-2.5 w-2.5 rounded-full ring-4 ring-background sm:left-[14px] ${dotClass}`}
        aria-hidden="true"
      />
      {children}
    </li>
  );
}

function EntryCard({
  href,
  children,
}: {
  href?: string;
  children: ReactNode;
}) {
  const className =
    "block rounded-xl border border-border bg-card p-5 shadow-none transition-colors duration-200 hover:border-primary/40 sm:p-6";

  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={`${className} cursor-pointer`}
      >
        {children}
      </a>
    );
  }

  return <div className={className}>{children}</div>;
}

function SectionHeading({
  id,
  title,
}: {
  id: string;
  title: string;
}) {
  return (
    <div className="mb-6 border-b border-border pb-3">
      <h2
        id={id}
        className="font-display text-2xl tracking-tight text-foreground sm:text-3xl"
      >
        {title}
      </h2>
    </div>
  );
}

export function ExperienceClient({
  educationData,
  experienceData,
}: ExperienceProps) {
  return (
    <div className="mx-auto max-w-6xl">
      <div className="grid grid-cols-1 gap-14 lg:grid-cols-2 lg:gap-10 xl:gap-14">
        {/* Experience first — primary career signal */}
        <section aria-labelledby="experience-heading">
          <SectionHeading
            id="experience-heading"
            title="Experience"
          />

          {experienceData.length > 0 ? (
            <TimelineRail>
              {experienceData.map((item) => (
                <TimelineItem key={item._id} dotClass="bg-primary">
                  <EntryCard href={item.url}>
                    <div className="flex items-start gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-muted/50 p-1.5 sm:h-14 sm:w-14">
                        <Image
                          src={item.logoUrl}
                          alt=""
                          width={56}
                          height={56}
                          className="h-full w-full object-contain"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h3 className="text-lg font-semibold leading-snug tracking-tight text-foreground">
                              {item.title}
                            </h3>
                            <p className="mt-0.5 text-sm font-medium text-muted-foreground">
                              {item.organization}
                            </p>
                          </div>
                          <PeriodBadge
                            period={item.period}
                            className="border-border bg-muted/60 text-foreground"
                          />
                        </div>
                        <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-[0.95rem]">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  </EntryCard>
                </TimelineItem>
              ))}
            </TimelineRail>
          ) : (
            <div className="rounded-xl border border-dashed border-border bg-muted/30 px-6 py-12 text-center">
              <h3 className="text-lg font-semibold text-foreground">
                Building experience
              </h3>
              <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
                Currently focused on education and personal projects. Professional
                roles coming soon.
              </p>
            </div>
          )}
        </section>

        {/* Education */}
        <section aria-labelledby="education-heading">
          <SectionHeading
            id="education-heading"
            title="Education"
          />

          <TimelineRail>
            {educationData.map((item) => {
              const accent = getAccent(item.color);
              return (
                <TimelineItem key={item._id} dotClass={accent.dot}>
                  <EntryCard href={item.url}>
                    <div className="flex items-start gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-muted/50 p-1.5 sm:h-14 sm:w-14">
                        <Image
                          src={item.logoUrl}
                          alt=""
                          width={56}
                          height={56}
                          className="h-full w-full object-contain"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <h3 className="text-lg font-semibold leading-snug tracking-tight text-foreground">
                            {item.title}
                          </h3>
                          <PeriodBadge
                            period={item.period}
                            className={accent.badge}
                          />
                        </div>
                        <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-[0.95rem]">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  </EntryCard>
                </TimelineItem>
              );
            })}
          </TimelineRail>
        </section>
      </div>
    </div>
  );
}
