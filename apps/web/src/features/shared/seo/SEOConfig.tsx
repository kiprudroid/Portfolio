import type { ReactNode } from "react";
import { env } from "@/features/shared/env";

const appUrl = env.NEXT_PUBLIC_APP_URL;

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Portfolio",
  url: appUrl,
};

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Portfolio",
  url: appUrl,
};

export const SEOConfig = (): ReactNode => (
  <>
    <script
      type="application/ld+json"
      // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD is static
      dangerouslySetInnerHTML={{
        __html: JSON.stringify([websiteSchema, organizationSchema]),
      }}
    />
  </>
);
