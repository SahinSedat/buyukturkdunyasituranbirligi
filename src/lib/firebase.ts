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

export const FOUNDER_EMAIL = (process.env.NEXT_PUBLIC_FOUNDER_EMAIL || "").trim().toLowerCase();
