"use client";

import clsx from "clsx";
import { ImagePlus, Loader2, X } from "lucide-react";
import { useRef, useState } from "react";
import { uploadImage } from "@/lib/upload";

type Props = {
  value: string;
  onChange: (url: string) => void;
  uid: string;
  folder?: "uploads" | "site";
  shape?: "wide" | "round" | "square" | "portrait";
  label?: string;
};

export default function ImageField({ value, onChange, uid, folder = "uploads", shape = "wide", label = "Bilgisayarınızdan görsel seçin" }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function pick(file?: File) {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const { url } = await uploadImage(file, uid, { folder });
      onChange(url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Yükleme başarısız.");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  const box = {
    wide: "aspect-[16/9] w-full rounded-xl",
    round: "h-28 w-28 rounded-full",
    square: "h-24 w-24 rounded-xl",
    portrait: "aspect-[3/4] w-36 rounded-xl",
  }[shape];

  return (
    <div>
      <div
        className={clsx(
          "group relative flex cursor-pointer items-center justify-center overflow-hidden border-2 border-dashed border-slate-300 bg-slate-50 transition hover:border-brand",
          box,
        )}
        onClick={() => !busy && input.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          pick(e.dataTransfer.files?.[0]);
        }}
      >
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="flex flex-col items-center gap-1 px-3 text-center text-sm text-slate-500">
            <ImagePlus className="h-6 w-6" />
            {(shape === "wide" || shape === "portrait") && <span className="text-xs">{shape === "portrait" ? "Fotoğraf yükleyin" : label}</span>}
          </div>
        )}
        {busy && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/70">
            <Loader2 className="h-6 w-6 animate-spin text-brand" />
          </div>
        )}
        {value && !busy && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onChange("");
            }}
            className="absolute right-2 top-2 rounded-full bg-white/90 p-1 text-slate-600 opacity-0 shadow transition group-hover:opacity-100"
            title="Görseli kaldır"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
      <input ref={input} type="file" accept="image/*" hidden onChange={(e) => pick(e.target.files?.[0])} />
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
