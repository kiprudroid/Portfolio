import type { Metadata } from "next";
import type { ReactNode } from "react";
import { metadataConfig } from "@/features/shared/seo/metadata-config";
import { SEOConfig } from "@/features/shared/seo/SEOConfig";

export const metadata: Metadata = metadataConfig;

interface RootLayoutProps {
  children: ReactNode;
}

export const RootLayout = ({ children }: RootLayoutProps): ReactNode => (
  <html lang="en">
    <body>
      <SEOConfig />
      {children}
    </body>
  </html>
);

export default RootLayout;
