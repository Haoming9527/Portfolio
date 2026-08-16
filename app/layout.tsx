import type { Metadata } from "next";
import { Geist, Source_Serif_4 } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { Navbar } from "./components/Navbar";
import { Footer } from "./components/Footer";
import { ThemeProvider } from "./components/ThemeProvider";
import { BackToTop } from "./components/BackToTop";
import { Chat } from "./components/Chat";
import { CliProvider } from "./components/cli/CliContext";
import { LazyCli } from "./components/cli/LazyCli";
import { NextPageButton } from "./components/NextPageButton";
import { Analytics } from "@vercel/analytics/react";
import { FaviconTheme } from "./components/FaviconTheme";
import { ContactProvider } from "./components/ContactProvider";
import { ContactDialog } from "./components/ContactDialog";
import { JsonLd } from "./components/JsonLd";
import { DEFAULT_DESCRIPTION, DEFAULT_TITLE, SITE_NAME, SITE_URL } from "./lib/seo";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const sourceSerif = Source_Serif_4({
  variable: "--font-source-serif",
  subsets: ["latin"],
  display: "swap",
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
  keywords: ["Shen Haoming", "Haoming", "software developer", "Singapore", "full-stack", "AI engineering"],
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
      {
        url: "/favicon-light.ico",
        media: "(prefers-color-scheme: light)",
        type: "image/x-icon",
      },
      {
        url: "/favicon-dark.ico",
        media: "(prefers-color-scheme: dark)",
        type: "image/x-icon",
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${geistSans.variable} ${sourceSerif.variable} antialiased`}>
        <JsonLd />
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



        <ThemeProvider
          defaultTheme="system"
          storageKey="portfolio-theme"
        >
          <FaviconTheme />
          <ContactProvider>
            <CliProvider>
            <header role="banner">
              <Navbar />
            </header>
            <main role="main" id="main-content">
              {children}
            </main>
            <NextPageButton />
            <Footer />
            <BackToTop />
            <Chat />
            <LazyCli />
            <ContactDialog />
            <Analytics />
            </CliProvider>
          </ContactProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
