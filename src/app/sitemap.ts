import type { MetadataRoute } from "next";
import { PAGE_SLUGS } from "@/lib/pages";
import { getPublishedArticles } from "@/lib/public";
import { SITE_URL } from "@/lib/site";
import { toDate } from "@/lib/format";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const articles = await getPublishedArticles(1000);
  const now = new Date();
  const fixed: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: now, changeFrequency: "daily", priority: 1 },
    ...["/makaleler", "/yazarlar", "/etkinlikler", "/dernegimiz", "/faaliyetler", "/uyelik", "/uyelik-sorgula", "/galeri", "/anket", "/iletisim"].map((p) => ({
      url: `${SITE_URL}${p}`,
      lastModified: now,
      changeFrequency: (p === "/makaleler" ? "daily" : "weekly") as "daily" | "weekly",
      priority: p === "/makaleler" ? 0.9 : 0.6,
    })),
    ...PAGE_SLUGS.filter((s) => s !== "faaliyetler").map((s) => ({ url: `${SITE_URL}/sayfa/${s}`, changeFrequency: "monthly" as const, priority: 0.3 })),
  ];
  const authors = [...new Set(articles.map((a) => a.authorId))];
  return [
    ...fixed,
    ...articles.map((a) => ({
      url: `${SITE_URL}/makale/${encodeURIComponent(a.slug)}`,
      lastModified: toDate(a.updatedAt) || toDate(a.publishAt) || now,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...authors.map((id) => ({ url: `${SITE_URL}/yazar/${id}`, changeFrequency: "weekly" as const, priority: 0.5 })),
  ];
}
