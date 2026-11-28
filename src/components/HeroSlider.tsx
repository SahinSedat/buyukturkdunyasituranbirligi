"use client";

import clsx from "clsx";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import type { SiteSettings } from "@/lib/types";

/** Ana sayfa giriş alanı: 1. slayt dernek kimliği, diğerleri panelden eklenen slaytlar. */
export default function HeroSlider({ s }: { s: SiteSettings }) {
  const extra = (s.heroSlides || []).filter((x) => x.image || x.title);
  const count = 1 + extra.length;
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);

  const go = useCallback((d: number) => setI((x) => (x + d + count) % count), [count]);

  useEffect(() => {
    if (count < 2 || paused) return;
    const t = setInterval(() => go(1), 7000);
    return () => clearInterval(t);
  }, [count, paused, go]);

  return (
    <section
      className="relative isolate overflow-hidden border-b border-white/10"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="relative h-[480px] sm:h-[560px] lg:h-[600px]">
        {/* 1. slayt: dernek kimliği */}
        <div className={clsx("absolute inset-0 transition-opacity duration-1000", i === 0 ? "opacity-100" : "pointer-events-none opacity-0")}>
          <BrandSlide s={s} />
        </div>
        {extra.map((sl, k) => (
          <div key={k} className={clsx("absolute inset-0 transition-opacity duration-1000", i === k + 1 ? "opacity-100" : "pointer-events-none opacity-0")}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {sl.image && <img src={sl.image} alt="" className="absolute inset-0 h-full w-full object-cover" />}
            <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/50 to-navy-950/20" />
            <div className="relative mx-auto flex h-full max-w-5xl flex-col items-center justify-end px-6 pb-20 text-center">
              {sl.title && <h2 className="gold-text font-display text-3xl font-bold sm:text-5xl">{sl.title}</h2>}
              {sl.text && <p className="mt-4 max-w-2xl text-lg text-slate-200">{sl.text}</p>}
              {sl.link && (
                <Link href={sl.link} className="btn-red mt-6">
                  Devamını oku
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>

      {count > 1 && (
        <>
          <button onClick={() => go(-1)} aria-label="Önceki" className="absolute left-4 top-1/2 z-10 -translate-y-1/2 rounded-full bg-black/40 p-3 text-white backdrop-blur hover:bg-black/60 sm:left-6">
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button onClick={() => go(1)} aria-label="Sonraki" className="absolute right-4 top-1/2 z-10 -translate-y-1/2 rounded-full bg-black/40 p-3 text-white backdrop-blur hover:bg-black/60 sm:right-6">
            <ChevronRight className="h-5 w-5" />
          </button>
          <div className="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 gap-2">
            {Array.from({ length: count }).map((_, k) => (
              <button
                key={k}
                aria-label={`Slayt ${k + 1}`}
                onClick={() => setI(k)}
                className={clsx("h-2 rounded-full transition-all", k === i ? "w-7 bg-turk-red" : "w-2 bg-white/70 hover:bg-white")}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}

function BrandSlide({ s }: { s: SiteSettings }) {
  return (
    <div className="absolute inset-0 bg-navy-950">
      <div className="twinkle absolute inset-0 opacity-70" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_50%_60%_at_50%_45%,rgba(37,63,130,0.55),transparent)]" />
      {/* Sol: bayrak ve bozkurt, Sağ: Türk dünyası haritası ve şehir */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/img/hero-left.jpg" alt="" className="mask-fade-right absolute bottom-0 left-0 h-full w-[60%] object-cover object-left opacity-40 sm:w-[48%] sm:opacity-90 lg:w-[40%]" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/img/hero-right.jpg" alt="" className="mask-fade-left absolute bottom-0 right-0 h-full w-[60%] object-cover object-right opacity-40 sm:w-[48%] sm:opacity-90 lg:w-[40%]" />
      <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-navy-950 to-transparent" />

      <div className="relative flex h-full flex-col items-center justify-center px-4 pb-10 text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={s.logoURL || "/logo.jpg"}
          alt={`${s.name} logosu`}
          className="h-36 w-36 rounded-full shadow-[0_0_60px_rgba(215,31,38,0.35)] sm:h-44 sm:w-44 lg:h-52 lg:w-52"
        />
        {s.namePrefix && (
          <div className="mt-5 font-display text-xl font-bold tracking-wide text-white drop-shadow-lg min-[400px]:text-2xl sm:text-4xl lg:text-5xl">
            {s.namePrefix.toLocaleUpperCase("tr-TR")}
          </div>
        )}
        <h1 className="gold-text font-display text-[2rem] font-extrabold leading-tight min-[400px]:text-4xl drop-shadow-[0_4px_20px_rgba(0,0,0,0.6)] sm:text-6xl lg:text-7xl">
          {s.name.toLocaleUpperCase("tr-TR")}
        </h1>
        {s.nameSuffix && (
          <div className="mt-2 flex items-center gap-4 font-display text-base tracking-[0.5em] text-white sm:text-2xl sm:tracking-[0.6em]">
            <span className="hidden h-px w-16 bg-white/70 sm:block" />
            {s.nameSuffix.toLocaleUpperCase("tr-TR")}
            <span className="hidden h-px w-16 bg-white/70 sm:block" />
          </div>
        )}
        {s.slogan && (
          <div className="relative mt-4">
            <p className="font-script text-2xl font-bold text-white min-[400px]:text-3xl sm:text-4xl">{s.slogan}</p>
            <svg viewBox="0 0 300 14" className="absolute -bottom-3 left-1/2 w-3/4 -translate-x-1/2" aria-hidden>
              <path d="M5 9 C 80 2, 200 2, 295 7" stroke="#d71f26" strokeWidth="3.5" fill="none" strokeLinecap="round" />
            </svg>
          </div>
        )}
      </div>
    </div>
  );
}
