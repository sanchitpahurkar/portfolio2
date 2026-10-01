import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { getNavLinks, getSiteSettings, getSocialLinks } from "@/lib/cms/queries";

export const revalidate = 3600;

export default async function SiteLayout({ children }) {
  const [settings, links, socials] = await Promise.all([getSiteSettings(), getNavLinks(), getSocialLinks()]);

  return (
    <>
      <Navbar brandName={settings?.brand_name ?? "Sanchit Pahurkar"} links={links} />
      {children}
      <Footer socials={socials} />
    </>
  );
}
