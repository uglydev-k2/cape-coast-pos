import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Cape Coast POS",
  description: "Mobile point of sale for provision stores and small wholesale shops.",
  applicationName: "Cape Coast POS",
  appleWebApp: { capable: true, title: "CC POS", statusBarStyle: "default" },
  icons: { icon: "/icons/icon-192.png", apple: "/icons/apple-touch-icon.png" },
};

export const viewport: Viewport = {
  themeColor: "#0e4d3a",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-GH" className="h-full">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
