"use client";

import clsx from "clsx";
import { collection, doc, onSnapshot, updateDoc } from "firebase/firestore";
import { Ban, Copy, Download, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import AdminOnly from "@/components/AdminOnly";
import { Avatar, Badge, Empty, Notice, PageHeader, Spinner } from "@/components/ui";
import { authErrorTR } from "@/lib/auth";
import { db } from "@/lib/firebase";
import { fmtDate, toDate } from "@/lib/format";
import type { SiteUser } from "@/lib/types";

export default function SiteUsersPage() {
  return (
    <AdminOnly>
      <SiteUsers />
    </AdminOnly>
  );
}

function SiteUsers() {
  const [list, setList] = useState<SiteUser[] | null>(null);
  const [q, setQ] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(
    () =>
      onSnapshot(
        collection(db, "siteUsers"),
        (s) => {
          const l = s.docs.map((d) => ({ ...(d.data() as SiteUser), id: d.id }));
          l.sort((a, b) => (toDate(b.createdAt)?.getTime() ?? 0) - (toDate(a.createdAt)?.getTime() ?? 0));
          setList(l);
        },
        (e) => setError(authErrorTR(e)),
      ),
    [],
  );

  const filtered = useMemo(() => {
    const t = q.trim().toLocaleLowerCase("tr-TR");
    return (list || []).filter((u) => !t || u.email.includes(t) || (u.name || "").toLocaleLowerCase("tr-TR").includes(t));
  }, [list, q]);

  function exportCsv() {
    const rows = [["Ad", "E-posta", "Üyelik tarihi", "Durum"], ...filtered.map((u) => [u.name, u.email, fmtDate(u.createdAt, true), u.banned ? "Engelli" : "Aktif"])];
    const csv = "﻿" + rows.map((r) => r.map((c) => `"${String(c || "").replace(/"/g, '""')}"`).join(";")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    a.download = `site-uyeleri-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  }

  async function copyEmails() {
    await navigator.clipboard.writeText(filtered.filter((u) => !u.banned).map((u) => u.email).join(", "));
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  async function toggleBan(u: SiteUser) {
    if (!u.banned && !confirm(`${u.name || u.email} yorum yapmaya kapatılsın mı?`)) return;
    try {
      await updateDoc(doc(db, "siteUsers", u.id), { banned: !u.banned });
    } catch (e) {
      setError(authErrorTR(e));
    }
  }

  if (!list) return error ? <Notice kind="error">{error}</Notice> : <Spinner />;

  return (
    <div>
      <PageHeader
        title="Site Üyeleri"
        desc={`Google ile üye olan ${list.length} kişi. Site üyeleri makalelere yorum yapabilir, yönetim paneline giremez.`}
        action={
          <div className="flex flex-wrap gap-2">
            <button className="btn-outline" onClick={copyEmails} disabled={!filtered.length}>
              <Copy className="h-4 w-4" /> {copied ? "Kopyalandı" : "E-postaları kopyala"}
            </button>
            <button className="btn-outline" onClick={exportCsv} disabled={!filtered.length}>
              <Download className="h-4 w-4" /> Excel (CSV)
            </button>
          </div>
        }
      />
      {error && (
        <div className="mb-4">
          <Notice kind="error">{error}</Notice>
        </div>
      )}
      <div className="relative mb-4 max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input className="input pl-9" placeholder="Ad veya e-posta ara" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      {filtered.length === 0 ? (
        <Empty>{list.length ? "Aramayla eşleşen üye yok." : "Henüz site üyesi yok."}</Empty>
      ) : (
        <div className="card divide-y divide-slate-100">
          {filtered.map((u) => (
            <div key={u.id} className="flex items-center gap-3 px-4 py-3 sm:px-5">
              <Avatar src={u.photoURL} name={u.name || u.email} size={40} className={u.banned ? "opacity-40" : ""} />
              <div className="min-w-0 flex-1">
                <div className="truncate font-medium text-slate-900">{u.name || "(isimsiz)"}</div>
                <a href={`mailto:${u.email}`} className="truncate text-sm text-brand hover:underline">
                  {u.email}
                </a>
              </div>
              <span className="hidden text-xs text-slate-400 sm:block">{fmtDate(u.createdAt)}</span>
              {u.banned && <Badge className="bg-red-50 text-red-600">Engelli</Badge>}
              <button
                className={clsx("btn-ghost px-2 text-sm", u.banned ? "text-emerald-700" : "text-red-600 hover:bg-red-50")}
                onClick={() => toggleBan(u)}
                title={u.banned ? "Engeli kaldır" : "Yorum yapmayı engelle"}
              >
                <Ban className="h-4 w-4" />
                <span className="hidden md:inline">{u.banned ? "Engeli kaldır" : "Engelle"}</span>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
