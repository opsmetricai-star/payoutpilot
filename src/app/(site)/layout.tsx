import { ChatWidget } from "@/components/site/ChatWidget";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main className="pt-[86px] lg:pt-[100px]">{children}</main>
      <Footer />
      <ChatWidget />
    </>
  );
}
