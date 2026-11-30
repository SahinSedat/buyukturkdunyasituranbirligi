"use client";

import clsx from "clsx";
import { signOut } from "firebase/auth";
import { addDoc, collection, doc, onSnapshot, query, serverTimestamp, setDoc, where } from "firebase/firestore";
import { BadgeCheck, Clock, CreditCard, LogOut, Pencil, Printer, ShieldAlert, UserRound } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import MembershipApplication from "@/components/MembershipApplication";
import { BankCards, FilePick, PollCard } from "@/components/PublicUI";
import { PublicShell } from "@/components/SiteChrome";
import { Spinner } from "@/components/ui";
import { authErrorTR, useAuth } from "@/lib/auth";
import { auth } from "@/lib/client";
import { db } from "@/lib/firebase";
import { fmtDate, toDate } from "@/lib/format";
import { ASSOC_STATUS_LABEL, PAYMENT_STATUS_LABEL, type Member, type Payment, type Poll } from "@/lib/types";
import { fileUrl, uploadPrivate } from "@/lib/upload";

export default function AccountPage() {
  const router = useRouter();
  const { user, member, loading, settings, isStaff, account } = useAuth();
  const [polls, setPolls] = useState<Poll[]>([]);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    if (!loading && !user) router.replace("/giris?next=/hesabim");
  }, [loading, user, router]);

  // Dernek üyelik kaydı yoksa oluştur. Ekip üyeleri (editör/yönetici) için otomatik açılmaz:
  // editörlük ile dernek üyeliği ayrı kanallardır, isterlerse aşağıdaki butonla başvururlar.
  const [startMembership, setStartMembership] = useState(false);
  useEffect(() => {
    if (loading || !user || member) return;
    if (isStaff && !startMembership) return;
    const t = setTimeout(() => {
      setDoc(doc(db, "members", user.uid), {
        uid: user.uid,
        email: (user.email || "").toLowerCase(),
        name: "",
        phone: "",
        status: "none",
        source: "online",
        consentAt: serverTimestamp(),
        createdAt: serverTimestamp(),
      }).catch(() => {});
    }, 800);
    return () => clearTimeout(t);
  }, [loading, user, member, isStaff, startMembership]);

  useEffect(
    () =>
      onSnapshot(
        query(collection(db, "polls"), where("active", "==", true)),
        (s) => setPolls(s.docs.map((d) => ({ ...(d.data() as Poll), id: d.id }))),
        () => {},
      ),
    [],
  );

  if (!loading && user && !member && isStaff && !startMembership) {
    return (
      <PublicShell s={settings}>
        <main className="mx-auto max-w-lg px-4 py-16">
          <div className="panel-dark space-y-4 p-6 text-center">
            <h1 className="font-display text-xl font-bold text-white">Dernek üyeliği</h1>
            <p className="text-sm text-slate-300">
              Yayın ekibi hesabınız ile dernek üyeliği ayrı işlemlerdir. Panelinize gidebilir veya isterseniz dernek üyelik başvurusu başlatabilirsiniz.
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              <Link href="/panel" className="btn-red">
                Panele git
              </Link>
              <button className="btn-ghost-light" onClick={() => setStartMembership(true)}>
                Dernek üyelik başvurusu başlat
              </button>
            </div>
          </div>
        </main>
      </PublicShell>
    );
  }

  if (loading || !user || !member) {
    return (
      <PublicShell s={settings}>
        <Spinner />
      </PublicShell>
    );
  }

  const st = member.status;
  const isMember = st === "approved" || st === "passive";

  return (
    <PublicShell s={settings}>
      <main className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6 sm:py-12">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs uppercase tracking-[0.3em] text-turk-red">Hesabım</div>
            <h1 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">Merhaba{member.name ? `, ${member.name.split(" ")[0]}` : ""}</h1>
            <p className="text-sm text-slate-400">{member.email}</p>
          </div>
          <div className="flex gap-2">
            {isStaff && (
              <Link href="/panel" className="btn-ghost-light">
                Yönetim paneli
              </Link>
            )}
            <button className="btn-ghost-light" onClick={() => signOut(auth).then(() => router.replace("/"))}>
              <LogOut className="h-4 w-4" /> Çıkış
            </button>
          </div>
        </div>

        {/* Durum */}
        <StatusCard member={member} payments={settings.paymentsEnabled} />

        {isMember && <MemberCard member={member} />}

        {(st === "none" || st === "rejected" || (st === "pending" && editing)) && (
          <div>
            <h2 className="mb-4 font-display text-xl font-bold text-white">Dernek Üyelik Başvurusu</h2>
            <MembershipApplication member={member} onDone={() => setEditing(false)} />
          </div>
        )}
        {st === "pending" && !editing && (
          <button className="btn-ghost-light" onClick={() => setEditing(true)}>
            <Pencil className="h-4 w-4" /> Başvuru bilgilerimi düzenle
          </button>
        )}

        {isMember && settings.paymentsEnabled && <DuesSection member={member} />}

        {polls.length > 0 && (
          <section>
            <h2 className="mb-4 font-display text-xl font-bold text-white">Anketler</h2>
            <div className="grid gap-4 md:grid-cols-2">
              {polls.map((p) => (
                <PollCard key={p.id} poll={p} />
              ))}
            </div>
          </section>
        )}
      </main>
    </PublicShell>
  );
}

