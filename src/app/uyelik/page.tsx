import { BadgeCheck, CalendarDays, FileSignature, FilePenLine, HeartHandshake, Search, Upload, UserPlus, Users } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageBanner, PublicShell } from "@/components/SiteChrome";
import { getSettings } from "@/lib/public";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Üyelik" };

const STEPS = [
  { icon: UserPlus, t: "Hesap oluşturun", d: "Siteye e-posta ve şifrenizle üye olun." },
  { icon: FilePenLine, t: "Formu doldurun", d: "Hesabım sayfasında kimlik bilgilerinizi girin." },
  { icon: FileSignature, t: "İndirip imzalayın", d: "Bilgilerinizle dolu formu yazdırıp imzalayın." },
  { icon: Upload, t: "Yükleyin", d: "İmzalı formun fotoğrafını veya taramasını yükleyin." },
  { icon: BadgeCheck, t: "Onay", d: "Yönetim Kurulu onayıyla üye numaranız verilir." },
];

const PERKS = [
  { icon: CalendarDays, t: "Etkinliklere öncelik", d: "Konferans, çalıştay ve kültür buluşmalarından ilk siz haberdar olun." },
  { icon: Users, t: "Geniş bir topluluk", d: "Türk dünyasının dört bir yanından gönüldaşlarla tanışın." },
  { icon: HeartHandshake, t: "Ortak gelecek", d: "Dayanışma ve kültür projelerinde gönüllü olarak yer alın." },
];

export default async function MembershipPage() {
  const s = await getSettings();
  return (
    <PublicShell s={s}>
      <PageBanner eyebrow="Bize katılın" title="Dernek Üyeliği" desc={s.slogan} />
      <main className="mx-auto max-w-6xl space-y-12 px-4 py-10 sm:px-6 sm:py-12">
        <section>
          <h2 className="mb-6 text-center font-display text-2xl font-bold text-white">Nasıl üye olunur?</h2>
          <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {STEPS.map((st, i) => (
              <li key={st.t} className="panel-dark relative p-5">
                <span className="absolute right-4 top-3 font-display text-3xl font-bold text-white/10">{i + 1}</span>
                <st.icon className="h-7 w-7 text-gold" strokeWidth={1.5} />
                <h3 className="mt-3 font-semibold text-white">{st.t}</h3>
                <p className="mt-1 text-sm text-slate-400">{st.d}</p>
              </li>
            ))}
          </ol>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/hesabim" className="btn-red">
              <UserPlus className="h-4 w-4" /> Başvuruya başla
            </Link>
            <Link href="/uyelik/form?bos=1" className="btn-ghost-light">
              <FileSignature className="h-4 w-4" /> Boş formu indir
            </Link>
            <Link href="/uyelik-sorgula" className="btn-ghost-light">
              <Search className="h-4 w-4" /> Üyelik sorgula
            </Link>
          </div>
          <p className="mt-3 text-center text-xs text-slate-500">Hesabınız yoksa “Başvuruya başla” sizi önce giriş/kayıt sayfasına yönlendirir.</p>
        </section>

        {(s.entryFee || s.annualFee || s.statuteURL) && (
          <section className="gold-border grid gap-4 rounded-2xl bg-navy-900/80 p-6 sm:grid-cols-3">
            {s.entryFee && (
              <div>
                <div className="text-xs uppercase tracking-widest text-slate-500">Giriş aidatı</div>
                <div className="mt-1 text-2xl font-bold text-white">{s.entryFee}</div>
              </div>
            )}
            {s.annualFee && (
              <div>
                <div className="text-xs uppercase tracking-widest text-slate-500">Yıllık aidat</div>
                <div className="mt-1 text-2xl font-bold text-white">{s.annualFee}</div>
              </div>
            )}
            <div className="flex flex-col gap-2 sm:items-end sm:justify-center">
              {s.statuteURL && (
                <a href={s.statuteURL} target="_blank" className="text-sm text-gold-light underline">
                  Dernek tüzüğü
                </a>
              )}
              <Link href="/sayfa/uyelik-sozlesmesi" className="text-sm text-gold-light underline">
                Üyelik sözleşmesi
              </Link>
              <Link href="/bagis" className="text-sm text-gold-light underline">
                Aidat ve bağış hesapları
              </Link>
            </div>
          </section>
        )}

        <section className="grid gap-5 md:grid-cols-3">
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
        </section>
      </main>
    </PublicShell>
  );
}
