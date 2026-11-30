"use client";

import clsx from "clsx";
import {
  addDoc, collection, deleteDoc, doc, getCountFromServer, getDoc, onSnapshot, orderBy, query, serverTimestamp, setDoc, where,
} from "firebase/firestore";
import { Loader2, MessageSquare, Send, ThumbsDown, ThumbsUp, Trash2 } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { authErrorTR, useAuth } from "@/lib/auth";
import { db } from "@/lib/firebase";
import { fmtDate } from "@/lib/format";
import type { Comment } from "@/lib/types";

type Reaction = "like" | "dislike";
const VOTER_KEY = "tk-voter-id";

/** Giriş yapmamış ziyaretçi için tarayıcıya özel kimlik (aynı tarayıcıdan tek oy) */
function anonVoterId(): string {
  let id = localStorage.getItem(VOTER_KEY);
  if (!id || !/^anon_[A-Za-z0-9]{24}$/.test(id)) {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    const rnd = crypto.getRandomValues(new Uint8Array(24));
    id = "anon_" + Array.from(rnd, (b) => chars[b % chars.length]).join("");
    localStorage.setItem(VOTER_KEY, id);
  }
  return id;
}

export default function ArticleEngagement({ articleId, slug }: { articleId: string; slug: string }) {
  return (
    <div className="mt-12 space-y-10">
      <Reactions articleId={articleId} />
      <Comments articleId={articleId} slug={slug} />
    </div>
  );
}

function Reactions({ articleId }: { articleId: string }) {
  const { user, loading } = useAuth();
  const [voter, setVoter] = useState<string | null>(null);
  const [mine, setMine] = useState<Reaction | null>(null);
  const [counts, setCounts] = useState<{ like: number; dislike: number } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (loading) return;
    setVoter(user ? user.uid : anonVoterId());
  }, [user, loading]);

  const load = useCallback(async () => {
    const col = collection(db, "articles", articleId, "reactions");
    const [l, d] = await Promise.all(
      (["like", "dislike"] as const).map((t) => getCountFromServer(query(col, where("type", "==", t))).then((s) => s.data().count).catch(() => 0)),
    );
    setCounts({ like: l, dislike: d });
  }, [articleId]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!voter) return;
    getDoc(doc(db, "articles", articleId, "reactions", voter))
      .then((s) => setMine(s.exists() ? (s.data().type as Reaction) : null))
      .catch(() => {});
  }, [voter, articleId]);

  async function react(t: Reaction) {
    if (!voter || busy || !counts) return;
    setBusy(true);
    const prev = mine;
    const ref = doc(db, "articles", articleId, "reactions", voter);
    // İyimser güncelleme
    const c = { ...counts };
    if (prev) c[prev]--;
    if (prev !== t) c[t]++;
    setCounts(c);
    setMine(prev === t ? null : t);
    try {
      if (prev === t) await deleteDoc(ref);
      else await setDoc(ref, { type: t, at: serverTimestamp() });
    } catch {
      setMine(prev);
      load();
    } finally {
      setBusy(false);
    }
  }

  const btn = (t: Reaction, Icon: typeof ThumbsUp, label: string, color: string) => (
    <button
      onClick={() => react(t)}
      disabled={!voter || !counts}
      aria-pressed={mine === t}
      title={label}
      className={clsx(
        "flex items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-semibold transition disabled:opacity-50",
        mine === t ? color : "border-white/15 bg-white/5 text-slate-300 hover:border-white/30 hover:text-white",
      )}
    >
      <Icon className={clsx("h-5 w-5", mine === t && "fill-current")} />
      <span className="tabular-nums">{counts ? counts[t] : "–"}</span>
      <span className="hidden sm:inline">{label}</span>
    </button>
  );

  return (
    <section className="flex flex-col items-center gap-3 rounded-2xl border border-white/10 bg-navy-900/60 p-5 sm:flex-row sm:justify-between">
      <div className="text-sm text-slate-300">Bu makaleyi beğendiniz mi?</div>
      <div className="flex gap-2">
        {btn("like", ThumbsUp, "Beğendim", "border-emerald-400/60 bg-emerald-500/15 text-emerald-300")}
        {btn("dislike", ThumbsDown, "Beğenmedim", "border-red-400/60 bg-red-500/15 text-red-300")}
      </div>
    </section>
  );
}

