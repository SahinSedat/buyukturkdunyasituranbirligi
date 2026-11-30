"use client";

import clsx from "clsx";
import { getRedirectResult, sendPasswordResetEmail, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { deleteDoc, doc, onSnapshot, serverTimestamp, setDoc } from "firebase/firestore";
import { BadgeCheck, Check, Clock, Landmark, Loader2, MessageSquare, PenLine, ShieldAlert, UserRound } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import AuthCard from "@/components/AuthCard";
import PasswordInput from "@/components/PasswordInput";
import { Notice } from "@/components/ui";
import { authErrorTR, signInWithGoogle, useAuth } from "@/lib/auth";
import { auth } from "@/lib/client";
import { db } from "@/lib/firebase";

type Mode = "site" | "editor";
const MODE_KEY = "tk-join-mode";

export default function LoginPage() {
  const router = useRouter();
  const { user, loading, isStaff } = useAuth();
  const [mode, setMode] = useState<Mode>("site");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [next, setNext] = useState<string | null>(null);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const n = q.get("next");
    setNext(n && n.startsWith("/") && !n.startsWith("//") ? n : null);
    const t = q.get("tip") || sessionStorage.getItem(MODE_KEY);
    if (t === "editor" || t === "site") setMode(t);
    // Yönlendirmeli Google girişinden dönüldüyse hatayı göster
    getRedirectResult(auth).catch((e) => setError(authErrorTR(e)));
  }, []);

  // Ekip üyeleri panele; ?next ile gelenler (ör. yorum yapmak isteyen) geldikleri sayfaya
  useEffect(() => {
    if (loading || !user) return;
    if (isStaff) router.replace("/panel");
    else if (next && mode !== "editor") router.replace(next);
  }, [loading, user, isStaff, next, mode, router]);

  function choose(m: Mode) {
    setMode(m);
    sessionStorage.setItem(MODE_KEY, m);
  }

  async function google() {
    setBusy(true);
    setError("");
    sessionStorage.setItem(MODE_KEY, mode);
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
    sessionStorage.setItem(MODE_KEY, mode);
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

  // Giriş yapmış, panel yetkisi olmayan kişi: üyelik merkezi
  if (!loading && user && !isStaff && (!next || mode === "editor")) {
    return (
      <AuthCard title="Üyeliğim">
        <AccountHub mode={mode} onMode={choose} />
      </AuthCard>
    );
  }

  if (loading || user) {
    return (
      <AuthCard title="Üye Ol / Giriş">
        <div className="flex items-center justify-center gap-2 py-6 text-sm text-slate-500">
          <Loader2 className="h-5 w-5 animate-spin" /> Hesabınız hazırlanıyor...
        </div>
      </AuthCard>
    );
  }

  const options = [
    { k: "site" as const, icon: UserRound, t: "Site üyeliği", d: "Google ile hemen üye olun, makalelere yorum yapın." },
    { k: "editor" as const, icon: PenLine, t: "Editör / yazar başvurusu", d: "Makale yazmak için başvurun. Yönetici onayı gerekir." },
  ];

  return (
    <AuthCard title="Üye Ol / Giriş" desc="Google hesabınızla saniyeler içinde üye olun veya giriş yapın.">
      <div className="space-y-4">
        <div className="grid gap-2 sm:grid-cols-2">
          {options.map((o) => (
            <button
              key={o.k}
              type="button"
              onClick={() => choose(o.k)}
              className={clsx(
                "relative rounded-xl border p-3 text-left transition",
                mode === o.k ? "border-brand bg-brand-soft ring-1 ring-brand" : "border-slate-200 hover:border-slate-300",
              )}
            >
              {mode === o.k && <Check className="absolute right-2.5 top-2.5 h-4 w-4 text-brand" />}
              <o.icon className={clsx("h-5 w-5", mode === o.k ? "text-brand" : "text-slate-400")} />
              <div className="mt-1.5 text-sm font-semibold text-slate-900">{o.t}</div>
              <div className="mt-0.5 text-xs leading-snug text-slate-500">{o.d}</div>
            </button>
          ))}
        </div>
        <Link
          href="/uyelik"
          className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 text-sm transition hover:border-slate-300 hover:bg-slate-50"
        >
          <Landmark className="h-5 w-5 shrink-0 text-slate-400" />
          <span>
            <span className="font-semibold text-slate-900">Dernek üyelik başvurusu</span>
            <span className="block text-xs text-slate-500">Derneğe resmi (asil) üye olmak için form doldurun →</span>
          </span>
        </Link>

        <button
          type="button"
          onClick={google}
          disabled={busy}
          className="flex w-full items-center justify-center gap-3 rounded-xl border border-slate-300 bg-white px-4 py-3 text-[15px] font-medium text-slate-800 shadow-sm transition hover:bg-slate-50 hover:shadow disabled:opacity-60"
        >
          {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <GoogleLogo />}
          {mode === "editor" ? "Google ile giriş yap ve başvur" : "Google ile üye ol / giriş yap"}
        </button>

        {mode === "editor" && (
          <div className="flex gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
            <ShieldAlert className="h-5 w-5 shrink-0" />
            <span>
              Editörlük başvurunuz yöneticiye iletilir. <strong>Yönetim paneli, yönetici onayından sonra açılacaktır.</strong>
            </span>
          </div>
        )}

        {error && <Notice kind="error">{error}</Notice>}
        {info && <Notice kind="success">{info}</Notice>}

        <div className="relative py-1 text-center text-xs uppercase tracking-widest text-slate-400">
          <span className="relative z-10 bg-white px-3">veya e-posta ile</span>
          <span className="absolute inset-x-0 top-1/2 h-px bg-slate-200" />
        </div>

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="label">E-posta</label>
            <input className="input" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label className="label">Şifre</label>
            <PasswordInput className="input" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <button className="btn-primary w-full" disabled={busy}>
            {busy ? "Giriş yapılıyor..." : "Giriş yap"}
          </button>
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <button type="button" onClick={reset} className="text-brand hover:underline">
              Şifremi unuttum
            </button>
            <span className="text-xs text-slate-400">Şifreyle giriş, şifre belirlemiş hesaplar içindir.</span>
          </div>
        </form>
      </div>

      {process.env.NEXT_PUBLIC_DEMO === "1" && (
        <p className="mt-6 rounded-xl border border-dashed border-gold bg-gold-soft p-4 text-xs text-slate-700">
          Demo: “Google ile giriş” e-posta sorar (ör. admin@turankengesi.org, ahmet@turankengesi.org).
        </p>
      )}
    </AuthCard>
  );
}

