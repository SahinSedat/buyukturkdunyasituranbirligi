"use client";

import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { CheckCircle2, Send } from "lucide-react";
import { useState } from "react";
import { db } from "@/lib/firebase";

/** Üyelik başvurusu / iletişim formu — kayıtlar panelde "Gelen Kutusu"nda görünür. */
export default function InboxForm({ kind }: { kind: "membership" | "contact" }) {
  const [f, setF] = useState({ name: "", email: "", phone: "", city: "", message: "" });
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const membership = kind === "membership";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!consent) return setError("Lütfen kişisel verilerin işlenmesine onay verin.");
    setBusy(true);
    try {
      await addDoc(collection(db, "inbox"), {
        kind,
        name: f.name.trim().slice(0, 100),
        email: f.email.trim().slice(0, 150),
        phone: f.phone.trim().slice(0, 30),
        city: f.city.trim().slice(0, 60),
        message: f.message.trim().slice(0, 3000),
        read: false,
        createdAt: serverTimestamp(),
      });
      setDone(true);
    } catch {
      setError("Gönderilemedi, lütfen daha sonra tekrar deneyin.");
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="panel-dark flex flex-col items-center gap-3 p-10 text-center">
        <CheckCircle2 className="h-12 w-12 text-emerald-400" />
        <h3 className="font-display text-xl font-bold text-white">{membership ? "Başvurunuz alındı" : "Mesajınız iletildi"}</h3>
        <p className="text-slate-400">{membership ? "Dernek yönetimimiz en kısa sürede sizinle iletişime geçecek." : "En kısa sürede size dönüş yapacağız."}</p>
      </div>
    );
  }

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  return (
    <form onSubmit={submit} className="panel-dark space-y-4 p-6 sm:p-8">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm text-slate-300">Ad Soyad *</label>
          <input className="input-dark" required value={f.name} onChange={set("name")} />
        </div>
        <div>
          <label className="mb-1 block text-sm text-slate-300">E-posta *</label>
          <input className="input-dark" type="email" required value={f.email} onChange={set("email")} />
        </div>
        <div>
          <label className="mb-1 block text-sm text-slate-300">Telefon{membership && " *"}</label>
          <input className="input-dark" type="tel" required={membership} value={f.phone} onChange={set("phone")} />
        </div>
        {membership && (
          <div>
            <label className="mb-1 block text-sm text-slate-300">Şehir</label>
            <input className="input-dark" value={f.city} onChange={set("city")} />
          </div>
        )}
      </div>
      <div>
        <label className="mb-1 block text-sm text-slate-300">{membership ? "Kendinizi kısaca tanıtın" : "Mesajınız *"}</label>
        <textarea className="input-dark min-h-[130px]" required={!membership} value={f.message} onChange={set("message")} />
      </div>
      <label className="flex items-start gap-2 text-sm text-slate-400">
        <input type="checkbox" className="mt-1" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
        Kişisel verilerimin {membership ? "üyelik başvurusu" : "iletişim talebi"} kapsamında dernek tarafından işlenmesini kabul ediyorum.
      </label>
      {error && <p className="text-sm text-red-400">{error}</p>}
      <button className="btn-red w-full sm:w-auto" disabled={busy}>
        <Send className="h-4 w-4" /> {busy ? "Gönderiliyor..." : membership ? "Başvuruyu Gönder" : "Mesajı Gönder"}
      </button>
    </form>
  );
}
