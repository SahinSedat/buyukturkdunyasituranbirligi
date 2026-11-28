"use client";

import { doc, getDoc } from "firebase/firestore";
import { BadgeCheck, Search, ShieldAlert } from "lucide-react";
import { useState } from "react";
import { PageBanner, PublicShell } from "@/components/SiteChrome";
import { useAuth } from "@/lib/auth";
import { db } from "@/lib/firebase";
import { validTC, verifyKey } from "@/lib/membership";
import { ASSOC_STATUS_LABEL, type AssocStatus } from "@/lib/types";

type Result = { memberNo: number; name: string; status: AssocStatus; since: string } | "notfound" | null;

export default function MembershipQueryPage() {
  const { settings } = useAuth();
  const [no, setNo] = useState("");
  const [tc, setTc] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setResult(null);
    if (!no.trim()) return setError("Üye numarasını girin.");
    if (!validTC(tc)) return setError("Geçerli bir T.C. kimlik numarası girin.");
    setBusy(true);
    try {
      const s = await getDoc(doc(db, "memberVerify", await verifyKey(Number(no), tc)));
      setResult(s.exists() ? (s.data() as Exclude<Result, "notfound" | null>) : "notfound");
    } catch {
      setError("Sorgulama yapılamadı, lütfen tekrar deneyin.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <PublicShell s={settings}>
      <PageBanner eyebrow="Üyelik" title="Üyelik Sorgulama" desc="Üye numaranız ve T.C. kimlik numaranızla üyelik durumunuzu sorgulayın." />
      <main className="mx-auto max-w-lg px-4 py-10 sm:px-6">
        <form onSubmit={submit} className="panel-dark space-y-4 p-5 sm:p-7">
          <div>
            <label className="mb-1 block text-sm text-slate-300">Üye numarası</label>
            <input className="input-dark font-mono" inputMode="numeric" value={no} onChange={(e) => setNo(e.target.value.replace(/\D/g, ""))} />
          </div>
          <div>
            <label className="mb-1 block text-sm text-slate-300">T.C. kimlik numarası</label>
            <input className="input-dark font-mono" inputMode="numeric" value={tc} onChange={(e) => setTc(e.target.value.replace(/\D/g, "").slice(0, 11))} />
          </div>
          {error && <p className="text-sm text-red-300">{error}</p>}
          <button className="btn-red w-full" disabled={busy}>
            <Search className="h-4 w-4" /> {busy ? "Sorgulanıyor..." : "Sorgula"}
          </button>
          <p className="text-xs text-slate-500">Kişisel verilerin korunması için sonuçta yalnızca maskelenmiş isim ve üyelik durumu gösterilir.</p>
        </form>

        {result === "notfound" && (
          <div className="panel-dark mt-5 flex gap-3 border-red-400/30 p-5">
            <ShieldAlert className="h-6 w-6 shrink-0 text-red-300" />
            <p className="text-sm text-slate-300">Bu bilgilerle eşleşen bir üyelik kaydı bulunamadı. Bilgileri kontrol edin veya dernekle iletişime geçin.</p>
          </div>
        )}
        {result && result !== "notfound" && (
          <div className="mt-5 rounded-2xl border border-emerald-400/40 bg-navy-900/80 p-5">
            <div className="flex items-center gap-2 font-semibold text-emerald-300">
              <BadgeCheck className="h-5 w-5" /> Kayıt bulundu
            </div>
            <dl className="mt-3 grid grid-cols-2 gap-y-2 text-sm">
              <dt className="text-slate-400">Ad Soyad</dt>
              <dd className="text-white">{result.name}</dd>
              <dt className="text-slate-400">Üye No</dt>
              <dd className="font-mono text-gold-light">{result.memberNo}</dd>
              <dt className="text-slate-400">Durum</dt>
              <dd className={result.status === "approved" ? "text-emerald-300" : "text-slate-300"}>{ASSOC_STATUS_LABEL[result.status]}</dd>
              {result.since && (
                <>
                  <dt className="text-slate-400">Üyelik tarihi</dt>
                  <dd className="text-white">{result.since}</dd>
                </>
              )}
            </dl>
          </div>
        )}
      </main>
    </PublicShell>
  );
}