function StatusCard({ member, payments }: { member: Member; payments: boolean }) {
  const st = member.status;
  const cfg = {
    none: { icon: UserRound, cls: "border-white/15", text: "Site hesabınız aktif. Dernek üyesi olmak için aşağıdaki başvuru formunu doldurun." },
    pending: { icon: Clock, cls: "border-amber-400/40", text: "Başvurunuz Yönetim Kurulu tarafından inceleniyor. Sonuçlandığında bu sayfada göreceksiniz." },
    approved: { icon: BadgeCheck, cls: "border-emerald-400/40", text: payments ? "Dernek üyeliğiniz aktif. Aidat ödemelerinizi bu sayfadan bildirebilirsiniz." : "Dernek üyeliğiniz aktif." },
    rejected: { icon: ShieldAlert, cls: "border-red-400/40", text: "Başvurunuz kabul edilmedi. Bilgilerinizi düzeltip yeniden başvurabilirsiniz." },
    passive: { icon: ShieldAlert, cls: "border-slate-400/40", text: "Üyeliğiniz pasif durumda. Bilgi için dernekle iletişime geçin." },
  }[st];
  return (
    <div className={clsx("panel-dark flex gap-4 p-5", cfg.cls)}>
      <cfg.icon className={clsx("h-7 w-7 shrink-0", st === "approved" ? "text-emerald-400" : st === "pending" ? "text-amber-300" : "text-gold")} />
      <div>
        <div className="font-semibold text-white">Dernek üyeliği: {ASSOC_STATUS_LABEL[st]}</div>
        <p className="mt-1 text-sm text-slate-300">{cfg.text}</p>
        {member.adminNote && (st === "rejected" || st === "passive") && (
          <p className="mt-2 rounded-lg bg-white/5 px-3 py-2 text-sm text-slate-200">
            <strong>Yönetim notu:</strong> {member.adminNote}
          </p>
        )}
      </div>
    </div>
  );
}

function MemberCard({ member }: { member: Member }) {
  const { settings } = useAuth();
  const [photo, setPhoto] = useState("");
  useEffect(() => {
    if (member.photoPath) fileUrl(member.photoPath).then(setPhoto).catch(() => {});
  }, [member.photoPath]);
  return (
    <div className="relative overflow-hidden rounded-2xl border border-gold/50 bg-gradient-to-br from-navy-800 via-navy-900 to-navy-950 p-5 shadow-2xl sm:p-7">
      <div className="twinkle absolute inset-0 opacity-40" />
      <div className="relative flex items-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={settings.logoURL || "/logo.jpg"} alt="" className="h-12 w-12 rounded-full sm:h-14 sm:w-14" />
        <div className="min-w-0">
          <div className="truncate font-display text-xs font-semibold text-slate-300 sm:text-sm">{settings.namePrefix.toLocaleUpperCase("tr-TR")}</div>
          <div className="gold-text font-display text-lg font-bold sm:text-xl">{settings.name.toLocaleUpperCase("tr-TR")}</div>
        </div>
        <div className="ml-auto text-right text-[10px] uppercase tracking-widest text-slate-400 sm:text-xs">Üye Kartı</div>
      </div>
      <div className="relative mt-6 flex items-end gap-4">
        <div className="h-24 w-20 shrink-0 overflow-hidden rounded-lg border border-white/20 bg-navy-700 sm:h-28 sm:w-24">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {photo && <img src={photo} alt="" className="h-full w-full object-cover" />}
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-lg font-semibold text-white sm:text-xl">{member.name}</div>
          <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
            <span className="text-slate-400">Üye No</span>
            <span className="font-mono text-gold-light">{member.memberNo ?? "—"}</span>
            <span className="text-slate-400">Üyelik tarihi</span>
            <span className="text-white">{member.decisionDate || fmtDate(member.approvedAt)}</span>
            <span className="text-slate-400">Durum</span>
            <span className={member.status === "approved" ? "text-emerald-400" : "text-slate-300"}>{ASSOC_STATUS_LABEL[member.status]}</span>
          </div>
        </div>
      </div>
      <button onClick={() => window.print()} className="no-print relative mt-5 inline-flex items-center gap-2 text-xs text-slate-400 hover:text-white">
        <Printer className="h-3.5 w-3.5" /> Yazdır
      </button>
    </div>
  );
}

