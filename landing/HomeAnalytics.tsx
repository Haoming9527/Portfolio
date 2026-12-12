import { partytownSnippet } from "@qwik.dev/partytown/integration";

const measurement = "G-2XMBBZJPF4";

// Give the first frame priority over worker registration. The timeout also
// starts analytics on busy devices, without waiting for user interaction.
const bootstrap = `window.addEventListener("load", function () {
  function start() {
    ${partytownSnippet({ lib: "/home-assets/partytown/", forward: ["dataLayer.push"] })}
  }
  if (window.requestIdleCallback) requestIdleCallback(start, { timeout: 1000 });
  else setTimeout(start, 0);
}, { once: true });`;

export function HomeAnalytics() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: bootstrap }} />
      <script type="text/partytown" async src={`https://www.googletagmanager.com/gtag/js?id=${measurement}`} />
      <script type="text/partytown" dangerouslySetInnerHTML={{ __html: `
        window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        gtag('js', new Date());
        gtag('config', '${measurement}');
      ` }} />
    </>
  );
}
