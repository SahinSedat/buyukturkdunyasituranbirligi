import { getApps, initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// Hem sunucu (herkese açık sayfalar) hem tarayıcı tarafında kullanılır.
const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "eksik-api-key",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "eksik-proje",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

export const app = getApps()[0] ?? initializeApp(config);
export const db = getFirestore(app);

/** Hiçbir yönetici/editör tarafından silinemeyen, pasif yapılamayan, rolü değiştirilemeyen hesaplar (firestore.rules ile aynı) */
export const PROTECTED_EMAILS = ["iletisim@turkdunyasituranbirligi.com", "sahinsedat778@gmail.com"];
export const isProtected = (email?: string) => PROTECTED_EMAILS.includes((email || "").trim().toLowerCase());

export const FOUNDER_EMAIL = (process.env.NEXT_PUBLIC_FOUNDER_EMAIL || "").trim().toLowerCase();
