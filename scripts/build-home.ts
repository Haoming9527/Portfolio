import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

// The static page has a small browser entry. Share the same React dialogs,
// games and WebGL worker source as the rest of the site.
export async function buildHome() {
  const { build } = await import("esbuild");
  const { default: postcss } = await import("postcss");
  const { default: tailwind } = await import("@tailwindcss/postcss");
  const { copyLibFiles } = await import("@qwik.dev/partytown/utils");
  const outdir = resolve("public/home-assets");
  await mkdir(outdir, { recursive: true });
  await copyLibFiles(resolve(outdir, "partytown"), { debugDir: false });
  const shared = {
    bundle: true, minify: true, target: "es2022", outdir,
    define: { "process.env.NODE_ENV": '"production"' },
    legalComments: "eof" as const,
  };
  await build({
    ...shared,
    entryPoints: { panels: "landing/panels.tsx" },
    format: "esm", splitting: true, jsx: "automatic",
    chunkNames: "chunks/[name]-[hash]",
    loader: { ".module.css": "local-css" },
  });
  await build({
    ...shared,
    entryPoints: { start: "landing/start.ts", sculpture: "app/components/home/sculpture.worker.ts" },
    format: "esm",
  });

  const from = resolve("app/globals.css");
  const { css } = await postcss([tailwind({ optimize: true })])
    .process(await readFile(from, "utf8"), { from });
  await writeFile(resolve(outdir, "utilities.css"), css);
}
