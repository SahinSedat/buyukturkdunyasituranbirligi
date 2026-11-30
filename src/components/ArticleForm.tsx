"use client";

import {
  addDoc, collection, deleteDoc, doc, getDoc, getDocs, limit, query, serverTimestamp, Timestamp, updateDoc, where,
} from "firebase/firestore";
import { ArrowLeft, ChevronDown, ExternalLink, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { authErrorTR, useAuth } from "@/lib/auth";
import { db } from "@/lib/firebase";
import { fmtDate, slugify, toLocalInput } from "@/lib/format";
import { cleanHtml, plainText } from "@/lib/sanitize";
import type { Article, ArticleStatus } from "@/lib/types";
import { useProfiles } from "./hooks";
import ImageField from "./ImageField";
import RichEditor from "./RichEditor";
import { youtubeEmbed, youtubeId } from "@/lib/youtube";
import { Notice, Spinner, StatusBadge } from "./ui";

type Form = {
  title: string;
  slug: string;
  summary: string;
  coverURL: string;
  videoURL: string;
  videoCaption: string;
  content: string;
  category: string;
  tags: string[];
  seoTitle: string;
  seoDescription: string;
  publishAt: string;
  authorId: string;
};

const empty = (uid: string): Form => ({
  title: "", slug: "", summary: "", coverURL: "", videoURL: "", videoCaption: "", content: "", category: "", tags: [],
  seoTitle: "", seoDescription: "", publishAt: "", authorId: uid,
});

export default function ArticleForm({ articleId }: { articleId?: string }) {
  const { user, account, isAdmin, settings } = useAuth();
  const router = useRouter();
  const profiles = useProfiles();
  const uid = user!.uid;

  const [f, setF] = useState<Form>(empty(uid));
  const [initialContent, setInitialContent] = useState("");
  const [status, setStatus] = useState<ArticleStatus>("draft");
  const [reviewNote, setReviewNote] = useState("");
  const [savedSlug, setSavedSlug] = useState("");
  const [updatedAt, setUpdatedAt] = useState<unknown>(null);
  const [loaded, setLoaded] = useState(!articleId);
  const [notFound, setNotFound] = useState(false);
  const [slugTouched, setSlugTouched] = useState(false);
  const [tagInput, setTagInput] = useState("");
  const [seoOpen, setSeoOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");

  const canPublish = isAdmin || !!account?.trusted;
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF((p) => ({ ...p, [k]: v }));

  useEffect(() => {
    if (!articleId) return;
    getDoc(doc(db, "articles", articleId))
      .then((s) => {
        if (!s.exists()) return setNotFound(true);
        const a = s.data() as Article;
        setF({
          title: a.title || "",
          slug: a.slug || "",
          summary: a.summary || "",
          coverURL: a.coverURL || "",
          videoURL: a.videoURL || "",
          videoCaption: a.videoCaption || "",
          content: a.content || "",
          category: a.category || "",
          tags: a.tags || [],
          seoTitle: a.seoTitle || "",
          seoDescription: a.seoDescription || "",
          publishAt: toLocalInput(a.publishAt),
          authorId: a.authorId,
        });
        setInitialContent(a.content || "");
        setStatus(a.status);
        setReviewNote(a.reviewNote || "");
        setSavedSlug(a.status === "published" ? a.slug : "");
        setUpdatedAt(a.updatedAt);
        setSlugTouched(true);
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoaded(true));
  }, [articleId]);

  const autoSlug = slugTouched ? f.slug : slugify(f.title);
  const words = useMemo(() => plainText(f.content).split(" ").filter(Boolean).length, [f.content]);
  const authorOptions = useMemo(
    () => Object.entries(profiles).map(([id, p]) => ({ id, name: p.name || "(isimsiz)" })).sort((a, b) => a.name.localeCompare(b.name, "tr")),
    [profiles],
  );

  function addTag(raw: string) {
    const t = raw.trim().replace(/,$/, "");
    if (t && !f.tags.includes(t)) set("tags", [...f.tags, t].slice(0, 10));
    setTagInput("");
  }

  async function uniqueSlug(base: string): Promise<string> {
    const s = base || `makale-${Date.now().toString(36)}`;
    const snap = await getDocs(query(collection(db, "articles"), where("slug", "==", s), where("status", "==", "published"), limit(1)));
    const clash = snap.docs.find((d) => d.id !== articleId);
    return clash ? `${s}-${Math.random().toString(36).slice(2, 6)}` : s;
  }

  async function save(next: ArticleStatus, note = "") {
    setError("");
    setOk("");
    if (!f.title.trim()) return setError("Makale başlığı gerekli.");
    if (next !== "draft" && next !== "rejected") {
      if (!f.summary.trim()) return setError("Yayına göndermeden önce kısa açıklama yazın.");
      if (words < 20) return setError("Makale içeriği çok kısa.");
    }
    setBusy(true);
    try {
      const slug = savedSlug && slugTouched && f.slug === savedSlug ? savedSlug : await uniqueSlug(slugify(autoSlug));
      let publishAt: Timestamp | null = f.publishAt ? Timestamp.fromDate(new Date(f.publishAt)) : null;
      if (next === "published" && !publishAt) publishAt = Timestamp.now();

      const data = {
        title: f.title.trim(),
        slug,
        summary: f.summary.trim(),
        coverURL: f.coverURL,
        videoURL: youtubeId(f.videoURL) ? f.videoURL.trim() : "",
        videoCaption: youtubeId(f.videoURL) ? f.videoCaption.trim() : "",
        content: cleanHtml(f.content),
        category: f.category,
        tags: f.tags,
        seoTitle: f.seoTitle.trim(),
        seoDescription: f.seoDescription.trim(),
        publishAt,
        authorId: isAdmin ? f.authorId || uid : f.authorId,
        status: next,
        reviewNote: next === "rejected" ? note : "",
        updatedAt: serverTimestamp(),
      };

      if (!articleId) {
        // Kurallar gereği oluşturan kişi yazar olarak kaydedilir; admin başka yazar seçtiyse hemen güncellenir.
        const r = await addDoc(collection(db, "articles"), { ...data, authorId: uid, createdAt: serverTimestamp() });
        if (isAdmin && data.authorId !== uid) await updateDoc(r, { authorId: data.authorId });
        router.replace(`/panel/makaleler/${r.id}?kaydedildi=${next}`);
        return;
      }
      await updateDoc(doc(db, "articles", articleId), data);
      setStatus(next);
      setReviewNote(data.reviewNote);
      setSavedSlug(next === "published" ? slug : "");
      set("slug", slug);
      setSlugTouched(true);
      setUpdatedAt(new Date());
      setOk(
        {
          draft: "Taslak kaydedildi.",
          pending: "Makale yayın için gönderildi. Yönetici onayladığında sitede yayınlanacak.",
          published: "Makale yayında.",
          rejected: "Makale düzeltme için editöre geri gönderildi.",
        }[next],
      );
    } catch (e) {
      setError(authErrorTR(e));
    } finally {
      setBusy(false);
    }
  }

  async function reject() {
    const note = window.prompt("Editöre not (neyin düzeltilmesi gerekiyor?)", reviewNote);
    if (note === null) return;
    await save("rejected", note.trim());
  }

  async function remove() {
    if (!articleId || !confirm("Bu makale kalıcı olarak silinsin mi?")) return;
    try {
      await deleteDoc(doc(db, "articles", articleId));
      router.replace("/panel/makaleler");
    } catch (e) {
      setError(authErrorTR(e));
    }
  }

  // Yeni makale yönlendirmesinden gelen bilgi mesajı
  useEffect(() => {
    const p = new URLSearchParams(window.location.search).get("kaydedildi");
    if (p === "pending") setOk("Makale yayın için gönderildi. Yönetici onayladığında sitede yayınlanacak.");
    else if (p === "published") setOk("Makale yayında.");
    else if (p === "draft") setOk("Taslak kaydedildi.");
  }, []);

  if (!loaded) return <Spinner />;
  if (notFound) return <Notice kind="error">Makale bulunamadı veya bu makaleyi görme yetkiniz yok.</Notice>;

  const seoTitle = f.seoTitle || f.title;
  const seoDesc = f.seoDescription || f.summary;

  return (
    <div>
      <div className="mb-5 flex items-center justify-between gap-3">
        <Link href="/panel/makaleler" className="btn-ghost -ml-3">
          <ArrowLeft className="h-4 w-4" /> Makaleler
        </Link>
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <StatusBadge status={status} />
          {!!updatedAt && <span className="hidden sm:inline">Son kayıt: {fmtDate(updatedAt, true)}</span>}
        </div>
      </div>

      {status === "rejected" && reviewNote && (
        <div className="mb-4">
          <Notice kind="warn">
            <strong>Yönetici notu:</strong> {reviewNote}
          </Notice>
        </div>
      )}
      {status === "published" && !canPublish && (
        <div className="mb-4">
          <Notice kind="info">Bu makale yayında. Yaptığınız değişiklikler kaydedildiğinde makale yeniden onaya gönderilir.</Notice>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        {/* Ana alan */}
        <div className="min-w-0 space-y-5">
          <div className="card p-5">
            <label className="label text-slate-500">Makale başlığı</label>
            <input
              className="w-full border-0 bg-transparent font-serif text-2xl font-semibold text-slate-900 outline-none placeholder:text-slate-300 sm:text-3xl"
              placeholder="Örn. Türk Dünyasında Ortak Kültürel Miras"
              value={f.title}
              onChange={(e) => set("title", e.target.value)}
            />
            <div className="mt-4">
              <label className="label text-slate-500">Kısa açıklama</label>
              <textarea
                className="input min-h-[72px] resize-y"
                maxLength={300}
                placeholder="Makale listelerinde ve paylaşımlarda görünen 1-2 cümlelik özet"
                value={f.summary}
                onChange={(e) => set("summary", e.target.value)}
              />
              <p className="hint text-right">{f.summary.length}/300</p>
            </div>
          </div>

          <RichEditor initialHtml={initialContent} onChange={(html) => set("content", html)} uid={uid} />
          <p className="-mt-3 text-right text-xs text-slate-400">{words} kelime</p>
        </div>

        {/* Yan panel */}
        <aside className="space-y-5">
          <div className="card space-y-3 p-5">
            <h3 className="font-semibold text-slate-900">Yayın</h3>
            <div>
              <label className="label">Yayın tarihi</label>
              <input type="datetime-local" className="input" value={f.publishAt} onChange={(e) => set("publishAt", e.target.value)} />
              <p className="hint">Boş bırakılırsa yayına alındığı an. İleri tarih seçilirse o tarihte görünür.</p>
            </div>
            {error && <Notice kind="error">{error}</Notice>}
            {ok && <Notice kind="success">{ok}</Notice>}
            <div className="flex flex-col gap-2 pt-1">
              {canPublish ? (
                <button className="btn-primary" disabled={busy} onClick={() => save("published")}>
                  {status === "published" ? "Güncelle" : "Yayınla"}
                </button>
              ) : (
                <button className="btn-primary" disabled={busy} onClick={() => save("pending")}>
                  Yayın için gönder
                </button>
              )}
              {status !== "published" && (
                <button className="btn-outline" disabled={busy} onClick={() => save("draft")}>
                  Taslak olarak kaydet
                </button>
              )}
              {isAdmin && status === "pending" && (
                <button className="btn-outline" disabled={busy} onClick={reject}>
                  Düzeltme iste
                </button>
              )}
              {status === "published" && (
                <button className="btn-outline" disabled={busy} onClick={() => confirm("Makale yayından kaldırılıp taslağa alınsın mı?") && save("draft")}>
                  Yayından kaldır
                </button>
              )}
              {status === "published" && savedSlug && (
                <a href={`/makale/${savedSlug}`} target="_blank" className="btn-ghost">
                  <ExternalLink className="h-4 w-4" /> Sitede görüntüle
                </a>
              )}
              {articleId && (
                <button className="btn-ghost text-red-600 hover:bg-red-50" disabled={busy} onClick={remove}>
                  Makaleyi sil
                </button>
              )}
            </div>
          </div>

          <div className="card space-y-4 p-5">
            <div>
              <h3 className="font-semibold text-slate-900">Manşet videosu (YouTube)</h3>
              <p className="hint">İsteğe bağlı. Eklerseniz makalenin en üstünde video oynatıcı görünür.</p>
            </div>
            <input
              className="input"
              placeholder="https://www.youtube.com/watch?v=..."
              value={f.videoURL}
              onChange={(e) => set("videoURL", e.target.value)}
            />
            {f.videoURL.trim() && !youtubeId(f.videoURL) && <p className="text-xs text-red-600">Geçerli bir YouTube bağlantısı değil.</p>}
            {youtubeId(f.videoURL) && (
              <>
                <div className="aspect-video overflow-hidden rounded-xl bg-slate-900">
                  <iframe
                    src={youtubeEmbed(youtubeId(f.videoURL)!)}
                    title="Video önizleme"
                    className="h-full w-full"
                    allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
                <div>
                  <label className="label">Video açıklaması</label>
                  <textarea
                    className="input min-h-[70px]"
                    maxLength={300}
                    placeholder="Videonun altında görünecek kısa açıklama"
                    value={f.videoCaption}
                    onChange={(e) => set("videoCaption", e.target.value)}
                  />
                </div>
              </>
            )}
          </div>

          <div className="card space-y-2 p-5">
            <h3 className="font-semibold text-slate-900">Kapak fotoğrafı</h3>
            <p className="hint">{youtubeId(f.videoURL) ? "Video varken isteğe bağlı: boş bırakılırsa listelerde videonun kapağı kullanılır." : "Makale listelerinde ve sayfanın üstünde görünür."}</p>
            <ImageField value={f.coverURL} onChange={(v) => set("coverURL", v)} uid={uid} />
          </div>

          <div className="card space-y-4 p-5">
            <div>
              <label className="label">Kategori</label>
              <select className="input" value={f.category} onChange={(e) => set("category", e.target.value)}>
                <option value="">Kategori seçin</option>
                {settings.categories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
                {f.category && !settings.categories.includes(f.category) && <option>{f.category}</option>}
              </select>
            </div>
            <div>
              <label className="label">Etiketler</label>
              <div className="mb-2 flex flex-wrap gap-1.5">
                {f.tags.map((t) => (
                  <span key={t} className="inline-flex items-center gap-1 rounded-full bg-brand-soft px-2.5 py-1 text-xs text-brand-dark">
                    {t}
                    <button onClick={() => set("tags", f.tags.filter((x) => x !== t))}>
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
              <input
                className="input"
                placeholder="Etiket yazıp Enter'a basın"
                value={tagInput}
                onChange={(e) => (e.target.value.endsWith(",") ? addTag(e.target.value) : setTagInput(e.target.value))}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addTag(tagInput);
                  }
                }}
                onBlur={() => tagInput && addTag(tagInput)}
              />
            </div>
            <div>
              <label className="label">Yazar</label>
              {isAdmin ? (
                <select className="input" value={f.authorId} onChange={(e) => set("authorId", e.target.value)}>
                  {authorOptions.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
              ) : (
                <input className="input bg-slate-50" disabled value={profiles[f.authorId]?.name || ""} />
              )}
            </div>
          </div>

          <div className="card p-5">
            <button className="flex w-full items-center justify-between font-semibold text-slate-900" onClick={() => setSeoOpen((v) => !v)}>
              Arama motoru (SEO)
              <ChevronDown className={`h-4 w-4 transition ${seoOpen ? "rotate-180" : ""}`} />
            </button>
            {seoOpen && (
              <div className="mt-4 space-y-4">
                <div>
                  <label className="label">Bağlantı adresi</label>
                  <div className="flex items-center rounded-lg border border-slate-300 bg-slate-50 pl-3 text-sm text-slate-500">
                    /makale/
                    <input
                      className="w-full rounded-r-lg border-0 bg-white px-2 py-2 text-slate-800 outline-none"
                      value={autoSlug}
                      onChange={(e) => {
                        setSlugTouched(true);
                        set("slug", slugify(e.target.value) + (e.target.value.endsWith("-") ? "-" : ""));
                      }}
                    />
                  </div>
                </div>
                <div>
                  <label className="label">SEO başlığı</label>
                  <input className="input" maxLength={70} placeholder={f.title} value={f.seoTitle} onChange={(e) => set("seoTitle", e.target.value)} />
                </div>
                <div>
                  <label className="label">SEO açıklaması</label>
                  <textarea className="input min-h-[70px]" maxLength={160} placeholder={f.summary} value={f.seoDescription} onChange={(e) => set("seoDescription", e.target.value)} />
                </div>
                <div className="rounded-lg bg-slate-50 p-3">
                  <div className="text-xs text-slate-500">Google önizlemesi</div>
                  <div className="mt-1 truncate text-[15px] text-[#1a0dab]">{seoTitle || "Makale başlığı"}</div>
                  <div className="line-clamp-2 text-xs text-slate-600">{seoDesc || "Makale açıklaması burada görünür."}</div>
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
