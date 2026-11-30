import { ArrowRight, BookOpen, CalendarDays, ChevronRight, FilePenLine, HandHeart, Map, MapPin, UserPlus, Users } from "lucide-react";
import Link from "next/link";
import HeroSlider from "@/components/HeroSlider";
import { PollCard } from "@/components/PublicUI";
import { ArticleCard, PublicShell, SectionTitle } from "@/components/SiteChrome";
import { fmtDate, toDate } from "@/lib/format";
import { getActivePolls, getEvents, getProfiles, getPublishedArticles, getSettings } from "@/lib/public";
import { articleImage } from "@/lib/youtube";

export const dynamic = "force-dynamic";

const QUICK = [
  { icon: Users, title: "Derneğimiz", text: "Amaç, vizyon ve ilkelerimiz", href: "/dernegimiz" },
  { icon: Map, title: "Türk Dünyası", text: "Ülkeler, topluluklar ve kültür", href: "/makaleler?kategori=T%C3%BCrk%20D%C3%BCnyas%C4%B1" },
  { icon: FilePenLine, title: "Makaleler", text: "Araştırma, analiz ve yazılar", href: "/makaleler" },
  { icon: CalendarDays, title: "Etkinlikler", text: "Buluşmalar ve programlar", href: "/etkinlikler" },
  { icon: BookOpen, title: "Kütüphane", text: "Yayınlar ve arşiv", href: "/makaleler" },
  { icon: UserPlus, title: "Üyelik", text: "Bize katılın, birlikte güçlenelim", href: "/uyelik" },
];

