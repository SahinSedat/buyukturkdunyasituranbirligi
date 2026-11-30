import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleCard, Ornament, PublicShell, SocialLinks } from "@/components/SiteChrome";
import ArticleEngagement from "@/components/ArticleEngagement";
import { Avatar } from "@/components/ui";
import { fmtDate } from "@/lib/format";
import { getArticleBySlug, getArticlesByAuthor, getProfile, getSettings } from "@/lib/public";
import { cleanHtml, plainText } from "@/lib/sanitize";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { toDate } from "@/lib/format";
import { articleImage, youtubeEmbed, youtubeId } from "@/lib/youtube";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const a = await getArticleBySlug(decodeURIComponent(slug));
  if (!a) return { title: "Makale bulunamadı" };
  const title = a.seoTitle || a.title;
  const description = a.seoDescription || a.summary || plainText(a.content).slice(0, 160);
  const img = articleImage(a) && !articleImage(a).startsWith("data:") ? articleImage(a) : "/logo.jpg";
  const author = await getProfile(a.authorId);
  const url = `/makale/${encodeURIComponent(a.slug)}`;
  const vid = youtubeId(a.videoURL);
  return {
    title,
    description,
    keywords: [...(a.tags || []), a.category].filter(Boolean),
    authors: author?.name ? [{ name: author.name, url: `/yazar/${a.authorId}` }] : undefined,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      type: "article",
      url,
      images: [img],
      publishedTime: toDate(a.publishAt)?.toISOString(),
      modifiedTime: toDate(a.updatedAt)?.toISOString(),
      authors: author?.name ? [author.name] : undefined,
      section: a.category || undefined,
      tags: a.tags,
      ...(vid ? { videos: [{ url: `https://www.youtube.com/watch?v=${vid}` }] } : {}),
    },
    twitter: { card: "summary_large_image", title, description, images: [img] },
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
  const abs = (u: string) => (u.startsWith("http") ? u : `${SITE_URL}${u}`);
  const pageUrl = `${SITE_URL}/makale/${encodeURIComponent(a.slug)}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: (a.seoTitle || a.title).slice(0, 110),
        description: a.seoDescription || a.summary,
        image: [abs(bg || "/logo.jpg")],
        datePublished: toDate(a.publishAt)?.toISOString(),
        dateModified: (toDate(a.updatedAt) || toDate(a.publishAt))?.toISOString(),
        author: author ? { "@type": "Person", name: author.name, jobTitle: author.title || undefined, url: `${SITE_URL}/yazar/${a.authorId}` } : undefined,
        publisher: { "@type": "Organization", name: SITE_NAME, logo: { "@type": "ImageObject", url: `${SITE_URL}/logo.jpg` } },
        mainEntityOfPage: { "@type": "WebPage", "@id": pageUrl },
        articleSection: a.category || undefined,
        keywords: a.tags?.join(", ") || undefined,
        inLanguage: "tr-TR",
        ...(vid
          ? {
              video: {
                "@type": "VideoObject",
                name: a.title,
                description: a.videoCaption || a.summary || a.title,
                thumbnailUrl: [`https://i.ytimg.com/vi/${vid}/hqdefault.jpg`],
                uploadDate: toDate(a.publishAt)?.toISOString(),
                embedUrl: `https://www.youtube.com/embed/${vid}`,
                contentUrl: `https://www.youtube.com/watch?v=${vid}`,
              },
            }
          : {}),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Ana Sayfa", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Makaleler", item: `${SITE_URL}/makaleler` },
          { "@type": "ListItem", position: 3, name: a.title, item: pageUrl },
        ],
      },
    ],
  };

  return (
    <PublicShell s={s}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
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

        <ArticleEngagement articleId={a.id} slug={a.slug} />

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
