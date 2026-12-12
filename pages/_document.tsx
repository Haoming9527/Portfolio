import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Html, Main, NextScript } from "next/document";
import { InlineHead as Head } from "../landing/InlineHead";
import { HomeAnalytics } from "../landing/HomeAnalytics";

// Apply the same selection as next-themes before the first paint.
const theme = `(function(){
  var theme = "dark";
  try { theme = localStorage.getItem("portfolio-theme") || theme; } catch {}
  if (theme === "system") theme = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  var mode = theme === "light" ? "light" : "dark";
  document.documentElement.className = mode;
  document.documentElement.style.colorScheme = mode;
})();`;

// This entry only wires up the shell. The panels and the WebGL worker
// still load on demand, with absolute URLs that work in either location.
let startup: string | undefined;
function HomeStartup() {
  try {
    startup ??= readFileSync(join(process.cwd(), "public/home-assets/start.js"), "utf8");
    if (startup && !/<\/script/i.test(startup)) {
      // The bundle is self-contained and follows the complete page markup.
      // Run it before layout so the clock and controls paint in their final state.
      return <script dangerouslySetInnerHTML={{ __html: startup }} />;
    }
  } catch {
    // Hosts may serve public files separately from the ISR function.
  }
  return <script defer src="/home-assets/start.js" />;
}

export default function Document() {
  return (
    <Html lang="en" data-scroll-behavior="smooth">
      <Head>
        <script dangerouslySetInnerHTML={{ __html: theme }} />
      </Head>
      <body id="top" className="antialiased">
        <Main />
        <NextScript />
        {process.env.NODE_ENV === "production" && <HomeStartup />}
        {process.env.VERCEL && <script defer src="/_vercel/insights/script.js" data-sdkn="@vercel/analytics" />}
        {process.env.VERCEL_ENV === "production" && <HomeAnalytics />}
      </body>
    </Html>
  );
}
