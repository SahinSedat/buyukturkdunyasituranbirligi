import { CalendarDays, FilePenLine, HeartHandshake, Users } from "lucide-react";
import type { Metadata } from "next";
import InboxForm from "@/components/InboxForm";
import { PageBanner, PublicShell } from "@/components/SiteChrome";
import { getSettings } from "@/lib/public";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Üyelik" };

const PERKS = [
  { icon: CalendarDays, t: "Etkinliklere öncelik", d: "Konferans, çalıştay ve kültür buluşmalarından ilk siz haberdar olun." },
  { icon: FilePenLine, t: "Yayınlara katkı", d: "Araştırma ve yazılarınızla derneğin yayın ekibine katılın." },
  { icon: Users, t: "Geniş bir topluluk", d: "Türk dünyasının dört bir yanından gönüldaşlarla tanışın." },
  { icon: HeartHandshake, t: "Ortak gelecek", d: "Dayanışma ve kültür projelerinde gönüllü olarak yer alın." },
];

export default async function MembershipPage() {
  const s = await getSettings();
  return (
    <PublicShell s={s}>
      <PageBanner eyebrow="Bize katılın" title="Üyelik Başvurusu" desc={s.slogan} />
      <main className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_1.3fr]">
        <div className="space-y-4">
          {PERKS.map((p) => (
            <div key={p.t} className="flex gap-4">
              <div className="gold-border flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-navy-900">
                <p.icon className="h-6 w-6 text-gold" strokeWidth={1.5} />
              </div>
              <div>
                <h3 className="font-semibold text-white">{p.t}</h3>
                <p className="text-sm text-slate-400">{p.d}</p>
              </div>
            </div>
          ))}
        </div>
        <InboxForm kind="membership" />
      </main>
    </PublicShell>
  );
}