function DuesSection({ member }: { member: Member }) {
  const { settings, user } = useAuth();
  const [payments, setPayments] = useState<Payment[]>([]);
  const year = new Date().getFullYear();
  const [period, setPeriod] = useState(String(year));
  const [amount, setAmount] = useState(settings.annualFee.replace(/[^\d,.]/g, "").replace(",", ".") || "");
  const [note, setNote] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(
    () =>
      onSnapshot(query(collection(db, "payments"), where("uid", "==", user!.uid)), (s) => {
        const list = s.docs.map((d) => ({ ...(d.data() as Payment), id: d.id }));
        list.sort((a, b) => (toDate(b.createdAt)?.getTime() ?? Date.now()) - (toDate(a.createdAt)?.getTime() ?? Date.now()));
        setPayments(list);
      }, () => {}),
    [user],
  );

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    const amt = Number(amount.replace(",", "."));
    if (!amt || amt <= 0) return setMsg({ ok: false, text: "Geçerli bir tutar girin." });
    if (!file) return setMsg({ ok: false, text: "Dekontu yükleyin." });
    setBusy(true);
    try {
      const up = await uploadPrivate(file, `receipts/${user!.uid}`);
      await addDoc(collection(db, "payments"), {
        kind: "dues",
        uid: user!.uid,
        name: member.name,
        email: member.email,
        phone: member.phone,
        amount: amt,
        period,
        note: note.trim(),
        filePath: up.path,
        fileName: up.name,
        status: "pending",
        createdAt: serverTimestamp(),
      });
      setFile(null);
      setNote("");
      setMsg({ ok: true, text: "Dekontunuz alındı, kontrol edildikten sonra onaylanacak." });
    } catch (err) {
      setMsg({ ok: false, text: authErrorTR(err) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-4">
        <h2 className="flex items-center gap-2 font-display text-xl font-bold text-white">
          <CreditCard className="h-5 w-5 text-gold" /> Aidat Ödemesi
        </h2>
        {(settings.annualFee || settings.entryFee) && (
          <div className="flex flex-wrap gap-3 text-sm">
            {settings.annualFee && (
              <span className="rounded-lg bg-white/5 px-3 py-2 text-slate-300">
                Yıllık aidat: <strong className="text-white">{settings.annualFee}</strong>
              </span>
            )}
            {settings.entryFee && (
              <span className="rounded-lg bg-white/5 px-3 py-2 text-slate-300">
                Giriş aidatı: <strong className="text-white">{settings.entryFee}</strong>
              </span>
            )}
          </div>
        )}
        {settings.duesText && <p className="text-sm text-slate-300">{settings.duesText}</p>}
        <BankCards accounts={settings.bankAccounts} purpose="aidat" />
        {member.memberNo && (
          <p className="text-xs text-slate-400">
            Açıklamaya yazın: <span className="font-mono text-gold-light">{member.name} - Üye No {member.memberNo} - {period} aidat</span>
          </p>
        )}
      </div>

      <div className="space-y-4">
        <form onSubmit={submit} className="panel-dark space-y-4 p-5">
          <h3 className="font-semibold text-white">Dekont yükle</h3>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-sm text-slate-300">Dönem</label>
              <select className="input-dark" value={period} onChange={(e) => setPeriod(e.target.value)}>
                {[year + 1, year, year - 1, year - 2].map((y) => (
                  <option key={y} value={String(y)} className="bg-navy-900">
                    {y} yılı
                  </option>
                ))}
                <option value="giris" className="bg-navy-900">
                  Giriş aidatı
                </option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm text-slate-300">Tutar (₺)</label>
              <input className="input-dark" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} />
            </div>
          </div>
          <FilePick file={file} onChange={setFile} label="Dekontu seçin" />
          <input className="input-dark" placeholder="Not (isteğe bağlı)" value={note} onChange={(e) => setNote(e.target.value)} />
          {msg && <p className={clsx("text-sm", msg.ok ? "text-emerald-400" : "text-red-300")}>{msg.text}</p>}
          <button className="btn-red w-full" disabled={busy}>
            {busy ? "Yükleniyor..." : "Dekontu gönder"}
          </button>
        </form>

        {payments.length > 0 && (
          <div className="panel-dark divide-y divide-white/5">
            {payments.map((p) => (
              <div key={p.id} className="flex items-center gap-3 px-4 py-3 text-sm">
                <div className="min-w-0 flex-1">
                  <div className="text-white">
                    {p.period === "giris" ? "Giriş aidatı" : `${p.period} aidatı`} · {p.amount.toLocaleString("tr-TR")} ₺
                  </div>
                  <div className="text-xs text-slate-500">{fmtDate(p.createdAt)}</div>
                  {p.adminNote && <div className="text-xs text-slate-400">Not: {p.adminNote}</div>}
                </div>
                <span
                  className={clsx(
                    "rounded-full px-2.5 py-0.5 text-xs",
                    p.status === "approved" ? "bg-emerald-500/15 text-emerald-300" : p.status === "rejected" ? "bg-red-500/15 text-red-300" : "bg-amber-500/15 text-amber-300",
                  )}
                >
                  {PAYMENT_STATUS_LABEL[p.status]}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

