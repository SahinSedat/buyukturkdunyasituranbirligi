"use client";

import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { doc, getDoc, serverTimestamp, writeBatch } from "firebase/firestore";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import AuthCard from "@/components/AuthCard";
import { Notice, Spinner } from "@/components/ui";
import { authErrorTR } from "@/lib/auth";
import { auth } from "@/lib/client";
import { db } from "@/lib/firebase";
import type { Invite } from "@/lib/types";
import PasswordInput from "@/components/PasswordInput";

export default function InvitePage() {
  const { token } = useParams<{ token: string }>();
  const router = useRouter();
  const [invite, setInvite] = useState<Invite | null>(null);
  const [state, setState] = useState<"loading" | "ok" | "invalid" | "used">("loading");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getDoc(doc(db, "invites", token))
      .then((s) => {
        if (!s.exists()) return setState("invalid");
        const inv = { ...(s.data() as Invite), id: s.id };
        setInvite(inv);
        setName(inv.name || "");
        setState(inv.used ? "used" : "ok");
      })
      .catch(() => setState("invalid"));
  }, [token]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!invite) return;
    setError("");
    if (password !== password2) return setError("Şifreler aynı değil.");
    setBusy(true);
    try {
      let cred;
      try {
        cred = await createUserWithEmailAndPassword(auth, invite.email, password);
      } catch (err) {
        if ((err as { code?: string }).code !== "auth/email-already-in-use") throw err;
        cred = await signInWithEmailAndPassword(auth, invite.email, password);
      }
      const uid = cred.user.uid;
      const b = writeBatch(db);
      b.set(doc(db, "users", uid), {
        role: invite.role,
        active: true,
        trusted: false,
        email: invite.email,
        inviteToken: invite.id,
        createdAt: serverTimestamp(),
      });
      b.set(doc(db, "profiles", uid), {
        name: name.trim(),
        title: invite.title || "",
        bio: "",
        photoURL: "",
        social: {},
      });
      b.update(doc(db, "invites", invite.id), { used: true, usedBy: uid });
      await b.commit();
      router.replace("/panel/profil?hosgeldin=1");
    } catch (err) {
      setError(authErrorTR(err));
      if (auth.currentUser) await signOut(auth).catch(() => {});
    } finally {
      setBusy(false);
    }
  }

  if (state === "loading") return <Spinner />;
  if (state === "invalid")
    return (
      <AuthCard title="Davet bulunamadı">
        <Notice kind="error">Bu davet bağlantısı geçersiz veya iptal edilmiş. Lütfen dernek yönetimiyle iletişime geçin.</Notice>
      </AuthCard>
    );
  if (state === "used")
    return (
      <AuthCard title="Davet kullanılmış">
        <Notice>Bu davetle zaten hesap oluşturulmuş. Giriş sayfasından giriş yapabilirsiniz.</Notice>
        <button className="btn-primary mt-4 w-full" onClick={() => router.push("/giris")}>
          Giriş yap
        </button>
      </AuthCard>
    );

  return (
    <AuthCard
      title="Ekibe hoş geldiniz"
      desc={`${invite?.role === "admin" ? "Yönetici" : "Editör"} olarak davet edildiniz. Hesabınızı oluşturun.`}
    >
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label">E-posta</label>
          <input className="input bg-slate-50" value={invite?.email || ""} disabled />
        </div>
        <div>
          <label className="label">Ad Soyad</label>
          <input className="input" required value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <label className="label">Şifre</label>
          <PasswordInput className="input" minLength={6} required value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        <div>
          <label className="label">Şifre (tekrar)</label>
          <PasswordInput className="input" minLength={6} required value={password2} onChange={(e) => setPassword2(e.target.value)} />
        </div>
        {error && <Notice kind="error">{error}</Notice>}
        <button className="btn-primary w-full" disabled={busy}>
          {busy ? "Hesap oluşturuluyor..." : "Hesabımı oluştur"}
        </button>
      </form>
    </AuthCard>
  );
}
