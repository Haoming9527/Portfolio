import { getCertificates } from "@/app/actions/getCertificates";
import { getProjects } from "@/app/actions/getProjects";
import type { Certificate, ProjectsCard } from "@/app/lib/interface";

export type TerminalResources = {
  projects: Pick<ProjectsCard, "title" | "description" | "tags" | "link">[];
  certificates: Pick<Certificate, "_id" | "title" | "description" | "tags">[];
};

function published({ _id, title }: Pick<ProjectsCard, "_id" | "title">) {
  return title && !/^(drafts|versions)\./.test(_id);
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ resource: string }> },
) {
  const { resource } = await params;
  // Only expose the fields rendered by the terminal. No arbitrary CMS queries.
  if (resource === "projects") {
    const projects = await getProjects();
    const rows: TerminalResources["projects"] = projects.filter(published).map(
      ({ title, description, tags, link }) => ({ title, description, tags: tags ?? [], link }),
    );
    return Response.json(rows);
  }
  if (resource === "certificates") {
    const certificates = await getCertificates();
    const rows: TerminalResources["certificates"] = certificates.filter(published).map(
      ({ _id, title, description, tags }) => ({ _id, title, description, tags: tags ?? [] }),
    );
    return Response.json(rows);
  }
  return Response.json({ error: "Unknown terminal resource" }, { status: 404 });
}
