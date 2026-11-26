import type { Metadata } from "next";
import Link from "next/link";
import { PageBanner, PublicShell } from "@/components/SiteChrome";
import { getEvents, getPublishedArticles, getSettings } from "@/lib/public";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Galeri" };

export default async function GalleryPage() {
  const [s, articles, events] = await Promise.all([getSettings(), getPublishedArticles(60), getEvents()]);
  const items = [
    ...events.filter((e) => e.coverURL).map((e) => ({ id: `e-${e.id}`, src: e.coverURL, title: e.title, href: "/etkinlikler" })),
    ...articles.filter((a) => a.coverURL).map((a) => ({ id: `a-${a.id}`, src: a.coverURL, title: a.title, href: `/makale/${a.slug}` })),
    ...(s.heroSlides || []).filter((h) => h.image).map((h, i) => ({ id: `h-${i}`, src: h.image, title: h.title, href: h.link || "/" })),
  ];

  return (
    <PublicShell s={s}>
      <PageBanner eyebrow="Fotoğraflar" title="Galeri" desc="Etkinliklerimizden ve yayınlarımızdan kareler." />
      <main className="mx-auto max-w-[1400px] px-4 py-12 sm:px-6">
        {items.length === 0 ? (
          <p className="py-20 text-center text-slate-400">Galeri yakında dolacak.</p>
        ) : (
          <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
            {items.map((it) => (
              <Link key={it.id} href={it.href} className="group relative mb-4 block break-inside-avoid overflow-hidden rounded-xl border border-white/10">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={it.src} alt={it.title} loading="lazy" className="w-full transition duration-500 group-hover:scale-105" />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-950/95 to-transparent p-4 pt-10 opacity-0 transition group-hover:opacity-100">
                  <div className="text-sm font-medium text-white">{it.title}</div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </PublicShell>
  );
}
