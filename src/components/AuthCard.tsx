"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { Logo } from "./ui";

export default function AuthCard({ title, desc, children }: { title: string; desc?: string; children: React.ReactNode }) {
  const { settings } = useAuth();
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-brand-soft via-white to-gold-soft px-4 py-10">
      <div className="w-full max-w-md">
        <Link href="/" className="mb-6 flex items-center justify-center gap-3">
          <Logo src={settings.logoURL} size={44} />
          <div>
            <div className="font-semibold text-slate-900">{settings.name}</div>
            <div className="text-xs text-slate-500">Yönetim Paneli</div>
          </div>
        </Link>
        <div className="card p-6 shadow-sm sm:p-8">
          <h1 className="text-xl font-semibold text-slate-900">{title}</h1>
          {desc && <p className="mt-1 text-sm text-slate-500">{desc}</p>}
          <div className="mt-6">{children}</div>
        </div>
      </div>
    </div>
  );
}
