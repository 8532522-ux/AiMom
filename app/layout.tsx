import type { Metadata, Viewport } from "next";
import "@fontsource-variable/assistant";
import "@fontsource-variable/rubik";
import "./globals.css";

export const metadata: Metadata = {
  title: "aiMom · דפי צביעה ופעילות אישיים",
  description: "מעלים תמונה של הילד, בוחרים גיל – ומקבלים דף צביעה ופעילות מותאם, מוכן להדפסה.",
  icons: { icon: "/favicon.svg" },
};

export const viewport: Viewport = {
  themeColor: "#f8f8f7",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="he" dir="rtl">
      <body className="min-h-screen font-sans">{children}</body>
    </html>
  );
}
