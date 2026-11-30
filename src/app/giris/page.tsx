"use client";

import { sendPasswordResetEmail, signInWithEmailAndPassword } from "firebase/auth";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import AuthCard from "@/components/AuthCard";
import { Notice } from "@/components/ui";
import { authErrorTR, useAuth } from "@/lib/auth";
import { auth } from "@/lib/client";
import PasswordInput from "@/components/PasswordInput";

export default function LoginPage() {
  const router = useRouter();
  const { user, loading, isStaff, account } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  // Ekip üyeleri panele, diğer herkes "Hesabım" sayfasına
  useEffect(() => {
    if (loading || !user) return;
    const next = new URLSearchParams(window.location.search).get("next");
    router.replace(isStaff || account ? "/panel" : next && next.startsWith("/") ? next : "/hesabim");
  }, [loading, user, isStaff, account, router]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (err) {
      setError(authErrorTR(err));
    } finally {
      setBusy(false);
    }
  }

  async function reset() {
    setError("");
    setInfo("");
    if (!email.trim()) return setError("Önce e-posta adresinizi yazın.");
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setInfo("Şifre sıfırlama bağlantısı e-posta adresinize gönderildi.");
    } catch (err) {
      setError(authErrorTR(err));
    }
  }

  return (
    <AuthCard title="Giriş yap" desc="Üyeler, yöneticiler ve editörler buradan giriş yapar.">
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label">E-posta</label>
          <input className="input" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <label className="label">Şifre</label>
          <PasswordInput className="input" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        {error && <Notice kind="error">{error}</Notice>}
        {info && <Notice kind="success">{info}</Notice>}
        <button className="btn-primary w-full" disabled={busy}>
          {busy ? "Giriş yapılıyor..." : "Giriş yap"}
        </button>
        <div className="flex items-center justify-between text-sm">
          <button type="button" onClick={reset} className="text-brand hover:underline">
            Şifremi unuttum
          </button>
          <Link href="/kayit" className="font-medium text-brand hover:underline">
            Hesabın yok mu? Üye ol
          </Link>
        </div>
      </form>
      {process.env.NEXT_PUBLIC_DEMO === "1" && (
        <div className="mt-6 rounded-xl border border-dashed border-gold bg-gold-soft p-4 text-sm">
          <div className="mb-2 font-medium text-slate-900">Demo hesapları (şifre: demo1234)</div>
          {[
            ["admin@turankengesi.org", "Yönetici — Mehmet Kaya"],
            ["ahmet@turankengesi.org", "Editör — Ahmet Yılmaz"],
            ["ayse@turankengesi.org", "Güvenilir editör — Ayşe Demir"],
            ["uye@turankengesi.org", "Dernek üyesi — Kerem Aslan"],
            ["basvuru@turankengesi.org", "Başvurusu bekleyen — Zeynep Arslan"],
          ].map(([m, l]) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setEmail(m);
                setPassword("demo1234");
              }}
              className="block w-full rounded-lg px-2 py-1.5 text-left hover:bg-white"
            >
              <span className="font-mono text-xs text-slate-700">{m}</span>
              <span className="block text-xs text-slate-500">{l}</span>
            </button>
          ))}
        </div>
      )}
    </AuthCard>
  );
}
