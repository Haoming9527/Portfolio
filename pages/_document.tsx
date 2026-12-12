import { Html, Head, Main, NextScript } from "next/document";

// Apply the same selection as next-themes before the first paint.
const theme = `(function(){
  var theme = "dark";
  try { theme = localStorage.getItem("portfolio-theme") || theme; } catch {}
  if (theme === "system") theme = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  var mode = theme === "light" ? "light" : "dark";
  document.documentElement.className = mode;
  document.documentElement.style.colorScheme = mode;
})();`;

const analytics = `window.dataLayer = window.dataLayer || [];
function gtag(){ dataLayer.push(arguments); }
gtag('js', new Date());
gtag('config', 'G-2XMBBZJPF4');`;

export default function Document() {
  return (
    <Html lang="en" data-scroll-behavior="smooth">
      <Head>
        <script dangerouslySetInnerHTML={{ __html: theme }} />
        {process.env.NODE_ENV === "development" && (
          // The development-only sheet is generated along with the panel bundles.
          // eslint-disable-next-line @next/next/no-css-tags
          <link rel="stylesheet" href="/home-assets/utilities.css" />
        )}
      </Head>
      <body id="top" className="antialiased">
        <Main />
        <NextScript />
        {process.env.NODE_ENV === "production" && (
          <script type="module" defer src="/home-assets/start.js" />
        )}
        {process.env.VERCEL && <script defer src="/_vercel/insights/script.js" data-sdkn="@vercel/analytics" />}
        {process.env.VERCEL_ENV === "production" && (
          <>
            {/* This static document has no Next.js client runtime for next/script. */}
            {/* eslint-disable-next-line @next/next/next-script-for-ga */}
            <script async src="https://www.googletagmanager.com/gtag/js?id=G-2XMBBZJPF4" />
            <script dangerouslySetInnerHTML={{ __html: analytics }} />
          </>
        )}
      </body>
    </Html>
  );
}
