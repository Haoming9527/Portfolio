import { readFileSync } from "node:fs";
import { join } from "node:path";
// This subclass is imported exclusively by pages/_document.tsx.
// eslint-disable-next-line @next/next/no-document-import-in-page
import { Head } from "next/document";

let styles: Record<string, string> | undefined;

export class InlineHead extends Head {
  override getCssLinks(files: Parameters<Head["getCssLinks"]>[0]) {
    const { isDevelopment, __NEXT_DATA__, unstable_runtimeJS, dynamicImports, assetPrefix = "", cssAssetQueryString } = this.context;
    if (isDevelopment || __NEXT_DATA__.page !== "/" || unstable_runtimeJS !== false ||
        dynamicImports.some(file => file.endsWith(".css"))) {
      return super.getCssLinks(files);
    }

    // Preserve the shared/page order from Next. Fall back to the complete
    // set of links if a deployment lacks even one of the expected chunks.
    const names = files.allFiles.filter(file => file.endsWith(".css"));
    try {
      const chunks = styles ??= JSON.parse(readFileSync(join(process.cwd(), "build/home-styles.json"), "utf8"));
      if (!names.length || names.some(name => !chunks[name])) return super.getCssLinks(files);

      const css = names.map(name => {
        // Relative font URLs now resolve against the document. Match the
        // font preload's prefix and deployment token to avoid a second fetch.
        const base = new URL(name, "https://next.local/_next/");
        return chunks[name].replace(/url\(\s*(["']?)([^"')]+)\1\s*\)/g, (match: string, _quote: string, url: string) => {
          if (/^(?:[a-z]+:|\/|#)/i.test(url)) return match;
          const { pathname, search, hash } = new URL(url, base);
          return `url("${assetPrefix}${pathname}${search || cssAssetQueryString}${hash}")`;
        });
      }).join("\n");
      if (/<\/style/i.test(css)) return super.getCssLinks(files);
      return [<style key="home" nonce={this.props.nonce} dangerouslySetInnerHTML={{ __html: css }} />];
    } catch {
      return super.getCssLinks(files);
    }
  }
}
