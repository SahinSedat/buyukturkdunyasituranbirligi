/* eslint-disable @typescript-eslint/no-explicit-any */
// DEMO MODU: Firebase yerine yerel /api/demo uç noktasıyla konuşan ortak yardımcılar.

export class Timestamp {
  constructor(public seconds: number, public nanoseconds: number) {}
  static fromMillis(ms: number) {
    return new Timestamp(Math.floor(ms / 1000), (ms % 1000) * 1e6);
  }
  static fromDate(d: Date) {
    return Timestamp.fromMillis(d.getTime());
  }
  static now() {
    return Timestamp.fromMillis(Date.now());
  }
  toMillis() {
    return this.seconds * 1000 + Math.floor(this.nanoseconds / 1e6);
  }
  toDate() {
    return new Date(this.toMillis());
  }
}

export function encode(v: any): any {
  if (v instanceof Timestamp) return { __ts: v.toMillis() };
  if (v instanceof Date) return { __ts: v.getTime() };
  if (Array.isArray(v)) return v.map(encode);
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, encode(x)]));
  return v;
}

export function decode(v: any): any {
  if (Array.isArray(v)) return v.map(decode);
  if (v && typeof v === "object") {
    if (typeof v.__ts === "number") return Timestamp.fromMillis(v.__ts);
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, decode(x)]));
  }
  return v;
}

const base = () => (typeof window === "undefined" ? `http://127.0.0.1:${process.env.DEMO_PORT || 3100}` : "");

export async function call<T = any>(body: any): Promise<T> {
  const r = await fetch(`${base()}/api/demo`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  const j = await r.json();
  if (!r.ok) {
    const e = new Error(j.message || "Demo hatası") as Error & { code?: string };
    e.code = j.code;
    throw e;
  }
  return decode(j) as T;
}

export function notify() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event("demo-change"));
}
