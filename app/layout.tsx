import type { Metadata } from "next";
import localFont from "next/font/local";
import Script from "next/script";
import "./globals.css";
import { Navbar } from "./components/layout/Navbar";
import { Footer } from "./components/layout/Footer";
import { ThemeProvider } from "./components/layout/ThemeProvider";
import { CliProvider } from "./components/cli/CliContext";
import { LazyCli } from "./components/cli/LazyCli";
import { Analytics } from "@vercel/analytics/react";
import { ContactProvider } from "./components/contact/ContactProvider";
import { JsonLd } from "./components/layout/JsonLd";
import { DEFAULT_DESCRIPTION, DEFAULT_TITLE, SITE_NAME, SITE_URL } from "./lib/seo";

const GeistSans = localFont({
  src: "../node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2",
  variable: "--font-geist-sans",
  weight: "100 900",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: DEFAULT_TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: DEFAULT_DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  keywords: ["Shen Haoming", "Haoming", "AI engineer", "Singapore", "AI agents", "AI workflow", "full-stack development"],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_SG",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
  },
  icons: {
    icon: [
      { url: "/monogram-64.png", type: "image/png", sizes: "64x64", media: "(prefers-color-scheme: light)" },
      { url: "/monogram-white-64.png", type: "image/png", sizes: "64x64", media: "(prefers-color-scheme: dark)" },
    ],
    apple: { url: "/monogram-180.png", sizes: "180x180" },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body id="top" className={`${GeistSans.variable} antialiased`}>
        <a href="#main-content" className="skip-link">Skip to content</a>
        <JsonLd />
        {process.env.VERCEL_ENV === "production" && (
          <>
            <Script
              src="https://www.googletagmanager.com/gtag/js?id=G-2XMBBZJPF4"
              strategy="lazyOnload"
            />
            <Script id="google-analytics" strategy="lazyOnload">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', 'G-2XMBBZJPF4');
              `}
            </Script>
          </>
        )}
        <ThemeProvider defaultTheme="dark" storageKey="portfolio-theme">
          <ContactProvider>
            <CliProvider>
              <Navbar />
              <main id="main-content">{children}</main>
              <Footer />
              <LazyCli />
              {process.env.VERCEL && <Analytics />}
            </CliProvider>
          </ContactProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
