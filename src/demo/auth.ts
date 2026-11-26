/* eslint-disable @typescript-eslint/no-explicit-any */
// DEMO MODU: "firebase/auth" yerine geçen sahte modül.
import { call } from "./shared";

type U = { uid: string; email: string };
const KEY = "demo-auth-user";
const listeners = new Set<(u: U | null) => void>();
const authObj: { currentUser: U | null } = { currentUser: null };

function load(): U | null {
  if (typeof window === "undefined") return null;
  try {
    return JSON.parse(localStorage.getItem(KEY) || "null");
  } catch {
    return null;
  }
}

function setUser(u: U | null) {
  authObj.currentUser = u;
  if (u) localStorage.setItem(KEY, JSON.stringify(u));
  else localStorage.removeItem(KEY);
  listeners.forEach((l) => l(u));
}

export function getAuth() {
  if (!authObj.currentUser) authObj.currentUser = load();
  return authObj;
}

export function onAuthStateChanged(_a: any, cb: (u: U | null) => void) {
  listeners.add(cb);
  setTimeout(() => cb(authObj.currentUser ?? load()), 0);
  return () => {
    listeners.delete(cb);
  };
}

export async function signInWithEmailAndPassword(_a: any, email: string, password: string) {
  const u = await call<U>({ op: "signIn", email, password });
  setUser(u);
  return { user: u };
}

export async function createUserWithEmailAndPassword(_a: any, email: string, password: string) {
  const u = await call<U>({ op: "signUp", email, password });
  setUser(u);
  return { user: u };
}

export async function signOut() {
  setUser(null);
}

export async function sendPasswordResetEmail() {
  // demo: e-posta gönderilmez
}

export const EmailAuthProvider = {
  credential: (email: string, password: string) => ({ email, password }),
};

export async function reauthenticateWithCredential(_u: any, cred: { email: string; password: string }) {
  await call({ op: "signIn", email: cred.email, password: cred.password });
}

export async function updatePassword(u: U, password: string) {
  await call({ op: "setPassword", uid: u.uid, password });
}

export type User = U;
