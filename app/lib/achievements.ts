import { client } from "./sanity";

export interface Achievement {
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

export function getAchievements() {
  return client.fetch<Achievement[]>(achievementsQuery, {}, { next: { revalidate: 30 } });
}
