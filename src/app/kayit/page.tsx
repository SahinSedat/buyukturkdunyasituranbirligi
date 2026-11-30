"use client";

import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Consent, LegalLink } from "@/components/PublicUI";
import { PageBanner, PublicShell } from "@/components/SiteChrome";
import { authErrorTR, useAuth } from "@/lib/auth";
import { auth } from "@/lib/client";
import { db } from "@/lib/firebase";
import PasswordInput from "@/components/PasswordInput";

export default function SignupPage() {
  const router = useRouter();
  const { user, loading, settings } = useAuth();
  const [f, setF] = useState({ name: "", email: "", phone: "", password: "", password2: "" });
  const [kvkk, setKvkk] = useState(false);
  const [terms, setTerms] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!loading && user && !busy) router.replace("/hesabim");
  }, [loading, user, busy, router]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (f.password !== f.password2) return setError("Şifreler aynı değil.");
    if (!kvkk || !terms) return setError("Devam etmek için KVKK metnini ve kullanıcı sözleşmesini onaylayın.");
    setBusy(true);
    try {
      const email = f.email.trim().toLowerCase();
      let cred;
      try {
        cred = await createUserWithEmailAndPassword(auth, email, f.password);
      } catch (err) {
        if ((err as { code?: string }).code !== "auth/email-already-in-use") throw err;
        cred = await signInWithEmailAndPassword(auth, email, f.password);
      }
      const ref = doc(db, "members", cred.user.uid);
      if (!(await getDoc(ref)).exists()) await setDoc(ref, {
        uid: cred.user.uid,
        email,
        name: f.name.trim(),
        phone: f.phone.trim(),
        status: "none",
        source: "online",
        consentAt: serverTimestamp(),
        createdAt: serverTimestamp(),
      });
      router.replace("/hesabim?hosgeldin=1");
    } catch (err) {
      setError(authErrorTR(err));
      setBusy(false);
    }
  }

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });

  return (
    <PublicShell s={settings}>
      <PageBanner eyebrow="Aramıza katılın" title="Üye Ol" desc="Site hesabınızla anketlere katılabilir ve dernek üyeliğine başvurabilirsiniz." />
      <main className="mx-auto max-w-xl px-4 py-10 sm:px-6">
        <form onSubmit={submit} className="panel-dark space-y-4 p-5 sm:p-8">
          <div>
            <label className="mb-1 block text-sm text-slate-300">Ad Soyad *</label>
            <input className="input-dark" required autoComplete="name" value={f.name} onChange={set("name")} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm text-slate-300">E-posta *</label>
              <input className="input-dark" type="email" required autoComplete="email" value={f.email} onChange={set("email")} />
            </div>
            <div>
              <label className="mb-1 block text-sm text-slate-300">Telefon</label>
              <input className="input-dark" type="tel" autoComplete="tel" value={f.phone} onChange={set("phone")} />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm text-slate-300">Şifre *</label>
              <PasswordInput className="input-dark" minLength={6} required autoComplete="new-password" value={f.password} onChange={set("password")} />
            </div>
            <div>
              <label className="mb-1 block text-sm text-slate-300">Şifre (tekrar) *</label>
              <PasswordInput className="input-dark" minLength={6} required autoComplete="new-password" value={f.password2} onChange={set("password2")} />
            </div>
          </div>
          <div className="space-y-3 pt-2">
            <Consent checked={kvkk} onChange={setKvkk}>
              <LegalLink slug="kvkk">KVKK Aydınlatma Metni</LegalLink>&apos;ni okudum, kişisel verilerimin bu kapsamda işlenmesini kabul ediyorum.
            </Consent>
            <Consent checked={terms} onChange={setTerms}>
              <LegalLink slug="kullanici-sozlesmesi">Kullanıcı Sözleşmesi</LegalLink>&apos;ni okudum ve kabul ediyorum.
            </Consent>
          </div>
          {error && <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300">{error}</p>}
          <button className="btn-red w-full" disabled={busy}>
            {busy ? "Hesap oluşturuluyor..." : "Hesabımı oluştur"}
          </button>
          <p className="text-center text-sm text-slate-400">
            Zaten hesabınız var mı?{" "}
            <Link href="/giris" className="font-medium text-gold-light hover:underline">
              Giriş yapın
            </Link>
          </p>
          <p className="text-center text-xs text-slate-500">
            Site hesabı dernek üyeliği anlamına gelmez. Dernek üyeliği için hesabınızdan başvuru yapabilirsiniz ({settings.name}).
          </p>
        </form>
      </main>
    </PublicShell>
  );
}
