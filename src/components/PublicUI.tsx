"use client";

import clsx from "clsx";
import { addDoc, collection, doc, getCountFromServer, query, serverTimestamp, setDoc, where } from "firebase/firestore";
import { Check, Copy, FileCheck2, Loader2, Upload, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/lib/auth";
import { db } from "@/lib/firebase";
import { formatIBAN } from "@/lib/membership";
import type { BankAccount, Poll } from "@/lib/types";

/* ---------- Onay kutusu (KVKK, sözleşme) ---------- */
export function Consent({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: React.ReactNode }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 text-sm leading-6 text-slate-300">
      <input type="checkbox" className="mt-1 h-4 w-4 shrink-0 accent-[#d71f26]" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span>{children}</span>
    </label>
  );
}

export const LegalLink = ({ slug, children }: { slug: string; children: React.ReactNode }) => (
  <Link href={`/sayfa/${slug}`} target="_blank" className="font-medium text-gold-light underline underline-offset-2">
    {children}
  </Link>
);

/* ---------- Dosya seçme (koyu tema) ---------- */
export function FilePick({
  file,
  onChange,
  label = "Dosya seçin",
  hint = "Fotoğraf (JPG, PNG) veya PDF, en fazla 10 MB",
  existing,
}: {
  file: File | null;
  onChange: (f: File | null) => void;
  label?: string;
  hint?: string;
  existing?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <div>
      <button
        type="button"
        onClick={() => input.current?.click()}
        className={clsx(
          "flex w-full items-center gap-3 rounded-xl border-2 border-dashed px-4 py-4 text-left transition",
          file || existing ? "border-emerald-500/50 bg-emerald-500/5" : "border-white/20 hover:border-gold",
        )}
      >
        {file || existing ? <FileCheck2 className="h-6 w-6 shrink-0 text-emerald-400" /> : <Upload className="h-6 w-6 shrink-0 text-gold" />}
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-medium text-white">{file ? file.name : existing ? "Yüklendi — değiştirmek için tıklayın" : label}</div>
          <div className="text-xs text-slate-400">{hint}</div>
        </div>
        {file && (
          <span
            role="button"
            onClick={(e) => {
              e.stopPropagation();
              onChange(null);
            }}
            className="rounded-full p-1 text-slate-400 hover:bg-white/10"
          >
            <X className="h-4 w-4" />
          </span>
        )}
      </button>
      <input ref={input} type="file" accept="image/*,application/pdf" hidden onChange={(e) => onChange(e.target.files?.[0] || null)} />
    </div>
  );
}

/* ---------- IBAN kartları ---------- */
export function BankCards({ accounts, purpose }: { accounts: BankAccount[]; purpose?: BankAccount["purpose"] }) {
  const list = accounts.filter((a) => a.iban && (!purpose || a.purpose === purpose || a.purpose === "genel"));
  const [copied, setCopied] = useState("");
  if (!list.length) return <p className="text-sm text-slate-400">Hesap bilgileri yakında eklenecek.</p>;
  return (
    <div className="grid gap-3">
      {list.map((a) => (
        <div key={a.iban} className="gold-border rounded-xl bg-navy-900/80 p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="font-semibold text-white">{a.bank}</div>
              <div className="text-sm text-slate-400">{a.holder}</div>
            </div>
            <button
              type="button"
              onClick={async () => {
                await navigator.clipboard.writeText(a.iban.replace(/\s+/g, ""));
                setCopied(a.iban);
                setTimeout(() => setCopied(""), 1500);
              }}
              className="btn-ghost-light shrink-0 px-3 py-1.5 text-xs"
            >
              {copied === a.iban ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied === a.iban ? "Kopyalandı" : "IBAN kopyala"}
            </button>
          </div>
          <div className="mt-3 break-all font-mono text-[15px] tracking-wide text-gold-light">{formatIBAN(a.iban)}</div>
        </div>
      ))}
    </div>
  );
}

/* ---------- Çerez onay bandı ---------- */
const COOKIE_KEY = "cookie-consent-v1";

