"use client";

import clsx from "clsx";
import { ChevronDown, House, LayoutDashboard, Menu, Search, User, UserPlus, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import type { SiteSettings } from "@/lib/types";

type NavItem = { label: string; href: string; children?: { label: string; href: string }[] };

export default function SiteHeader({ s }: { s: SiteSettings }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isStaff, loading } = useAuth();
  const [open, setOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const [q, setQ] = useState("");

  useEffect(() => {
    setOpen(false);
    setSearching(false);
  }, [pathname]);

  const nav: NavItem[] = [
    { label: "Ana Sayfa", href: "/" },
    {
      label: "Derneğimiz",
      href: "/dernegimiz",
      children: [
        { label: "Hakkımızda", href: "/dernegimiz" },
        { label: "Faaliyetlerimiz", href: "/faaliyetler" },
        { label: "Yazarlarımız", href: "/dernegimiz#ekibimiz" },
        { label: "Galeri", href: "/galeri" },
        { label: "Anketler", href: "/anket" },
      ],
    },
    {
      label: "Türk Dünyası",
      href: "/makaleler?kategori=T%C3%BCrk%20D%C3%BCnyas%C4%B1",
      children: s.categories.map((c) => ({ label: c, href: `/makaleler?kategori=${encodeURIComponent(c)}` })),
    },
    { label: "Makaleler", href: "/makaleler" },
    { label: "Etkinlikler", href: "/etkinlikler" },
    {
      label: "Üyelik",
      href: "/uyelik",
      children: [
        { label: "Üyelik Başvurusu", href: "/uyelik" },
        { label: "Üyelik Sorgulama", href: "/uyelik-sorgula" },
        ...(s.paymentsEnabled ? [{ label: "Aidat ve Bağış", href: "/bagis" }] : []),
        { label: "Dernek Tüzüğü", href: "/sayfa/tuzuk" },
      ],
    },
    { label: "İletişim", href: "/iletisim" },
  ];

  const account = !loading && user;
  const accountHref = isStaff ? "/panel" : "/hesabim";
  const accountLabel = isStaff ? "Panel" : "Hesabım";

  const isActive = (href: string) => {
    const path = href.split("?")[0];
    return path === "/" ? pathname === "/" : pathname.startsWith(path);
  };

  function search(e: React.FormEvent) {
    e.preventDefault();
    if (q.trim()) router.push(`/makaleler?q=${encodeURIComponent(q.trim())}`);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-navy-950/85 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-[1400px] items-center gap-4 px-4 sm:px-6 lg:h-24">
        <Link href="/" className="flex min-w-0 shrink-0 items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={s.logoURL || "/logo.jpg"} alt={s.name} className="h-14 w-14 shrink-0 rounded-full shadow-lg shadow-black/40 lg:h-[72px] lg:w-[72px]" />
          <div className="min-w-0 leading-none">
            {s.namePrefix && <div className="font-display text-[11px] font-semibold tracking-wide text-white sm:text-sm">{s.namePrefix.toLocaleUpperCase("tr-TR")}</div>}
            <div className="gold-text font-display text-lg font-bold sm:text-2xl">{s.name.toLocaleUpperCase("tr-TR")}</div>
            {s.nameSuffix && <div className="mt-1 font-display text-[10px] tracking-[0.5em] text-slate-300 sm:text-xs">{s.nameSuffix.toLocaleUpperCase("tr-TR")}</div>}
          </div>
        </Link>

        <div className="mx-2 hidden h-12 w-px bg-white/15 xl:block" />

        <nav className="hidden flex-1 items-center gap-1 xl:flex">
          {nav.map((n) => (
            <div key={n.label} className="group relative">
              <Link
                href={n.href}
                className={clsx(
                  "relative flex items-center gap-1.5 whitespace-nowrap px-2.5 py-3 text-[15px] font-medium transition",
                  isActive(n.href) ? "text-white" : "text-slate-300 hover:text-white",
                )}
              >
                {n.href === "/" && <House className="h-4 w-4" />}
                {n.label}
                {n.children && <ChevronDown className="h-3.5 w-3.5 opacity-70" />}
                {isActive(n.href) && <span className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded bg-turk-red" />}
              </Link>
              {n.children && n.children.length > 0 && (
                <div className="invisible absolute left-0 top-full z-50 min-w-52 translate-y-1 rounded-xl border border-white/10 bg-navy-900 p-2 opacity-0 shadow-2xl transition group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                  {n.children.map((c) => (
                    <Link key={c.href} href={c.href} className="block rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-white/5 hover:text-white">
                      {c.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2 xl:ml-0">
          <button className="rounded-lg p-2.5 text-slate-200 hover:bg-white/5" aria-label="Ara" onClick={() => setSearching((v) => !v)}>
            <Search className="h-5 w-5" />
          </button>
          {account ? (
            <Link href={accountHref} className="btn-red hidden sm:inline-flex">
              {isStaff ? <LayoutDashboard className="h-4 w-4" /> : <User className="h-4 w-4" />} {accountLabel}
            </Link>
          ) : (
            <>
              <Link href="/giris" className="btn-ghost-light hidden md:inline-flex" title="Üye Girişi">
                <User className="h-4 w-4" /> <span className="2xl:inline xl:hidden">Üye Girişi</span>
              </Link>
              <Link href="/kayit" className="btn-red hidden sm:inline-flex">
                <UserPlus className="h-4 w-4" /> Üye Ol
              </Link>
            </>
          )}
          <button className="rounded-lg p-2.5 text-white hover:bg-white/5 xl:hidden" aria-label="Menü" onClick={() => setOpen(true)}>
            <Menu className="h-6 w-6" />
          </button>
        </div>
      </div>

      {searching && (
        <form onSubmit={search} className="border-t border-white/10 bg-navy-900/95">
          <div className="mx-auto flex max-w-3xl gap-2 px-4 py-3">
            <input autoFocus className="input-dark" placeholder="Makalelerde ara..." value={q} onChange={(e) => setQ(e.target.value)} />
            <button className="btn-red">Ara</button>
          </div>
        </form>
      )}

      {open && (
        <div className="fixed inset-0 z-50 xl:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 right-0 flex w-80 max-w-[85vw] flex-col overflow-y-auto bg-navy-900 p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={s.logoURL || "/logo.jpg"} alt="" className="h-12 w-12 rounded-full" />
              <button className="rounded-lg p-2 text-slate-300 hover:bg-white/5" onClick={() => setOpen(false)} aria-label="Kapat">
                <X className="h-6 w-6" />
              </button>
            </div>
            {nav.map((n) => (
              <div key={n.label} className="border-b border-white/5 py-1">
                <Link href={n.href} className={clsx("block rounded-lg px-3 py-2.5 font-medium", isActive(n.href) ? "text-gold-light" : "text-slate-200")}>
                  {n.label}
                </Link>
                {n.children?.map((c) => (
                  <Link key={c.href} href={c.href} className="block rounded-lg px-6 py-1.5 text-sm text-slate-400 hover:text-white">
                    {c.label}
                  </Link>
                ))}
              </div>
            ))}
            <div className="mt-5 grid gap-2">
              {account ? (
                <Link href={accountHref} className="btn-red">
                  <User className="h-4 w-4" /> {accountLabel}
                </Link>
              ) : (
                <>
                  <Link href="/giris" className="btn-ghost-light">
                    <User className="h-4 w-4" /> Üye Girişi
                  </Link>
                  <Link href="/kayit" className="btn-red">
                    <UserPlus className="h-4 w-4" /> Üye Ol
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
