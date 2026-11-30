"use client";

import clsx from "clsx";
import { doc, setDoc } from "firebase/firestore";
import { ArrowDown, ArrowUp, Loader2, Music, Trash2, Upload } from "lucide-react";
import { useRef, useState } from "react";
import AdminOnly from "@/components/AdminOnly";
import { Empty, Notice, PageHeader } from "@/components/ui";
import { authErrorTR, useAuth } from "@/lib/auth";
import { db } from "@/lib/firebase";
import type { MusicTrack } from "@/lib/types";
import { deleteFile, uploadMusic } from "@/lib/upload";

export default function MusicAdminPage() {
  return (
    <AdminOnly>
      <MusicAdmin />
    </AdminOnly>
  );
}

const titleFromFile = (name: string) => name.replace(/\.[a-z0-9]+$/i, "").replace(/[_]+/g, " ").replace(/\s+/g, " ").trim();

function MusicAdmin() {
  const { settings } = useAuth();
  const tracks = settings.music || [];
  const on = settings.musicEnabled !== false;
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [titles, setTitles] = useState<Record<number, string>>({});

  async function saveTracks(music: MusicTrack[]) {
    await setDoc(doc(db, "settings", "site"), { music }, { merge: true });
  }

  async function run(label: string, fn: () => Promise<void>) {
    setBusy(label);
    setError("");
    try {
      await fn();
    } catch (e) {
      setError(e instanceof Error && !("code" in e) ? e.message : authErrorTR(e));
    } finally {
      setBusy("");
    }
  }

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    await run("upload", async () => {
      const added: MusicTrack[] = [];
      for (const f of Array.from(files)) {
        const { url, path } = await uploadMusic(f);
        added.push({ title: titleFromFile(f.name), url, path });
      }
      await saveTracks([...tracks, ...added]);
    });
    if (input.current) input.current.value = "";
  }

  const move = (k: number, d: number) => {
    const next = [...tracks];
    [next[k], next[k + d]] = [next[k + d], next[k]];
    run("move", () => saveTracks(next));
  };

  const remove = (k: number) => {
    if (!confirm(`“${tracks[k].title}” silinsin mi?`)) return;
    run("remove", async () => {
      const t = tracks[k];
      await saveTracks(tracks.filter((_, j) => j !== k));
      if (t.path) await deleteFile(t.path).catch(() => {});
    });
  };

  const rename = (k: number) => {
    const title = (titles[k] ?? tracks[k].title).trim();
    if (!title || title === tracks[k].title) return;
    run("rename", () => saveTracks(tracks.map((t, j) => (j === k ? { ...t, title } : t))));
  };

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title="Site Müziği"
        desc="Siteye girenlere arka planda çalan müzikler. Ziyaretçi sol alttaki oynatıcıdan durdurabilir, değiştirebilir, ileri sarabilir."
        action={
          <button className="btn-primary" disabled={!!busy} onClick={() => input.current?.click()}>
            {busy === "upload" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            {busy === "upload" ? "Yükleniyor..." : "MP3 yükle"}
          </button>
        }
      />
      <input ref={input} type="file" accept="audio/*,.mp3" multiple className="hidden" onChange={(e) => upload(e.target.files)} />

      <div className={clsx("card flex items-center gap-4 p-5", on ? "border-emerald-300 bg-emerald-50/40" : "")}>
        <Music className={clsx("h-6 w-6 shrink-0", on ? "text-emerald-600" : "text-slate-400")} />
        <div className="flex-1">
          <div className="font-semibold text-slate-900">Arka plan müziği: {on ? "AÇIK" : "KAPALI"}</div>
          <p className="text-sm text-slate-500">
            {on ? "Siteye giren herkese listedeki müzikler sırayla çalar." : "Sitede müzik çalar görünmez."}
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={on}
          disabled={!!busy}
          onClick={() => run("toggle", () => setDoc(doc(db, "settings", "site"), { musicEnabled: !on }, { merge: true }))}
          className={clsx("relative h-8 w-14 shrink-0 rounded-full transition", on ? "bg-emerald-500" : "bg-slate-300")}
        >
          <span className={clsx("absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all", on ? "left-7" : "left-1")} />
        </button>
      </div>

      {error && <Notice kind="error">{error}</Notice>}

      {tracks.length === 0 ? (
        <Empty>Henüz müzik yok. “MP3 yükle” ile ekleyin.</Empty>
      ) : (
        <div className="card divide-y divide-slate-100">
          {tracks.map((t, k) => (
            <div key={t.url} className="space-y-3 p-4 sm:p-5">
              <div className="flex items-center gap-2">
                <span className="w-6 text-center text-sm font-semibold text-slate-400">{k + 1}</span>
                <input
                  className="input flex-1"
                  value={titles[k] ?? t.title}
                  onChange={(e) => setTitles({ ...titles, [k]: e.target.value })}
                  onBlur={() => rename(k)}
                  onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
                />
                <button className="btn-ghost px-2" disabled={k === 0 || !!busy} onClick={() => move(k, -1)} title="Yukarı">
                  <ArrowUp className="h-4 w-4" />
                </button>
                <button className="btn-ghost px-2" disabled={k === tracks.length - 1 || !!busy} onClick={() => move(k, 1)} title="Aşağı">
                  <ArrowDown className="h-4 w-4" />
                </button>
                <button className="btn-ghost px-2 text-red-600 hover:bg-red-50" disabled={!!busy} onClick={() => remove(k)} title="Sil">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <audio controls preload="none" src={t.url} className="h-9 w-full" />
            </div>
          ))}
        </div>
      )}
      <p className="text-xs text-slate-500">
        Not: Tarayıcılar sesli otomatik oynatmayı genelde engeller; bu durumda müzik ziyaretçinin sayfaya ilk dokunuşunda/tıklamasında başlar.
        Ziyaretçi müziği durdurursa tercihi hatırlanır. Yüklediğiniz müziklerin kullanım hakkına sahip olduğunuzdan emin olun.
      </p>
    </div>
  );
}
