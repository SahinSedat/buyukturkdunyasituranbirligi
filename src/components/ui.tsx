import clsx from "clsx";
import { initials } from "@/lib/format";
import { STATUS_LABEL, type ArticleStatus } from "@/lib/types";

/** Logo yüklenmemişse kullanılan sekiz köşeli yıldız amblemi */
export function Logo({ src, size = 36 }: { src?: string; size?: number }) {
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="Logo" width={size} height={size} className="shrink-0 rounded-full object-contain" style={{ width: size, height: size }} />;
  }
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden>
      <rect width="40" height="40" rx="10" fill="#0e7c86" />
      <g transform="translate(20 20)" fill="#c9a227">
        <rect x="-9" y="-9" width="18" height="18" />
        <rect x="-9" y="-9" width="18" height="18" transform="rotate(45)" />
      </g>
      <circle cx="20" cy="20" r="4.5" fill="#0e7c86" />
    </svg>
  );
}

export function Avatar({ src, name, size = 40, className }: { src?: string; name?: string; size?: number; className?: string }) {
  const style = { width: size, height: size };
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={name || ""} style={style} className={clsx("shrink-0 rounded-full object-cover", className)} />;
  }
  return (
    <div
      style={{ ...style, fontSize: size * 0.38 }}
      className={clsx("flex shrink-0 items-center justify-center rounded-full bg-brand-soft font-semibold text-brand", className)}
    >
      {initials(name || "")}
    </div>
  );
}

const STATUS_STYLE: Record<ArticleStatus, string> = {
  draft: "bg-slate-100 text-slate-600",
  pending: "bg-amber-50 text-amber-700",
  published: "bg-emerald-50 text-emerald-700",
  rejected: "bg-red-50 text-red-600",
};

export function StatusBadge({ status }: { status: ArticleStatus }) {
  return <Badge className={STATUS_STYLE[status]}>{STATUS_LABEL[status]}</Badge>;
}

export function Badge({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={clsx("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", className || "bg-slate-100 text-slate-600")}>
      {children}
    </span>
  );
}

export function PageHeader({ title, desc, action }: { title: string; desc?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">{title}</h1>
        {desc && <p className="mt-1 text-sm text-slate-500">{desc}</p>}
      </div>
      {action}
    </div>
  );
}

export function Notice({ kind = "info", children }: { kind?: "info" | "error" | "success" | "warn"; children: React.ReactNode }) {
  const cls = {
    info: "bg-brand-soft text-brand-dark",
    error: "bg-red-50 text-red-700",
    success: "bg-emerald-50 text-emerald-700",
    warn: "bg-amber-50 text-amber-800",
  }[kind];
  return <div className={clsx("rounded-lg px-4 py-3 text-sm", cls)}>{children}</div>;
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <div className="card px-6 py-12 text-center text-sm text-slate-500">{children}</div>;
}

export function Spinner() {
  return (
    <div className="flex justify-center py-16">
      <div className="h-7 w-7 animate-spin rounded-full border-2 border-brand/30 border-t-brand" />
    </div>
  );
}
