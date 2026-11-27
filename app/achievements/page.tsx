import Image from "next/image";
import { ArrowUpRight, Award } from "lucide-react";
import { PageHeading } from "@/app/components/PageHeading";
import { client } from "@/app/lib/sanity";
import { pageMeta } from "@/app/lib/seo";
import styles from "./achievements.module.css";

export const metadata = pageMeta({
  title: "Achievements",
  description: "Awards, scholarships, and hackathon results from Shen Haoming’s work.",
  path: "/achievements",
});

interface Achievement {
  _id: string;
  title: string;
  detail: string;
  imageUrl: string | null;
  project: string | null;
  link: string | null;
}

const achievementsQuery = `*[_type == "achievement" && defined(title) && defined(detail)] | order(orderRank asc, _id asc) {
  _id, title, detail, project, link, "imageUrl": image.asset->url
}`;

function AchievementCard({ achievement }: { achievement: Achievement }) {
  const { title, detail, imageUrl, project, link } = achievement;
  const source = link && /^https?:\/\//i.test(link) && URL.canParse(link) ? new URL(link) : null;
  const content = (
    <>
      <span className={styles.logo}>
        {imageUrl ? (
          <Image src={imageUrl} alt="" width={88} height={88} sizes="(max-width: 640px) 56px, 80px" />
        ) : (
          <Award aria-hidden="true" size={32} />
        )}
      </span>
      <div className={styles.heading}>
        {project && (
          <span className={styles.project}><span className="sr-only">Project: </span>{project}</span>
        )}
        <h2 className={styles.result}>{title}</h2>
      </div>
      <p className={styles.detail}>{detail}</p>
      {source && <ArrowUpRight aria-hidden="true" size={18} className={styles.action} />}
    </>
  );

  return (
    <li className={styles.card}>
      {source ? (
        <a className={styles.content} href={source.href} target="_blank" rel="noopener noreferrer">
          {content}
        </a>
      ) : (
        <div className={styles.content}>{content}</div>
      )}
    </li>
  );
}

export default async function AchievementsPage() {
  const achievements = await client.fetch<Achievement[]>(achievementsQuery, {}, { next: { revalidate: 30 } });

  return (
    <div className="mx-auto max-w-7xl px-6 pt-16 lg:pt-20">
      <PageHeading
        title="Achievements"
        description="Hackathon results, scholarships, and project awards from my work."
      />
      {achievements.length ? (
        <ul className={styles.grid}>
          {achievements.map((achievement) => <AchievementCard key={achievement._id} achievement={achievement} />)}
        </ul>
      ) : (
        <p className="text-slate-600 dark:text-slate-300">No achievements have been published yet.</p>
      )}
    </div>
  );
}
