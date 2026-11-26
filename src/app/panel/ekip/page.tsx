"use client";

import {
  addDoc, collection, deleteDoc, doc, onSnapshot, query, serverTimestamp, updateDoc, where,
} from "firebase/firestore";
import { Check, Copy, Mail, MoreHorizontal, Pencil, Plus, ShieldCheck, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";
import AdminOnly from "@/components/AdminOnly";
import { useProfiles } from "@/components/hooks";
import { Avatar, Badge, Notice, PageHeader, Spinner } from "@/components/ui";
import { authErrorTR, useAuth } from "@/lib/auth";
import { db } from "@/lib/firebase";
import { fmtDate } from "@/lib/format";
import type { Account, Invite, Profile, Role } from "@/lib/types";

type Member = Account & { id: string };

export default function TeamPage() {
  return (
    <AdminOnly>
      <Team />
    </AdminOnly>
  );
}

function Team() {
  const { user, settings } = useAuth();
  const profiles = useProfiles();
  const [members, setMembers] = useState<Member[] | null>(null);
  const [invites, setInvites] = useState<Invite[]>([]);
  const [showInvite, setShowInvite] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [menu, setMenu] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(
    () =>
      onSnapshot(collection(db, "users"), (s) =>
        setMembers(s.docs.map((d) => ({ ...(d.data() as Account), id: d.id }))),
      ),
    [],
  );
  useEffect(
    () =>
      onSnapshot(query(collection(db, "invites"), where("used", "==", false)), (s) =>
        setInvites(s.docs.map((d) => ({ ...(d.data() as Invite), id: d.id }))),
      ),
    [],
  );

  async function patch(id: string, data: Partial<Account>) {
    setError("");
    setMenu(null);
    try {
      await updateDoc(doc(db, "users", id), data);
    } catch (e) {
      setError(authErrorTR(e));
    }
  }

  async function removeMember(m: Member) {
    setMenu(null);
    const name = profiles[m.id]?.name || m.email;
    if (!confirm(`${name} ekipten çıkarılsın mı? Panel erişimi kapanır; yazdığı makaleler sitede kalır.`)) return;
    try {
      await deleteDoc(doc(db, "users", m.id));
    } catch (e) {
      setError(authErrorTR(e));
    }
  }

  if (!members) return <Spinner />;

  const sorted = [...members].sort((a, b) =>
    a.role !== b.role ? (a.role === "admin" ? -1 : 1) : (profiles[a.id]?.name || "").localeCompare(profiles[b.id]?.name || "", "tr"),
  );
  const editorCount = members.filter((m) => m.role === "editor").length;

  return (
    <div>
      <PageHeader
        title="Üyeler ve Editörler"
        desc={`${members.length} kişi · ${editorCount} editör`}
        action={
          <button className="btn-primary" onClick={() => setShowInvite(true)}>
            <Plus className="h-4 w-4" /> Yeni Editör Ekle
          </button>
        }
      />

      {error && (
        <div className="mb-4">
          <Notice kind="error">{error}</Notice>
        </div>
      )}

      <div className="card divide-y divide-slate-100">
        {sorted.map((m) => {
          const p = profiles[m.id];
          const me = m.id === user?.uid;
          return (
            <div key={m.id} className="flex items-center gap-3 px-4 py-4 sm:px-5">
              <Avatar src={p?.photoURL} name={p?.name || m.email} size={44} className={m.active ? "" : "opacity-40"} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium text-slate-900">{p?.name || "(isimsiz)"}</span>
                  {me && <span className="text-xs text-slate-400">(siz)</span>}
                </div>
                <div className="truncate text-xs text-slate-500">
                  {p?.title || "—"} · {m.email}
                </div>
              </div>
              <div className="hidden flex-wrap items-center justify-end gap-1.5 sm:flex">
                {m.role === "admin" ? (
                  <Badge className="bg-brand-soft text-brand-dark">Yönetici</Badge>
                ) : (
                  <Badge>Editör</Badge>
                )}
                {m.role === "editor" && m.trusted && <Badge className="bg-gold-soft text-amber-800">Doğrudan yayın</Badge>}
                {m.active ? <Badge className="bg-emerald-50 text-emerald-700">Aktif</Badge> : <Badge className="bg-red-50 text-red-600">Pasif</Badge>}
              </div>
              <div className="relative">
                <button className="btn-ghost px-2" onClick={() => setMenu(menu === m.id ? null : m.id)} aria-label="İşlemler">
                  <MoreHorizontal className="h-5 w-5" />
                </button>
                {menu === m.id && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setMenu(null)} />
                    <div className="absolute right-0 z-20 mt-1 w-60 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 text-sm shadow-lg">
                      <MenuItem icon={Pencil} onClick={() => { setMenu(null); setEditing(m.id); }}>Profili düzenle</MenuItem>
                      {!me && (
                        <>
                          {m.role === "editor" && (
                            <MenuItem icon={Check} onClick={() => patch(m.id, { trusted: !m.trusted })}>
                              {m.trusted ? "Onaylı yayına geri al" : "Onaysız yayın yetkisi ver"}
                            </MenuItem>
                          )}
                          <MenuItem
                            icon={ShieldCheck}
                            onClick={() => {
                              const role: Role = m.role === "admin" ? "editor" : "admin";
                              if (role === "admin" && !confirm("Bu kişiye tam yönetici yetkisi verilsin mi?")) return;
                              patch(m.id, { role, trusted: role === "admin" });
                            }}
                          >
                            {m.role === "admin" ? "Editör yap" : "Yönetici yap"}
                          </MenuItem>
                          <MenuItem icon={X} onClick={() => patch(m.id, { active: !m.active })}>
                            {m.active ? "Pasif hale getir" : "Tekrar aktif et"}
                          </MenuItem>
                          <MenuItem icon={Trash2} danger onClick={() => removeMember(m)}>
                            Ekipten çıkar
                          </MenuItem>
                        </>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {invites.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 font-semibold text-slate-900">Bekleyen davetler</h2>
          <div className="card divide-y divide-slate-100">
            {invites.map((i) => (
              <InviteRow key={i.id} invite={i} siteName={settings.name} />
            ))}
          </div>
        </section>
      )}

      {showInvite && <InviteDialog onClose={() => setShowInvite(false)} siteName={settings.name} />}
      {editing && (
        <ProfileDialog uid={editing} profile={profiles[editing]} onClose={() => setEditing(null)} />
      )}
    </div>
  );
}

function MenuItem({ icon: Icon, children, onClick, danger }: { icon: React.ElementType; children: React.ReactNode; onClick: () => void; danger?: boolean }) {
  return (
    <button onClick={onClick} className={`flex w-full items-center gap-2.5 px-3 py-2 text-left hover:bg-slate-50 ${danger ? "text-red-600" : "text-slate-700"}`}>
      <Icon className="h-4 w-4" />
      {children}
    </button>
  );
}

function inviteLink(id: string) {
  return `${window.location.origin}/davet/${id}`;
}

function mailto(i: { email: string; name: string; role: Role }, link: string, siteName: string) {
  const subject = `${siteName} yayın ekibine davet`;
  const body = `Merhaba ${i.name || ""},\n\n${siteName} sitesine ${i.role === "admin" ? "yönetici" : "editör"} olarak davet edildiniz. Aşağıdaki bağlantıdan hesabınızı oluşturabilirsiniz:\n\n${link}\n\nHesabınızı oluşturduktan sonra profil fotoğrafınızı yükleyip makale yazmaya başlayabilirsiniz.\n\nSaygılarımızla`;
  return `mailto:${i.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function CopyButton({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className="btn-outline"
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setDone(true);
        setTimeout(() => setDone(false), 1500);
      }}
    >
      {done ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
      {done ? "Kopyalandı" : "Bağlantıyı kopyala"}
    </button>
  );
}

function InviteRow({ invite, siteName }: { invite: Invite; siteName: string }) {
  const link = inviteLink(invite.id);
  return (
    <div className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:px-5">
      <div className="min-w-0 flex-1">
        <div className="font-medium text-slate-900">{invite.name || invite.email}</div>
        <div className="truncate text-xs text-slate-500">
          {invite.email} · {invite.role === "admin" ? "Yönetici" : "Editör"} · {fmtDate(invite.createdAt)}
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <CopyButton text={link} />
        <a className="btn-outline" href={mailto(invite, link, siteName)}>
          <Mail className="h-4 w-4" /> E-posta
        </a>
        <button
          className="btn-danger"
          onClick={() => confirm("Davet iptal edilsin mi?") && deleteDoc(doc(db, "invites", invite.id))}
        >
          İptal
        </button>
      </div>
    </div>
  );
}

function Dialog({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/30 p-0 sm:items-center sm:p-4" onClick={onClose}>
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-white p-6 shadow-xl sm:rounded-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-5 flex items-center justify-between">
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

function InviteDialog({ onClose, siteName }: { onClose: () => void; siteName: string }) {
  const { user } = useAuth();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [title, setTitle] = useState("");
  const [role, setRole] = useState<Role>("editor");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [created, setCreated] = useState<{ id: string; email: string; name: string; role: Role } | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const data = { email: email.trim().toLowerCase(), name: name.trim(), title: title.trim(), role, used: false, createdBy: user!.uid, createdAt: serverTimestamp() };
      const r = await addDoc(collection(db, "invites"), data);
      setCreated({ id: r.id, ...data });
    } catch (err) {
      setError(authErrorTR(err));
    } finally {
      setBusy(false);
    }
  }

  if (created) {
    const link = inviteLink(created.id);
    return (
      <Dialog title="Davet hazır" onClose={onClose}>
        <p className="text-sm text-slate-600">
          <strong>{created.name || created.email}</strong> için davet bağlantısı oluşturuldu. Bağlantıyı e-posta veya WhatsApp ile gönderin.
          Kişi bu bağlantıdan hesabını oluşturup profil fotoğrafını yükleyebilir.
        </p>
        <div className="mt-4 break-all rounded-lg bg-slate-50 p-3 font-mono text-xs text-slate-700">{link}</div>
        <div className="mt-4 flex flex-wrap gap-2">
          <CopyButton text={link} />
          <a className="btn-primary" href={mailto(created, link, siteName)}>
            <Mail className="h-4 w-4" /> E-posta ile gönder
          </a>
          <a className="btn-outline" target="_blank" href={`https://wa.me/?text=${encodeURIComponent(`${siteName} yayın ekibine davet bağlantınız: ${link}`)}`}>
            WhatsApp
          </a>
        </div>
      </Dialog>
    );
  }

  return (
    <Dialog title="Yeni editör ekle" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label">E-posta adresi</label>
          <input className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          <p className="hint">Kişi hesabını bu e-posta ile oluşturacak.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Ad Soyad</label>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <label className="label">Görev / unvan</label>
            <input className="input" placeholder="Örn. Kültür Editörü" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
        </div>
        <div>
          <label className="label">Yetki</label>
          <div className="grid gap-2 sm:grid-cols-2">
            {(
              [
                ["editor", "Editör", "Makale yazar, kendi makalelerini yönetir"],
                ["admin", "Yönetici", "Tam yetki: ekip, ayarlar, tüm içerik"],
              ] as const
            ).map(([v, l, d]) => (
              <label key={v} className={`cursor-pointer rounded-xl border p-3 ${role === v ? "border-brand bg-brand-soft" : "border-slate-200"}`}>
                <input type="radio" className="sr-only" checked={role === v} onChange={() => setRole(v)} />
                <div className="text-sm font-medium">{l}</div>
                <div className="text-xs text-slate-500">{d}</div>
              </label>
            ))}
          </div>
        </div>
        {error && <Notice kind="error">{error}</Notice>}
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" className="btn-outline" onClick={onClose}>
            Vazgeç
          </button>
          <button className="btn-primary" disabled={busy}>
            {busy ? "Oluşturuluyor..." : "Davet oluştur"}
          </button>
        </div>
      </form>
    </Dialog>
  );
}

function ProfileDialog({ uid, profile, onClose }: { uid: string; profile?: Profile; onClose: () => void }) {
  const [name, setName] = useState(profile?.name || "");
  const [title, setTitle] = useState(profile?.title || "");
  const [bio, setBio] = useState(profile?.bio || "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await updateDoc(doc(db, "profiles", uid), { name: name.trim(), title: title.trim(), bio: bio.trim() });
      onClose();
    } catch (err) {
      setError(authErrorTR(err));
      setBusy(false);
    }
  }

  return (
    <Dialog title="Profili düzenle" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label">Ad Soyad</label>
          <input className="input" required value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <label className="label">Görev / unvan</label>
          <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div>
          <label className="label">Kısa biyografi</label>
          <textarea className="input min-h-[100px]" value={bio} onChange={(e) => setBio(e.target.value)} />
        </div>
        {error && <Notice kind="error">{error}</Notice>}
        <div className="flex justify-end gap-2">
          <button type="button" className="btn-outline" onClick={onClose}>
            Vazgeç
          </button>
          <button className="btn-primary" disabled={busy}>
            Kaydet
          </button>
        </div>
      </form>
    </Dialog>
  );
}
