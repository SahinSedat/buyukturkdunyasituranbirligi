import type { Metadata } from "next";
import { PollCard } from "@/components/PublicUI";
import { PageBanner, PublicShell } from "@/components/SiteChrome";
import { getActivePolls, getSettings } from "@/lib/public";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Anketler" };

export default async function PollsPage() {
  const [s, polls] = await Promise.all([getSettings(), getActivePolls()]);
  return (
    <PublicShell s={s}>
      <PageBanner eyebrow="Görüşünüz önemli" title="Anketler" />
      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-12">
        {polls.length === 0 ? (
          <p className="py-16 text-center text-slate-400">Şu anda açık anket bulunmuyor.</p>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {polls.map((p) => (
              <PollCard key={p.id} poll={p} />
            ))}
          </div>
        )}
      </main>
    </PublicShell>
  );
}
