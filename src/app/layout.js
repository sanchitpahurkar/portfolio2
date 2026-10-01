import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "next-themes";
import { getSiteSettings } from "@/lib/cms/queries";


const inter = Inter({ subsets: ["latin"] });

export async function generateMetadata() {
  const settings = await getSiteSettings();
  return {
    title: settings?.site_title ?? "Sanchit Pahurkar",
    description: settings?.site_description ?? undefined,
    icons: { icon: settings?.favicon_url || "/assets/favicon.ico" },
  };
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning className={inter.className}>
      <body>
        <ThemeProvider 
          enableSystem
          attribute="class"
          defaultTheme="light"
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
