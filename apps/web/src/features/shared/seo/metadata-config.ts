import type { Metadata } from "next";
import { env } from "@/features/shared/env";

const appUrl = env.NEXT_PUBLIC_APP_URL;

export const metadataConfig: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "Portfolio",
    template: "%s | Portfolio",
  },
  description: "Personal portfolio site.",
  openGraph: {
    title: "Portfolio",
    description: "Personal portfolio site.",
    url: appUrl,
    siteName: "Portfolio",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
  },
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: appUrl,
  },
};
