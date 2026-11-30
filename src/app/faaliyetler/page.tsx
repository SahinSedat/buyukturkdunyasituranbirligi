import { HandHeart } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageBanner, PublicShell } from "@/components/SiteChrome";
import { getPage, getSettings } from "@/lib/public";
import { cleanHtml } from "@/lib/sanitize";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Faaliyetlerimiz" };

export default async function ActivitiesPage() {
  const s = await getSettings();
  const p = await getPage("faaliyetler", s);
  return (
    <PublicShell s={s}>
      <PageBanner eyebrow="Derneğimiz" title={p.title} desc={s.slogan} />
      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-12">
        <article className="article-body" dangerouslySetInnerHTML={{ __html: cleanHtml(p.content) }} />
        {s.paymentsEnabled && (
        <div className="gold-border mt-12 flex flex-col items-center gap-4 rounded-2xl bg-navy-900/80 p-6 text-center sm:flex-row sm:text-left">
          <HandHeart className="h-10 w-10 shrink-0 text-turk-red" />
          <p className="flex-1 text-slate-300">Faaliyetlerimizin sürmesi bağışçılarımız ve üyelerimizin desteğiyle mümkün oluyor.</p>
          <Link href="/bagis" className="btn-red shrink-0">
            Bağış yap
          </Link>
        </div>
        )}
      </main>
    </PublicShell>
  );
}
