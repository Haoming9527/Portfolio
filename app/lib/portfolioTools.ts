import type { FunctionCall, Part } from "@google/genai";
import { getAchievements } from "./achievements";
import { client } from "./sanity";

// Only these fixed projections are exposed to the model.
function publishedRecords(query: string) {
  return client.fetch<Record<string, unknown>[]>(query, {}, { next: { revalidate: 30 } });
}

const registry = {
  get_achievements: {
    description: "Find awards, hackathon results, rankings, scholarships and recognition, including project names and source links.",
    load: async () => (await getAchievements()).map(({ title, detail, project, link }) => ({ title, detail, project, link })),
  },
  get_projects: {
    description: "Find portfolio projects, descriptions, technologies used and project links.",
    load: () => publishedRecords('*[_type == "project"] | order(orderRank asc, _id asc){title, description, tags, link}'),
  },
  get_experience: {
    description: "Find work experience, roles, employers and dates.",
    load: () => publishedRecords('*[_type == "experience"] | order(orderRank asc, _id asc){title, organization, period, description}'),
  },
  get_education: {
    description: "Find education history, programs and dates.",
    load: () => publishedRecords('*[_type == "education"] | order(orderRank asc, _id asc){title, period, description}'),
  },
  get_certificates: {
    description: "Find professional certifications, credentials and issuers.",
    load: () => publishedRecords('*[_type == "certificate"] | order(orderRank asc, _id asc){title, company, description}'),
  },
  get_technologies: {
    description: "Find the tools and technologies in the portfolio stack.",
    load: () => publishedRecords('*[_type == "technology"] | order(orderRank asc, _id asc){name, link}'),
  },
};

export const portfolioTools = [{
  functionDeclarations: Object.entries(registry).map(([name, { description }]) => ({ name, description })),
}];

export function createPortfolioToolRunner() {
  const cache = new Map<string, Promise<Record<string, unknown>[]>>();

  return async function run(call: FunctionCall): Promise<Part> {
    const name = call.name ?? "";
    let response: Record<string, unknown>;
    if (!Object.hasOwn(registry, name)) {
      response = { error: "Unknown portfolio tool." };
    } else {
      try {
        let result = cache.get(name);
        if (!result) {
          result = registry[name as keyof typeof registry].load();
          cache.set(name, result);
        }
        response = { records: await result };
      } catch {
        cache.delete(name);
        response = { error: "This portfolio source is temporarily unavailable." };
      }
    }
    return { functionResponse: { id: call.id, name, response } };
  };
}
