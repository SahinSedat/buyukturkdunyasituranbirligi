"use client";

import { doc, serverTimestamp, updateDoc } from "firebase/firestore";
import { Download, Loader2, Printer } from "lucide-react";
import { useState } from "react";
import { authErrorTR, useAuth } from "@/lib/auth";
import { db } from "@/lib/firebase";
import { BLOOD_GROUPS, EDUCATION, validTC } from "@/lib/membership";
import { EMPTY_MEMBER_FORM, type Member, type MemberForm } from "@/lib/types";
import { uploadPrivate } from "@/lib/upload";
import { Consent, FilePick, LegalLink } from "./PublicUI";

function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <div>
      <label className="mb-1 block text-sm text-slate-300">{label}</label>
      {children}
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
  );
}

/** Dernek üyelik başvurusu: bilgiler → formu indir/imzala → yükle → onaylar → gönder */
export default function MembershipApplication({ member, onDone }: { member: Member; onDone?: () => void }) {
  const { settings } = useAuth();
  const [name, setName] = useState(member.name || "");
  const [phone, setPhone] = useState(member.phone || "");
  const [f, setF] = useState<MemberForm>({ ...EMPTY_MEMBER_FORM, ...(member.form || {}) });
  const [photo, setPhoto] = useState<File | null>(null);
  const [signed, setSigned] = useState<File | null>(null);
  const [c1, setC1] = useState(false);
  const [c2, setC2] = useState(false);
  const [c3, setC3] = useState(false);
  const [busy, setBusy] = useState<"" | "save" | "submit">("");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const set = (k: keyof MemberForm) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setF({ ...f, [k]: k === "tc" ? e.target.value.replace(/\D/g, "").slice(0, 11) : e.target.value });

  function check(): string {
    if (!name.trim()) return "Ad soyad gerekli.";
    if (!validTC(f.tc)) return "Geçerli bir T.C. kimlik numarası girin.";
    if (!phone.trim()) return "Telefon numarası gerekli.";
    if (!f.parents.trim() || !f.birthPlaceDate.trim() || !f.homeAddress.trim()) return "Baba-ana adı, doğum yeri/tarihi ve ev adresi gerekli.";
    return "";
  }

  async function saveDraft(): Promise<boolean> {
    setError("");
    const err = check();
    if (err) {
      setError(err);
      return false;
    }
    setBusy("save");
    try {
      await updateDoc(doc(db, "members", member.id), { name: name.trim(), phone: phone.trim(), form: f });
      setSaved(true);
      return true;
    } catch (e) {
      setError(authErrorTR(e));
      return false;
    } finally {
      setBusy("");
    }
  }

  async function downloadForm() {
    const w = window.open("about:blank", "_blank");
    if (await saveDraft()) {
      if (w) w.location.href = "/uyelik/form";
    } else w?.close();
  }

  async function submit() {
    setError("");
    const err = check();
    if (err) return setError(err);
    if (!signed && !member.signedFormPath) return setError("İmzalı üyelik formunu yükleyin.");
    if (!c1 || !c2 || !c3) return setError("Lütfen tüm onay kutularını işaretleyin.");
    setBusy("submit");
    try {
      const folder = `members/${member.id}`;
      const signedFormPath = signed ? (await uploadPrivate(signed, folder)).path : member.signedFormPath;
      const photoPath = photo ? (await uploadPrivate(photo, folder)).path : member.photoPath || "";
      await updateDoc(doc(db, "members", member.id), {
        name: name.trim(),
        phone: phone.trim(),
        form: f,
        signedFormPath,
        photoPath,
        status: "pending",
        appliedAt: serverTimestamp(),
        consentAt: serverTimestamp(),
      });
      onDone?.();
    } catch (e) {
      setError(authErrorTR(e));
    } finally {
      setBusy("");
    }
  }

  return (
    <div className="space-y-6">
      {/* 1. Kimlik bilgileri */}
      <section className="panel-dark p-5 sm:p-6">
        <h3 className="font-display text-lg font-bold text-white">1. Kimlik Bilgileri</h3>
        <p className="mt-1 text-sm text-slate-400">Bilgileriniz kâğıt üyelik formuna otomatik yazdırılır.</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field label="Adı ve Soyadı *">
            <input className="input-dark" value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <Field label="T.C. Kimlik No *">
            <input className="input-dark font-mono" inputMode="numeric" value={f.tc} onChange={set("tc")} />
          </Field>
          <Field label="Baba - Ana Adı *">
            <input className="input-dark" placeholder="Örn. Ali - Ayşe" value={f.parents} onChange={set("parents")} />
          </Field>
          <Field label="Doğum Yeri ve Tarihi *">
            <input className="input-dark" placeholder="Örn. Konya, 01.01.1990" value={f.birthPlaceDate} onChange={set("birthPlaceDate")} />
          </Field>
          <Field label="Mesleği">
            <input className="input-dark" value={f.job} onChange={set("job")} />
          </Field>
          <Field label="Tahsili">
            <select className="input-dark" value={f.education} onChange={set("education")}>
              {EDUCATION.map((x) => (
                <option key={x} value={x} className="bg-navy-900">
                  {x || "Seçin"}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Telefonu *">
            <input className="input-dark" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </Field>
          <Field label="Kan Grubu" hint="İsteğe bağlı (özel nitelikli veri).">
            <select className="input-dark" value={f.blood} onChange={set("blood")}>
              {BLOOD_GROUPS.map((x) => (
                <option key={x} value={x} className="bg-navy-900">
                  {x || "Belirtmek istemiyorum"}
                </option>
              ))}
            </select>
          </Field>
          <Field label="E-posta">
            <input className="input-dark opacity-70" value={member.email} disabled />
          </Field>
          <div className="hidden sm:block" />
          <Field label="Ev Adresi *">
            <textarea className="input-dark min-h-[80px]" value={f.homeAddress} onChange={set("homeAddress")} />
          </Field>
          <Field label="İş Adresi">
            <textarea className="input-dark min-h-[80px]" value={f.workAddress} onChange={set("workAddress")} />
          </Field>
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button type="button" className="btn-ghost-light" disabled={!!busy} onClick={saveDraft}>
            {busy === "save" && <Loader2 className="h-4 w-4 animate-spin" />} Taslak olarak kaydet
          </button>
          {saved && <span className="text-sm text-emerald-400">Kaydedildi</span>}
        </div>
      </section>

      {/* 2. Form ve belgeler */}
      <section className="panel-dark p-5 sm:p-6">
        <h3 className="font-display text-lg font-bold text-white">2. Üyelik Formu ve Belgeler</h3>
        <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm text-slate-300">
          <li>Bilgilerinizle doldurulmuş formu indirip yazdırın.</li>
          <li>Tarih atıp imzalayın.</li>
          <li>Telefonla fotoğrafını çekin veya tarayın ve aşağıya yükleyin.</li>
        </ol>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" className="btn-red" onClick={downloadForm} disabled={!!busy}>
            <Printer className="h-4 w-4" /> Doldurulmuş formu indir / yazdır
          </button>
          {settings.statuteURL && (
            <a href={settings.statuteURL} target="_blank" className="btn-ghost-light">
              <Download className="h-4 w-4" /> Dernek tüzüğü
            </a>
          )}
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field label="İmzalı üyelik formu *">
            <FilePick file={signed} onChange={setSigned} existing={member.signedFormPath} label="İmzalı formu yükleyin" />
          </Field>
          <Field label="Vesikalık fotoğraf">
            <FilePick file={photo} onChange={setPhoto} existing={member.photoPath} label="Fotoğraf yükleyin" hint="Formdaki fotoğraf alanı için (isteğe bağlı)" />
          </Field>
        </div>
      </section>

      {/* 3. Onaylar */}
      <section className="panel-dark space-y-3 p-5 sm:p-6">
        <h3 className="font-display text-lg font-bold text-white">3. Onaylar</h3>
        <Consent checked={c1} onChange={setC1}>
          5253 sayılı Dernekler Kanunu ve dernek tüzüğüne göre derneğe asil üye olmamda yasal olarak sakıncalı bir yanım olmadığını; giriş aidatı ve yıllık
          ödentiyi ödemeyi taahhüt ettiğimi beyan ederim. <LegalLink slug="uyelik-sozlesmesi">Üyelik Sözleşmesi</LegalLink>
        </Consent>
        <Consent checked={c2} onChange={setC2}>
          <LegalLink slug="kvkk">KVKK Aydınlatma Metni</LegalLink>&apos;ni okudum; üyelik işlemleri için kimlik ve iletişim bilgilerimin işlenmesini kabul ediyorum.
        </Consent>
        <Consent checked={c3} onChange={setC3}>
          Kan grubu bilgimin (verdiysem) dernek kayıtlarında tutulmasına <strong>açık rıza</strong> veriyorum.
        </Consent>
        {error && <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300">{error}</p>}
        <button type="button" className="btn-red w-full sm:w-auto" disabled={!!busy} onClick={submit}>
          {busy === "submit" && <Loader2 className="h-4 w-4 animate-spin" />}
          {member.status === "pending" ? "Başvurumu güncelle" : "Başvuruyu gönder"}
        </button>
      </section>
    </div>
  );
}
