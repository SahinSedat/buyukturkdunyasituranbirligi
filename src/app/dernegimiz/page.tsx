import {
  BookOpen, Building2, CalendarDays, Compass, Eye, Gavel, Globe2, HandHeart, Handshake, Landmark, Languages, Medal, Scale, ScrollText,
  ShieldCheck, Users, Vote,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Ornament, PageBanner, PortraitCard, PublicShell } from "@/components/SiteChrome";
import { DERNEK_INFO } from "@/lib/pages";
import { getSettings } from "@/lib/public";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Derneğimiz",
  description: "Türk İslam Dünyası Turan Kengeşi Sosyal Yardımlaşma ve Dayanışma Derneği: amacımız, vizyonumuz, çalışma alanlarımız ve dernek yönetimimiz.",
  alternates: { canonical: "/dernegimiz" },
};

// Aşağıdaki metinler Dernek Tüzüğü'nden (md. 2, 3, 7, 12-15, 23) özetlenmiştir.
const DEFAULT_ABOUT =
  "Derneğimiz, sivil toplum faaliyetlerinin etkinleştirilmesi ve geliştirilmesini sağlamak ve bu konuda çalışmalar yapan kişi ve kuruluşlara destek vermek amacıyla Aydın’da kurulmuştur. Türk Milleti ile Türk Dünyasında dilde, fikirde ve işte birlik ülküsünü gerçekleştirmek; Türk kültürünü ve değerlerini yaşatmak, Türk dilini korumak ve geliştirmek; soydaşlarımız arasında yardımlaşma ve dayanışmayı güçlendirmek için yurt içinde ve yurt dışında sosyal ve kültürel alanda faaliyet gösterir.";

const PILLARS = [
  {
    icon: Compass,
    t: "Amacımız",
    d: "Türk Milleti ile Türk Dünyasında dilde, fikirde ve işte birlik ülküsünü gerçekleştirmek; Türk kültürünü ve değerlerini yaşatmak, Türk dilini korumak ve geliştirmek.",
  },
  {
    icon: Eye,
    t: "Vizyonumuz",
    d: "Türk devletleri ve toplulukları arasında ekonomik, sosyal ve kültürel iş birliğiyle güçlü birliktelikler oluşturmak; “Turan Birliği”nin kurulmasına vesile olmak.",
  },
  {
    icon: Handshake,
    t: "İlkelerimiz",
    d: "Milli ve manevi değerlerimize bağlılık, ayrım yapmadan güven ve huzur içinde yardımlaşma, dayanışma ve karşılıklı saygı.",
  },
];

const WORKS = [
  { icon: BookOpen, t: "Eğitim ve bilim", d: "Kurs, seminer, konferans, panel, kongre ve sempozyumlar; Türk bilim ve fikir insanlarını bir araya getirmek." },
  { icon: Languages, t: "Türk dili ve kültürü", d: "Türkçe eğitimini ve Türk müziğini yaygınlaştırmak; Türk kültürünü yaşatan şölen ve şenlikler düzenlemek." },
  { icon: Medal, t: "Sanat ve spor", d: "Edebiyat, resim, sinema, okçuluk ve spor alanlarında Türk sanatını yaşatan sanatçılara destek olmak." },
  { icon: HandHeart, t: "Yardımlaşma", d: "Yetim ve öksüz kalan soydaş çocuklarına sahip çıkmak, eğitim hayatlarını sürdürmelerine destek olmak." },
  { icon: Globe2, t: "Türk dünyası ile iş birliği", d: "Türk devlet ve topluluklarını ziyaret etmek, sivil toplum kuruluşlarıyla ortak projeler ve ticari ilişkiler geliştirmek." },
  { icon: ScrollText, t: "Yayın ve tanıtım", d: "Gazete, dergi, kitap, bülten ve sosyal medya yoluyla çalışmalarımızı ve ortak değerlerimizi tanıtmak." },
];

const ORGANS = [
  { icon: Vote, t: "Genel Kurul", d: "Derneğin en yetkili karar organı; 3 yılda bir Ekim ayında toplanır." },
  { icon: Landmark, t: "Yönetim Kurulu", d: "7 asıl, 7 yedek üye. Derneği temsil eder, kararları uygular." },
  { icon: Scale, t: "Denetim Kurulu", d: "3 asıl, 3 yedek üye. Yılda en az bir kez denetim yapar." },
  { icon: Gavel, t: "Disiplin Kurulu", d: "3 asıl, 3 yedek üye. Şikâyetleri inceler, öneride bulunur." },
  { icon: ShieldCheck, t: "Onur Kurulu", d: "3 asıl, 3 yedek üye. Yönetime fikri destek ve görüş sunar." },
];

