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

/** Üzerine gelince markanın kendi rengi */
export function brandColor(name: keyof Social): string {
  if (name === "linkedin") return "#0A66C2";
  const hex = BRANDS[name]?.hex;
  return !hex || hex === "000000" ? "#ffffff" : `#${hex}`;
}
