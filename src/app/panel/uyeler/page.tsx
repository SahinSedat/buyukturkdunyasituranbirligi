"use client";

import clsx from "clsx";
import { addDoc, collection, deleteDoc, doc, getDocs, onSnapshot, query, serverTimestamp, updateDoc, where } from "firebase/firestore";
import { Download, ExternalLink, FileText, Plus, Search, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import AdminOnly from "@/components/AdminOnly";
import { Badge, Empty, Notice, PageHeader, Spinner } from "@/components/ui";
import { authErrorTR } from "@/lib/auth";
import { db } from "@/lib/firebase";
import { fmtDate, toDate } from "@/lib/format";
import { BLOOD_GROUPS, EDUCATION, nextMemberNo, syncVerify, validTC, verifyKey } from "@/lib/membership";
import { ASSOC_STATUS_LABEL, EMPTY_MEMBER_FORM, type AssocStatus, type Member, type MemberForm } from "@/lib/types";
import { fileUrl } from "@/lib/upload";

const STATUS_CLS: Record<AssocStatus, string> = {
  none: "bg-slate-100 text-slate-600",
  pending: "bg-amber-50 text-amber-700",
  approved: "bg-emerald-50 text-emerald-700",
  rejected: "bg-red-50 text-red-600",
  passive: "bg-slate-200 text-slate-600",
};

const TABS: { key: "pending" | "approved" | "other" | "site"; label: string }[] = [
  { key: "pending", label: "Başvurular" },
  { key: "approved", label: "Üyeler" },
  { key: "other", label: "Pasif / Reddedilen" },
  { key: "site", label: "Site hesapları" },
];

export default function MembersPage() {
  return (
    <AdminOnly>
      <Members />
    </AdminOnly>
  );
}

function Members() {
  const [members, setMembers] = useState<Member[] | null>(null);
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("pending");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<Member | null>(null);
  const [adding, setAdding] = useState(false);

  useEffect(
    () =>
      onSnapshot(collection(db, "members"), (s) => {
        const list = s.docs.map((d) => ({ ...(d.data() as Member), id: d.id }));
        list.sort((a, b) => (toDate(b.appliedAt ?? b.createdAt)?.getTime() ?? 0) - (toDate(a.appliedAt ?? a.createdAt)?.getTime() ?? 0));
        setMembers(list);
      }),
    [],
  );

  // Sorgulama anahtarı TC'ye geçti: eski kayıtları bir kez yeni anahtara taşı
  const migrated = useRef(false);
  useEffect(() => {
    if (!members || migrated.current) return;
    migrated.current = true;
    (async () => {
      for (const m of members) {
        if (!m.memberNo || !m.form?.tc) continue;
        if (m.verifyId === (await verifyKey(m.form.tc))) continue;
        const verifyId = await syncVerify(m).catch(() => null);
        if (verifyId) await updateDoc(doc(db, "members", m.id), { verifyId }).catch(() => {});
      }
    })();
  }, [members]);

  const filtered = useMemo(() => {
    const t = q.trim().toLocaleLowerCase("tr-TR");
    return (members || []).filter((m) => {
      const inTab =
        tab === "pending" ? m.status === "pending" : tab === "approved" ? m.status === "approved" : tab === "other" ? m.status === "passive" || m.status === "rejected" : m.status === "none";
      const hay = `${m.name} ${m.email} ${m.phone} ${m.memberNo ?? ""} ${m.form?.tc ?? ""}`.toLocaleLowerCase("tr-TR");
      return inTab && (!t || hay.includes(t));
    });
  }, [members, tab, q]);

  if (!members) return <Spinner />;
  const count = (k: (typeof TABS)[number]["key"]) =>
    members.filter((m) => (k === "pending" ? m.status === "pending" : k === "approved" ? m.status === "approved" : k === "other" ? ["passive", "rejected"].includes(m.status) : m.status === "none")).length;

  function exportCsv() {
    const rows = [
      ["Üye No", "Ad Soyad", "T.C.", "Baba-Ana", "Doğum Yeri/Tarihi", "Meslek", "Tahsil", "Telefon", "Kan Grubu", "E-posta", "Ev Adresi", "İş Adresi", "Durum", "Karar Tarihi", "Karar No"],
      ...members!
        .filter((m) => m.status === "approved" || m.status === "passive")
        .sort((a, b) => (a.memberNo || 0) - (b.memberNo || 0))
        .map((m) => {
          const f = { ...EMPTY_MEMBER_FORM, ...(m.form || {}) };
          return [m.memberNo ?? "", m.name, f.tc, f.parents, f.birthPlaceDate, f.job, f.education, m.phone, f.blood, m.email, f.homeAddress, f.workAddress, ASSOC_STATUS_LABEL[m.status], m.decisionDate || "", m.decisionNo || ""];
        }),
    ];
    const csv = "﻿" + rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""').replace(/\n/g, " ")}"`).join(";")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    a.download = `uyeler-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  }

  return (
    <div>
      <PageHeader
        title="Dernek Üyeleri"
        desc="Üyelik başvurularını inceleyin, üyelik verin ve üye kayıtlarını yönetin."
        action={
          <div className="flex flex-wrap gap-2">
            <button className="btn-outline" onClick={exportCsv}>
              <Download className="h-4 w-4" /> Excel (CSV)
            </button>
            <button className="btn-primary" onClick={() => setAdding(true)}>
              <Plus className="h-4 w-4" /> Üye ekle
            </button>
          </div>
        }
      />

      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="-mx-1 flex gap-1 overflow-x-auto rounded-xl bg-slate-100 p-1">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={clsx("whitespace-nowrap rounded-lg px-3 py-1.5 text-sm", tab === t.key ? "bg-white font-medium shadow-sm" : "text-slate-600")}
            >
              {t.label} <span className="text-slate-400">{count(t.key)}</span>
            </button>
          ))}
        </div>
        <div className="relative md:w-72">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input className="input pl-9" placeholder="İsim, e-posta, üye no, T.C." value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>

      {filtered.length === 0 ? (
        <Empty>Bu bölümde kayıt yok.</Empty>
      ) : (
        <div className="card divide-y divide-slate-100">
          {filtered.map((m) => (
            <button key={m.id} onClick={() => setOpen(m)} className="flex w-full items-center gap-3 px-4 py-3.5 text-left hover:bg-slate-50 sm:px-5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-soft font-mono text-sm font-semibold text-brand">
                {m.memberNo ?? "—"}
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate font-medium text-slate-900">{m.name || "(isimsiz)"}</div>
                <div className="truncate text-xs text-slate-500">
                  {m.email || "e-posta yok"} {m.phone && `· ${m.phone}`}
                </div>
              </div>
              <div className="hidden flex-col items-end gap-1 sm:flex">
                <Badge className={STATUS_CLS[m.status]}>{ASSOC_STATUS_LABEL[m.status]}</Badge>
                <span className="text-[11px] text-slate-400">{fmtDate(m.appliedAt ?? m.createdAt)}</span>
              </div>
              <Badge className={clsx(STATUS_CLS[m.status], "sm:hidden")}>{m.status === "approved" ? "Üye" : ASSOC_STATUS_LABEL[m.status].split(" ")[0]}</Badge>
            </button>
          ))}
        </div>
      )}

      {open && <MemberDialog member={members.find((x) => x.id === open.id) || open} all={members} onClose={() => setOpen(null)} />}
      {adding && <AddMemberDialog all={members} onClose={() => setAdding(false)} />}
    </div>
  );
}

