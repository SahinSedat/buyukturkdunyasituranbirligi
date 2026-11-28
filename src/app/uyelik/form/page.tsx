"use client";

import { ArrowLeft, Printer } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { EMPTY_MEMBER_FORM } from "@/lib/types";
import { fileUrl } from "@/lib/upload";

/** Yazdırılabilir "Üye Giriş Talepnamesi" — giriş yapmış kişinin bilgileriyle dolu; ?bos=1 ile boş */
export default function PrintableForm() {
  const { member, settings, loading } = useAuth();
  const [blank, setBlank] = useState(false);
  const [photo, setPhoto] = useState("");

  useEffect(() => setBlank(new URLSearchParams(window.location.search).has("bos")), []);
  useEffect(() => {
    if (!blank && member?.photoPath) fileUrl(member.photoPath).then(setPhoto).catch(() => {});
  }, [blank, member?.photoPath]);

  const m = blank || !member ? null : member;
  const f = { ...EMPTY_MEMBER_FORM, ...(m?.form || {}) };
  const year = new Date().getFullYear();

  const rows: [string, string][] = [
    ["T.C. Kimlik No", f.tc],
    ["Adı ve Soyadı", m?.name || ""],
    ["Baba - Ana Adı", f.parents],
    ["Doğum Yeri ve Tarihi", f.birthPlaceDate],
    ["Mesleği", f.job],
    ["Tahsili", f.education],
    ["Telefonu", m?.phone || ""],
    ["Kan Grubu", f.blood],
    ["E-mail", m?.email || ""],
    ["Ev Adresi", f.homeAddress],
    ["İş Adresi", f.workAddress],
  ];

  return (
    <div className="min-h-screen bg-slate-200 py-6 print:bg-white print:py-0">
      <style>{`@page { size: A4; margin: 10mm; } @media print { .no-print { display: none !important; } body { background: white; } }`}</style>

      <div className="no-print mx-auto mb-4 flex max-w-[210mm] flex-wrap items-center justify-between gap-2 px-4">
        <Link href="/hesabim" className="btn-outline">
          <ArrowLeft className="h-4 w-4" /> Geri
        </Link>
        <div className="flex flex-wrap gap-2">
          {settings.membershipFormURL && (
            <a href={settings.membershipFormURL} target="_blank" className="btn-outline">
              Derneğin resmi formu (PDF)
            </a>
          )}
          <button className="btn-primary" onClick={() => window.print()}>
            <Printer className="h-4 w-4" /> Yazdır / PDF olarak kaydet
          </button>
        </div>
        {!loading && !member && !blank && (
          <p className="w-full text-sm text-slate-600">Giriş yapmadığınız için boş form gösteriliyor. Bilgilerinizle dolu form için önce giriş yapın.</p>
        )}
      </div>

      <div className="mx-auto max-w-[210mm] bg-white p-[12mm] text-black shadow-xl print:max-w-none print:p-0 print:shadow-none">
        <div className="rounded-sm border-[3px] border-double border-black p-6 sm:p-8">
          <h1 className="text-center text-[15px] font-extrabold uppercase leading-snug sm:text-lg">{settings.officialName}</h1>
          <h2 className="mt-1 text-center text-base font-bold underline">ÜYE GİRİŞ TALEPNAMESİ</h2>

          <div className="mt-6 space-y-2 text-justify text-[13px] font-semibold leading-relaxed sm:text-sm">
            <p className="indent-10">
              5253 Sayılı Dernekler Kanunu ve Tüzüğünüze göre Derneğinize Asil üye olmamda yasal olarak sakıncalı bir yanım yoktur.
            </p>
            <p className="indent-10">
              Yönetim kurulunuzca da olumlu karşılandığı takdirde Asil üye olmak istiyorum. Açık kimliğimi aşağıya kendi beyanıma göre doldurup tüzüğünüze de
              yazılı giriş aidatı yıllık ödentiyi ödemeyi taahhüt edip Asil üyeliğimin kabulünü arz ederim.
            </p>
          </div>

          <div className="mt-4 text-right text-sm font-bold">
            <div>....../....../{year}</div>
            <div className="mt-1 pr-6">İMZA</div>
            <div className="mt-8" />
          </div>

          <h3 className="mt-2 text-center text-lg font-extrabold tracking-[0.4em]">KİMLİĞİM</h3>

          <div className="mt-4 flex gap-4">
            <table className="w-full border-collapse text-[13px]">
              <tbody>
                {rows.map(([k, v]) => (
                  <tr key={k}>
                    <td className="w-[38%] whitespace-nowrap py-1.5 pr-2 align-top font-semibold">{k}</td>
                    <td className="py-1.5 align-top">
                      <span className="block min-h-[1.4em] border-b border-dotted border-black pb-0.5">: {v}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="hidden h-[40mm] w-[32mm] shrink-0 items-center justify-center border border-dotted border-black text-center text-[10px] text-slate-500 sm:flex print:flex">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {photo ? <img src={photo} alt="" className="h-full w-full object-cover" /> : "Fotoğraf"}
            </div>
          </div>

          <div className="mt-8 border-t border-dotted border-black pt-3 text-center text-sm font-bold tracking-wider">
            (Bu bölüm yönetim kurulu tarafından doldurulacaktır.)
          </div>
          <div className="mt-6 text-right text-sm font-bold">Üyelik sıra no : ..................</div>
          <p className="mt-6 text-[13px] font-semibold leading-relaxed">
            Yukarıdaki açık kimliği yazılı bulunan kişinin üyelik müracaatı ........./........../{year} tarih ve {year} / ........ karar sayı numarası ile kabul
            edilmiş kendisine üyeliğinin kabulü hakkında bilgi verilmiştir.
          </p>
          <div className="mt-8 text-right text-sm font-bold leading-6">
            <div>Yönetim Kurulu Adına</div>
            <div>Dernek Başkanı</div>
            <div className="uppercase">{settings.presidentName}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
