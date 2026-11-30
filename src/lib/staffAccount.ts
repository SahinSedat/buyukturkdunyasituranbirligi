"use client";

/** E-postadan kolay hatırlanır şifre: sedat.sahin@gmail.com → "Sedat.34" */
export function suggestPassword(email: string): string {
  const local = email.split("@")[0] || "";
  let base = (local.match(/[a-zA-Z]+/)?.[0] || "").toLowerCase();
  if (base.length < 3) base = "turan";
  base = base.slice(0, 6);
  const n = 10 + Math.floor(Math.random() * 90);
  return `${base[0].toUpperCase()}${base.slice(1)}.${n}`;
}

export class EmailExistsError extends Error {}

/**
 * Admin'in oturumunu bozmadan yeni bir giriş hesabı açar (Firebase Auth REST).
 * E-posta zaten kayıtlıysa EmailExistsError fırlatır.
 */
export async function createLoginAccount(email: string, password: string): Promise<string> {
  if (process.env.NEXT_PUBLIC_DEMO === "1") {
    const { call } = await import("@/demo/shared");
    try {
      const u = await call<{ uid: string }>({ op: "signUp", email, password });
      return u.uid;
    } catch (e) {
      if ((e as { code?: string }).code === "auth/email-already-in-use") throw new EmailExistsError();
      throw e;
    }
  }
  const key = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  const r = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${key}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, returnSecureToken: false }),
  });
  const j = await r.json();
  if (!r.ok) {
    const m = String(j?.error?.message || "");
    if (m.startsWith("EMAIL_EXISTS")) throw new EmailExistsError();
    if (m.startsWith("INVALID_EMAIL")) throw new Error("E-posta adresi geçersiz.");
    if (m.startsWith("WEAK_PASSWORD")) throw new Error("Şifre en az 6 karakter olmalı.");
    throw new Error(`Hesap oluşturulamadı (${m || r.status}).`);
  }
  return j.localId as string;
}
