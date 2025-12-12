import "@/styles/globals.css";
import type { AppProps } from "next/app";
import Head from "next/head";
import { DataProvider } from "@/dataProvider";
import Loading from "@/components/loading/loading";

export default function App({ Component, pageProps }: AppProps) {
  return (
    <>
      <Head>
        <title>Infra Reporte</title>
        <link rel="icon" href="/logo.svg" />
      </Head>
      <Loading />
      <DataProvider>
        <Component {...pageProps} />
      </DataProvider>
    </>
  );
}