export default async function Home() {
  const [s, articles, events, polls] = await Promise.all([getSettings(), getPublishedArticles(10), getEvents(true), getActivePolls()]);
  const authors = await getProfiles(articles.map((a) => a.authorId));
  const [featured, ...rest] = articles;

  return (
    <PublicShell s={s}>
      <HeroSlider s={s} />

      <main className="mx-auto max-w-[1400px] px-4 sm:px-6">
        {/* Hızlı erişim */}
        <section className="relative z-10 -mt-10 grid grid-cols-2 gap-2.5 sm:-mt-12 sm:gap-3 md:grid-cols-3 xl:grid-cols-6">
          {QUICK.map((q) => (
            <Link
              key={q.title}
              href={q.href}
              className="gold-border group flex items-center gap-2.5 rounded-xl bg-navy-900/90 px-3 py-3.5 backdrop-blur sm:gap-3 sm:px-4 sm:py-4 transition hover:-translate-y-0.5 hover:bg-navy-800"
            >
              <q.icon className="h-7 w-7 shrink-0 text-gold sm:h-8 sm:w-8" strokeWidth={1.5} />
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold text-white sm:text-base">{q.title}</div>
                <div className="truncate text-xs text-slate-400">{q.text}</div>
              </div>
              <ChevronRight className="hidden h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-white sm:block" />
            </Link>
          ))}
        </section>

        {/* Öne çıkan + Duyurular + Atlas */}
        <section className="mt-8 grid gap-5 lg:grid-cols-[1.75fr_1.1fr] xl:grid-cols-[1.75fr_1.1fr_0.85fr]">
          {featured ? (
            <Link href={`/makale/${featured.slug}`} className="panel-dark group grid overflow-hidden sm:grid-cols-2">
              <div className="relative aspect-[16/10] overflow-hidden bg-navy-800 sm:aspect-auto">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {articleImage(featured) && <img src={articleImage(featured)} alt="" className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" />}
                <div className="absolute inset-0 hidden bg-gradient-to-r from-transparent to-navy-900/90 sm:block" />
              </div>
              <div className="flex flex-col justify-center p-6 sm:p-7">
                <span className="w-fit rounded-md bg-turk-red px-2.5 py-1 text-xs font-semibold text-white">Öne Çıkan Makale</span>
                <h2 className="mt-3 font-display text-2xl font-bold leading-tight text-white group-hover:text-gold-light">{featured.title}</h2>
                {featured.summary && <p className="mt-3 line-clamp-3 text-sm text-slate-300">{featured.summary}</p>}
                <div className="mt-3 text-xs text-slate-400">
                  {authors[featured.authorId]?.name} · {fmtDate(featured.publishAt)}
                </div>
                <span className="btn-red mt-5 w-fit">
                  Makaleyi Oku <ArrowRight className="h-4 w-4" />
                </span>
              </div>
            </Link>
          ) : (
            <div className="panel-dark flex flex-col justify-center p-8">
              <span className="w-fit rounded-md bg-turk-red px-2.5 py-1 text-xs font-semibold text-white">Hoş geldiniz</span>
              <h2 className="mt-3 font-display text-2xl font-bold text-white">{s.slogan}</h2>
              <p className="mt-3 text-slate-300">{s.about || "Yakında burada makaleler yayınlanacak."}</p>
            </div>
          )}

          <div className="panel-dark p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-semibold text-white">
                <CalendarDays className="h-5 w-5 text-gold" /> Duyurular &amp; Etkinlikler
              </h2>
              <Link href="/etkinlikler" className="flex items-center gap-1 text-xs font-semibold text-turk-red hover:text-red-400">
                Tümü <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            {events.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-400">Yaklaşan etkinlik yok.</p>
            ) : (
              <ul className="space-y-2.5">
                {events.slice(0, 3).map((e) => {
                  const d = toDate(e.date);
                  return (
                    <li key={e.id}>
                      <Link href="/etkinlikler" className="group flex items-center gap-3 rounded-xl border border-white/10 p-2.5 transition hover:border-gold/40 hover:bg-white/[0.03]">
                        <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-lg bg-turk-red/90 text-white">
                          <span className="text-xl font-bold leading-none">{String(d?.getDate() ?? "").padStart(2, "0")}</span>
                          <span className="text-[11px]">{d?.toLocaleDateString("tr-TR", { month: "short" })}</span>
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="truncate font-medium text-white">{e.title}</div>
                          {e.location && (
                            <div className="mt-0.5 flex items-center gap-1 truncate text-xs text-slate-400">
                              <MapPin className="h-3.5 w-3.5 shrink-0" /> {e.location}
                            </div>
                          )}
                        </div>
                        <ChevronRight className="h-4 w-4 shrink-0 text-slate-500 group-hover:text-white" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <Link
            href="/makaleler?kategori=T%C3%BCrk%20D%C3%BCnyas%C4%B1"
            className="group relative min-h-64 overflow-hidden rounded-2xl border border-white/15 lg:col-span-2 xl:col-span-1"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={s.atlasImage || "/img/atlas.jpg"} alt="" className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/40 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5">
              <div>
                <h2 className="font-display text-xl font-bold leading-tight text-white">Türk Dünyası Kültür Atlası</h2>
                <p className="mt-1 text-sm text-slate-300">Ortak tarih, kültür, gelenek ve değerlerimiz.</p>
              </div>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/40 text-white transition group-hover:border-gold group-hover:text-gold">
                <ChevronRight className="h-5 w-5" />
              </span>
            </div>
          </Link>
        </section>

        {/* Son makaleler */}
        {rest.length > 0 && (
          <section className="mt-16">
            <SectionTitle
              action={
                <Link href="/makaleler" className="flex items-center gap-1 text-sm font-semibold text-turk-red hover:text-red-400">
                  Tüm makaleler <ArrowRight className="h-4 w-4" />
                </Link>
              }
            >
              Son Makaleler
            </SectionTitle>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {rest.slice(0, 6).map((a) => (
                <ArticleCard key={a.id} a={a} author={authors[a.authorId]} />
              ))}
            </div>
          </section>
        )}

        {/* Üyelik, bağış ve anket */}
        <section className={`mt-16 grid gap-5 ${polls.length ? "lg:grid-cols-[1.3fr_1fr]" : ""}`}>
          <div className="gold-border relative overflow-hidden rounded-2xl bg-gradient-to-r from-navy-900 via-navy-800 to-navy-900 px-5 py-10 text-center sm:px-10">
            <div className="twinkle absolute inset-0 opacity-40" />
            <div className="relative">
              <p className="font-script text-3xl text-white sm:text-4xl">{s.slogan}</p>
              <p className="mx-auto mt-3 max-w-2xl text-slate-300">
                {s.paymentsEnabled
                  ? "Türk dünyasının ortak geleceği için çalışan derneğimize katılın ya da faaliyetlerimize bağışınızla destek olun."
                  : "Türk dünyasının ortak geleceği için çalışan derneğimize katılın."}
              </p>
              <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                <Link href="/uyelik" className="btn-red">
                  <UserPlus className="h-4 w-4" /> Üye Ol
                </Link>
                {s.paymentsEnabled && (
                  <Link href="/bagis" className="btn-ghost-light">
                    <HandHeart className="h-4 w-4" /> Bağış Yap
                  </Link>
                )}
              </div>
            </div>
          </div>
          {polls[0] && <PollCard poll={polls[0]} />}
        </section>
      </main>
    </PublicShell>
  );
}
