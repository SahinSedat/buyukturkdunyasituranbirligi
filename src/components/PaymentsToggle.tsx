"use client";

import clsx from "clsx";
import { doc, setDoc } from "firebase/firestore";
import { Wallet } from "lucide-react";
import { useState } from "react";
import { authErrorTR, useAuth } from "@/lib/auth";
import { db } from "@/lib/firebase";

/** Aidat ve bağış toplamayı anında açıp kapatan anahtar (sitede tüm aidat/bağış/IBAN alanlarını kontrol eder). */
export default function PaymentsToggle() {
  const { settings } = useAuth();
  const on = !!settings.paymentsEnabled;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function toggle() {
    if (on && !confirm("Aidat ve bağış toplama kapatılsın mı? Sitede aidat, bağış ve IBAN bilgileri hiçbir yerde görünmeyecek.")) return;
    setBusy(true);
    setError("");
    try {
      await setDoc(doc(db, "settings", "site"), { paymentsEnabled: !on }, { merge: true });
    } catch (e) {
      setError(authErrorTR(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={clsx("card flex flex-col gap-4 p-5 sm:flex-row sm:items-center", on ? "border-emerald-300 bg-emerald-50/40" : "")}>
      <Wallet className={clsx("h-6 w-6 shrink-0", on ? "text-emerald-600" : "text-slate-400")} />
      <div className="flex-1">
        <div className="font-semibold text-slate-900">Aidat ve bağış toplama: {on ? "AÇIK" : "KAPALI"}</div>
        <p className="text-sm text-slate-500">
          {on
            ? "Sitede “Aidat ve Bağış” sayfası, bağış butonları, IBAN'lar ve üyelerin aidat bildirme bölümü görünüyor."
            : "Sitede aidat, bağış, IBAN ve dekont yükleme ile ilgili hiçbir şey görünmüyor."}
        </p>
        {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        disabled={busy}
        onClick={toggle}
        className={clsx("relative h-8 w-14 shrink-0 rounded-full transition", on ? "bg-emerald-500" : "bg-slate-300", busy && "opacity-60")}
      >
        <span className={clsx("absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all", on ? "left-7" : "left-1")} />
      </button>
    </div>
  );
}
