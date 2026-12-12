import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

// Give the server trace a stable file to include before Turbopack assigns
// chunk names. The production compile hook fills it before prerendering.
export async function prepareHomeStyles() {
  await mkdir("build", { recursive: true });
  await writeFile("build/home-styles.json", "{}");
}

export async function collectHomeStyles({ distDir, projectDir }: { distDir: string; projectDir: string }) {
  const manifest = JSON.parse(await readFile(join(distDir, "build-manifest.json"), "utf8"));
  const pages: Record<string, string[]> = manifest.pages;
  const files = new Set([...(pages["/_app"] ?? []), ...(pages["/"] ?? [])]);
  const styles: Record<string, string> = {};
  for (const file of files) {
    if (file.endsWith(".css")) styles[file] = await readFile(join(distDir, file), "utf8");
  }
  await writeFile(join(projectDir, "build/home-styles.json"), JSON.stringify(styles));
}
