"use client";

import { addDoc, collection, deleteDoc, doc, onSnapshot, orderBy, query, Timestamp, updateDoc } from "firebase/firestore";
import { CalendarDays, MapPin, Pencil, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import AdminOnly from "@/components/AdminOnly";
import ImageField from "@/components/ImageField";
import { Badge, Empty, Notice, PageHeader, Spinner } from "@/components/ui";
import { authErrorTR, useAuth } from "@/lib/auth";
import { db } from "@/lib/firebase";
import { fmtDate, toDate, toLocalInput } from "@/lib/format";
import type { EventItem } from "@/lib/types";

type Form = { title: string; date: string; location: string; description: string; coverURL: string; published: boolean };
const empty: Form = { title: "", date: "", location: "", description: "", coverURL: "", published: true };

export default function EventsPage() {
  return (
    <AdminOnly>
      <Events />
    </AdminOnly>
  );
}

function Events() {
  const { user } = useAuth();
  const [items, setItems] = useState<EventItem[] | null>(null);
  const [editing, setEditing] = useState<string | "new" | null>(null);
  const [f, setF] = useState<Form>(empty);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(
    () =>
      onSnapshot(query(collection(db, "events"), orderBy("date", "desc")), (s) =>
        setItems(s.docs.map((d) => ({ ...(d.data() as EventItem), id: d.id }))),
      ),
    [],
  );

  function open(e?: EventItem) {
    setError("");
    setEditing(e ? e.id : "new");
    setF(
      e
        ? { title: e.title, date: toLocalInput(e.date), location: e.location, description: e.description, coverURL: e.coverURL, published: e.published }
        : empty,
    );
  }

  async function save(ev: React.FormEvent) {
    ev.preventDefault();
    if (!f.date) return setError("Etkinlik tarihi gerekli.");
    setBusy(true);
    setError("");
    try {
      const data = { ...f, title: f.title.trim(), date: Timestamp.fromDate(new Date(f.date)) };
      if (editing === "new") await addDoc(collection(db, "events"), data);
      else if (editing) await updateDoc(doc(db, "events", editing), data);
      setEditing(null);
    } catch (e) {
      setError(authErrorTR(e));
    } finally {
      setBusy(false);
    }
  }

  if (!items) return <Spinner />;
  const now = Date.now();

  return (
    <div>
      <PageHeader
        title="Etkinlikler"
        desc="Derneğin etkinliklerini duyurun."
        action={
          !editing && (
            <button className="btn-primary" onClick={() => open()}>
              <Plus className="h-4 w-4" /> Yeni Etkinlik
            </button>
          )
        }
      />

      {editing && (
        <form onSubmit={save} className="card mb-6 grid gap-5 p-6 md:grid-cols-[1fr_280px]">
          <div className="space-y-4">
            <div>
              <label className="label">Etkinlik adı</label>
              <input className="input" required value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label">Tarih ve saat</label>
                <input type="datetime-local" className="input" required value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} />
              </div>
              <div>
                <label className="label">Yer</label>
                <input className="input" placeholder="Örn. Ankara, Dernek Merkezi" value={f.location} onChange={(e) => setF({ ...f, location: e.target.value })} />
              </div>
            </div>
            <div>
              <label className="label">Açıklama</label>
              <textarea className="input min-h-[120px]" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={f.published} onChange={(e) => setF({ ...f, published: e.target.checked })} /> Sitede yayınla
            </label>
            {error && <Notice kind="error">{error}</Notice>}
            <div className="flex gap-2">
              <button className="btn-primary" disabled={busy}>
                Kaydet
              </button>
              <button type="button" className="btn-outline" onClick={() => setEditing(null)}>
                Vazgeç
              </button>
            </div>
          </div>
          <div>
            <label className="label">Görsel</label>
            <ImageField value={f.coverURL} onChange={(v) => setF({ ...f, coverURL: v })} uid={user!.uid} />
          </div>
        </form>
      )}

      {items.length === 0 ? (
        <Empty>Henüz etkinlik eklenmedi.</Empty>
      ) : (
        <div className="card divide-y divide-slate-100">
          {items.map((e) => {
            const past = (toDate(e.date)?.getTime() ?? 0) < now;
            return (
              <div key={e.id} className="flex items-center gap-4 px-4 py-4 sm:px-5">
                <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-brand-soft text-brand-dark">
                  <span className="text-lg font-semibold leading-none">{toDate(e.date)?.getDate()}</span>
                  <span className="text-[11px] uppercase">{toDate(e.date)?.toLocaleDateString("tr-TR", { month: "short" })}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate font-medium text-slate-900">{e.title}</div>
                  <div className="flex flex-wrap items-center gap-x-3 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <CalendarDays className="h-3.5 w-3.5" /> {fmtDate(e.date, true)}
                    </span>
                    {e.location && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" /> {e.location}
                      </span>
                    )}
                  </div>
                </div>
                <div className="hidden gap-1.5 sm:flex">
                  {past && <Badge>Geçmiş</Badge>}
                  {!e.published && <Badge className="bg-amber-50 text-amber-700">Gizli</Badge>}
                </div>
                <button className="btn-ghost px-2" onClick={() => open(e)} title="Düzenle">
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  className="btn-ghost px-2 text-red-600 hover:bg-red-50"
                  title="Sil"
                  onClick={() => confirm("Etkinlik silinsin mi?") && deleteDoc(doc(db, "events", e.id))}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
