"use client";

import { collection, onSnapshot, query, where } from "firebase/firestore";
import { ArrowRight, BadgeCheck, CheckCircle2, Clock, FileText, Inbox, PenLine, Plus, UserCheck, Wallet } from "lucide-react";
import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import Link from "next/link";
import { useArticles, useProfiles } from "@/components/hooks";
import { Avatar, Notice, PageHeader, Spinner, StatusBadge } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { fmtDate } from "@/lib/format";

export default function Dashboard() {
  const { profile, isAdmin, account } = useAuth();
  const { articles, error } = useArticles();
  const profiles = useProfiles();

  if (!articles) return <Spinner />;

  const count = (s: string) => articles.filter((a) => a.status === s).length;
  const pending = articles.filter((a) => a.status === "pending");
  const recent = articles.slice(0, 5);
  const rejected = articles.filter((a) => a.status === "rejected");
  const firstName = (profile?.name || "").split(" ")[0];

  const stats = [
    { label: "Yayında", value: count("published"), icon: CheckCircle2, cls: "text-emerald-600 bg-emerald-50" },
    { label: "Onay bekleyen", value: count("pending"), icon: Clock, cls: "text-amber-600 bg-amber-50" },
    { label: "Taslak", value: count("draft"), icon: FileText, cls: "text-slate-600 bg-slate-100" },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        title={`Hoş geldiniz${firstName ? `, ${firstName}` : ""}`}
        desc={isAdmin ? "Derneğin tüm içeriklerini buradan yönetebilirsiniz." : "Makalelerinizi buradan yazıp yayına gönderebilirsiniz."}
        action={
          <Link href="/panel/makaleler/yeni" className="btn-primary">
            <Plus className="h-4 w-4" /> Yeni Makale
          </Link>
        }
      />

      {error && <Notice kind="error">{error}</Notice>}

      {!profile?.photoURL && (
        <Notice>
          Profilinizi tamamlayın: fotoğraf ve kısa biyografiniz makalelerinizin altında yazar bilgisi olarak görünür.{" "}
          <Link href="/panel/profil" className="font-medium underline">
            Profilime git
          </Link>
        </Notice>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className="card flex items-center gap-4 p-5">
            <div className={`rounded-xl p-3 ${s.cls}`}>
              <s.icon className="h-5 w-5" />
            </div>
            <div>
              <div className="text-2xl font-semibold text-slate-900">{s.value}</div>
              <div className="text-sm text-slate-500">{isAdmin ? s.label : `${s.label} makalem`}</div>
            </div>
          </div>
        ))}
      </div>

      {isAdmin && <AdminTodo />}

      {isAdmin && (
        <section>
          <h2 className="mb-3 font-semibold text-slate-900">Onayınızı bekleyen makaleler</h2>
          {pending.length === 0 ? (
            <div className="card px-5 py-6 text-sm text-slate-500">Şu an onay bekleyen makale yok.</div>
          ) : (
            <div className="card divide-y divide-slate-100">
              {pending.map((a) => (
                <Link key={a.id} href={`/panel/makaleler/${a.id}`} className="flex items-center gap-3 px-5 py-4 hover:bg-slate-50">
                  <Avatar src={profiles[a.authorId]?.photoURL} name={profiles[a.authorId]?.name} size={36} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-medium text-slate-900">{a.title || "(Başlıksız)"}</div>
                    <div className="text-xs text-slate-500">
                      {profiles[a.authorId]?.name || "—"} · {fmtDate(a.updatedAt)}
                    </div>
                  </div>
                  <span className="hidden text-sm font-medium text-brand sm:inline">İncele</span>
                  <ArrowRight className="h-4 w-4 text-brand" />
                </Link>
              ))}
            </div>
          )}
        </section>
      )}

      {!isAdmin && rejected.length > 0 && (
        <Notice kind="warn">
          {rejected.length} makaleniz için düzeltme istendi. Makaleler bölümünden yöneticinin notunu görebilirsiniz.
        </Notice>
      )}

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold text-slate-900">Son çalışmalar</h2>
          <Link href="/panel/makaleler" className="text-sm text-brand hover:underline">
            Tümünü gör
          </Link>
        </div>
        {recent.length === 0 ? (
          <div className="card flex flex-col items-center gap-3 px-5 py-10 text-center">
            <PenLine className="h-8 w-8 text-slate-300" />
            <p className="text-sm text-slate-500">Henüz makale yok. İlk makaleyi yazmaya başlayın.</p>
            <Link href="/panel/makaleler/yeni" className="btn-primary">
              Yeni Makale
            </Link>
          </div>
        ) : (
          <div className="card divide-y divide-slate-100">
            {recent.map((a) => (
              <Link key={a.id} href={`/panel/makaleler/${a.id}`} className="flex items-center gap-3 px-5 py-3.5 hover:bg-slate-50">
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[15px] text-slate-900">{a.title || "(Başlıksız)"}</div>
                  <div className="text-xs text-slate-500">
                    {isAdmin && `${profiles[a.authorId]?.name || "—"} · `}
                    {fmtDate(a.updatedAt)}
                  </div>
                </div>
                <StatusBadge status={a.status} />
              </Link>
            ))}
          </div>
        )}
      </section>

      {!isAdmin && account?.trusted && (
        <p className="text-xs text-slate-500">Güvenilir editörsünüz: makalelerinizi onay beklemeden doğrudan yayınlayabilirsiniz.</p>
      )}
    </div>
  );
}

function useCount(col: string, field: string, value: unknown) {
  const [n, setN] = useState(0);
  useEffect(() => onSnapshot(query(collection(db, col), where(field, "==", value)), (s) => setN(s.size), () => {}), [col, field, value]);
  return n;
}

function AdminTodo() {
  const apps = useCount("members", "status", "pending");
  const pays = useCount("payments", "status", "pending");
  const msgs = useCount("inbox", "read", false);
  const staff = useCount("staffRequests", "status", "pending");
  const items = [
    { n: staff, label: "editör başvurusu onay bekliyor", href: "/panel/ekip", icon: UserCheck },
    { n: apps, label: "üyelik başvurusu", href: "/panel/uyeler", icon: BadgeCheck },
    { n: pays, label: "dekont onay bekliyor", href: "/panel/odemeler", icon: Wallet },
    { n: msgs, label: "okunmamış mesaj", href: "/panel/gelen-kutusu", icon: Inbox },
  ];
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((i) => (
        <Link key={i.href} href={i.href} className={`card flex items-center gap-3 p-4 transition hover:border-brand ${i.n ? "border-amber-300 bg-amber-50/40" : ""}`}>
          <i.icon className={`h-5 w-5 ${i.n ? "text-amber-600" : "text-slate-400"}`} />
          <span className="text-sm text-slate-700">
            <strong className="text-lg text-slate-900">{i.n}</strong> {i.label}
          </span>
          <ArrowRight className="ml-auto h-4 w-4 text-slate-400" />
        </Link>
      ))}
    </div>
  );
}
