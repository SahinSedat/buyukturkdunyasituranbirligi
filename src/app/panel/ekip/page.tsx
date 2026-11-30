"use client";

import {
  collection, deleteDoc, doc, getDoc, onSnapshot, query, serverTimestamp, setDoc, updateDoc, where, writeBatch,
} from "firebase/firestore";
import { Check, Copy, KeyRound, MoreHorizontal, Pencil, Plus, ShieldCheck, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";
import AdminOnly from "@/components/AdminOnly";
import ImageField from "@/components/ImageField";
import { useProfiles } from "@/components/hooks";
import { Avatar, Badge, Notice, PageHeader, Spinner } from "@/components/ui";
import { authErrorTR, useAuth } from "@/lib/auth";
import { db, isProtected } from "@/lib/firebase";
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
  const [creds, setCreds] = useState<Record<string, string>>({});
  const [requests, setRequests] = useState<StaffRequest[]>([]);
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
      onSnapshot(query(collection(db, "staffInvites"), where("used", "==", false)), (s) =>
        setInvites(s.docs.map((d) => ({ ...(d.data() as Invite), id: d.id }))),
      ),
    [],
  );

  useEffect(
    () =>
      onSnapshot(
        collection(db, "staffCredentials"),
        (s) => setCreds(Object.fromEntries(s.docs.map((d) => [d.id, String(d.data().password || "")]))),
        () => {},
      ),
    [],
  );

  useEffect(
    () =>
      onSnapshot(
        query(collection(db, "staffRequests"), where("status", "==", "pending")),
        (s) => setRequests(s.docs.map((d) => ({ ...(d.data() as StaffRequest), id: d.id }))),
        () => {},
      ),
    [],
  );

  async function patch(id: string, data: Partial<Account>) {
    setError("");
    setMenu(null);
    if (isProtected(members?.find((m) => m.id === id)?.email)) return setError("Bu hesap korumalıdır, değiştirilemez.");
    try {
      await updateDoc(doc(db, "users", id), data);
      if (typeof data.active === "boolean") await updateDoc(doc(db, "profiles", id), { listed: data.active }).catch(() => {});
    } catch (e) {
      setError(authErrorTR(e));
    }
  }

  async function removeMember(m: Member) {
    setMenu(null);
    if (isProtected(m.email)) return setError("Bu hesap korumalıdır, silinemez.");
    const name = profiles[m.id]?.name || m.email;
    if (!confirm(`${name} ekipten çıkarılsın mı? Panel erişimi kapanır; yazdığı makaleler sitede kalır.`)) return;
    try {
      await deleteDoc(doc(db, "users", m.id));
      // Sitedeki "Yazarlarımız ve Yönetimimiz" listesinden kaldır (makaleleri sitede kalır)
      await updateDoc(doc(db, "profiles", m.id), { listed: false }).catch(() => {});
      await deleteDoc(doc(db, "staffCredentials", m.id)).catch(() => {});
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

      {requests.length > 0 && (
        <section className="mb-8">
          <h2 className="mb-1 flex items-center gap-2 font-semibold text-slate-900">
            <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-amber-500 px-1.5 text-xs text-white">{requests.length}</span>
            Onay bekleyen başvurular
          </h2>
          <p className="mb-3 text-sm text-slate-500">Google ile kayıt olan bu kişiler, siz rolünü seçip onaylayana kadar panele giremez.</p>
          <div className="card divide-y divide-slate-100 border-amber-300">
            {requests.map((r) => (
              <RequestRow key={r.id} req={r} onError={setError} />
            ))}
          </div>
        </section>
      )}

      <div className="card divide-y divide-slate-100">
        {sorted.map((m) => {
          const p = profiles[m.id];
          const me = m.id === user?.uid;
          const locked = isProtected(m.email);
          return (
            <div key={m.id} className="flex items-center gap-3 px-4 py-4 sm:px-5">
              <Avatar src={p?.photoURL} name={p?.name || m.email} size={44} className={m.active ? "" : "opacity-40"} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium text-slate-900">{p?.name || "(isimsiz)"}</span>
                  {me && <span className="text-xs text-slate-400">(siz)</span>}
                  {locked && (
                    <Badge className="bg-slate-900 text-white">
                      <ShieldCheck className="mr-1 inline h-3 w-3" />
                      Korumalı
                    </Badge>
                  )}
                </div>
                <div className="truncate text-xs text-slate-500">
                  {p?.title || "—"} · {m.email}
                </div>
                {creds[m.id] && (
                  <div className="mt-1.5 flex items-center gap-1.5 text-xs">
                    <KeyRound className="h-3.5 w-3.5 text-slate-400" />
                    <span className="text-slate-500">Şifre:</span>
                    <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-slate-800">{creds[m.id]}</code>
                    <CopyIcon text={creds[m.id]} />
                  </div>
                )}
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
                      {locked && !me && (
                        <div className="px-3 py-2 text-xs text-slate-500">Korumalı hesap: silinemez, pasif yapılamaz, rolü değiştirilemez.</div>
                      )}
                      {!me && !locked && (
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
          <h2 className="mb-1 font-semibold text-slate-900">İlk girişi bekleyenler</h2>
          <p className="mb-3 text-sm text-slate-500">Bu kişiler Google ile ilk giriş yaptığında panelleri otomatik açılır.</p>
          <div className="card divide-y divide-slate-100">
            {invites.map((i) => (
              <InviteRow key={i.id} invite={i} siteName={settings.name} />
            ))}
          </div>
        </section>
      )}

      {showInvite && <InviteDialog onClose={() => setShowInvite(false)} siteName={settings.name} existing={members.map((m) => m.email)} />}
      {editing && (
        <ProfileDialog uid={editing} profile={profiles[editing]} onClose={() => setEditing(null)} />
      )}
    </div>
  );
}

type StaffRequest = { id: string; uid: string; email: string; name: string; photoURL: string; status: string; createdAt?: unknown };

function RequestRow({ req, onError }: { req: StaffRequest; onError: (s: string) => void }) {
  const { user } = useAuth();
  const [role, setRole] = useState<Role>("editor");
  const [busy, setBusy] = useState(false);

  async function approve() {
    if (role === "admin" && !confirm(`${req.name || req.email} tam yetkili YÖNETİCİ olarak onaylansın mı?`)) return;
    setBusy(true);
    onError("");
    try {
      const prof = await getDoc(doc(db, "profiles", req.uid));
      const b = writeBatch(db);
      b.set(doc(db, "users", req.uid), {
        role,
        active: true,
        trusted: role === "admin",
        email: (req.email || "").toLowerCase(),
        createdBy: user!.uid,
        createdAt: serverTimestamp(),
      });
      if (!prof.exists()) {
        b.set(doc(db, "profiles", req.uid), { name: req.name || "", title: "", bio: "", photoURL: req.photoURL || "", social: {}, listed: true, showOnSite: true });
      } else {
        b.update(doc(db, "profiles", req.uid), { listed: true });
      }
      b.delete(doc(db, "staffRequests", req.id));
      await b.commit();
    } catch (e) {
      onError(authErrorTR(e));
      setBusy(false);
    }
  }

  async function reject() {
    if (!confirm(`${req.name || req.email} başvurusu reddedilsin mi? Kişi panele giremez.`)) return;
    setBusy(true);
    try {
      await updateDoc(doc(db, "staffRequests", req.id), { status: "rejected" });
    } catch (e) {
      onError(authErrorTR(e));
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-3 bg-amber-50/40 px-4 py-4 sm:flex-row sm:items-center sm:px-5">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <Avatar src={req.photoURL} name={req.name || req.email} size={44} />
        <div className="min-w-0">
          <div className="font-medium text-slate-900">{req.name || "(isimsiz)"}</div>
          <div className="truncate text-xs text-slate-500">
            {req.email} · {fmtDate(req.createdAt, true)}
          </div>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <select className="input w-auto py-2" value={role} onChange={(e) => setRole(e.target.value as Role)} disabled={busy}>
          <option value="editor">Editör</option>
          <option value="admin">Yönetici</option>
        </select>
        <button className="btn-primary" disabled={busy} onClick={approve}>
          <Check className="h-4 w-4" /> Onayla
        </button>
        <button className="btn-danger" disabled={busy} onClick={reject}>
          Reddet
        </button>
      </div>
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

function CopyIcon({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      title="Kopyala"
      className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setDone(true);
        setTimeout(() => setDone(false), 1500);
      }}
    >
      {done ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
    </button>
  );
}

function CopyButton({ text, label = "Bağlantıyı kopyala" }: { text: string; label?: string }) {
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
      {done ? "Kopyalandı" : label}
    </button>
  );
}

function loginText(siteName: string, email: string) {
  const url = `${window.location.origin}/giris`;
  return `${siteName} yayın ekibine eklendiniz.\n\nGiriş adresi: ${url}\n“Google ile giriş yap” butonuna basıp ${email} Gmail hesabınızı seçmeniz yeterli. Panel otomatik açılır; isterseniz Profilim sayfasından şifre de belirleyebilirsiniz.`;
}

function InviteRow({ invite, siteName }: { invite: Invite; siteName: string }) {
  const text = loginText(siteName, invite.email);
  return (
    <div className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:px-5">
      <div className="min-w-0 flex-1">
        <div className="font-medium text-slate-900">{invite.name || invite.email}</div>
        <div className="truncate text-xs text-slate-500">
          {invite.email} · {invite.role === "admin" ? "Yönetici" : "Editör"} · {fmtDate(invite.createdAt)}
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <CopyButton text={text} label="Mesajı kopyala" />
        <a className="btn-outline" target="_blank" href={`https://wa.me/?text=${encodeURIComponent(text)}`}>
          WhatsApp
        </a>
        <button className="btn-danger" onClick={() => confirm("Ekleme iptal edilsin mi?") && deleteDoc(doc(db, "staffInvites", invite.id))}>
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

function InviteDialog({ onClose, siteName, existing }: { onClose: () => void; siteName: string; existing: string[] }) {
  const { user } = useAuth();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [title, setTitle] = useState("");
  const [role, setRole] = useState<Role>("editor");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<{ email: string; name: string } | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const mail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) return setError("Geçerli bir e-posta adresi yazın.");
    if (existing.some((x) => (x || "").toLowerCase() === mail)) return setError("Bu e-posta zaten yayın ekibinde.");
    setBusy(true);
    try {
      await setDoc(doc(db, "staffInvites", mail), {
        email: mail,
        name: name.trim(),
        title: title.trim(),
        role,
        used: false,
        createdBy: user!.uid,
        createdAt: serverTimestamp(),
      });
      setDone({ email: mail, name: name.trim() });
    } catch (err) {
      setError(authErrorTR(err));
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    const text = loginText(siteName, done.email);
    return (
      <Dialog title="Ekibe eklendi" onClose={onClose}>
        <p className="text-sm text-slate-600">
          <strong>{done.name || done.email}</strong> eklendi. Kişi <strong>{window.location.origin}/giris</strong> adresinde{" "}
          <em>“Google ile giriş yap”</em> deyip <strong>{done.email}</strong> hesabını seçtiği an paneli açılır. Şifre gerekmez; isterse sonradan Profilim sayfasından şifre belirleyebilir.
        </p>
        <div className="mt-4 whitespace-pre-line rounded-lg bg-slate-50 p-3 text-xs text-slate-700">{text}</div>
        <div className="mt-4 flex flex-wrap gap-2">
          <CopyButton text={text} label="Mesajı kopyala" />
          <a className="btn-outline" target="_blank" href={`https://wa.me/?text=${encodeURIComponent(text)}`}>
            WhatsApp
          </a>
          <button className="btn-primary" onClick={onClose}>Tamam</button>
        </div>
      </Dialog>
    );
  }

  return (
    <Dialog title="Yeni editör / yönetici ekle" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label">Gmail adresi</label>
          <input className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="ornek@gmail.com" />
          <p className="hint">Kişi bu Google hesabıyla giriş yapacak.</p>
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
            {busy ? "Ekleniyor..." : "Ekibe ekle"}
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
  const [photoURL, setPhotoURL] = useState(profile?.photoURL || "");
  const [showOnSite, setShowOnSite] = useState(profile?.showOnSite !== false);
  const { user } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await updateDoc(doc(db, "profiles", uid), { name: name.trim(), title: title.trim(), bio: bio.trim(), photoURL, showOnSite });
      onClose();
    } catch (err) {
      setError(authErrorTR(err));
      setBusy(false);
    }
  }

  return (
    <Dialog title="Profili düzenle" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <div className="flex flex-col items-center gap-1">
          <ImageField value={photoURL} onChange={setPhotoURL} uid={user!.uid} shape="portrait" />
          <span className="text-xs text-slate-500">Profil fotoğrafı (dikey önerilir)</span>
        </div>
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
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" checked={showOnSite} onChange={(e) => setShowOnSite(e.target.checked)} />
          Sitede “Yazarlarımız ve Yönetimimiz” bölümünde görünsün
        </label>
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
