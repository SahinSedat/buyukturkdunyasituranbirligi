import { Globe, Linkedin } from "lucide-react";
import { siFacebook, siInstagram, siTelegram, siTiktok, siWhatsapp, siX, siYoutube } from "simple-icons";
import type { Social } from "@/lib/types";

const BRANDS: Partial<Record<keyof Social, { path: string; hex: string }>> = {
  x: siX,
  instagram: siInstagram,
  facebook: siFacebook,
  youtube: siYoutube,
  tiktok: siTiktok,
  telegram: siTelegram,
  whatsapp: siWhatsapp,
};

/** Sosyal medya marka logosu */
export function SocialIcon({ name, className = "h-4 w-4" }: { name: keyof Social; className?: string }) {
  const b = BRANDS[name];
  if (b)
    return (
      <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
        <path d={b.path} />
      </svg>
    );
  if (name === "linkedin") return <Linkedin className={className} />;
  return <Globe className={className} />;
}

/** Markanın kendi rengi (arka plan) */
export function brandBg(name: keyof Social): string {
  switch (name) {
    case "instagram":
      return "radial-gradient(circle at 30% 107%, #fdf497 0%, #fdf497 5%, #fd5949 45%, #d6249f 60%, #285AEB 90%)";
    case "linkedin":
      return "#0A66C2";
    case "x":
    case "tiktok":
      return "linear-gradient(135deg, #1a1a1a, #000)";
    case "web":
      return "linear-gradient(135deg, #e6c65c, #b8891a)";
    default:
      return `#${BRANDS[name]?.hex || "334155"}`;
  }
}
