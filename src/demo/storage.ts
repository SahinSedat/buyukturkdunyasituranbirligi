/* eslint-disable @typescript-eslint/no-explicit-any */
// DEMO MODU: "firebase/storage" yerine geçen sahte modül. Dosyalar .demo-uploads/ klasörüne yazılır.

export function getStorage() {
  return {};
}

export function ref(_s: any, path: string) {
  return { path, fullPath: path };
}

export async function uploadBytes(r: { path: string }, file: Blob) {
  const fd = new FormData();
  fd.append("file", file);
  fd.append("path", r.path);
  const res = await fetch("/api/demo/upload", { method: "POST", body: fd });
  if (!res.ok) throw new Error("Görsel yüklenemedi (demo).");
  return { ref: r };
}

export async function getDownloadURL(r: { path: string }) {
  return `/api/demo/upload?path=${encodeURIComponent(r.path)}`;
}

export async function deleteObject(r: { path: string }) {
  await fetch(`/api/demo/upload?path=${encodeURIComponent(r.path)}`, { method: "DELETE" });
}
