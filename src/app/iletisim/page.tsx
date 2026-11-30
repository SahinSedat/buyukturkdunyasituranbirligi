import { Mail, MapPin, Phone } from "lucide-react";
import type { Metadata } from "next";
import InboxForm from "@/components/InboxForm";
import { PageBanner, PublicShell, SocialLinks } from "@/components/SiteChrome";
import { getSettings } from "@/lib/public";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "İletişim" };

export default async function ContactPage() {
  const s = await getSettings();
  const rows = [
    { icon: MapPin, label: "Adres", value: s.address },
    { icon: Phone, label: "Telefon", value: s.phone, href: s.phone ? `tel:${s.phone.replace(/\s/g, "")}` : "" },
    { icon: Mail, label: "E-posta", value: s.email, href: s.email ? `mailto:${s.email}` : "" },
  ].filter((r) => r.value);

  return (
    <PublicShell s={s}>
      <PageBanner eyebrow="Bize ulaşın" title="İletişim" desc="Soru, öneri ve iş birliği talepleriniz için bize yazın." />
      <main className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_1.3fr]">
        <div className="space-y-4">
          {rows.map((r) => (
            <div key={r.label} className="panel-dark flex gap-4 p-5">
              <r.icon className="h-6 w-6 shrink-0 text-turk-red" />
              <div>
                <div className="text-xs uppercase tracking-widest text-slate-500">{r.label}</div>
                {r.href ? (
                  <a href={r.href} className="text-white hover:text-gold-light">
                    {r.value}
                  </a>
                ) : (
                  <div className="whitespace-pre-line text-white">{r.value}</div>
                )}
              </div>
            </div>
          ))}
          {Object.values(s.social || {}).some(Boolean) && (
            <div className="panel-dark gold-border p-5">
              <div className="mb-4 flex items-center gap-3">
                <span className="h-px flex-1 bg-gradient-to-r from-transparent to-gold/50" />
                <span className="font-display text-sm font-bold tracking-[0.3em] text-gold-light">SOSYAL MEDYA</span>
                <span className="h-px flex-1 bg-gradient-to-l from-transparent to-gold/50" />
              </div>
              <SocialLinks social={s.social} variant="cards" className="sm:!grid-cols-2" />
            </div>
          )}
        </div>
        <InboxForm kind="contact" />
      </main>
    </PublicShell>
  );
}