export default async function AboutPage() {
  const s = await getSettings();
  const facts = [
    { icon: Building2, l: "Merkez", v: DERNEK_INFO.merkez },
    { icon: CalendarDays, l: "Kuruluş", v: DERNEK_INFO.kurulus },
    { icon: ScrollText, l: "Dernek Kütük No", v: DERNEK_INFO.kutukNo },
    { icon: Globe2, l: "Faaliyet alanı", v: "Sosyal ve kültürel · Yurt içi ve yurt dışı" },
  ];

  return (
    <PublicShell s={s}>
      <PageBanner eyebrow={`${s.namePrefix} ${s.name} ${s.nameSuffix}`} title="Derneğimiz" desc={s.slogan} />
      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        {/* Hakkımızda */}
        <section className="grid items-center gap-10 md:grid-cols-[280px_1fr]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={s.logoURL || "/logo.jpg"} alt={`${s.name} logosu`} className="mx-auto w-56 rounded-full shadow-[0_0_60px_rgba(215,31,38,0.3)] md:w-full" />
          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.3em] text-turk-red">Hakkımızda</div>
            <h2 className="mt-2 font-display text-2xl font-bold leading-snug text-white sm:text-3xl">{s.officialName}</h2>
            <p className="mt-5 whitespace-pre-line text-[17px] leading-8 text-slate-300">{s.about || DEFAULT_ABOUT}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/sayfa/tuzuk" className="btn-red">
                <ScrollText className="h-4 w-4" /> Dernek Tüzüğü
              </Link>
              <Link href="/uyelik" className="btn-ghost-light">
                <Users className="h-4 w-4" /> Üye Ol
              </Link>
            </div>
          </div>
        </section>

        {/* Künye */}
        <section className="gold-border mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-gold/20 md:grid-cols-4">
          {facts.map((f) => (
            <div key={f.l} className="flex flex-col items-center gap-1 bg-navy-900 px-4 py-5 text-center">
              <f.icon className="h-6 w-6 text-gold" strokeWidth={1.5} />
              <div className="mt-1 text-[11px] uppercase tracking-widest text-slate-500">{f.l}</div>
              <div className="font-display text-sm font-bold text-white sm:text-base">{f.v}</div>
            </div>
          ))}
        </section>

        {/* Amaç / Vizyon / İlkeler */}
        <section className="mt-14 grid gap-5 md:grid-cols-3">
          {PILLARS.map((p) => (
            <div key={p.t} className="gold-border relative overflow-hidden rounded-2xl bg-gradient-to-b from-navy-800/80 to-navy-900/80 p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gold/10 ring-1 ring-gold/30">
                <p.icon className="h-6 w-6 text-gold" strokeWidth={1.5} />
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-white">{p.t}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-300">{p.d}</p>
            </div>
          ))}
        </section>

        {/* Çalışma alanları */}
        <section className="mt-20">
          <div className="text-center">
            <div className="text-xs font-semibold uppercase tracking-[0.3em] text-turk-red">Tüzük md. 3</div>
            <h2 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">Çalışma Alanlarımız</h2>
            <Ornament className="mx-auto mt-3" />
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {WORKS.map((w) => (
              <div key={w.t} className="panel-dark flex gap-4 p-5 transition hover:border-gold/40">
                <w.icon className="mt-0.5 h-7 w-7 shrink-0 text-turk-red" strokeWidth={1.5} />
                <div>
                  <h3 className="font-semibold text-white">{w.t}</h3>
                  <p className="mt-1 text-sm leading-6 text-slate-400">{w.d}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Turan Birliği alıntı */}
        <section className="relative mt-16 overflow-hidden rounded-2xl border border-gold/30 bg-gradient-to-r from-navy-900 via-navy-800 to-navy-900 px-6 py-10 text-center sm:px-12">
          <div className="twinkle absolute inset-0 opacity-40" />
          <blockquote className="relative mx-auto max-w-3xl font-display text-lg leading-relaxed text-white sm:text-2xl">
            “Aynı milli ve manevi değerlerde bütünleşmek ve yardımlaşarak daha da güçlenmek amacıyla{" "}
            <span className="gold-text font-bold">TURAN BİRLİĞİ</span>’nin kurulmasına vesile olmak öncelikli önerimizdir.”
          </blockquote>
          <div className="relative mt-4 text-xs uppercase tracking-[0.3em] text-slate-400">Dernek Tüzüğü · Madde 3</div>
        </section>

        {/* Dernek yönetimi */}
        {s.board?.length > 0 && (
          <section id="yonetim" className="mt-20 scroll-mt-28">
            <div className="text-center">
              <div className="text-xs font-semibold uppercase tracking-[0.3em] text-turk-red">Yönetim Kurulu</div>
              <h2 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">Dernek Yönetimi</h2>
              <Ornament className="mx-auto mt-3" />
            </div>
            <div className="mt-10 grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
              {s.board.map((m, k) => (
                <PortraitCard key={k} name={m.name} title={m.title} photoURL={m.photoURL} />
              ))}
            </div>
          </section>
        )}

        {/* Organlar */}
        <section className="mt-20">
          <div className="text-center">
            <div className="text-xs font-semibold uppercase tracking-[0.3em] text-turk-red">Tüzük md. 7</div>
            <h2 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">Dernek Organları</h2>
            <Ornament className="mx-auto mt-3" />
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {ORGANS.map((o) => (
              <div key={o.t} className="gold-border rounded-2xl bg-navy-900/80 p-5 text-center">
                <o.icon className="mx-auto h-8 w-8 text-gold" strokeWidth={1.5} />
                <h3 className="mt-3 font-display text-base font-bold text-white">{o.t}</h3>
                <p className="mt-2 text-xs leading-5 text-slate-400">{o.d}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Alt çağrı */}
        <section className="mt-16 flex flex-col items-center gap-4 rounded-2xl border border-white/10 bg-navy-900/60 p-8 text-center sm:flex-row sm:text-left">
          <div className="flex-1">
            <h3 className="font-display text-xl font-bold text-white">Bu yolda bizimle olun</h3>
            <p className="mt-1 text-sm text-slate-400">Derneğimizin amaç ve ilkelerini benimseyen herkes üyelik başvurusunda bulunabilir.</p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/uyelik" className="btn-red">
              Üyelik başvurusu
            </Link>
            <Link href="/yazarlar" className="btn-ghost-light">
              Yazarlarımız
            </Link>
          </div>
        </section>
      </main>
    </PublicShell>
  );
}
