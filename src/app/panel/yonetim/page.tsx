"use client";

import { doc, setDoc } from "firebase/firestore";
import { ArrowDown, ArrowUp, ExternalLink, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import AdminOnly from "@/components/AdminOnly";
import ImageField from "@/components/ImageField";
import { Empty, Notice, PageHeader } from "@/components/ui";
import { authErrorTR, useAuth } from "@/lib/auth";
import { db } from "@/lib/firebase";
import type { BoardMember } from "@/lib/types";

export default function BoardAdminPage() {
  return (
    <AdminOnly>
      <BoardAdmin />
    </AdminOnly>
  );
}

function BoardAdmin() {
  const { user, settings } = useAuth();
  const [list, setList] = useState<BoardMember[]>(settings.board || []);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    if (!dirty) setList(settings.board || []);
  }, [settings.board, dirty]);

  const update = (next: BoardMember[]) => {
    setList(next);
    setDirty(true);
    setMsg(null);
  };
  const patch = (k: number, p: Partial<BoardMember>) => update(list.map((m, j) => (j === k ? { ...m, ...p } : m)));
  const move = (k: number, d: number) => {
    const next = [...list];
    [next[k], next[k + d]] = [next[k + d], next[k]];
    update(next);
  };

  async function save() {
    const clean = list.map((m) => ({ name: m.name.trim(), title: m.title.trim(), photoURL: m.photoURL })).filter((m) => m.name);
    setBusy(true);
    try {
      await setDoc(doc(db, "settings", "site"), { board: clean }, { merge: true });
      setDirty(false);
      setMsg({ kind: "success", text: "Kaydedildi, sitede yayında." });
    } catch (e) {
      setMsg({ kind: "error", text: authErrorTR(e) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-4xl space-y-6">
      <PageHeader
        title="Dernek Yönetimi"
        desc="Derneğimiz sayfasında görünen başkan ve yönetim kurulu. Site hesaplarından (yazar/editör) bağımsızdır."
        action={
          <a href="/dernegimiz#yonetim" target="_blank" className="btn-outline">
            <ExternalLink className="h-4 w-4" /> Sitede gör
          </a>
        }
      />

      {list.length === 0 ? (
        <Empty>Henüz kimse eklenmedi.</Empty>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {list.map((m, k) => (
            <div key={k} className="card flex gap-4 p-4">
              <ImageField value={m.photoURL} onChange={(v) => patch(k, { photoURL: v })} uid={user!.uid} shape="portrait" />
              <div className="flex min-w-0 flex-1 flex-col gap-3">
                <div>
                  <label className="label">Ad Soyad</label>
                  <input className="input" value={m.name} onChange={(e) => patch(k, { name: e.target.value })} />
                </div>
                <div>
                  <label className="label">Ünvan / görev</label>
                  <input className="input" placeholder="Örn. Yönetim Kurulu Başkanı" value={m.title} onChange={(e) => patch(k, { title: e.target.value })} />
                </div>
                <div className="mt-auto flex gap-1">
                  <button className="btn-ghost px-2" disabled={k === 0} onClick={() => move(k, -1)} title="Öne al">
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button className="btn-ghost px-2" disabled={k === list.length - 1} onClick={() => move(k, 1)} title="Geriye al">
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button
                    className="btn-ghost ml-auto px-2 text-red-600 hover:bg-red-50"
                    onClick={() => confirm(`${m.name || "Bu kişi"} listeden çıkarılsın mı?`) && update(list.filter((_, j) => j !== k))}
                    title="Sil"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button className="btn-outline" onClick={() => update([...list, { name: "", title: "", photoURL: "" }])}>
          <Plus className="h-4 w-4" /> Kişi ekle
        </button>
        <button className="btn-primary ml-auto" disabled={busy || !dirty} onClick={save}>
          {busy ? "Kaydediliyor..." : "Kaydet"}
        </button>
      </div>
      {msg && <Notice kind={msg.kind}>{msg.text}</Notice>}
      <p className="text-xs text-slate-500">Sıralama sitede aynen görünür (ilk kişi genelde başkan). Dikey (portre) fotoğraf önerilir.</p>
    </div>
  );
}
