"use client";

import { onAuthStateChanged, type User } from "firebase/auth";
import { doc, onSnapshot, serverTimestamp, writeBatch } from "firebase/firestore";
import { createContext, useContext, useEffect, useState } from "react";
import { auth } from "./client";
import { db } from "./firebase";
import { DEFAULT_SETTINGS, type Account, type Member, type Profile, type SiteSettings } from "./types";

type Ctx = {
  user: User | null;
  account: Account | null;
  profile: Profile | null;
  /** members/{uid}: site hesabı + dernek üyeliği */
  member: Member | null;
  loading: boolean;
  isAdmin: boolean;
  /** Panel erişimi olan aktif yönetici/editör */
  isStaff: boolean;
  settings: SiteSettings;
};

const AuthContext = createContext<Ctx>({
  user: null,
  account: null,
  profile: null,
  member: null,
  loading: true,
  isAdmin: false,
  isStaff: false,
  settings: DEFAULT_SETTINGS,
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [account, setAccount] = useState<Account | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [member, setMember] = useState<Member | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [acctReady, setAcctReady] = useState(false);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);

  useEffect(
    () =>
      onAuthStateChanged(auth, (u) => {
        setUser(u);
        setAuthReady(true);
        if (!u) {
          setAccount(null);
          setProfile(null);
          setMember(null);
          setAcctReady(true);
        } else {
          setAcctReady(false);
        }
      }),
    [],
  );

  useEffect(() => {
    if (!user) return;
    const u1 = onSnapshot(
      doc(db, "users", user.uid),
      (s) => {
        setAccount(s.exists() ? (s.data() as Account) : null);
        setAcctReady(true);
      },
      () => {
        setAccount(null);
        setAcctReady(true);
      },
    );
    const u2 = onSnapshot(
      doc(db, "profiles", user.uid),
      (s) => setProfile(s.exists() ? (s.data() as Profile) : null),
      () => setProfile(null),
    );
    const u3 = onSnapshot(
      doc(db, "members", user.uid),
      (s) => setMember(s.exists() ? ({ ...(s.data() as Member), id: s.id }) : null),
      () => setMember(null),
    );
    return () => {
      u1();
      u2();
      u3();
    };
  }, [user]);

  useEffect(
    () =>
      onSnapshot(
        doc(db, "settings", "site"),
        (s) => setSettings({ ...DEFAULT_SETTINGS, ...(s.data() as Partial<SiteSettings>) }),
        () => {},
      ),
    [],
  );

  const loading = !authReady || !acctReady;
  const isAdmin = !!account && account.active && account.role === "admin";
  const isStaff = !!account && account.active;

  return (
    <AuthContext.Provider value={{ user, account, profile, member, loading, isAdmin, isStaff, settings }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);

/** Kurucu yönetici hesabını oluşturur (sadece FOUNDER_EMAIL için kurallarca izinli). */
export async function bootstrapFounder(user: User, name: string) {
  const b = writeBatch(db);
  b.set(doc(db, "users", user.uid), {
    role: "admin",
    active: true,
    trusted: true,
    email: (user.email || "").toLowerCase(),
    createdAt: serverTimestamp(),
  });
  b.set(doc(db, "profiles", user.uid), {
    name,
    title: "Dernek Başkanı",
    bio: "",
    photoURL: "",
    social: {},
  });
  await b.commit();
}

export function authErrorTR(e: unknown): string {
  const code = (e as { code?: string })?.code || "";
  const map: Record<string, string> = {
    "auth/invalid-credential": "E-posta veya şifre hatalı.",
    "auth/wrong-password": "Şifre hatalı.",
    "auth/user-not-found": "Bu e-postayla kayıtlı kullanıcı yok.",
    "auth/email-already-in-use": "Bu e-posta ile zaten bir hesap var.",
    "auth/weak-password": "Şifre en az 6 karakter olmalı.",
    "auth/invalid-email": "Geçersiz e-posta adresi.",
    "auth/too-many-requests": "Çok fazla deneme yapıldı, biraz sonra tekrar deneyin.",
    "auth/requires-recent-login": "Güvenlik için çıkış yapıp tekrar giriş yapın.",
    "permission-denied": "Bu işlem için yetkiniz yok.",
  };
  return map[code] || (e instanceof Error ? e.message : "Bir hata oluştu.");
}
