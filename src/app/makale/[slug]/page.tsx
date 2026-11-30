import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleCard, Ornament, PublicShell, SocialLinks } from "@/components/SiteChrome";
import { Avatar } from "@/components/ui";
import { fmtDate } from "@/lib/format";
import { getArticleBySlug, getArticlesByAuthor, getProfile, getSettings } from "@/lib/public";
import { cleanHtml } from "@/lib/sanitize";
import { articleImage, youtubeEmbed, youtubeId } from "@/lib/youtube";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const a = await getArticleBySlug(decodeURIComponent(slug));
  if (!a) return { title: "Makale bulunamadı" };
  const title = a.seoTitle || a.title;
  const description = a.seoDescription || a.summary;
  return {
    title,
    description,
    openGraph: { title, description, type: "article", images: articleImage(a) && !articleImage(a).startsWith("data:") ? [articleImage(a)] : [] },
  };
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const [s, a] = await Promise.all([getSettings(), getArticleBySlug(decodeURIComponent(slug))]);
  if (!a) notFound();
  const [author, more] = await Promise.all([getProfile(a.authorId), getArticlesByAuthor(a.authorId)]);
  const others = more.filter((x) => x.id !== a.id).slice(0, 3);
  const vid = youtubeId(a.videoURL);
  const bg = articleImage(a);

  return (
    <PublicShell s={s}>
      <header className="relative overflow-hidden border-b border-white/10">
        {bg && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={bg} alt="" className="absolute inset-0 h-full w-full object-cover opacity-30 blur-sm" />
          </>
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-navy-950/60 to-navy-950" />
        <div className="relative mx-auto max-w-3xl px-4 pb-10 pt-12 text-center sm:px-6 sm:pt-16">
          <Link href="/makaleler" className="mb-6 inline-flex items-center gap-1 text-sm text-slate-400 hover:text-white">
            <ArrowLeft className="h-4 w-4" /> Makaleler
          </Link>
          {a.category && (
            <div>
              <Link href={`/makaleler?kategori=${encodeURIComponent(a.category)}`} className="text-xs font-semibold uppercase tracking-[0.25em] text-turk-red">
                {a.category}
              </Link>
            </div>
          )}
          <h1 className="mt-3 font-display text-3xl font-bold leading-tight text-white sm:text-5xl">{a.title}</h1>
          {a.summary && <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-300">{a.summary}</p>}
          <Link
            href={`/yazar/${a.authorId}`}
            className="group mx-auto mt-7 inline-flex items-center gap-3 rounded-full border border-white/10 bg-navy-900/70 py-1.5 pl-1.5 pr-5 text-left text-sm backdrop-blur transition hover:border-gold/50"
          >
            <Avatar src={author?.photoURL} name={author?.name} size={46} className="ring-2 ring-gold/50" />
            <div>
              <div className="font-semibold text-white group-hover:text-gold-light">{author?.name}</div>
              <div className="text-xs text-slate-400">
                {author?.title && <span className="text-gold">{author.title} · </span>}
                {fmtDate(a.publishAt)}
              </div>
            </div>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 sm:px-6">
        {vid ? (
          <figure className="mt-10">
            <div className="gold-border aspect-video overflow-hidden rounded-2xl bg-black shadow-2xl">
              <iframe
                src={youtubeEmbed(vid)}
                title={a.title}
                className="h-full w-full"
                loading="lazy"
                allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>
            {a.videoCaption && <figcaption className="mt-3 border-l-2 border-turk-red pl-3 text-sm italic text-slate-400">{a.videoCaption}</figcaption>}
          </figure>
        ) : (
          a.coverURL && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={a.coverURL} alt="" className="mt-10 w-full rounded-2xl border border-white/10 object-cover shadow-2xl" />
          )
        )}

        <article className="article-body mt-10" dangerouslySetInnerHTML={{ __html: cleanHtml(a.content) }} />

        {a.tags?.length > 0 && (
          <div className="mt-10 flex flex-wrap gap-2">
            {a.tags.map((t) => (
              <Link key={t} href={`/makaleler?q=${encodeURIComponent(t)}`} className="rounded-full border border-white/15 px-3 py-1 text-xs text-slate-300 hover:border-gold">
                #{t}
              </Link>
            ))}
          </div>
        )}

        <Ornament className="mx-auto mt-12" />

        {author && (
          <aside className="gold-border mt-10 flex flex-col gap-5 rounded-2xl bg-navy-900/80 p-6 sm:flex-row">
            <Avatar src={author.photoURL} name={author.name} size={96} className="ring-2 ring-gold/50" />
            <div className="min-w-0">
              <div className="text-xs uppercase tracking-[0.25em] text-slate-500">Makalenin yazarı</div>
              <Link href={`/yazar/${a.authorId}`} className="font-display text-xl font-bold text-white hover:text-gold-light">
                {author.name}
              </Link>
              {author.title && <div className="text-sm text-gold">{author.title}</div>}
              {author.bio && <p className="mt-2 text-sm text-slate-300">{author.bio}</p>}
              <SocialLinks social={author.social} size={34} className="mt-3" />
            </div>
          </aside>
        )}
      </main>

      {others.length > 0 && (
        <section className="mx-auto mt-16 max-w-[1400px] px-4 sm:px-6">
          <h2 className="mb-6 font-display text-2xl font-bold text-white">Yazarın diğer makaleleri</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((x) => (
              <ArticleCard key={x.id} a={x} author={author ?? undefined} />
            ))}
          </div>
        </section>
      )}
    </PublicShell>
  );
}