function Dialog({ title, onClose, children, wide }: { title: string; onClose: () => void; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 sm:items-center sm:p-4" onClick={onClose}>
      <div
        className={clsx("max-h-[94vh] w-full overflow-y-auto rounded-t-2xl bg-white p-5 shadow-xl sm:rounded-2xl sm:p-6", wide ? "max-w-3xl" : "max-w-lg")}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">{title}</h2>
          <button className="rounded-lg p-1 text-slate-500 hover:bg-slate-100" onClick={onClose}>
            <X className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function FileLink({ path, label }: { path?: string; label: string }) {
  const [busy, setBusy] = useState(false);
  if (!path) return <span className="text-sm text-slate-400">{label}: yok</span>;
  return (
    <button
      className="btn-outline"
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        const w = window.open("about:blank", "_blank");
        try {
          const url = await fileUrl(path);
          if (w) w.location.href = url;
        } catch {
          w?.close();
          alert("Dosya açılamadı.");
        } finally {
          setBusy(false);
        }
      }}
    >
      <FileText className="h-4 w-4" /> {label} <ExternalLink className="h-3.5 w-3.5" />
    </button>
  );
}

function MemberFields({ name, setName, phone, setPhone, email, setEmail, f, setF }: {
  name: string; setName: (v: string) => void; phone: string; setPhone: (v: string) => void;
  email?: string; setEmail?: (v: string) => void; f: MemberForm; setF: (v: MemberForm) => void;
}) {
  const set = (k: keyof MemberForm) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div><label className="label">Ad Soyad</label><input className="input" value={name} onChange={(e) => setName(e.target.value)} /></div>
      <div><label className="label">T.C. Kimlik No</label><input className="input font-mono" value={f.tc} onChange={(e) => setF({ ...f, tc: e.target.value.replace(/\D/g, "").slice(0, 11) })} /></div>
      {setEmail && <div><label className="label">E-posta</label><input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></div>}
      <div><label className="label">Telefon</label><input className="input" value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
      <div><label className="label">Baba - Ana Adı</label><input className="input" value={f.parents} onChange={set("parents")} /></div>
      <div><label className="label">Doğum Yeri ve Tarihi</label><input className="input" value={f.birthPlaceDate} onChange={set("birthPlaceDate")} /></div>
      <div><label className="label">Meslek</label><input className="input" value={f.job} onChange={set("job")} /></div>
      <div>
        <label className="label">Tahsil</label>
        <select className="input" value={f.education} onChange={set("education")}>{EDUCATION.map((x) => <option key={x} value={x}>{x || "—"}</option>)}</select>
      </div>
      <div>
        <label className="label">Kan Grubu</label>
        <select className="input" value={f.blood} onChange={set("blood")}>{BLOOD_GROUPS.map((x) => <option key={x} value={x}>{x || "—"}</option>)}</select>
      </div>
      <div className="sm:col-span-2"><label className="label">Ev Adresi</label><textarea className="input min-h-[60px]" value={f.homeAddress} onChange={set("homeAddress")} /></div>
      <div className="sm:col-span-2"><label className="label">İş Adresi</label><textarea className="input min-h-[60px]" value={f.workAddress} onChange={set("workAddress")} /></div>
    </div>
  );
}