/** Giriş yapmış (panel yetkisi olmayan) kişinin üyelik merkezi */
function AccountHub({ mode, onMode }: { mode: Mode; onMode: (m: Mode) => void }) {
  const { user, account, siteUser, member } = useAuth();
  const [req, setReq] = useState<"loading" | "none" | "pending" | "rejected">("loading");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    return onSnapshot(
      doc(db, "staffRequests", user.uid),
      (s) => setReq(s.exists() ? (s.data().status === "rejected" ? "rejected" : "pending") : "none"),
      () => setReq("none"),
    );
  }, [user]);

  async function applyEditor() {
    if (!user) return;
    setError("");
    try {
      await setDoc(doc(db, "staffRequests", user.uid), {
        uid: user.uid,
        email: (user.email || "").toLowerCase(),
        name: user.displayName || "",
        photoURL: user.photoURL || "",
        status: "pending",
        createdAt: serverTimestamp(),
      });
    } catch (e) {
      setError(authErrorTR(e));
    }
  }

  // "Editör başvurusu" seçilerek giriş yapıldıysa başvuruyu otomatik oluştur
  useEffect(() => {
    if (mode === "editor" && req === "none") {
      applyEditor();
      onMode("site");
      sessionStorage.removeItem(MODE_KEY);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, req]);

  const passive = !!account && !account.active;
  const hasMembership = !!member && member.status && member.status !== "none";

  return (
    <div className="space-y-4">
      {/* Site üyeliği */}
      <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
        {user?.photoURL ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={user.photoURL} alt="" className="h-11 w-11 rounded-full" referrerPolicy="no-referrer" />
        ) : (
          <BadgeCheck className="h-8 w-8 text-emerald-600" />
        )}
        <div className="min-w-0 text-sm">
          <div className="font-semibold text-emerald-900">Site üyeliğiniz aktif</div>
          <div className="truncate text-emerald-800">{user?.displayName ? `${user.displayName} · ` : ""}{user?.email}</div>
        </div>
      </div>
      {siteUser?.banned ? (
        <Notice kind="error">Hesabınız yönetici tarafından yorum yapmaya kapatıldı.</Notice>
      ) : (
        <p className="flex items-start gap-2 text-sm text-slate-600">
          <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-brand" /> Artık makalelere yorum yapabilirsiniz.
        </p>
      )}

      {/* Editörlük başvurusu durumu */}
      {passive ? (
        <Notice kind="warn">Yayın ekibi hesabınız yönetim tarafından pasif hale getirildi.</Notice>
      ) : req === "pending" ? (
        <div className="flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <Clock className="h-5 w-5 shrink-0" />
          <div>
            <div className="font-semibold">Editörlük başvurunuz alındı — yönetici onayı bekleniyor</div>
            <p className="mt-1">
              <strong>Yönetim paneli, yönetici onayından sonra açılacaktır.</strong> Onaylandığında bu sayfa kendiliğinden panele geçer.
            </p>
          </div>
        </div>
      ) : req === "rejected" ? (
        <div className="flex gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
          <ShieldAlert className="h-5 w-5 shrink-0" />
          <div>
            Editörlük başvurunuz onaylanmadı.
            <button onClick={() => user && deleteDoc(doc(db, "staffRequests", user.uid)).catch(() => {})} className="mt-1 block font-medium underline">
              Yeniden başvur
            </button>
          </div>
        </div>
      ) : req === "none" ? (
        <button onClick={applyEditor} className="flex w-full items-center gap-3 rounded-xl border border-slate-200 p-3 text-left text-sm transition hover:border-brand hover:bg-brand-soft">
          <PenLine className="h-5 w-5 shrink-0 text-brand" />
          <span>
            <span className="font-semibold text-slate-900">Editör / yazar olmak için başvur</span>
            <span className="block text-xs text-slate-500">Yönetici onayından sonra makale yazabilirsiniz.</span>
          </span>
        </button>
      ) : null}
      {error && <Notice kind="error">{error}</Notice>}

      <Link
        href={hasMembership ? "/hesabim" : "/uyelik"}
        className="flex w-full items-center gap-3 rounded-xl border border-slate-200 p-3 text-sm transition hover:border-slate-300 hover:bg-slate-50"
      >
        <Landmark className="h-5 w-5 shrink-0 text-slate-400" />
        <span>
          <span className="font-semibold text-slate-900">{hasMembership ? "Dernek üyelik işlemlerim" : "Dernek üyelik başvurusu"}</span>
          <span className="block text-xs text-slate-500">Derneğe resmi üyelik ayrı bir başvurudur.</span>
        </span>
      </Link>

      <div className="flex flex-wrap gap-2 pt-1">
        <Link href="/makaleler" className="btn-primary">
          Makalelere git
        </Link>
        <button className="btn-outline" onClick={() => signOut(auth)}>
          Çıkış yap
        </button>
      </div>
    </div>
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
