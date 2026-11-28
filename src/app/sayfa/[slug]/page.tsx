import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageBanner, PublicShell } from "@/components/SiteChrome";
import { PAGE_SLUGS, type PageSlug } from "@/lib/pages";
import { getPage, getSettings } from "@/lib/public";
import { cleanHtml } from "@/lib/sanitize";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

const valid = (s: string): s is PageSlug => (PAGE_SLUGS as readonly string[]).includes(s);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  if (!valid(slug)) return {};
  const p = await getPage(slug, await getSettings());
  return { title: p.title };
}

export default async function StaticPage({ params }: Props) {
  const { slug } = await params;
  if (!valid(slug)) notFound();
  const s = await getSettings();
  const p = await getPage(slug, s);
  return (
    <PublicShell s={s}>
      <PageBanner eyebrow={s.officialName} title={p.title} />
      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-12">
        <article className="article-body" dangerouslySetInnerHTML={{ __html: cleanHtml(p.content) }} />
      </main>
    </PublicShell>
  );
}
