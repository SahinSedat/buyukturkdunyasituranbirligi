// Herkese açık sayfalar için sunucu tarafı veri okuma (sadece yayındaki içerik).
import { collection, doc, getDoc, getDocs, limit, orderBy, query, where } from "firebase/firestore";
import { db } from "./firebase";
import { toDate } from "./format";
import { defaultPage, PAGE_TITLES, type PageSlug } from "./pages";
import { DEFAULT_SETTINGS, type Article, type EventItem, type Poll, type Profile, type SitePage, type SiteSettings } from "./types";

const isLive = (a: Article) => {
  const d = toDate(a.publishAt);
  return !d || d.getTime() <= Date.now();
};

async function safe<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await fn();
  } catch (e) {
    console.error("[public]", e);
    return fallback;
  }
}

export const getSettings = () =>
  safe(async () => {
    const s = await getDoc(doc(db, "settings", "site"));
    return { ...DEFAULT_SETTINGS, ...(s.data() as Partial<SiteSettings>) };
  }, DEFAULT_SETTINGS);

export const getPublishedArticles = (max = 30) =>
  safe(async () => {
    const q = query(
      collection(db, "articles"),
      where("status", "==", "published"),
      orderBy("publishAt", "desc"),
      limit(max),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ ...(d.data() as Article), id: d.id })).filter(isLive);
  }, [] as Article[]);

export const getArticleBySlug = (slug: string) =>
  safe(async () => {
    const q = query(
      collection(db, "articles"),
      where("slug", "==", slug),
      where("status", "==", "published"),
      limit(1),
    );
    const snap = await getDocs(q);
    const d = snap.docs[0];
    if (!d) return null;
    const a = { ...(d.data() as Article), id: d.id };
    return isLive(a) ? a : null;
  }, null as Article | null);

export const getArticlesByAuthor = (uid: string) =>
  safe(async () => {
    const q = query(
      collection(db, "articles"),
      where("authorId", "==", uid),
      where("status", "==", "published"),
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ ...(d.data() as Article), id: d.id }))
      .filter(isLive)
      .sort((a, b) => (toDate(b.publishAt)?.getTime() ?? 0) - (toDate(a.publishAt)?.getTime() ?? 0));
  }, [] as Article[]);

export const getProfile = (uid: string) =>
  safe(async () => {
    const s = await getDoc(doc(db, "profiles", uid));
    return s.exists() ? (s.data() as Profile) : null;
  }, null as Profile | null);

export const getProfiles = (uids: string[]) =>
  safe(async () => {
    const unique = [...new Set(uids.filter(Boolean))];
    const entries = await Promise.all(unique.map(async (u) => [u, await getProfile(u)] as const));
    return Object.fromEntries(entries.filter(([, p]) => p)) as Record<string, Profile>;
  }, {} as Record<string, Profile>);

export const getAllProfiles = () =>
  safe(async () => {
    const snap = await getDocs(collection(db, "profiles"));
    // Ekipten çıkarılan/pasif yapılanlar ve profilini gizleyenler listelenmez
    return snap.docs.map((d) => ({ ...(d.data() as Profile), id: d.id })).filter((p) => p.listed !== false && p.showOnSite !== false);
  }, [] as (Profile & { id: string })[]);

export const getEvents =(upcomingOnly = false) =>
  safe(async () => {
    const q = query(collection(db, "events"), where("published", "==", true), orderBy("date", "asc"));
    const snap = await getDocs(q);
    const all = snap.docs.map((d) => ({ ...(d.data() as EventItem), id: d.id }));
    const now = Date.now() - 24 * 3600 * 1000;
    return upcomingOnly ? all.filter((e) => (toDate(e.date)?.getTime() ?? 0) >= now) : all;
  }, [] as EventItem[]);

/** Panelden düzenlenmiş sayfa; yoksa varsayılan metin */
export async function getPage(slug: PageSlug, s: SiteSettings): Promise<SitePage> {
  const saved = await safe(async () => {
    const d = await getDoc(doc(db, "pages", slug));
    return d.exists() ? (d.data() as SitePage) : null;
  }, null as SitePage | null);
  return saved?.content ? saved : { title: saved?.title || PAGE_TITLES[slug], content: defaultPage(slug, s) };
}

export const getActivePolls = () =>
  safe(async () => {
    const snap = await getDocs(query(collection(db, "polls"), where("active", "==", true)));
    // İstemci bileşenine düz nesne gönderilmeli (Timestamp gönderilemez)
    return snap.docs.map((d) => {
      const p = d.data() as Poll;
      return { id: d.id, question: p.question, options: p.options, active: p.active, showResults: p.showResults } as Poll;
    });
  }, [] as Poll[]);
