"use client";

import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from "firebase/auth";
import { useRouter } from "next/navigation";
import { useState } from "react";
import AuthCard from "@/components/AuthCard";
import { Notice } from "@/components/ui";
import { authErrorTR, bootstrapFounder, useAuth } from "@/lib/auth";
import { auth } from "@/lib/client";
import { FOUNDER_EMAIL } from "@/lib/firebase";
import PasswordInput from "@/components/PasswordInput";

/** Sadece bir kez: dernek başkanının (kurucu yönetici) hesabını oluşturur. */
export default function SetupPage() {
  const router = useRouter();
  const { account, loading } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const mail = email.trim().toLowerCase();
    if (!FOUNDER_EMAIL) return setError("Kurucu e-postası tanımlı değil (.env.local → NEXT_PUBLIC_FOUNDER_EMAIL).");
    if (mail !== FOUNDER_EMAIL) return setError("Bu sayfa sadece kurucu yönetici e-postası ile kullanılabilir. Editörler davet bağlantısıyla kayıt olur.");
    setBusy(true);
    try {
      let cred;
      try {
        cred = await createUserWithEmailAndPassword(auth, mail, password);
      } catch (err) {
        if ((err as { code?: string }).code !== "auth/email-already-in-use") throw err;
        cred = await signInWithEmailAndPassword(auth, mail, password);
      }
      await bootstrapFounder(cred.user, name.trim());
      router.replace("/panel");
    } catch (err) {
      setError(authErrorTR(err));
    } finally {
      setBusy(false);
    }
  }

  if (!loading && account) {
    return (
      <AuthCard title="Kurulum tamamlanmış">
        <button className="btn-primary w-full" onClick={() => router.replace("/panel")}>
          Panele git
        </button>
      </AuthCard>
    );
  }

  return (
    <AuthCard title="İlk kurulum" desc="Dernek başkanı / kurucu yönetici hesabını oluşturun. Diğer kişiler bu hesaptan davet edilir.">
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label">Ad Soyad</label>
          <input className="input" required value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <label className="label">E-posta</label>
          <input className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <label className="label">Şifre</label>
          <PasswordInput className="input" minLength={6} required value={password} onChange={(e) => setPassword(e.target.value)} />
          <p className="hint">En az 6 karakter.</p>
        </div>
        {error && <Notice kind="error">{error}</Notice>}
        <button className="btn-primary w-full" disabled={busy}>
          {busy ? "Oluşturuluyor..." : "Yönetici hesabını oluştur"}
        </button>
      </form>
    </AuthCard>
  );
}
