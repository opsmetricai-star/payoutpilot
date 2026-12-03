import "@fontsource-variable/inter";
import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: { default: "PayoutPilot | Finance automation with AI you control", template: "%s | PayoutPilot" },
  description: "Accounts payable, mass payouts, procurement, expenses and cash forecasting in one connected workspace, with AI assistance and finance-grade controls.",
  icons: { icon: "/icon.svg" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
