"use client";

import { doc, setDoc } from "firebase/firestore";
import { useEffect, useState } from "react";
import PaymentsToggle from "@/components/PaymentsToggle";
import AdminOnly from "@/components/AdminOnly";
import ImageField from "@/components/ImageField";
import { Notice, PageHeader } from "@/components/ui";
import { authErrorTR, useAuth } from "@/lib/auth";
import { db } from "@/lib/firebase";
import { Loader2, Trash2, Upload } from "lucide-react";
import { useRef } from "react";
import { SOCIAL_FIELDS, type BankAccount, type HeroSlide, type SiteSettings } from "@/lib/types";
import { uploadSiteFile } from "@/lib/upload";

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
      await setDoc(doc(db, "settings", "site"), { ...s, categories, paymentsEnabled: settings.paymentsEnabled, musicEnabled: settings.musicEnabled, music: settings.music, board: settings.board });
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
        <div>
          <h3 className="font-semibold text-slate-900">Üyelik ve ödeme</h3>
          <p className="hint">Üyelik formu, aidat ve bağış sayfalarında görünür.</p>
        </div>
        <PaymentsToggle />
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="label">Resmi dernek adı (formlarda ve yasal metinlerde)</label>
            <input className="input" value={s.officialName} onChange={(e) => set("officialName", e.target.value)} />
          </div>
          <div>
            <label className="label">Dernek başkanı</label>
            <input className="input" value={s.presidentName} onChange={(e) => set("presidentName", e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Giriş aidatı</label>
              <input className="input" placeholder="Örn. 100 ₺" value={s.entryFee} onChange={(e) => set("entryFee", e.target.value)} />
            </div>
            <div>
              <label className="label">Yıllık aidat</label>
              <input className="input" placeholder="Örn. 600 ₺" value={s.annualFee} onChange={(e) => set("annualFee", e.target.value)} />
            </div>
          </div>
          <div>
            <label className="label">Aidat açıklaması</label>
            <textarea className="input min-h-[90px]" value={s.duesText} onChange={(e) => set("duesText", e.target.value)} />
          </div>
          <div>
            <label className="label">Bağış açıklaması</label>
            <textarea className="input min-h-[90px]" value={s.donationText} onChange={(e) => set("donationText", e.target.value)} />
          </div>
        </div>

        <div className="border-t border-slate-100 pt-4">
          <label className="label">Banka hesapları (IBAN)</label>
          <div className="space-y-3">
            {(s.bankAccounts || []).map((a, k) => {
              const upd = (patch: Partial<BankAccount>) => set("bankAccounts", s.bankAccounts.map((x, j) => (j === k ? { ...x, ...patch } : x)));
              return (
                <div key={k} className="grid gap-2 rounded-xl border border-slate-200 p-3 sm:grid-cols-[1fr_1fr_auto]">
                  <input className="input" placeholder="Banka adı" value={a.bank} onChange={(e) => upd({ bank: e.target.value })} />
                  <input className="input" placeholder="Hesap sahibi" value={a.holder} onChange={(e) => upd({ holder: e.target.value })} />
                  <select className="input" value={a.purpose} onChange={(e) => upd({ purpose: e.target.value as BankAccount["purpose"] })}>
                    <option value="genel">Aidat + Bağış</option>
                    <option value="aidat">Sadece aidat</option>
                    <option value="bagis">Sadece bağış</option>
                  </select>
                  <input className="input font-mono sm:col-span-2" placeholder="TR00 0000 0000 0000 0000 0000 00" value={a.iban} onChange={(e) => upd({ iban: e.target.value.toUpperCase() })} />
                  <button className="btn-danger" onClick={() => set("bankAccounts", s.bankAccounts.filter((_, j) => j !== k))}>
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              );
            })}
            <button className="btn-outline" onClick={() => set("bankAccounts", [...(s.bankAccounts || []), { bank: "", holder: s.officialName, iban: "", purpose: "genel" }])}>
              + Hesap ekle
            </button>
          </div>
        </div>

        <div className="grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
          <div className="text-sm text-slate-600">
            <div className="label">Dernek tüzüğü</div>
            Tüzük metni <a href="/panel/sayfalar" className="text-brand underline">Sayfalar → Dernek Tüzüğü</a> bölümünden düzenlenir.
          </div>
          <SiteFileField
            label="Resmi üyelik formu (isteğe bağlı PDF)"
            hint="Boşsa site, bilgileri dolu yazdırılabilir formu kendisi oluşturur."
            value={s.membershipFormURL}
            onChange={(v) => set("membershipFormURL", v)}
          />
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

function SiteFileField({ label, hint, value, onChange }: { label: string; hint?: string; value: string; onChange: (v: string) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <div>
      <label className="label">{label}</label>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className="btn-outline" disabled={busy} onClick={() => input.current?.click()}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />} {value ? "Değiştir" : "Yükle"}
        </button>
        {value && (
          <>
            <a href={value} target="_blank" className="text-sm text-brand underline">
              Görüntüle
            </a>
            <button type="button" className="text-sm text-red-600" onClick={() => onChange("")}>
              Kaldır
            </button>
          </>
        )}
      </div>
      {hint && <p className="hint">{hint}</p>}
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
      <input
        ref={input}
        type="file"
        accept="application/pdf,image/*"
        hidden
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          setBusy(true);
          setError("");
          try {
            onChange(await uploadSiteFile(f));
          } catch (err) {
            setError(err instanceof Error ? err.message : "Yüklenemedi");
          } finally {
            setBusy(false);
            e.target.value = "";
          }
        }}
      />
      <p className="hint">Yükledikten sonra sayfanın altındaki “Ayarları kaydet” butonuna basın.</p>
    </div>
  );
}
