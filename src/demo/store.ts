/* eslint-disable @typescript-eslint/no-explicit-any */
// DEMO MODU: sunucu tarafı JSON veritabanı (.demo-data.json).
import fs from "node:fs";
import path from "node:path";
import { seed } from "./seed";

const FILE = path.join(process.cwd(), ".demo-data.json");
type DB = ReturnType<typeof seed>;
let db: DB | null = null;

function load(): DB {
  if (db) return db;
  if (fs.existsSync(FILE)) {
    db = JSON.parse(fs.readFileSync(FILE, "utf8"));
    // Eski demo verisini yeni tasarıma taşı (kullanıcının eklediği makaleler korunur)
    if ((db as { version?: number }).version !== 6) {
      const fresh = seed();
      db!.version = 6;
      db!.cols.settings = { site: { ...fresh.cols.settings.site, ...(db!.cols.settings?.site || {}) } };
      db!.cols.events = { ...fresh.cols.events, ...(db!.cols.events || {}) };
      for (const c of ["members", "memberVerify", "payments", "polls", "pages"]) db!.cols[c] = { ...fresh.cols[c], ...(db!.cols[c] || {}) };
      db!.auth = { ...fresh.auth, ...db!.auth };
      db!.cols.inbox = { ...fresh.cols.inbox, ...(db!.cols.inbox || {}) };
      if (db!.cols.articles?.a1) db!.cols.articles.a1 = { ...db!.cols.articles.a1, ...fresh.cols.articles.a1 };
      save();
    }
  } else {
    db = seed();
    save();
  }
  return db!;
}

function save() {
  fs.writeFileSync(FILE, JSON.stringify(db));
}

class DemoError extends Error {
  constructor(public code: string, message: string) {
    super(message);
  }
}

const val = (x: any) => (x && typeof x === "object" && typeof x.__ts === "number" ? x.__ts : x);

function resolve(v: any): any {
  if (Array.isArray(v)) return v.map(resolve);
  if (v && typeof v === "object") {
    if (v.__sts === 1) return { __ts: Date.now() };
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, resolve(x)]));
  }
  return v;
}

function col(name: string) {
  const d = load();
  d.cols[name] ??= {};
  return d.cols[name];
}

function match(doc: any, [f, op, v]: [string, string, any]) {
  const a = val(doc[f]);
  const b = val(v);
  switch (op) {
    case "==": return a === b;
    case "!=": return a !== b;
    case "<": return a < b;
    case "<=": return a <= b;
    case ">": return a > b;
    case ">=": return a >= b;
    case "in": return Array.isArray(v) && v.map(val).includes(a);
    case "array-contains": return Array.isArray(doc[f]) && doc[f].includes(v);
    default: return false;
  }
}

function applyOp(o: any) {
  const c = col(o.col);
  if (o.op === "set") c[o.id] = o.merge ? { ...(c[o.id] || {}), ...resolve(o.data) } : resolve(o.data);
  else if (o.op === "update") {
    if (!c[o.id]) throw new DemoError("not-found", "Kayıt bulunamadı.");
    c[o.id] = { ...c[o.id], ...resolve(o.data) };
  } else if (o.op === "delete") delete c[o.id];
}

export function handle(b: any): any {
  const d = load();
  switch (b.op) {
    case "get":
      return { data: col(b.col)[b.id] ?? null };
    case "query": {
      let rows = Object.entries(col(b.col)).map(([id, data]) => ({ id, data }));
      for (const w of b.wheres || []) rows = rows.filter((r) => match(r.data, w));
      for (const [f] of b.orders || []) rows = rows.filter((r) => r.data[f] != null);
      const orders: [string, string][] = b.orders || [];
      rows.sort((x, y) => {
        for (const [f, dir] of orders) {
          const a = val(x.data[f]);
          const c = val(y.data[f]);
          if (a < c) return dir === "desc" ? 1 : -1;
          if (a > c) return dir === "desc" ? -1 : 1;
        }
        return 0;
      });
      return b.limit ? rows.slice(0, b.limit) : rows;
    }
    case "set":
    case "update":
    case "delete":
      applyOp(b);
      save();
      return { ok: true };
    case "batch":
      for (const o of b.ops) applyOp(o);
      save();
      return { ok: true };
    case "signIn": {
      const u = Object.values(d.auth).find((x) => x.email === String(b.email).toLowerCase().trim());
      if (!u || u.password !== b.password) throw new DemoError("auth/invalid-credential", "E-posta veya şifre hatalı.");
      return { uid: u.uid, email: u.email };
    }
    case "google": {
      const email = String(b.email).toLowerCase().trim();
      let u = Object.values(d.auth).find((x) => x.email === email);
      if (!u) {
        const uid = "u-" + Math.random().toString(36).slice(2, 12);
        u = d.auth[uid] = { uid, email, password: "demo1234" };
        save();
      }
      return { uid: u.uid, email: u.email };
    }
    case "signUp": {
      const email = String(b.email).toLowerCase().trim();
      if (Object.values(d.auth).some((x) => x.email === email)) throw new DemoError("auth/email-already-in-use", "Bu e-posta kullanımda.");
      if (String(b.password).length < 6) throw new DemoError("auth/weak-password", "Şifre zayıf.");
      const uid = "u-" + Math.random().toString(36).slice(2, 12);
      d.auth[uid] = { uid, email, password: b.password };
      save();
      return { uid, email };
    }
    case "setPassword":
      if (d.auth[b.uid]) d.auth[b.uid].password = b.password;
      save();
      return { ok: true };
    default:
      throw new DemoError("invalid", "Bilinmeyen işlem");
  }
}
