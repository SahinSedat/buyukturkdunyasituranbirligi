import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleCard, Ornament, PublicShell, SocialLinks } from "@/components/SiteChrome";
import { Avatar } from "@/components/ui";
import { getArticlesByAuthor, getProfile, getSettings } from "@/lib/public";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ uid: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { uid } = await params;
  const p = await getProfile(uid);
  return { title: p?.name || "Yazar", description: p?.bio || undefined };
}

export default async function AuthorPage({ params }: Props) {
  const { uid } = await params;
  const [s, p, articles] = await Promise.all([getSettings(), getProfile(uid), getArticlesByAuthor(uid)]);
  if (!p) notFound();

  return (
    <PublicShell s={s}>
      <div className="relative overflow-hidden border-b border-white/10">
        <div className="twinkle absolute inset-0 opacity-50" />
        <div className="relative mx-auto flex max-w-4xl flex-col items-center gap-6 px-4 py-14 text-center sm:flex-row sm:text-left">
          <Avatar src={p.photoURL} name={p.name} size={140} className="ring-4 ring-gold/40" />
          <div>
            <div className="text-xs uppercase tracking-[0.3em] text-turk-red">Yazar</div>
            <h1 className="gold-text mt-1 font-display text-3xl font-bold sm:text-4xl">{p.name}</h1>
            {p.title && <div className="mt-1 text-slate-200">{p.title}</div>}
            {p.bio && <p className="mt-3 max-w-2xl whitespace-pre-line text-slate-400">{p.bio}</p>}
            <SocialLinks social={p.social} size={38} className="mt-4 justify-center sm:justify-start" />
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-[1400px] px-4 py-12 sm:px-6">
        <div className="mb-6 text-center">
          <h2 className="font-display text-2xl font-bold text-white">
            Yayınladığı Makaleler <span className="text-slate-500">({articles.length})</span>
          </h2>
          <Ornament className="mx-auto mt-3" />
        </div>
        {articles.length === 0 ? (
          <p className="text-center text-slate-400">Henüz yayınlanmış makale yok.</p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((a) => (
              <ArticleCard key={a.id} a={a} author={p} />
            ))}
          </div>
        )}
      </main>
    </PublicShell>
  );
}
