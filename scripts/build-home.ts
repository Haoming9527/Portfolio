import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

// Prepare the original photograph once. Next fingerprints the imports so a
// visitor never waits for a cold image-optimizer request while scrolling.
async function buildPortrait() {
  const source = "public/profile.jpg";
  const { mtimeMs } = await stat(source);
  await mkdir("build", { recursive: true });
  const widths = [320, 544, 816, 1088];
  await Promise.all(widths.map(async width => {
    const file = `build/portrait-${width}.webp`;
    const previous = await stat(file).catch(() => null);
    if (previous && previous.mtimeMs >= mtimeMs) return;
    const { default: sharp } = await import("sharp");
    await sharp(source).autoOrient().resize({ width, withoutEnlargement: true })
      .webp({ quality: 83 }).toFile(file);
  }));
}

// The static page has a small browser entry. Share the same React dialogs,
// games and WebGL worker source as the rest of the site.
export async function buildHome() {
  const { build } = await import("esbuild");
  const { default: postcss } = await import("postcss");
  const { default: tailwind } = await import("@tailwindcss/postcss");
  const { copyLibFiles } = await import("@qwik.dev/partytown/utils");
  const outdir = resolve("public/home-assets");
  await mkdir(outdir, { recursive: true });
  await Promise.all([
    copyLibFiles(resolve(outdir, "partytown"), { debugDir: false }),
    buildPortrait(),
  ]);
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
    format: "iife",
  });

  const from = resolve("app/globals.css");
  const { css } = await postcss([tailwind({ optimize: true })])
    .process(await readFile(from, "utf8"), { from });
  await writeFile(resolve(outdir, "utilities.css"), css);
}
