import "../styles/globals.css";
import Head from "next/head";
import { CssBaseline } from "@mui/material";
import Layout from "../src/components/Layout";
import ToastProvider from "../src/components/ToastProvider";

export default function App({ Component, pageProps }) {
  return (
    <>
      <Head>
        <title>Control Vacaciones</title>
        <meta name="viewport" content="initial-scale=1, width=device-width" />
      </Head>
      <CssBaseline />
      <ToastProvider>
        <Layout>
          <Component {...pageProps} />
        </Layout>
      </ToastProvider>
    </>
  );
}
