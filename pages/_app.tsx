import type { AppProps } from "next/app";
import "../landing/shell.css";

export default function App({ Component, pageProps }: AppProps) {
  return <Component {...pageProps} />;
}
