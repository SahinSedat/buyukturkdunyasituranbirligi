import { Compass, Eye, Handshake } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Ornament, PageBanner, PublicShell } from "@/components/SiteChrome";
import { Avatar } from "@/components/ui";
import { getAllProfiles, getSettings } from "@/lib/public";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Derneğimiz" };

const PILLARS = [
  { icon: Compass, t: "Amacımız", d: "Türk dünyasının dilini, tarihini ve kültürel mirasını araştırmak, yaşatmak ve gelecek kuşaklara aktarmak." },
  { icon: Eye, t: "Vizyonumuz", d: "Türk toplulukları arasında kalıcı bir kültür ve dayanışma köprüsü olmak." },
  { icon: Handshake, t: "İlkelerimiz", d: "Bilimsellik, birlik ve beraberlik, karşılıklı saygı ve gönüllülük." },
];

export default async function AboutPage() {
  const [s, profiles] = await Promise.all([getSettings(), getAllProfiles()]);
  const team = profiles.filter((p) => p.name).sort((a, b) => a.name.localeCompare(b.name, "tr"));

  return (
    <PublicShell s={s}>
      <PageBanner eyebrow={`${s.namePrefix} ${s.name} ${s.nameSuffix}`} title="Derneğimiz" desc={s.slogan} />
      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid items-center gap-10 md:grid-cols-[260px_1fr]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={s.logoURL || "/logo.jpg"} alt="" className="mx-auto w-56 rounded-full shadow-[0_0_60px_rgba(215,31,38,0.3)] md:w-full" />
          <div>
            <h2 className="font-display text-2xl font-bold text-white">Hakkımızda</h2>
            <p className="mt-4 whitespace-pre-line text-lg leading-8 text-slate-300">{s.about || "Derneğimizin tanıtım metni yakında eklenecek."}</p>
          </div>
        </div>

        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {PILLARS.map((p) => (
            <div key={p.t} className="gold-border rounded-2xl bg-navy-900/80 p-6">
              <p.icon className="h-8 w-8 text-gold" strokeWidth={1.5} />
              <h3 className="mt-3 font-display text-lg font-bold text-white">{p.t}</h3>
              <p className="mt-2 text-sm text-slate-400">{p.d}</p>
            </div>
          ))}
        </div>

        {team.length > 0 && (
          <section id="ekibimiz" className="mt-16 scroll-mt-28">
            <div className="text-center">
              <h2 className="font-display text-2xl font-bold text-white">Yazarlarımız ve Yönetimimiz</h2>
              <Ornament className="mx-auto mt-3" />
            </div>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {team.map((p) => (
                <Link key={p.id} href={`/yazar/${p.id}`} className="panel-dark flex items-center gap-4 p-5 transition hover:border-gold/50">
                  <Avatar src={p.photoURL} name={p.name} size={64} />
                  <div className="min-w-0">
                    <div className="font-semibold text-white">{p.name}</div>
                    <div className="text-sm text-gold">{p.title}</div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
    </PublicShell>
  );
}
