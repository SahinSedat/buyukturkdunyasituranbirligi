"use client";

import clsx from "clsx";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";

/** Şifre alanı: göz ikonuna basınca yazılan şifre görünür. */
export default function PasswordInput({ className, ...props }: Omit<React.InputHTMLAttributes<HTMLInputElement>, "type">) {
  const [show, setShow] = useState(false);
  const dark = String(className || "").includes("input-dark");
  return (
    <div className="relative">
      <input {...props} type={show ? "text" : "password"} className={clsx(className, "pr-11")} />
      <button
        type="button"
        tabIndex={-1}
        onClick={() => setShow((s) => !s)}
        aria-label={show ? "Şifreyi gizle" : "Şifreyi göster"}
        title={show ? "Şifreyi gizle" : "Şifreyi göster"}
        className={clsx(
          "absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-lg transition",
          dark ? "text-slate-400 hover:text-white" : "text-slate-400 hover:text-slate-700",
        )}
      >
        {show ? <EyeOff className="h-[18px] w-[18px]" /> : <Eye className="h-[18px] w-[18px]" />}
      </button>
    </div>
  );
}
