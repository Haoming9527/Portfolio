import Head from "next/head";
import localFont from "next/font/local";
import { useEffect } from "react";
import { preinit } from "react-dom";
import type { GetStaticProps } from "next";
import { client } from "../app/lib/sanity";
import { DEFAULT_DESCRIPTION, DEFAULT_TITLE, SITE_NAME, SITE_URL } from "../app/lib/seo";
import type { Technology } from "../app/lib/interface";
import { Navbar } from "../app/components/layout/Navbar";
import { ContactProvider } from "../app/components/contact/ContactProvider";
import { CliProvider, useCli } from "../app/components/cli/CliContext";
import { LazyCli } from "../app/components/cli/LazyCli";
import { JsonLd } from "../app/components/layout/JsonLd";
import { Intro } from "../app/components/home/Intro";
import { About } from "../app/components/home/About";
import { Footer } from "../app/components/layout/Footer";
import { initNavigation } from "../app/components/layout/initNavigation";
import { initPrism } from "../app/components/home/initPrism";

// Only this landing page is static. Next still regenerates its HTML from
// Sanity, while small browser modules run the controls without hydration.
export const config = { runtime: "nodejs", unstable_runtimeJS: false };

const geist = localFont({
  src: "../node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2",
  variable: "--font-geist-sans",
  weight: "100 900",
});

type Props = { tools: Technology[] };
// Dev calls getStaticProps for every refresh. Match the production ISR window.
const refreshSeconds = 30;
let cachedPreview: { props: Props; until: number } | undefined;
export const getStaticProps: GetStaticProps<Props> = async () => {
  if (process.env.NODE_ENV === "development" && cachedPreview && cachedPreview.until > Date.now()) {
    return { props: cachedPreview.props, revalidate: refreshSeconds };
  }
  const tools = await client.fetch<Technology[]>(
    '*[_type == "technology"] | order(orderRank asc) { name, _id, link }'
  );
  const props = { tools };
  if (process.env.NODE_ENV === "development") {
    cachedPreview = { props, until: Date.now() + refreshSeconds * 1000 };
  }
  return { props, revalidate: refreshSeconds };
};

// In development Next.js does hydrate pages to support Fast Refresh.
function PreviewControls() {
  const { openCli } = useCli();
  useEffect(() => {
    const disposeScene = initPrism(document);
    const disposeNav = initNavigation(document);
    const controller = new AbortController();
    const preparePanel = (event: Event) => {
      if (!(event.target as Element).closest("[data-panel], [data-cli-name]")) return;
      preinit("/home-assets/utilities.css", { as: "style" });
      controller.abort();
    };
    for (const type of ["pointerdown", "focusin", "click"]) {
      document.addEventListener(type, preparePanel, { capture: true, signal: controller.signal });
    }
    const name = document.querySelector<HTMLElement>("[data-cli-name]");
    const terminal = document.querySelector<HTMLElement>("header [data-panel=terminal]");
    name?.addEventListener("dblclick", openCli);
    terminal?.addEventListener("click", openCli);
    return () => {
      controller.abort();
      disposeScene();
      disposeNav();
      name?.removeEventListener("dblclick", openCli);
      terminal?.removeEventListener("click", openCli);
    };
  }, [openCli]);
  return <LazyCli />;
}

export default function Home({ tools }: Props) {
  return (
    <>
      <Head>
        <title>{DEFAULT_TITLE}</title>
        <meta name="description" content={DEFAULT_DESCRIPTION} />
        <meta name="author" content={SITE_NAME} />
        <meta name="application-name" content={SITE_NAME} />
        <link rel="canonical" href={SITE_URL} />
        <link rel="manifest" href="/manifest.webmanifest" />
        <link rel="icon" href="/monogram-64.png" type="image/png" sizes="64x64" media="(prefers-color-scheme: light)" />
        <link rel="icon" href="/monogram-white-64.png" type="image/png" sizes="64x64" media="(prefers-color-scheme: dark)" />
        <link rel="apple-touch-icon" href="/monogram-180.png" sizes="180x180" />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={SITE_URL} />
        <meta property="og:site_name" content={SITE_NAME} />
        <meta property="og:locale" content="en_SG" />
        <meta property="og:title" content={DEFAULT_TITLE} />
        <meta property="og:description" content={DEFAULT_DESCRIPTION} />
        <meta property="og:image" content={SITE_URL + "/opengraph-image"} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={DEFAULT_TITLE} />
        <meta name="twitter:description" content={DEFAULT_DESCRIPTION} />
        <meta name="twitter:image" content={SITE_URL + "/opengraph-image"} />
      </Head>
      <div className={`${geist.variable} ${geist.className}`}>
        <a href="#main-content" className="skip-link">Skip to content</a>
        <JsonLd />
        <ContactProvider>
          <CliProvider>
            <Navbar staticHome />
            <main id="main-content">
              <Intro />
              <About tools={tools} />
            </main>
            <Footer />
            {process.env.NODE_ENV === "development" && <PreviewControls />}
          </CliProvider>
        </ContactProvider>
        <div id="panel-root" />
        <span id="panel-status" className="sr-only" role="status" />
      </div>
      <style jsx global>{`body { font-family: ${geist.style.fontFamily}; }`}</style>
    </>
  );
}
