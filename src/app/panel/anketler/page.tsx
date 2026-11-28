"use client";

import { addDoc, collection, deleteDoc, doc, getCountFromServer, onSnapshot, query, serverTimestamp, updateDoc, where } from "firebase/firestore";
import { Plus, RefreshCw, Trash2, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import AdminOnly from "@/components/AdminOnly";
import { Badge, Empty, Notice, PageHeader, Spinner } from "@/components/ui";
import { authErrorTR } from "@/lib/auth";
import { db } from "@/lib/firebase";
import { fmtDate, toDate } from "@/lib/format";
import type { Poll } from "@/lib/types";

export default function PollsAdminPage() {
  return (
    <AdminOnly>
      <Polls />
    </AdminOnly>
  );
}

function Polls() {
  const [polls, setPolls] = useState<Poll[] | null>(null);
  const [creating, setCreating] = useState(false);

  useEffect(
    () =>
      onSnapshot(collection(db, "polls"), (s) => {
        const list = s.docs.map((d) => ({ ...(d.data() as Poll), id: d.id }));
        list.sort((a, b) => (toDate(b.createdAt)?.getTime() ?? Date.now()) - (toDate(a.createdAt)?.getTime() ?? Date.now()));
        setPolls(list);
      }),
    [],
  );

  if (!polls) return <Spinner />;

  return (
    <div>
      <PageHeader
        title="Anketler"
        desc="Açık anketler sitede herkese (üye olan ya da olmayan) gösterilir. İstediğiniz an açıp kapatabilirsiniz."
        action={
          !creating && (
            <button className="btn-primary" onClick={() => setCreating(true)}>
              <Plus className="h-4 w-4" /> Yeni anket
            </button>
          )
        }
      />
      {creating && <PollForm onClose={() => setCreating(false)} />}
      {polls.length === 0 && !creating ? (
        <Empty>Henüz anket yok.</Empty>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {polls.map((p) => (
            <PollAdminCard key={p.id} poll={p} />
          ))}
        </div>
      )}
    </div>
  );
}

function PollForm({ onClose }: { onClose: () => void }) {
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState(["", ""]);
  const [showResults, setShowResults] = useState(true);
  const [active, setActive] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const opts = options.map((o) => o.trim()).filter(Boolean);
    if (!question.trim()) return setError("Soru gerekli.");
    if (opts.length < 2) return setError("En az iki seçenek girin.");
    setBusy(true);
    try {
      await addDoc(collection(db, "polls"), { question: question.trim(), options: opts, showResults, active, createdAt: serverTimestamp() });
      onClose();
    } catch (err) {
      setError(authErrorTR(err));
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="card mb-6 space-y-4 p-5 sm:p-6">
      <div>
        <label className="label">Soru</label>
        <input className="input" value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Örn. Bir sonraki etkinliğimiz hangi konuda olsun?" />
      </div>
      <div className="space-y-2">
        <label className="label">Seçenekler</label>
        {options.map((o, i) => (
          <div key={i} className="flex gap-2">
            <input className="input" value={o} placeholder={`Seçenek ${i + 1}`} onChange={(e) => setOptions(options.map((x, j) => (j === i ? e.target.value : x)))} />
            {options.length > 2 && (
              <button type="button" className="btn-ghost px-2" onClick={() => setOptions(options.filter((_, j) => j !== i))}>
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        ))}
        {options.length < 8 && (
          <button type="button" className="btn-ghost" onClick={() => setOptions([...options, ""])}>
            <Plus className="h-4 w-4" /> Seçenek ekle
          </button>
        )}
      </div>
      <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} /> Hemen yayınla
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={showResults} onChange={(e) => setShowResults(e.target.checked)} /> Oy verenlere sonuçları göster
        </label>
      </div>
      {error && <Notice kind="error">{error}</Notice>}
      <div className="flex gap-2">
        <button className="btn-primary" disabled={busy}>Kaydet</button>
        <button type="button" className="btn-outline" onClick={onClose}>Vazgeç</button>
      </div>
    </form>
  );
}

function PollAdminCard({ poll }: { poll: Poll }) {
  const [counts, setCounts] = useState<number[] | null>(null);

  const load = useCallback(() => {
    Promise.all(
      poll.options.map((_, i) => getCountFromServer(query(collection(db, "polls", poll.id, "votes"), where("option", "==", i))).then((s) => s.data().count)),
    ).then(setCounts);
  }, [poll]);
  useEffect(load, [load]);

  const total = counts?.reduce((a, b) => a + b, 0) || 0;

  return (
    <div className="card p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold text-slate-900">{poll.question}</h3>
          <div className="mt-1 text-xs text-slate-500">
            {fmtDate(poll.createdAt)} · {total} oy
          </div>
        </div>
        {poll.active ? <Badge className="bg-emerald-50 text-emerald-700">Açık</Badge> : <Badge>Kapalı</Badge>}
      </div>
      <div className="mt-4 space-y-2.5">
        {poll.options.map((o, i) => {
          const c = counts?.[i] ?? 0;
          const pct = total ? Math.round((c / total) * 100) : 0;
          return (
            <div key={i}>
              <div className="mb-1 flex justify-between text-sm">
                <span>{o}</span>
                <span className="tabular-nums text-slate-500">
                  {c} · %{pct}
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-brand" style={{ width: `${pct}%` }} />
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        <button className={poll.active ? "btn-outline" : "btn-primary"} onClick={() => updateDoc(doc(db, "polls", poll.id), { active: !poll.active })}>
          {poll.active ? "Anketi kapat" : "Anketi aç"}
        </button>
        <button className="btn-ghost" onClick={() => updateDoc(doc(db, "polls", poll.id), { showResults: !poll.showResults })}>
          Sonuçlar: {poll.showResults ? "herkese açık" : "gizli"}
        </button>
        <button className="btn-ghost px-2" onClick={load} title="Yenile">
          <RefreshCw className="h-4 w-4" />
        </button>
        <button
          className="btn-ghost ml-auto px-2 text-red-600 hover:bg-red-50"
          title="Sil"
          onClick={() => confirm("Anket silinsin mi?") && deleteDoc(doc(db, "polls", poll.id))}
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
