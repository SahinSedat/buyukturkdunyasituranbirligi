import type { Metadata } from "next";
import { PageBanner, PortraitCard, PublicShell } from "@/components/SiteChrome";
import { getAllProfiles, getSettings } from "@/lib/public";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Yazarlarımız",
  description: "Türk dünyasının kültürü, tarihi ve geleceği üzerine yazan yazar ve editörlerimiz.",
  alternates: { canonical: "/yazarlar" },
};

export default async function AuthorsPage() {
  const [s, profiles] = await Promise.all([getSettings(), getAllProfiles()]);
  const authors = profiles.filter((p) => p.name).sort((a, b) => a.name.localeCompare(b.name, "tr"));
  return (
    <PublicShell s={s}>
      <PageBanner eyebrow="Yayın ekibimiz" title="Yazarlarımız" desc="Türk dünyasının kültürü, tarihi ve geleceği üzerine kalem oynatan yazar ve editörlerimiz." />
      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        {authors.length === 0 ? (
          <p className="text-center text-slate-400">Yakında burada yazarlarımızı tanıyacaksınız.</p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
            {authors.map((p) => (
              <PortraitCard key={p.id} name={p.name} title={p.title} photoURL={p.photoURL} href={`/yazar/${p.id}`} />
            ))}
          </div>
        )}
      </main>
    </PublicShell>
  );
}
