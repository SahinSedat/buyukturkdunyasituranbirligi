"use client";

import clsx from "clsx";
import { collection, deleteDoc, doc, onSnapshot, updateDoc } from "firebase/firestore";
import { Check, Download, ExternalLink, Trash2, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import AdminOnly from "@/components/AdminOnly";
import PaymentsToggle from "@/components/PaymentsToggle";
import { Badge, Empty, PageHeader, Spinner } from "@/components/ui";
import { db } from "@/lib/firebase";
import { fmtDate, toDate } from "@/lib/format";
import { PAYMENT_STATUS_LABEL, type Payment, type PaymentStatus } from "@/lib/types";
import { deleteFile, fileUrl } from "@/lib/upload";

const ST_CLS: Record<PaymentStatus, string> = {
  pending: "bg-amber-50 text-amber-700",
  approved: "bg-emerald-50 text-emerald-700",
  rejected: "bg-red-50 text-red-600",
};

export default function PaymentsPage() {
  return (
    <AdminOnly>
      <Payments />
    </AdminOnly>
  );
}

function Payments() {
  const [items, setItems] = useState<Payment[] | null>(null);
  const [status, setStatus] = useState<PaymentStatus | "all">("pending");
  const [kind, setKind] = useState<"all" | "dues" | "donation">("all");

  useEffect(
    () =>
      onSnapshot(collection(db, "payments"), (s) => {
        const list = s.docs.map((d) => ({ ...(d.data() as Payment), id: d.id }));
        list.sort((a, b) => (toDate(b.createdAt)?.getTime() ?? Date.now()) - (toDate(a.createdAt)?.getTime() ?? Date.now()));
        setItems(list);
      }),
    [],
  );

  const list = useMemo(() => (items || []).filter((p) => (status === "all" || p.status === status) && (kind === "all" || p.kind === kind)), [items, status, kind]);
  if (!items) return <Spinner />;

  const approvedTotal = (k: Payment["kind"]) => items.filter((p) => p.kind === k && p.status === "approved").reduce((a, p) => a + p.amount, 0);
  const pendingCount = items.filter((p) => p.status === "pending").length;

  async function view(p: Payment) {
    const w = window.open("about:blank", "_blank");
    try {
      const url = await fileUrl(p.filePath);
      if (w) w.location.href = url;
    } catch {
      w?.close();
      alert("Dekont açılamadı.");
    }
  }

  async function decide(p: Payment, st: PaymentStatus) {
    let adminNote = p.adminNote || "";
    if (st === "rejected") {
      const n = prompt("Red sebebi (üyeye gösterilir)", adminNote);
      if (n === null) return;
      adminNote = n.trim();
    }
    await updateDoc(doc(db, "payments", p.id), { status: st, adminNote });
  }

  function exportCsv() {
    const rows = [
      ["Tarih", "Tür", "Ad Soyad", "E-posta", "Telefon", "Tutar", "Dönem", "Not", "Durum"],
      ...list.map((p) => [fmtDate(p.createdAt), p.kind === "dues" ? "Aidat" : "Bağış", p.name, p.email, p.phone, p.amount, p.period, p.note, PAYMENT_STATUS_LABEL[p.status]]),
    ];
    const csv = "﻿" + rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(";")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    a.download = `odemeler-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  }

  return (
    <div>
      <PageHeader
        title="Aidat ve Bağışlar"
        desc={`Siteden yüklenen dekontlar · ${pendingCount} onay bekliyor`}
        action={
          <button className="btn-outline" onClick={exportCsv}>
            <Download className="h-4 w-4" /> Excel (CSV)
          </button>
        }
      />
      <div className="mb-6">
        <PaymentsToggle />
      </div>

      <div className="mb-5 grid gap-3 sm:grid-cols-2">
        <div className="card p-4">
          <div className="text-sm text-slate-500">Onaylanan aidat</div>
          <div className="text-2xl font-semibold">{approvedTotal("dues").toLocaleString("tr-TR")} ₺</div>
        </div>
        <div className="card p-4">
          <div className="text-sm text-slate-500">Onaylanan bağış</div>
          <div className="text-2xl font-semibold">{approvedTotal("donation").toLocaleString("tr-TR")} ₺</div>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        <div className="flex gap-1 overflow-x-auto rounded-xl bg-slate-100 p-1">
          {(["pending", "approved", "rejected", "all"] as const).map((k) => (
            <button key={k} onClick={() => setStatus(k)} className={clsx("whitespace-nowrap rounded-lg px-3 py-1.5 text-sm", status === k ? "bg-white font-medium shadow-sm" : "text-slate-600")}>
              {k === "all" ? "Tümü" : PAYMENT_STATUS_LABEL[k]}
            </button>
          ))}
        </div>
        <select className="input w-auto" value={kind} onChange={(e) => setKind(e.target.value as typeof kind)}>
          <option value="all">Aidat + Bağış</option>
          <option value="dues">Sadece aidat</option>
          <option value="donation">Sadece bağış</option>
        </select>
      </div>

      {list.length === 0 ? (
        <Empty>Kayıt yok.</Empty>
      ) : (
        <div className="card divide-y divide-slate-100">
          {list.map((p) => (
            <div key={p.id} className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:px-5">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium text-slate-900">{p.name}</span>
                  <Badge className={p.kind === "dues" ? "bg-brand-soft text-brand" : "bg-gold-soft text-amber-800"}>{p.kind === "dues" ? "Aidat" : "Bağış"}</Badge>
                  <Badge className={ST_CLS[p.status]}>{PAYMENT_STATUS_LABEL[p.status]}</Badge>
                </div>
                <div className="mt-0.5 text-sm text-slate-700">
                  <strong>{p.amount.toLocaleString("tr-TR")} ₺</strong>
                  {p.period && ` · ${p.period === "giris" ? "Giriş aidatı" : `${p.period} dönemi`}`} · {fmtDate(p.createdAt, true)}
                </div>
                <div className="truncate text-xs text-slate-500">
                  {[p.email, p.phone].filter(Boolean).join(" · ")}
                  {p.note && ` · “${p.note}”`}
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button className="btn-outline px-3" onClick={() => view(p)}>
                  Dekont <ExternalLink className="h-3.5 w-3.5" />
                </button>
                {p.status !== "approved" && (
                  <button className="btn-primary px-3" onClick={() => decide(p, "approved")}>
                    <Check className="h-4 w-4" /> Onayla
                  </button>
                )}
                {p.status !== "rejected" && (
                  <button className="btn-danger px-3" onClick={() => decide(p, "rejected")}>
                    <X className="h-4 w-4" /> Reddet
                  </button>
                )}
                <button
                  className="btn-ghost px-2 text-red-600 hover:bg-red-50"
                  title="Sil"
                  onClick={async () => {
                    if (!confirm("Kayıt ve dekont silinsin mi?")) return;
                    await deleteFile(p.filePath);
                    await deleteDoc(doc(db, "payments", p.id));
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
