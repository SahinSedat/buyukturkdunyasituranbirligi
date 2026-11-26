import type { Metadata } from "next";
import { ArticleCard, PageBanner, PublicShell } from "@/components/SiteChrome";
import { getProfiles, getPublishedArticles, getSettings } from "@/lib/public";
import { plainText } from "@/lib/sanitize";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Makaleler" };

export default async function ArticlesPublic({ searchParams }: { searchParams: Promise<{ kategori?: string; q?: string }> }) {
  const { kategori, q } = await searchParams;
  const [s, all] = await Promise.all([getSettings(), getPublishedArticles(100)]);
  const term = (q || "").trim().toLocaleLowerCase("tr-TR");
  const articles = all.filter(
    (a) =>
      (!kategori || a.category === kategori) &&
      (!term || `${a.title} ${a.summary} ${a.tags.join(" ")} ${plainText(a.content)}`.toLocaleLowerCase("tr-TR").includes(term)),
  );
  const authors = await getProfiles(articles.map((a) => a.authorId));
  const cats = s.categories.filter((c) => all.some((a) => a.category === c));

  const chip = (active: boolean) =>
    `rounded-full px-4 py-1.5 text-sm transition ${active ? "bg-turk-red text-white" : "border border-white/15 text-slate-300 hover:border-gold hover:text-white"}`;

  return (
    <PublicShell s={s}>
      <PageBanner
        eyebrow={q ? "Arama" : "Yayınlarımız"}
        title={q ? `“${q}”` : kategori || "Makaleler"}
        desc={q ? `${articles.length} sonuç bulundu.` : "Türk dünyasının tarihi, kültürü ve geleceği üzerine araştırma ve yazılar."}
      />
      <main className="mx-auto max-w-[1400px] px-4 py-10 sm:px-6">
        {cats.length > 0 && (
          <div className="mb-8 flex flex-wrap justify-center gap-2">
            <a href="/makaleler" className={chip(!kategori && !q)}>
              Tümü
            </a>
            {cats.map((c) => (
              <a key={c} href={`/makaleler?kategori=${encodeURIComponent(c)}`} className={chip(kategori === c)}>
                {c}
              </a>
            ))}
          </div>
        )}
        {articles.length === 0 ? (
          <p className="py-20 text-center text-slate-400">Bu bölümde henüz makale yok.</p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((a) => (
              <ArticleCard key={a.id} a={a} author={authors[a.authorId]} />
            ))}
          </div>
        )}
      </main>
    </PublicShell>
  );
}
