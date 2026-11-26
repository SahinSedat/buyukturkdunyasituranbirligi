import { CalendarDays, MapPin } from "lucide-react";
import type { Metadata } from "next";
import { PageBanner, PublicShell } from "@/components/SiteChrome";
import { fmtDate, toDate } from "@/lib/format";
import { getEvents, getSettings } from "@/lib/public";
import type { EventItem } from "@/lib/types";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Etkinlikler" };

function EventList({ items, past }: { items: EventItem[]; past?: boolean }) {
  return (
    <div className="grid gap-5 md:grid-cols-2">
      {items.map((e) => {
        const d = toDate(e.date);
        return (
          <div key={e.id} className={`panel-dark flex overflow-hidden ${past ? "opacity-70" : ""}`}>
            <div className={`flex w-24 shrink-0 flex-col items-center justify-center text-white ${past ? "bg-navy-700" : "bg-turk-red"}`}>
              <span className="text-3xl font-bold leading-none">{String(d?.getDate() ?? "").padStart(2, "0")}</span>
              <span className="mt-1 text-sm">{d?.toLocaleDateString("tr-TR", { month: "long" })}</span>
              <span className="text-xs opacity-80">{d?.getFullYear()}</span>
            </div>
            <div className="min-w-0 flex-1 p-5">
              <h3 className="font-display text-lg font-bold text-white">{e.title}</h3>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <CalendarDays className="h-4 w-4 text-gold" /> {fmtDate(e.date, true)}
                </span>
                {e.location && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-4 w-4 text-gold" /> {e.location}
                  </span>
                )}
              </div>
              {e.description && <p className="mt-3 whitespace-pre-line text-sm text-slate-300">{e.description}</p>}
            </div>
            {e.coverURL && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={e.coverURL} alt="" className="hidden w-40 shrink-0 object-cover lg:block" />
            )}
          </div>
        );
      })}
    </div>
  );
}

export default async function EventsPublic() {
  const [s, events] = await Promise.all([getSettings(), getEvents()]);
  const now = Date.now();
  const upcoming = events.filter((e) => (toDate(e.date)?.getTime() ?? 0) >= now);
  const past = events.filter((e) => (toDate(e.date)?.getTime() ?? 0) < now).reverse();

  return (
    <PublicShell s={s}>
      <PageBanner eyebrow="Duyurular" title="Etkinlikler" desc="Konferanslar, kültür buluşmaları ve programlarımız." />
      <main className="mx-auto max-w-[1400px] px-4 py-12 sm:px-6">
        <h2 className="mb-5 font-display text-2xl font-bold text-white">Yaklaşan Etkinlikler</h2>
        {upcoming.length ? <EventList items={upcoming} /> : <p className="text-slate-400">Şu an planlanmış etkinlik yok.</p>}
        {past.length > 0 && (
          <>
            <h2 className="mb-5 mt-14 font-display text-2xl font-bold text-white">Geçmiş Etkinlikler</h2>
            <EventList items={past} past />
          </>
        )}
      </main>
    </PublicShell>
  );
}
