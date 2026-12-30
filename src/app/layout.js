import { Archivo, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { getSiteSettings } from "@/lib/cms/queries";

// The width axis drives the condensed titles and the letters that widen near the pointer.
const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"] });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });

export async function generateMetadata() {
  const settings = await getSiteSettings();
  return {
    title: settings?.site_title ?? "Sanchit Pahurkar",
    description: settings?.site_description ?? undefined,
    icons: { icon: settings?.favicon_url || "/assets/favicon.ico" },
  };
}

// The theme providers live in the (site) and admin layouts: each area remembers its own theme.
export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${archivo.className} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
