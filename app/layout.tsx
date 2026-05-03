import type { Metadata, Viewport } from "next";
import "./styles.css";

export const metadata: Metadata = {
  title: "NutriLife Agent",
  description: "Mobile-first personal nutrition agent demo for wellness guidance.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "NutriLife"
  }
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#0f766e"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th">
      <body>{children}</body>
    </html>
  );
}
