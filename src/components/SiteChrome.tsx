import { Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { fmtDate } from "@/lib/format";
import type { Article, Profile, SiteSettings, Social } from "@/lib/types";
import { SOCIAL_FIELDS } from "@/lib/types";
import { CookieBanner, CookieSettingsLink } from "./PublicUI";
import { brandColor, SocialIcon } from "./SocialIcon";
import SiteHeader from "./SiteHeader";
import { Avatar } from "./ui";

/** Herkese açık sayfaların ortak iskeleti (koyu tema) */
export function PublicShell({ s, children }: { s: SiteSettings; children: React.ReactNode }) {
  return (
    <div className="site flex flex-col">
      <SiteHeader s={s} />
      <div className="flex-1">{children}</div>
      <SiteFooter s={s} />
      <CookieBanner />
    </div>
  );
}

/** İç sayfa başlık bandı */
export function PageBanner({ title, desc, eyebrow }: { title: string; desc?: string; eyebrow?: string }) {
  return (
    <div className="relative overflow-hidden border-b border-white/10">
      <div className="twinkle absolute inset-0 opacity-50" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_80%_at_50%_0%,rgba(37,63,130,0.5),transparent)]" />
      <div className="relative mx-auto max-w-6xl px-4 py-14 text-center sm:px-6 sm:py-16">
        {eyebrow && <div className="mb-2 text-xs font-semibold uppercase tracking-[0.3em] text-turk-red">{eyebrow}</div>}
        <h1 className="gold-text font-display text-3xl font-bold sm:text-5xl">{title}</h1>
        {desc && <p className="mx-auto mt-4 max-w-2xl text-slate-300">{desc}</p>}
        <Ornament className="mx-auto mt-6" />
      </div>
    </div>
  );
}

export function Ornament({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 16" className={`h-4 w-48 ${className}`} aria-hidden>
      <path d="M0 8 H80 M120 8 H200" stroke="#c9a227" strokeOpacity=".6" strokeWidth="1" />
      <g transform="translate(100 8)" fill="#c9a227">
        <rect x="-5" y="-5" width="10" height="10" />
        <rect x="-5" y="-5" width="10" height="10" transform="rotate(45)" />
      </g>
      <circle cx="86" cy="8" r="1.8" fill="#c9a227" />
      <circle cx="114" cy="8" r="1.8" fill="#c9a227" />
    </svg>
  );
}

export function SectionTitle({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">{children}</h2>
      {action}
    </div>
  );
}

export function SocialLinks({ social, className = "" }: { social?: Social; className?: string }) {
  const items = SOCIAL_FIELDS.filter((f) => social?.[f.key]);
  if (!items.length) return null;
  return (
    <div className={`flex flex-wrap gap-2.5 ${className}`}>
      {items.map((f) => (
        <a
          key={f.key}
          href={social![f.key]}
          target="_blank"
          rel="noopener noreferrer"
          title={f.label}
          aria-label={f.label}
          style={{ "--brand": brandColor(f.key) } as React.CSSProperties}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-slate-300 transition hover:-translate-y-0.5 hover:border-[var(--brand)] hover:text-[var(--brand)]"
        >
          <SocialIcon name={f.key} className="h-[18px] w-[18px]" />
        </a>
      ))}
    </div>
  );
}