export function CookieBanner() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (!localStorage.getItem(COOKIE_KEY)) setShow(true);
    const open = () => setShow(true);
    window.addEventListener("open-cookie-settings", open);
    return () => window.removeEventListener("open-cookie-settings", open);
  }, []);
  if (!show) return null;
  const save = (v: "all" | "necessary") => {
    localStorage.setItem(COOKIE_KEY, JSON.stringify({ choice: v, at: new Date().toISOString() }));
    setShow(false);
  };
  return (
    <div className="fixed inset-x-0 bottom-0 z-[60] p-3 sm:p-5">
      <div className="mx-auto flex max-w-4xl flex-col gap-4 rounded-2xl border border-gold/40 bg-navy-900/95 p-5 shadow-2xl backdrop-blur sm:flex-row sm:items-center">
        <p className="flex-1 text-sm text-slate-300">
          Sitemiz, düzgün çalışması için zorunlu çerezler kullanır. Ayrıntılar için <LegalLink slug="cerez-politikasi">Çerez Politikası</LegalLink> ve{" "}
          <LegalLink slug="kvkk">KVKK Aydınlatma Metni</LegalLink>.
        </p>
        <div className="flex shrink-0 gap-2">
          <button className="btn-ghost-light flex-1 sm:flex-none" onClick={() => save("necessary")}>
            Sadece zorunlu
          </button>
          <button className="btn-red flex-1 sm:flex-none" onClick={() => save("all")}>
            Kabul et
          </button>
        </div>
      </div>
    </div>
  );
}

export function CookieSettingsLink() {
  return (
    <button className="hover:text-slate-300" onClick={() => window.dispatchEvent(new Event("open-cookie-settings"))}>
      Çerez Tercihleri
    </button>
  );
}

/* ---------- Anket ---------- */
export function PollCard({ poll }: { poll: Poll }) {
  const { user } = useAuth();
  const key = `poll-voted-${poll.id}`;
  const [choice, setChoice] = useState<number | null>(null);
  const [voted, setVoted] = useState(false);
  const [counts, setCounts] = useState<number[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => setVoted(!!localStorage.getItem(key)), [key]);

  useEffect(() => {
    if (!voted || !poll.showResults) return;
    Promise.all(
      poll.options.map((_, i) =>
        getCountFromServer(query(collection(db, "polls", poll.id, "votes"), where("option", "==", i))).then((s) => s.data().count),
      ),
    )
      .then(setCounts)
      .catch(() => {});
  }, [voted, poll]);

  async function vote() {
    if (choice === null) return;
    setBusy(true);
    setError("");
    try {
      const data = { option: choice, createdAt: serverTimestamp() };
      if (user) await setDoc(doc(db, "polls", poll.id, "votes", user.uid), data);
      else await addDoc(collection(db, "polls", poll.id, "votes"), data);
      localStorage.setItem(key, "1");
      setVoted(true);
    } catch {
      // Giriş yapmış kullanıcı daha önce oy verdiyse belge zaten vardır
      localStorage.setItem(key, "1");
      setVoted(true);
      setError(user ? "Bu ankete daha önce oy vermişsiniz." : "Oyunuz kaydedilemedi.");
    } finally {
      setBusy(false);
    }
  }

  const total = counts?.reduce((a, b) => a + b, 0) || 0;

  return (
    <div className="gold-border rounded-2xl bg-navy-900/80 p-5 sm:p-6">
      <div className="text-xs font-semibold uppercase tracking-[0.25em] text-turk-red">Anket</div>
      <h3 className="mt-2 font-display text-lg font-bold text-white sm:text-xl">{poll.question}</h3>
      {!voted ? (
        <>
          <div className="mt-4 grid gap-2">
            {poll.options.map((o, i) => (
              <label
                key={i}
                className={clsx(
                  "flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm transition",
                  choice === i ? "border-gold bg-gold/10 text-white" : "border-white/15 text-slate-300 hover:border-white/30",
                )}
              >
                <input type="radio" name={`poll-${poll.id}`} className="accent-[#d71f26]" checked={choice === i} onChange={() => setChoice(i)} />
                {o}
              </label>
            ))}
          </div>
          <button className="btn-red mt-4 w-full sm:w-auto" disabled={choice === null || busy} onClick={vote}>
            {busy && <Loader2 className="h-4 w-4 animate-spin" />} Oy ver
          </button>
        </>
      ) : (
        <div className="mt-4">
          {error ? <p className="text-sm text-amber-300">{error}</p> : <p className="text-sm text-emerald-400">Katılımınız için teşekkürler!</p>}
          {poll.showResults && counts && (
            <div className="mt-4 space-y-3">
              {poll.options.map((o, i) => {
                const pct = total ? Math.round((counts[i] / total) * 100) : 0;
                return (
                  <div key={i}>
                    <div className="mb-1 flex justify-between text-sm">
                      <span className="text-slate-200">{o}</span>
                      <span className="tabular-nums text-slate-400">%{pct}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-white/10">
                      <div className="h-full rounded-full bg-gradient-to-r from-turk-red to-gold" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
              <p className="text-xs text-slate-500">Toplam {total} oy</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
