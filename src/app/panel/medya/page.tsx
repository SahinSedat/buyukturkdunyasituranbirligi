"use client";

import { collection, deleteDoc, doc, onSnapshot, orderBy, query } from "firebase/firestore";
import { Check, Copy, Loader2, Trash2, Upload } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useProfiles } from "@/components/hooks";
import { Empty, Notice, PageHeader, Spinner } from "@/components/ui";
import { authErrorTR, useAuth } from "@/lib/auth";
import { db } from "@/lib/firebase";
import { fmtDate } from "@/lib/format";
import type { MediaItem } from "@/lib/types";
import { deleteFile, uploadImage } from "@/lib/upload";

export default function MediaPage() {
  const { user, isAdmin } = useAuth();
  const profiles = useProfiles();
  const [items, setItems] = useState<MediaItem[] | null>(null);
  const [busy, setBusy] = useState(0);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");
  const [mine, setMine] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  useEffect(
    () =>
      onSnapshot(
        query(collection(db, "media"), orderBy("createdAt", "desc")),
        (s) => setItems(s.docs.map((d) => ({ ...(d.data() as MediaItem), id: d.id }))),
        (e) => {
          setError(e.message);
          setItems([]);
        },
      ),
    [],
  );

  async function upload(files: FileList | null) {
    if (!files?.length || !user) return;
    setError("");
    const list = Array.from(files);
    setBusy(list.length);
    for (const f of list) {
      try {
        await uploadImage(f, user.uid);
      } catch (e) {
        setError(`${f.name}: ${e instanceof Error ? e.message : "yüklenemedi"}`);
      }
      setBusy((n) => n - 1);
    }
    if (input.current) input.current.value = "";
  }

  async function remove(m: MediaItem) {
    if (!confirm("Görsel silinsin mi? Bu görseli kullanan makalelerde görünmez olur.")) return;
    try {
      await deleteFile(m.path);
      await deleteDoc(doc(db, "media", m.id));
    } catch (e) {
      setError(authErrorTR(e));
    }
  }

  if (!items) return <Spinner />;
  const shown = mine ? items.filter((i) => i.uploadedBy === user?.uid) : items;

  return (
    <div>
      <PageHeader
        title="Medya Galerisi"
        desc="Yüklenen tüm görseller. Bağlantıyı kopyalayıp istediğiniz yerde kullanabilirsiniz."
        action={
          <button className="btn-primary" disabled={busy > 0} onClick={() => input.current?.click()}>
            {busy > 0 ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            {busy > 0 ? `${busy} görsel yükleniyor` : "Görsel yükle"}
          </button>
        }
      />
      <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => upload(e.target.files)} />

      <label className="mb-4 flex items-center gap-2 text-sm text-slate-600">
        <input type="checkbox" checked={mine} onChange={(e) => setMine(e.target.checked)} /> Sadece benim yüklediklerim
      </label>

      {error && (
        <div className="mb-4">
          <Notice kind="error">{error}</Notice>
        </div>
      )}

      {shown.length === 0 ? (
        <Empty>Henüz görsel yok.</Empty>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {shown.map((m) => (
            <div key={m.id} className="card group overflow-hidden">
              <div className="aspect-square bg-slate-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={m.url} alt={m.name} loading="lazy" className="h-full w-full object-cover" />
              </div>
              <div className="p-3">
                <div className="truncate text-xs font-medium text-slate-700">{m.name}</div>
                <div className="truncate text-[11px] text-slate-400">
                  {profiles[m.uploadedBy]?.name || "—"} · {fmtDate(m.createdAt)}
                </div>
                <div className="mt-2 flex gap-1">
                  <button
                    className="btn-ghost flex-1 px-2 py-1.5 text-xs"
                    onClick={async () => {
                      await navigator.clipboard.writeText(m.url);
                      setCopied(m.id);
                      setTimeout(() => setCopied(""), 1500);
                    }}
                  >
                    {copied === m.id ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied === m.id ? "Kopyalandı" : "Bağlantı"}
                  </button>
                  {(isAdmin || m.uploadedBy === user?.uid) && (
                    <button className="btn-ghost px-2 py-1.5 text-red-600 hover:bg-red-50" onClick={() => remove(m)} title="Sil">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
