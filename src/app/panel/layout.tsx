"use client";

import clsx from "clsx";
import { signOut } from "firebase/auth";
import {
  BadgeCheck, CalendarDays, Contact, Landmark, Music, ExternalLink, FileText, Images, Inbox, Vote, Wallet, LayoutDashboard, LogOut, Menu, Newspaper, Settings, UserRound, Users, X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Avatar, Logo, Notice, Spinner } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { auth } from "@/lib/client";

const NAV = [
  { href: "/panel", label: "Genel Bakış", icon: LayoutDashboard },
  { href: "/panel/makaleler", label: "Makaleler", icon: Newspaper },
  { href: "/panel/etkinlikler", label: "Etkinlikler", icon: CalendarDays, admin: true },
  { href: "/panel/medya", label: "Medya Galerisi", icon: Images },
  { href: "/panel/site-uyeleri", label: "Site Üyeleri", icon: Contact, admin: true },
  { href: "/panel/uyeler", label: "Dernek Üyeleri", icon: BadgeCheck, admin: true },
  { href: "/panel/odemeler", label: "Aidat ve Bağışlar", icon: Wallet, admin: true },
  { href: "/panel/anketler", label: "Anketler", icon: Vote, admin: true },
  { href: "/panel/muzik", label: "Site Müziği", icon: Music, admin: true },
  { href: "/panel/gelen-kutusu", label: "Gelen Kutusu", icon: Inbox, admin: true },
  { href: "/panel/ekip", label: "Yayın Ekibi", icon: Users, admin: true },
  { href: "/panel/yonetim", label: "Dernek Yönetimi", icon: Landmark, admin: true },
  { href: "/panel/sayfalar", label: "Sayfalar", icon: FileText, admin: true },
  { href: "/panel/profil", label: "Profilim", icon: UserRound },
  { href: "/panel/ayarlar", label: "Site Ayarları", icon: Settings, admin: true },
];

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  const { user, account, profile, loading, isAdmin, settings } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) router.replace("/giris");
    // Panel hesabı olmayanlar giriş sayfasındaki "admin onayı bekleniyor" ekranına
    else if (!loading && user && !account) router.replace("/giris");
  }, [loading, user, account, router]);

  useEffect(() => setOpen(false), [pathname]);

  if (loading || !user || !account) return <Spinner />;

  if (!account || !account.active) {
    return (
      <div className="mx-auto max-w-md px-4 py-24">
        <div className="card space-y-4 p-6">
          <h1 className="text-lg font-semibold">{account ? "Hesabınız pasif" : "Hesabınız yetkilendirilmemiş"}</h1>
          <Notice kind="warn">
            {account
              ? "Hesabınız dernek yönetimi tarafından pasif hale getirildi. Bilgi için yönetimle iletişime geçin."
              : "Bu hesaba panel erişimi tanımlı değil. Panel, yönetici onayından sonra açılacaktır."}
          </Notice>
          <button className="btn-outline w-full" onClick={() => signOut(auth)}>
            Çıkış yap
          </button>
        </div>
      </div>
    );
  }

  const items = NAV.filter((n) => !n.admin || isAdmin);
  const active = (href: string) => (href === "/panel" ? pathname === href : pathname.startsWith(href));

  const sidebar = (
    <nav className="flex h-full flex-col">
      <div className="flex items-center gap-3 px-5 py-5">
        <Logo src={settings.logoURL} size={36} />
        <div className="min-w-0">
          <div className="truncate font-semibold text-slate-900">{settings.name}</div>
          <div className="text-xs text-slate-500">Yönetim Paneli</div>
        </div>
      </div>
      <div className="mx-5 border-t border-slate-100" />
      <ul className="flex-1 space-y-0.5 overflow-y-auto px-3 py-3">
        {items.map((n) => (
          <li key={n.href}>
            <Link
              href={n.href}
              className={clsx(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-[15px] transition",
                active(n.href) ? "bg-brand-soft font-medium text-brand-dark" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900",
              )}
            >
              <n.icon className="h-[18px] w-[18px]" />
              {n.label}
            </Link>
          </li>
        ))}
      </ul>
      <div className="space-y-0.5 border-t border-slate-100 px-3 py-3">
        <Link href="/" target="_blank" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-500 hover:bg-slate-50">
          <ExternalLink className="h-4 w-4" /> Siteyi görüntüle
        </Link>
        <button onClick={() => signOut(auth)} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-500 hover:bg-slate-50">
          <LogOut className="h-4 w-4" /> Çıkış yap
        </button>
      </div>
    </nav>
  );

  return (
    <div className="min-h-screen">
      {/* Masaüstü menü */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-slate-200 bg-white lg:block">{sidebar}</aside>

      {/* Mobil / tablet menü */}
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-slate-900/30" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 bg-white shadow-xl">
            <button className="absolute right-3 top-5 rounded-lg p-1.5 text-slate-500 hover:bg-slate-100" onClick={() => setOpen(false)}>
              <X className="h-5 w-5" />
            </button>
            {sidebar}
          </aside>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-6">
          <button className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden" onClick={() => setOpen(true)} aria-label="Menü">
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-2 lg:hidden">
            <Logo src={settings.logoURL} size={28} />
            <span className="font-semibold">{settings.name}</span>
          </div>
          <div className="flex-1" />
          <Link href="/panel/profil" className="flex items-center gap-3 rounded-full py-1 pl-3 pr-1 hover:bg-slate-50">
            <div className="hidden text-right sm:block">
              <div className="text-sm font-medium leading-tight text-slate-900">{profile?.name || user.email}</div>
              <div className="text-xs text-slate-500">{isAdmin ? "Yönetici" : "Editör"}</div>
            </div>
            <Avatar src={profile?.photoURL} name={profile?.name || user.email || ""} size={36} />
          </Link>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">{children}</main>
      </div>
    </div>
  );
}
