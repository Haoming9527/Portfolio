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
  title: "Shen Haoming - Software Developer",
  description: "Portfolio and guestbook of Shen Haoming, a software developer",
  metadataBase: new URL("https://shen-haoming.com"),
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
            <Analytics />
          </CliProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
