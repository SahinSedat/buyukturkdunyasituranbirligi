"use client";

import { getRedirectResult, sendPasswordResetEmail, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { ChevronDown, Loader2, ShieldAlert } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import AuthCard from "@/components/AuthCard";
import PasswordInput from "@/components/PasswordInput";
import { Notice } from "@/components/ui";
import { authErrorTR, signInWithGoogle, useAuth } from "@/lib/auth";
import { auth } from "@/lib/client";

export default function LoginPage() {
  const router = useRouter();
  const { user, loading, isStaff, account } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [next, setNext] = useState<string | null>(null);

  useEffect(() => {
    const n = new URLSearchParams(window.location.search).get("next");
    setNext(n && n.startsWith("/") && !n.startsWith("//") ? n : null);
    // Yönlendirmeli Google girişinden dönüldüyse hatayı göster
    getRedirectResult(auth).catch((e) => setError(authErrorTR(e)));
  }, []);

  // Ekip üyeleri panele; ?next ile gelenler (ör. dernek üyelik başvurusu) oraya
  useEffect(() => {
    if (loading || !user) return;
    if (isStaff) router.replace("/panel");
    else if (next) router.replace(next);
  }, [loading, user, isStaff, next, router]);

  async function google() {
    setBusy(true);
    setError("");
    try {
      await signInWithGoogle();
    } catch (e) {
      setError(authErrorTR(e));
    } finally {
      setBusy(false);
    }
  }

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

  // Giriş yaptı ama yayın ekibinde değil
  if (!loading && user && !isStaff && !next) {
    return (
      <AuthCard title="Editör Girişi">
        <div className="space-y-4">
          <div className="flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            <ShieldAlert className="h-5 w-5 shrink-0" />
            <div>
              <strong>{user.email}</strong> hesabı yayın ekibinde kayıtlı değil
              {account && !account.active ? " (hesabınız pasif durumda)" : ""}. Panel erişimi için dernek yöneticisinden sizi
              <em> Yayın Ekibi</em> bölümüne bu Gmail adresiyle eklemesini isteyin.
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button className="btn-primary" onClick={() => signOut(auth)}>
              Başka hesapla giriş yap
            </button>
            <Link href="/hesabim" className="btn-outline">
              Dernek üyelik işlemlerim
            </Link>
            <Link href="/" className="btn-ghost">
              Siteye dön
            </Link>
          </div>
        </div>
      </AuthCard>
    );
  }

  if (loading || user) {
    return (
      <AuthCard title="Editör Girişi">
        <div className="flex items-center justify-center gap-2 py-6 text-sm text-slate-500">
          <Loader2 className="h-5 w-5 animate-spin" /> Hesabınız hazırlanıyor...
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title={next ? "Giriş yapın" : "Editör Girişi"}
      desc={next ? "Devam etmek için Google hesabınızla giriş yapın." : "Yöneticiler ve editörler Gmail hesaplarıyla giriş yapar."}
    >
      <div className="space-y-4">
        <button
          type="button"
          onClick={google}
          disabled={busy}
          className="flex w-full items-center justify-center gap-3 rounded-xl border border-slate-300 bg-white px-4 py-3 text-[15px] font-medium text-slate-800 shadow-sm transition hover:bg-slate-50 hover:shadow disabled:opacity-60"
        >
          {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <GoogleLogo />}
          Google ile giriş yap
        </button>

        {error && <Notice kind="error">{error}</Notice>}
        {info && <Notice kind="success">{info}</Notice>}

        <div className="border-t border-slate-100 pt-3">
          <button type="button" onClick={() => setShowPw((x) => !x)} className="flex w-full items-center justify-between text-sm text-slate-500 hover:text-slate-800">
            Şifre belirlediyseniz e-posta ve şifreyle girin
            <ChevronDown className={`h-4 w-4 transition ${showPw ? "rotate-180" : ""}`} />
          </button>
          {showPw && (
            <form onSubmit={submit} className="mt-4 space-y-4">
              <div>
                <label className="label">E-posta</label>
                <input className="input" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div>
                <label className="label">Şifre</label>
                <PasswordInput className="input" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
              </div>
              <button className="btn-outline w-full" disabled={busy}>
                {busy ? "Giriş yapılıyor..." : "Şifreyle giriş yap"}
              </button>
              <button type="button" onClick={reset} className="text-sm text-brand hover:underline">
                Şifremi unuttum
              </button>
            </form>
          )}
        </div>

        <p className="text-xs text-slate-500">
          Panel hesabınız yoksa dernek yöneticisinin sizi Gmail adresinizle <em>Yayın Ekibi</em>&apos;ne eklemesi yeterli; ilk Google girişinizde paneliniz otomatik açılır.
        </p>
      </div>

      {process.env.NEXT_PUBLIC_DEMO === "1" && (
        <p className="mt-6 rounded-xl border border-dashed border-gold bg-gold-soft p-4 text-xs text-slate-700">
          Demo: “Google ile giriş” e-posta sorar (ör. admin@turankengesi.org, ahmet@turankengesi.org).
        </p>
      )}
    </AuthCard>
  );
}

function GoogleLogo() {
  return (
    <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden>
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}
