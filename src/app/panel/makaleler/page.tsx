"use client";

import clsx from "clsx";
import { deleteDoc, doc, serverTimestamp, Timestamp, updateDoc } from "firebase/firestore";
import { Eye, EyeOff, Pencil, Plus, Search, Trash2 } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useArticles, useProfiles } from "@/components/hooks";
import { Empty, Notice, PageHeader, Spinner, StatusBadge } from "@/components/ui";
import { authErrorTR, useAuth } from "@/lib/auth";
import { db } from "@/lib/firebase";
import { fmtDate } from "@/lib/format";
import type { Article, ArticleStatus } from "@/lib/types";
import { articleImage } from "@/lib/youtube";

const TABS: { key: "all" | ArticleStatus; label: string }[] = [
  { key: "all", label: "Tümü" },
  { key: "pending", label: "Onay bekleyen" },
  { key: "published", label: "Yayında" },
  { key: "draft", label: "Taslak" },
  { key: "rejected", label: "Düzeltme istendi" },
];

export default function ArticlesPage() {
  const { isAdmin } = useAuth();
  const { articles, error } = useArticles();
  const profiles = useProfiles();
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("all");
  const [q, setQ] = useState("");
  const [msg, setMsg] = useState("");

  const list = useMemo(() => {
    const term = q.trim().toLocaleLowerCase("tr-TR");
    return (articles || []).filter(
      (a) =>
        (tab === "all" || a.status === tab) &&
        (!term || a.title.toLocaleLowerCase("tr-TR").includes(term) || (profiles[a.authorId]?.name || "").toLocaleLowerCase("tr-TR").includes(term)),
    );
  }, [articles, tab, q, profiles]);

  async function setStatus(a: Article, status: ArticleStatus) {
    setMsg("");
    try {
      await updateDoc(doc(db, "articles", a.id), {
        status,
        ...(status === "published" && !a.publishAt ? { publishAt: Timestamp.now() } : {}),
        updatedAt: serverTimestamp(),
      });
    } catch (e) {
      setMsg(authErrorTR(e));
    }
  }

  async function remove(a: Article) {
    if (!confirm(`"${a.title || "Başlıksız"}" makalesi kalıcı olarak silinsin mi?`)) return;
    try {
      await deleteDoc(doc(db, "articles", a.id));
    } catch (e) {
      setMsg(authErrorTR(e));
    }
  }

  if (!articles) return <Spinner />;

  return (
    <div>
      <PageHeader
        title="Makaleler"
        desc={isAdmin ? "Tüm makaleleri inceleyin, yayına alın veya yayından kaldırın." : "Yazdığınız makaleler."}
        action={
          <Link href="/panel/makaleler/yeni" className="btn-primary">
            <Plus className="h-4 w-4" /> Yeni Makale
          </Link>
        }
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1 overflow-x-auto rounded-xl bg-slate-100 p-1">
          {TABS.map((t) => {
            const n = t.key === "all" ? articles.length : articles.filter((a) => a.status === t.key).length;
            return (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={clsx(
                  "whitespace-nowrap rounded-lg px-3 py-1.5 text-sm transition",
                  tab === t.key ? "bg-white font-medium text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900",
                )}
              >
                {t.label} <span className="text-slate-400">{n}</span>
              </button>
            );
          })}
        </div>
        <div className="relative sm:w-64">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input className="input pl-9" placeholder="Ara..." value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>

      {(error || msg) && (
        <div className="mb-4">
          <Notice kind="error">{error || msg}</Notice>
        </div>
      )}

      {list.length === 0 ? (
        <Empty>Bu bölümde makale yok.</Empty>
      ) : (
        <div className="card divide-y divide-slate-100">
          {list.map((a) => (
            <div key={a.id} className="flex items-center gap-4 px-4 py-3 sm:px-5">
              <div className="hidden h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-slate-100 sm:block">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {articleImage(a) && <img src={articleImage(a)} alt="" className="h-full w-full object-cover" />}
              </div>
              <div className="min-w-0 flex-1">
                <Link href={`/panel/makaleler/${a.id}`} className="block truncate font-medium text-slate-900 hover:text-brand">
                  {a.title || "(Başlıksız)"}
                </Link>
                <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                  <StatusBadge status={a.status} />
                  {isAdmin && <span>{profiles[a.authorId]?.name || "—"}</span>}
                  {a.category && <span>· {a.category}</span>}
                  <span>· {a.status === "published" ? `Yayın: ${fmtDate(a.publishAt)}` : `Güncelleme: ${fmtDate(a.updatedAt)}`}</span>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                {isAdmin && a.status !== "published" && (
                  <button title="Yayına al" className="btn-ghost text-emerald-700" onClick={() => setStatus(a, "published")}>
                    <Eye className="h-4 w-4" />
                    <span className="hidden md:inline">Yayınla</span>
                  </button>
                )}
                {isAdmin && a.status === "published" && (
                  <>
                    <a title="Sitede gör" href={`/makale/${a.slug}`} target="_blank" className="btn-ghost">
                      <Eye className="h-4 w-4" />
                    </a>
                    <button title="Yayından kaldır" className="btn-ghost" onClick={() => setStatus(a, "draft")}>
                      <EyeOff className="h-4 w-4" />
                    </button>
                  </>
                )}
                <Link title="Düzenle" href={`/panel/makaleler/${a.id}`} className="btn-ghost">
                  <Pencil className="h-4 w-4" />
                </Link>
                {(isAdmin || a.status !== "published") && (
                  <button title="Sil" className="btn-ghost text-red-600 hover:bg-red-50" onClick={() => remove(a)}>
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
