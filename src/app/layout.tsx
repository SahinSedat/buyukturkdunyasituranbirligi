import type { Metadata, Viewport } from "next";
// Yazı tipleri projeyle birlikte gelir (Google Fonts'a bağlı değil); Türkçe karakterleri içerir.
import "@fontsource/cinzel/500.css";
import "@fontsource/cinzel/600.css";
import "@fontsource/cinzel/700.css";
import "@fontsource/cinzel/800.css";
import "@fontsource/dancing-script/600.css";
import "@fontsource/dancing-script/700.css";
import MusicPlayer from "@/components/MusicPlayer";
import { AuthProvider } from "@/lib/auth";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_NAME, template: "%s · Turan Kengeşi" },
  description: "Kökümüz Bir, Geleceğimiz Bir. Türk dünyasının ortak kültür, tarih ve dayanışma platformu.",
  applicationName: SITE_NAME,
  keywords: ["Türk dünyası", "Turan", "Turan Kengeşi", "Turan Birliği", "dernek", "Türk kültürü", "Türk tarihi", "Aydın"],
  alternates: { canonical: "/" },
  openGraph: { type: "website", locale: "tr_TR", siteName: SITE_NAME, url: SITE_URL, images: ["/logo.jpg"] },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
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
        <AuthProvider>
          {children}
          <MusicPlayer />
        </AuthProvider>
      </body>
    </html>
  );
}