export function SiteFooter({ s }: { s: SiteSettings }) {
  const links = [
    ["Derneğimiz", "/dernegimiz"],
    ["Faaliyetlerimiz", "/faaliyetler"],
    ["Makaleler", "/makaleler"],
    ["Etkinlikler", "/etkinlikler"],
    ["Galeri", "/galeri"],
    ["Anketler", "/anket"],
    ["Üyelik Başvurusu", "/uyelik"],
    ["Üyelik Sorgulama", "/uyelik-sorgula"],
    ...(s.paymentsEnabled ? [["Aidat ve Bağış", "/bagis"]] : []),
    ["İletişim", "/iletisim"],
  ];
  const legal = [
    ["Dernek Tüzüğü", "/sayfa/tuzuk"],
    ["KVKK Aydınlatma Metni", "/sayfa/kvkk"],
    ["Kullanıcı Sözleşmesi", "/sayfa/kullanici-sozlesmesi"],
    ["Çerez Politikası", "/sayfa/cerez-politikasi"],
  ];
  return (
    <footer className="mt-24 border-t border-gold/30 bg-navy-950">
      <div className="mx-auto grid max-w-[1400px] gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={s.logoURL || "/logo.jpg"} alt="" className="h-20 w-20 rounded-full" />
            <div className="leading-tight">
              <div className="font-display text-sm font-semibold text-white">{s.namePrefix.toLocaleUpperCase("tr-TR")}</div>
              <div className="gold-text font-display text-2xl font-bold">{s.name.toLocaleUpperCase("tr-TR")}</div>
              <div className="font-display text-xs tracking-[0.5em] text-slate-400">{s.nameSuffix.toLocaleUpperCase("tr-TR")}</div>
            </div>
          </div>
          <p className="mt-5 font-script text-2xl text-white">{s.slogan}</p>
          <SocialLinks social={s.social} className="mt-5" />
        </div>
        <div>
          <h3 className="mb-4 font-display text-sm font-bold tracking-widest text-gold-light">BAĞLANTILAR</h3>
          <ul className="grid grid-cols-2 gap-2 text-sm">
            {links.map(([l, h]) => (
              <li key={h}>
                <Link href={h} className="text-slate-400 transition hover:text-white">
                  {l}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="mb-4 font-display text-sm font-bold tracking-widest text-gold-light">İLETİŞİM</h3>
          <ul className="space-y-3 text-sm text-slate-400">
            {s.address && (
              <li className="flex gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-turk-red" />
                <span className="whitespace-pre-line">{s.address}</span>
              </li>
            )}
            {s.phone && (
              <li className="flex gap-2">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-turk-red" /> {s.phone}
              </li>
            )}
            {s.email && (
              <li className="flex gap-2">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-turk-red" />
                <a href={`mailto:${s.email}`} className="hover:text-white">
                  {s.email}
                </a>
              </li>
            )}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/5 px-4 py-5 text-center text-xs text-slate-500">
        <div className="mb-2 flex flex-wrap justify-center gap-x-4 gap-y-1">
          {legal.map(([l, h]) => (
            <Link key={h} href={h} className="hover:text-slate-300">
              {l}
            </Link>
          ))}
          <CookieSettingsLink />
        </div>
        © {new Date().getFullYear()} {s.officialName || `${s.namePrefix} ${s.name} ${s.nameSuffix}`} · Tüm hakları saklıdır
      </div>
    </footer>
  );
}

export function ArticleCard({ a, author }: { a: Article; author?: Profile }) {
  return (
    <Link href={`/makale/${a.slug}`} className="panel-dark group flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:border-gold/50">
      <div className="aspect-[16/9] overflow-hidden bg-navy-800">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {a.coverURL && <img src={a.coverURL} alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />}
      </div>
      <div className="flex flex-1 flex-col p-5">
        {a.category && <div className="text-xs font-semibold uppercase tracking-wider text-turk-red">{a.category}</div>}
        <h3 className="mt-1.5 font-display text-lg font-bold leading-snug text-white group-hover:text-gold-light">{a.title}</h3>
        {a.summary && <p className="mt-2 line-clamp-3 text-sm text-slate-400">{a.summary}</p>}
        <div className="mt-auto flex items-center gap-2 pt-4 text-xs text-slate-400">
          <Avatar src={author?.photoURL} name={author?.name} size={26} />
          <span className="truncate">{author?.name}</span>
          <span>· {fmtDate(a.publishAt)}</span>
        </div>
      </div>
    </Link>
  );
}
