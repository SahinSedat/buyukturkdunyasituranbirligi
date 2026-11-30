import { HandHeart, Wallet } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import DonationForm from "@/components/DonationForm";
import { BankCards } from "@/components/PublicUI";
import { PageBanner, PublicShell } from "@/components/SiteChrome";
import { getSettings } from "@/lib/public";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Aidat ve Bağış" };

export default async function DonatePage() {
  const s = await getSettings();
  if (!s.paymentsEnabled) notFound();
  return (
    <PublicShell s={s}>
      <PageBanner eyebrow="Destek olun" title="Aidat ve Bağış" desc="Derneğimizin faaliyetlerine katkınız için teşekkür ederiz." />
      <main className="mx-auto grid max-w-6xl gap-10 px-4 py-10 sm:px-6 sm:py-12 lg:grid-cols-[1fr_1.15fr]">
        <div className="space-y-8">
          <section className="space-y-4">
            <h2 className="flex items-center gap-2 font-display text-xl font-bold text-white">
              <HandHeart className="h-6 w-6 text-turk-red" /> Bağış
            </h2>
            {s.donationText && <p className="whitespace-pre-line text-slate-300">{s.donationText}</p>}
            <BankCards accounts={s.bankAccounts} purpose="bagis" />
          </section>
          <section className="space-y-4">
            <h2 className="flex items-center gap-2 font-display text-xl font-bold text-white">
              <Wallet className="h-6 w-6 text-gold" /> Üyelik Aidatı
            </h2>
            <div className="flex flex-wrap gap-3 text-sm">
              {s.annualFee && (
                <span className="rounded-lg bg-white/5 px-3 py-2 text-slate-300">
                  Yıllık aidat: <strong className="text-white">{s.annualFee}</strong>
                </span>
              )}
              {s.entryFee && (
                <span className="rounded-lg bg-white/5 px-3 py-2 text-slate-300">
                  Giriş aidatı: <strong className="text-white">{s.entryFee}</strong>
                </span>
              )}
            </div>
            {s.duesText && <p className="whitespace-pre-line text-slate-300">{s.duesText}</p>}
            <BankCards accounts={s.bankAccounts} purpose="aidat" />
            <Link href="/hesabim" className="btn-ghost-light">
              Aidat dekontu yükle (üye girişi)
            </Link>
          </section>
        </div>
        <div>
          <DonationForm />
        </div>
      </main>
    </PublicShell>
  );
}
