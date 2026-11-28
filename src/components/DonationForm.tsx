"use client";

import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { CheckCircle2, Send } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { db } from "@/lib/firebase";
import { uploadPrivate } from "@/lib/upload";
import { Consent, FilePick, LegalLink } from "./PublicUI";

/** Bağış dekontu bildirimi — giriş yapmadan da gönderilebilir. Aidat için üyeler Hesabım sayfasını kullanır. */
export default function DonationForm() {
  const { user, member } = useAuth();
  const [f, setF] = useState({ name: member?.name || "", email: member?.email || "", phone: member?.phone || "", amount: "", note: "" });
  const [file, setFile] = useState<File | null>(null);
  const [kvkk, setKvkk] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const amount = Number(f.amount.replace(",", "."));
    if (!f.name.trim()) return setError("Adınızı yazın.");
    if (!amount || amount <= 0) return setError("Geçerli bir tutar girin.");
    if (!file) return setError("Dekontu yükleyin.");
    if (!kvkk) return setError("KVKK metnini onaylayın.");
    setBusy(true);
    try {
      const up = await uploadPrivate(file, "donations");
      await addDoc(collection(db, "payments"), {
        kind: "donation",
        uid: user?.uid ?? null,
        name: f.name.trim().slice(0, 120),
        email: f.email.trim().slice(0, 150),
        phone: f.phone.trim().slice(0, 30),
        amount,
        period: "",
        note: f.note.trim().slice(0, 1000),
        filePath: up.path,
        fileName: up.name.slice(0, 120),
        status: "pending",
        createdAt: serverTimestamp(),
      });
      setDone(true);
    } catch {
      setError("Gönderilemedi, lütfen tekrar deneyin.");
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="panel-dark flex flex-col items-center gap-3 p-10 text-center">
        <CheckCircle2 className="h-12 w-12 text-emerald-400" />
        <h3 className="font-display text-xl font-bold text-white">Bağışınız için teşekkür ederiz</h3>
        <p className="text-slate-400">Dekontunuz derneğimize iletildi.</p>
      </div>
    );
  }

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  return (
    <form onSubmit={submit} className="panel-dark space-y-4 p-5 sm:p-7">
      <h3 className="font-display text-lg font-bold text-white">Bağış dekontu gönder</h3>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm text-slate-300">Ad Soyad / Kurum *</label>
          <input className="input-dark" value={f.name} onChange={set("name")} />
        </div>
        <div>
          <label className="mb-1 block text-sm text-slate-300">Tutar (₺) *</label>
          <input className="input-dark" inputMode="decimal" value={f.amount} onChange={set("amount")} />
        </div>
        <div>
          <label className="mb-1 block text-sm text-slate-300">E-posta</label>
          <input className="input-dark" type="email" value={f.email} onChange={set("email")} />
        </div>
        <div>
          <label className="mb-1 block text-sm text-slate-300">Telefon</label>
          <input className="input-dark" type="tel" value={f.phone} onChange={set("phone")} />
        </div>
      </div>
      <FilePick file={file} onChange={setFile} label="Dekontu seçin *" />
      <textarea className="input-dark min-h-[80px]" placeholder="Not (isteğe bağlı) — örn. bağışın amacı" value={f.note} onChange={set("note")} />
      <Consent checked={kvkk} onChange={setKvkk}>
        <LegalLink slug="kvkk">KVKK Aydınlatma Metni</LegalLink>&apos;ni okudum, bağış kaydı için bilgilerimin işlenmesini kabul ediyorum.
      </Consent>
      {error && <p className="text-sm text-red-300">{error}</p>}
      <button className="btn-red w-full sm:w-auto" disabled={busy}>
        <Send className="h-4 w-4" /> {busy ? "Gönderiliyor..." : "Dekontu gönder"}
      </button>
      <p className="text-xs text-slate-500">
        Aidat ödemesi mi yaptınız? Aidat dekontlarını <Link href="/hesabim" className="text-gold-light underline">Hesabım</Link> sayfasından yükleyin.
      </p>
    </form>
  );
}
