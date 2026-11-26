import type { Metadata, Viewport } from "next";
// Yazı tipleri projeyle birlikte gelir (Google Fonts'a bağlı değil); Türkçe karakterleri içerir.
import "@fontsource/cinzel/500.css";
import "@fontsource/cinzel/600.css";
import "@fontsource/cinzel/700.css";
import "@fontsource/cinzel/800.css";
import "@fontsource/dancing-script/600.css";
import "@fontsource/dancing-script/700.css";
import { AuthProvider } from "@/lib/auth";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Büyük Türk Dünyası Turan Kengeşi Derneği", template: "%s · Turan Kengeşi" },
  description: "Kökümüz Bir, Geleceğimiz Bir. Türk dünyasının ortak kültür, tarih ve dayanışma platformu.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#060c1f",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
