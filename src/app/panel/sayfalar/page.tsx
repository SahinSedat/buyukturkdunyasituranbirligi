"use client";

import clsx from "clsx";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { ExternalLink, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import AdminOnly from "@/components/AdminOnly";
import RichEditor from "@/components/RichEditor";
import { Notice, PageHeader, Spinner } from "@/components/ui";
import { authErrorTR, useAuth } from "@/lib/auth";
import { db } from "@/lib/firebase";
import { defaultPage, PAGE_SLUGS, PAGE_TITLES, type PageSlug } from "@/lib/pages";
import { cleanHtml } from "@/lib/sanitize";
import type { SitePage } from "@/lib/types";

export default function PagesAdmin() {
  return (
    <AdminOnly>
      <Pages />
    </AdminOnly>
  );
}

const publicUrl = (slug: PageSlug) => (slug === "faaliyetler" ? "/faaliyetler" : `/sayfa/${slug}`);

function Pages() {
  const [slug, setSlug] = useState<PageSlug>("faaliyetler");
  return (
    <div>
      <PageHeader title="Sayfalar" desc="Dernek tüzüğü, faaliyetlerimiz sayfası ve yasal metinler (KVKK, sözleşmeler, çerez politikası)." />
      <div className="mb-5 flex gap-1 overflow-x-auto rounded-xl bg-slate-100 p-1">
        {PAGE_SLUGS.map((s) => (
          <button key={s} onClick={() => setSlug(s)} className={clsx("whitespace-nowrap rounded-lg px-3 py-1.5 text-sm", slug === s ? "bg-white font-medium shadow-sm" : "text-slate-600")}>
            {PAGE_TITLES[s]}
          </button>
        ))}
      </div>
      <PageEditor key={slug} slug={slug} />
    </div>
  );
}

function PageEditor({ slug }: { slug: PageSlug }) {
  const { user, settings } = useAuth();
  const [title, setTitle] = useState("");
  const [initial, setInitial] = useState<string | null>(null);
  const [content, setContent] = useState("");
  const [version, setVersion] = useState(0);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    getDoc(doc(db, "pages", slug)).then((s) => {
      const p = s.exists() ? (s.data() as SitePage) : null;
      const html = p?.content || defaultPage(slug, settings);
      setTitle(p?.title || PAGE_TITLES[slug]);
      setInitial(html);
      setContent(html);
    });
  }, [slug, settings]);

  async function save() {
    setBusy(true);
    setMsg(null);
    try {
      await setDoc(doc(db, "pages", slug), { title: title.trim() || PAGE_TITLES[slug], content: cleanHtml(content), updatedAt: serverTimestamp() });
      setMsg({ ok: true, text: "Kaydedildi, sitede yayında." });
    } catch (e) {
      setMsg({ ok: false, text: authErrorTR(e) });
    } finally {
      setBusy(false);
    }
  }

  if (initial === null) return <Spinner />;

  return (
    <div className="space-y-4">
      {slug !== "faaliyetler" && slug !== "tuzuk" && (
        <Notice kind="warn">Bu yasal metin bir şablondur. Yayınlamadan önce derneğin hukuk danışmanına kontrol ettirmenizi öneririz.</Notice>
      )}
      <div>
        <label className="label">Sayfa başlığı</label>
        <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} />
      </div>
      <RichEditor key={version} initialHtml={initial} onChange={setContent} uid={user!.uid} />
      <div className="flex flex-wrap items-center gap-2">
        <button className="btn-primary" disabled={busy} onClick={save}>
          {busy ? "Kaydediliyor..." : "Kaydet ve yayınla"}
        </button>
        <a className="btn-outline" href={publicUrl(slug)} target="_blank">
          Sitede gör <ExternalLink className="h-3.5 w-3.5" />
        </a>
        <button
          className="btn-ghost"
          onClick={() => {
            if (!confirm("Metin varsayılan şablona döndürülsün mü? (Kaydet'e basana kadar sitede değişmez)")) return;
            const html = defaultPage(slug, settings);
            setInitial(html);
            setContent(html);
            setVersion((v) => v + 1);
          }}
        >
          <RotateCcw className="h-4 w-4" /> Varsayılana dön
        </button>
        {msg && <span className={clsx("text-sm", msg.ok ? "text-emerald-600" : "text-red-600")}>{msg.text}</span>}
      </div>
    </div>
  );
}
