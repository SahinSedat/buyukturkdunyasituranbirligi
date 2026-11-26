"use client";

import { doc, setDoc } from "firebase/firestore";
import { useEffect, useState } from "react";
import AdminOnly from "@/components/AdminOnly";
import ImageField from "@/components/ImageField";
import { Notice, PageHeader } from "@/components/ui";
import { authErrorTR, useAuth } from "@/lib/auth";
import { db } from "@/lib/firebase";
import { SOCIAL_FIELDS, type HeroSlide, type SiteSettings } from "@/lib/types";

export default function SettingsPage() {
  return (
    <AdminOnly>
      <Settings />
    </AdminOnly>
  );
}

function Settings() {
  const { user, settings } = useAuth();
  const [s, setS] = useState<SiteSettings>(settings);
  const [cats, setCats] = useState(settings.categories.join(", "));
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    setS(settings);
    setCats(settings.categories.join(", "));
  }, [settings]);

  const set = <K extends keyof SiteSettings>(k: K, v: SiteSettings[K]) => setS((x) => ({ ...x, [k]: v }));

  async function save() {
    setBusy(true);
    setMsg(null);
    try {
      const categories = cats.split(",").map((c) => c.trim()).filter(Boolean);
      await setDoc(doc(db, "settings", "site"), { ...s, categories });
      setMsg({ kind: "success", text: "Ayarlar kaydedildi." });
    } catch (e) {
      setMsg({ kind: "error", text: authErrorTR(e) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader title="Site Ayarları" desc="Derneğin sitede görünen temel bilgileri." />

      <div className="card space-y-5 p-6">
        <div className="flex flex-col gap-5 sm:flex-row">
          <div>
            <label className="label">Logo</label>
            <ImageField value={s.logoURL} onChange={(v) => set("logoURL", v)} uid={user!.uid} folder="site" shape="square" />
          </div>
          <div className="flex-1 space-y-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="label">Üst satır</label>
                <input className="input" placeholder="Büyük Türk Dünyası" value={s.namePrefix} onChange={(e) => set("namePrefix", e.target.value)} />
              </div>
              <div>
                <label className="label">Dernek adı</label>
                <input className="input" placeholder="Turan Kengeşi" value={s.name} onChange={(e) => set("name", e.target.value)} />
              </div>
              <div>
                <label className="label">Alt satır</label>
                <input className="input" placeholder="Derneği" value={s.nameSuffix} onChange={(e) => set("nameSuffix", e.target.value)} />
              </div>
            </div>
            <div>
              <label className="label">Slogan</label>
              <input className="input" placeholder="Kökümüz Bir, Geleceğimiz Bir." value={s.slogan} onChange={(e) => set("slogan", e.target.value)} />
            </div>
          </div>
        </div>
        <div>
          <label className="label">Hakkımızda</label>
          <textarea className="input min-h-[120px]" value={s.about} onChange={(e) => set("about", e.target.value)} />
          <p className="hint">Ana sayfada derneği tanıtan kısa metin.</p>
        </div>
        <div>
          <label className="label">Makale kategorileri</label>
          <input className="input" value={cats} onChange={(e) => setCats(e.target.value)} />
          <p className="hint">Virgülle ayırın. Örn: Türk Dünyası, Kültür, Tarih</p>
        </div>
      </div>

      <div className="card space-y-4 p-6">
        <div>
          <h3 className="font-semibold text-slate-900">Ana sayfa slaytları</h3>
          <p className="hint">
            İlk slayt her zaman dernek logosu ve adıdır. Buraya eklediğiniz fotoğraflar sonraki slaytlar olarak sırayla döner.
          </p>
        </div>
        {(s.heroSlides || []).map((sl, k) => {
          const upd = (patch: Partial<HeroSlide>) =>
            set("heroSlides", s.heroSlides.map((x, j) => (j === k ? { ...x, ...patch } : x)));
          return (
            <div key={k} className="grid gap-4 rounded-xl border border-slate-200 p-4 sm:grid-cols-[220px_1fr]">
              <ImageField value={sl.image} onChange={(v) => upd({ image: v })} uid={user!.uid} folder="site" />
              <div className="space-y-3">
                <input className="input" placeholder="Başlık" value={sl.title} onChange={(e) => upd({ title: e.target.value })} />
                <input className="input" placeholder="Kısa açıklama" value={sl.text} onChange={(e) => upd({ text: e.target.value })} />
                <input className="input" placeholder="Bağlantı (örn. /etkinlikler)" value={sl.link} onChange={(e) => upd({ link: e.target.value })} />
                <button className="btn-danger" onClick={() => set("heroSlides", s.heroSlides.filter((_, j) => j !== k))}>
                  Slaytı kaldır
                </button>
              </div>
            </div>
          );
        })}
        <button className="btn-outline" onClick={() => set("heroSlides", [...(s.heroSlides || []), { image: "", title: "", text: "", link: "" }])}>
          + Slayt ekle
        </button>
        <div className="border-t border-slate-100 pt-4">
          <label className="label">“Türk Dünyası Kültür Atlası” kart görseli</label>
          <div className="max-w-xs">
            <ImageField value={s.atlasImage} onChange={(v) => set("atlasImage", v)} uid={user!.uid} folder="site" />
          </div>
        </div>
      </div>

      <div className="card space-y-4 p-6">
        <h3 className="font-semibold text-slate-900">İletişim</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">E-posta</label>
            <input className="input" value={s.email} onChange={(e) => set("email", e.target.value)} />
          </div>
          <div>
            <label className="label">Telefon</label>
            <input className="input" value={s.phone} onChange={(e) => set("phone", e.target.value)} />
          </div>
        </div>
        <div>
          <label className="label">Adres</label>
          <textarea className="input min-h-[70px]" value={s.address} onChange={(e) => set("address", e.target.value)} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {SOCIAL_FIELDS.map((f) => (
            <div key={f.key}>
              <label className="label">{f.label}</label>
              <input
                className="input"
                placeholder={f.placeholder}
                value={s.social?.[f.key] || ""}
                onChange={(e) => set("social", { ...s.social, [f.key]: e.target.value.trim() })}
              />
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-end gap-3">
        {msg && <Notice kind={msg.kind}>{msg.text}</Notice>}
        <button className="btn-primary" disabled={busy} onClick={save}>
          {busy ? "Kaydediliyor..." : "Ayarları kaydet"}
        </button>
      </div>
    </div>
  );
}
