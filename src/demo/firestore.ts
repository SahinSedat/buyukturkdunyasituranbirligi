/* eslint-disable @typescript-eslint/no-explicit-any */
// DEMO MODU: "firebase/firestore" yerine geçen sahte modül (next.config.ts → resolveAlias).
import { call, encode, notify, Timestamp } from "./shared";

export { Timestamp };

const rid = () => Math.random().toString(36).slice(2, 12) + Math.random().toString(36).slice(2, 12);

export function getFirestore() {
  return { type: "demo-db" };
}

export class DocumentReference {
  type = "document";
  constructor(public col: string, public id: string) {}
  get path() {
    return `${this.col}/${this.id}`;
  }
}

export class CollectionReference {
  type = "collection";
  constructor(public col: string) {}
}

export class Query {
  constructor(
    public col: string,
    public wheres: [string, string, any][] = [],
    public orders: [string, "asc" | "desc"][] = [],
    public lim?: number,
  ) {}
}

export function collection(_db: any, ...segs: string[]) {
  return new CollectionReference(segs.join("/"));
}

export function doc(a: any, ...segs: string[]) {
  if (a instanceof CollectionReference) return new DocumentReference(a.col, segs[0] ?? rid());
  if (segs.length % 2 === 1) return new DocumentReference(segs.join("/"), rid());
  return new DocumentReference(segs.slice(0, -1).join("/"), segs[segs.length - 1]);
}

export const where = (f: string, op: string, v: any) => ({ kind: "where", f, op, v: encode(v) });
export const orderBy = (f: string, dir: "asc" | "desc" = "asc") => ({ kind: "order", f, dir });
export const limit = (n: number) => ({ kind: "limit", n });

export function query(ref: any, ...cs: any[]) {
  const q = ref instanceof Query ? new Query(ref.col, [...ref.wheres], [...ref.orders], ref.lim) : new Query(ref.col);
  for (const c of cs) {
    if (c.kind === "where") q.wheres.push([c.f, c.op, c.v]);
    else if (c.kind === "order") q.orders.push([c.f, c.dir]);
    else if (c.kind === "limit") q.lim = c.n;
  }
  return q;
}

class DocumentSnapshot {
  constructor(public id: string, private _data: any, public ref: DocumentReference) {}
  exists() {
    return this._data != null;
  }
  data() {
    return this._data ?? undefined;
  }
}

class QuerySnapshot {
  constructor(public docs: DocumentSnapshot[]) {}
  get empty() {
    return this.docs.length === 0;
  }
  get size() {
    return this.docs.length;
  }
}

export async function getDoc(ref: DocumentReference) {
  const r = await call<{ data: any }>({ op: "get", col: ref.col, id: ref.id });
  return new DocumentSnapshot(ref.id, r.data, ref);
}

export async function getDocs(q: Query | CollectionReference) {
  const qq = q instanceof Query ? q : new Query(q.col);
  const r = await call<{ id: string; data: any }[]>({ op: "query", col: qq.col, wheres: qq.wheres, orders: qq.orders, limit: qq.lim });
  return new QuerySnapshot(r.map((d) => new DocumentSnapshot(d.id, d.data, new DocumentReference(qq.col, d.id))));
}

export function serverTimestamp() {
  return { __sts: 1 };
}

export async function setDoc(ref: DocumentReference, data: any, opts?: { merge?: boolean }) {
  await call({ op: "set", col: ref.col, id: ref.id, data: encode(data), merge: !!opts?.merge });
  notify();
}

export async function updateDoc(ref: DocumentReference, data: any) {
  await call({ op: "update", col: ref.col, id: ref.id, data: encode(data) });
  notify();
}

export async function deleteDoc(ref: DocumentReference) {
  await call({ op: "delete", col: ref.col, id: ref.id });
  notify();
}

export async function addDoc(c: CollectionReference, data: any) {
  const id = rid();
  await call({ op: "set", col: c.col, id, data: encode(data) });
  notify();
  return new DocumentReference(c.col, id);
}

export function writeBatch() {
  const ops: any[] = [];
  const b = {
    set(ref: DocumentReference, data: any) {
      ops.push({ op: "set", col: ref.col, id: ref.id, data: encode(data) });
      return b;
    },
    update(ref: DocumentReference, data: any) {
      ops.push({ op: "update", col: ref.col, id: ref.id, data: encode(data) });
      return b;
    },
    delete(ref: DocumentReference) {
      ops.push({ op: "delete", col: ref.col, id: ref.id });
      return b;
    },
    async commit() {
      await call({ op: "batch", ops });
      notify();
    },
  };
  return b;
}

export function onSnapshot(target: any, next: (s: any) => void, err?: (e: any) => void) {
  let alive = true;
  const run = async () => {
    try {
      const s = target instanceof DocumentReference ? await getDoc(target) : await getDocs(target);
      if (alive) next(s);
    } catch (e) {
      if (alive) err?.(e);
    }
  };
  run();
  if (typeof window === "undefined") return () => {};
  const h = () => run();
  window.addEventListener("demo-change", h);
  const t = setInterval(run, 5000);
  return () => {
    alive = false;
    window.removeEventListener("demo-change", h);
    clearInterval(t);
  };
}

export async function getCountFromServer(q: Query | CollectionReference) {
  const s = await getDocs(q);
  return { data: () => ({ count: s.size }) };
}