function Comments({ articleId, slug }: { articleId: string; slug: string }) {
  const { user, siteUser, isAdmin, loading } = useAuth();
  const [list, setList] = useState<Comment[] | null>(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(
    () =>
      onSnapshot(
        query(collection(db, "articles", articleId, "comments"), orderBy("createdAt", "asc")),
        (s) => setList(s.docs.map((d) => ({ ...(d.data() as Comment), id: d.id }))),
        () => setList([]),
      ),
    [articleId],
  );

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !text.trim()) return;
    setBusy(true);
    setError("");
    try {
      await addDoc(collection(db, "articles", articleId, "comments"), {
        uid: user.uid,
        name: (siteUser?.name || user.displayName || (user.email || "").split("@")[0]).slice(0, 80),
        photoURL: siteUser?.photoURL || user.photoURL || "",
        text: text.trim().slice(0, 2000),
        createdAt: serverTimestamp(),
      });
      setText("");
    } catch (err) {
      setError(authErrorTR(err));
    } finally {
      setBusy(false);
    }
  }

  const next = encodeURIComponent(`/makale/${slug}#yorumlar`);

  return (
    <section id="yorumlar" className="scroll-mt-28">
      <h2 className="flex items-center gap-2 font-display text-xl font-bold text-white">
        <MessageSquare className="h-5 w-5 text-gold" /> Yorumlar {list && list.length > 0 && <span className="text-base text-slate-400">({list.length})</span>}
      </h2>

      <div className="mt-5">
        {loading ? null : !user ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-gold/40 bg-navy-900/50 p-6 text-center sm:flex-row sm:text-left">
            <p className="flex-1 text-sm text-slate-300">Yorum yapmak için üye olun. Google hesabınızla saniyeler içinde üye olabilirsiniz.</p>
            <Link href={`/giris?next=${next}`} className="btn-red shrink-0">
              Üye ol / Giriş yap
            </Link>
          </div>
        ) : siteUser?.banned ? (
          <p className="rounded-xl border border-red-400/30 bg-red-500/10 p-4 text-sm text-red-200">Hesabınız yorum yapmaya kapatılmıştır.</p>
        ) : (
          <form onSubmit={send} className="rounded-2xl border border-white/10 bg-navy-900/60 p-4">
            <textarea
              className="input-dark min-h-[100px]"
              maxLength={2000}
              placeholder="Düşüncelerinizi paylaşın..."
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
            <div className="mt-3 flex items-center justify-between gap-3">
              <span className="text-xs text-slate-500">
                {user.displayName || user.email} olarak yorum yapıyorsunuz · {text.length}/2000
              </span>
              <button className="btn-red" disabled={busy || !text.trim() || !siteUser}>
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} Gönder
              </button>
            </div>
            {error && <p className="mt-2 text-sm text-red-300">{error}</p>}
          </form>
        )}
      </div>

      <div className="mt-6 space-y-4">
        {list === null ? (
          <Loader2 className="mx-auto h-5 w-5 animate-spin text-slate-500" />
        ) : list.length === 0 ? (
          <p className="text-center text-sm text-slate-500">Henüz yorum yok. İlk yorumu siz yapın.</p>
        ) : (
          list.map((c) => (
            <article key={c.id} className="flex gap-3 rounded-2xl border border-white/10 bg-navy-900/50 p-4">
              {c.photoURL ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={c.photoURL} alt="" referrerPolicy="no-referrer" className="h-10 w-10 shrink-0 rounded-full object-cover" />
              ) : (
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold/15 font-semibold text-gold">
                  {(c.name || "?")[0].toLocaleUpperCase("tr-TR")}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline gap-x-2">
                  <span className="font-semibold text-white">{c.name || "Üye"}</span>
                  <span className="text-xs text-slate-500">{fmtDate(c.createdAt, true)}</span>
                  {(isAdmin || c.uid === user?.uid) && (
                    <button
                      onClick={() => confirm("Yorum silinsin mi?") && deleteDoc(doc(db, "articles", articleId, "comments", c.id)).catch(() => {})}
                      className="ml-auto rounded p-1 text-slate-500 hover:bg-white/5 hover:text-red-300"
                      title="Yorumu sil"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
                <p className="mt-1 whitespace-pre-line break-words text-sm leading-6 text-slate-200">{c.text}</p>
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
