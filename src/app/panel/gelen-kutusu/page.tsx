"use client";

import clsx from "clsx";
import { collection, deleteDoc, doc, onSnapshot, orderBy, query, updateDoc } from "firebase/firestore";
import { Mail, MapPin, Phone, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import AdminOnly from "@/components/AdminOnly";
import { Badge, Empty, PageHeader, Spinner } from "@/components/ui";
import { db } from "@/lib/firebase";
import { fmtDate } from "@/lib/format";
import type { InboxItem } from "@/lib/types";

export default function InboxPage() {
  return (
    <AdminOnly>
      <Inbox />
    </AdminOnly>
  );
}

function Inbox() {
  const [items, setItems] = useState<InboxItem[] | null>(null);
  const [tab, setTab] = useState<"all" | "membership" | "contact">("all");
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(
    () =>
      onSnapshot(query(collection(db, "inbox"), orderBy("createdAt", "desc")), (s) =>
        setItems(s.docs.map((d) => ({ ...(d.data() as InboxItem), id: d.id }))),
      ),
    [],
  );

  if (!items) return <Spinner />;
  const list = items.filter((i) => tab === "all" || i.kind === tab);
  const unread = items.filter((i) => !i.read).length;

  function toggle(i: InboxItem) {
    setOpenId(openId === i.id ? null : i.id);
    if (!i.read) updateDoc(doc(db, "inbox", i.id), { read: true });
  }

  return (
    <div>
      <PageHeader title="Gelen Kutusu" desc={`Üyelik başvuruları ve iletişim mesajları · ${unread} okunmamış`} />
      <div className="mb-4 flex max-w-full gap-1 overflow-x-auto rounded-xl bg-slate-100 p-1 sm:w-fit">
        {(
          [
            ["all", "Tümü"],
            ["membership", "Üyelik başvuruları"],
            ["contact", "Mesajlar"],
          ] as const
        ).map(([k, l]) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            className={clsx("whitespace-nowrap rounded-lg px-3 py-1.5 text-sm", tab === k ? "bg-white font-medium shadow-sm" : "text-slate-600")}
          >
            {l}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <Empty>Henüz kayıt yok.</Empty>
      ) : (
        <div className="card divide-y divide-slate-100">
          {list.map((i) => (
            <div key={i.id}>
              <button onClick={() => toggle(i)} className="flex w-full items-center gap-3 px-5 py-4 text-left hover:bg-slate-50">
                <span className={clsx("h-2 w-2 shrink-0 rounded-full", i.read ? "bg-transparent" : "bg-brand")} />
                <div className="min-w-0 flex-1">
                  <div className={clsx("truncate text-slate-900", !i.read && "font-semibold")}>{i.name}</div>
                  <div className="truncate text-xs text-slate-500">{i.message || i.email}</div>
                </div>
                {i.kind === "membership" ? <Badge className="bg-gold-soft text-amber-800">Üyelik</Badge> : <Badge>Mesaj</Badge>}
                <span className="hidden w-28 text-right text-xs text-slate-400 sm:block">{fmtDate(i.createdAt)}</span>
              </button>
              {openId === i.id && (
                <div className="space-y-3 bg-slate-50 px-5 py-4 text-sm sm:pl-10">
                  <div className="flex flex-wrap gap-x-5 gap-y-1 text-slate-600">
                    <a href={`mailto:${i.email}`} className="inline-flex items-center gap-1 text-brand hover:underline">
                      <Mail className="h-4 w-4" /> {i.email}
                    </a>
                    {i.phone && (
                      <a href={`tel:${i.phone}`} className="inline-flex items-center gap-1 hover:underline">
                        <Phone className="h-4 w-4" /> {i.phone}
                      </a>
                    )}
                    {i.city && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-4 w-4" /> {i.city}
                      </span>
                    )}
                    <span className="text-slate-400">{fmtDate(i.createdAt, true)}</span>
                  </div>
                  {i.message && <p className="whitespace-pre-line text-slate-800">{i.message}</p>}
                  <div className="flex gap-2">
                    <a href={`mailto:${i.email}`} className="btn-primary">
                      Yanıtla
                    </a>
                    <button className="btn-danger" onClick={() => confirm("Kayıt silinsin mi?") && deleteDoc(doc(db, "inbox", i.id))}>
                      <Trash2 className="h-4 w-4" /> Sil
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
