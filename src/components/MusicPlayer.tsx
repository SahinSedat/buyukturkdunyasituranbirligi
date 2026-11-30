"use client";

import clsx from "clsx";
import { ChevronDown, ListMusic, Pause, Play, SkipBack, SkipForward, Volume2, VolumeX } from "lucide-react";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "@/lib/auth";
import type { MusicTrack } from "@/lib/types";

const PREF = "tk-music-pref"; // kalıcı: kullanıcı durdurdu mu, küçültülmüş mü
const POS = "tk-music-pos"; // oturumluk: hangi parça, kaçıncı saniye

type Pref = { paused?: boolean; collapsed?: boolean; muted?: boolean };
const readPref = (): Pref => {
  try {
    return JSON.parse(localStorage.getItem(PREF) || "{}");
  } catch {
    return {};
  }
};
const writePref = (p: Pref) => localStorage.setItem(PREF, JSON.stringify({ ...readPref(), ...p }));

/**
 * Sitenin arka plan müziği. Kök layout'ta durduğu için sayfalar arasında gezinirken kesilmez.
 * Tarayıcılar sesli otomatik oynatmayı engellerse, ziyaretçinin sayfadaki ilk dokunuşunda başlar.
 */
export default function MusicPlayer() {
  const { settings } = useAuth();
  const pathname = usePathname() || "/";
  const tracks = settings.musicEnabled ? (settings.music || []).filter((t) => t.url) : [];
  const hidden = pathname.startsWith("/panel") || pathname.startsWith("/uyelik/form");
  if (!tracks.length || hidden) return null;
  return <Player tracks={tracks} />;
}

