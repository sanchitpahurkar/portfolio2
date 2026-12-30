import { ThemeProvider } from "next-themes";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { getNavLinks, getSiteSettings, getSocialLinks } from "@/lib/cms/queries";

export const revalidate = 3600;

export default async function SiteLayout({ children }) {
  const [settings, links, socials] = await Promise.all([getSiteSettings(), getNavLinks(), getSocialLinks()]);

  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false} storageKey="sp-theme">
      <div className="site flex min-h-screen flex-col text-[17px] leading-[1.55]">
        <Navbar brandName={settings?.brand_name ?? "Sanchit Pahurkar"} links={links} />
        <main className="flex-1 overflow-x-clip">{children}</main>
        <Footer socials={socials} email={settings?.contact_email} />
      </div>
    </ThemeProvider>
  );
}