function MemberDialog({ member: m, all, onClose }: { member: Member; all: Member[]; onClose: () => void }) {
  const [edit, setEdit] = useState(false);
  const [name, setName] = useState(m.name);
  const [phone, setPhone] = useState(m.phone);
  const [f, setF] = useState<MemberForm>({ ...EMPTY_MEMBER_FORM, ...(m.form || {}) });
  const [memberNo, setMemberNo] = useState(String(m.memberNo ?? nextMemberNo(all)));
  const [decisionNo, setDecisionNo] = useState(m.decisionNo || "");
  const [decisionDate, setDecisionDate] = useState(m.decisionDate || new Date().toLocaleDateString("tr-TR"));
  const [note, setNote] = useState(m.adminNote || "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function apply(patch: Partial<Member>) {
    setBusy(true);
    setError("");
    try {
      const next = { ...m, name, phone, form: f, ...patch } as Member;
      const verifyId = await syncVerify(next);
      await updateDoc(doc(db, "members", m.id), { ...patch, name, phone, form: f, verifyId });
      return true;
    } catch (e) {
      setError(authErrorTR(e));
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function approve() {
    const no = Number(memberNo);
    if (!no) return setError("Üye numarası girin.");
    if (all.some((x) => x.id !== m.id && x.memberNo === no)) return setError(`${no} numarası başka bir üyede kayıtlı.`);
    if (f.tc && !validTC(f.tc)) return setError("T.C. kimlik numarası geçersiz.");
    if (await apply({ status: "approved", memberNo: no, decisionNo, decisionDate, adminNote: "", approvedAt: serverTimestamp() as unknown as Member["approvedAt"] })) onClose();
  }

  const Row = ({ k, v }: { k: string; v?: string | number | null }) => (
    <div className="grid grid-cols-[130px_1fr] gap-2 py-1.5 text-sm">
      <dt className="text-slate-500">{k}</dt>
      <dd className="whitespace-pre-line break-words text-slate-900">{v || "—"}</dd>
    </div>
  );

  return (
    <Dialog title={m.name || "Üye"} onClose={onClose} wide>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Badge className={STATUS_CLS[m.status]}>{ASSOC_STATUS_LABEL[m.status]}</Badge>
        {m.memberNo && <Badge className="bg-brand-soft text-brand">Üye No {m.memberNo}</Badge>}
        <Badge>{m.source === "admin" ? "Panelden eklendi" : "Online başvuru"}</Badge>
        {!m.uid && <Badge className="bg-slate-100 text-slate-500">Site hesabı yok</Badge>}
      </div>

      {edit ? (
        <MemberFields name={name} setName={setName} phone={phone} setPhone={setPhone} f={f} setF={setF} />
      ) : (
        <dl className="divide-y divide-slate-100">
          <Row k="E-posta" v={m.email} />
          <Row k="Telefon" v={m.phone} />
          <Row k="T.C. Kimlik No" v={f.tc} />
          <Row k="Baba - Ana Adı" v={f.parents} />
          <Row k="Doğum Yeri/Tarihi" v={f.birthPlaceDate} />
          <Row k="Meslek" v={f.job} />
          <Row k="Tahsil" v={f.education} />
          <Row k="Kan Grubu" v={f.blood} />
          <Row k="Ev Adresi" v={f.homeAddress} />
          <Row k="İş Adresi" v={f.workAddress} />
          <Row k="Başvuru tarihi" v={fmtDate(m.appliedAt)} />
          {m.decisionDate && <Row k="Karar" v={`${m.decisionDate}${m.decisionNo ? ` · Sayı ${m.decisionNo}` : ""}`} />}
        </dl>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        <FileLink path={m.signedFormPath} label="İmzalı form" />
        <FileLink path={m.photoPath} label="Vesikalık" />
        <button className="btn-ghost" onClick={() => setEdit((v) => !v)}>
          {edit ? "Düzenlemeyi kapat" : "Bilgileri düzenle"}
        </button>
        {f.tc && !validTC(f.tc) && <span className="self-center text-xs text-red-600">T.C. no geçersiz görünüyor</span>}
      </div>

      <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <h3 className="mb-3 font-semibold">Yönetim Kurulu kararı</h3>
        <div className="grid gap-3 sm:grid-cols-3">
          <div><label className="label">Üyelik sıra no</label><input className="input font-mono" inputMode="numeric" value={memberNo} onChange={(e) => setMemberNo(e.target.value.replace(/\D/g, ""))} /></div>
          <div><label className="label">Karar tarihi</label><input className="input" value={decisionDate} onChange={(e) => setDecisionDate(e.target.value)} /></div>
          <div><label className="label">Karar sayısı</label><input className="input" placeholder={`${new Date().getFullYear()}/..`} value={decisionNo} onChange={(e) => setDecisionNo(e.target.value)} /></div>
        </div>
        <div className="mt-3">
          <label className="label">Not (ret / pasif için üyeye gösterilir)</label>
          <input className="input" value={note} onChange={(e) => setNote(e.target.value)} />
        </div>
        {error && <div className="mt-3"><Notice kind="error">{error}</Notice></div>}
        <div className="mt-4 flex flex-wrap gap-2">
          {m.status !== "approved" && (
            <button className="btn-primary" disabled={busy} onClick={approve}>
              {m.status === "passive" ? "Tekrar aktif et" : "Onayla ve üye yap"}
            </button>
          )}
          {m.status === "approved" && (
            <>
              <button className="btn-primary" disabled={busy} onClick={approve}>Kaydet</button>
              <button className="btn-outline" disabled={busy} onClick={async () => (await apply({ status: "passive", adminNote: note })) && onClose()}>
                Pasife al
              </button>
            </>
          )}
          {m.status === "pending" && (
            <button className="btn-danger" disabled={busy} onClick={async () => (await apply({ status: "rejected", adminNote: note })) && onClose()}>
              Reddet
            </button>
          )}
          {edit && m.status !== "approved" && (
            <button className="btn-outline" disabled={busy} onClick={async () => (await apply({})) && setEdit(false)}>
              Bilgileri kaydet
            </button>
          )}
          <button
            className="btn-ghost ml-auto text-red-600 hover:bg-red-50"
            disabled={busy}
            onClick={async () => {
              if (!confirm("Bu kayıt kalıcı olarak silinsin mi? (Site hesabı silinmez)")) return;
              await syncVerify({ ...m, memberNo: null });
              await deleteDoc(doc(db, "members", m.id));
              onClose();
            }}
          >
            Kaydı sil
          </button>
        </div>
      </div>
    </Dialog>
  );
}

function AddMemberDialog({ all, onClose }: { all: Member[]; onClose: () => void }) {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [f, setF] = useState<MemberForm>({ ...EMPTY_MEMBER_FORM });
  const [memberNo, setMemberNo] = useState(String(nextMemberNo(all)));
  const [decisionDate, setDecisionDate] = useState(new Date().toLocaleDateString("tr-TR"));
  const [decisionNo, setDecisionNo] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const no = Number(memberNo);
    if (!name.trim()) return setError("Ad soyad gerekli.");
    if (!no) return setError("Üye numarası gerekli.");
    if (all.some((x) => x.memberNo === no)) return setError(`${no} numarası başka bir üyede kayıtlı.`);
    if (f.tc && !validTC(f.tc)) return setError("T.C. kimlik numarası geçersiz.");
    setBusy(true);
    try {
      const mail = email.trim().toLowerCase();
      const data = {
        name: name.trim(), phone: phone.trim(), form: f, status: "approved" as const, memberNo: no,
        decisionDate, decisionNo, adminNote: "", approvedAt: serverTimestamp(),
      };
      // Bu e-postayla siteye kayıtlı biri varsa onun hesabına üyelik verilir
      const existing = mail ? (await getDocs(query(collection(db, "members"), where("email", "==", mail)))).docs[0] : undefined;
      let id: string;
      if (existing) {
        id = existing.id;
        await updateDoc(existing.ref, data);
      } else {
        const r = await addDoc(collection(db, "members"), { ...data, uid: null, email: mail, source: "admin", createdAt: serverTimestamp(), appliedAt: null });
        id = r.id;
      }
      const verifyId = await syncVerify({ ...(data as unknown as Member), id, email: mail, uid: null, source: "admin" });
      await updateDoc(doc(db, "members", id), { verifyId });
      onClose();
    } catch (err) {
      setError(authErrorTR(err));
      setBusy(false);
    }
  }

  return (
    <Dialog title="Üye ekle / üyelik ver" onClose={onClose} wide>
      <p className="mb-4 text-sm text-slate-500">
        Kâğıtla başvurmuş veya doğrudan üye yapılacak kişiyi ekleyin. E-posta siteye kayıtlı bir hesaba aitse üyelik o hesaba verilir ve kişi aidat
        ekranını kullanabilir.
      </p>
      <form onSubmit={submit} className="space-y-4">
        <MemberFields name={name} setName={setName} phone={phone} setPhone={setPhone} email={email} setEmail={setEmail} f={f} setF={setF} />
        <div className="grid gap-3 rounded-xl bg-slate-50 p-4 sm:grid-cols-3">
          <div><label className="label">Üyelik sıra no</label><input className="input font-mono" value={memberNo} onChange={(e) => setMemberNo(e.target.value.replace(/\D/g, ""))} /></div>
          <div><label className="label">Karar tarihi</label><input className="input" value={decisionDate} onChange={(e) => setDecisionDate(e.target.value)} /></div>
          <div><label className="label">Karar sayısı</label><input className="input" value={decisionNo} onChange={(e) => setDecisionNo(e.target.value)} /></div>
        </div>
        {error && <Notice kind="error">{error}</Notice>}
        <div className="flex justify-end gap-2">
          <button type="button" className="btn-outline" onClick={onClose}>Vazgeç</button>
          <button className="btn-primary" disabled={busy}>{busy ? "Kaydediliyor..." : "Üye olarak kaydet"}</button>
        </div>
      </form>
    </Dialog>
  );
}