function fmt(s: number) {
  if (!isFinite(s) || s < 0) s = 0;
  const m = Math.floor(s / 60);
  return `${m}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
}

function Player({ tracks }: { tracks: MusicTrack[] }) {
  const audio = useRef<HTMLAudioElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const wantPlay = useRef(false);
  const startAt = useRef(0);
  const lastSave = useRef(0);

  const [ready, setReady] = useState(false);
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [dur, setDur] = useState(0);
  const [open, setOpen] = useState(true);
  const [list, setList] = useState(false);
  const [muted, setMuted] = useState(false);
  const [blocked, setBlocked] = useState(false);

  const i = idx < tracks.length ? idx : 0;
  const track = tracks[i];

  // Önceki tercihleri ve kalınan yeri geri yükle
  useEffect(() => {
    const p = readPref();
    wantPlay.current = !p.paused;
    setOpen(!p.collapsed);
    setMuted(!!p.muted);
    try {
      const pos = JSON.parse(sessionStorage.getItem(POS) || "null");
      if (pos && typeof pos.idx === "number") {
        setIdx(pos.idx);
        startAt.current = pos.t || 0;
      }
    } catch {}
    setReady(true);
  }, []);

  const tryPlay = useCallback(() => {
    const a = audio.current;
    if (!a || !wantPlay.current) return;
    a.play()
      .then(() => setBlocked(false))
      .catch(() => setBlocked(true));
  }, []);

  // Otomatik oynatma engellendiyse ilk dokunuşta başlat (oynatıcının kendi butonları hariç)
  useEffect(() => {
    if (!blocked) return;
    const h = (e: Event) => {
      if (root.current?.contains(e.target as Node)) return;
      tryPlay();
    };
    // Tarayıcının "kullanıcı etkileşimi" saydığı olaylar
    const evs = ["pointerdown", "pointerup", "mousedown", "click", "keydown", "touchend"] as const;
    evs.forEach((ev) => document.addEventListener(ev, h, { capture: true }));
    return () => evs.forEach((ev) => document.removeEventListener(ev, h, { capture: true }));
  }, [blocked, tryPlay]);

  function savePos(force = false) {
    const a = audio.current;
    if (!a) return;
    const now = Date.now();
    if (!force && now - lastSave.current < 2000) return;
    lastSave.current = now;
    sessionStorage.setItem(POS, JSON.stringify({ idx: i, t: a.currentTime }));
  }

  function toggle() {
    const a = audio.current;
    if (!a) return;
    if (a.paused) {
      wantPlay.current = true;
      writePref({ paused: false });
      a.play().then(() => setBlocked(false)).catch(() => {});
    } else {
      wantPlay.current = false;
      writePref({ paused: true });
      a.pause();
    }
  }

  function go(d: number) {
    wantPlay.current = true;
    writePref({ paused: false });
    startAt.current = 0;
    setTime(0);
    setIdx((x) => (x + d + tracks.length) % tracks.length);
  }

  function pick(k: number) {
    if (k === i) return toggle();
    wantPlay.current = true;
    writePref({ paused: false });
    startAt.current = 0;
    setTime(0);
    setIdx(k);
  }

  function setCollapsed(c: boolean) {
    setOpen(!c);
    setList(false);
    writePref({ collapsed: c });
  }

  if (!ready || !track) return null;

  return (
    <div ref={root} className="fixed bottom-3 left-3 z-[45] print:hidden">
      <audio
        ref={audio}
        src={track.url}
        preload="auto"
        muted={muted}
        onLoadedMetadata={(e) => {
          const a = e.currentTarget;
          setDur(a.duration);
          if (startAt.current && startAt.current < a.duration - 1) a.currentTime = startAt.current;
          startAt.current = 0;
          tryPlay();
        }}
        onPlay={() => setPlaying(true)}
        onPause={() => {
          setPlaying(false);
          savePos(true);
        }}
        onTimeUpdate={(e) => {
          setTime(e.currentTarget.currentTime);
          savePos();
        }}
        onEnded={() => go(1)}
      />

      {!open ? (
        <button
          onClick={() => setCollapsed(false)}
          aria-label="Müzik çaları aç"
          title={track.title}
          className="group relative flex h-14 w-14 items-center justify-center rounded-full border border-gold/60 bg-navy-950 shadow-[0_10px_30px_-5px_rgba(0,0,0,0.8)]"
        >
          {playing && <span className="absolute inset-0 animate-ping rounded-full border border-gold/40" />}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo.jpg"
            alt=""
            className={clsx("h-12 w-12 rounded-full", playing && "animate-spin")}
            style={{ animationDuration: "8s" }}
          />
          <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-turk-red text-white shadow ring-2 ring-navy-950">
            {playing ? <Equalizer /> : <Play className="ml-0.5 h-3 w-3 fill-current" />}
          </span>
        </button>
      ) : (
        <div className="w-[calc(100vw-24px)] max-w-[340px] overflow-hidden rounded-2xl border border-gold/40 bg-navy-950/95 text-white shadow-[0_20px_50px_-10px_rgba(0,0,0,0.9)] backdrop-blur-md">
          {list && (
            <ul className="max-h-56 overflow-y-auto border-b border-white/10 py-1">
              {tracks.map((t, k) => (
                <li key={t.url}>
                  <button
                    onClick={() => pick(k)}
                    className={clsx(
                      "flex w-full items-center gap-2 px-4 py-2 text-left text-sm transition hover:bg-white/5",
                      k === i ? "text-gold-light" : "text-slate-300",
                    )}
                  >
                    <span className="w-5 text-xs text-slate-500">{k === i && playing ? <Equalizer /> : k + 1}</span>
                    <span className="truncate">{t.title}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}

          <div className="flex items-center gap-3 px-4 pt-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.jpg"
              alt=""
              className={clsx("h-11 w-11 shrink-0 rounded-full ring-2 ring-gold/50", playing && "animate-spin")}
              style={{ animationDuration: "8s" }}
            />
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold" title={track.title}>
                {track.title}
              </div>
              <div className="text-[11px] uppercase tracking-[0.2em] text-gold/80">
                {blocked && wantPlay.current && !playing ? "▶ Sayfaya dokununca başlar" : `${i + 1} / ${tracks.length} · Turan Kengeşi`}
              </div>
            </div>
            <button
              onClick={() => setCollapsed(true)}
              aria-label="Oynatıcıyı küçült"
              title="Oynatıcıyı küçült"
              className="flex shrink-0 flex-col items-center rounded-lg px-1.5 py-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
            >
              <ChevronDown className="h-4 w-4" />
              <span className="text-[10px] font-medium leading-none">Küçült</span>
            </button>
          </div>

          <div className="flex items-center gap-2 px-4 pt-2 text-[11px] tabular-nums text-slate-400">
            <span className="w-8">{fmt(time)}</span>
            <input
              type="range"
              min={0}
              max={dur || 0}
              step={1}
              value={Math.min(time, dur || 0)}
              onChange={(e) => {
                const v = Number(e.target.value);
                if (audio.current) audio.current.currentTime = v;
                setTime(v);
              }}
              aria-label="İlerleme"
              className="h-1 flex-1 cursor-pointer accent-[#c9a227]"
            />
            <span className="w-8 text-right">{fmt(dur)}</span>
          </div>

          <div className="flex items-center justify-between px-3 pb-3 pt-1">
            <IconBtn label="Parça listesi" active={list} onClick={() => setList((x) => !x)}>
              <ListMusic className="h-[18px] w-[18px]" />
            </IconBtn>
            <div className="flex items-center gap-1">
              <IconBtn label="Önceki" onClick={() => go(-1)}>
                <SkipBack className="h-5 w-5 fill-current" />
              </IconBtn>
              <button
                onClick={toggle}
                aria-label={playing ? "Durdur" : "Çal"}
                className={clsx(
                  "relative mx-1 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-b from-[#e6c65c] to-[#b8891a] text-navy-950 shadow-lg transition hover:scale-105",
                  blocked && wantPlay.current && !playing && "ring-4 ring-gold/40 animate-pulse",
                )}
              >
                {playing ? <Pause className="h-5 w-5 fill-current" /> : <Play className="ml-0.5 h-5 w-5 fill-current" />}
              </button>
              <IconBtn label="Sonraki" onClick={() => go(1)}>
                <SkipForward className="h-5 w-5 fill-current" />
              </IconBtn>
            </div>
            <IconBtn
              label={muted ? "Sesi aç" : "Sessiz"}
              onClick={() => {
                setMuted(!muted);
                writePref({ muted: !muted });
              }}
            >
              {muted ? <VolumeX className="h-[18px] w-[18px]" /> : <Volume2 className="h-[18px] w-[18px]" />}
            </IconBtn>
          </div>
        </div>
      )}
    </div>
  );
}

function IconBtn({ label, onClick, children, active }: { label: string; onClick: () => void; children: React.ReactNode; active?: boolean }) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      title={label}
      className={clsx("rounded-full p-2 transition hover:bg-white/10 hover:text-white", active ? "text-gold-light" : "text-slate-300")}
    >
      {children}
    </button>
  );
}

function Equalizer() {
  return (
    <span className="flex h-3 items-end gap-[2px]" aria-hidden>
      {[0, 0.2, 0.4].map((d) => (
        <span key={d} className="eq-bar w-[2px] rounded-sm bg-current" style={{ animationDelay: `${d}s` }} />
      ))}
    </span>
  );
}
