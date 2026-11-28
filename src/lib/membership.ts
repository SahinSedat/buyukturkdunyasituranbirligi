"use client";

import { deleteDoc, doc, setDoc } from "firebase/firestore";
import { db } from "./firebase";
import type { Member } from "./types";

/** T.C. kimlik numarası algoritma kontrolü */
export function validTC(tc: string): boolean {
  if (!/^[1-9]\d{10}$/.test(tc)) return false;
  const d = tc.split("").map(Number);
  const odd = d[0] + d[2] + d[4] + d[6] + d[8];
  const even = d[1] + d[3] + d[5] + d[7];
  if ((((odd * 7 - even) % 10) + 10) % 10 !== d[9]) return false;
  return d.slice(0, 10).reduce((a, b) => a + b, 0) % 10 === d[10];
}

/** Üyelik sorgulama anahtarı: üye no + T.C. bilinmeden kayıt bulunamaz. */
export async function verifyKey(memberNo: number | string, tc: string): Promise<string> {
  const data = new TextEncoder().encode(`${String(memberNo).trim()}|${tc.trim()}`);
  const h = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(h))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function maskName(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0] + "*".repeat(Math.max(2, w.length - 1)))
    .join(" ");
}

/** Admin: herkese açık sorgulama kaydını üyenin güncel durumuna göre yazar/siler. Yeni verifyId döner. */
export async function syncVerify(m: Member): Promise<string> {
  const tc = m.form?.tc;
  const next = m.memberNo && tc ? await verifyKey(m.memberNo, tc) : "";
  if (m.verifyId && m.verifyId !== next) await deleteDoc(doc(db, "memberVerify", m.verifyId)).catch(() => {});
  if (next) {
    await setDoc(doc(db, "memberVerify", next), {
      memberNo: m.memberNo,
      name: maskName(m.name),
      status: m.status,
      since: m.decisionDate || "",
    });
  }
  return next;
}

export function nextMemberNo(members: Member[]): number {
  return members.reduce((max, m) => Math.max(max, m.memberNo || 0), 0) + 1;
}

export const BLOOD_GROUPS = ["", "0 Rh+", "0 Rh-", "A Rh+", "A Rh-", "B Rh+", "B Rh-", "AB Rh+", "AB Rh-"];
export const EDUCATION = ["", "İlkokul", "Ortaokul", "Lise", "Ön lisans", "Lisans", "Yüksek lisans", "Doktora"];

export function formatIBAN(iban: string): string {
  return iban.replace(/\s+/g, "").toUpperCase().replace(/(.{4})/g, "$1 ").trim();
}
