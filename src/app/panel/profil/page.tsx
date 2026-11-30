"use client";

import { doc, updateDoc } from "firebase/firestore";
import { ExternalLink } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import ImageField from "@/components/ImageField";
import { Notice, PageHeader, Spinner } from "@/components/ui";
import { authErrorTR, hasPassword, setAccountPassword, useAuth } from "@/lib/auth";
import { auth } from "@/lib/client";
import { db } from "@/lib/firebase";
import { SOCIAL_FIELDS, type Profile } from "@/lib/types";
import PasswordInput from "@/components/PasswordInput";

const EMPTY_PROFILE: Profile = { name: "", title: "", bio: "", photoURL: "", social: {} };

export default function ProfilePage() {
  const { user, profile, isAdmin, account } = useAuth();
  const [p, setP] = useState<Profile | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: "success" | "error"; text: string } | null>(null);
  const [welcome, setWelcome] = useState(false);

  useEffect(() => {
    if (profile && !p) setP({ ...EMPTY_PROFILE, ...profile, social: profile.social || {} });
  }, [profile, p]);
  useEffect(() => setWelcome(new URLSearchParams(window.location.search).has("hosgeldin")), []);

  if (!user || !p) return <Spinner />;

  const set = <K extends keyof Profile>(k: K, v: Profile[K]) => setP((x) => (x ? { ...x, [k]: v } : x));

  async function save(next = p!) {
    setBusy(true);
    setMsg(null);
    try {
      await updateDoc(doc(db, "profiles", user!.uid), {
        name: next.name.trim(),
        title: next.title.trim(),
        bio: next.bio.trim(),
        photoURL: next.photoURL,
        social: next.social,
      });
      setMsg({ kind: "success", text: "Profiliniz kaydedildi." });
    } catch (e) {
      setMsg({ kind: "error", text: authErrorTR(e) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Profilim"
        desc="Bu bilgiler makalelerinizin altında yazar bilgisi olarak görünür."
        action={
          <Link href={`/yazar/${user.uid}`} target="_blank" className="btn-outline">
            <ExternalLink className="h-4 w-4" /> Yazar sayfam
          </Link>
        }
      />

      {welcome && (
        <div className="mb-5">
          <Notice kind="success">Hesabınız oluşturuldu! Profil fotoğrafınızı ve kısa biyografinizi ekleyerek başlayın.</Notice>
        </div>
      )}

      <div className="card p-6">
        <div className="flex flex-col gap-6 sm:flex-row">
          <div className="flex flex-col items-center gap-2">
            <ImageField
              value={p.photoURL}
              uid={user.uid}
              shape="portrait"
              onChange={(url) => {
                const next = { ...p, photoURL: url };
                setP(next);
                save(next);
              }}
            />
            <span className="max-w-36 text-center text-xs text-slate-500">Dikey (portre) fotoğraf önerilir. Sitede yazar ve yönetim kartlarında görünür.</span>
          </div>
          <div className="flex-1 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label">Ad Soyad</label>
                <input className="input" value={p.name} onChange={(e) => set("name", e.target.value)} />
              </div>
              <div>
                <label className="label">Görev veya unvan</label>
                <input className="input" placeholder="Örn. Türk Dünyası Araştırmacısı" value={p.title} onChange={(e) => set("title", e.target.value)} />
              </div>
            </div>
            <div>
              <label className="label">Kısa biyografi</label>
              <textarea
                className="input min-h-[110px]"
                maxLength={600}
                placeholder="Örn. Kültür ve tarih editörü. Orta Asya Türk toplulukları üzerine çalışıyor."
                value={p.bio}
                onChange={(e) => set("bio", e.target.value)}
              />
            </div>
            <div>
              <label className="label">E-posta</label>
              <input className="input bg-slate-50" disabled value={user.email || ""} />
              <p className="hint">
                Yetki: {isAdmin ? "Yönetici" : account?.trusted ? "Editör (doğrudan yayın)" : "Editör"} · E-posta sitede gösterilmez.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-100 pt-6">
          <h3 className="mb-4 font-semibold text-slate-900">Sosyal medya bağlantıları</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            {SOCIAL_FIELDS.map((s) => (
              <div key={s.key}>
                <label className="label">{s.label}</label>
                <input
                  className="input"
                  placeholder={s.placeholder}
                  value={p.social?.[s.key] || ""}
                  onChange={(e) => set("social", { ...p.social, [s.key]: e.target.value.trim() })}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-3">
          {msg && <span className={`text-sm ${msg.kind === "error" ? "text-red-600" : "text-emerald-600"}`}>{msg.text}</span>}
          <button className="btn-primary" disabled={busy} onClick={() => save()}>
            {busy ? "Kaydediliyor..." : "Kaydet"}
          </button>
        </div>
      </div>

      <VisibilityCard />

      <PasswordCard />
    </div>
  );
}

function VisibilityCard() {
  const { user, profile } = useAuth();
  const on = profile?.showOnSite !== false;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function toggle() {
    if (!user) return;
    setBusy(true);
    setError("");
    try {
      await updateDoc(doc(db, "profiles", user.uid), { showOnSite: !on });
    } catch (e) {
      setError(authErrorTR(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={`card mt-6 flex flex-col gap-4 p-6 sm:flex-row sm:items-center ${on ? "border-emerald-300 bg-emerald-50/40" : ""}`}>
      <div className="flex-1">
        <h3 className="font-semibold text-slate-900">Profilim sitede görünsün mü?</h3>
        <p className="mt-1 text-sm text-slate-500">
          {on ? "Açık: " : "Kapalı: "}
          <Link href="/dernegimiz#ekibimiz" target="_blank" className="text-brand underline">
            Derneğimiz → Yazarlarımız ve Yönetimimiz
          </Link>{" "}
          bölümünde fotoğrafınız, adınız ve ünvanınız {on ? "görünüyor." : "görünmüyor."} Makalelerinizdeki yazar bilgisi her durumda görünür.
        </p>
        {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        disabled={busy || !profile}
        onClick={toggle}
        className={`relative h-8 w-14 shrink-0 rounded-full transition ${on ? "bg-emerald-500" : "bg-slate-300"} ${busy ? "opacity-60" : ""}`}
      >
        <span className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all ${on ? "left-7" : "left-1"}`} />
      </button>
    </div>
  );
}

function PasswordCard() {
  const { user } = useAuth();
  const [has, setHas] = useState(hasPassword(user));
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [next2, setNext2] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: "success" | "error"; text: string } | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    if (next.length < 6) return setMsg({ kind: "error", text: "Şifre en az 6 karakter olmalı." });
    if (next !== next2) return setMsg({ kind: "error", text: "Şifreler aynı değil." });
    const u = auth.currentUser;
    if (!u?.email) return;
    setBusy(true);
    try {
      await setAccountPassword(u, next, has ? current : undefined);
      setCurrent("");
      setNext("");
      setNext2("");
      setMsg({ kind: "success", text: has ? "Şifreniz değiştirildi." : "Şifreniz belirlendi. Artık e-posta ve şifreyle de giriş yapabilirsiniz." });
      setHas(true);
    } catch (err) {
      setMsg({ kind: "error", text: authErrorTR(err) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="card mt-6 p-6">
      <h3 className="font-semibold text-slate-900">{has ? "Şifre değiştir" : "Şifre belirle"}</h3>
      <p className="hint mb-4">
        {has
          ? "Google ile girişiniz de çalışmaya devam eder."
          : "Google hesabınızla giriş yapıyorsunuz. İsterseniz bir şifre belirleyerek e-posta + şifre ile de giriş yapabilirsiniz (isteğe bağlı)."}
      </p>
      <div className={`grid gap-4 ${has ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
        {has && (
          <div>
            <label className="label">Mevcut şifre</label>
            <PasswordInput className="input" required value={current} onChange={(e) => setCurrent(e.target.value)} autoComplete="current-password" />
          </div>
        )}
        <div>
          <label className="label">{has ? "Yeni şifre" : "Şifre"}</label>
          <PasswordInput className="input" minLength={6} required value={next} onChange={(e) => setNext(e.target.value)} autoComplete="new-password" />
        </div>
        <div>
          <label className="label">{has ? "Yeni şifre (tekrar)" : "Şifre (tekrar)"}</label>
          <PasswordInput className="input" minLength={6} required value={next2} onChange={(e) => setNext2(e.target.value)} autoComplete="new-password" />
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-end gap-3">
        {msg && <span className={`text-sm ${msg.kind === "error" ? "text-red-600" : "text-emerald-600"}`}>{msg.text}</span>}
        <button className="btn-outline" disabled={busy}>
          {busy ? "Kaydediliyor..." : has ? "Şifreyi değiştir" : "Şifreyi belirle"}
        </button>
      </div>
    </form>
  );
}
