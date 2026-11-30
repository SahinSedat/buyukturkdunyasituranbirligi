"use client";

import {
  EmailAuthProvider, GoogleAuthProvider, linkWithCredential, onAuthStateChanged, reauthenticateWithCredential, reauthenticateWithPopup,
  signInWithPopup, signInWithRedirect, updatePassword, type User,
} from "firebase/auth";
import { doc, getDoc, onSnapshot, serverTimestamp, setDoc, updateDoc, writeBatch } from "firebase/firestore";
import { createContext, useContext, useEffect, useState } from "react";
import { auth } from "./client";
import { db, FOUNDER_EMAIL } from "./firebase";
import { DEFAULT_SETTINGS, type Account, type Member, type Profile, type SiteSettings, type SiteUser } from "./types";

type Ctx = {
  user: User | null;
  account: Account | null;
  profile: Profile | null;
  /** members/{uid}: site hesabı + dernek üyeliği */
  member: Member | null;
  /** siteUsers/{uid}: Google ile üye olan site üyesi (yorum yapabilir, panele giremez) */
  siteUser: SiteUser | null;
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
  siteUser: null,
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
  const [siteUser, setSiteUser] = useState<SiteUser | null>(null);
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
          setSiteUser(null);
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
      async (s) => {
        if (!s.exists() && !s.metadata?.fromCache) {
          // Hesap yoksa: kurucu ise yönetici yap, ekibe davet edilmişse (Gmail) hesabı otomatik aç
          const joined = await joinTeamIfInvited(user).catch(() => false);
          if (joined) return; // users belgesi oluşunca bu dinleyici tekrar tetiklenir
        }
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
    // Giriş yapan herkes site üyesidir (yorum yapabilir); kaydı yoksa oluştur
    const u4 = onSnapshot(
      doc(db, "siteUsers", user.uid),
      (s) => {
        if (s.exists()) return setSiteUser({ ...(s.data() as SiteUser), id: s.id });
        setSiteUser(null);
        if (s.metadata?.fromCache || !user.email) return;
        setDoc(doc(db, "siteUsers", user.uid), {
          uid: user.uid,
          email: user.email.toLowerCase(),
          name: user.displayName || "",
          photoURL: user.photoURL || "",
          createdAt: serverTimestamp(),
        }).catch(() => {});
      },
      () => setSiteUser(null),
    );
    return () => {
      u1();
      u2();
      u3();
      u4();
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
    <AuthContext.Provider value={{ user, account, profile, member, siteUser, loading, isAdmin, isStaff, settings }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);

/** Google ile giriş (açılır pencere engellenirse yönlendirme ile) */
export async function signInWithGoogle() {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  try {
    return await signInWithPopup(auth, provider);
  } catch (e) {
    const code = (e as { code?: string }).code || "";
    if (code === "auth/popup-blocked" || code === "auth/operation-not-supported-in-this-environment") {
      await signInWithRedirect(auth, provider);
      return null;
    }
    throw e;
  }
}

const emailOf = (u: User) => (u.email || "").trim().toLowerCase();

/**
 * Giriş yapan kişinin panel hesabı yoksa:
 * - kurucu e-postasıysa yönetici hesabı açılır,
 * - staffInvites/{gmail} kaydı varsa (admin ekibe eklemiş) editör/yönetici hesabı açılır.
 */
async function joinTeamIfInvited(user: User): Promise<boolean> {
  const email = emailOf(user);
  if (!email) return false;
  if (FOUNDER_EMAIL && email === FOUNDER_EMAIL) {
    await bootstrapFounder(user, user.displayName || "");
    return true;
  }
  const inv = await getDoc(doc(db, "staffInvites", email));
  if (!inv.exists() || inv.data().used) return false;
  const d = inv.data() as { role: "admin" | "editor"; name?: string; title?: string };
  const prof = await getDoc(doc(db, "profiles", user.uid)).catch(() => null);
  const b = writeBatch(db);
  b.set(doc(db, "users", user.uid), {
    role: d.role,
    active: true,
    trusted: d.role === "admin",
    email,
    createdAt: serverTimestamp(),
  });
  if (!prof?.exists()) {
    b.set(doc(db, "profiles", user.uid), {
      name: d.name || user.displayName || "",
      title: d.title || "",
      bio: "",
      photoURL: user.photoURL || "",
      social: {},
      listed: true,
      showOnSite: true,
    });
  }
  b.update(doc(db, "staffInvites", email), { used: true, usedBy: user.uid });
  await b.commit();
  // Daha önce ekipten çıkarılıp yeniden eklendiyse tekrar listele
  if (prof?.exists() && prof.data().listed === false) await updateDoc(doc(db, "profiles", user.uid), { listed: true }).catch(() => {});
  return true;
}

export const hasPassword = (u: User | null) => !!u?.providerData?.some((p) => p.providerId === "password");

/**
 * Şifre belirle / değiştir. Google ile giren kullanıcıya şifre eklenir (sonra e-posta + şifreyle de girebilir).
 * Admin'in ekip listesinde gördüğü şifre kaydı da güncellenir.
 */
export async function setAccountPassword(user: User, next: string, current?: string) {
  const email = user.email || "";
  if (hasPassword(user)) {
    if (current) await reauthenticateWithCredential(user, EmailAuthProvider.credential(email, current));
    await updatePassword(user, next);
  } else {
    const cred = EmailAuthProvider.credential(email, next);
    try {
      await linkWithCredential(user, cred);
    } catch (e) {
      if ((e as { code?: string }).code !== "auth/requires-recent-login") throw e;
      await reauthenticateWithPopup(user, new GoogleAuthProvider());
      await linkWithCredential(user, cred);
    }
    await user.reload?.().catch(() => {});
  }
  const ref = doc(db, "staffCredentials", user.uid);
  await updateDoc(ref, { password: next, updatedAt: serverTimestamp() }).catch(() =>
    setDoc(ref, { email: email.toLowerCase(), password: next, updatedAt: serverTimestamp() }).catch(() => {}),
  );
}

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
    "auth/popup-closed-by-user": "Google penceresi kapatıldı, tekrar deneyin.",
    "auth/cancelled-popup-request": "Google penceresi kapatıldı, tekrar deneyin.",
    "auth/operation-not-allowed": "Google ile giriş henüz etkinleştirilmedi (Firebase ayarı).",
    "auth/unauthorized-domain": "Bu alan adı Firebase'de yetkili değil.",
    "auth/account-exists-with-different-credential": "Bu e-posta başka bir giriş yöntemiyle kayıtlı.",
    "auth/credential-already-in-use": "Bu şifre/e-posta başka bir hesaba bağlı.",
    "auth/provider-already-linked": "Bu hesapta zaten şifre var.",
    "auth/network-request-failed": "İnternet bağlantısı sorunu, tekrar deneyin.",
    "permission-denied": "Bu işlem için yetkiniz yok.",
  };
  return map[code] || (e instanceof Error ? e.message : "Bir hata oluştu.");
}
